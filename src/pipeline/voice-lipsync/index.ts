/** Stage 5 owns the complete cast master and speaking-picture treatment.
 * Narration is never sent to lip-sync: only an on-camera, cast speaker with
 * an approved voice, accepted keyframe, and aligned source segment is eligible. */
import { PacketLongCatProvider } from "../../providers/packet/index.js";
import { bounds, checkPacket } from "../../providers/packet/worker.js";
import { runColabBatch, type ColabJob, checkColab, ColabHeld, ColabLongCatLipSyncProvider, colabDebit, minimumColabCU, validColabLimit, type ColabUsage } from "../../providers/colab/index.js";
import { captionWarning } from "./candidate-selection.js";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getDb, getDataDir } from "../../db/client.js";
import { productionAuthorization, bindAttemptRevision } from "../creative-direction/crew-store.js";
import { KlingLipSyncProvider } from "../../providers/kling/index.js";
import { checkModalLongCat, defaultModalLongCatGpu, isModalLongCatGpu, ModalLongCatLipSyncProvider, modalLongCatPrompt, modalRenderDirectory, type ModalLongCatGpu } from "../../providers/modal/index.js";
import { runVoicing } from "../voicing/index.js";
import type { StageResult } from "../types.js";
import { resolveSpeechRunCastAudio } from "./speech-run-audio.js";
import { checkAvatarSpend,closeColabReservation,findOutstandingAvatarReservation,readPerformanceDirection,reserveAvatarSpend,retainModalLipSyncRender,settleAvatarSpend } from "./performance-direction.js";
import { AVATAR_RESERVATION_RATE_USD } from "../../providers/kling/avatar-direction.js";

type ReadyShot = { id: string; verse_ref: string | null; dialogue_character_id: string; keyframe: string | null; voice_id: string | null; version_id: string | null; locked_visual_facts:string|null; binding_id:string|null; source_segment_id:string|null; start_ms:number|null; end_ms:number|null; source_hash:string|null };
function lipSyncCharacter(shot: ReadyShot) {
  return { characterId: shot.dialogue_character_id, characterVersionId: shot.version_id!,
    lockedVisualFacts: shot.locked_visual_facts ? JSON.parse(shot.locked_visual_facts) : undefined };
}

export interface VoiceLipSyncOptions {
  provider?: "packet" | "kling" | "modal" | "colab";
  colabLimitCU?: number;
  modalGpu?: ModalLongCatGpu;
  modalVersion?: "1.6" | "1.5";
  performancePrompts?: Record<string,string>;
}
export const runVoiceLipSync = (projectId:string,onlyShotIds?:readonly string[],options:VoiceLipSyncOptions={}):Promise<StageResult> => observeWork(projectId, "voice_lipsync", () => runVoiceLipSyncImpl(projectId,onlyShotIds,options));
const runVoiceLipSyncImpl = async (projectId:string,onlyShotIds:readonly string[]|undefined,options:VoiceLipSyncOptions):Promise<StageResult> => {
  const db = getDb();
  const allShots = db.prepare(`SELECT sh.id,sh.verse_ref,sh.dialogue_character_id,
    (SELECT result_asset_path FROM generation_attempts WHERE shot_id=sh.id AND operation='generate' AND status='accepted' ORDER BY created_at DESC LIMIT 1) keyframe,
    (SELECT cv.voice_id FROM character_versions cv WHERE cv.id=ub.character_version_id AND cv.character_id=sh.dialogue_character_id AND cv.status='approved') voice_id,
    (SELECT cv.id FROM character_versions cv WHERE cv.id=ub.character_version_id AND cv.character_id=sh.dialogue_character_id AND cv.status='approved') version_id,
    (SELECT cv.locked_visual_facts FROM character_versions cv WHERE cv.id=ub.character_version_id AND cv.status='approved') locked_visual_facts,
    ub.id binding_id,ub.source_audio_segment_id source_segment_id,ub.source_start_ms start_ms,ub.source_end_ms end_ms,ub.source_hash source_hash
    FROM shots sh JOIN scenes sc ON sc.id=sh.scene_id LEFT JOIN shot_utterance_bindings ub ON ub.shot_id=sh.id
    WHERE sc.project_id=? AND sh.needs_lip_sync=1`).all(projectId) as unknown as ReadyShot[];
  const scope=onlyShotIds ? new Set(onlyShotIds) : null;
  if(scope && (!scope.size || [...scope].some(id=>!allShots.some(s=>s.id===id))))return {ok:false,reasoning:"Scoped lip-sync needs speaking shots belonging to this chapter; no voice or video request was sent."};
  const shots=scope ? allShots.filter(s=>scope.has(s.id)) : allShots;
  if (!shots.length) return { ok: true, reasoning: "No on-camera speech is planned; narration remains unsynchronised as required." };
  const missing = shots.filter(s => !s.keyframe || !s.voice_id || !s.version_id || !s.binding_id || !s.source_segment_id || s.start_ms===null || s.end_ms===null);
  if (missing.length) return { ok: false, reasoning: `Voice/lip-sync is held for ${missing.length} speaking shot(s): each needs an accepted keyframe, approved speaking voice, and producer-approved exact utterance binding. Voicing and provider calls were not started.` };
  // Validate the saved direction for the entire batch before any paid voicing.
  const directions = new Map();
  try { for (const shot of shots) directions.set(shot.id,readPerformanceDirection(db,projectId,shot.id)); }
  catch (error) { return {ok:false,reasoning:(error as Error).message}; }
  const pendingShots=shots.filter(shot=>!db.prepare(`SELECT c.id FROM clips c JOIN generation_attempts ga ON ga.id=c.generation_attempt_id WHERE ga.shot_id=? AND ga.operation='lip_sync' AND ga.status='accepted'`).get(shot.id));
  const dataDir = getDataDir();
  const recoveries = new Map(pendingShots.flatMap(shot => {
    const reservation = findOutstandingAvatarReservation(db, projectId, shot.id);
    if (!reservation || db.prepare("SELECT 1 FROM edit_commands WHERE project_id=? AND idempotency_key=?")
      .get(projectId,`modal-render:${reservation.reservationId}`)) return [];
    // Legacy Modal reservations did not store a GPU. The original request's
    // reservation-keyed receipt identifies the provider on those runs.
    return reservation.packet || reservation.colabLimitCU || reservation.modalGpu || existsSync(join(modalRenderDirectory(dataDir, reservation.reservationId), "modal.json"))
      ? [[shot.id, reservation] as const] : [];
  }));
  const recovering = recoveries.size > 0;
  const workShots = recovering ? pendingShots.filter(shot => recoveries.has(shot.id)) : shots;
  function blockingTake(shotId:string) {
    const attempts = db.prepare("SELECT id,status,provider,model FROM generation_attempts WHERE shot_id=? AND operation='lip_sync' ORDER BY created_at DESC").all(shotId);
    return attempts.find(a => !(options.provider==="modal" && options.modalVersion==="1.5" &&
      a.status==="hold_for_review" && a.provider==="modal" && a.model==="LongCat-Video-Avatar-1.6" &&
      captionWarning(db,projectId,shotId,String(a.id))));
  }
  for (const shot of (recovering ? workShots : pendingShots)) {
    const prior=blockingTake(shot.id);
    if(prior)return {ok:false,reasoning:`Lip-sync candidate ${prior.id} is retained for ${shot.id}; resolve its existing review before new spending.`};
  }
  if (pendingShots.length) try {
    productionAuthorization(db, dataDir, projectId);
    if (!recovering) checkAvatarSpend(db, projectId, 0);
  } catch (error) { return {ok:false,reasoning:(error as Error).message}; }
  const provider = options.provider ?? process.env.HEARTWORD_LIPSYNC_PROVIDER ?? "modal";
  if (!recovering && provider !== "kling" && provider !== "modal" && provider !== "colab" && provider !== "packet") return {ok:false,reasoning:"Choose packet, kling, colab or modal explicitly; no provider fallback was attempted."};
  let remainingCU = options.colabLimitCU ?? 0;
  if (!recovering && provider === "packet" && (options.modalGpu || options.modalVersion || options.colabLimitCU !== undefined)) return {ok:false,reasoning:"Packet LongCat 1.6 cannot use Modal or Colab overrides."};
  if (!recovering && provider === "colab" && (!validColabLimit(remainingCU) || options.modalGpu || options.modalVersion)) {
    return {ok:false, reasoning:"Select Colab 1.6 with a compute-unit limit and no Modal overrides."};
  }
  // An explicit run choice takes precedence over the server's default GPU.
  let modalGpu: ModalLongCatGpu = defaultModalLongCatGpu;
  let modalReservationUsd = 0;
  let modalVersion = options.modalVersion;
  if (!recovering && (provider === "modal" || provider === "colab" || provider === "packet") && pendingShots.length) {
    if (provider === "modal") {
      const requestedGpu = options.modalGpu ?? process.env.HEARTWORD_MODAL_GPU ?? defaultModalLongCatGpu;
      if (!isModalLongCatGpu(requestedGpu)) return {ok:false,reasoning:"Choose A100-80GB or H100 for Modal LongCat."};
      modalGpu = requestedGpu;
    }
    try {
      for (const shot of pendingShots) {
        const visible = db.prepare("SELECT COUNT(*) count FROM shot_characters WHERE shot_id=?").get(shot.id) as { count: number };
        if (visible.count !== 1) throw new Error(`LongCat needs a single visible speaker in shot ${shot.id}.`);
        modalLongCatPrompt(lipSyncCharacter(shot), directions.get(shot.id), options.performancePrompts?.[shot.id]);
      }
      if (provider === "packet") { checkAvatarSpend(db,projectId,bounds.longcat); await checkPacket("longcat"); }
      else if (provider === "colab") await checkColab(remainingCU);
      else {
        const checked = await checkModalLongCat(modalGpu, options.modalVersion);
        modalReservationUsd = checked.reservationUsd;
        modalVersion = checked.version;
        checkAvatarSpend(db, projectId, modalReservationUsd);
      }
    } catch (error) {
      return {ok:false,reasoning:(error as Error).message};
    }
  }

  // Only after every speaking shot has safe, explicit source identity may the
  // stage build/reuse the cast master (which can involve paid re-voicing).
  const master = recovering
    ? { ok: true, reasoning: "Reusing the retained cast audio for LongCat recovery." }
    : await runVoicing(projectId);
  if (!master.ok) return master;
  let made = 0;
  const batch: ColabJob[] = [];
  let held: StageResult | undefined;
  async function processShot(shot: ReadyShot, preparing: boolean): Promise<StageResult | undefined> {
    const visible = (db.prepare(`SELECT COUNT(*) count FROM shot_characters WHERE shot_id=?`).get(shot.id) as { count: number }).count;
    if (visible !== 1) return { ok: false, reasoning: `${master.reasoning} Voice/lip-sync is held for ${shot.id}: the selected speaking treatment has no verified face-targeting capability for an ensemble. Use the reviewed face-targeted treatment before submission.` };
    // Do not let the first line by a recurring speaker stand in for a later
    // one. Stage 3's verse binding is the stable cross-stage identity.
    const matching = db.prepare(`SELECT a.source_path,a.start_ms,a.end_ms,m.source_hash,m.voice_version_id,o.start_ms original_start,o.end_ms original_end FROM audio_segments a JOIN composite_audio_source_map m ON m.composite_segment_id=a.id JOIN audio_segments o ON o.id=m.original_segment_id WHERE a.project_id=? AND a.layer='composite_cast_master' AND m.original_segment_id=?`).all(projectId,shot.source_segment_id) as Array<{source_path:string;start_ms:number;end_ms:number;source_hash:string;voice_version_id:string|null;original_start:number;original_end:number}>;
    // A verse may contain several utterances by one character.  A verse
    // reference alone is not an utterance identity, so choosing the first
    // one would put real speech on the wrong mouth.  Hold until casting has
    // persisted a narrower interval/utterance binding.
    let audio: { path: string; startMs: number; endMs: number };
    try {
      const continuous = resolveSpeechRunCastAudio(db, shot.id, shot.version_id!);
      if (continuous) audio = continuous;
      else {
        if (matching.length !== 1 || matching[0]?.source_hash !== shot.source_hash || matching[0]?.voice_version_id !== shot.version_id) return { ok: false, reasoning: `${master.reasoning} Voice/lip-sync is held: speaking shot ${shot.id} lacks a current composite segment matching its approved source and voice-version binding.` };
        const full = matching[0]!;
        const scale=(full.end_ms-full.start_ms)/(full.original_end-full.original_start);
        audio={path:full.source_path,startMs:full.start_ms+Math.round((shot.start_ms!-full.original_start)*scale),endMs:full.start_ms+Math.round((shot.end_ms!-full.original_start)*scale)};
      }
    } catch (error) { return { ok: false, reasoning: (error as Error).message }; }
    const selected = db.prepare(`SELECT c.id FROM clips c JOIN generation_attempts ga ON ga.id=c.generation_attempt_id WHERE ga.shot_id=? AND ga.operation='lip_sync' AND ga.status='accepted'`).get(shot.id) as {id:string}|undefined;
    if (selected) return;
    const prior=blockingTake(shot.id);
    if (prior) return { ok: false, reasoning: `${master.reasoning} Voice/lip-sync is held: shot ${shot.id} already has retained lip-sync candidate ${prior.id} (${prior.status}); review or explicitly supersede it before another paid request.` };
    const recovery = recoveries.get(shot.id);
    const colabLimit = recovery ? recovery.colabLimitCU : provider === "colab" ? remainingCU : undefined;
    if (colabLimit !== undefined && !recovery && colabLimit < minimumColabCU) {
      return {ok:false, reasoning:`Colab stopped before ${shot.id}. Insufficient CU remaining. Retained ${made} candidate(s) for review.`};
    }
    const packet = recovery ? recovery.packet === true : provider === "packet";
    const upperBoundUsd = packet ? bounds.longcat : colabLimit !== undefined ? 0 : provider === "modal" ? modalReservationUsd
      : Math.ceil(Math.max(2000, audio.endMs - audio.startMs) / 1000) * AVATAR_RESERVATION_RATE_USD;
    let authorization: ReturnType<typeof productionAuthorization>;
    try { authorization = productionAuthorization(db, dataDir, projectId); }
    catch (error) { return {ok:false,reasoning:(error as Error).message}; }
    let reservationId: string;
    try {
      reservationId = recovery?.reservationId
        ?? (packet ? randomUUID() : reserveAvatarSpend(db, projectId, shot.id, upperBoundUsd, provider === "modal" ? modalGpu : undefined, colabLimit));
    } catch (error) { return {ok:false,reasoning:(error as Error).message}; }

    if (preparing) {
      recoveries.set(shot.id, {reservationId,shotId:shot.id,upperBoundUsd,colabLimitCU:colabLimit});
    }
    let packetReserved = !!recovery;
    const syncOptions = { avatarDirection: directions.get(shot.id), requestId: reservationId,
      authorizeSubmission: authorization.assertCurrent,
      productionRevision: { runId: authorization.runId, briefHash: authorization.briefHash } };
    const character = lipSyncCharacter(shot);
    const frame = { path: shot.keyframe! };
    let result;
    let colabUsage: ColabUsage | undefined;
    try {
      authorization.assertCurrent();
      if (packet) {
        const sync = new PacketLongCatProvider(dataDir,options.performancePrompts?.[shot.id]);
        result = await sync.sync(character,audio,frame,syncOptions,!!recovery,()=>{
          reserveAvatarSpend(db,projectId,shot.id,upperBoundUsd,undefined,undefined,reservationId);
          packetReserved = true;
        });
      } else if (colabLimit !== undefined) {
        const colab = new ColabLongCatLipSyncProvider(dataDir, colabLimit, options.performancePrompts?.[shot.id]);
        if (preparing) {
          batch.push(await colab.prepare(character, audio, frame, syncOptions));
          return;
        }
        result = recovery ? await colab.recover(character, audio, frame, syncOptions)
          : await colab.sync(character, audio, frame, syncOptions);
        colabUsage = result.colab;
        remainingCU -= colabDebit(colabUsage);
      } else if (recovery || provider === "modal") {
        const modal = new ModalLongCatLipSyncProvider(dataDir, modalGpu, options.performancePrompts?.[shot.id], modalVersion);
        result = recovery
          ? await modal.recover(character, audio, frame, syncOptions, recovery.modalGpu)
          : await modal.sync(character, audio, frame, syncOptions);
      } else {
        const sync = new KlingLipSyncProvider();
        result = await sync.sync(character, audio, frame, syncOptions);
      }
    } catch (error) {
      if (packet && !packetReserved) return {ok:false,reasoning:"Packet stopped before launch. "+(error as Error).message};
      if (preparing) return {ok:false, reasoning:"Colab preparation stopped before submission. " + (error as Error).message};
      if (error instanceof ColabHeld) {
        closeColabReservation(db, projectId, shot.id, reservationId, { heldReceipt: error.receiptPath });
        held ??= {ok:false, reasoning:error.message};
        return;
      }
      return { ok:false, reasoning:`Speaking request remains outstanding (${reservationId}): ${(error as Error).message}` };
    }
    if (!result.media) return { ok: false, reasoning: `Lip-sync provider returned no media for ${shot.id}; no clip was selected.` };
    const now = Date.now(), attempt = randomUUID();
    const warning = "captionCheck" in result && result.captionCheck?.status === "suspect"
      ? `Caption warning for ${attempt} at ${result.captionCheck.firstMs} ms. Check for unwanted lettering before selecting this shot.` : "";
    // A provider completion is evidence, never producer approval.  Keep the
    // candidate and cost, but do not create a timeline clip until the
    // producer accepts this particular attempt.
    db.exec("BEGIN IMMEDIATE");
    try {
      if ((packet || colabLimit !== undefined) && db.prepare("SELECT id FROM edit_commands WHERE idempotency_key=?").get(`avatar-settled:${reservationId}`)) {
        db.exec("COMMIT");
        return;
      }
      if (result.cost === null && db.prepare("SELECT id FROM edit_commands WHERE idempotency_key=?").get(`modal-render:${reservationId}`)) {
        db.exec("COMMIT");
        return;
      }
      // The attempt schema requires a number. A provisional Modal attempt has
      // an open reservation and no booked ledger entry until reconciliation.
      db.prepare(`INSERT INTO generation_attempts (id,shot_id,provider,model,operation,prompt,status,result_asset_path,cost_usd,created_at) VALUES (?,?,?,?,?,?,'hold_for_review',?,?,?)`).run(attempt, shot.id, result.provenance.provider, result.provenance.model, "lip_sync", result.provenance.prompt,result.media.path, result.cost?.usd ?? 0, now);
      if (colabUsage) {
        closeColabReservation(db, projectId, shot.id, reservationId, { attemptId: attempt, usage: colabUsage });
      } else if (result.cost === null) {
        retainModalLipSyncRender(db, projectId, shot.id, reservationId, attempt, result.metering);
      } else {
        db.prepare(`INSERT INTO cost_ledger_entries (id,project_id,generation_attempt_id,amount_usd,created_at) VALUES (?,?,?,?,?)`).run(randomUUID(), projectId, attempt, result.cost.usd, now);
        settleAvatarSpend(db,projectId,reservationId,attempt);
      }
      bindAttemptRevision(db,projectId,attempt,authorization);
      if (warning) db.prepare("INSERT INTO review_notes (id,project_id,subject_type,subject_id,source,note,resolved,created_at) VALUES (?,?,'shot',?,'qc',?,0,?)")
        .run(randomUUID(),projectId,shot.id,warning,now);
      const fallback = modalVersion==="1.5" && options.modalVersion===undefined && !recovery
        ? " LongCat 1.6 weights unavailable during preflight. Used the 1.5 backup." : "";
      const pendingMetering = colabUsage
        ? ` Colab ${colabUsage.gpu}, estimated ${colabUsage.estimatedCU.toFixed(2)} CU, ${colabUsage.recoveries} checkpoint recoveries.`
        : result.cost === null ? " Modal usage remains provisional until billing reconciliation." : "";
      db.prepare(`INSERT INTO review_notes (id,project_id,subject_type,subject_id,source,note,resolved,created_at) VALUES (?,?,'shot',?,'qc',?,0,?)`).run(randomUUID(), projectId, shot.id, `Lip-sync candidate ${attempt} returned by ${result.provenance.model}; producer review is required before it can become a clip.${fallback}${pendingMetering}`, now);
      db.exec("COMMIT");
    }catch(error){db.exec("ROLLBACK");throw error;}
    if (warning) {
      if (!colabUsage) return {ok:false,reasoning:warning};
      held ??= {ok:false,reasoning:warning};
    }
    made++;
  }
  if (!recovering && provider === "colab" && pendingShots.length > 1) {
    // Reserve and validate the whole group locally. The bridge asks again for
    // authorization and checks the preceding output before starting each take.
    let submitted = false;
    try {
      for (const shot of pendingShots) {
        const stop = await processShot(shot, true);
        if (stop) return stop;
      }
      submitted = true;
      await runColabBatch(batch);
    } catch (error) {
      return {ok:false,reasoning:submitted
        ? "Colab batch interrupted. Verify runtime shutdown and reconcile the original reservations before retrying."
        : (error as Error).message};
    } finally {
      if (!submitted) for (const [shotId, reservation] of recoveries) {
        closeColabReservation(db,projectId,shotId,reservation.reservationId,{notSubmitted:true});
      }
    }
  }
  for (const shot of workShots) {
    if (batch.length && !recoveries.has(shot.id)) continue;
    const stop = await processShot(shot, false);
    if (stop) return stop;
  }
  if (held) return held;
  return made === 0 ? { ok: true, reasoning: `${master.reasoning} Every speaking treatment already has an accepted selected clip; narration was not lip-synced.` } : { ok: false, reasoning: `${master.reasoning} Recorded ${made} speaking lip-sync candidate(s), all held for producer review; narration was not lip-synced.` };
};
import { observeWork } from "../observed-work.js";

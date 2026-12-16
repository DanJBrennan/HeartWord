import { bindShotUtterance } from "../voice-lipsync/utterance-binding.js";
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { crewBriefHash, digest, loadChapterSource, loadCrewBrief } from "./crew-context.js";
import type { CrewBrief, CrewResult } from "./crew-types.js";
import { latestCrewRun, requireCurrentPlan } from "./crew-store.js";
import { newProductionRecord } from "./production-record.js";
import { validateEmotionalTreatment } from "./emotional-treatment.js";
import { parseVerseRange } from "../scene-breakdown/build-scenes.js";
import { isFraming, planCoverage, validateFraming } from "../casting/coverage.js";
import { speechCoverageSegments } from "../ingestion/continuous-speech.js";
import { incompleteSpeakerAttributionHold, missingSpeakerAttributionHold } from "../ingestion/speaker-attribution-gate.js";

export function planSources(db: DatabaseSync, target: string) {
  return db.prepare(`SELECT p.id,p.language,r.id AS revision FROM projects p JOIN projects t ON t.id=?
    JOIN production_runs r ON r.id=(SELECT id FROM production_runs WHERE project_id=p.id AND phase='planning'
      ORDER BY created_at DESC,rowid DESC LIMIT 1)
    WHERE lower(p.book)=lower(t.book) AND p.chapter=t.chapter AND lower(p.language)<>lower(t.language)
    AND r.status='approved' ORDER BY p.language`).all(target) as {id:string;language:string;revision:string}[];
}

function inRange(ref: string, verse: number) {
  const {start,end} = parseVerseRange(ref);
  return start <= verse && verse <= end;
}

function prepare(db: DatabaseSync, root: string, target: string, donor: string) {
  const origin = planSources(db,target).find(p => p.id === donor);
  if (!origin) throw new Error("Choose an approved plan for the same chapter in another language.");
  if (latestCrewRun(db,target,"planning") || db.prepare("SELECT 1 FROM shots s JOIN scenes c ON c.id=s.scene_id WHERE c.project_id=?").get(target))
    throw new Error("Reuse is available before target shot planning. Existing work is protected.");
  const run = requireCurrentPlan(db,root,donor);
  const original = JSON.parse(run.brief_json) as CrewBrief;
  const result = JSON.parse(run.result_json!) as CrewResult;
  const treatment = validateEmotionalTreatment(result.contributions.creative_director!.emotionalTreatment,original);
  const {project,source,audio,approvedRegion} = loadChapterSource(db,root,target,"planning");
  const segments = speechCoverageSegments(db,target,root);
  const hold = incompleteSpeakerAttributionHold(source.reference,segments) ??
    missingSpeakerAttributionHold(source.reference,segments.filter(s => s.speakerId || s.reviewedNarration).length);

  const scenes = db.prepare("SELECT id,sequence,verse_start,verse_end FROM scenes WHERE project_id=? ORDER BY sequence")
    .all(target) as {id:string;sequence:number;verse_start:string;verse_end:string}[];
  if (!scenes.length) throw new Error("Run scene breakdown on the target recording first.");
  const cast = db.prepare(`SELECT c.id,c.name,min(v.id) AS version FROM characters c JOIN character_versions v
    ON v.character_id=c.id AND v.status='approved' WHERE c.canon_status='approved' AND c.region=?
    AND (c.scope_kind='global' OR (lower(c.scope_book)=lower(?) AND (c.scope_kind='book' OR c.scope_chapter=?)))
    GROUP BY c.id HAVING count(*)=1 ORDER BY c.name,c.id`).all(approvedRegion,project.book,project.chapter) as {id:string;name:string;version:string}[];
  const localTerms = [origin.language,...original.canon.map(c=>c.region)].map(t=>t.toLowerCase());
  const flag = (text:string) => localTerms.some(t=>text.toLowerCase().includes(t)) ||
    /\b(?:\d+:\d{2}|\d+(?:\.\d+)?\s*(?:ms|s|seconds?)\b|v\d+\b)/i.test(text);
  const roleName=(name:string,language:string)=> {
      const suffix=" ("+language.toLowerCase()+")";
      return name.toLowerCase().endsWith(suffix) ? name.slice(0,-suffix.length).toLowerCase() : name.toLowerCase();
    };
  const roles = original.canon.filter(c => original.shots.some(s=>s.characterIds.includes(c.id))).map(c=>{
    const matches = cast.filter(t=>roleName(t.name,project.language)===roleName(c.name,origin.language));
    return {id:c.id,name:c.name,targetId:matches.length===1 ? matches[0]!.id : ""};
  });
  const shots = original.shots.map(s=>{
    const range = parseVerseRange(s.verseRef);
    const scene = scenes.find(c=>parseVerseRange(c.verse_start).start<=range.start && parseVerseRange(c.verse_end).end>=range.start);
    if (!scene) throw new Error("Target scene breakdown does not cover "+s.verseRef);
    const intervals = audio.filter(a=>{
      if (!a.verseRef || a.provenance==="unassigned_source_interval") return false;
      const ref = parseVerseRange(a.verseRef);
      return ref.start<=range.end && ref.end>=range.start;
    }).map(({id,startMs,endMs,speakerId,speechRun})=>({id,startMs,endMs,speakerId,runId:speechRun?.id}));
    if (!intervals.length) throw new Error("Missing target audio for "+s.verseRef);
    return {id:s.id, label:s.sceneSequence+"."+String(s.sequence).padStart(2,"0"),sceneId:scene.id,
      verseRef:s.verseRef, text:source.text.filter(v=>inRange(s.verseRef,v.verse)).map(v=>v.text).join(" "),
      action:s.action,localize:flag(s.action),framing:s.framing,cameraMovement:s.cameraMovement,roles:s.characterIds,
      speaker:s.needsLipSync?s.dialogueCharacterId:null,intervals};
  });
  const preview = {hold,origin,cast,roles,shots,progression:treatment.progression,localizeProgression:flag(treatment.progression),
    beats:treatment.beats.map(b=>({localize:Object.entries({experience:b.audienceExperience,response:b.characterResponse,intensity:b.intensity,
      means:b.filmableMeans,progression:b.progression,limitations:b.limitations}).filter(([,v])=>flag(v)).map(([k])=>k),verseRef:b.sourceTrigger.verseRef,experience:b.audienceExperience,response:b.characterResponse,
      intensity:b.intensity,means:b.filmableMeans,progression:b.progression,limitations:b.limitations}))};
  const token = digest(JSON.stringify({target,preview,source,audio,scenes}));
  return {preview:{...preview,token},scenes};
}

export function previewPlan(db: DatabaseSync, root: string, target: string, donor: string) {
  return prepare(db,root,target,donor).preview;
}
export type PlanPreview = ReturnType<typeof previewPlan>;
export interface PlanChoices {
  token:string; approved:boolean; cast:Record<string,string>; actions:Record<string,string>;
  bindings?:Record<string,{segment:string;startMs:number;endMs:number;evidence:string}>;
  offscreen:string[]; progression:string; beats:PlanPreview["beats"];
}
function prose(value:string) {
  if(typeof value!=="string" || !value.trim() || value.length>12000) throw new Error("Review each direction before approving.");
  return value.trim();
}

/** Save the producer's adaptation as the first ordinary planning revision. No donor media or approvals. */
export function adaptPlan(db:DatabaseSync,root:string,target:string,donor:string,choices:PlanChoices) {
  if(choices.approved!==true) throw new Error("Review and approve the target plan first.");
  db.exec("BEGIN IMMEDIATE");
  try {
    const {preview:p,scenes} = prepare(db,root,target,donor);
    if(p.token!==choices.token) throw new Error("Planning inputs changed. Preview again.");
    if(p.hold) throw new Error(p.hold);
    if (p.localizeProgression && choices.progression.trim()===p.progression.trim()) throw new Error("Adapt the chapter progression for the target edition.");
    const mapping = new Map(p.roles.map(role=>{
      const id = choices.cast[role.id];
      if(!p.cast.some(c=>c.id===id)) throw new Error("Choose an approved target character for "+role.name);
      return [role.id,id!] as const;
    }));
    const now=Date.now(), revision=randomUUID();
    const counts = new Map<string,number>();
    let lastScene=-1;
    const links = p.shots.map(s=>{
      const sceneNumber=scenes.findIndex(sc=>sc.id===s.sceneId);
      if(sceneNumber<lastScene) throw new Error("The target scene boundaries would reorder the approved shots.");
      lastScene=sceneNumber;
      const id=randomUUID(), sequence=(counts.get(s.sceneId)??0)+1;
      counts.set(s.sceneId,sequence);
      const visible = s.roles.map(role=>mapping.get(role)!);
      if(new Set(visible).size!==visible.length) throw new Error("Two visible roles share one face in "+s.label);
      const speaker = s.speaker && !choices.offscreen.includes(s.id) ? mapping.get(s.speaker) : null;
      const speech = s.intervals.filter(a=>speaker && a.speakerId===speaker);
      if(speaker && !speech.length) throw new Error("Check the target speaker or choose offscreen speech for "+s.label);
      if(s.localize && choices.actions[s.id]?.trim()===s.action.trim()) throw new Error("Adapt the source-specific direction for "+s.label);
      const binding=speaker ? choices.bindings?.[s.id] : undefined;
      const coverage = planCoverage(binding ? binding.endMs-binding.startMs : speech.reduce((n,a)=>n+a.endMs-a.startMs,0));
      const framing = validateFraming(s.framing && isFraming(s.framing)?s.framing:"medium",!!speaker).framing;
      db.prepare(`INSERT INTO shots(id,scene_id,sequence,action,verse_ref,framing,camera_movement,needs_lip_sync,
        dialogue_character_id,coverage_plan,coverage_notes,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(id,s.sceneId,sequence,prose(choices.actions[s.id]!),s.verseRef,framing,s.cameraMovement,speaker?1:0,
          speaker??null,coverage.coveragePlan,coverage.notes,now);
      for(const character of visible) db.prepare("INSERT INTO shot_characters(shot_id,character_id) VALUES(?,?)").run(id,character);
      if (speaker && binding) {
        const interval=speech.find(a=>a.id===binding.segment);
        if(!interval) throw new Error("Choose a matched source segment for "+s.label);
        bindShotUtterance(db,{projectId:target,shotId:id,sourceSegmentId:interval.id,
          characterVersionId:p.cast.find(c=>c.id===speaker)!.version,approvedBy:"Producer via adapted plan",
          startMs:binding.startMs,endMs:binding.endMs,timingEvidence:binding.evidence,
          ...(interval.runId?{speechRunId:interval.runId}:{})},root);
      }
      return {sourceShotId:s.id,targetShotId:id};
    });
    if(scenes.some(sc=>!counts.has(sc.id))) throw new Error("The template leaves a target scene uncovered. Review the scene boundaries.");
    const brief=loadCrewBrief(db,root,target,"planning");
    const hash=crewBriefHash(brief,"planning");
    const treatment=validateEmotionalTreatment({version:1,progression:prose(choices.progression),pauses:[],cues:[],
      beats:p.beats.map(({verseRef},i)=>{
        const b=choices.beats[i]!;
        for(const field of p.beats[i]!.localize) {
          const key=field as keyof typeof b;
          if(String(b[key]).trim()===String(p.beats[i]![key]).trim()) throw new Error("Adapt "+field+" for "+verseRef);
        }
        const quote=brief.source.text.filter(v=>inRange(verseRef,v.verse)).map(v=>v.text).join(" ");
        const scope=parseVerseRange(verseRef);
        const shotIds=brief.shots.filter(s=>{
          const r=parseVerseRange(s.verseRef);
          return r.start<=scope.end && r.end>=scope.start;
        }).map(s=>s.id);
        return {id:"beat-"+(i+1),shotIds,sourceTrigger:{verseRef,textKind:"source",quote},audienceExperience:b.experience,
          characterResponse:b.response,intensity:b.intensity,filmableMeans:b.means,progression:b.progression,limitations:b.limitations};
      })},brief);
    const record=newProductionRecord(brief,revision,hash);
    for (const scene of record.snapshots) for (const layer of ["states","shots"] as const) {
      for (const entity of scene[layer]) for (const fact of Object.values(entity.facts)) {
        if (fact.status==="proposed") { fact.status="approved"; fact.approvalRecord="production_runs:"+revision+":producer-adaptation"; }
      }
    }
    record.status="accepted";
    const summary=`Producer adapted ${links.length} shots from ${p.origin.language} revision ${p.origin.revision}. Target casting and Scripture reviewed. Bind speaking intervals to the target performance before lip-sync.`;
    const result:CrewResult={status:"approved",calls:0,summary,productionRecord:record,emotionalTreatmentRequired:true,
      adaptation:{sourceProjectId:donor,sourceRunId:p.origin.revision,sourceLanguage:p.origin.language,shots:links,review:"producer"},
      contributions:{creative_director:{summary,directions:[],findings:[],emotionalTreatment:treatment},
        production_director:{summary,findings:[],directions:brief.shots.map(s=>({shotId:s.id,instruction:s.action,scriptureBasis:s.verseRef}))}}};
    db.prepare(`INSERT INTO production_runs(id,project_id,phase,brief_hash,brief_json,status,result_json,created_at,completed_at)
      VALUES(?,?,'planning',?,?,'approved',?,?,?)`).run(revision,target,hash,JSON.stringify(brief),JSON.stringify(result),now,now);
    requireCurrentPlan(db,root,target);
    db.exec("COMMIT");
    return {summary,runId:revision};
  } catch(e) { db.exec("ROLLBACK"); throw e; }
}

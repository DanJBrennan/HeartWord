/** Local bridge for the Mark 11–15 operator queue. Never accepts a provider token. */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { checkFilmSpend } from "../../src/pipeline/voice-lipsync/performance-direction.js";
import { settleCrewModelSpend } from "../../src/pipeline/creative-direction/model-spend.js";

const [, , file, project, action, chapter = "11"] = process.argv;
if (!["11", "12", "13", "14", "15"].includes(chapter)) throw new Error("Unsupported Mark chapter");
const scope = "mark" + chapter;
const recoveryType = "reconcile_" + scope + "_missing";
const claimType = "claim_" + scope + "_take";
if (!file || !project || !action) throw new Error("Missing ledger arguments");
const data = JSON.parse(readFileSync(0, "utf8"));
const db = new DatabaseSync(file);
const event = scope + "-gpu:" + data.provider + ":" + data.id;
const recoveryKey = (take: string) => scope + "-recovery:" + project + ":packet:" + take;
const startupKey = (take: string) => scope + "-vast-startup:" + project + ":" + take;
const unassignedKey = (take: string) => startupKey(take) + ":unassigned";
function startupFingerprint(attempt: typeof data, take: string) {
  const i = attempt.members.indexOf(take);
  const files = ["reference.png", "job.json"];
  if (attempt.engine === "longcat") files.push("speech.wav");
  const hashes = [attempt.takes.find((t: {id: string}) => t.id === take)?.requestSha256,
    ...files.map(name => attempt.inputs[i + "-" + name])];
  if (i < 0 || !["ltx", "longcat"].includes(attempt.engine) || hashes.some(h => !/^[a-f0-9]{64}$/.test(h)))
    throw new Error("Missing startup recovery inputs");
  return [attempt.engine, ...hashes].join(":");
}
function fingerprint(attempt: typeof data, take: string) {
  const i = attempt.members.indexOf(take);
  const hashes = [attempt.takes.find((t: {id: string}) => t.id === take)?.requestSha256,
    ...["reference.png", "job.json", "speech.wav"].map(name => attempt.inputs[i + "-" + name])];
  if (i < 0 || attempt.engine !== "longcat" || hashes.some(h => !/^[a-f0-9]{64}$/.test(h)))
    throw new Error("Missing LongCat recovery inputs");
  return hashes.join(":");
}
try {
  // Match the studio connection. On Windows it can keep the journal open
  // across crew calls, so a DELETE-mode commit can fail after writing pages.
  db.exec("PRAGMA busy_timeout = 10000; PRAGMA journal_mode = PERSIST;");
  db.exec("BEGIN IMMEDIATE");
  if (!db.prepare("SELECT 1 FROM projects WHERE id=? AND language='hatam' AND book='mark' AND chapter=?").get(project, Number(chapter)))
    throw new Error("Wrong project");
  if (action === "reserve") {
    const upperBoundUsd = data.limitCents / 100;
    // The increased authorization applies only to this Hatam Mark 12 production.
    const ceiling = chapter === "12" && project === "4535eb59-5336-48ca-b9d6-930a3d720e36" ? 200 : 100;
    if (!(upperBoundUsd > 0) || checkFilmSpend(db, project, upperBoundUsd).afterComparisonUsd > ceiling - 25)
      throw new Error("Preserve $25 for finishing");
    const append = db.prepare(`INSERT INTO edit_commands (id,project_id,sequence,command_type,payload,idempotency_key,applied_at)
      SELECT ?,?,COALESCE(MAX(sequence),0)+1,?,?,?,? FROM edit_commands WHERE project_id=?`);
    // Persist each take claim across crashes, even if someone copies the queue.
    for (const take of data.members) {
      // A confirmed capacity refusal can outlive available Vast credit.
      // Serialize reviewed, unassigned capacity refusals with any Vast claim.
      if (chapter === "15") {
        const key = (provider: string) => scope + ":" + project + ":" + provider + ":" + take;
        const capacityKey = key("packet") + ":capacity";
        const get = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?");
        const entry = (k: string) => JSON.parse(String(get.get(project, k)?.payload ?? "null"));
        const zero = (id: string) => db.prepare("SELECT amount_usd FROM cost_ledger_entries WHERE project_id=? AND id=?")
          .get(project, id)?.amount_usd === 0;
        const second = entry(capacityKey);
        const regionalKey = capacityKey + ":regional";
        const regional = entry(regionalKey);
        const rotate = data.capacityReview && second && data.provider === "packet";
        const alternateKey = regionalKey + (data.engine === "longcat" ? ":london" : ":a100");
        const retryKey = !rotate ? capacityKey : regional ? alternateKey : regionalKey;
        const retried = entry(regionalKey + ":london") || entry(regionalKey + ":a100") ||
          (!rotate && (regional || second));
        if (retried && data.provider !== "vast") throw new Error("Packet redispatch already claimed");
        if (data.packetTimeoutReview || (retried && !zero(retried.event))) {
          // A Packet connection lookup can fail after assignment but before SSH.
          // Leave its entire reservation in place alongside the new Vast hold.
          const audit = data.packetTimeoutReview;
          const original = retried && entry("crew-reservation:" + retried.event)?.attempt;
          if (!audit || !original || original.provider !== "packet" || original.engine !== "longcat" ||
              !original.capacityReview || retried.event !== scope + "-gpu:packet:" + audit.id ||
              db.prepare("SELECT 1 FROM cost_ledger_entries WHERE project_id=? AND id=?").get(project, retried.event) ||
              original.id !== audit.id || original.name !== audit.name || original.limitCents !== audit.limitCents ||
              JSON.stringify(original.members) !== JSON.stringify(data.members) ||
              startupFingerprint(original, take) !== startupFingerprint(data, take) ||
              audit.reason !== "held for reconciliation" || audit.error !== "TimeoutError" ||
              !audit.instance || audit.instance !== audit.ownerInstance || audit.releaseVerified !== true ||
              audit.noUpload !== true || audit.dashboardVerified !== true || audit.connected || audit.hostKeySha256 ||
              audit.renderStarts || Object.keys(audit.outputs).length || Object.keys(audit.received).length ||
              !(original.started < audit.finished && audit.finished <= audit.firstAbsentAt &&
                audit.lastAbsentAt >= audit.firstAbsentAt + 15 && audit.lastAbsentAt <= data.started) ||
              !/^[a-f0-9]{64}$/.test(audit.receiptSha256) || !/^[a-f0-9]{64}$/.test(audit.logSha256))
            throw new Error("Unverified Packet startup failure");
        }
        if (data.capacityReview) {
          const review = data.capacityReview;
          const prior = regional || second || entry(key("packet"));
          const original = prior && entry("crew-reservation:" + prior.event)?.attempt;
          if (rotate && (!original?.capacityReview || !zero(second.retryOf) ||
              (regional ? !zero(second.event) || original.gpu !== "rtx6000" ||
                !(original.engine === "ltx" && original.region === 108 && data.gpu === "a100" && data.region === 99 ||
                  original.engine === "longcat" && original.region === 99 && data.engine === "longcat" &&
                  data.gpu === "rtx6000" && data.region === 108)
              : original.region !== 84 || ![99,108].includes(data.region))))
            throw new Error("Invalid regional capacity review");
          if (data.provider !== "packet" || !original || original.provider !== "packet" ||
              prior.event !== scope + "-gpu:packet:" + review.id || !zero(prior.event) ||
              review.id === data.id || review.id !== original.id || review.reason !== "capacity" ||
              review.costCents !== 0 || review.instance || review.absent !== true ||
              review.cancelled !== true || !/^[a-f0-9]{64}$/.test(review.receiptSha256) ||
              Object.keys(review.outputs).length || Object.keys(review.received).length ||
              entry(key("vast")) || entry(startupKey(take)) || entry(recoveryKey(take)) ||
              data.limitCents !== original.limitCents ||
              JSON.stringify(data.members) !== JSON.stringify(original.members) ||
              startupFingerprint(original, take) !== startupFingerprint(data, take))
            throw new Error("Invalid capacity review");
          append.run(randomUUID(), project, claimType, JSON.stringify({take,event,retryOf:prior.event}),
            retryKey, Date.now(), project);
          continue;
        }
      }
      const unassignedRetry = chapter === "15" && db.prepare(
        "SELECT payload FROM edit_commands WHERE project_id=? AND command_type=? AND idempotency_key=?"
      ).get(project, recoveryType, unassignedKey(take));
      const startup = unassignedRetry || chapter !== "11" && db.prepare(
        "SELECT payload FROM edit_commands WHERE project_id=? AND command_type=? AND idempotency_key=?"
      ).get(project, recoveryType, startupKey(take));
      if (startup) {
        const prior = JSON.parse(String(startup.payload));
        if (prior.fingerprint !== startupFingerprint(data, take) || prior.event === event ||
            !["packet", "vast"].includes(data.provider)) throw new Error("Invalid startup retry");
        const key = (unassignedRetry ? unassignedKey(take) : startupKey(take)) + ":claimed:";
        if (data.provider === "vast") {
          const retry = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?")
            .get(project, key + "packet");
          const refusal = retry && db.prepare("SELECT amount_usd FROM cost_ledger_entries WHERE project_id=? AND id=?")
            .get(project, JSON.parse(String(retry.payload)).event);
          if (refusal?.amount_usd !== 0) {
            // An assigned Packet retry timed out before upload. Keep its
            // reservation open independently of the new Vast reservation.
            const audit = data.packetTimeoutReview;
            const id = retry && JSON.parse(String(retry.payload)).event;
            const reservation = id && db.prepare(
              "SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=? AND command_type='reserve_crew_spend'"
            ).get(project, "crew-reservation:" + id);
            const original = reservation && JSON.parse(String(reservation.payload)).attempt;
            if (chapter !== "13" || refusal || !audit || !original || original.provider !== "packet" ||
                id !== scope + "-gpu:packet:" + audit.id || original.id !== audit.id || original.name !== audit.name ||
                original.members.length !== 1 || data.members.length !== 1 || original.engine !== "longcat" ||
                original.limitCents !== audit.limitCents || startupFingerprint(original, take) !== prior.fingerprint ||
                audit.reason !== "held for reconciliation" || audit.error !== "TimeoutError" ||
                !audit.instance || audit.instance !== audit.ownerInstance || audit.releaseVerified !== true ||
                audit.noUpload !== true || audit.dashboardVerified !== true || audit.connected || audit.hostKeySha256 ||
                audit.renderStarts || Object.keys(audit.outputs).length || Object.keys(audit.received).length ||
                !(original.started < audit.finished && audit.finished <= audit.firstAbsentAt &&
                  audit.lastAbsentAt >= audit.firstAbsentAt + 15 && audit.lastAbsentAt <= data.started) ||
                !/^[a-f0-9]{64}$/.test(audit.receiptSha256) || !/^[a-f0-9]{64}$/.test(audit.logSha256))
              throw new Error("Retry Packet first");
          }
        }
        append.run(randomUUID(), project, claimType, JSON.stringify({take,event,retryOf:prior.event}),
          key + data.provider, Date.now(), project);
        continue;
      }
      const recovery = data.provider === "packet" && db.prepare(
        "SELECT payload FROM edit_commands WHERE project_id=? AND command_type=? AND idempotency_key IN (?,?) ORDER BY sequence DESC LIMIT 1"
      ).get(project, recoveryType, recoveryKey(take), recoveryKey(take) + ":render");
      if (recovery) {
        const previous = JSON.parse(String(recovery.payload));
        if (previous.afterAbsentLaunch && data.members.length !== 1)
          throw new Error("Isolate the missing render after a failed launch");
        if (previous.fingerprint !== fingerprint(data, take) || previous.event === event)
          throw new Error("Changed recovery request or reused lease");
        // One claim per explicit reconciliation. A launch can fail before any render.
        append.run(randomUUID(), project, claimType, JSON.stringify({take,event,retryOf:previous.event}),
          recoveryKey(take) + (previous.afterAbsentLaunch ? ":render:claimed" : ":claimed"), Date.now(), project);
        continue;
      }
      append.run(randomUUID(), project, claimType, JSON.stringify({take,event}),
        scope + ":" + project + ":" + data.provider + ":" + take, Date.now(), project);
    }
    append.run(randomUUID(), project, "reserve_crew_spend",
      JSON.stringify({reservationId:data.id,eventId:event,upperBoundUsd,attempt:data}),
      "crew-reservation:" + event, Date.now(), project);
  } else if ((action === "settle" && Number.isSafeInteger(data.costCents) && data.costCents >= 0) ||
             (action === "review-startup" && data.startupFailureVerified === true && !data.reviewedMissing)) {
    const retained = action === "review-startup";
    if (!retained) {
      const cost = data.costCents / 100;
      db.prepare("INSERT INTO cost_ledger_entries (id,project_id,generation_attempt_id,amount_usd,created_at) VALUES (?,?,NULL,?,?)")
        .run(event, project, cost, Date.now());
      settleCrewModelSpend(db, project, data.id, event, cost);
    }
    const interrupted = data.provider === "vast" && data.reviewedMissing !== undefined;
    if (data.startupFailureVerified || interrupted) {
      const row = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?")
        .get(project, "crew-reservation:" + event);
      const original = JSON.parse(String(row?.payload)).attempt;
      const removed = data.releaseVerified === true && Number.isSafeInteger(data.instance) && data.instance > 0 &&
        data.instance === data.ownerInstance;
      const collision = !data.instance && !data.ownerInstance && data.launchAbsentVerified === true &&
        Number.isSafeInteger(data.competingInstance) && data.competingInstance > 0 &&
        data.competingLabel && data.competingLabel !== original.name &&
        original.offer?.id && original.offer.id === data.competingOffer;
      // A failed PUT may never return a contract ID. Keep the entire reservation
      // while the operator checks live inventory and all instance charge rows.
      const audit = data.unassignedAudit;
      const unassigned = audit && data.launchAbsentVerified === true &&
        original.instance === undefined && data.instance === undefined && data.ownerInstance === undefined &&
        data.competingInstance === undefined && data.releaseVerified !== true &&
        audit.label === original.name && audit.offer === original.offer?.id && Number.isSafeInteger(audit.offer) &&
        audit.noOwnerOrUpload === true && audit.watchdogArmed === true &&
        Number.isSafeInteger(audit.totalRows) && audit.totalRows > 0 && audit.matchedOtherRows === audit.totalRows &&
        audit.labelMatches === 0 && audit.from <= original.started && audit.through >= data.finished + 300 &&
        Number.isFinite(audit.through) && data.lastAbsentAt >= audit.through &&
        /^[a-f0-9]{64}$/.test(audit.evidenceSha256);
      const pending = retained && (removed || collision || unassigned) && data.costCents === undefined &&
        data.reason === "held for reconciliation" && data.billingPending === true &&
        data.firstAbsentAt > data.finished && data.lastAbsentAt - data.firstAbsentAt >= 15 &&
        !db.prepare("SELECT 1 FROM cost_ledger_entries WHERE id=?").get(event);
      const billed = !retained && removed && data.instance === data.billingInstance &&
        data.costCents <= original.limitCents && Number.isFinite(data.billedUsd) && data.billedUsd >= 0 &&
        Math.ceil(data.billedUsd*100) === data.costCents;
      if (chapter === "11" || data.provider !== "vast" || original.provider !== "vast" ||
          data.dashboardVerified !== true || !(pending || billed) || data.name !== original.name ||
          !(data.finished > original.started) || !original.members.length ||
          JSON.stringify(data.members) !== JSON.stringify(original.members))
        throw new Error("Incomplete Vast reconciliation");
      let eligible = original.members;
      if (interrupted) {
        const returned = Object.keys(data.outputs);
        eligible = original.members.filter((id: string) => !Object.hasOwn(data.outputs, id));
        // A lost SFTP channel can leave a rendered job without any local file.
        // Require an audited interruption during the first render, never an
        // ordinary model error or a missing checksum on a downloaded file.
        const loss = data.connectionLossAudit;
        const firstStart = data.renderStarts?.[original.members[0]];
        const dropped = !returned.length && loss?.noLocalMedia === true &&
          loss.error === "SSHException: Server connection dropped" &&
          /^[a-f0-9]{64}$/.test(loss.logSha256) && Object.keys(data.renderStarts ?? {}).length === 1 &&
          Number.isFinite(firstStart) && original.started <= data.connected && data.connected <= firstStart &&
          firstStart <= data.finished && data.firstAbsentAt >= data.finished &&
          Number.isFinite(data.lastAbsentAt) && data.lastAbsentAt - data.firstAbsentAt >= 15;
        // The pace monitor may release a slow worker partway through the
        // next take. Require a complete prefix and a timed missing render.
        const nextStart = data.renderStarts?.[eligible[0]];
        const slowPartial = data.reason === "Sustained slow steps project a timeout." &&
          returned.length > 0 && data.settlementPending === true &&
          Number.isFinite(nextStart) && nextStart < data.finished &&
          returned.every((id, index) => id === original.members[index] && data.received[id] <= nextStart);
        if (!billed || data.costCents <= 0 || data.startupFailureVerified || !data.connected ||
            !/^[a-f0-9]{64}$/.test(data.hostKeySha256) ||
            (data.reason !== "held for reconciliation" && !slowPartial) ||
            original.engine !== "longcat" || (!returned.length && !dropped) || !eligible.length ||
            !data.returnedHashesVerified || Object.keys(data.received).length !== returned.length ||
            !returned.every(id => original.members.includes(id) && /^[a-f0-9]{64}$/.test(data.outputs[id]) &&
              data.connected <= data.received[id] && data.received[id] <= data.finished) ||
            JSON.stringify(eligible) !== JSON.stringify(data.reviewedMissing))
          throw new Error("Incomplete Vast partial return");
      } else if (data.startupFailureVerified !== true || data.connected || data.hostKeySha256 ||
                 Object.keys(data.outputs).length || Object.keys(data.received).length || data.renderStarts) {
        throw new Error("Incomplete Vast startup reconciliation");
      }
      for (const take of eligible) {
        const fp = startupFingerprint(original, take);
        if (startupFingerprint(data, take) !== fp) throw new Error("Changed startup inputs");
        let key = startupKey(take);
        // A failed PUT on the fallback of a reconciled interruption consumed
        // the claim without ever assigning a worker. Keep the full hold.
        if (chapter === "15" && pending && unassigned) {
          const get = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?");
          const earlier = get.get(project, key);
          if (earlier) {
            const prev = JSON.parse(String(earlier.payload));
            const claim = JSON.parse(String(get.get(project, key + ":claimed:vast")?.payload));
            if (!prev.interrupted || prev.fingerprint !== fp || prev.event !== claim.retryOf || claim.event !== event)
              throw new Error("Expected an unassigned interruption fallback");
            key = unassignedKey(take);
          }
        }
        db.prepare(`INSERT INTO edit_commands (id,project_id,sequence,command_type,payload,idempotency_key,applied_at)
          SELECT ?,?,COALESCE(MAX(sequence),0)+1,?,?,?,? FROM edit_commands WHERE project_id=?`)
          .run(randomUUID(), project, recoveryType, JSON.stringify({take,event,instance:data.instance,fingerprint:fp,
            retained,interrupted,competingInstance:data.competingInstance}),
            key, Date.now(), project);
      }
    }
    // Only explicit operator reconciliation of a partial or absent Packet launch can
    // authorize a retry. Normal settlement and unresolved reservations never do.
    if (data.reviewedMissing && !interrupted) {
      const row = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?")
        .get(project, "crew-reservation:" + event);
      const original = JSON.parse(String(row?.payload)).attempt;
      const absent = data.launchAbsentVerified === true && !original.instance && !data.instance &&
        !Object.keys(data.outputs).length && !Object.keys(data.received).length &&
        data.costCents === 0 && data.reviewedMissing.length === original.members.length &&
        original.members.every((id: string) => data.reviewedMissing.includes(id));
      const partial = data.instance && Object.keys(data.outputs).length && data.costCents > 0 &&
        Object.keys(data.outputs).every(id => original.members.includes(id) && Object.hasOwn(data.received, id));
      // A local reserve timeout occurs before the first provider request.
      // Independent active rentals may debit the shared wallet meanwhile.
      const pre = data.cancelledBeforeRent;
      const localOnly = chapter === "15" && absent && pre?.stage === "ledger.reserve" &&
        pre.cancelled === true && pre.noOwnerOrTransfer === true && pre.logLeaseId === data.id &&
        /^[a-f0-9]{64}$/.test(pre.logSha256) && /^[a-f0-9]{64}$/.test(pre.inventorySha256) &&
        pre.firstAbsentAt > data.finished && pre.lastAbsentAt - pre.firstAbsentAt >= 15 &&
        Number.isSafeInteger(data.afterCents) && pre.firstBalanceCents === data.afterCents &&
        !data.connected && !data.hostKeySha256 && !data.renderStarts;
      if (data.provider !== "packet" || data.reason !== "held for reconciliation" ||
          !(absent || partial) || !data.finished || !data.releaseVerified || !data.dashboardVerified ||
          data.costCents > original.limitCents ||
          (!localOnly && original.beforeCents - data.afterCents !== data.costCents))
        throw new Error("Incomplete reconciliation");
      for (const take of data.reviewedMissing) {
        if (Object.hasOwn(data.outputs, take) || Object.hasOwn(data.received, take))
          throw new Error("Cannot retry returned footage");
        const fingerprintValue = fingerprint(original, take);
        const afterAbsentLaunch = data.afterAbsentLaunch === true;
        if (afterAbsentLaunch) {
          const prior = db.prepare("SELECT payload FROM edit_commands WHERE project_id=? AND idempotency_key=?");
          const claim = JSON.parse(String(prior.get(project, recoveryKey(take) + ":claimed")?.payload));
          const previous = JSON.parse(String(prior.get(project, recoveryKey(take))?.payload));
          const debit = db.prepare("SELECT amount_usd FROM cost_ledger_entries WHERE project_id=? AND id=?")
            .get(project, previous.event);
          if (!partial || previous.instance || debit?.amount_usd !== 0 || previous.event !== claim.retryOf ||
              claim.event !== event || previous.fingerprint !== fingerprintValue)
            throw new Error("Expected a partial return after a verified absent launch");
        }
        db.prepare(`INSERT INTO edit_commands (id,project_id,sequence,command_type,payload,idempotency_key,applied_at)
          SELECT ?,?,COALESCE(MAX(sequence),0)+1,?,?,?,? FROM edit_commands WHERE project_id=?`)
          .run(randomUUID(), project, recoveryType, JSON.stringify({take,event,instance:data.instance,fingerprint:fingerprintValue,afterAbsentLaunch}),
            recoveryKey(take) + (afterAbsentLaunch ? ":render" : ""), Date.now(), project);
      }
    }
  } else throw new Error("Invalid GPU ledger operation");
  db.exec("COMMIT");
} finally {
  db.close();
}

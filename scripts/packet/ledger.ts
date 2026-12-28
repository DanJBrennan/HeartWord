/** Local bridge for the Mark 11 operator queue. Never accepts a provider token. */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { checkFilmSpend } from "../../src/pipeline/voice-lipsync/performance-direction.js";
import { settleCrewModelSpend } from "../../src/pipeline/creative-direction/model-spend.js";

const [, , file, project, action] = process.argv;
if (!file || !project || !action) throw new Error("Missing ledger arguments");
const data = JSON.parse(readFileSync(0, "utf8"));
const db = new DatabaseSync(file);
const event = "mark11-gpu:" + data.provider + ":" + data.id;
try {
  db.exec("BEGIN IMMEDIATE");
  if (!db.prepare("SELECT 1 FROM projects WHERE id=? AND language='hatam' AND book='mark' AND chapter=11").get(project))
    throw new Error("Wrong project");
  if (action === "reserve") {
    const upperBoundUsd = data.limitCents / 100;
    if (!(upperBoundUsd > 0) || checkFilmSpend(db, project, upperBoundUsd).afterComparisonUsd > 75)
      throw new Error("Preserve $25 for finishing");
    const append = db.prepare(`INSERT INTO edit_commands (id,project_id,sequence,command_type,payload,idempotency_key,applied_at)
      SELECT ?,?,COALESCE(MAX(sequence),0)+1,?,?,?,? FROM edit_commands WHERE project_id=?`);
    // Persist each take claim across crashes, even if someone copies the queue.
    for (const take of data.members) {
      append.run(randomUUID(), project, "claim_mark11_take", JSON.stringify({take,event}),
        "mark11:" + project + ":" + data.provider + ":" + take, Date.now(), project);
    }
    append.run(randomUUID(), project, "reserve_crew_spend",
      JSON.stringify({reservationId:data.id,eventId:event,upperBoundUsd,attempt:data}),
      "crew-reservation:" + event, Date.now(), project);
  } else if (action === "settle" && Number.isSafeInteger(data.costCents) && data.costCents >= 0) {
    const cost = data.costCents / 100;
    db.prepare("INSERT INTO cost_ledger_entries (id,project_id,generation_attempt_id,amount_usd,created_at) VALUES (?,?,NULL,?,?)")
      .run(event, project, cost, Date.now());
    settleCrewModelSpend(db, project, data.id, event, cost);
  } else throw new Error("Invalid GPU ledger operation");
  db.exec("COMMIT");
} finally {
  db.close();
}

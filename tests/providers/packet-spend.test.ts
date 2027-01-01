import { createRequire } from "node:module";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";
import { videoSpend } from "../../src/pipeline/media-generation/video-spend.js";
import {
  checkFilmSpend,
  reconcileAvatarBudget,
  reserveAvatarSpend,
  findOutstandingAvatarReservation,
  settleAvatarSpend,
} from "../../src/pipeline/voice-lipsync/performance-direction.js";
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");

it("reserves the increased ceiling only for Dan's Mark 12 project and retains $25", () => {
  const dir = mkdtempSync(join(tmpdir(), "hw-ceiling-"));
  const file = join(dir, "fixture.sqlite");
  const project = "4535eb59-5336-48ca-b9d6-930a3d720e36";
  try {
    const db = new DatabaseSync(file);
    try {
      db.exec(readFileSync("src/db/schema.sql", "utf8"));
      for (const id of [project, "other"]) {
        db.prepare("INSERT INTO projects(id,language,book,chapter,created_at,updated_at) VALUES(?,'hatam','mark',?,1,1)").run(id,id===project?12:13);
        reconcileAvatarBudget(db, { projectId:id, actor:"test", evidence:"Synthetic ledger",
          unreportedUpperBoundUsd:0, outstandingUpperBoundUsd:0, idempotencyKey:"budget-"+id });
      }
    } finally { db.close(); }
    const reserve = (id:string, limitCents:number) => spawnSync(process.execPath,
      ["--import","tsx","scripts/packet/ledger.ts",file,id,"reserve",id===project?"12":"13"],
      {input:JSON.stringify({id:String(limitCents),limitCents,provider:"packet",members:[String(limitCents)]}),encoding:"utf8"});
    expect(reserve("other",7501).stderr).toContain("Preserve $25");
    expect(reserve(project,17500).status).toBe(0);
    expect(reserve(project,1).stderr).toContain("Preserve $25");
  } finally { rmSync(dir,{recursive:true,force:true}); }
}, 60000);

it("counts unresolved Packet rentals in the shared film budget and settles actual costs once", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync("src/db/schema.sql", "utf8"));
    db.exec(`INSERT INTO projects(id,language,book,chapter,created_at,updated_at) VALUES('p','test','mark',1,1,1);
 INSERT INTO scenes(id,project_id,sequence,verse_start,verse_end,created_at) VALUES('scene','p',1,'1','1',1);
 INSERT INTO shots(id,scene_id,sequence,action,created_at) VALUES('shot','scene',1,'test',1);
 INSERT INTO generation_attempts(id,shot_id,provider,model,operation,status,cost_usd,created_at)
 VALUES('video','shot','packet','ltx','generate_final_video','hold_for_review',0.12,1),
 ('audio','shot','packet','LongCat','lip_sync','hold_for_review',0.19,2);`);
    const spend = videoSpend(db, "p", "shot");
    expect(() => spend.reservePacket("job")).toThrow(/reconcile/);
    reconcileAvatarBudget(db, {
      projectId: "p",
      actor: "test",
      evidence: "Synthetic ledger",
      unreportedUpperBoundUsd: 0,
      outstandingUpperBoundUsd: 0,
      idempotencyKey: "budget",
    });
    spend.reservePacket("job");
    expect(() => spend.reservePacket("job")).toThrow(/Duplicate/);
    reserveAvatarSpend(db, "p", "shot", 1.5, undefined, undefined, "speech");
    expect(findOutstandingAvatarReservation(db, "p", "shot")?.packet).toBe(true);
    expect(checkFilmSpend(db, "p", 0).committedUsd).toBe(2.25);
    expect(() => checkFilmSpend(db, "p", 198)).toThrow(/budget/);
    spend.record("video", 0.12, 3);
    expect(() => spend.record("video", 0.12, 3)).toThrow();
    expect(checkFilmSpend(db, "p", 0).committedUsd).toBeCloseTo(1.62);
    db.exec("INSERT INTO cost_ledger_entries VALUES('ledger','p','audio',0.19,4)");
    settleAvatarSpend(db, "p", "speech", "audio");
    expect(checkFilmSpend(db, "p", 0).committedUsd).toBeCloseTo(0.31);
  } finally {
    db.close();
  }
});

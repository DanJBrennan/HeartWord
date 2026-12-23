import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { bounds } from "../../providers/packet/worker.js";
import { reserveCrewModelSpend, settleCrewModelSpend } from "../creative-direction/model-spend.js";

/** Reserve only at the launch handshake. A lost response leaves the paid job
 * held and its full ceiling outstanding, even if no candidate was imported. */
export function videoSpend(db: DatabaseSync, projectId: string, shotId: string) {
  let reservation: string | undefined;
  let eventId: string = randomUUID();
  function reservePacket(id: string) {
    if (reservation) throw new Error("Duplicate Packet launch.");
    eventId = "packet-video:" + shotId + ":" + id;
    reservation = reserveCrewModelSpend(db, projectId, eventId, bounds.ltx);
  }
  function record(attemptId: string, cost: number, now: number) {
    if (reservation) db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        "INSERT INTO cost_ledger_entries (id,project_id,generation_attempt_id,amount_usd,created_at) VALUES (?,?,?,?,?)",
      ).run(eventId, projectId, attemptId, cost, now);
      if (reservation) settleCrewModelSpend(db, projectId, reservation, eventId, cost);
      if (reservation) db.exec("COMMIT");
    } catch (error) {
      if (reservation) db.exec("ROLLBACK");
      throw error;
    }
  }
  return { reservePacket, record };
}

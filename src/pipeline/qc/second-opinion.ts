import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { generateJsonWithImagesMetered, GEMINI_TEXT_MODEL } from "../../providers/gemini-text.js";
import { productionAssetPath, planningRegion } from "../creative-direction/crew-context.js";
import { reserveCrewModelSpend, settleCrewModelSpend } from "../creative-direction/model-spend.js";
import { requireCurrentPlan, usesProducerReview } from "../creative-direction/crew-store.js";
import { validatePendingKeyframe } from "../media-generation/external-keyframes.js";
import type { CrewBrief } from "../creative-direction/crew-types.js";
import { parseVerseRange } from "../scene-breakdown/build-scenes.js";

export function pendingFrame(db:DatabaseSync,root:string,project:string,id:string) {
  if (!usesProducerReview(requireCurrentPlan(db,root,project))) throw new Error("Select a current adapted plan.");
  const frame=db.prepare(`SELECT g.id,g.shot_id,g.result_asset_path FROM generation_attempts g
    JOIN shots s ON s.id=g.shot_id JOIN scenes c ON c.id=s.scene_id
    WHERE c.project_id=? AND g.id=? AND g.provider='codex_imagegen' AND g.operation='generate'
    AND g.status='hold_for_review' AND g.result_asset_path IS NOT NULL
    AND g.id=(SELECT id FROM generation_attempts WHERE shot_id=s.id AND operation='generate'
      ORDER BY created_at DESC,id DESC LIMIT 1)`).get(project,id) as {id:string;shot_id:string;result_asset_path:string}|undefined;
  if(!frame) throw new Error("Choose the latest pending Codex keyframe for this chapter.");
  return frame;
}

/** One explicit request, one image and its target canon. Advisory only, even on a clear verdict. */
export async function secondOpinion(db:DatabaseSync,root:string,project:string,id:string,question:string) {
  if(typeof question!=="string" || !question.trim() || question.length>1500) throw new Error("Describe what needs a second opinion.");
  const frame=pendingFrame(db,root,project,id);
  const {current,image}=validatePendingKeyframe(db,root,frame);
  const plan=requireCurrentPlan(db,root,project);
  const brief=JSON.parse(plan.brief_json) as CrewBrief;
  const shot=brief.shots.find(s=>s.id===frame.shot_id)!;
  const range=parseVerseRange(shot.verseRef);
  const passage=brief.source.text.filter(v=>v.verse>=range.start && v.verse<=range.end);
  const media=[{caption:"Candidate under review",mimeType:"image/png",data:readFileSync(image).toString("base64")},
    ...current.references.map(r=>({caption:"Approved "+r.category+" for "+r.name,
      mimeType:/\.jpe?g$/i.test(r.path)?"image/jpeg":"image/png",
      data:readFileSync(productionAssetPath(root,r.path)).toString("base64")}))];
  const prompt=`Give a second opinion on this one film still. Answer the producer's question using visible evidence.
Check the target cast against the supplied references. Identify uncertainty and suggest a specific correction if needed.
Region: ${planningRegion(current.project)}. Scripture: ${JSON.stringify(passage)}.
Action: ${shot.action}. Framing: ${shot.framing}. Question: ${question}`;
  const key="keyframe-opinion:"+id+":"+randomUUID();
  const reservation=reserveCrewModelSpend(db,project,key);
  const response=await generateJsonWithImagesMetered<{assessment:string}>(prompt,media,
    {type:"OBJECT",properties:{assessment:{type:"STRING"}},required:["assessment"]});
  const cost=response.usage?.totalTokenCount>0 && Number.isFinite(response.costUsd) && response.costUsd>=0 ? response.costUsd : null;
  const report=typeof response.result?.assessment==="string" && response.result.assessment.trim() || "No usable assessment. Keep on hold.";
  const summary=`Gemini second opinion for ${id} (${GEMINI_TEXT_MODEL}, revision ${plan.id})\n${question}\n${report}\n${cost===null?"Usage unknown. Reservation retained.":"Estimated USD "+cost}`;
  db.exec("BEGIN IMMEDIATE");
  try {
    if(cost!==null) {
      db.prepare("INSERT INTO cost_ledger_entries(id,project_id,generation_attempt_id,amount_usd,created_at) VALUES(?,?,?,?,?)")
        .run(key,project,id,cost,Date.now());
      settleCrewModelSpend(db,project,reservation,key,cost);
    }
    db.prepare("INSERT INTO review_notes(id,project_id,subject_type,subject_id,source,note,resolved,created_at) VALUES(?,?,'shot',?,'qc',?,0,?)")
      .run(randomUUID(),project,frame.shot_id,summary,Date.now());
    db.exec("COMMIT");
    return {summary,cost};
  } catch(e) { db.exec("ROLLBACK"); throw e; }
}

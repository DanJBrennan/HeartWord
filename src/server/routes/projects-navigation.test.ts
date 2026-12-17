import express from "express";
import { createRequire } from "node:module";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
const state=vi.hoisted(()=>({db:undefined as InstanceType<typeof DatabaseSync>|undefined,dir:"",runPipeline:vi.fn()}));
vi.mock("../../db/client.js",()=>({getDb:()=>state.db!,getDataDir:()=>state.dir}));
vi.mock("../../pipeline/orchestrator.js",()=>({runPipeline:state.runPipeline})); vi.mock("../../pipeline/voicing/index.js",()=>({runVoicing:vi.fn()})); vi.mock("../../pipeline/casting/index.js",()=>({runCasting:vi.fn()})); vi.mock("../../pipeline/media-generation/index.js",()=>({runMediaGeneration:vi.fn()})); vi.mock("../../pipeline/ingestion/parse-source-text.js",()=>({parseSourceTextByVerse:vi.fn(()=>[])})); vi.mock("../../pipeline/scene-breakdown/build-scenes.js",()=>({parseVerseRange:vi.fn(()=>({start:1,end:1}))})); vi.mock("../production-crew.js",()=>({buildProductionCrewView:vi.fn()}));
const { projectsRouter } = await import("./projects.js");
let db:InstanceType<typeof DatabaseSync>, server:ReturnType<express.Express["listen"]>, base:string, directory:string;
async function request(path:string, body?:unknown){const r=await fetch(base+path,{method:body?"POST":"GET",headers:body?{"content-type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined});return {status:r.status,body:await r.json() as Record<string,unknown>};}
beforeEach(async()=>{directory=mkdtempSync(join(tmpdir(),"heartword-project-nav-"));state.dir=directory;db=new DatabaseSync(":memory:");state.db=db;db.exec(readFileSync("src/db/schema.sql","utf8"));db.exec(`INSERT INTO projects (id,language,book,chapter,created_at,updated_at) VALUES ('m2','hatam','mark',2,1,1); INSERT INTO scenes (id,project_id,sequence,verse_start,verse_end,created_at) VALUES ('s2','m2',1,'Mark 2:1','Mark 2:1',1); INSERT INTO shots (id,scene_id,sequence,action,created_at) VALUES ('shot2','s2',1,'Existing shot',1); INSERT INTO generation_attempts (id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at) VALUES ('take2','shot2','test','test','generate','accepted','keep.png',0,1);`);const app=express();app.use(express.json());app.use("/api/projects",projectsRouter);await new Promise<void>(ok=>{server=app.listen(0,"127.0.0.1",ok);});base=`http://127.0.0.1:${(server.address() as {port:number}).port}/api/projects`;});
beforeEach(()=>state.runPipeline.mockReset());
it("requires a run-wide CU limit and rejects mixed provider controls",async()=>{
  state.runPipeline.mockResolvedValue({ok:true});
  for (const body of [
    {lipSyncProvider:"colab"}, {lipSyncProvider:"colab",colabLimitCU:"10"},
    {lipSyncProvider:"colab",colabLimitCU:-1}, {lipSyncProvider:"modal",colabLimitCU:10},
    {lipSyncProvider:"colab",modalVersion:"1.5",colabLimitCU:10},
    {lipSyncProvider:"colab",modalGpu:"H100",colabLimitCU:10},
  ]) expect((await request("/m2/run",body)).status).toBe(400);
  expect(state.runPipeline).not.toHaveBeenCalled();
  expect((await request("/m2/run",{lipSyncProvider:"colab",colabLimitCU:10})).status).toBe(200);
  expect(state.runPipeline).toHaveBeenCalledWith("m2",{provider:"colab",colabLimitCU:10});
});
afterEach(async()=>{await new Promise<void>(ok=>server.close(()=>ok()));db.close();if(relative(tmpdir(),directory).startsWith("heartword-project-nav-"))rmSync(directory,{recursive:true,force:true});});
it("opens distinct normalized chapter workspaces without mutating existing records",async()=>{const fresh=await request("/",{language:" Hatam ",book:" MARK ",chapter:4});expect(fresh.status).toBe(201);const m4=(fresh.body.project as {id:string}).id;expect(db.prepare("SELECT COUNT(*) AS n FROM shots WHERE id='shot2'").get()!.n).toBe(1);expect(db.prepare("SELECT COUNT(*) AS n FROM generation_attempts WHERE id='take2'").get()!.n).toBe(1);expect(db.prepare("SELECT COUNT(*) AS n FROM shots s JOIN scenes sc ON sc.id=s.scene_id WHERE sc.project_id=?").get(m4)!.n).toBe(0);const duplicate=await request("/",{language:"hatam",book:"mark",chapter:4});expect(duplicate.status).toBe(200);expect((duplicate.body.project as {id:string}).id).toBe(m4);const acts=await request("/",{language:"hatam",book:"acts",chapter:1});expect(acts.status).toBe(201);expect((acts.body.project as {book:string}).book).toBe("acts");for(const invalid of [{language:"hatam",book:"mark",chapter:-1},{language:"hatam",book:"mark",chapter:17}])expect((await request("/",invalid)).status).toBe(400);expect(db.prepare("SELECT COUNT(*) AS n FROM projects").get()!.n).toBe(3);});
it("returns the normal durable runner result without changing project data",async()=>{state.runPipeline.mockResolvedValue({projectId:"m2",stoppedAt:"ingestion",results:[{stage:"ingestion",ok:false,reasoning:"Source review required."}]});const result=await request("/m2/run",{});expect(result.status).toBe(200);expect(result.body).toMatchObject({stoppedAt:"ingestion",results:[{stage:"ingestion",ok:false}]});expect(state.runPipeline).toHaveBeenCalledWith("m2");expect(db.prepare("SELECT COUNT(*) AS n FROM projects").get()!.n).toBe(1);});
it("forwards an explicit Modal GPU or defaults to H100, and rejects invalid settings before starting", async () => {
  state.runPipeline.mockResolvedValue({ projectId: "m2", results: [] });
  expect((await request("/m2/run",{lipSyncProvider:"modal",modalVersion:"1.4"})).status).toBe(400);
  expect((await request("/m2/run", { lipSyncProvider: "modal" })).status).toBe(200);
  expect(state.runPipeline).toHaveBeenLastCalledWith("m2", { provider: "modal", modalGpu: "H100" });
  expect((await request("/m2/run", { lipSyncProvider: "modal", modalGpu: "A100-80GB" })).status).toBe(200);
  expect(state.runPipeline).toHaveBeenLastCalledWith("m2", { provider: "modal", modalGpu: "A100-80GB" });
  expect((await request("/m2/run", { lipSyncProvider: "modal", modalGpu: "A100-40GB" })).status).toBe(400);
  expect((await request("/m2/run", { modalGpu: "H100" })).status).toBe(400);
  expect(state.runPipeline).toHaveBeenCalledTimes(2);
});
it("lists provisional Modal metering, shows it separately in review, and reconciles an itemized charge once", async () => {
  const { reconcileAvatarBudget, reserveAvatarSpend, retainModalLipSyncRender } = await import("../../pipeline/voice-lipsync/performance-direction.js");
  reconcileAvatarBudget(db, { projectId: "m2", actor: "Producer", evidence: "Fixture budget", unreportedUpperBoundUsd: 0, outstandingUpperBoundUsd: 0, idempotencyKey: "initial-budget" });
  const reservationId = reserveAvatarSpend(db, "m2", "shot2", 1.5, "H100");
  db.exec("INSERT INTO generation_attempts (id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at) VALUES ('modal-take','shot2','modal','longcat','lip_sync','hold_for_review','generated/modal.mp4',0,2)");
  const identity = { appId: "ap-offline", callId: "fc-offline" };
  retainModalLipSyncRender(db, "m2", "shot2", reservationId, "modal-take", { ...identity, outputSha256: "a".repeat(64) });
  expect(await request("/m2/modal-metering")).toMatchObject({
    status: 200, body: { pending: [{ attemptId: "modal-take", ...identity, reservedUsd: 1.5 }] },
  });
  expect(await request("/m2/dailies")).toMatchObject({ status: 200, body: { attempts: [{ attempt_id: "modal-take", cost_usd: null }] } });
  const charge = { ...identity, meteredUsd: 0.21756811, actor: "Producer", evidence: "Itemized Modal statement for ap-offline" };
  const route = "/m2/lip-sync-candidates/modal-take/modal-metering";
  expect((await request(route, { ...charge, appId: "ap-other" })).status).toBe(400);
  expect(await request(route, charge)).toMatchObject({ status: 200, body: { meteredUsd: charge.meteredUsd, reused: false } });
  expect(await request(route, charge)).toMatchObject({ status: 200, body: { reused: true } });
  expect(await request("/m2/modal-metering")).toMatchObject({ status: 200, body: { pending: [] } });
  expect(await request("/m2/dailies")).toMatchObject({
    status: 200, body: { attempts: [{ attempt_id: "modal-take", cost_usd: charge.meteredUsd }] },
  });
  expect(db.prepare("SELECT COUNT(*) n FROM cost_ledger_entries WHERE generation_attempt_id='modal-take'").get()).toMatchObject({ n: 1 });
});

it("reports neutral, gap, and all-approved canon readiness from this chapter's planned cast",async()=>{expect(await request("/m2/canon-readiness")).toMatchObject({status:200,body:{planned:false,allApproved:false}});db.exec("INSERT INTO characters (id,name,scope_kind,canon_status,region,created_at,updated_at) VALUES ('c','Needed person','chapter','candidate','Papuan',1,1); INSERT INTO character_versions (id,character_id,version_label,status,created_at) VALUES ('v','c','v1','candidate',1); INSERT INTO shot_characters (shot_id,character_id) VALUES ('shot2','c');");expect(await request("/m2/canon-readiness")).toMatchObject({body:{planned:true,allApproved:false,gaps:[{name:'Needed person'}]}});db.exec("UPDATE characters SET canon_status='approved' WHERE id='c'; UPDATE character_versions SET status='approved' WHERE id='v';");expect(await request("/m2/canon-readiness")).toMatchObject({body:{planned:true,allApproved:true,gaps:[]}});});
it("reports every retained image-generation attempt and its honest chapter total",async()=>{db.exec("INSERT INTO generation_attempts (id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at) VALUES ('retry','shot2','gemini','Nano Banana Pro','generate','retry_modified','retry.png',0.14,2),('video','shot2','veo','Veo','generate_final_video','accepted','video.mp4',1.00,3);");const result=await request("/m2/image-generation-costs");expect(result).toMatchObject({status:200,body:{totalUsd:0.14,attempts:[{scene_sequence:1,shot_sequence:1,model:'test',cost_usd:0},{scene_sequence:1,shot_sequence:1,model:'Nano Banana Pro',cost_usd:0.14}]}});});

it("clears only an explicitly reviewed caption warning for the matching shot",async()=>{
  db.exec(`INSERT INTO generation_attempts (id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at)
    VALUES ('take-x','shot2','modal','LongCat-Video-Avatar-1.6','lip_sync','hold_for_review','x.mp4',0,2);
    INSERT INTO review_notes (id,project_id,subject_type,subject_id,source,note,resolved,created_at)
    VALUES ('warn','m2','shot','shot2','qc','Caption warning for take-x at 920 ms.',0,2)`);
  const path="/m2/shots/shot2/caption-review";
  expect((await request(path,{attemptId:"take-x"})).status).toBe(400);
  expect((await request(path,{attemptId:"other",reviewedClean:true})).status).toBe(409);
  expect((await request(path,{attemptId:"take-x",reviewedClean:true})).status).toBe(200);
  expect(db.prepare("SELECT resolved FROM review_notes WHERE id='warn'").get()?.resolved).toBe(1);
  expect(db.prepare("SELECT status FROM generation_attempts WHERE id='take-x'").get()?.status).toBe("hold_for_review");
});

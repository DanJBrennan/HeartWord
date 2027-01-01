import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crewBriefHash, loadCrewBrief } from "../../src/pipeline/creative-direction/crew-context.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fixtureTreatment } from "../helpers/crew-treatment.js";
import { prepareKeyframe, referenceGroups, keyframeSetReferences, keyframeFilmDirection, keyframeFilmInput, validateKeyframeFilm, prepareReferencePacket } from "../../src/pipeline/media-generation/external-keyframes.js";
import { newProductionRecord } from "../../src/pipeline/creative-direction/production-record.js";
import { execFileSync } from "node:child_process";
import { registerStandaloneLibraryAsset, createReuseCandidate, reviewSetReference } from "../../src/pipeline/media-generation/media-library.js";
import { prepareCoverageBeatBrief, importCoverageBeatKeyframe, acceptCoverageBeatKeyframe } from "../../src/pipeline/media-generation/external-coverage-keyframes.js";
import { acceptKeyframe, assetPath, getKeyframeContext, importKeyframe, keyframeStatus, readLandscapePng, recordProducerOverride, referenceBoardFilter, sha256,
  type KeyframeBrief } from "../../src/pipeline/media-generation/external-keyframes.js";

// Vite 5 predates node:sqlite; let Node load this built-in directly.
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
let db: InstanceType<typeof DatabaseSync>, dir: string;
// A PNG header fixture tests the metadata gate; it is never sent to a provider.
function png(width = 2048, height = 1152): Buffer {
  const b = Buffer.alloc(33);
  Buffer.from([137,80,78,71,13,10,26,10]).copy(b);
  b.writeUInt32BE(13, 8); b.write("IHDR", 12); b.writeUInt32BE(width, 16); b.writeUInt32BE(height, 20);
  return b;
}
const docx=(text:string)=>{const name=Buffer.from("word/document.xml"),bytes=Buffer.from(`<w:document><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:document>`);const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(name.length,26);const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt32LE(bytes.length,20);central.writeUInt16LE(name.length,28);const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,10);end.writeUInt32LE(local.length+name.length+bytes.length,16);return Buffer.concat([local,name,bytes,central,name,end]);};
function brief(): KeyframeBrief {
  const context = getKeyframeContext(db, dir, "shot");
  const reviewed=loadCrewBrief(db,dir,"project","planning");
  db.prepare("INSERT OR IGNORE INTO production_runs(id,project_id,phase,brief_hash,brief_json,status,result_json,created_at)VALUES('fixture-plan','project','planning',?,?,'approved',?,1)")
    .run(crewBriefHash(reviewed,"planning"),JSON.stringify(reviewed),JSON.stringify({status:"approved",summary:"Synthetic fixture plan",calls:0,contributions:{creative_director:{summary:"Synthetic advance treatment",directions:[],findings:[],emotionalTreatment:fixtureTreatment(reviewed)},production_director:{summary:"Synthetic",directions:[{shotId:"shot",instruction:"Retain fixture context",scriptureBasis:"Mark 2:1-2"}],findings:[],decision:"approve"}}}));
  return { schemaVersion: 1, id: "test-attempt", createdAt: 1, context, productionRunId:"fixture-plan", contextHash: sha256(JSON.stringify(context)),
    sources: [], prompt: "16:9 test", promptHash: sha256("16:9 test"), rationale: "Test", generationInputs: [] };
}
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "heartword-keyframe-test-"));
  mkdirSync(join(dir, "assets"));
  db = new DatabaseSync(":memory:");
  db.exec(readFileSync("src/db/schema.sql", "utf8"));
  db.exec(`INSERT INTO projects (id,language,book,chapter,created_at,updated_at) VALUES ('project','hatam','mark',2,1,1);
    INSERT INTO scenes (id,project_id,sequence,verse_start,verse_end,created_at) VALUES ('scene','project',1,'Mark 2:1','Mark 2:12',1);
    INSERT INTO shots (id,scene_id,sequence,action,verse_ref,created_at) VALUES ('shot','scene',1,'Crowded exterior','Mark 2:1-2',1);
    INSERT INTO characters (id,name,scope_kind,canon_status,region,created_at,updated_at) VALUES ('person','Witness','book','approved','Papuan',1,1);
    INSERT INTO character_versions (id,character_id,version_label,status,created_at) VALUES ('version','person','v1','approved',1);
    INSERT INTO shot_characters VALUES ('shot','person');
    INSERT INTO character_assets (id,character_version_id,category,path,created_at) VALUES ('asset','version','body_pose','ref.png',1);`);
  writeFileSync(join(dir, "assets", "ref.png"), png(1024, 1024));
  writeFileSync(join(dir, "result.png"), png());
  db.exec("UPDATE characters SET scope_book='mark' WHERE id='person';INSERT INTO audio_segments(id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at)VALUES('audio','project','original_reading','source.wav',0,8000,'Mark 2:1-2',1)");
  writeFileSync(join(dir,"assets/source.wav"),"synthetic source");
  for(const path of ["source/hatam/mark-2/mark-2-text.docx","reference/english/mark-2/mark-2-text.docx"]){const target=join(dir,"assets",path);mkdirSync(join(target,".."),{recursive:true});writeFileSync(target,docx("1Synthetic words. 2More synthetic words."));}
});
afterEach(() => db.close());

describe("external keyframe handoff", () => {
  it("uses a supplementary shore shot's story anchor instead of later bedroom references", () => {
    db.exec(`UPDATE shots SET sequence=4;
      INSERT INTO shots(id,scene_id,sequence,action,verse_ref,created_at)VALUES
      ('shore-wide','scene',1,'Shore wide','Mark 2:1',1),
      ('shore-anchor','scene',2,'Shore approach','Mark 2:1',1),
      ('bedroom','scene',3,'Later bedroom','Mark 2:2',1);`);
    for (const [shot,id] of [["shore-wide","wide-keyframe"],["shore-anchor","shore-keyframe"],["bedroom","bedroom-keyframe"]]) {
      writeFileSync(join(dir,"assets",id+".png"),png());
      db.prepare("INSERT INTO generation_attempts(id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at)VALUES(?,?,'test','test','generate','accepted',?,0,1)").run(id,shot,id+".png");
    }
    expect(keyframeSetReferences(db,dir,"shot").map(r=>r.recordRef)).toEqual(["generation_attempts:bedroom-keyframe","generation_attempts:shore-keyframe"]);
    db.prepare("UPDATE shots SET action=? WHERE id='shot'").run("A supplementary shore reaction.\nEditorial anchor: shore-anchor. Purpose: same shore encounter.");
    expect(keyframeSetReferences(db,dir,"shot").map(r=>r.recordRef)).toEqual(["generation_attempts:shore-keyframe","generation_attempts:wide-keyframe"]);
  });
  it("holds a supplementary set packet with a missing or foreign-scene anchor", () => {
    db.exec(`UPDATE shots SET sequence=4;
      INSERT INTO scenes(id,project_id,sequence,verse_start,verse_end,created_at)VALUES('other-scene','project',2,'Mark 2:1','Mark 2:2',1);
      INSERT INTO shots(id,scene_id,sequence,action,verse_ref,created_at)VALUES('foreign-anchor','other-scene',1,'Other location','Mark 2:1',1);`);
    for (const anchor of ["missing-anchor","foreign-anchor"]) {
      db.prepare("UPDATE shots SET action=? WHERE id='shot'").run(`Supplementary reaction.\nEditorial anchor: ${anchor}. Purpose: same source event.`);
      expect(()=>keyframeSetReferences(db,dir,"shot")).toThrow("editorial anchor");
    }
    expect(db.prepare("SELECT COUNT(*) n FROM generation_attempts").get()!.n).toBe(0);
  });
  it.each([[5, 2], [7, 37], [8, 38], [9, 50], [10, 52], [11, 33], [12, 44], [13, 37], [14, 72], [15, 47]])("prepares approved Hatam Mark %i with catalog source hashes while keeping other chapters scoped out", (chapter, last) => {
    db.exec(`UPDATE projects SET chapter=${chapter}; UPDATE scenes SET verse_start='Mark ${chapter}:1',verse_end='Mark ${chapter}:${last}'; UPDATE shots SET verse_ref='Mark ${chapter}:1-${last}'; UPDATE audio_segments SET verse_ref='Mark ${chapter}:1-${last}'`);
    for (const path of [`source/hatam/text/Mark/Mark ${chapter}.docx`, `source/english-esv/text/Mark/Mark ${chapter}.docx`]) {
      const target=join(dir,"assets",path); mkdirSync(join(target,".."),{recursive:true});
      const verses = Array.from({length: last}, (_, i) => i + 1);
      const reference = path.includes("english-esv");
      const omitted = chapter === 15 ? [28] : chapter === 11 ? [26] : chapter === 9 ? [44, 46] : chapter === 7 ? [16] : [];
      writeFileSync(target, docx(verses.filter(v => !reference || !omitted.includes(v)).map(v => v + "Synthetic words.").join(" ")));
    }
    brief();
    const prepared=prepareKeyframe(db,dir,"shot",`16:9 synthetic Mark ${chapter} view`,"Producer-approved chapter preparation");
    expect(prepared.sources.map(s=>s.path)).toEqual([`source/hatam/text/Mark/Mark ${chapter}.docx`,`source/english-esv/text/Mark/Mark ${chapter}.docx`]);
    if (chapter === 7) expect(prepared.sources.map(s => s.verses.length)).toEqual([37, 36]);
    if (chapter === 12) expect(prepared.sources.map(s => s.verses.length)).toEqual([44, 44]);
    if (chapter === 13) expect(prepared.sources.map(s => s.verses.length)).toEqual([37, 37]);
    if (chapter === 14) expect(prepared.sources.map(s => s.verses.length)).toEqual([72, 72]);
    if (chapter === 15) expect(prepared.sources.map(s => s.verses.length)).toEqual([47, 46]);
    if (chapter === 8) expect(prepared.sources.map(s => s.verses.length)).toEqual([38, 38]);
    if (chapter === 9) expect(prepared.sources.map(s => s.verses.length)).toEqual([50, 48]);
    if (chapter === 10) expect(prepared.sources.map(s => s.verses.length)).toEqual([52, 52]);
    if (chapter === 11) expect(prepared.sources.map(s => s.verses.length)).toEqual([33, 32]);
    expect(prepared.sources.every(s=>s.sha256===sha256(readFileSync(assetPath(dir,s.path))))).toBe(true);
    db.exec("UPDATE projects SET chapter=6");
    expect(()=>getKeyframeContext(db,dir,"shot")).toThrow("external keyframe handoff");
    db.exec("UPDATE projects SET chapter=8, language='nepali'");
    expect(()=>getKeyframeContext(db,dir,"shot")).toThrow("regional production canon");
  });
  it("allows a pinned ordinary pose before a change in the same verse, while excluding proofs and future assets", () => {
    db.exec(`INSERT INTO character_assets(id,character_version_id,category,path,story_state,available_from_verse,asset_role,created_at)
      VALUES('changed','version','body_pose','changed.png','radiant','Mark 2:1','story_state_pose',2)`);
    writeFileSync(join(dir,"assets","changed.png"),png());
    expect(getKeyframeContext(db,dir,"shot").references[0]!.path).toBe("changed.png");
    db.exec("INSERT INTO shot_character_states(shot_id,character_id,required_state,reference_asset_id,created_at) VALUES('shot','person','base_pose','asset',3)");
    expect(getKeyframeContext(db,dir,"shot").references[0]!.path).toBe("ref.png");
    db.exec("UPDATE character_assets SET asset_role='comparison_proof' WHERE id='asset'");
    expect(() => getKeyframeContext(db,dir,"shot")).toThrow(/Invalid or out-of-range/);
    db.exec("UPDATE character_assets SET asset_role='base_pose',available_from_verse='Mark 2:3' WHERE id='asset'");
    expect(() => getKeyframeContext(db,dir,"shot")).toThrow(/Invalid or out-of-range/);
  });
  it("uses a shot-specific pose within a verse without admitting a proof or a later state", () => {
    db.exec(`INSERT INTO character_assets(id,character_version_id,category,path,story_state,available_from_verse,available_through_verse,created_at)
      VALUES('touch','version','approved_source','touch.png','eyes_closed','Mark 2:1','Mark 2:2',1);
      INSERT INTO shot_character_states(shot_id,character_id,required_state,reference_asset_id,created_at)
      VALUES('shot','person','eyes_closed','touch',1)`);
    writeFileSync(join(dir,"assets/touch.png"),png());
    const read = () => getKeyframeContext(db,dir,"shot").references.map(r=>r.path);
    expect(read()).toEqual(["touch.png"]);
    db.exec("UPDATE character_assets SET asset_role='comparison_proof' WHERE id='touch'");
    expect(read).toThrow("out-of-range shot reference");
    db.exec("UPDATE character_assets SET asset_role='scene_reference',story_state='healed' WHERE id='touch'");
    expect(read).toThrow("out-of-range shot reference");
    db.exec("UPDATE character_assets SET story_state='eyes_closed',available_from_verse='Mark 2:3' WHERE id='touch'");
    expect(read).toThrow("out-of-range shot reference");
  });
  it("keeps candidate canon reviews distinct from chapter creative guidance until promotion",()=>{
    const before=crewBriefHash(loadCrewBrief(db,dir,"project","planning"),"planning");
    db.exec("INSERT INTO character_versions(id,character_id,version_label,status,created_at)VALUES('candidate-version','person','candidate','candidate',2)");
    db.prepare("INSERT INTO review_notes(id,project_id,subject_type,subject_id,source,note,resolved,created_at)VALUES('candidate-review','project','character_version','candidate-version','human',?,0,2)")
      .run('HeartWord wardrobe refinement v1\n'+JSON.stringify({kind:"review",domain:"identity",outcome:"approved",evidence:"Synthetic isolated candidate comparison; wardrobe unapproved"}));
    expect(crewBriefHash(loadCrewBrief(db,dir,"project","planning"),"planning")).toBe(before);
    db.exec("INSERT INTO review_notes(id,project_id,subject_type,subject_id,source,note,resolved,created_at)VALUES('guidance','project','shot','shot','human','Keep the producer staging correction',0,3)");
    expect(crewBriefHash(loadCrewBrief(db,dir,"project","planning"),"planning")).not.toBe(before);
  });
  it("uses the same reviewed set state for shot/coverage preparation and holds withdrawn references at acceptance",()=>{
    const item=registerStandaloneLibraryAsset(db,dir,{assetPath:"ref.png",title:"Fixture set",location:"Fixture room",tags:["set"],language:"hatam",canonRegion:"Papuan",provenance:{}});
    const reuse=createReuseCandidate(db,dir,item.id,"shot",null);
    expect(()=>reviewSetReference(db,dir,"wrong-project","shot",reuse.id,"approved_for_generation","Wrong scope")).toThrow("in this shot/project");
    const decision=reviewSetReference(db,dir,"project","shot",reuse.id,"approved_for_generation","Synthetic target fit; no building canon approval");
    expect(reviewSetReference(db,dir,"project","shot",reuse.id,"approved_for_generation","Synthetic target fit; no building canon approval")).toEqual(decision);
    db.exec("INSERT INTO coverage_beats(id,shot_id,sequence,beat_type,audio_start_ms,audio_end_ms,needs_lip_sync,requires_new_keyframe,notes,status,created_at)VALUES('beat','shot',1,'master',0,8000,0,1,'Synthetic room view','planned',1)");
    brief();
    // No multi-input board is needed here: both roles refer to one retained fixture file.
    // Distinct set and identity input slots still preserve role separation.
    const shotBrief=prepareKeyframe(db,dir,"shot","16:9 synthetic room","Target reference test");
    const beatBrief=prepareCoverageBeatBrief(db,dir,"beat","16:9 synthetic room","Coverage reference test");
    expect(shotBrief.context.sceneReferences).toEqual(beatBrief.context.sceneReferences);
    importKeyframe(db,dir,shotBrief,join(dir,"result.png"),"Synthetic fixture only");
    importCoverageBeatKeyframe(db,dir,beatBrief,join(dir,"result.png"),"Synthetic fixture only");
    reviewSetReference(db,dir,"project","shot",reuse.id,"dismissed","Producer withdraws this set view");
    expect(()=>acceptKeyframe(db,shotBrief.id,dir)).toThrow(/reference context changed|plan is stale/);
    expect(()=>acceptCoverageBeatKeyframe(db,"beat",dir)).toThrow("reference context changed");
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id=?").get(shotBrief.id)!.status).toBe("hold_for_review");
    expect(db.prepare("SELECT COUNT(*) n FROM clips").get()!.n).toBe(0);
    const again=reviewSetReference(db,dir,"project","shot",reuse.id,"approved_for_generation","Synthetic target fit; no building canon approval");
    expect(again.editId).not.toBe(decision.editId);
    expect(db.prepare("SELECT COUNT(*) n FROM edit_commands WHERE command_type='review_set_reference'").get()!.n).toBe(3);
    writeFileSync(join(dir,"assets/ref.png"),"changed set bytes");
    expect(()=>reviewSetReference(db,dir,"project","shot",reuse.id,"approved_for_generation","Changed bytes")).toThrow("changed");
  });
  it("accepts a current coverage candidate through the same saved plan without an extra plan signature",()=>{
    db.exec("INSERT INTO coverage_beats(id,shot_id,sequence,beat_type,audio_start_ms,audio_end_ms,needs_lip_sync,requires_new_keyframe,notes,status,created_at)VALUES('beat','shot',1,'master',0,8000,0,1,'Synthetic room view','planned',1)");
    brief();
    const prepared=prepareCoverageBeatBrief(db,dir,"beat","16:9 synthetic room","Current coverage test");
    importCoverageBeatKeyframe(db,dir,prepared,join(dir,"result.png"),"Synthetic fixture");
    expect(acceptCoverageBeatKeyframe(db,"beat",dir)).toEqual({beatId:"beat",shotId:"shot"});
    expect(db.prepare("SELECT status FROM coverage_beats WHERE id='beat'").get()!.status).toBe("accepted");
  });
  it("fits Jesus, twelve distinct disciples and set views in five explicitly mapped slots",()=>{
    const refs=Array.from({length:13},(_,i)=>({character_id:`c${i}`,name:i===0?"Jesus":`Disciple ${i}`,version_id:`v${i}`,version_label:"approved fixture",category:"body_pose",path:"ref.png",sha256:"a".repeat(64)}));
    refs.unshift({...refs[0]!,category:"headshot"});
    const groups=referenceGroups(refs,[{path:"room.png",sha256:"b".repeat(64),recordRef:"generation_attempts:approved-view",role:"accepted_scene_view"}]);
    expect(groups).toEqual([[1,2],[3,4,5,6],[7,8,9,10],[11,12,13,14],[15]]);
    expect(()=>referenceGroups([...refs,...Array.from({length:8},(_,i)=>({...refs[2]!,character_id:`extra${i}`,name:`Extra ${i}`}))])).toThrow("exceeds five");
  });
  it("keeps pre-healing/proof images out of an earlier shot reference packet",()=>{
    db.exec("UPDATE character_assets SET story_state='healed',available_from_verse='Mark 2:12';INSERT INTO character_assets(id,character_version_id,category,path,asset_role,created_at)VALUES('proof','version','body_pose','ref.png','comparison_proof',2)");
    expect(()=>getKeyframeContext(db,dir,"shot")).toThrow("Missing approved reference");
  });
  it("uses accepted earlier set views and target-reviewed library references, never unreviewed catalog entries",()=>{
    db.exec("INSERT INTO shots(id,scene_id,sequence,action,created_at)VALUES('earlier','scene',0,'Fixture room',1);INSERT INTO generation_attempts(id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at)VALUES('view','earlier','fixture','fixture','generate','accepted','ref.png',0,1)");
    writeFileSync(join(dir,"assets/older-view.png"),readFileSync(join(dir,"assets/ref.png")));
    db.exec("INSERT INTO generation_attempts(id,shot_id,provider,model,operation,status,result_asset_path,cost_usd,created_at)VALUES('older-same-angle','earlier','fixture','fixture','generate','accepted','older-view.png',0,0)");
    const provenance=JSON.stringify({origin:{language:"hatam",canonRegion:"Papuan"},generation:{contentHash:sha256(readFileSync(join(dir,"assets/ref.png")))}});
    db.prepare("INSERT INTO media_library_items(id,kind,asset_path,library_status,provenance_json,created_at)VALUES('set','image','set.png','reusable_reference',?,1)").run(provenance);
    writeFileSync(join(dir,"assets/set.png"),readFileSync(join(dir,"assets/ref.png")));
    db.exec("INSERT INTO media_reuse_candidates(id,library_item_id,target_shot_id,status,created_at)VALUES('reuse','set','shot','candidate',1)");
    expect(keyframeSetReferences(db,dir,"shot")).toHaveLength(1);
    db.exec("UPDATE media_reuse_candidates SET status='approved_for_generation'");
    expect(keyframeSetReferences(db,dir,"shot").map(r=>r.role)).toEqual(["accepted_scene_view","reviewed_set_reference"]);
    writeFileSync(join(dir,"assets/set.png"),"changed");
    expect(()=>keyframeSetReferences(db,dir,"shot")).toThrow("hash mismatch");
  });
  it("pins the existing FDL/Bible-regional snapshot and uses it beside the reference map",()=>{
    brief();
    const run=db.prepare("SELECT * FROM production_runs WHERE id='fixture-plan'").get()! as any;
    const record=newProductionRecord(JSON.parse(run.brief_json),run.id,run.brief_hash);record.status="accepted";
    const result=JSON.parse(run.result_json);result.productionRecord=record;
    db.prepare("UPDATE production_runs SET result_json=? WHERE id='fixture-plan'").run(JSON.stringify(result));
    const prepared=prepareKeyframe(db,dir,"shot","16:9 retain the witness","Fixture workflow");
    expect(prepared.filmInput!.snapshot.extensions.bibleRegional).toMatchObject({regionalIdentity:{region:"Papuan",medium:"video"},historicalSetting:{period:"First century"}});
    expect(prepared.prompt).toContain("PINNED FDL WORLD / BIBLE-REGIONAL CONTEXT");
    expect(prepared.prompt).toContain("Image 1, cells in row-major order: Witness");
    expect(keyframeFilmDirection(prepared.filmInput)).not.toContain("architecture: null");
    const current={...run,result_json:JSON.stringify(result)};
    expect(keyframeFilmInput(current,"shot")).toEqual(prepared.filmInput);
    const tampered=structuredClone(prepared.filmInput!);tampered.snapshot.prose="changed intent";
    expect(()=>validateKeyframeFilm(current,"shot",tampered)).toThrow("FDL changed");
    expect(importKeyframe(db,dir,prepared,join(dir,"result.png"),"Synthetic metadata import; no media quality claim").attemptId).toBe(prepared.id);
  });
  it("creates a real letterboxed reference board without changing source pixels",()=>{
    const refs=["red","blue"].map((color,i)=>{
      const path=`real-${i}.png`;
      execFileSync("ffmpeg",["-v","error","-f","lavfi","-i",`color=${color}:s=32x64`,"-frames:v","1",join(dir,"assets",path)],{windowsHide:true});
      return {character_id:`c${i}`,name:`Fixture ${i}`,version_id:`v${i}`,version_label:"v1",category:"body_pose",path,sha256:sha256(readFileSync(join(dir,"assets",path)))};
    });
    const packet=prepareReferencePacket(dir,"fixture-real-board",refs);
    expect(packet.inputs).toHaveLength(1);
    const raw=execFileSync("ffmpeg",["-v","error","-i",join(dir,"assets",packet.inputs[0]!.path),"-f","rawvideo","-pix_fmt","rgb24","pipe:1"]);
    // 128x64 grid, white letterbox, red first person, blue second person.
    expect(raw.length).toBe(128*64*3);
    expect([...raw.subarray(0,3)]).toEqual([255,255,255]);
    expect(raw[24*3]).toBeGreaterThan(240);expect(raw[88*3+2]).toBeGreaterThan(240);
    for(const ref of refs)expect(sha256(readFileSync(join(dir,"assets",ref.path)))).toBe(ref.sha256);
  });
  it("rejects paths that escape the managed asset area", () => {
    expect(() => assetPath(dir, "../outside.png")).toThrow("within");
    expect(() => assetPath(dir, join(dir, "elsewhere.png"))).toThrow("within");
  });
  it("blocks another regional canon instead of silently substituting it", () => {
    db.exec("UPDATE characters SET region='Horn of Africa'");
    expect(() => getKeyframeContext(db, dir, "shot")).toThrow("regional");
  });
  it("blocks missing or ambiguous approved character versions", () => {
    db.exec("UPDATE character_versions SET status='candidate'");
    expect(() => getKeyframeContext(db, dir, "shot")).toThrow("exactly one approved");
  });
  it("rejects modified canon files with a recorded hash", () => {
    db.prepare("UPDATE character_assets SET content_hash=?").run(sha256("different"));
    expect(() => getKeyframeContext(db, dir, "shot")).toThrow("hash mismatch");
  });
  it("accepts case-insensitive manifest sha256 hashes", () => {
    db.prepare("UPDATE character_assets SET content_hash=?").run(sha256(readFileSync(join(dir, "assets", "ref.png"))).toUpperCase());
    expect(getKeyframeContext(db, dir, "shot").references[0]?.name).toBe("Witness");
  });
  it("normalizes paired reference boards to the smaller original height", () => {
    const second = join(dir, "assets", "ref2.png");
    writeFileSync(second, png(2048, 768));
    expect(referenceBoardFilter([join(dir, "assets", "ref.png"), second]))
      .toContain("scale=-2:768");
  });
  it("uses an approved pose reference for silent supporting cast in lip-sync work", () => {
    db.exec("UPDATE shots SET needs_lip_sync=1");
    expect(getKeyframeContext(db, dir, "shot").references[0]?.category).toBe("body_pose");
  });
  it("rejects stale shot plans and changed prompts before writing an attempt", () => {
    const b = brief();
    db.exec("UPDATE shots SET action='Different action'");
    expect(() => importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed")).toThrow("stale");
    expect(() => importKeyframe(db, dir, { ...b, prompt: "changed" }, join(dir, "result.png"), "Reviewed")).toThrow("Brief changed");
    expect(db.prepare("SELECT COUNT(*) AS n FROM generation_attempts").get()?.n).toBe(0);
  });
  it("detects reference changes even when the database has no hash", () => {
    const b = brief();
    writeFileSync(join(dir, "assets", "ref.png"), png(512, 512));
    expect(() => importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed")).toThrow("stale");
  });
  it("records an idempotent candidate without modifying earlier attempts or inventing billing", () => {
    db.exec(`INSERT INTO generation_attempts (id,shot_id,provider,model,operation,status,cost_usd,created_at)
      VALUES ('old','shot','old-provider','old-model','generate','accepted',0.24,1)`);
    const b = brief();
    const result = importKeyframe(db, dir, b, join(dir, "result.png"), "Visual review, pending producer.");
    expect(importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed")).toEqual(result);
    expect(db.prepare("SELECT COUNT(*) AS n FROM generation_attempts").get()?.n).toBe(2);
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id='old'").get()?.status).toBe("accepted");
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id=?").get(b.id)?.status).toBe("hold_for_review");
    expect(db.prepare("SELECT COUNT(*) AS n FROM cost_ledger_entries").get()?.n).toBe(0);
    expect(keyframeStatus(db, "project")[0]).toMatchObject({ attempt_id: b.id, provider: "codex_imagegen" });
    expect(readFileSync(result.imagePath)).toEqual(png());
    expect(JSON.parse(readFileSync(result.provenancePath, "utf8")).billing).toContain("not a claim of free generation");
  });
  it("will not reuse a generation id for a different take", () => {
    const b = brief();
    importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed");
    writeFileSync(join(dir, "result.png"), png(1920, 1080));
    expect(() => importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed")).toThrow("different image");
  });
  it("records a producer acceptance without resolving unrelated shot notes", () => {
    const b = brief();
    importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed");
    db.exec(`INSERT INTO review_notes (id,project_id,subject_type,subject_id,source,note,resolved,created_at)
      VALUES ('unrelated','project','shot','shot','qc','Earlier concern',0,1)`);
    expect(acceptKeyframe(db, b.id, dir)).toEqual({ attemptId: b.id, shotId: "shot" });
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id=?").get(b.id)?.status).toBe("accepted");
    expect(db.prepare("SELECT status FROM shots WHERE id='shot'").get()?.status).toBe("keyframe_approved");
    expect(db.prepare("SELECT resolved FROM review_notes WHERE id='unrelated'").get()?.resolved).toBe(0);
  });
  it("records a producer override without accepting a candidate", () => {
    const b = brief();
    importKeyframe(db, dir, b, join(dir, "result.png"), "Reviewed");
    expect(recordProducerOverride(db, b.id, "Intentional continuity choice.")).toEqual({ attemptId: b.id, shotId: "shot" });
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id=?").get(b.id)?.status).toBe("hold_for_review");
    expect(db.prepare("SELECT note,resolved FROM review_notes WHERE source='human'").get()).toMatchObject({
      note: expect.stringContaining("Intentional continuity choice."), resolved: 1
    });
  });
  it("allows whole-pixel aspect rounding but rejects portrait and undersized images", () => {
    expect(readLandscapePng(png(1672, 941))).toEqual({ width: 1672, height: 941 });
    expect(readLandscapePng(png(1671, 941))).toEqual({ width: 1671, height: 941 });
    expect(() => readLandscapePng(png(1671, 942))).toThrow("16:9");
    expect(() => readLandscapePng(png(1024, 1536))).toThrow("16:9");
    expect(() => readLandscapePng(png(320, 180))).toThrow("16:9");
    expect(() => readLandscapePng(Buffer.from("not a png"))).toThrow("PNG");
  });
  it("picks a costume fix's real body_pose over an unrelated older one that sorts first alphabetically", () => {
    // The real bug (found 2026-09-21 re-auditing a costume-fix batch): a
    // promotion had corrected "motion-neutral-standing" but left several
    // older, differently-named poses in place. Path order alone put one
    // of those ahead of the actual fix, so this exact selection would
    // have handed a shot the pre-fix garment.
    db.exec(`INSERT INTO character_assets (id,character_version_id,category,path,imported_from,created_at)
      VALUES ('asset-stale','version','body_pose','motion-hand-stretched-healed-v1.png','Carried forward unchanged',1)`);
    expect(getKeyframeContext(db, dir, "shot").references[0]?.path).toBe("ref.png");
  });
});

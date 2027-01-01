import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { crewBriefHash, gospelParallels, loadCrewBrief, productionAssetPath } from "../../src/pipeline/creative-direction/crew-context.js";
import { requireCurrentPlan, validateHandoffPlan } from "../../src/pipeline/creative-direction/crew-store.js";
import { importCutManifest } from "../../src/pipeline/assembly/import-cut-manifest.js";
import { assertEditorialRebuildable } from "../../src/pipeline/assembly/render-editorial-cut.js";
import { recordCutTimingAudit, type CutTimingAudit } from "../../src/pipeline/assembly/cut-timing-audit.js";
import { structuralCutFindings } from "../../src/pipeline/assembly/finishing.js";
import { fixtureTreatment } from "../helpers/crew-treatment.js";
import { fixtureWave } from "../helpers/pcm-wave.js";
import { sectionTitleCandidates } from "../../src/pipeline/assembly/editorial-plan.js";
import { parseSourceHeadings } from "../../src/pipeline/ingestion/parse-source-text.js";

const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
let db: InstanceType<typeof DatabaseSync>, directory: string;
function docxBody(xmlBody: string): Buffer {
  const name = Buffer.from("word/document.xml");
  const bytes = Buffer.from(xmlBody);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt32LE(bytes.length, 20); central.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 10); end.writeUInt32LE(local.length + name.length + bytes.length, 16);
  return Buffer.concat([local, name, bytes, central, name, end]);
}
function docx(text: string): Buffer { return docxBody(`<w:document><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:document>`); }

it("keeps parallel visual evidence separate and reports gaps for every Gospel", () => {
  const root = mkdtempSync(join(tmpdir(), "parallels-"));
  try {
    for (const book of ["Matthew", "Mark", "Luke", "John"]) {
      mkdirSync(join(root, book));
      writeFileSync(join(root, book, book + " 1.docx"), docx("1 First 2 Second 3 Third"));
    }
    const headings = [{ verseStart: 17, headingText: "Scene",
      parallelRefs: "Mat. 1:1-2; Mrk. 1:2; Luk. 1:1, 3; Yoh. 1:3; Luk. 2:1; Kis. 1:1" }];
    for (const book of ["Matthew", "Mark", "Luke", "John", "Acts"]) {
      const items = gospelParallels(book, headings, join(root, book, book + " 1.docx"));
      if (book === "Acts") { expect(items).toEqual([]); continue; }
      expect(items.every(i => i.verseStart === 17 && !i.reference.startsWith(book))).toBe(true);
      expect(new Set(items.map(i => i.reference.split(" ")[0])).size).toBe(3);
      if (book !== "Luke") {
        expect(items.find(i => i.reference === "Luke 1:3")?.text).toContain("Third");
        expect(items.find(i => i.reference === "Luke 2:1")?.text).toBeNull();
      }
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
function docxParagraphs(lines: string[]): Buffer {
  return docxBody(`<w:document>${lines.map(line => `<w:p><w:r><w:t>${line}</w:t></w:r></w:p>`).join("")}</w:document>`);
}
function file(path: string, content: string | Buffer) { const absolute = join(directory, "assets", path); mkdirSync(dirname(absolute), { recursive: true }); writeFileSync(absolute, content); }
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "heartword-crew-test-"));
  db = new DatabaseSync(":memory:"); db.exec(readFileSync("src/db/schema.sql", "utf8"));
  db.exec(`INSERT INTO projects (id,language,book,chapter,created_at,updated_at) VALUES ('p','hatam','mark',2,1,1);
    INSERT INTO scenes (id,project_id,sequence,verse_start,verse_end,created_at) VALUES ('scene','p',1,'Mark 2:1','Mark 2:2',1);
    INSERT INTO shots (id,scene_id,sequence,action,verse_ref,created_at) VALUES ('shot','scene',1,'Roof intact','Mark 2:1-2',1);
    INSERT INTO characters (id,name,scope_kind,canon_status,region,created_at,updated_at) VALUES ('c','Witness','global','approved','Papuan',1,1);
    INSERT INTO character_versions (id,character_id,version_label,status,notes,created_at) VALUES ('v','c','v1','approved','Approved brown robe',1);
    INSERT INTO character_assets (id,character_version_id,category,path,created_at) VALUES ('a','v','body_pose','ref.png',1);
    INSERT INTO shot_characters VALUES ('shot','c');
    INSERT INTO audio_segments (id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at) VALUES ('audio','p','original_reading','source.wav',0,8000,'Mark 2:1-2',1);`);
  file("source/hatam/mark-2/mark-2-text.docx", docx("1Original words. 2More words."));
  file("reference/english/mark-2/mark-2-text.docx", docx("1Reference words. 2More reference."));
  file("ref.png", "reference fixture"); file("source.wav", fixtureWave(8000));
});
afterEach(() => {
  db.close();
  if (relative(tmpdir(), directory).startsWith("heartword-crew-test-")) rmSync(directory, { recursive: true, force: true });
});
describe("immutable project brief", () => {
  it("isolates a later chapter's continuity portraits while tracking local changes", () => {
    const hash = () => crewBriefHash(loadCrewBrief(db, directory, "p", "planning"), "planning");
    const before = hash();
    file("special.png", "temporary makeup");
    db.exec(`INSERT INTO character_assets(id,character_version_id,category,path,story_state,available_from_verse,created_at)
      VALUES ('special','v','headshot','special.png','injured','Mark 20:1',1)`);
    expect(hash()).toBe(before);
    db.exec("UPDATE character_assets SET available_from_verse='Mark 2:1' WHERE id='special'");
    expect(hash()).not.toBe(before);
  });
  const existingCut = () => {
    file("existing.mp4", "unchanged film fixture");
    db.exec("INSERT INTO chapter_renders (id,project_id,result_asset_path,total_duration_ms,shot_count,created_at) VALUES ('cut','p','existing.mp4',10000,1,1)");
    const brief = loadCrewBrief(db, directory, "p", "finishing");
    const audit: CutTimingAudit = { kind: "observed_cut_timing", renderId: "cut", renderSha256: brief.render!.sha256,
      durationMs: 10000, summary: "Narration is incomplete in the existing film.", findings: ["Final four seconds of narration are absent."], evidenceDirectory: "exports/audit",
      picture: [{ shotId: "shot", label: "Existing shot", path: "existing.mp4", startMs: 0, endMs: 10000, uncertaintyMs: 42, evidence: "pixel_match" }],
      audio: [{ segmentId: "audio", referencePath: "source.wav", voice: "original", observations: [{ referenceStartMs: 0, durationMs: 4000, startMs: 2000, correlation: .99 }] }],
      unverifiedAudio: [{ segmentId: "audio", reason: "Only the first half matched." }] };
    return { brief, audit };
  };
  it("retains partial observed timing for crew review without approving source completeness or rewriting media", () => {
    const { brief, audit } = existingCut();
    recordCutTimingAudit(db, brief, audit); recordCutTimingAudit(db, brief, audit);
    const loaded = loadCrewBrief(db, directory, "p", "finishing");
    expect(loaded.render!.timingAudit?.findings).toEqual(audit.findings);
    expect(loaded.render!.audioMap).toBeUndefined();
    expect(structuralCutFindings(loaded).join(" ")).toContain("Final four seconds");
    expect(db.prepare("SELECT COUNT(*) AS n FROM chapter_render_manifests").get()!.n).toBe(0);
    expect(db.prepare("SELECT COUNT(*) AS n FROM edit_commands WHERE command_type='audit_cut_timing'").get()!.n).toBe(1);
    expect(readFileSync(join(directory, "assets", "existing.mp4"), "utf8")).toBe("unchanged film fixture");
  });
  it("excludes timing observations after the actual film or source audio changes", () => {
    const { brief, audit } = existingCut(); recordCutTimingAudit(db, brief, audit);
    file("existing.mp4", "a different cut");
    expect(loadCrewBrief(db, directory, "p", "finishing").render!.timingAudit).toBeUndefined();
    file("existing.mp4", "unchanged film fixture"); file("source.wav", fixtureWave(8000, 220));
    expect(loadCrewBrief(db, directory, "p", "finishing").render!.timingAudit).toBeUndefined();
  });
  it("rejects unknown sources, invalid intervals, and a changed current render before saving observations", () => {
    const { brief, audit } = existingCut();
    const invalid = structuredClone(audit); invalid.audio[0]!.segmentId = "foreign-source";
    expect(() => recordCutTimingAudit(db, brief, invalid)).toThrow("audio interval");
    invalid.audio = audit.audio; invalid.picture[0]!.endMs = 20000;
    expect(() => recordCutTimingAudit(db, brief, invalid)).toThrow("picture interval");
    db.exec("INSERT INTO chapter_renders (id,project_id,result_asset_path,total_duration_ms,shot_count,created_at) VALUES ('new','p','existing.mp4',10000,1,2)");
    expect(() => recordCutTimingAudit(db, brief, audit)).toThrow("current film changed");
    expect(db.prepare("SELECT COUNT(*) AS n FROM edit_commands").get()!.n).toBe(0);
  });
  it("loads exact source text, version notes, timing and scoped canon", () => {
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(b.source.text[0]!.text).toBe("Original words.");
    expect(b.canon).toMatchObject([{ id: "c", versionId: "v", notes: "Approved brown robe" }]);
    expect(b.audio[0]!.endMs).toBe(8000);
  });
  it("retains target headings without parallel passages and puts the first after the announcement", () => {
    const name = "source/hatam/mark-2/mark-2-text.docx";
    file(name, docxParagraphs(["MARKUS 2", "Yesus dimig Lewi", "(Mat. 9:9-13)", "1Original words.", "Betsaida", "2More words."]));
    const headings = parseSourceHeadings(join(directory, "assets", name));
    const base = loadCrewBrief(db, directory, "p", "planning").audio[0]!;
    const audio = [
      { ...base, id:"intro", verseRef:null, endMs:1000 },
      { ...base, id:"one", verseRef:"Mark 2:1", startMs:1000, endMs:4000 },
      { ...base, id:"two", verseRef:"Mark 2:2", startMs:4000 }
    ];
    expect(sectionTitleCandidates(headings, audio)).toEqual([
      { headingText:"Yesus dimig Lewi", verseStart:1, boundary:{ afterSegmentId:"intro", sourceMs:1000 } },
      { headingText:"Betsaida", verseStart:2, boundary:{ afterSegmentId:"one", sourceMs:4000 } }
    ]);
    expect(sectionTitleCandidates([], audio)).toEqual([]);
    expect(sectionTitleCandidates(headings, [base])[1]!.boundary).toBeNull();
    expect(sectionTitleCandidates(headings, [
      audio[0]!, { ...audio[1]!, speechRun:{ id:"speech", verseRef:"Mark 2:1-2", startMs:1000, endMs:8000, internalVerseTiming:"unresolved" } }, audio[2]!
    ])[1]!.boundary).toBeNull();
  });
  it("surfaces a producer-resolved title-card decision instead of the default do-not-display note", () => {
    file("source/hatam/mark-2/mark-2-text.docx", docxParagraphs([
      "MARKUS 2", "Yesus dimig Lewi", "(Mat. 9:9-13; Luk. 5:27-32)", "1Original words. 2More words."
    ]));
    const unresolved = loadCrewBrief(db, directory, "p", "planning").producerNotes.find(n => n.note.includes("Yesus dimig Lewi"))!;
    expect(unresolved.note).toContain("do not automatically display it");

    db.exec(`INSERT INTO source_alignment_editorial_classifications
      (id,project_id,audio_segment_id,classification,title_text,cross_reference_text,next_verse_ref,reviewer_name,evidence,film_treatment,source_hash,alignment_hash,created_at)
      VALUES ('ec','p','audio','narrated_title_cross_reference','Yesus dimig Lewi','Mat. 9:9-13; Luk. 5:27-32','Mark 2:1','Dan','Confirmed spoken; approved as a title card','title_card','h','h',1)`);
    const resolved = loadCrewBrief(db, directory, "p", "planning").producerNotes.find(n => n.note.includes("Yesus dimig Lewi"))!;
    expect(resolved.note).toContain("Human-resolved by Dan: display as an on-screen title card.");
    expect(resolved.note).not.toContain("do not automatically display");
  });
  it("supplies only active reusable lessons whose project, subject, language, book, and region match", () => {
    const insert = db.prepare(`INSERT INTO production_lessons
      (id,project_id,scope_kind,scope_value,subject_id,issue,requested_change,status,source_language,source_book,source_chapter,source_region,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const values = (id: string, scope: string, value: string | null, subject: string, status = "active", language = "hatam", region = "Papuan") =>
      insert.run(id, "p", scope, value, subject, "review", id, status, language, "mark", 2, region, 1, 1);
    values("chapter-current", "chapter", null, "p");
    values("shot-current", "shot", null, "shot");
    values("foreign-shot", "shot", null, "a-shot-from-another-chapter");
    values("book-current", "book", "mark", "p");
    values("wrong-language", "book", "mark", "p", "active", "another-language");
    values("wrong-region", "book", "mark", "p", "active", "hatam", "another-region");
    values("candidate", "book", "mark", "p", "candidate");
    values("disabled", "book", "mark", "p", "disabled");

    expect(loadCrewBrief(db, directory, "p", "planning").appliedLessons?.map(lesson => lesson.id)).toEqual([
      "book-current", "chapter-current", "shot-current"
    ]);
  });
  it("does not substitute Mark 2 reference text for another chapter", () => {
    db.exec("UPDATE projects SET chapter=3");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow();
  });
  it("recognizes a verse that continues a sentence with a lowercase word", () => {
    file("reference/english/mark-2/mark-2-text.docx", docx("1Reference introduction: 2how it continues for 40 days."));
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(b.source.reference.map(v => v.verse)).toEqual([1, 2]);
    expect(b.source.reference[1]!.text).toBe("how it continues for 40 days.");
  });
  it("directs the crew to quote Hatam for ranges containing Mark 11:26", () => {
    db.exec(`UPDATE projects SET chapter=11;
      UPDATE scenes SET verse_start='Mark 11:20',verse_end='Mark 11:26';
      UPDATE shots SET verse_ref='Mark 11:22-26';
      UPDATE audio_segments SET verse_ref='Mark 11:22-26';`);
    const chapter = Array.from({length:33}, (_,i) => i+1);
    file("source/hatam/mark-11/mark-11-text.docx", docx(chapter.map(v => v+"Original.").join(" ")));
    file("reference/english/mark-11/mark-11-text.docx", docx(chapter.filter(v => v!==26).map(v => v+"Reference.").join(" ")));
    const brief = loadCrewBrief(db, directory, "p", "planning");
    expect(brief.producerNotes.find(n=>n.id==="hatam-mark-11-26")?.note).toContain('textKind "source"');
    expect(brief.source.reference.some(v=>v.verse===26)).toBe(false);
  });
  it("plans Hatam Mark 7:16 from the source and rejects any other gap", () => {
    db.exec(`UPDATE projects SET chapter=7;
      UPDATE scenes SET verse_start='Mark 7:14',verse_end='Mark 7:23';
      UPDATE shots SET verse_ref='Mark 7:16';
      UPDATE audio_segments SET verse_ref='Mark 7:16';`);
    const chapter = Array.from({length:37}, (_,i) => i+1);
    const supply = (gap: number) => {
      file("source/hatam/mark-7/mark-7-text.docx", docx(chapter.map(v => v+"Original.").join(" ")));
      file("reference/english/mark-7/mark-7-text.docx", docx(chapter.filter(v => v!==gap).map(v => v+"Reference.").join(" ")));
    };
    supply(16);
    const brief = loadCrewBrief(db, directory, "p", "planning");
    expect(brief.source.text[15]).toMatchObject({verse:16,text:"Original."});
    expect(brief.source.reference.map(v=>v.verse)).toEqual(chapter.filter(v=>v!==16));
    expect(brief.shots[0]?.verseRef).toBe("Mark 7:16");
    expect(brief.producerNotes.some(n=>n.id==="hatam-mark-7-16")).toBe(true);
    supply(15);
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("coverage differ");
    supply(16);
    file("source/hatam/mark-7/mark-7-text.docx", docx(chapter.filter(v=>v!==16).map(v=>v+"Original.").join(" ")));
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("coverage differ");
  });
  it("requires the approved Nepali region and unchanged references for Mark 7 editing", () => {
    db.exec("UPDATE projects SET language='nepali'");
    expect(() => loadCrewBrief(db, directory, "p", "editing")).toThrow("regional production canon");
    db.exec(`UPDATE projects SET chapter=7;
      UPDATE scenes SET verse_start='Mark 7:14',verse_end='Mark 7:23';
      UPDATE shots SET verse_ref='Mark 7:16';
      UPDATE audio_segments SET verse_ref='Mark 7:16';`);
    const verses = Array.from({ length: 37 }, (_, i) => i + 1);
    file("source/nepali/mark-7/mark-7-text.docx", docx(verses.map(v => v+"Original.").join(" ")));
    file("reference/english/mark-7/mark-7-text.docx", docx(verses.filter(v => v !== 16).map(v => v+"Reference.").join(" ")));
    const edit = () => loadCrewBrief(db, directory, "p", "editing");
    expect(edit).toThrow("South Asia - Nepali");
    db.exec("UPDATE characters SET region='South Asia - Nepali'");
    const brief = edit();
    expect(brief.canon[0]?.region).toBe("South Asia - Nepali");
    expect(brief.producerNotes.find(n => n.id === "nepali-mark-7-16")?.note).toContain("Nepali ULB");
    db.exec("UPDATE character_assets SET content_hash='changed'");
    expect(edit).toThrow("Canon file changed");
  });
  it("rejects cross-project verse references and incomplete source coverage", () => {
    db.exec("UPDATE shots SET verse_ref='John 2:1'");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("another book");
    db.exec("UPDATE shots SET verse_ref='Mark 2:1'");
    file("reference/english/mark-2/mark-2-text.docx", docx("1Reference words."));
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("coverage differ");
  });
  it("blocks unapproved, other-region, ambiguous-version and foreign-scope cast", () => {
    db.exec("UPDATE characters SET region='Other'");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("project-appropriate");
    db.exec("UPDATE characters SET region='Papuan', scope_kind='chapter', scope_book='mark', scope_chapter=3");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("project-appropriate");
    db.exec("UPDATE characters SET scope_kind='global'; INSERT INTO character_versions (id,character_id,version_label,status,created_at) VALUES ('v2','c','v2','approved',2)");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("one approved");
  });
  it("blocks missing/changed source and canon before generation", () => {
    const b = loadCrewBrief(db, directory, "p", "planning");
    db.prepare("INSERT INTO production_runs (id,project_id,phase,brief_hash,brief_json,status,result_json,created_at) VALUES ('run','p','planning',?,?,'approved',?,1)").run(crewBriefHash(b, "planning"), JSON.stringify(b),JSON.stringify({contributions:{creative_director:{emotionalTreatment:fixtureTreatment(b)}}}));
    expect(requireCurrentPlan(db, directory, "p").id).toBe("run");
    file("ref.png", "changed reference");
    expect(() => requireCurrentPlan(db, directory, "p")).toThrow("stale");
  });
  it("blocks overlapping source intervals and asset traversal", () => {
    db.exec("INSERT INTO audio_segments (id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at) VALUES ('overlap','p','original_reading','source.wav',4000,8000,'Mark 2:2',2)");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("overlap");
    expect(() => productionAssetPath(directory, "../secret.txt")).toThrow("inside");
  });
  it("blocks an ambiguous gap between two different source recordings", () => {
    db.exec("UPDATE audio_segments SET end_ms=3000; INSERT INTO audio_segments (id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at) VALUES ('other','p','original_reading','other.wav',4000,8000,'Mark 2:2',2)");
    expect(() => loadCrewBrief(db, directory, "p", "planning")).toThrow("gap");
  });
  it("retains unassigned intervals between aligned lines from the same recording", () => {
    db.exec("UPDATE audio_segments SET end_ms=3000; INSERT INTO audio_segments (id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at) VALUES ('a2','p','original_reading','source.wav',4000,8000,'Mark 2:2',2)");
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(b.audio).toHaveLength(3);
    expect(b.audio[1]).toMatchObject({ startMs: 3000, endMs: 4000, path: "source.wav", speakerId: null, provenance: "unassigned_source_interval" });
  });
  it("accepts a real (non-gap-filler) audio segment with no verse claim, like narration or a title card", () => {
    db.exec("UPDATE audio_segments SET end_ms=6000; INSERT INTO audio_segments (id,project_id,layer,source_path,start_ms,end_ms,verse_ref,created_at) VALUES ('title','p','original_reading','source.wav',6000,8000,NULL,2)");
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(b.audio).toHaveLength(2);
    expect(b.audio[1]).toMatchObject({ id: "title", startMs: 6000, endMs: 8000, verseRef: null, speakerId: null });
  });
  it("backfills a recording's own leading silence before its first detected interval", () => {
    db.exec("UPDATE audio_segments SET start_ms=588");
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(b.audio).toHaveLength(2);
    expect(b.audio[0]).toMatchObject({ startMs: 0, endMs: 588, path: "source.wav", speakerId: null, verseRef: null, provenance: "unassigned_source_interval" });
    expect(b.audio[1]).toMatchObject({ id: "audio", startMs: 588, endMs: 8000 });
  });
  it("uses the saved group spokesperson without rewriting the recording's original speaker identity", () => {
    db.exec(`INSERT INTO character_groups (id,name,scope_kind,created_at) VALUES ('g','Witnesses','global',1);
      INSERT INTO characters (id,name,scope_kind,canon_status,region,group_id,created_at,updated_at) VALUES ('old','Legacy group','global','rejected','Papuan','g',1,1);
      UPDATE characters SET group_id='g',is_spokesperson=1 WHERE id='c'; UPDATE audio_segments SET speaker_character_id='old';`);
    expect(loadCrewBrief(db, directory, "p", "planning").audio[0]).toMatchObject({ speakerId: "c", sourceSpeakerId: "old" });
    expect(db.prepare("SELECT speaker_character_id FROM audio_segments").get()!.speaker_character_id).toBe("old");
  });
  it("invalidates an external handoff when a different crew plan is introduced", () => {
    const b = loadCrewBrief(db, directory, "p", "planning");
    expect(() => validateHandoffPlan(db, directory, "p")).toThrow("production crew");
    db.prepare("INSERT INTO production_runs (id,project_id,phase,brief_hash,brief_json,status,result_json,created_at) VALUES ('run','p','planning',?,?,'approved',?,1)").run(crewBriefHash(b, "planning"), JSON.stringify(b),JSON.stringify({contributions:{creative_director:{emotionalTreatment:fixtureTreatment(b)}}}));
    expect(() => validateHandoffPlan(db, directory, "p")).toThrow("direction changed");
    expect(() => validateHandoffPlan(db, directory, "p", "run")).not.toThrow();
    expect(() => validateHandoffPlan(db, directory, "p", "older-run")).toThrow("direction changed");
  });
  it("attaches timing to a hand-edited cut only when it preserves every source segment", () => {
    file("cut.mp4", "existing cut fixture");
    db.exec("INSERT INTO chapter_renders (id,project_id,result_asset_path,total_duration_ms,shot_count,created_at) VALUES ('render','p','cut.mp4',9000,1,1)");
    const b = loadCrewBrief(db, directory, "p", "finishing");
    expect(b.render!.timeline).toEqual([]);
    const manifest = { renderId: "render", renderSha256: b.render!.sha256, timeline: [{ shotId: "shot", startMs: 0, endMs: 9000 }],
      audioMap: [{ segmentId: "audio", sourceStartMs: 0, sourceEndMs: 8000, startMs: 1000, endMs: 9000 }] };
    expect(() => importCutManifest(db, directory, "p", { ...manifest, audioMap: [] })).toThrow("mapping");
    expect(() => importCutManifest(db, directory, "p", { ...manifest, renderSha256: "changed" })).toThrow("unchanged");
    importCutManifest(db, directory, "p", manifest);
    expect(loadCrewBrief(db, directory, "p", "finishing").render!.audioMap).toEqual(manifest.audioMap);
    expect(() => importCutManifest(db, directory, "p", manifest)).toThrow("immutable");
    expect(() => assertEditorialRebuildable(db, "p")).toThrow("existing editor");
  });
});
import { vi } from "vitest";
import { adaptPlan, previewPlan, planSources } from "../../src/pipeline/creative-direction/adapt-plan.js";
import { runProductionCrew, directionsFromRun } from "../../src/pipeline/creative-direction/crew-store.js";
import { prepareKeyframe, importKeyframe, acceptKeyframe } from "../../src/pipeline/media-generation/external-keyframes.js";
import { secondOpinion } from "../../src/pipeline/qc/second-opinion.js";
import * as gemini from "../../src/providers/gemini-text.js";
import { reconcileAvatarBudget } from "../../src/pipeline/voice-lipsync/performance-direction.js";

describe("producer adaptation of an approved chapter",()=>{
  beforeEach(()=>{
    db.exec(`UPDATE projects SET chapter=7;
      UPDATE scenes SET verse_start='Mark 7:1',verse_end='Mark 7:37';
      UPDATE shots SET verse_ref='Mark 7:1-37',framing='medium',needs_lip_sync=1,dialogue_character_id='c',
        continuity_notes='Donor only, source 00:08';
      UPDATE audio_segments SET verse_ref='Mark 7:1-37',speaker_character_id='c';
      INSERT INTO projects(id,language,book,chapter,created_at,updated_at) VALUES ('n','nepali','mark',7,1,1);
      INSERT INTO scenes(id,project_id,sequence,verse_start,verse_end,created_at) VALUES ('local','n',1,'Mark 7:1','Mark 7:37',1);
      INSERT INTO characters(id,name,scope_kind,canon_status,region,created_at,updated_at) VALUES('nc','Witness','global','approved','South Asia - Nepali',1,1);
      INSERT INTO character_versions(id,character_id,version_label,status,created_at) VALUES ('nv','nc','v1','approved',1);
      INSERT INTO character_assets(id,character_version_id,category,path,created_at) VALUES ('na','nv','headshot','local.png',1);
      INSERT INTO audio_segments(id,project_id,layer,source_path,start_ms,end_ms,verse_ref,speaker_character_id,created_at)
        VALUES ('naudio','n','original_reading','local.wav',0,3300,'Mark 7:1-37','nc',1);`);
    const verses=Array.from({length:37},(_,i)=>i+1);
    for(const lang of ["hatam","nepali"]) file("source/"+lang+"/mark-7/mark-7-text.docx",docx(verses.map(v=>v+lang+" words.").join(" ")));
    file("reference/english/mark-7/mark-7-text.docx",docx(verses.filter(v=>v!==16).map(v=>v+"Reference.").join(" ")));
    file("local.wav",fixtureWave(3300)); file("local.png","local reference");
    const b=loadCrewBrief(db,directory,"p","planning");
    db.prepare("INSERT INTO production_runs(id,project_id,phase,brief_hash,brief_json,status,result_json,created_at) VALUES('approved','p','planning',?,?,'approved',?,1)")
      .run(crewBriefHash(b,"planning"),JSON.stringify(b),JSON.stringify({contributions:{creative_director:{emotionalTreatment:fixtureTreatment(b)}}}));
  });
  afterEach(()=>{vi.restoreAllMocks();vi.unstubAllEnvs();});
  function choices(){
    const p=previewPlan(db,directory,"n","p");
    return {token:p.token,approved:true,cast:{c:"nc"},actions:{shot:"Watch the doorway."},offscreen:[],progression:p.progression,beats:p.beats};
  }
  it("previews without spending and creates an independent editable production revision",async()=>{
    const paid=vi.spyOn(gemini,"generateJsonWithImagesMetered").mockRejectedValue(new Error("unexpected paid call"));
    const input=choices();
    expect(loadCrewBrief(db,directory,"p","planning").shots[0]?.action).toBe("Roof intact");
    expect(db.prepare("SELECT count(*) n FROM shots").get()!.n).toBe(1);
    const saved=adaptPlan(db,directory,"n","p",input);
    const run=requireCurrentPlan(db,directory,"n");
    const b=JSON.parse(run.brief_json);
    expect(b.shots[0]).toMatchObject({sceneId:"local",characterIds:["nc"],dialogueCharacterId:"nc",sourceSegmentId:null});
    expect(b.audio[0]).toMatchObject({endMs:3300,path:"local.wav"});
    expect(run.brief_json).not.toContain("Donor only");
    expect(directionsFromRun(run,b.shots[0].id)).toContain("Watch the doorway.");
    expect(JSON.parse(run.result_json!).contributions.creative_director.emotionalTreatment.beats[15].sourceTrigger.quote).toContain("nepali");
    expect(await runProductionCrew("n","planning",{db,dataDir:directory})).toMatchObject({calls:0,runId:saved.runId});
    expect(paid).not.toHaveBeenCalled();
    expect(()=>adaptPlan(db,directory,"n","p",input)).toThrow(/protected/);
    expect(requireCurrentPlan(db,directory,"p").id).toBe("approved");
    file("local.wav",fixtureWave(3400));
    await expect(runProductionCrew("n","planning",{db,dataDir:directory})).rejects.toThrow(/stale/);
    expect(paid).not.toHaveBeenCalled();
  });
  it("binds only an explicitly selected interval from the new performance",()=>{
    const input=choices();
    const binding={segment:"naudio",startMs:200,endMs:3100,evidence:"Reviewed fixture"};
    expect(()=>adaptPlan(db,directory,"n","p",{...input,bindings:{shot:{...binding,endMs:8000}}})).toThrow(/interval/);
    adaptPlan(db,directory,"n","p",{...input,bindings:{shot:binding}});
    expect(JSON.parse(requireCurrentPlan(db,directory,"n").brief_json).shots[0]).toMatchObject({
      sourceSegmentId:"naudio",utterance:{startMs:200,endMs:3100}});
  });
  it("rejects invalid mappings, changed inputs, unapproved sources and partial adoption",()=>{
    const input=choices();
    expect(()=>adaptPlan(db,directory,"n","p",{...input,approved:false})).toThrow(/approve/);
    expect(()=>adaptPlan(db,directory,"n","p",{...input,cast:{c:"c"}})).toThrow(/approved target/);
    expect(()=>adaptPlan(db,directory,"n","p",{...input,progression:""})).toThrow(/direction/);
    expect(db.prepare("SELECT 1 FROM shots WHERE scene_id='local'").get()).toBeUndefined();
    db.exec("UPDATE audio_segments SET end_ms=3200 WHERE project_id='n'");
    expect(()=>adaptPlan(db,directory,"n","p",input)).toThrow(/changed/);
    db.exec("UPDATE projects SET chapter=6 WHERE id='n'");
    expect(planSources(db,"n")).toEqual([]);
    db.exec("UPDATE projects SET chapter=7 WHERE id='n';UPDATE production_runs SET status='held'");
    expect(planSources(db,"n")).toEqual([]);
  });
  it("meters only the requested pending still, honors the budget and keeps producer approval separate",async()=>{
    adaptPlan(db,directory,"n","p",choices());
    const shot=String(db.prepare("SELECT id FROM shots WHERE scene_id='local'").get()!.id);
    const packet=prepareKeyframe(db,directory,shot,"16:9 frame","Test");
    const png=Buffer.alloc(33);png.set([137,80,78,71,13,10,26,10]);png.write("IHDR",12);png.writeUInt32BE(1280,16);png.writeUInt32BE(720,20);
    file("shot.png",png);
    const {attemptId}=importKeyframe(db,directory,packet,join(directory,"assets/shot.png"),"Producer review");
    const paid=vi.spyOn(gemini,"generateJsonWithImagesMetered").mockResolvedValue({result:{assessment:"Check the mouth."},usage:{totalTokenCount:7},costUsd:0.02} as never);
    vi.stubEnv("HEARTWORD_CREW_CALL_UPPER_BOUND_USD","1");
    const ask=()=>secondOpinion(db,directory,"n",attemptId,"Is the mouth visible?");
    await expect(ask()).rejects.toThrow(/reconcile/);
    expect(paid).not.toHaveBeenCalled();
    reconcileAvatarBudget(db,{projectId:"n",actor:"test",evidence:"mock",unreportedUpperBoundUsd:0,outstandingUpperBoundUsd:0,idempotencyKey:"test"});
    expect((await ask()).summary).toContain("Check the mouth.");
    expect(paid.mock.calls[0]![0]).toContain("South Asia - Nepali");
    expect(db.prepare("SELECT amount_usd FROM cost_ledger_entries WHERE generation_attempt_id=?").get(attemptId)?.amount_usd).toBe(.02);
    expect(db.prepare("SELECT status FROM generation_attempts WHERE id=?").get(attemptId)?.status).toBe("hold_for_review");
    acceptKeyframe(db,attemptId,directory);
    await expect(ask()).rejects.toThrow(/pending/);
    expect(paid).toHaveBeenCalledTimes(1);
  });
});

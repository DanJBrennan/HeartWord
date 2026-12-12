import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { crewBriefHash, digest } from "../../src/pipeline/creative-direction/crew-context.js";
import type { CrewBrief, CrewResult } from "../../src/pipeline/creative-direction/crew-types.js";

export function saveFixtureFinishingApproval(db: DatabaseSync, dataDir: string, renderId: string, shotId: string) {
  const render = db.prepare(`SELECT r.id, r.result_asset_path AS path, r.total_duration_ms AS durationMs,
      r.created_at AS createdAt, p.id AS projectId, p.language, p.book, p.chapter
      FROM chapter_renders r JOIN projects p ON p.id=r.project_id WHERE r.id=?`).get(renderId) as
      { id: string; path: string; durationMs: number; createdAt: number; projectId: string; language: string; book: string; chapter: number };
  const audio = { id: "fixture-source", startMs: 0, endMs: render.durationMs, verseRef: null, speakerId: null, path: "source.wav", confidence: null };
  const brief: CrewBrief = {
    project: { id: render.projectId, language: render.language, book: render.book, chapter: render.chapter },
    source: { text: [], reference: [], hashes: [] }, audio: [audio], canon: [], producerNotes: [], spentUsd: 0, audioAssets: [],
    shots: [{ id: shotId, sceneId: "fixture-scene", sceneSequence: 1, sequence: 1, verseRef: "", action: "Fixture shot", framing: null,
      cameraMovement: null, continuity: null, lighting: null, needsLipSync: false, characterIds: [], dialogueCharacterId: null, beats: [], clip: null }],
    render: { id: render.id, path: render.path, durationMs: render.durationMs, sha256: digest(readFileSync(join(dataDir, "assets", render.path))),
      timeline: [{ shotId, startMs: 0, endMs: render.durationMs }],
      audioMap: [{ segmentId: audio.id, startMs: 0, endMs: audio.endMs, sourceStartMs: 0, sourceEndMs: audio.endMs }] },
  };
  const contribution = { summary: "Reviewed fixture cut", directions: [], findings: [] };
  const result: CrewResult = { status: "approved", summary: contribution.summary, calls: 7, contributions: {
    colorist: { ...contribution, colorAdjustments: [] }, sound_designer: { ...contribution, audioCues: [], generationRequests: [] },
    composer: { ...contribution, audioCues: [], generationRequests: [] },
  } };
  db.prepare(`INSERT INTO production_runs (id,project_id,phase,brief_hash,brief_json,status,result_json,created_at,completed_at)
    VALUES (?,?,'finishing',?,?,'approved',?,?,?)`).run(`review:${renderId}`, render.projectId, crewBriefHash(brief, "finishing"),
    JSON.stringify(brief), JSON.stringify(result), render.createdAt + 1, render.createdAt + 1);
}

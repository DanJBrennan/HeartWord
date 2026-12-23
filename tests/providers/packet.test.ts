import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PacketLongCatProvider, PacketVideoProvider } from "../../src/providers/packet/index.js";
import { checkPacket, type Job, validateReceipt } from "../../src/providers/packet/worker.js";
import { digest } from "../../src/providers/modal/index.js";
import { createVideoProviders } from "../../src/providers/video-selection.js";
import { generateSelectedFinalVideo } from "../../src/pipeline/media-generation/select-final-video.js";

let root: string;
const frame = { path: "face.png" },
  productionRevision = { runId: "run", briefHash: "hash" };
const character = { characterId: "speaker", characterVersionId: "canon" };
const audio = { path: "source.wav", startMs: 0, endMs: 5720 };
const request = {
  shotId: "shot",
  characters: [],
  prompt: "Boat glides.",
  productionRevision,
  authorizeSubmission: vi.fn(),
  reservePacket: vi.fn(),
};
const ffmpeg = (...args: string[]) => execFileSync("ffmpeg", ["-v", "error", ...args], { windowsHide: true });
beforeEach(() => {
  vi.clearAllMocks();
  root = mkdtempSync(join(tmpdir(), "heartword-packet-"));
  mkdirSync(join(root, "assets"));
  ffmpeg(
    "-f",
    "lavfi",
    "-i",
    "color=blue:s=64x64",
    "-frames:v",
    "1",
    "-update",
    "1",
    join(root, "assets", frame.path),
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

const render = vi.fn(async (job: Job) => {
  job.authorize();
  const path = (name: string) => join(job.directory, name);
  const video = job.engine === "ltx";
  ffmpeg(
    "-f",
    "lavfi",
    "-i",
    video ? "color=s=1280x704:r=24:d=8.041667" : "color=s=128x64:r=25:d=5.72",
    ...(video ? ["-f", "lavfi", "-i", "sine=d=8"] : ["-i", path("speech.wav")]),
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-preset",
    "ultrafast",
    "-c:a",
    "aac",
    "-movie_timescale",
    "16000",
    path("candidate.mp4"),
  );
  const result = {
    id: job.id,
    engine: job.engine,
    instance: "vm",
    gpu: "rtx6000",
    region: 84,
    hourlyCents: 76,
    costCents: 12,
    removed: true,
    requestSha256: await digest(path("request.json")),
    outputSha256: await digest(path("candidate.mp4")),
  };
  writeFileSync(path("packet.json"), JSON.stringify(result));
  return result;
});
it("keeps Packet opt-in and never falls back to another paid backend", async () => {
  vi.stubEnv("HEARTWORD_PACKET_ENABLED", "0");
  await expect(checkPacket("ltx")).rejects.toThrow(/disabled/);
  const providers = createVideoProviders("packet");
  providers.packet = new PacketVideoProvider(render, root);
  const fallback = vi.spyOn(providers.veo, "generateFinal");
  await expect(
    generateSelectedFinalVideo(providers, request, { startFrame: frame, durationSeconds: 10 }),
  ).rejects.toThrow(/8 seconds/);
  expect(fallback).not.toHaveBeenCalled();
  expect(render).not.toHaveBeenCalled();
});
it("reserves once and separates LTX ambience", async () => {
  const result = await new PacketVideoProvider(render, root).generateFinal(request, {
    startFrame: frame,
    seed: 71,
  });
  expect(result.cost.usd).toBe(0.12);
  expect(result.ambientAudio?.path).toMatch(/ambience.wav$/);
  expect(request.reservePacket).toHaveBeenCalledTimes(1);
  const job = render.mock.calls[0]![0];
  const receipt = await render.mock.results[0]!.value;
  for (const change of [{ removed: false }, { costCents: 76 }, { id: "other" }])
    expect(() => validateReceipt(job, { ...receipt, ...change })).toThrow(/receipt/);
});
it("rejects a changed revision at submission before reserving", async () => {
  request.authorizeSubmission
    .mockImplementationOnce(() => {})
    .mockImplementationOnce(() => {
      throw Error("old revision");
    });
  await expect(
    new PacketVideoProvider(render, root).generateFinal(request, { startFrame: frame }),
  ).rejects.toThrow(/old revision/);
  expect(request.reservePacket).not.toHaveBeenCalled();
});
it("holds a continuation for review, verifies its original request and recovers without renting", async () => {
  ffmpeg("-f", "lavfi", "-i", "sine=sample_rate=16000:d=6", join(root, "assets", audio.path));
  const provider = new PacketLongCatProvider(root, undefined, render);
  const opts = { requestId: randomUUID(), productionRevision, authorizeSubmission: vi.fn() };
  const reserve = vi.fn();
  const result = await provider.sync(character, audio, frame, opts, false, reserve);
  expect(result.status).toBe("hold_for_review");
  const path = join(root, "assets", result.metadata.requestPath);
  expect(JSON.parse(readFileSync(path, "utf8")).segments).toBe("auto");
  expect((await provider.sync(character, audio, frame, opts, true)).media).toEqual(result.media);
  writeFileSync(path, readFileSync(path, "utf8") + " ");
  await expect(provider.sync(character, audio, frame, opts, true)).rejects.toThrow(/request/);
  expect(render).toHaveBeenCalledTimes(1);
  expect(reserve).toHaveBeenCalledTimes(1);
}, 30000);

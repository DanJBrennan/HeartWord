import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const remote = vi.hoisted(() => vi.fn());
vi.mock("node:child_process", async importOriginal => {
  const actual = await importOriginal<typeof import("node:child_process")>();
  const { promisify } = await import("node:util");
  return {
    ...actual,
    execFile: Object.assign((...args: Parameters<typeof actual.execFile>) => actual.execFile(...args), {
      [promisify.custom]: (command: string, args: string[], options: object) => command === "fixture-modal"
        ? remote(args)
        : promisify(actual.execFile)(command, args, options),
    }),
  };
});

import { checkModalLongCat, ModalLongCatLipSyncProvider } from "../../src/providers/modal/index.js";

let directory: string;
let assets: string;
const character = { characterId: "speaker", characterVersionId: "approved-version" };
const source = { path: "source.wav", startMs: 250, endMs: 1250 };
const reference = { path: "reference.png" };
const ffmpeg = (args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { windowsHide: true });

beforeEach(() => {
  vi.stubEnv("HEARTWORD_MODAL_PYTHON", "fixture-modal");
  directory = mkdtempSync(join(tmpdir(), "heartword-modal-test-"));
  assets = join(directory, "assets");
  mkdirSync(assets);
  ffmpeg(["-f", "lavfi", "-i", "sine=frequency=440:sample_rate=16000:duration=6", join(assets, source.path)]);
  ffmpeg(["-f", "lavfi", "-i", "color=blue:s=64x64", "-frames:v", "1", "-update", "1", join(assets, reference.path)]);
  remote.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

function completedRemote(args: string[], status = "awaiting_metering") {
  const root = args[args.indexOf("--directory") + 1]!;
  const speech = join(root, "speech.wav");
  ffmpeg(["-f", "lavfi", "-i", "color=green:s=64x64:r=25", "-i", speech,
    "-map", "0:v:0", "-map", "1:a:0", "-shortest", "-c:v", "libx264", "-c:a", "aac", join(root, "candidate.mp4")]);
  writeFileSync(join(root, "modal.json"), JSON.stringify({
    appId: "ap-fixture", callId: "fc-fixture", status, runtimeSeconds: 1, gpu: args[args.indexOf("--gpu") + 1],
  }));
  return { stdout: "", stderr: "" };
}

describe("Modal LongCat lip-sync provider", () => {
  it("checks metering access and prepares one exact speaking window on the default H100", async () => {
    remote.mockResolvedValueOnce({ stdout: '{"reservationUsd":1.50}', stderr: "" });
    await expect(checkModalLongCat("H100")).resolves.toBe(1.5);
    expect(remote.mock.calls[0]![0]).toEqual(expect.arrayContaining(["--check", "--gpu", "H100"]));

    const authorizeSubmission = vi.fn();
    remote.mockImplementationOnce(args => {
      expect(args).toEqual(expect.arrayContaining(["--gpu", "H100"]));
      expect(authorizeSubmission).toHaveBeenCalledTimes(2);
      return completedRemote(args);
    });
    const prompt = "  Saved scene-specific direction.  ";
    const result = await new ModalLongCatLipSyncProvider(directory, undefined, prompt)
      .sync(character, source, reference, { requestId: "request-a", authorizeSubmission });
    expect(result).toMatchObject({
      status: "hold_for_review", media: { path: "generated/lip-sync/modal-request-a/candidate.mp4" },
      provenance: { provider: "modal", model: "LongCat-Video-Avatar-1.5", prompt },
      cost: null, metering: { appId: "ap-fixture", callId: "fc-fixture" },
      metadata: { gpu: "H100", meteringStatus: "provisional" },
    });
    const request = JSON.parse(readFileSync(join(assets, "generated/lip-sync/modal-request-a/request.json"), "utf8"));
    expect(request).toMatchObject({ prompt, segments: "1", source: { start: 4000, end: 20000, sampleRate: 16000 } });
    const sidecar = JSON.parse(readFileSync(join(assets, "generated/lip-sync/modal-request-a/candidate.mp4.json"), "utf8"));
    expect(sidecar).toMatchObject({
      provider: "modal", appId: "ap-fixture", prompt,
      receiptPath: "generated/lip-sync/modal-request-a/modal.json",
      submittedAudioPath: "generated/lip-sync/modal-request-a/speech.wav",
    });
  });

  it("selects A100 80 GB explicitly and requests continuation for a longer line", async () => {
    remote.mockImplementationOnce(args => {
      expect(args).toEqual(expect.arrayContaining(["--gpu", "A100-80GB"]));
      const root = args[args.indexOf("--directory") + 1]!;
      const request = JSON.parse(readFileSync(join(root, "request.json"), "utf8"));
      expect(request).toMatchObject({ segments: "auto" });
      return completedRemote(args);
    });
    await expect(new ModalLongCatLipSyncProvider(directory, "A100-80GB").sync(character,
      { ...source, endMs: 4250 }, reference, { requestId: "request-b", authorizeSubmission: vi.fn() }))
      .resolves.toMatchObject({ status: "hold_for_review", metadata: { gpu: "A100-80GB" } });
  });

  it("holds an out-of-range source before submitting any media", async () => {
    await expect(new ModalLongCatLipSyncProvider(directory).sync(character,
      { ...source, endMs: 7500 }, reference, { requestId: "request-c", authorizeSubmission: vi.fn() }))
      .rejects.toThrow("exact approved window");
    expect(remote).not.toHaveBeenCalled();
  });

  it("returns the saved render when the worker exits after a legacy billing timeout", async () => {
    remote.mockImplementationOnce(args => {
      completedRemote(args, "reconcile");
      throw new Error("legacy metering timed out after saving the video");
    });
    await expect(new ModalLongCatLipSyncProvider(directory).sync(character, source, reference,
      { requestId: "request-d", authorizeSubmission: vi.fn() })).resolves.toMatchObject({
      status: "hold_for_review", cost: null, metering: { appId: "ap-fixture", callId: "fc-fixture" },
    });
    expect(remote).toHaveBeenCalledTimes(1);
  });

  it("recovers a retained legacy render and rejects changed inputs without a Modal call", async () => {
    const provider = new ModalLongCatLipSyncProvider(directory, "A100-80GB");
    const options = { requestId: "request-e", authorizeSubmission: vi.fn(), productionRevision: { runId: "run", briefHash: "brief" } };
    remote.mockImplementationOnce(args => completedRemote(args));
    const initial = await provider.sync(character, source, reference, options);
    const job = join(assets, "generated/lip-sync/modal-request-e");
    const manifestPath = join(job, "request.json");
    const prepared = JSON.parse(readFileSync(manifestPath, "utf8"));
    delete prepared.source.inputSha256;
    delete prepared.reference.inputSha256;
    writeFileSync(manifestPath, JSON.stringify(prepared));
    remote.mockClear();
    await expect(new ModalLongCatLipSyncProvider(directory).recover(character, source, reference, options, "A100-80GB"))
      .resolves.toMatchObject({ media: initial.media, cost: null, metering: initial.metering });
    await expect(provider.recover(character, { ...source, endMs: source.endMs - 20 }, reference, options))
      .rejects.toThrow("differs from the current approved speaking inputs or revision");
    await expect(provider.recover(character, source, reference,
      { ...options, productionRevision: { runId: "revised-run", briefHash: "other" } }))
      .rejects.toThrow("differs from the current approved speaking inputs or revision");
    expect(remote).not.toHaveBeenCalled();
  });

  it("holds a rendered file without a matching app and call receipt", async () => {
    remote.mockImplementationOnce(args => {
      const response = completedRemote(args);
      const root = args[args.indexOf("--directory") + 1]!;
      writeFileSync(join(root, "modal.json"), JSON.stringify({ appId: "ap-fixture", status: "reconcile" }));
      return response;
    });
    await expect(new ModalLongCatLipSyncProvider(directory).sync(character, source, reference,
      { requestId: "request-f", authorizeSubmission: vi.fn() })).rejects.toThrow("matching app and call evidence");
  });
});

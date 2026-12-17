import { scanCaptions } from "./captions.js";
import type { PerformanceLevel } from "../kling/avatar-direction.js";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { compileAvatarSettings } from "../kling/avatar-direction.js";
import type { AssetRef, AudioSegmentRef, CharacterRef, LipSyncProvider, ProvisionalLipSyncResult } from "../types.js";

export const modalLongCatGpus = ["A100-80GB", "H100"] as const;
export type ModalLongCatGpu = typeof modalLongCatGpus[number];
export const defaultModalLongCatGpu: ModalLongCatGpu = "H100";
const runFile = promisify(execFile);
const bridge = fileURLToPath(new URL("../../../scripts/modal_longcat.py", import.meta.url));
const renderStatuses = new Set(["awaiting_metering", "reconcile", "completed"]);

type Stream = {
  codec_type: string; sample_rate?: string; channels?: number; duration_ts?: number; time_base: string;
  duration?: string; start_time?: string; r_frame_rate?: string;
};
type Options = NonNullable<Parameters<LipSyncProvider["sync"]>[3]>;
export type LongCatVersion = "1.6" | "1.5";
type ModalReceipt = {
  version?: LongCatVersion;
  appId?: string; callId?: string; status?: string; meteredUsd?: number;
  hardware?: string; runtimeSeconds?: number; outputSha256?: string; gpu?: ModalLongCatGpu;
};
type ModalRequest = {
  version?: LongCatVersion;
  performanceLevel?: PerformanceLevel;
  prompt: string; gpu: ModalLongCatGpu; segments: "1" | "auto";
  character: CharacterRef; productionRevision?: Options["productionRevision"];
  source: { path: string; start: number; end: number; sampleRate: number; sha256: string; inputSha256?: string };
  reference: { path: string; sha256: string; inputSha256?: string };
};

export function isModalLongCatGpu(value: unknown): value is ModalLongCatGpu {
  return modalLongCatGpus.some(gpu => gpu === value);
}

async function modalCommand(args: string[]) {
  const env: NodeJS.ProcessEnv = { ...process.env, PYTHONUTF8: "1", PYTHONUNBUFFERED: "1" };
  // The local Desktop session credential is unrelated to Modal.
  delete env.LTX_TOKEN;
  return runFile(process.env.HEARTWORD_MODAL_PYTHON || "python", [bridge, ...args],
    { env, windowsHide: true, timeout: 1_250_000, maxBuffer: 2 * 1024 * 1024 });
}

export async function checkModalLongCat(gpu: ModalLongCatGpu, requested: LongCatVersion | "auto" = "auto") {
  const { stdout } = await modalCommand(["--check", "--gpu", gpu, "--version", requested]);
  const { reservationUsd, version } = JSON.parse(stdout);
  if (typeof reservationUsd !== "number" || !Number.isFinite(reservationUsd) || reservationUsd <= 0 ||
      (version !== "1.6" && version !== "1.5") || (requested !== "auto" && requested !== version)) {
    throw new Error("Invalid Modal LongCat reservation or version. Check the model cache.");
  }
  return { reservationUsd, version: version as LongCatVersion };
}

// Calibrated directions, not numeric model parameters. Preserve the shot's gaze and blocking.
export const performanceCues: Record<PerformanceLevel,string> = {
  1: "Speak tenderly and intimately, with tiny precise lip movements, barely parted lips, minimal jaw motion and soft compassionate eyes.",
  2: "Speak gently and reassuringly, lips parting slightly, small clear movements, relaxed jaw, warm eyes and softened brows.",
  3: "Speak conversationally, articulating each syllable naturally with moderate jaw movement and relaxed eyes and brows.",
  4: "Speak firmly with controlled intensity, emphatic articulation, distinct jaw movement on stressed vowels and a focused gaze.",
  5: "Project a forceful commanding call, wide openings on strong vowels, pronounced jaw movement, sharp consonant closures and intense eyes.",
};

export function modalLongCatPrompt(character: CharacterRef, direction: Options["avatarDirection"], savedPrompt?: string, legacy = false): string {
  if (direction?.requiredControls.includes("mode")) {
    throw new Error("Modal LongCat cannot fulfil a required Kling Avatar mode.");
  }
  const directionPrompt = compileAvatarSettings(direction).settings.prompt;
  const existing = savedPrompt ?? directionPrompt;
  const level = direction?.performanceLevel ?? (existing === undefined ? 3 : undefined);
  const prompt = legacy
    ? existing ?? character.lockedVisualFacts?.description ?? "A person speaks calmly while facing the camera."
    : [existing ?? character.lockedVisualFacts?.description, level && performanceCues[level],
       "Clean uninterrupted live action. Keep the entire picture free of captions, lettering and overlays."].filter(Boolean).join("\n");
  if (prompt.length > 5000 || character.lockedVisualFacts?.prohibitedPromptPhrases.some(
    phrase => prompt.toLowerCase().includes(phrase.toLowerCase()),
  )) {
    throw new Error("The saved speaking prompt exceeds LongCat bounds or contradicts locked canon.");
  }
  return prompt;
}

async function probe(path: string): Promise<Stream[]> {
  const { stdout } = await runFile("ffprobe", ["-v", "error", "-show_streams", "-of", "json", path], { windowsHide: true });
  return JSON.parse(stdout).streams;
}

async function ffmpeg(args: string[]) {
  await runFile("ffmpeg", ["-v", "error", "-xerror", "-nostdin", "-n", ...args], { windowsHide: true });
}

export function within(root: string, path: string): string {
  const part = relative(root, path);
  if (!part || isAbsolute(part) || part === ".." || part.startsWith(".." + sep)) {
    throw new Error("Modal LongCat inputs and outputs must be inside HeartWord assets.");
  }
  return path;
}

export async function digest(path: string) {
  const hash = createHash("sha256");
  for await (const bytes of createReadStream(path)) hash.update(bytes);
  return hash.digest("hex");
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

export function modalRenderDirectory(dataDir: string, requestId: string) {
  if (!/^[\w-]+$/.test(requestId)) throw new Error("Invalid Modal LongCat request ID.");
  return resolve(dataDir, "assets", "generated", "lip-sync", `modal-${requestId}`);
}

async function prepareInputs(directory: string, source: string, reference: string, start: number, end: number, rate: number) {
  const speech = join(directory, "speech.wav");
  const image = join(directory, "reference.png");
  await ffmpeg(["-i", source, "-map", "0:a:0", "-af", `atrim=start_sample=${start}:end_sample=${end},asetpts=PTS-STARTPTS`, "-c:a", "pcm_s16le", speech]);
  const exact = (await probe(speech)).find(item => item.codec_type === "audio");
  if (exact?.time_base !== `1/${rate}` || exact.duration_ts !== end - start) {
    throw new Error("Modal LongCat prepared audio does not cover the exact approved window.");
  }
  await ffmpeg(["-i", reference, "-map", "0:v:0", "-frames:v", "1", "-update", "1", image]);
  return { speechSha256: await digest(speech), imageSha256: await digest(image) };
}

export async function longCatInputs(dataDir: string, directory: string, performancePrompt: string | undefined, character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef, opts?: Options) {
    if (!opts?.authorizeSubmission || !character.characterVersionId || !opts.requestId) {
      throw new Error("LongCat needs an authorized speaking request with current canon and a spending reservation.");
    }
    opts.authorizeSubmission();
    const prompt = modalLongCatPrompt(character, opts.avatarDirection, performancePrompt);
    if (![audio.startMs, audio.endMs].every(Number.isFinite) || audio.startMs < 0 || audio.endMs <= audio.startMs) {
      throw new Error("LongCat needs an exact positive speaking window.");
    }
    const assets = await realpath(join(dataDir, "assets"));
    const source = within(assets, await realpath(resolve(assets, audio.path)));
    const reference = within(assets, await realpath(resolve(assets, frame.path)));
    const stream = (await probe(source)).find(item => item.codec_type === "audio");
    const rate = Number(stream?.sample_rate);
    if (!Number.isSafeInteger(rate) || rate <= 0 || ![1, 2].includes(Number(stream?.channels))) {
      throw new Error("LongCat needs a measured mono or stereo speaking source.");
    }
    const start = Math.round(audio.startMs * rate / 1000);
    const end = Math.round(audio.endMs * rate / 1000);
    if (end <= start) throw new Error("The speaking window contains no audio samples.");
    return {
      assets, directory, source, reference, start, end, rate,
      expected: { prompt, character, productionRevision: opts.productionRevision,
        sourcePath: audio.path, referencePath: frame.path },
      authorize: opts.authorizeSubmission,
    };
  }


export type LongCatInput = Awaited<ReturnType<typeof longCatInputs>>;
export async function saveLongCatInputs(input: LongCatInput, character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef,
    opts: Options | undefined, performancePrompt: string | undefined, version: LongCatVersion) {
    const { assets, directory, source, reference, start, end, rate, expected } = input;
    const parent = resolve(directory, "..");
    await mkdir(parent, { recursive: true });
    within(assets, await realpath(parent));
    await mkdir(directory);
    const [sourceHash, referenceHash] = await Promise.all([digest(source), digest(reference)]);
    const { speechSha256, imageSha256 } = await prepareInputs(directory, source, reference, start, end, rate);
    const request: Omit<ModalRequest, "gpu"> = {
      version,
      performanceLevel: opts?.avatarDirection?.performanceLevel ??
        (performancePrompt === undefined && compileAvatarSettings(opts?.avatarDirection).settings.prompt === undefined ? 3 : undefined),
      prompt: expected.prompt, segments: (end - start) * 25 <= 93 * rate ? "1" : "auto",
      character, productionRevision: expected.productionRevision,
      source: { path: audio.path, start, end, sampleRate: rate, sha256: speechSha256, inputSha256: sourceHash },
      reference: { path: frame.path, sha256: imageSha256, inputSha256: referenceHash },
    };

    return request;
}

export async function verifyLongCatMedia(input: LongCatInput, request: Omit<ModalRequest,"gpu">, expectedSha?: string) {
    const directory = within(input.assets, await realpath(input.directory));
    const fromJob = async (name: string) => within(directory, await realpath(join(directory, name)));
    const [speech, image, output] = await Promise.all([fromJob("speech.wav"), fromJob("reference.png"), fromJob("candidate.mp4")]);
    const [speechHash, imageHash, outputSha256] = await Promise.all([digest(speech), digest(image), digest(output)]);
    if (speechHash !== request.source.sha256 || imageHash !== request.reference.sha256 ||
        (expectedSha && expectedSha !== outputSha256)) {
      throw new Error("Saved LongCat input or media bytes changed.");
    }
    const streams = await probe(output);
    const sound = streams.find(item => item.codec_type === "audio");
    const picture = streams.find(item => item.codec_type === "video");
    const samples = input.end - input.start;
    if (sound?.time_base !== `1/${input.rate}` || sound.duration_ts !== samples || Number(sound.start_time) !== 0 ||
        picture?.r_frame_rate !== "25/1" || Number(picture.start_time) !== 0 ||
        !(Number(picture?.duration) >= samples / input.rate - .04 - 1e-6)) {
      throw new Error("The LongCat candidate does not cover the complete line on its original audio clock.");
    }
    await ffmpeg(["-i", output, "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-"]);
    input.authorize();
    const assetPath = (path: string) => relative(input.assets, path).split(sep).join("/");
    const captionCheck = await scanCaptions(output);

    input.authorize();
    return { output, outputSha256, speech, image, assetPath, captionCheck };
}

export class ModalLongCatLipSyncProvider implements LipSyncProvider {
  constructor(private readonly dataDir: string, private readonly gpu: ModalLongCatGpu = defaultModalLongCatGpu,
    private readonly performancePrompt?: string, private readonly version: LongCatVersion = "1.6") {}

  private inputs(character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef, opts?: Options) {
    return longCatInputs(this.dataDir, modalRenderDirectory(this.dataDir, opts?.requestId ?? "missing"), this.performancePrompt, character, audio, frame, opts);
  }

  async sync(character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef, opts?: Options): Promise<ProvisionalLipSyncResult> {
    const input = await this.inputs(character, audio, frame, opts);
    const { assets, directory } = input;
    const request: ModalRequest = { ...await saveLongCatInputs(input, character, audio, frame, opts, this.performancePrompt, this.version), gpu: this.gpu };
    await writeFile(join(directory, "request.json"), JSON.stringify(request, null, 2), { flag: "wx" });

    input.authorize();
    try {
      await modalCommand(["--directory", directory, "--gpu", this.gpu, "--version", this.version]);
    } catch {
      // A completed render can still be retained if the worker stops during cleanup or legacy metering.
      const receipt = await readJson<ModalReceipt>(join(directory, "modal.json")).catch(() => undefined);
      if (!receipt?.status || !renderStatuses.has(receipt.status) || !receipt.runtimeSeconds) {
        throw new Error(`Modal LongCat request needs reconciliation. Check ${relative(assets, join(directory, "modal.json"))} before retrying.`);
      }
    }
    return this.readRender(input, request);
  }

  async recover(character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef, opts: Options,
    reservedGpu?: ModalLongCatGpu): Promise<ProvisionalLipSyncResult> {
    const input = await this.inputs(character, audio, frame, opts);
    const directory = within(input.assets, await realpath(input.directory));
    const request = await readJson<ModalRequest>(join(directory, "request.json"));
    const { expected, start, end, rate, source, reference } = input;
    if (!isModalLongCatGpu(request.gpu) || (reservedGpu && request.gpu !== reservedGpu) ||
        request.prompt !== (request.version ? expected.prompt : modalLongCatPrompt(character, opts.avatarDirection, this.performancePrompt, true)) || JSON.stringify(request.character) !== JSON.stringify(expected.character) ||
        request.productionRevision?.runId !== expected.productionRevision?.runId ||
        request.productionRevision?.briefHash !== expected.productionRevision?.briefHash ||
        request.source.path !== expected.sourcePath || request.source.start !== start || request.source.end !== end ||
        request.source.sampleRate !== rate || request.reference.path !== expected.referencePath ||
        request.segments !== ((end - start) * 25 <= 93 * rate ? "1" : "auto")) {
      throw new Error("The saved Modal LongCat request differs from the current approved speaking inputs or revision.");
    }
    if (request.source.inputSha256 && request.reference.inputSha256) {
      const [sourceHash, referenceHash] = await Promise.all([digest(source), digest(reference)]);
      if (sourceHash !== request.source.inputSha256 || referenceHash !== request.reference.inputSha256) {
        throw new Error("The approved source or reference changed after Modal submission.");
      }
    } else {
      // Earlier workers retained only the actual submitted WAV and PNG hashes.
      const temporary = await mkdtemp(join(tmpdir(), "heartword-modal-recovery-"));
      try {
        const inputs = await prepareInputs(temporary, source, reference, start, end, rate);
        if (inputs.speechSha256 !== request.source.sha256 || inputs.imageSha256 !== request.reference.sha256) {
          throw new Error("The current inputs differ from the saved Modal LongCat submission.");
        }
      } finally {
        await rm(temporary, { recursive: true, force: true });
      }
    }
    return this.readRender(input, request);
  }

  private async readRender(input: Awaited<ReturnType<ModalLongCatLipSyncProvider["inputs"]>>,
    request: ModalRequest): Promise<ProvisionalLipSyncResult> {
    const directory = within(input.assets, await realpath(input.directory));
    const fromJob = async (name: string) => within(directory, await realpath(join(directory, name)));
    const receiptPath = await fromJob("modal.json");
    const receipt = await readJson<ModalReceipt>(receiptPath);
    if (!receipt.status || !renderStatuses.has(receipt.status) || !/^ap-[\w-]+$/.test(receipt.appId ?? "") ||
        !/^fc-[\w-]+$/.test(receipt.callId ?? "") || receipt.gpu !== request.gpu ||
        request.version !== receipt.version || (request.version !== undefined && !["1.5","1.6"].includes(request.version))) {
      throw new Error("Modal LongCat did not retain matching app and call evidence for a completed render.");
    }
    const { output, outputSha256, speech, image, assetPath, captionCheck } = await verifyLongCatMedia(input, request, receipt.outputSha256);
    const provenance = { provider: "modal", model: `LongCat-Video-Avatar-${request.version ?? "1.5"}`, prompt: request.prompt };
    const metering = { appId: receipt.appId!, callId: receipt.callId!, outputSha256 };
    const { meteredUsd: observedMeteredUsd, ...renderReceipt } = receipt;
    const metadata = {
      ...renderReceipt, ...metering, captionCheck, performanceLevel: request.performanceLevel, meteringStatus: "provisional",
      ...(observedMeteredUsd !== undefined ? { observedMeteredUsd } : {}),
      receiptPath: assetPath(receiptPath),
      requestPath: assetPath(join(directory, "request.json")),
      submittedAudioPath: assetPath(speech),
      submittedImagePath: assetPath(image),
    };
    const companion = `${output}.json`;
    try {
      await writeFile(companion, JSON.stringify({ ...provenance, ...metadata }, null, 2), { flag: "wx" });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      const saved = await readJson<typeof metadata & { prompt: string }>(companion);
      if (saved.appId !== metering.appId || saved.callId !== metering.callId || saved.prompt !== provenance.prompt ||
          (saved.outputSha256 && saved.outputSha256 !== outputSha256)) {
        throw new Error("Retained Modal LongCat candidate evidence differs from the saved render.");
      }
    }
    return { status: "hold_for_review", captionCheck, media: { path: assetPath(output) }, cost: null, provenance, metadata, metering };
  }
}

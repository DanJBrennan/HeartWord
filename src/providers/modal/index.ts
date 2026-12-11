import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { compileAvatarSettings } from "../kling/avatar-direction.js";
import type { AssetRef, AudioSegmentRef, CharacterRef, GenerationResult, LipSyncProvider } from "../types.js";

export const modalLongCatGpus = ["A100-80GB", "H100"] as const;
export type ModalLongCatGpu = typeof modalLongCatGpus[number];
export const defaultModalLongCatGpu: ModalLongCatGpu = "H100";
const runFile = promisify(execFile);
const bridge = fileURLToPath(new URL("../../../scripts/modal_longcat.py", import.meta.url));

type Stream = {
  codec_type: string; sample_rate?: string; channels?: number; duration_ts?: number; time_base: string;
  duration?: string; start_time?: string; r_frame_rate?: string;
};
type Options = NonNullable<Parameters<LipSyncProvider["sync"]>[3]>;
type ModalReceipt = {
  appId?: string; callId?: string; status?: string; meteredUsd?: number;
  hardware?: string; runtimeSeconds?: number;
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

export async function checkModalLongCat(gpu: ModalLongCatGpu): Promise<number> {
  try {
    const { stdout } = await modalCommand(["--check", "--gpu", gpu]);
    const usd: unknown = JSON.parse(stdout).reservationUsd;
    if (typeof usd === "number" && Number.isFinite(usd) && usd > 0) return usd;
  } catch {
    throw new Error("Modal LongCat needs the authenticated Python client, access to its billing report, and its model cache. Confirm sign-in and run scripts/modal_longcat.py --check or --prepare-cache from the HeartWord checkout.");
  }
  throw new Error("Modal LongCat did not provide a valid spending reservation.");
}

export function modalLongCatPrompt(character: CharacterRef, direction: Options["avatarDirection"], savedPrompt?: string): string {
  if (direction?.requiredControls.includes("mode")) {
    throw new Error("Modal LongCat cannot fulfil a required Kling Avatar mode.");
  }
  const directionPrompt = compileAvatarSettings(direction).settings.prompt;
  const prompt = savedPrompt ?? directionPrompt ?? character.lockedVisualFacts?.description ?? "A person speaks calmly while facing the camera.";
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

function within(root: string, path: string): string {
  const part = relative(root, path);
  if (!part || isAbsolute(part) || part === ".." || part.startsWith(".." + sep)) {
    throw new Error("Modal LongCat inputs and outputs must be inside HeartWord assets.");
  }
  return path;
}

async function digest(path: string) {
  return createHash("sha256").update(await readFile(path)).digest("hex");
}

export class ModalLongCatLipSyncProvider implements LipSyncProvider {
  constructor(private readonly dataDir: string, private readonly gpu: ModalLongCatGpu = defaultModalLongCatGpu,
    private readonly performancePrompt?: string) {}

  async sync(character: CharacterRef, audio: AudioSegmentRef, frame: AssetRef, opts?: Options): Promise<GenerationResult> {
    if (!opts?.authorizeSubmission || !character.characterVersionId || !opts.requestId || !/^[\w-]+$/.test(opts.requestId)) {
      throw new Error("Modal LongCat needs an authorized speaking request with current canon and a spending reservation.");
    }
    opts.authorizeSubmission();
    const prompt = modalLongCatPrompt(character, opts.avatarDirection, this.performancePrompt);
    if (![audio.startMs, audio.endMs].every(Number.isFinite) || audio.startMs < 0 || audio.endMs <= audio.startMs) {
      throw new Error("Modal LongCat needs an exact positive speaking window.");
    }
    const assets = await realpath(join(this.dataDir, "assets"));
    const source = within(assets, await realpath(resolve(assets, audio.path)));
    const reference = within(assets, await realpath(resolve(assets, frame.path)));
    const stream = (await probe(source)).find(item => item.codec_type === "audio");
    const rate = Number(stream?.sample_rate);
    if (!Number.isSafeInteger(rate) || rate <= 0 || ![1, 2].includes(Number(stream?.channels))) {
      throw new Error("Modal LongCat needs a measured mono or stereo speaking source.");
    }
    const start = Math.round(audio.startMs * rate / 1000);
    const end = Math.round(audio.endMs * rate / 1000);
    const samples = end - start;
    if (samples < 1) throw new Error("The speaking window contains no audio samples.");

    const parent = join(assets, "generated", "lip-sync");
    await mkdir(parent, { recursive: true });
    const directory = join(within(assets, await realpath(parent)), `modal-${opts.requestId}`);
    await mkdir(directory);
    const speech = join(directory, "speech.wav");
    const image = join(directory, "reference.png");
    await ffmpeg(["-i", source, "-map", "0:a:0", "-af", `atrim=start_sample=${start}:end_sample=${end},asetpts=PTS-STARTPTS`, "-c:a", "pcm_s16le", speech]);
    const exact = (await probe(speech)).find(item => item.codec_type === "audio");
    if (exact?.time_base !== `1/${rate}` || exact.duration_ts !== samples) {
      throw new Error("Modal LongCat prepared audio does not cover the exact approved window.");
    }
    await ffmpeg(["-i", reference, "-map", "0:v:0", "-frames:v", "1", "-update", "1", image]);
    const request = {
      prompt, gpu: this.gpu, segments: samples * 25 <= 93 * rate ? "1" : "auto",
      character, productionRevision: opts.productionRevision,
      source: { path: audio.path, start, end, sampleRate: rate, sha256: await digest(speech) },
      reference: { path: frame.path, sha256: await digest(image) },
    };
    await writeFile(join(directory, "request.json"), JSON.stringify(request, null, 2), { flag: "wx" });

    opts.authorizeSubmission();
    try {
      await modalCommand(["--directory", directory, "--gpu", this.gpu]);
    } catch {
      throw new Error(`Modal LongCat did not finish with confirmed usage. Check ${relative(assets, join(directory, "modal.json"))} before retrying.`);
    }
    const receipt = JSON.parse(await readFile(join(directory, "modal.json"), "utf8")) as ModalReceipt;
    const usd = receipt.meteredUsd;
    if (receipt.status !== "completed" || !receipt.appId || !receipt.callId || typeof usd !== "number" || !Number.isFinite(usd) || usd <= 0) {
      throw new Error("Modal LongCat returned without a complete app, call, and metering receipt.");
    }
    const output = join(directory, "candidate.mp4");
    const streams = await probe(output);
    const sound = streams.find(item => item.codec_type === "audio");
    const picture = streams.find(item => item.codec_type === "video");
    const audioSeconds = samples / rate;
    if (sound?.time_base !== `1/${rate}` || sound.duration_ts !== samples || Number(sound.start_time) !== 0 ||
        picture?.r_frame_rate !== "25/1" || Number(picture.start_time) !== 0 ||
        !(Number(picture?.duration) >= audioSeconds - .04 - 1e-6)) {
      throw new Error("The Modal LongCat candidate does not cover the complete line on its original audio clock.");
    }
    await ffmpeg(["-i", output, "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-"]);
    const assetPath = (path: string) => relative(assets, path).split(sep).join("/");
    const provenance = { provider: "modal", model: "LongCat-Video-Avatar-1.5", prompt };
    const metadata = {
      ...receipt, gpu: this.gpu,
      receiptPath: assetPath(join(directory, "modal.json")),
      requestPath: assetPath(join(directory, "request.json")),
      submittedAudioPath: assetPath(speech),
      submittedImagePath: assetPath(image),
    };
    // The chapter package already discovers a take's standard .mp4.json companion.
    await writeFile(`${output}.json`, JSON.stringify({ ...provenance, ...metadata }, null, 2), { flag: "wx" });
    return { status: "hold_for_review", media: { path: assetPath(output) }, cost: { usd }, provenance, metadata };
  }
}

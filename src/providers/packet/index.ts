import { randomInt, randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { getDataDir } from "../../db/client.js";
import { LTX_AMBIENT_DIRECTION, LTX_MAX_PROMPT_CHARACTERS } from "../ltx/index.js";
import { prepareLtxVideoOutput } from "../ltx/output.js";
import { digest, longCatInputs, saveLongCatInputs, verifyLongCatMedia, within } from "../modal/index.js";
import type {
  AssetRef,
  AudioSegmentRef,
  CharacterRef,
  GenerationResult,
  LipSyncProvider,
  ShotRequest,
  VideoGenerationOptions,
  VideoProvider,
} from "../types.js";
import { runPacket, validateReceipt, type Job, type Runner } from "./worker.js";

const save = (path: string, data: unknown) => writeFile(path, JSON.stringify(data, null, 2), { flag: "wx" });
const idPattern = /^[a-zA-Z0-9_-]{1,80}$/;

export class PacketVideoProvider implements VideoProvider {
  constructor(
    private runner: Runner = runPacket,
    private dataDir?: string,
  ) {}
  async generateFinal(request: ShotRequest, opts: VideoGenerationOptions = {}): Promise<GenerationResult> {
    if (
      !opts.startFrame ||
      opts.endFrame ||
      opts.outputPath ||
      (opts.resolution ?? "720p") !== "720p" ||
      (opts.durationSeconds ?? 8) !== 8 ||
      (opts.fps ?? 24) !== 24
    )
      throw new Error("Packet LTX supports one start image, 720p, 8 seconds at 24 fps and managed output only.");
    const seed = opts.seed ?? randomInt(0, 2147483648);
    const prompt = request.prompt + "\n\n" + LTX_AMBIENT_DIRECTION;
    if (
      !Number.isSafeInteger(seed) ||
      seed < 0 ||
      seed > 2147483647 ||
      !request.prompt.trim() ||
      prompt.length > LTX_MAX_PROMPT_CHARACTERS
    )
      throw new Error("Invalid Packet LTX seed or prompt.");
    const { authorizeSubmission, reservePacket, productionRevision } = request;
    if (!authorizeSubmission || !reservePacket || !productionRevision)
      throw new Error("Packet needs an authorized, budgeted video request.");
    authorizeSubmission();
    const assets = await realpath(join(this.dataDir ?? getDataDir(), "assets"));
    const src = within(assets, await realpath(resolve(assets, opts.startFrame.path)));
    if (!/\.(png|jpe?g|webp)$/i.test(src) || !(await stat(src)).size)
      throw new Error("Invalid Packet start frame.");
    const id = randomUUID();
    const parent = join(assets, "generated", "video");
    await mkdir(parent, { recursive: true });
    const directory = join(within(assets, await realpath(parent)), "packet-" + id);
    await mkdir(directory);
    const ref = join(directory, "reference.png");
    await copyFile(src, ref);
    const metadata = {
      id,
      shotId: request.shotId,
      productionRevision,
      seed,
      prompt,
      sourceKeyframe: opts.startFrame.path,
      sourceKeyframeSha256: await digest(ref),
      audioMode: opts.audioMode ?? "ambient",
    };
    await save(join(directory, "request.json"), metadata);
    const job: Job = {
      id,
      directory,
      engine: "ltx",
      authorize: () => {
        authorizeSubmission();
        reservePacket(id);
      },
      progress: (phase) => opts.onProgress?.({ phase, percentage: null, currentStep: null, totalSteps: null }),
    };
    const receipt = validateReceipt(job, await this.runner(job));
    if (receipt.requestSha256 !== (await digest(join(directory, "request.json"))))
      throw new Error("Packet request changed.");
    authorizeSubmission();
    const raw = within(directory, await realpath(join(directory, "candidate.mp4")));
    if ((await digest(raw)) !== receipt.outputSha256 || (await digest(src)) !== metadata.sourceKeyframeSha256)
      throw new Error("Packet media or approved input changed.");
    const output = join(directory, "video.mp4"),
      wav = join(directory, "ambience.wav");
    const measured = await prepareLtxVideoOutput(raw, output, {
      audioMode: metadata.audioMode,
      ambientOutput: wav,
    });
    if (
      measured.frames !== 193 ||
      measured.width !== 1280 ||
      measured.height !== 704 ||
      measured.frameRate !== "24/1" ||
      (metadata.audioMode === "ambient" && !measured.audio)
    )
      throw new Error("Unexpected Packet LTX streams.");
    const asset = (file: string) => ({ path: relative(assets, file).split(sep).join("/") });
    const result: GenerationResult = {
      status: "accepted",
      media: asset(output),
      cost: { usd: receipt.costCents / 100 },
      provenance: { provider: "packet", model: "ltx-2.5-distilled", prompt },
      metadata: { ...metadata, ...measured, receipt },
      ...(measured.audio ? { ambientAudio: asset(wav) } : {}),
    };
    await save(output + ".json", result.metadata);
    authorizeSubmission();
    return result;
  }
}

type Options = NonNullable<Parameters<LipSyncProvider["sync"]>[3]>;
export class PacketLongCatProvider implements LipSyncProvider {
  constructor(
    private dataDir: string,
    private direction?: string,
    private runner: Runner = runPacket,
  ) {}
  async sync(
    character: CharacterRef,
    audio: AudioSegmentRef,
    frame: AssetRef,
    opts?: Options,
    recover = false,
    reserve?: () => void,
  ) {
    const id = opts?.requestId;
    if (!id || !idPattern.test(id) || !opts.productionRevision)
      throw new Error("Invalid Packet speech reservation.");
    const directory = resolve(this.dataDir, "assets", "generated", "lip-sync", "packet-" + id);
    const input = await longCatInputs(this.dataDir, directory, this.direction, character, audio, frame, opts);
    const job: Job = {
      id,
      directory,
      engine: "longcat",
      authorize: () => {
        input.authorize();
        if (!reserve) throw new Error("Missing Packet spend reservation.");
        reserve();
      },
    };
    const path = join(directory, "request.json");
    let request: Awaited<ReturnType<typeof saveLongCatInputs>>;
    let receipt;
    if (recover) {
      within(input.assets, await realpath(directory));
      request = JSON.parse(await readFile(path, "utf8"));
      if (
        request.version !== "1.6" ||
        request.prompt !== input.expected.prompt ||
        JSON.stringify(request.character) !== JSON.stringify(character) ||
        request.productionRevision?.runId !== opts.productionRevision.runId ||
        request.productionRevision?.briefHash !== opts.productionRevision.briefHash ||
        request.source.path !== audio.path ||
        request.reference.path !== frame.path ||
        request.source.start !== input.start ||
        request.source.end !== input.end ||
        request.source.sampleRate !== input.rate ||
        request.source.inputSha256 !== (await digest(input.source)) ||
        request.reference.inputSha256 !== (await digest(input.reference))
      )
        throw new Error("Saved Packet request differs from the approved speaking inputs.");
      receipt = validateReceipt(job, JSON.parse(await readFile(join(directory, "packet.json"), "utf8")));
    } else {
      request = await saveLongCatInputs(input, character, audio, frame, opts, this.direction, "1.6");
      await save(path, request);
      receipt = validateReceipt(job, await this.runner(job));
    }
    if (
      receipt.requestSha256 !== (await digest(path)) ||
      request.source.inputSha256 !== (await digest(input.source)) ||
      request.reference.inputSha256 !== (await digest(input.reference))
    )
      throw new Error("Packet request or source changed.");
    const media = await verifyLongCatMedia(input, request, receipt.outputSha256);
    return {
      status: "hold_for_review" as const,
      media: { path: media.assetPath(media.output) },
      cost: { usd: receipt.costCents / 100 },
      provenance: { provider: "packet", model: "LongCat-Video-Avatar-1.6", prompt: request.prompt },
      captionCheck: media.captionCheck,
      metadata: {
        receipt,
        captionCheck: media.captionCheck,
        requestPath: media.assetPath(path),
        submittedAudioPath: media.assetPath(media.speech),
        submittedImagePath: media.assetPath(media.image),
      },
    };
  }
}

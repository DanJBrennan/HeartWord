import { execFile } from "node:child_process";
import { readFile, realpath, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { digest, longCatInputs, saveLongCatInputs, verifyLongCatMedia, within } from "../modal/index.js";
import type { GenerationResult, LipSyncProvider } from "../types.js";
import type { CaptionCheck } from "../modal/captions.js";

const run = promisify(execFile);
const bridge = fileURLToPath(new URL("../../../scripts/colab/bridge.py", import.meta.url));
type Request = Awaited<ReturnType<typeof saveLongCatInputs>> & { limitCU: number };
export type ColabUsage = {
  limitCU: number; estimatedCU: number; startingCU: number; endingCU: number;
  gpu: "G4" | "A100"; hardware: string; recoveries: number; outputSha256: string;
};
type Receipt = ColabUsage & {
  requestSha256: string; status: string; version: string; shutdownVerified: boolean;
};
export type ColabResult = GenerationResult & { captionCheck: CaptionCheck; colab: ColabUsage };

export function validColabLimit(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

// Same guard as bridge.dispatch. Never reserve a shot or start voicing
// when even the bridge's minimum startup and cleanup window cannot fit.
export const minimumColabCU = 2.34;

async function command(limit: number, args: string[], authorize?: (index?: number) => void | Promise<void>) {
  if (!validColabLimit(limit)) throw new Error("Specify a positive Colab compute-unit limit for this run.");
  // No Modal, LTX, model-provider or server credentials in the worker.
  const env: NodeJS.ProcessEnv = { PYTHONUTF8: "1", HEARTWORD_RUN_CU: String(limit) };
  for (const key of ["PATH", "HOME", "USERPROFILE", "LOCALAPPDATA", "APPDATA", "SYSTEMROOT", "TEMP", "TMP",
    "HEARTWORD_COLAB_ACCOUNT", "HEARTWORD_COLAB_PROJECT", "HEARTWORD_COLAB_CREDENTIALS"]) {
    if (process.env[key]) env[key] = process.env[key];
  }
  // The bridge owns the timeout so cleanup survives a disconnected HTTP client.
  const pending = run(process.env.HEARTWORD_COLAB_PYTHON || "python", ["-B", bridge, ...args],
    { env, windowsHide: true, maxBuffer: 1024 * 1024 });
  if (authorize && pending?.child) {
    // A retry can be minutes after first submission. Recheck before each POST.
    const { stdin, stdout } = pending.child;
    stdin?.on("error", () => { /* A closed bridge cannot consume another approval. */ });
    let buffer = "";
    stdout?.on("data", async chunk => {
      buffer += chunk;
      if (!buffer.includes("\n")) return;
      const request = buffer.trim();
      buffer = "";
      try {
        const match = /^authorize(?: (\d+))?$/.exec(request);
        if (!match) throw new Error("Unknown bridge request.");
        await authorize(match[1] === undefined ? undefined : Number(match[1]));
        stdin?.write("approved\n");
      } catch { stdin?.end("hold\n"); }
    });
  }
  return pending;
}

export async function checkColab(limit: number) {
  if (!validColabLimit(limit) || limit < minimumColabCU) throw new Error("Set a Colab run limit of at least 2.34 CU for startup and cleanup.");
  try {
    const { stdout } = await command(limit, ["--check"]);
    const info = JSON.parse(stdout);
    if (info.ready !== true || !Number.isFinite(info.balanceCU) || info.balanceCU < limit) throw new Error();
  } catch {
    throw new Error("Colab preflight failed. Check the prepared worker, Google sign-in, project, eligible GPUs, idle sessions and CU balance.");
  }
}

export function colabDebit(u: ColabUsage) {
  return Math.max(u.estimatedCU, u.startingCU - u.endingCU);
}

export class ColabHeld extends Error {
  constructor(readonly receiptPath: string) { super("Colab stopped without a candidate. Shutdown verified. Check " + receiptPath); }
}

export type ColabJob = Awaited<ReturnType<ColabLongCatLipSyncProvider["prepare"]>>;

/** One bridge process owns the allocation and the cumulative CU limit. */
export async function runColabBatch(jobs: ColabJob[]) {
  const first = jobs[0];
  if (!first || jobs.some(j => j.dataDir !== first.dataDir || j.limit !== first.limit)
    || new Set(jobs.map(j => j.id)).size !== jobs.length) throw new Error("Invalid Colab batch.");
  const manifest = join(first.dir, "batch.json");
  await writeFile(manifest, JSON.stringify(jobs.map(j => j.id)), { flag: "wx" });
  let last = -1;
  await command(first.limit, ["--directory", first.dataDir, "--batch", manifest], async index => {
    if (index === undefined || !jobs[index] || index < last || index > last + 1) throw new Error("Unexpected Colab reservation.");
    if (index > last && last >= 0) await jobs[last]!.check();
    await jobs[index].authorize();
    last = index;
  });
}

export class ColabLongCatLipSyncProvider implements LipSyncProvider {
  constructor(private readonly dataDir: string, private readonly limit: number, private readonly prompt?: string) {}

  async sync(...args: Parameters<LipSyncProvider["sync"]>) {
    const job = await this.prepare(...args);
    await job.authorize();
    try {
      await command(this.limit, ["--directory", job.dir, "--work", join(this.dataDir, "colab-jobs", job.id)], job.authorize);
    } catch {
      // Only a matching terminal local receipt can resolve an uncertain dispatch.
    }
    return this.recover(...args);
  }

  async prepare(...args: Parameters<LipSyncProvider["sync"]>) {
    const [character, audio, frame, opts] = args;
    const id = opts?.requestId;
    if (!id || !/^[\w-]+$/.test(id) || !validColabLimit(this.limit)) throw new Error("Missing Colab reservation or CU limit.");
    const dir = join(this.dataDir, "assets", "generated", "lip-sync", "colab-" + id);
    const input = await longCatInputs(this.dataDir, dir, this.prompt, ...args);
    const prepared = await saveLongCatInputs(input, character, audio, frame, opts, this.prompt, "1.6");
    const path = join(dir,"request.json");
    await writeFile(path, JSON.stringify({ ...prepared, limitCU: this.limit }), { flag: "wx" });
    const hash = await digest(path);
    return { id, dir, dataDir: this.dataDir, limit: this.limit,
      authorize: async () => {
        if (hash !== await digest(path) || prepared.source.inputSha256 !== await digest(input.source)
          || prepared.reference.inputSha256 !== await digest(input.reference)) throw new Error("Colab inputs changed.");
        input.authorize();
      },
      check: async () => {
        const { captionCheck } = await verifyLongCatMedia(input, prepared);
        if (captionCheck.status === "suspect") throw new Error("Caption review required.");
      }
    };
  }

  async recover(...args: Parameters<LipSyncProvider["sync"]>): Promise<ColabResult> {
    const [character, audio, frame, opts] = args;
    const id = opts?.requestId;
    if (!id || !/^[\w-]+$/.test(id) || !validColabLimit(this.limit)) throw new Error("Missing Colab reservation or CU limit.");
    const dir = join(this.dataDir, "assets", "generated", "lip-sync", "colab-" + id);
    const requestPath = join(dir, "request.json");
    const receiptPath = join(dir, "colab.json");
    const root = within(await realpath(join(this.dataDir, "assets")), await realpath(dir));
    const read = async (path: string) => JSON.parse(await readFile(within(root, await realpath(path)), "utf8"));
    const receipt: Receipt = await read(receiptPath).catch(() => {
      throw new Error("Check Colab runtime inventory and colab-jobs/" + id + "/usage.json before retrying. No automatic resubmission.");
    });
    const input = await longCatInputs(this.dataDir, dir, this.prompt, ...args);
    const req: Request = await read(requestPath);
    if (receipt.shutdownVerified !== true || receipt.requestSha256 !== await digest(requestPath) ||
        receipt.limitCU !== this.limit || req.limitCU !== this.limit || receipt.version !== "1.6" || req.version !== "1.6") {
      throw new Error("Colab receipt does not match the original reservation or shutdown is unconfirmed.");
    }
    if (receipt.status === "held") throw new ColabHeld("generated/lip-sync/colab-" + id + "/colab.json");
    if (receipt.status !== "completed" || !["A100","G4"].includes(receipt.gpu) ||
        !/^[a-f0-9]{64}$/.test(receipt.outputSha256) || !validColabLimit(receipt.estimatedCU) ||
        ![receipt.startingCU,receipt.endingCU].every(Number.isFinite)) throw new Error("Incomplete Colab render receipt.");
    const { expected } = input;
    if (req.prompt !== expected.prompt || JSON.stringify(req.character) !== JSON.stringify(character) ||
        JSON.stringify(req.productionRevision) !== JSON.stringify(expected.productionRevision) ||
        req.source.path !== audio.path || req.reference.path !== frame.path || req.source.sampleRate !== input.rate ||
        req.source.start !== input.start || req.source.end !== input.end ||
        req.source.inputSha256 !== await digest(input.source) || req.reference.inputSha256 !== await digest(input.reference)) {
      throw new Error("Colab inputs or production revision changed. The retained output cannot replace this take.");
    }
    const { output, captionCheck, assetPath } = await verifyLongCatMedia(input, req, receipt.outputSha256);
    const provenance = { provider: "colab", model: "LongCat-Video-Avatar-1.6", prompt: req.prompt };
    const metadata = { ...receipt, captionCheck, performanceLevel: req.performanceLevel,
      receiptPath: assetPath(receiptPath), requestPath: assetPath(requestPath),
      submittedAudioPath: assetPath(join(dir,"speech.wav")), submittedImagePath: assetPath(join(dir,"reference.png")) };
    const evidence = JSON.stringify({ ...provenance, ...metadata }, null, 2);
    try { await writeFile(output + ".json", evidence, { flag: "wx" }); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST" || await readFile(output + ".json","utf8") !== evidence) throw error;
    }
    return { status: "hold_for_review", media: { path: assetPath(output) }, provenance,
      cost: { usd: 0 }, metadata, captionCheck, colab: receipt };
  }
}

import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export type Engine = "ltx" | "longcat";
export const bounds = { ltx: 0.75, longcat: 1.5 } as const;
export type Receipt = {
  id: string;
  engine: Engine;
  instance: string;
  removed: boolean;
  requestSha256: string;
  outputSha256: string;
  costCents: number;
  region: number;
  gpu: string;
  hourlyCents: number;
};
export interface Job {
  directory: string;
  id: string;
  engine: Engine;
  authorize: () => void;
  progress?: (phase: string) => void;
}
export type Runner = (job: Job) => Promise<Receipt>;

export function validateReceipt(job: Job, r: Receipt) {
  if (
    r.id !== job.id ||
    r.engine !== job.engine ||
    !r.instance ||
    r.removed !== true ||
    !/^[a-f0-9]{64}$/.test(r.outputSha256) ||
    !Number.isSafeInteger(r.costCents) ||
    r.costCents < 1 ||
    r.costCents > bounds[job.engine] * 100
  ) {
    throw new Error("Incomplete Packet receipt. Reconcile the original instance before retrying.");
  }
  return r;
}

// The Python process holds the Packet credentials. Only a small, allow-listed
// progress protocol crosses stdout. Recheck the live revision at the paid edge.
async function invoke(engine: Engine, job?: Job) {
  if (process.env.HEARTWORD_PACKET_ENABLED !== "1")
    throw new Error(
      "Packet is disabled. Configure HEARTWORD_PACKET_ENABLED=1 before choosing paid GPU rendering.",
    );
  const script = fileURLToPath(new URL("../../../scripts/packet/worker.py", import.meta.url));
  const args = job ? ["run", engine, job.id, job.directory, String(bounds[engine] * 100)] : ["check", engine];
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) =>
      /^(PATH|SYSTEMROOT|USERPROFILE|LOCALAPPDATA|TEMP|TMP|HOME|PATHEXT|LANG|APPDATA|LTX_SSH_(HOST|USER)|HEARTWORD_PACKET_[A-Z_]+)$/i.test(
        k,
      ),
    ),
  );
  const child = spawn(process.env.HEARTWORD_PACKET_PYTHON || "python", ["-u", script, ...args], {
    windowsHide: true,
    env,
    stdio: ["pipe", "pipe", "ignore"],
  });
  let failure: Error | undefined;
  child.stdin.on("error", () => {
    failure ??= new Error("Packet authorization pipe closed.");
  });
  const done = new Promise<number | null>((resolve, reject) => {
    child.once("error", () => reject(new Error("Packet worker unavailable. Check HEARTWORD_PACKET_PYTHON.")));
    child.once("close", resolve);
  });
  createInterface({ input: child.stdout }).on("line", (line) => {
    if (line.startsWith("ERROR ") && /^[\w .-]+$/.test(line)) failure ??= new Error(line.slice(6, 246));
    if (!job) return;
    if (failure) {
      child.stdin.end();
      return;
    }
    try {
      if (line === "AUTHORIZE") {
        job.authorize();
        job.progress?.("submitted");
        child.stdin.end("GO\n");
      } else if (/^PHASE [a-z_]+$/.test(line)) job.progress?.(line.slice(6));
    } catch (error) {
      failure = error as Error;
      child.stdin.end();
    }
  });
  const code = await done;
  if (failure) throw failure;
  if (code !== 0)
    throw new Error("Packet worker stopped. Check configuration and retained receipt before retrying.");
}
export const checkPacket = (engine: Engine) => invoke(engine);
export const runPacket: Runner = async (job) => {
  await invoke(job.engine, job);
  return validateReceipt(job, JSON.parse(await readFile(join(job.directory, "packet.json"), "utf8")));
};

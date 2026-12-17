/** Offline evidence for the Dec 15–16 Nepali Mark 7 comparison. No DB or provider imports. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const hash = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));
function verify(path: string, expected: string) {
  const actual = hash(readFileSync(path));
  assert.equal(actual, expected, "Changed evidence: " + path);
  return actual;
}

function video(path: string, expected?: string) {
  const sha256 = expected === undefined ? hash(readFileSync(path)) : verify(path, expected);
  const args = ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height,r_frame_rate,nb_frames", "-of", "json", path];
  const [v] = JSON.parse(execFileSync("ffprobe", args, {encoding:"utf8", windowsHide:true})).streams;
  const frames = Number(v.nb_frames);
  assert(Number.isSafeInteger(frames) && frames > 0 && v.width > 0 && v.height > 0, path);
  return {width:v.width as number, height:v.height as number, fps:v.r_frame_rate as string, frames, sha256};
}

// Modal yielded cumulative wall clock and a running high-water mark, not per-shot peaks.
export function intervals(receipts: {app:string; elapsed:number; peakGB:number}[]) {
  let previous = 0;
  return receipts.map((r, i) => {
    assert(r.app && r.app === receipts[0]?.app, "Mixed Modal runs");
    assert(Number.isFinite(r.elapsed) && r.elapsed > previous, "Invalid cumulative time");
    assert(Number.isFinite(r.peakGB) && r.peakGB > 0, "Invalid allocation");
    const elapsedMs = Math.round((r.elapsed - previous) * 1000);
    previous = r.elapsed;
    return {elapsedMs, timing:i === 0 ? "startup_and_first_shot" : "warm_shot"};
  });
}

export function collect(root: string) {
  const prod = join(root, "revisions/nepali-mark7-production");
  const comp = join(root, "revisions/longcat16-comparison");
  const gpu = join(root, "revisions/colab-g4-20261216");
  const mac = readdirSync(prod).filter(f => /^\d+\.\d+[a-z0-9]*\.ltx\.json$/.test(f)).sort().map(file => {
    const shot = file.split(".ltx.")[0]!;
    const {id, result, sha256} = json(join(prod, file));
    const m = result.metadata;
    const path = join(root, "assets/generated/nepali/mark-7", shot+".mp4");
    assert(id === shot && m.shotId === "nepali-mark7-"+shot && result.status === "accepted" &&
      m.provider === "ltx_local" && m.model === "ltx-2.5-fast" && m.status === "complete", file);
    assert(m.generationId && m.generationId === json(path+".json").generationId, "Replaced take: "+shot);
    assert(sha256 === m.sourceKeyframeSha256 && m.seed === m.request.seed && result.cost.usd === 0, file);
    const output = video(path);
    assert.deepEqual([output.width, output.height, output.frames, output.fps],
      [m.output.width, m.output.height, m.output.frames, m.output.frameRate], file);
    assert(Number.isSafeInteger(m.elapsedMs) && m.elapsedMs > 0, file);
    return {shot, image:verify(join(prod, shot+".png"), sha256), prompt:hash(m.prompt),
      seed:m.seed, requestedMs:m.durationSeconds*1000, preset:m.resolution,
      elapsedMs:m.elapsedMs, output};
  });
  assert.equal(mac.length,48,"Incomplete or changed Mac cohort");

  const inputs = (shot:string) => {
    const dir = join(prod,"modal",shot);
    const req = json(join(dir,"request.json"));
    assert(req.shot === shot && req.endMs > req.chapterStartMs, shot);
    return {shot, image:verify(join(dir,"reference.png"),req.reference),
      speech:verify(join(dir,"speech.wav"),req.speech), prompt:hash(req.prompt),
      requestedMs:req.endMs-req.chapterStartMs};
  };
  const legacy = readdirSync(join(prod,"modal")).filter(s=>/^\d+\.\d+[a-z]?$/.test(s)).sort().map(shot=>{
    const dir = join(prod,"modal",shot);
    const receipt = json(join(dir,"modal.json"));
    const meter = json(join(dir,"reconciled.json"));
    assert(receipt.appId && meter.appId === receipt.appId && meter.status === "awaiting_metering", shot);
    assert(receipt.runtimeSeconds > 0 && Number(meter.observedGross) > 0 && receipt.hardware.includes("H100"),shot);
    return {...inputs(shot), elapsedMs:Math.round(receipt.runtimeSeconds*1000),
      observedGrossUsd:meter.observedGross, output:video(join(dir,"candidate.mp4"),receipt.outputSha256)};
  });
  assert.equal(legacy.length,16,"Incomplete or changed Modal cohort");

  function batch(dir:string, labels:string[], appKey:string) {
    const levels = dir === comp ? null : json(join(dir,"inputs.json"));
    const receipts = labels.map(label => json(join(dir,label+".json")));
    const times = intervals(receipts);
    const bill = JSON.parse(readFileSync(join(dir,"spend.jsonl"),"utf8").trim().split(/\r?\n/).at(-1)!);
    assert.equal(bill.apps[appKey],receipts[0].app);
    assert(Number(bill.cost[appKey]) > 0);
    const shots = labels.map((label,i)=>{
      const r = receipts[i];
      const data = inputs(levels ? "1.13" : label);
      if(levels) {
        assert(levels.source === data.shot && levels.image === data.image && levels.speech === data.speech);
        data.prompt = hash(levels.prompts[label]);
      }
      assert(r.model === revision && r.seed === 71 && r.steps === 8 && r.mixSteps === 4 && r.mixAlpha === 1);
      const output = video(join(dir,label+".mp4"),r.sha);
      assert(output.fps === "25/1" && output.height === (levels ? 480 : 704),label);
      return {...data, label, ...times[i]!, output};
    });
    return {preset:levels ? "480p":"720p", appGrossUsd:bill.cost[appKey],
      batchPeakAllocatedGB:Math.max(...receipts.map(r=>r.peakGB)), shots};
  }
  const revision = "acfc628244201fc53fb6fe8a8903c5bac9bdf68f";
  // Execution order from gpu2.log and levels/gpu.log. Keep the charge once per app.
  const comparison = batch(comp, ["3.07b","1.13","1.10"], "gpu2");
  const directions = batch(join(comp,"levels"), ["L1","L5","L3","L2","L4"], "app");

  // Manually recorded notebook measurements. Pin the exact source and output
  // before associating these figures with a local file.
  const source = inputs("1.13");
  assert.deepEqual(source, {
    shot:"1.13", requestedMs:6892,
    image:"a1cbf4ee6b0e7a8c3a8e6a8ce58b38a79a880c7e7241fd0c6eb0bb1af6aba655",
    speech:"8bf8a55473ac90ffbaea41abd1bbb4d3d8b572347d8851b5b7a0aece17ddf0f5",
    prompt:"04734f473863ddf134c5f822ec2b1daf2426720f43b9fa522f3174c21b1359e6"
  });
  const output = video(join(gpu,"Colab-A100.mp4"),"c8c95c6e44adeed345d71b1ce065a3acdff56c5e7047b750015d3d1f0ad1c86d");
  const {sha256:_, ...geometry} = output;
  const {sha256:__, ...baseline} = comparison.shots[1]!.output;
  assert.deepEqual(geometry,baseline);
  return {
    version:1, chapter:"Nepali Mark 7", captured:"2026-12-16", productionApproval:null,
    mac:{model:"ltx-2.5-fast",hardware:"Mac mini MPS",timing:"provider_elapsed",
      providerUsd:0,shots:mac},
    modal15:{model:"LongCat Avatar 1.5",hardware:"H100 80GB",timing:"worker_runtime",
      metering:"awaiting_metering",shots:legacy},
    longcat16:{revision,seed:71,steps:8,mixSteps:4,mixAlpha:1,precision:"INT8 distilled",
      modal:{hardware:"H100 80GB",torch:"2.6.0",flashAttention:"2.7.4.post1",comparison,directions},
      colab:{requested:"G4",hardware:"A100-SXM4-80GB",torch:"2.8.0+cu128",flashAttention:"2.8.3",
        rateCUPerHour:13.1,experimentCU:5.96,elapsedToCompletionMs:1523000,
        modelAndShotMs:1045388,peakAllocatedGB:54.440770048,peakReservedGB:69.061312512,
        priorFailure:"missing flash_attn before first step",
        shot:{...source,preset:"720p",timing:"warm_shot",elapsedMs:818478,output}},
      review:{shot:"1.13",preset:"720p",scope:"sampled",captionScan:"both clear",
        mouthGapCorrelation:0.933,notes:"Colab articulated the opening better. Both reopened early. Colab hands visible at 4 s."}
    }
  };
}

export function timing(values:number[]) {
  assert(values.length && values.every(x=>Number.isFinite(x) && x>0));
  const sorted = [...values].sort((a,b)=>a-b);
  const middle = Math.floor(sorted.length/2);
  return {n:sorted.length, medianMs:(sorted[middle]! + sorted[Math.floor((sorted.length-1)/2)]!)/2,
    minMs:sorted[0]!,maxMs:sorted.at(-1)!};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const snapshot = new URL("../../docs/production/nepali-mark7-benchmarks.json",import.meta.url);
  const mode = process.argv[2] ?? "report";
  assert(["report","verify","export"].includes(mode),"Use report, verify or export");
  const data:ReturnType<typeof collect> = mode === "report" ? json(fileURLToPath(snapshot)) :
    collect(process.env.HEARTWORD_DATA_DIR || join(homedir(),"HeartWordData"));
  if(mode === "export") {
    console.log(JSON.stringify(data,null,2));
  } else {
    if(mode === "verify") assert.deepEqual(data,json(fileURLToPath(snapshot)),"Evidence differs from saved baseline");
    const {mac,modal15,longcat16:{modal,colab}} = data;
    const rows = [5000,6000,8000,10000].map(ms=>({
      cohort:"Mac LTX "+ms/1000+"s provider elapsed",
      ...timing(mac.shots.filter(s=>s.requestedMs===ms).map(s=>s.elapsedMs))
    }));
    rows.push({cohort:"Modal 1.5 worker (mixed durations)", ...timing(modal15.shots.map(s=>s.elapsedMs))});
    for(const b of [modal.comparison,modal.directions]){
      rows.push({cohort:"Modal 1.6 "+b.preset+" warm (mixed cases)",
        ...timing(b.shots.filter(s=>s.timing==="warm_shot").map(s=>s.elapsedMs))});
    }
    console.table(rows);
    const matched = modal.comparison.shots.find(s=>s.shot===colab.shot.shot)!;
    console.log("1.13 loaded shot (ms)", {modal:matched.elapsedMs,colab:colab.shot.elapsedMs,
      estimatedShotCU: +(colab.shot.elapsedMs*colab.rateCUPerHour/3600000).toFixed(3),
      observedExperimentCU:colab.experimentCU});
    console.log("Historical evidence only. No production or billing changes.");
  }
}

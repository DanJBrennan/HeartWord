import { describe, expect, it } from "vitest";
import { intervals, timing } from "../../scripts/experiments/mark7-benchmarks.js";
import snapshot from "../../docs/production/nepali-mark7-benchmarks.json";

describe("Nepali Mark 7 compute evidence", () => {
  it("separates startup and derives loaded times from ordered cumulative receipts", () => {
    const receipt = {app:"batch", peakGB:54.46};
    expect(intervals([{...receipt, elapsed:810.84}, {...receipt, elapsed:1243.02}])).toEqual([
      {timing:"startup_and_first_shot", elapsedMs:810840},
      {timing:"warm_shot", elapsedMs:432180}
    ]);
    const first = {...receipt, elapsed:5};
    expect(()=>intervals([first,first])).toThrow(/cumulative/);
    expect(()=>intervals([first,{...first, app:"other", elapsed:7}])).toThrow(/Mixed/);
    expect(()=>intervals([{...first, elapsed:NaN}])).toThrow();
  });

  it("keeps a single matched pair at native cadence, distinct from the direction study", () => {
    const {modal,colab} = snapshot.longcat16;
    const matches = modal.comparison.shots.filter(s => s.shot === colab.shot.shot);
    expect(matches).toHaveLength(1);
    const {image,speech,prompt,requestedMs} = colab.shot;
    for (const shot of [matches[0], colab.shot]) {
      expect(shot).toMatchObject({image,speech,prompt,requestedMs,timing:"warm_shot",
        output:{fps:"25/1",width:1312,height:704,frames:173}});
    }
    expect(matches[0]!.output.sha256).not.toEqual(colab.shot.output.sha256);
    expect(modal.directions.shots.map(s=>s.label)).toEqual(["L1","L5","L3","L2","L4"]);
    expect(modal.directions.shots.every(s=>s.output.height===480 && s.prompt!==prompt)).toBe(true);
    expect(colab.hardware).toContain("A100");
    expect(colab.shot.elapsedMs*colab.rateCUPerHour/3600000).toBeCloseTo(2.978,3);
    expect(colab.experimentCU).toBe(5.96);
    expect(snapshot.productionApproval).toBeNull();
  });

  it("retains all 73 distinct renders without raw media, prompts or machine paths", () => {
    const {mac,modal15,longcat16:{modal,colab}}=snapshot;
    const shots = [...mac.shots,...modal15.shots,...modal.comparison.shots,...modal.directions.shots,colab.shot];
    expect(shots).toHaveLength(73);
    expect(new Set(shots.map(s=>s.output.sha256)).size).toBe(73);
    for(const s of shots) {
      for(const value of [s.prompt,s.image,s.output.sha256]) expect(value).toMatch(/^[a-f0-9]{64}$/);
      expect(s.elapsedMs).toBeGreaterThan(0);
    }
    expect(JSON.stringify(snapshot)).not.toMatch(/Users[\\/]|@|\.png|\.wav|\.mp4|https?:/i);
    expect(modal15.metering).toBe("awaiting_metering");
    expect(modal.comparison.shots.every(s=>!("appGrossUsd" in s))).toBe(true);
  });

  it("reports duration-specific medians and refuses invalid samples", () => {
    expect(timing([4,1,7])).toEqual({n:3,medianMs:4,minMs:1,maxMs:7});
    expect(timing(snapshot.mac.shots.filter(s=>s.requestedMs===8000).map(s=>s.elapsedMs)))
      .toMatchObject({n:8,medianMs:1427588});
    expect(()=>timing([])).toThrow();
    expect(()=>timing([10,0])).toThrow();
  });
});

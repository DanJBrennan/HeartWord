import { spawn } from "node:child_process";

const width = 832, height = 180;
export type CaptionCheck = { status: "clear" | "suspect"; frames: number; firstMs?: number };

// Look for runs of narrow, high-contrast white strokes, like the baked-in
// subtitles in the Mark 7 scribe take. A bright robe alone is insufficient.
export function hasCaptionBand(frame: Uint8Array): boolean {
  const rows = new Uint16Array(height);
  let total = 0, dense = 0;
  for (let y = 0; y < height; y++) {
    let strokes = 0;
    for (let i = y * width + 80; i < y * width + 752; i++) {
      if (frame[i]! < 214 || frame[i]! - frame[i-1]! < 48) continue;
      for (let j = 1; j <= 6; j++) {
        if (frame[i]! - frame[i+j]! > 55) { strokes++; break; }
      }
    }
    rows[y] = strokes;
    total += strokes;
    if (strokes >= 10) dense++;
    if (y >= 17) {
      total -= rows[y-17]!;
      if (rows[y-17]! >= 10) dense--;
    }
    if (dense >= 7 && total >= 160) return true;
  }
  return false;
}

export async function scanCaptions(path: string): Promise<CaptionCheck> {
  const child = spawn("ffmpeg", ["-v","error","-xerror","-i",path,"-an","-vf",
    "scale=832:480:flags=area,crop=832:180:0:288,format=gray","-f","rawvideo","-"],
    { windowsHide:true, stdio:["ignore","pipe","ignore"], timeout:120000 });
  const done = new Promise<boolean>(resolve => {
    child.once("error",()=>resolve(false));
    child.once("close",code=>resolve(code===0));
  });
  let tail = Buffer.alloc(0), frames = 0, streak = 0, firstMs: number | undefined;
  const size = width * height;
  for await (const chunk of child.stdout) {
    const data = Buffer.concat([tail,chunk]);
    let offset = 0;
    for (; offset+size <= data.length; offset+=size) {
      streak = hasCaptionBand(data.subarray(offset,offset+size)) ? streak+1 : 0;
      if (streak === 3 && firstMs === undefined) firstMs = (frames-2)*40;
      frames++;
    }
    tail = data.subarray(offset);
  }
  if (!await done || !frames || tail.length) throw new Error("Caption scan incomplete. Recover this render before review.");
  return firstMs === undefined ? {status:"clear",frames} : {status:"suspect",frames,firstMs};
}

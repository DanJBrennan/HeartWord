/** Native coordinates are authoritative; milliseconds are display values only.
 * Endpoints describe file transport, never complete words or phonemes. */
export interface SpeechClock {
  fpsNumerator:number; fpsDenominator:number; frames:number;
  audioSampleRate:number; audioEndSample:number;
}
export type SpeechPoint = {frame:number}|{sample:number}|"audio_end"|"video_end";
export interface SpeechSpan {start:SpeechPoint;end:SpeechPoint}
type Fraction={n:bigint;d:bigint};
const integer=(n:number)=>Number.isSafeInteger(n)&&n>=0;
function point(clock:SpeechClock,p:SpeechPoint):Fraction {
  if(![clock.fpsNumerator,clock.fpsDenominator,clock.audioSampleRate,clock.frames].every(n=>integer(n)&&n>0)||!integer(clock.audioEndSample))throw Error('QC hold: invalid native speech clock.');
  if(p==='video_end')p={frame:clock.frames};
  if(p==='audio_end')p={sample:clock.audioEndSample};
  if(p&&typeof p==='object'&&Object.keys(p).length===1){
    if('frame' in p&&integer(p.frame)&&p.frame<=clock.frames)return {n:BigInt(p.frame)*BigInt(clock.fpsDenominator),d:BigInt(clock.fpsNumerator)};
    if('sample' in p&&integer(p.sample)&&p.sample<=clock.audioEndSample)return {n:BigInt(p.sample),d:BigInt(clock.audioSampleRate)};
  }
  throw Error('QC hold: invalid native speech coordinate.');
}
const compare=(a:Fraction,b:Fraction)=>a.n*b.d-b.n*a.d;
export function pointMs(clock:SpeechClock,p:SpeechPoint):number {const f=point(clock,p);return Number(f.n)*1000/Number(f.d);}
export function resolveSpeechSpan(clock:SpeechClock,span:SpeechSpan):{startMs:number;endMs:number} {
  const start=point(clock,span.start),end=point(clock,span.end);
  if(compare(start,end)>=0||compare(end,point(clock,'video_end'))>0)throw Error('QC hold: invalid native observed interval.');
  return {startMs:pointMs(clock,span.start),endMs:pointMs(clock,span.end)};
}
export function nativeSpansCover(clock:SpeechClock,spans:SpeechSpan[]):boolean {
  const ordered=spans.map(s=>{resolveSpeechSpan(clock,s);return {start:point(clock,s.start),end:point(clock,s.end)};}).sort((a,b)=>compare(a.start,b.start)<0?-1:1);
  let end:Fraction={n:0n,d:1n};
  for(const s of ordered){if(compare(s.start,end)>0)return false;if(compare(s.end,end)>0)end=s.end;}
  return compare(end,point(clock,'video_end'))===0n;
}

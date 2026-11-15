/** Observation-only adapter within the existing QC stage. This cannot issue a
 * semantic acceptance, source attestation, or linguistic clearance. */
import { evidenceHash,measuredSignalState,type SpeechMeasurements,type AcceptanceReview } from './acceptance-evidence.js';
import { pointMs,resolveSpeechSpan,nativeSpansCover,type SpeechPoint,type SpeechSpan } from './speech-clock.js';
export const mouthStates=['articulating','rest','brief_closure','not_visible','unverified'] as const;
export type MouthState=typeof mouthStates[number];
export interface ObservationWindow extends SpeechSpan {id:string;startMs:number;endMs:number}
export interface ObservationPlan {kind:'speech_observation_plan_v1';mediaSha256:string;measurementHash:string;windows:ObservationWindow[]}
export interface MouthObservation {id:string;mouth:MouthState;visibility:'visible'|'occluded'|'offscreen'|'unverified';evidence:string;uncertainty:string}
export interface MouthResponse {kind:'mouth_observations_v1';planHash:string;observations:MouthObservation[]}
export interface ActivityReference {
  kind:'gross_av_reference_v1';planHash:string;mediaSha256:string;reviewer:string;watchedAndListened:boolean;
  scope:'gross_activity_only';observations:Array<{id:string;mouth:MouthState;audio:'speech'|'pause'|'breath'|'other'|'unverified';sync:'acceptable'|'mismatch'|'unverified';evidence:string}>;
}
export function speechObservationPlan(m:SpeechMeasurements,stepFrames=12):ObservationPlan {
  const clock=m.nativeClock;if(!clock||!Number.isSafeInteger(stepFrames)||stepFrames<1)throw Error('QC hold: native observation clock unavailable.');
  const points:SpeechPoint[]=[];
  for(let f=0;f<clock.frames;f+=stepFrames)points.push({frame:f});
  points.push('video_end');
  const audioEnd=pointMs(clock,'audio_end');
  if(audioEnd>0&&audioEnd<pointMs(clock,'video_end')&&!points.some(p=>pointMs(clock,p)===audioEnd))points.push('audio_end');
  points.sort((a,b)=>pointMs(clock,a)-pointMs(clock,b));
  const windows=points.slice(0,-1).map((start,i)=>{const span={start,end:points[i+1]!};return {id:`w${String(i).padStart(2,'0')}`,...span,...resolveSpeechSpan(clock,span)};});
  if(!nativeSpansCover(clock,windows))throw Error('QC hold: incomplete observation plan.');
  return {kind:'speech_observation_plan_v1',mediaSha256:m.mediaSha256,measurementHash:evidenceHash(m),windows};
}
function exactKeys(value:unknown,keys:string[]):boolean {
  return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
}
/** Reject audio/overall/authority fields instead of allowing them to overwrite
 * code measurements. The unmodified response is retained by the caller. */
export function validateMouthResponse(plan:ObservationPlan,value:unknown):MouthResponse {
  const v=value as MouthResponse;
  if(!exactKeys(v,['kind','planHash','observations'])||v.kind!=='mouth_observations_v1'||v.planHash!==evidenceHash(plan)||!Array.isArray(v.observations)||v.observations.length!==plan.windows.length)throw Error('QC hold: invalid observation-only response or plan binding.');
  const ids=new Set<string>();
  for(const o of v.observations){
    if(!exactKeys(o,['id','mouth','visibility','evidence','uncertainty'])||ids.has(o.id)||!plan.windows.some(w=>w.id===o.id)||!mouthStates.includes(o.mouth)||!['visible','occluded','offscreen','unverified'].includes(o.visibility)||typeof o.evidence!=='string'||!o.evidence.trim()||typeof o.uncertainty!=='string')throw Error('QC hold: missing, duplicated or invalid mouth observation.');
    if(o.mouth!=='not_visible'&&o.mouth!=='unverified'&&o.visibility!=='visible')throw Error('QC hold: unobservable mouth cannot have a definite activity label.');
    ids.add(o.id);
  }
  return v;
}
export function observationSpeechEvidence(m:SpeechMeasurements,plan:ObservationPlan,raw:unknown):NonNullable<AcceptanceReview['speech']> {
  if(plan.measurementHash!==evidenceHash(m)||plan.mediaSha256!==m.mediaSha256||!m.nativeClock||evidenceHash(plan)!==evidenceHash(speechObservationPlan(m)))throw Error('QC hold: changed observation measurements or windows.');
  const response=validateMouthResponse(plan,raw);
  // Split audio facts at the code-owned measurement windows, independently of
  // visual observation buckets. Overlapping signal cannot be averaged away.
  const points=[0,m.durationMs,m.audioEndMs,...m.windows.flatMap(w=>[w.startMs,w.endMs]),...plan.windows.flatMap(w=>[w.startMs,w.endMs])].filter(t=>t>=0&&t<=m.durationMs).sort((a,b)=>a-b);
  const unique=[...new Set(points)];
  const observations:NonNullable<AcceptanceReview['speech']>['observations']=[];
  const nativePoints=new Map<number,SpeechPoint>(plan.windows.flatMap(w=>[[w.startMs,w.start],[w.endMs,w.end]] as Array<[number,SpeechPoint]>));
  const coordinate=(ms:number):SpeechPoint=>{
    const known=nativePoints.get(ms);if(known!==undefined)return known;
    if(ms===m.durationMs)return 'video_end';if(ms===m.audioEndMs)return 'audio_end';
    const f=ms*m.fps/1000;if(Number.isSafeInteger(f))return {frame:f};
    const s=ms*m.nativeClock!.audioSampleRate/1000;if(!Number.isSafeInteger(s))throw Error('QC hold: non-integral measured sample coordinate.');return {sample:s};
  };
  for(let i=0;i<unique.length-1;i++){
    const startMs=unique[i]!,endMs=unique[i+1]!,w=plan.windows.find(w=>w.startMs<=startMs&&w.endMs>=endMs);
    if(!w)throw Error('QC hold: observation gap.');const o=response.observations.find(o=>o.id===w.id)!;
    const audio=measuredSignalState(m,startMs,endMs);
    observations.push({startMs,endMs,audio,mouth:o.uncertainty.trim()?'unverified':o.visibility!=='visible'?(o.mouth==='not_visible'?'not_visible':'unverified'):o.mouth==='articulating'?'articulating':o.mouth==='rest'||o.mouth==='brief_closure'?'closed':'unverified',
      evidence:`${w.id}: ${o.evidence}; uncertainty: ${o.uncertainty||'none stated'}. Audio level assigned by code, not speech/phoneme adjudication.`,coordinates:{start:coordinate(startMs),end:coordinate(endMs)},
      timingProvenance:{kind:'native_coordinates_v1',rawStartMs:startMs,rawEndMs:endMs,displayDecimalPlaces:6,basis:`Code-owned plan ${evidenceHash(plan)}; raw observation ${evidenceHash(raw)}`}});
  }
  return {measurementHash:evidenceHash(m),reviewedFrames:[{startFrame:0,endFrameExclusive:m.frames}],observations};
}
/** Incomplete references and positive-only/negative-only samples cannot prove
 * perception reliable. Non-Hatam gross-activity review never licenses words. */
export function calibrationFindings(plan:ObservationPlan,raw:unknown,reference:unknown):string[] {
  let response:MouthResponse;try{response=validateMouthResponse(plan,raw);}catch(e){return [String(e)];}
  const r=reference as ActivityReference;
  if(!r||r.kind!=='gross_av_reference_v1'||r.planHash!==evidenceHash(plan)||r.mediaSha256!==plan.mediaSha256||!r.reviewer?.trim()||r.watchedAndListened!==true||r.scope!=='gross_activity_only'||!Array.isArray(r.observations))return ['Calibration unverified: independently watched-and-listened activity reference missing or stale.'];
  const findings:string[]=[];
  if(r.observations.length!==plan.windows.length||new Set(r.observations.map(o=>o.id)).size!==plan.windows.length||r.observations.some(o=>!plan.windows.some(w=>w.id===o.id)))findings.push('Calibration unverified: incomplete or duplicate reference intervals.');
  for(const w of plan.windows){const a=r.observations.find(o=>o.id===w.id),b=response.observations.find(o=>o.id===w.id)!;
    if(!a||!mouthStates.includes(a.mouth)||a.mouth==='unverified'||a.mouth==='not_visible'||!['speech','pause','breath','other'].includes(a.audio)||!['acceptable','mismatch'].includes(a.sync)||!a.evidence?.trim())findings.push(`${w.id}: reference remains unverified or mouth unobservable.`);
    else if(b.mouth==='unverified'||b.visibility!=='visible'||b.uncertainty.trim())findings.push(`${w.id}: model observation remains unverified.`);
    else if(a.mouth!==b.mouth)findings.push(`${w.id}: mouth observation disagrees with independent reference (${b.mouth} versus ${a.mouth}).`);
  }
  if(!r.observations.some(o=>o.audio==='pause'&&o.mouth==='rest'&&o.sync==='acceptable'))findings.push('Calibration incomplete: no confirmed pause/rest positive control.');
  if(!r.observations.some(o=>o.audio==='speech'&&o.mouth==='articulating'&&o.sync==='acceptable'))findings.push('Calibration incomplete: no confirmed speaking positive control.');
  if(!r.observations.some(o=>o.audio==='speech'&&o.mouth==='rest'&&o.sync==='mismatch'))findings.push('Calibration incomplete: no confirmed gross mismatch negative control.');
  return findings;
}

import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep,basename} from 'node:path';
import {beforeAll,afterAll,expect,it} from 'vitest';
import {measureSpeechEvidence,evidenceHash,reviewWithSpeechEvidence,acceptanceFindings,type AcceptanceTarget,type AcceptanceReview} from '../../src/pipeline/qc/acceptance-evidence.js';
import {pointMs,nativeSpansCover,resolveSpeechSpan,type SpeechSpan} from '../../src/pipeline/qc/speech-clock.js';
import {speechObservationPlan,observationSpeechEvidence,validateMouthResponse,calibrationFindings,type ActivityReference,type MouthResponse} from '../../src/pipeline/qc/speech-observations.js';
const clock={fpsNumerator:24,fpsDenominator:1,frames:94,audioSampleRate:48000,audioEndSample:186768};
let root:string,m:ReturnType<typeof measureSpeechEvidence>,plan:ReturnType<typeof speechObservationPlan>;
const native={width:128,height:72,fps:24,audioIncluded:true};
const target:AcceptanceTarget={key:'synthetic-calibration',path:'v.mp4',contextHash:'synthetic-only',durationMs:94*1000/24,
 requirements:['speech_activity','speech_rest','speech_sync','source_boundaries','source_transport'].map(id=>({id,text:`Synthetic obligation ${id}`}))};
beforeAll(()=>{
 root=mkdtempSync(join(tmpdir(),'hw-speech-calibration-'));mkdirSync(join(root,'assets'));
 // Deterministic generic mechanical fixture, never a real-media approval.
 execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=128x72:rate=24','-f','lavfi','-i','sine=frequency=330:sample_rate=48000','-t',String(94/24),'-af',"volume=0:enable='lt(t,0.25)'",'-c:v','libx264','-c:a','aac',join(root,'assets/v.mp4')],{windowsHide:true});
 m=measureSpeechEvidence(join(root,'assets/v.mp4'),24,94);plan=speechObservationPlan(m);
});
afterAll(()=>{if(!resolve(root).startsWith(resolve(tmpdir())+sep)||!basename(root).startsWith('hw-speech-calibration-'))throw Error('Unsafe fixture cleanup');rmSync(root,{recursive:true,force:true});});
function response():MouthResponse {return {kind:'mouth_observations_v1',planHash:evidenceHash(plan),observations:plan.windows.map(w=>({id:w.id,mouth:'articulating',visibility:'visible',evidence:'Explicit synthetic fixture mouth observation',uncertainty:''}))};}
function review(raw=response()):AcceptanceReview {
 // Neutralizes unrelated semantic checks ONLY to isolate the contract. Actual
 // observation-only runner never marks checks clear or records an acceptance.
 const result={checks:target.requirements.map(r=>({id:r.id,requirementHash:evidenceHash(r.text),status:'clear' as const,evidence:'Synthetic fixture only',ranges:[{startMs:0,endMs:m.durationMs}]})),speech:observationSpeechEvidence(m,plan,raw)};
 return reviewWithSpeechEvidence(target,result,native,m,'Synthetic calibration fixture');
}
function findings(r:AcceptanceReview,source=true){return acceptanceFindings(target,r,m.mediaSha256,native,{speech:m,sourceChecks:new Set(source?['source_boundaries','source_transport']:[])});}
it('keeps frame 94 exact and the 48 kHz endpoint independent of two-decimal display',()=>{
 expect(pointMs(clock,'video_end')).toBe(94*1000/24);expect(pointMs(clock,'audio_end')).toBe(3891);
 expect(Number(pointMs(clock,'video_end').toFixed(2))).toBe(3916.67);
 expect(nativeSpansCover(clock,[{start:{frame:0},end:'audio_end'},{start:'audio_end',end:'video_end'}])).toBe(true);
});
it('retains rational NTSC clocks without converting to a rounded fps',()=>{
 const c={...clock,fpsNumerator:30000,fpsDenominator:1001};expect(pointMs(c,'video_end')).toBe(94*1001*1000/30000);
 expect(nativeSpansCover(c,[{start:{frame:0},end:'video_end'}])).toBe(true);
});
it('holds a missing last frame, a single-sample gap and a non-integral coordinate',()=>{
 expect(nativeSpansCover(clock,[{start:{frame:0},end:{frame:93}}])).toBe(false);
 expect(nativeSpansCover(clock,[{start:{frame:0},end:{sample:48000}},{start:{sample:48001},end:'video_end'}])).toBe(false);
 for(const span of [{start:{frame:0},end:{frame:95}},{start:{frame:.5},end:'video_end'},{start:'video_end',end:'audio_end'}] as SpeechSpan[])expect(()=>resolveSpeechSpan(clock,span)).toThrow(/QC hold/);
});
it('records immutable native samples and creates a complete code-owned observation plan',()=>{
 expect(m.nativeClock?.audioSampleRate).toBe(48000);expect(Object.isFrozen(m.nativeClock)).toBe(true);
 expect(nativeSpansCover(m.nativeClock!,plan.windows)).toBe(true);
 expect(plan.measurementHash).toBe(evidenceHash(m));
});
it('rejects model audio, overall clearance and authority fields rather than overwriting measurements',()=>{
 for(const field of ['audio','overall','sourceEvidenceNoteIds'])expect(()=>validateMouthResponse(plan,{...response(),[field]:'clear'})).toThrow(/observation-only/);
 const r=response() as any;r.observations[0].audio='quiet';expect(()=>validateMouthResponse(plan,r)).toThrow(/invalid mouth/);
 const sha=evidenceHash(m);expect(()=>{m.nativeClock!.audioEndSample=0;}).toThrow();expect(evidenceHash(m)).toBe(sha);
});
it('rejects missing, duplicate, stale, unknown and unobservable definite observations',()=>{
 const variants:MouthResponse[]=[];
 let r=response();r.observations.pop();variants.push(r);
 r=response();r.observations[1]!.id=r.observations[0]!.id;variants.push(r);
 r=response();r.planHash='old';variants.push(r);
 r=response();r.observations[0]!.id='missing';variants.push(r);
 r=response();r.observations[0]!.visibility='occluded';variants.push(r);
 for(const v of variants)expect(()=>validateMouthResponse(plan,v)).toThrow(/QC hold/);
});
it('uses measured signal facts with visual observations without issuing any acceptance checks',()=>{
 const speech=observationSpeechEvidence(m,plan,response());expect(Object.hasOwn(speech,'checks')).toBe(false);expect(Object.hasOwn(speech,'overall')).toBe(false);
 expect(speech.observations.some(o=>o.audio==='quiet')).toBe(true);expect(speech.observations.some(o=>o.audio==='signal_present')).toBe(true);
 expect(findings(review())).toEqual([]);
 expect(findings(review(),false).some(f=>f.includes('linguistic_ownership'))).toBe(true);
});
it('holds uncertainty but does not automatically reject a brief closure or listener',()=>{
 const r=response();r.observations[1]!.mouth='brief_closure';expect(findings(review(r))).toEqual([]);
 r.observations[1]!.mouth='not_visible';r.observations[1]!.visibility='offscreen';expect(findings(review(r))).toEqual([]);
 r.observations[2]!.uncertainty='Occluded; activity cannot be established';expect(findings(review(r)).some(f=>f.includes('state remains unverified'))).toBe(true);
});
it('accepts explicitly rounded display of an independently named native end, preserving raw values',()=>{
 const r=review(),last=r.speech!.observations.at(-1)!;const exact=last.endMs;
 last.endMs=Number(exact.toFixed(2));last.timingProvenance!.rawEndMs=last.endMs;last.timingProvenance!.displayDecimalPlaces=2;
 const saved=JSON.stringify(r);expect(findings(r)).toEqual([]);expect(JSON.stringify(r)).toBe(saved);expect(last.endMs).toBe(3916.67);
});
it('cannot silently extend a last-frame-start timestamp to video_end or hide a genuine one-sample gap',()=>{
 const r=review(),last=r.speech!.observations.at(-1)!;
 last.endMs=3875;last.timingProvenance!.rawEndMs=3875;expect(findings(r).some(f=>f.includes('conversion provenance'))).toBe(true);
 const gap=review(),o=gap.speech!.observations.find(o=>o.startMs===100)!;
 o.coordinates!.start={sample:4801};o.startMs=4801/48;o.timingProvenance!.rawStartMs=o.startMs;
 expect(findings(gap).some(f=>f.includes('exact native-coordinate coverage'))).toBe(true);
});
it('still holds an ended claim before the measured audio endpoint',()=>{
 const r=review();r.speech!.observations[1]!.audio='ended';expect(findings(r).some(f=>f.includes('audio-ended claim precedes'))).toBe(true);
});
it.each(['mark6-50-retained-review-response.json','mark6-50-evidence-contract-response.json'])('still rejects unsupported saved response %s after explicit timing correction',file=>{
 const saved=JSON.parse(readFileSync(join('tests/fixtures',file),'utf8')).result;
 const rawHash=evidenceHash(saved);
 if(!saved.speech){
   // The first response has no whole-performance observations. Preserve that
   // missing evidence; don't manufacture it while correcting display times.
   const r=reviewWithSpeechEvidence(target,saved,native,m,'Saved response, unchanged');
   expect(findings(r,false).some(f=>f.includes('missing or stale independent'))).toBe(true);
 }else{
   const copy=structuredClone(saved);
   for(const o of copy.speech.observations){
     o.coordinates={start:{sample:o.startMs*48},end:o.endMs===3916.67?'video_end':{sample:o.endMs*48}};
     o.timingProvenance={kind:'native_coordinates_v1',rawStartMs:o.startMs,rawEndMs:o.endMs,displayDecimalPlaces:2,basis:'Explicit regression conversion of saved integer-ms sample edges and independently reported frame-94 end; not a new review'};
   }
   const r=reviewWithSpeechEvidence(target,copy,native,m,'Saved response with explicit native timing');
   const f=findings(r,false);expect(f.some(f=>f.includes('invalid observed interval')||f.includes('conversion provenance'))).toBe(false);
   expect(f.some(f=>f.includes('claimed quiet'))).toBe(true);
 }
 const r=reviewWithSpeechEvidence(target,saved,native,m,'Original saved response');
 expect(findings(r,false).some(f=>f.includes('linguistic_ownership'))).toBe(true);
 expect(evidenceHash(saved)).toBe(rawHash);
});
function reference(raw:MouthResponse):ActivityReference {
 const r:ActivityReference={kind:'gross_av_reference_v1',planHash:evidenceHash(plan),mediaSha256:m.mediaSha256,reviewer:'SYNTHETIC independently labelled fixture',watchedAndListened:true,scope:'gross_activity_only',observations:raw.observations.map(o=>({id:o.id,mouth:o.mouth,audio:'speech',sync:'acceptable',evidence:'Synthetic ground truth, not real Hatam evidence'}))};
 r.observations[0]!.mouth='rest';r.observations[0]!.audio='pause';raw.observations[0]!.mouth='rest';
 r.observations[2]!.mouth='rest';r.observations[2]!.sync='mismatch';raw.observations[2]!.mouth='rest';
 return r;
}
it('requires independent audiovisual adjudication; measured energy and a model cannot supply the reference',()=>{
 const raw=response();expect(calibrationFindings(plan,raw,undefined).join()).toMatch(/independently watched-and-listened/);
 const r=reference(raw);r.watchedAndListened=false;expect(calibrationFindings(plan,raw,r).join()).toMatch(/independently/);
});
it('compares against speaking and pause positive controls plus an actual mismatch, including legitimate closures',()=>{
 const raw=response(),r=reference(raw);r.observations[3]!.mouth='brief_closure';raw.observations[3]!.mouth='brief_closure';
 expect(calibrationFindings(plan,raw,r)).toEqual([]);
 raw.observations[2]!.mouth='articulating';expect(calibrationFindings(plan,raw,r).join()).toMatch(/w02: mouth observation disagrees/);
});
it('does not call always-unverified reliable or silently approve an unobservable mouth',()=>{
 const raw=response(),r=reference(raw);for(const o of raw.observations)o.mouth='unverified';expect(calibrationFindings(plan,raw,r).some(f=>f.includes('model observation remains unverified'))).toBe(true);
 r.observations[1]!.mouth='not_visible';expect(calibrationFindings(plan,response(),r).some(f=>f.includes('reference remains unverified or mouth unobservable'))).toBe(true);
});
it('reports missing controls and changed media, scope, labels or reference coverage',()=>{
 const raw=response(),r=reference(raw);r.observations[0]!.audio='speech';expect(calibrationFindings(plan,raw,r).join()).toMatch(/no confirmed pause/);
 for(const field of ['mediaSha256','planHash','scope'])expect(calibrationFindings(plan,raw,{...r,[field]:'stale'}).join()).toMatch(/reference missing or stale/);
 r.observations.pop();expect(calibrationFindings(plan,raw,r).join()).toMatch(/incomplete or duplicate/);
});

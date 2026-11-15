/** Offline replay against exact retained bytes; no DB, network, or generation. */
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {mediaHash,measureSpeechEvidence,reviewWithSpeechEvidence,acceptanceFindings,evidenceHash} from '../src/pipeline/qc/acceptance-evidence.js';
import {speechObservationPlan} from '../src/pipeline/qc/speech-observations.js';
const root='C:/Users/danbr/Downloads/HeartWord_Mark6_Calibration_Review_2026-11-15';
const oldRoots=['C:/Users/danbr/Downloads/HeartWord_Mark6_Retained_Canary_2026-11-15','C:/Users/danbr/Downloads/HeartWord_Mark6_Evidence_Contract_Repeat_2026-11-15'];
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const out=join(root,'offline');mkdirSync(out); // Refuse reruns over evidence.
const path=join(root,'media/A.mp4'),m=measureSpeechEvidence(path,24,94),plan=speechObservationPlan(m);
if(m.mediaSha256!=='d2be10f93ecab841c045ee90ce1f6d2cecbbd1a27672273b3b883f04f0b7457c'||evidenceHash(plan)!==evidenceHash(read(join(root,'observation-plan.json'))))throw Error('Retained packet changed.');
const native={width:1280,height:720,fps:24,audioIncluded:true};
const results=[];
for(const [index,oldRoot] of oldRoots.entries()){
 const file=join(oldRoot,'reviews/A-response.json'),raw=read(file).result,target=read(join(oldRoot,'reviews/A-target.json'));
 const originalHash=mediaHash(file),converted=structuredClone(raw);
 // Explicit conversion of independently supplied frame-94 end and integer-ms
 // sample edges. It changes no verdicts, facts, mouth labels, or raw response.
 if(converted.speech)for(const o of converted.speech.observations){
   o.coordinates={start:{sample:o.startMs*48},end:o.endMs===3916.67?'video_end':{sample:o.endMs*48}};
   o.timingProvenance={kind:'native_coordinates_v1',rawStartMs:o.startMs,rawEndMs:o.endMs,displayDecimalPlaces:2,basis:'Offline explicit conversion: original whole-frame claim [0,94), independently measured native end, integer-ms edges in native 48 kHz samples; no missing coverage inferred'};
 }
 const review=reviewWithSpeechEvidence(target,converted,native,m,'Offline replay only; not a new acceptance');
 const findings=acceptanceFindings(target,review,m.mediaSha256,native,{speech:m});
 if(!findings.some(f=>f.includes('linguistic_ownership'))||!findings.some(f=>f.includes(index===0?'missing or stale independent':'claimed quiet 2600-2900')))throw Error('Known unsupported speech/source clear no longer rejected.');
 if(index===1&&findings.some(f=>f.includes('invalid observed interval')||f.includes('conversion provenance')||f.includes('do not cover')))throw Error('Display rounding still causes false rejection.');
 if(mediaHash(file)!==originalHash)throw Error('Raw response changed.');
 const result={inputResponseSha256:originalHash,rawResponseUnchanged:true,productionRecordsWritten:0,disposition:'HELD',findings,explicitTimingConversion:!!converted.speech};
 writeFileSync(join(out,`saved-response-${index+1}.json`),JSON.stringify(result,null,2)+'\n',{flag:'wx'});results.push(result);
 if(index===0){
   // TEST-ONLY counterfactual removes unrelated problems to isolate the three
   // saved quiet claims. This is never an acceptance note or source authority.
   const diagnostic=structuredClone(raw);
   diagnostic.checks=diagnostic.checks.map((c:any)=>({...c,status:'clear',ranges:[{startMs:0,endMs:m.durationMs}]}));
   diagnostic.speech={reviewedFrames:[{startFrame:0,endFrameExclusive:94}],observations:m.windows.map(w=>({...w,audio:w.rmsDbFS>=m.quietReferenceDb?'signal_present':'quiet',mouth:'articulating',evidence:'TEST ONLY neutral observation; not an actual mouth judgment'}))};
   diagnostic.speech.observations.push({startMs:m.audioEndMs,endMs:m.durationMs,audio:'ended',mouth:'closed',evidence:'TEST ONLY measured file tail'});
   for(const r of raw.checks.find((c:any)=>c.id==='speech_rest').ranges)diagnostic.speech.observations.push({...r,audio:'quiet',mouth:'closed',evidence:'Saved original quiet claim, diagnostic only'});
   const isolated=acceptanceFindings(target,reviewWithSpeechEvidence(target,diagnostic,native,m,'TEST ONLY'),m.mediaSha256,native,{speech:m});
   if(isolated.filter(f=>f.includes('claimed quiet')).length!==3)throw Error('Saved quiet contradictions not isolated.');
   writeFileSync(join(out,'isolated-original-quiet-claims.json'),JSON.stringify({testOnlyNotAnApproval:true,productionRecordsWritten:0,findings:isolated},null,2)+'\n',{flag:'wx'});
 }
}
writeFileSync(join(out,'summary.json'),JSON.stringify({exactRetainedMedia:m.mediaSha256,modelRequests:0,generatedFootage:0,productionWrites:0,timestampRoundingResolved:true,bothSavedResponsesHeld:true,referenceStatus:'Awaiting independent audiovisual activity review; no linguistic approval'},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(results,null,2));

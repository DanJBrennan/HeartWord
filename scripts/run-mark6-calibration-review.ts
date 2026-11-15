/** At most one observation-only call after independent reference + green checks.
 * No production DB, generation call, acceptance note, or automatic retry. */
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {parse} from 'dotenv';
import {createHash} from 'node:crypto';
import {mediaHash,evidenceHash,measureSpeechEvidence,acceptanceFindings,reviewWithSpeechEvidence} from '../src/pipeline/qc/acceptance-evidence.js';
import {speechObservationPlan,validateMouthResponse,observationSpeechEvidence,calibrationFindings,mouthStates,type ActivityReference} from '../src/pipeline/qc/speech-observations.js';
import {GEMINI_TEXT_MODEL,geminiJsonRequestBody,generateJsonWithImagesMetered,GeminiResponseError,type GeminiMediaInput} from '../src/providers/gemini-text.js';
const root='C:/Users/danbr/Downloads/HeartWord_Mark6_Calibration_Review_2026-11-15';
const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const put=(name:string,value:unknown)=>writeFileSync(join(root,name),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const referencePath=process.argv[2];
if(!referencePath)throw Error('Provide the independently completed reference file path; no model request made.');
const reference:ActivityReference=read(resolve(referencePath));
const m=measureSpeechEvidence(join(root,'media/A.mp4'),24,94),plan=speechObservationPlan(m),planHash=evidenceHash(plan);
const manifest=read(join(root,'packet-manifest.json'));
if(manifest.planHash!==planHash||manifest.mediaSha256!==m.mediaSha256||manifest.files.some((f:any)=>mediaHash(join(root,f.path))!==f.sha256))throw Error('Retained inspection packet changed.');
if(reference.kind!=='gross_av_reference_v1'||reference.planHash!==planHash||reference.mediaSha256!==m.mediaSha256||!reference.reviewer?.trim()||reference.watchedAndListened!==true||reference.scope!=='gross_activity_only'||!Array.isArray(reference.observations)||reference.observations.length!==plan.windows.length||new Set(reference.observations.map(o=>o.id)).size!==plan.windows.length||reference.observations.some(o=>!plan.windows.some(w=>w.id===o.id)||!mouthStates.includes(o.mouth)||!['speech','pause','breath','other','unverified'].includes(o.audio)||!['acceptable','mismatch','unverified'].includes(o.sync)||typeof o.evidence!=='string'))throw Error('Independent watched-and-listened reference missing, stale or malformed; no model request.');
// Without both controls and a known gross failure, this particular test cannot
// establish the proposed calibration. Do not spend just to produce unknowns.
for(const [audio,mouth,sync] of [['pause','rest','acceptable'],['speech','articulating','acceptable'],['speech','rest','mismatch']]){
 if(!reference.observations.some(o=>o.audio===audio&&o.mouth===mouth&&o.sync===sync&&o.evidence.trim()))throw Error(`Reference lacks adjudicated ${audio}/${mouth}/${sync} control; no model request.`);
}
const checks=read(join(root,'pre-review-checks.json'));
if(checks.regressions!=='passed'||checks.fullSuite!=='passed'||checks.typecheck!=='passed'||checks.sourceFiles.some((f:any)=>mediaHash(resolve(f.path))!==f.sha256))throw Error('Current code lacks passing pre-review checks; no model request.');
if(existsSync(join(root,'review-state.json')))throw Error('Review state already exists; no automatic repeat.');
const config=parse(readFileSync('C:/Users/danbr/OneDrive/Documents/HeartWord/.env'));
const key=config.GEMINI_API_KEY;if(!key)throw Error('Review configuration unavailable.');process.env.GEMINI_API_KEY=key;
const state:any={model:GEMINI_TEXT_MODEL,maxRequests:1,ceilingUsd:.25,requests:0,estimatedKnownUsd:0,unresolvedExposureUsd:0,noAutomaticRetries:true,generationRequests:0,productionWrites:0,referenceSha256:mediaHash(resolve(referencePath)),planHash};
// Exclusively create the state before any network call; failures retain it.
put('review-state.json',state);put('adjudicated-reference.json',reference);
const save=()=>writeFileSync(join(root,'review-state.json'),JSON.stringify(state,null,2)+'\n');
const schema:any={type:'object',properties:{kind:{type:'string',enum:['mouth_observations_v1']},planHash:{type:'string'},observations:{type:'array',items:{type:'object',properties:{id:{type:'string'},mouth:{type:'string',enum:[...mouthStates]},visibility:{type:'string',enum:['visible','occluded','offscreen','unverified']},evidence:{type:'string'},uncertainty:{type:'string'}},required:['id','mouth','visibility','evidence','uncertainty']}}},required:['kind','planHash','observations']};
const prompt=`Observe the entire supplied native 24fps audiovisual clip and the synchronized fixed native mouth crops. This is a bounded observation task, not approval. Do not issue an overall verdict, check status, audio-level classification, word ownership, phoneme certification, speaker attribution or source authority. Code owns all timing and signal facts. The crops are inspection derivatives of the same clip; they are not separate performances or canon references.
For every code-owned window ID report visible mouth/jaw activity and closure, visibility, concrete observed detail and uncertainty. articulating means observable changing speech-like mouth/jaw motion over the interval, not one open-mouth still. rest means a sustained visible rest state, not an instantaneous consonant closure. brief_closure means a brief closure amid visible articulation; describe its frame/time. not_visible means the mouth cannot be inspected. Mixed or uncertain intervals must stay unverified; put any uncertainty in the uncertainty string (empty only if none). An intentional listener is not automatically a failure. Never infer exact sounds from mouth shape. Sound levels below do not establish words, speech or phonemes. Do not change or add windows, timestamps or signal labels. Return exactly kind, planHash, observations with id, mouth, visibility, evidence, uncertainty, and no additional fields.
Plan hash: ${planHash}
Uniform inspection windows in native coordinates, with display-only milliseconds: ${JSON.stringify(plan.windows)}
Measured audio levels (independent of voicing): ${JSON.stringify(m)}
No independent reference labels, prior verdicts or producer complaints are supplied. Observe rather than guessing.`;
const media:GeminiMediaInput[]=[{mimeType:'video/mp4',data:readFileSync(join(root,'media/A.mp4')).toString('base64'),caption:'Entire retained native clip; unchanged original synchronized audio; frame 0 begins at clip-local 0.',videoMetadata:{fps:24}}];
for(let f=0;f<94;f++)media.push({mimeType:'image/png',data:readFileSync(join(root,`mouth/${String(f+1).padStart(3,'0')}.png`)).toString('base64'),caption:`Fixed native mouth detail, native frame ${f}, local ${f}/24 seconds. Inspect motion in the supplied full video; a closed still is not evidence of a mismatch.`});
const options={maxOutputTokens:4096,thinkingLevel:'low' as const};
try{
 const body=geminiJsonRequestBody(prompt,media,schema,options);
 const counted=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_TEXT_MODEL}:countTokens`,{method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({contents:JSON.parse(body).contents}),signal:AbortSignal.timeout(60000)});
 if(!counted.ok)throw Error(`Token preflight HTTP ${counted.status}; no retry.`);
 const count:any=await counted.json(),tokens=Number(count.totalTokens),exposure=(tokens+20000)*.75/1e6+4096*3.75/1e6;
 if(!Number.isSafeInteger(tokens)||tokens<1||exposure>.25)throw Error('Token/cost ceiling before inference.');
 put('observation-request.json',{prompt,planHash,model:GEMINI_TEXT_MODEL,options,inputTokens:tokens,bodySha256:createHash('sha256').update(body).digest('hex'),inputMediaHashes:manifest.files.filter((f:any)=>f.path==='media/A.mp4'||f.path.startsWith('mouth/')),pricing:{inputPerMillionUsd:.75,outputPerMillionUsd:3.75,source:'https://aistudio.google.com/docs/pricing#gemini-3.6-flash',verifiedDate:'2026-11-15'},referenceLabelsSupplied:false});
 state.requests=1;state.unresolvedExposureUsd=exposure;state.status='reserved';save();
 const result=await generateJsonWithImagesMetered(prompt,media,schema,GEMINI_TEXT_MODEL,options);
 put('observation-response.json',result);
 if(!result.usage?.totalTokenCount)throw Error('Usage missing; exposure remains reserved and no retry.');
 state.estimatedKnownUsd=result.costUsd;state.unresolvedExposureUsd=0;state.status='receipted';save();
 validateMouthResponse(plan,result.result);
 const speech=observationSpeechEvidence(m,plan,result.result);
 const target=read('C:/Users/danbr/Downloads/HeartWord_Mark6_Evidence_Contract_Repeat_2026-11-15/reviews/A-target.json');
 const review=reviewWithSpeechEvidence(target,{speech,checks:target.requirements.map((r:any)=>({id:r.id,status:'unverified',evidence:'Observation-only calibration cannot certify this obligation',ranges:[],requirementHash:''}))},{width:1280,height:720,fps:24,audioIncluded:true},m,`Observation-only ${GEMINI_TEXT_MODEL}`);
 const findings=calibrationFindings(plan,result.result,reference);
 put('calibration-result.json',{referenceSha256:state.referenceSha256,rawResponseSha256:mediaHash(join(root,'observation-response.json')),findings,limitedActivityComparison:findings.length?'FAILED_OR_UNVERIFIED':'MATCHED_THIS_REFERENCE_ONLY',sharedGateFindings:acceptanceFindings(target,review,m.mediaSha256,review.input,{speech:m}),linguisticAccuracy:'unverified',chapterWideReliability:'unverified',productionWrites:0,generatedFootage:0});
 state.status='stopped_after_one_review';save();console.log(JSON.stringify({findings,costUsd:state.estimatedKnownUsd}));
}catch(e){
 if(e instanceof GeminiResponseError){state.estimatedKnownUsd=e.receipt.costUsd;state.unresolvedExposureUsd=0;state.receipt=e.receipt;}
 state.status='held_or_unverified';state.stopReason=String(e).replaceAll(key,'[redacted]');save();console.log(state.stopReason);process.exitCode=1;
}

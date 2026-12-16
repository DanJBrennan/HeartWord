import { useState } from "react";
import type { PlanPreview, PlanChoices } from "../pipeline/creative-direction/adapt-plan";


type Frame = {scene:number;shot:number;shot_id:string;attempt_id:string|null;status:string|null;provider:string|null;result_asset_path:string|null};
type Frames = {frames:Frame[];opinions:{subject_id:string;note:string}[]};
type Props = {request:<T>(url:string)=>Promise<T>; mediaUrl:(path:string)=>string; base:string; disabled:boolean; adapted:boolean; act:(path:string,body?:unknown)=>Promise<boolean>};

export function AdaptPlan({request,mediaUrl,base,disabled,adapted,act}:Props) {
  const [sources,setSources]=useState<PlanPreview["origin"][]>();
  const [preview,setPreview]=useState<PlanPreview>();
  const [choices,setChoices]=useState<PlanChoices>();
  const [data,setData]=useState<Frames>();
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  async function read(fn:()=>Promise<void>) {
    setLoading(true); setError("");
    try { await fn(); } catch(e) { setError((e as Error).message); } finally { setLoading(false); }
  }
  const frames=()=>read(async()=>setData(await request<Frames>(base+"/adapted-frames")));
  async function open(id:string) {
    setPreview(undefined);
    await read(async()=>{
      const p=await request<PlanPreview>(base+"/plan-sources/"+encodeURIComponent(id));
      setPreview(p);
      setChoices({token:p.token,approved:false,offscreen:[],progression:p.progression,beats:p.beats,
        cast:Object.fromEntries(p.roles.map(r=>[r.id,r.targetId])),actions:Object.fromEntries(p.shots.map(s=>[s.id,s.action]))});
    });
  }
  return <fieldset disabled={disabled||loading} className="plan-reuse">
    <legend>{adapted?"Producer keyframe review":"Reuse an approved shot plan"}</legend>
    {error && <p role="alert">{error}</p>}
    {adapted ? <>
      <p>Prepare and import stills with the Codex keyframe tools. Review each candidate here. Only “Ask Gemini” submits a paid image review.</p>
      <button onClick={frames}>Load or refresh keyframes</button>
      {data?.frames.map(f=><details key={f.attempt_id??f.shot_id}>
        <summary>{f.scene}.{String(f.shot).padStart(2,"0")} · {f.status??"Awaiting image"}</summary>
        <p>Shot ID <code>{f.shot_id}</code></p>
        {f.result_asset_path && <img loading="lazy" style={{width:"100%"}} src={mediaUrl(f.result_asset_path)} alt={`Shot ${f.scene}.${f.shot}`}/>}
        {data.opinions.filter(o=>o.subject_id===f.shot_id && o.note.startsWith("Gemini second opinion for "+f.attempt_id+" ")).map((o,i)=>
          <p key={i} style={{whiteSpace:"pre-wrap"}}>{o.note}</p>)}
        {f.provider==="codex_imagegen" && f.status==="hold_for_review" && f.attempt_id && <>
          <button onClick={async()=>{if(await act("adapted-frames/"+f.attempt_id+"/accept")) await frames();}}>Approve this still</button>
          <form onSubmit={async e=>{
            e.preventDefault();
            const question=new FormData(e.currentTarget).get("question");
            if(await act("adapted-frames/"+f.attempt_id+"/opinion",{question})) await frames();
          }}>
            <label>What should Gemini check?<textarea name="question" required maxLength={1500}/></label>
            <button type="submit">Ask Gemini about this still · paid</button>
          </form>
        </>}
      </details>)}
    </> : <>
      <p>After scene breakdown, preview another language’s plan against this recording and cast. Preview and approval use no paid calls. Open each shot to review direction and timing.</p>
      <button onClick={()=>read(async()=>setSources(await request(base+"/plan-sources")))}>Find approved plans</button>
      {sources?.length===0 && <p>No approved plan for this chapter in another language.</p>}
      {sources?.map(s=><button key={s.id} onClick={()=>open(s.id)}>Preview {s.language}</button>)}
      {preview && choices && <>
        {preview.hold && <p role="alert">{preview.hold}</p>}
        <h4>{preview.origin.language} · {preview.shots.length} shots</h4>
        <p>Match each role to the local cast. Adjust the action and emotional direction for this community. Audio ranges are verse context only. Select only verified speech intervals. Unbound shots still need timing review before lip-sync.</p>
        {preview.roles.map(r=><div key={r.id}><label>{r.name} → <select value={choices.cast[r.id]} onChange={e=>setChoices({...choices,cast:{...choices.cast,[r.id]:e.target.value}})}>
          <option value="">Choose a character</option>
          {preview.cast.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label></div>)}
        <details><summary>Emotional direction · {choices.beats.length} beats
          {preview.localizeProgression || preview.beats.some(b=>b.localize.length>0) ? " · Review source-specific details" : ""}</summary>
          <label>Chapter progression<textarea value={choices.progression} onChange={e=>setChoices({...choices,progression:e.target.value})}/></label>
          {choices.beats.map((b,i)=><details key={i}><summary>{b.verseRef}{b.localize.length?" · Adapt for this language":""}</summary>
            {(["experience","response","intensity","means","progression","limitations"] as const).map(k=>
              <label key={k}>{k}{b.localize.includes(k)?" · Adapt":""}<textarea value={b[k]} onChange={e=>setChoices({...choices,beats:choices.beats.map((v,j)=>j===i?{...v,[k]:e.target.value}:v)})}/></label>)}
          </details>)}
        </details>
        {preview.shots.map(s=>{
          const off=choices.offscreen.includes(s.id);
          const name=(id:string)=>preview.cast.find(c=>c.id===id)?.name??"Unassigned";
          const speaker=s.speaker?choices.cast[s.speaker]:null;
          const intervals=s.intervals.filter(a=>speaker && a.speakerId===speaker);
          const timing=choices.bindings?.[s.id];
          const setTiming=(value:typeof timing)=>{
            const bindings={...choices.bindings};
            if(value) bindings[s.id]=value;
            else delete bindings[s.id];
            setChoices({...choices,bindings});
          };
          return <details key={s.id}><summary>{s.label} · {s.verseRef} · {s.framing} {s.speaker&&!off?" · visible speech":""}
            {s.localize?" · Adapt direction":""}{s.speaker&&!off&&!intervals.length?" · Check speaker":""}</summary>
            <blockquote>{s.text}</blockquote>
            <p>{s.roles.map(r=>name(choices.cast[r]!)).join(", ")} · {s.cameraMovement}</p>
            <p>{s.intervals.map(a=>`${a.startMs/1000}–${a.endMs/1000}s ${a.speakerId?name(a.speakerId):""}`).join(" · ")}</p>
            <label>Action<textarea rows={4} value={choices.actions[s.id]} onChange={e=>setChoices({...choices,actions:{...choices.actions,[s.id]:e.target.value}})}/></label>
            {s.speaker && <label><input type="checkbox" checked={off} onChange={()=>setChoices({...choices,offscreen:off?choices.offscreen.filter(id=>id!==s.id):[...choices.offscreen,s.id]})}/>Keep speech offscreen for this shot</label>}
            {s.speaker && !off && intervals.length>0 && <>
              <label>Approved speaking interval for {name(speaker!)}
                <select value={timing?.segment??""} onChange={e=>{
                  const a=intervals.find(i=>i.id===e.target.value);
                  setTiming(a?{segment:a.id,startMs:a.startMs,endMs:a.endMs,evidence:""}:undefined);
                }}>
                  <option value="">Leave unbound</option>
                  {intervals.map(a=><option key={a.id} value={a.id}>{a.startMs}–{a.endMs} ms</option>)}
                </select>
              </label>
              {timing && <>
                <label>Start in ms <input type="number" value={timing.startMs} onChange={e=>setTiming({...timing,startMs:Number(e.target.value)})}/></label>
                <label>End in ms <input type="number" value={timing.endMs} onChange={e=>setTiming({...timing,endMs:Number(e.target.value)})}/></label>
                <label>Timing evidence <input value={timing.evidence} onChange={e=>setTiming({...timing,evidence:e.target.value})}/></label>
              </>}
            </>}
          </details>;
        })}
        <button disabled={!!preview.hold || Object.values(choices.cast).some(v=>!v)} onClick={()=>act("plan-sources/"+encodeURIComponent(preview.origin.id),{...choices,approved:true})}>
          Approve target cast and adapted plan
        </button>
      </>}
    </>}
  </fieldset>;
}

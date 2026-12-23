import { useEffect, useRef, useState } from "react";
import { ProductionCrew } from "./ProductionCrew";
import { ProductionView } from "./ProductionView";
import { ChapterInventory } from "./ChapterInventory";
import { playbackGroup } from "./producer-timeline";
import { MediaLibrary } from "./MediaLibrary";
import { BoundedIntervalAudio } from "./BoundedIntervalAudio";
import { ContinuousSpeechReview } from "./ContinuousSpeechReview";
import { ChapterEndingPlanView, type ChapterEndingPlan } from "./ChapterEndingPlanView";

interface Project {
  id: string;
  language: string;
  book: string;
  chapter: number;
  stage: string;
  status: string;
}

interface Character {
  id: string;
  name: string;
  scope_kind: string;
  scope_book: string | null;
  scope_chapter: number | null;
  canon_status: string;
  region: string;
  version_label: string | null;
  version_status: string | null;
  voice_provider: string | null;
  voice_id: string | null;
  spoken_segment_count: number;
}

interface Voice {
  voiceId: string;
  name: string;
  category: string | null;
  labels: Record<string, string>;
  description: string | null;
  previewUrl: string | null;
}

interface CastMasterSegment {
  id: string;
  source_path: string;
  verse_ref: string | null;
  speaker_name: string | null;
  start_ms: number;
  end_ms: number;
}
interface SourceSegment { id:string; source_path:string; start_ms:number; end_ms:number; verse_ref:string|null; automatedVerseRef?:string|null; alignmentStatus?:string; alignmentMethod?:string; textMatchScore?:number|null; assignedText?:string; editorialTitle?:string; crossReferenceText?:string; editorialNextVerseRef?:string|null; reviewerName?:string; }

interface VoicingResult {
  ok: boolean;
  reasoning: string;
  generated: number;
  reused: number;
  passthrough: number;
  skippedNoVoice: number;
}

interface CastingResult {
  ok: boolean;
  reasoning: string;
}

interface MediaGenerationResult {
  ok: boolean;
  reasoning: string;
}
interface ImageGenerationCost { scene_sequence:number; shot_sequence:number; shot_id:string; attempt_id:string; provider:string; model:string; operation:string; status:string; cost_usd:number; created_at:number; }
interface ImageGenerationCosts { attempts:ImageGenerationCost[]; totalUsd:number; }
interface VideoGenerationCosts { attempts:ImageGenerationCost[]; totalUsd:number; }

interface PipelineRunResult {
  stoppedAt?: string;
  results: Array<{ stage: string; ok: boolean; reasoning: string }>;
}
interface CanonReadiness { planned: boolean; allApproved: boolean; needed: Array<{ id: string; name: string; canon_status: string; has_approved_version: number }>; gaps: Array<{ id: string; name: string; canon_status: string; has_approved_version: number }>; }

interface Shot {
  id: string;
  sequence: number;
  action: string;
  status: string;
  characters: string | null;
  verse_ref: string | null;
  framing: string | null;
  camera_movement: string | null;
  needs_lip_sync: number;
  dialogue_character: string | null;
  coverage_plan: string;
  coverage_notes: string | null;
  keyframe_path: string | null;
  caption_warning?: string | null;
  latest_human_note: string | null;
  latest_human_note_resolved: number | null;
  latest_qc_note: string | null;
  latest_qc_created_at: number | null;
  latest_generation_status: string | null;
  reuse_candidate_notes?: string | null;
}

interface SceneWithShots {
  id: string;
  sequence: number;
  verse_start: string;
  verse_end: string;
  summary: string | null;
  reasoning: string | null;
  lighting_continuity: string | null;
  englishText: string | null;
  shots: Shot[];
}

interface ChapterIntroPlan {
  titleCard: { title: string; language: string; durationMs: number; audio: string };
  shots: Array<{ role: string; description: string; reason: string; evidence: string; durationMs: number; endpointRule: string; audio: string }>;
  sourceClockStartMs: number;
  reasoning: string;
  status: "proposed" | "needs_review";
  reviewNotes: string[];
}

const QC_STATUS_LABELS: Record<string, string> = {
  accepted: "✓ QC passed",
  retry_same: "⟳ QC: flagged for retry",
  retry_modified: "⟳ QC: flagged, needs a revised prompt",
  escalate: "⚠ QC: escalated (Critic found a severe issue)",
  hold_for_review: "⚑ QC: held for human review"
};

function CaptionReview({projectId,shotId,warning}:{projectId:string;shotId:string;warning:string}) {
  const {attemptId,path,note}=JSON.parse(warning);
  const [cleared,setCleared]=useState(false);
  const [error,setError]=useState("");
  async function markClean(){
    try {
      await api(`/projects/${projectId}/shots/${shotId}/caption-review`,{method:"POST",body:JSON.stringify({attemptId,reviewedClean:true})});
      setCleared(true);
    } catch(e){setError((e as Error).message)}
  }
  if(cleared)return <p>Warning cleared. The take still needs normal approval.</p>;
  return <div>
    <p role="alert">{note} If lettering is visible, leave the warning open and use the 1.5 backup after reconciling the charge.</p>
    <video controls preload="metadata" width="480" style={{maxWidth:"100%"}} src={`/media/${path}`}/>
    <p><button type="button" onClick={()=>void markClean()}>I checked this take and found no captions</button></p>
    {error && <p role="alert">{error}</p>}
  </div>;
}

function ShotPerformance({projectId,shotId}:{projectId:string;shotId:string}) {
  const [level,setLevel] = useState<number>();
  const [message,setMessage] = useState("");
  const [saving,setSaving] = useState(false);
  const path = `/projects/${projectId}/shots/${shotId}`;
  useEffect(()=>{
    let active=true;
    api<{direction:{performanceLevel?:number}|null}>(path+"/avatar-direction").then(({direction})=>{
      if(active)setLevel(direction?.performanceLevel ?? (direction ? 0 : 3));
    }).catch(e=>{if(active)setMessage(e.message)});
    return ()=>{active=false};
  },[path]);
  async function save(next:number) {
    setSaving(true);
    try {
      await api(path+"/performance-level",{method:"POST",body:JSON.stringify({level:next,idempotencyKey:crypto.randomUUID()})});
      setLevel(next);
      setMessage("Saved for the next render. Existing takes are unchanged.");
    } catch(e) {setMessage((e as Error).message)}
    finally {setSaving(false)}
  }
  return <div className="hint">
    <label>LongCat performance{" "}
      <select value={level ?? 0} disabled={level===undefined || saving} onChange={e=>void save(Number(e.target.value))}>
        <option disabled value={0}>Saved direction</option>
        {["Tender","Gentle","Conversational","Firm","Forceful"].map((name,i)=>
          <option key={name} value={i+1}>{i+1} - {name}</option>)}
      </select>
    </label>{" "}<span role="status">{saving ? "Saving..." : message}</span>
  </div>;
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request to ${path} failed (${res.status}).`);
  }
  return res.json() as Promise<T>;
}

export default function App() {
  const [studioPage,setStudioPage] = useState<"inventory"|"console">("inventory");
  const [inspectShotId,setInspectShotId] = useState<string|null>(null);
  const [workspaceTool, setWorkspaceTool] = useState<string | null>(null);
  const toolsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!workspaceTool) return;
    const previous = document.activeElement as HTMLElement | null;
    const drawer = toolsRef.current;
    drawer?.querySelector<HTMLButtonElement>("button")?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setWorkspaceTool(null);
      if (event.key !== "Tab" || !drawer) return;
      const focusable = [...drawer.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]')].filter(element => element.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown",keydown);
    return () => { document.removeEventListener("keydown",keydown); drawer?.querySelectorAll<HTMLMediaElement>("audio,video").forEach(media=>media.pause()); previous?.focus(); };
  },[workspaceTool]);
  useEffect(()=> {
    const play=(event:Event)=> {if(event.target instanceof HTMLMediaElement) playbackGroup(event.target,document.querySelectorAll<HTMLMediaElement>("audio,video"));};
    document.addEventListener("play",play,true); return ()=>document.removeEventListener("play",play,true);
  },[]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ language: "hatam", book: "mark", chapter: 2 });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const selectedProjectRef = useRef<string | null>(null);
  const selectionEpochRef = useRef(0);

  const [voices, setVoices] = useState<Voice[]>([]);
  const [voicesError, setVoicesError] = useState<string | null>(null);
  const [pendingSelection, setPendingSelection] = useState<Record<string, string>>({});

  const [castMasterSegments, setCastMasterSegments] = useState<CastMasterSegment[]>([]);
  const [castMasterError, setCastMasterError] = useState<string | null>(null);
  const [castMasterBusy, setCastMasterBusy] = useState(false);
  const [castMasterResult, setCastMasterResult] = useState<VoicingResult | null>(null);

  const [scenesWithShots, setScenesWithShots] = useState<SceneWithShots[]>([]);
  const [introPlan, setIntroPlan] = useState<ChapterIntroPlan | null>(null);
  const [endingPlan, setEndingPlan] = useState<ChapterEndingPlan | null>(null);
  const [castingError, setCastingError] = useState<string | null>(null);
  const [castingBusy, setCastingBusy] = useState(false);
  const [castingResult, setCastingResult] = useState<CastingResult | null>(null);
  const [mediaGenError, setMediaGenError] = useState<string | null>(null);
  const [mediaGenBusy, setMediaGenBusy] = useState(false);
  const [chapterMotion, setChapterMotion] = useState("");
  const [videoBackend, setVideoBackend] = useState("");
  const [mediaGenResult, setMediaGenResult] = useState<MediaGenerationResult | null>(null);
  const [imageGenerationCosts, setImageGenerationCosts] = useState<ImageGenerationCosts | null>(null);
  const [videoGenerationCosts, setVideoGenerationCosts] = useState<VideoGenerationCosts | null>(null);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState(false);

  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [reviewBusyShotId, setReviewBusyShotId] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [zoomedKeyframe, setZoomedKeyframe] = useState<{ path: string; label: string } | null>(null);
  const [pipelineBusy, setPipelineBusy] = useState(false);
  const [backup,setBackup] = useState(false);
  const [colabLimit, setColabLimit] = useState("");
  const [modalGpu, setModalGpu] = useState<"" | "A100-80GB" | "H100" | "colab" | "packet">("");
  const [pipelineResult, setPipelineResult] = useState<PipelineRunResult | null>(null);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [canonReadiness, setCanonReadiness] = useState<CanonReadiness | null>(null);
  const [sourceSegments, setSourceSegments] = useState<SourceSegment[]>([]);
  const [listeningReview, setListeningReview] = useState<{projectId:string;available:boolean}|null>(null);

  async function refresh() {
    try {
      const [{ projects }, { characters }] = await Promise.all([
        api<{ projects: Project[] }>("/projects"),
        api<{ characters: Character[] }>("/characters")
      ]);
      setProjects(projects);
      if (!selectedProjectRef.current || !projects.some((project) => project.id === selectedProjectRef.current)) { selectedProjectRef.current = projects[0]?.id ?? null; setSelectedProjectId(selectedProjectRef.current); }
      setCharacters(characters);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
    api<{ voices: Voice[] }>("/voices")
      .then(({ voices }) => setVoices(voices))
      .catch((err) => setVoicesError((err as Error).message));
  }, []);

  // Pre-select Brian for Jesus (Dan's existing decision) once both the
  // voice list and character list are in, so it's a one-click Approve
  // rather than making him find it in a long dropdown every time.
  const speakingCharacters = characters.filter((c) => c.spoken_segment_count > 0);

  useEffect(() => {
    if (voices.length === 0 || characters.length === 0) return;
    const jesus = characters.find((c) => c.name.toLowerCase() === "jesus" && !c.voice_id);
    const brian = voices.find((v) => v.name.toLowerCase() === "brian");
    if (jesus && brian && !pendingSelection[jesus.id]) {
      setPendingSelection((prev) => ({ ...prev, [jesus.id]: brian.voiceId }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voices, characters]);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    try {
      const { project } = await api<{project:Project}>("/projects", { method: "POST", body: JSON.stringify(form) });
      await refresh();
      selectProject(project.id);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function approveVoice(characterId: string, voiceId: string) {
    try {
      await api(`/characters/${characterId}/voice`, {
        method: "PATCH",
        body: JSON.stringify({ voiceProvider: "elevenlabs", voiceId })
      });
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const activeProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0] ?? null;
  function selectProject(id: string) {
    setStudioPage("console"); setInspectShotId(null);
    // Opening the current workspace is navigation, not a chapter switch.
    // Invalidating its epoch here would strand the existing polling effect
    // (which is keyed by chapter ID) and clear the producer's loaded controls.
    if(selectedProjectRef.current===id)return;
    setChapterMotion(""); setVideoBackend(""); setModalGpu(""); setBackup(false); setColabLimit("");
    selectionEpochRef.current++; selectedProjectRef.current = id; setSelectedProjectId(id); setScenesWithShots([]); setIntroPlan(null); setEndingPlan(null); setCastMasterSegments([]); setReviewDrafts({}); setReviewError(null); setCastingResult(null); setCastingError(null); setMediaGenResult(null); setMediaGenError(null); setImageGenerationCosts(null); setVideoGenerationCosts(null); setCastMasterResult(null); setCastMasterError(null); setCastingBusy(false); setMediaGenBusy(false); setCastMasterBusy(false); setReviewBusyShotId(null); setZoomedKeyframe(null); setPipelineBusy(false); setPipelineResult(null); setPipelineError(null); setCanonReadiness(null);
  }

  async function startChapterPreparation() {
    if (!activeProject || pipelineBusy) return;
    const projectId = activeProject.id, epoch = selectionEpochRef.current;
    setPipelineBusy(true); setPipelineResult(null); setPipelineError(null);
    try {
      const result = await api<PipelineRunResult>(`/projects/${projectId}/run`, {
        method: "POST",
        ...(chapterMotion || modalGpu || backup ? { body: JSON.stringify({
          ...(chapterMotion ? {videoProvider:chapterMotion} : {}),
          ...(modalGpu === "packet" ? {lipSyncProvider:"packet"}
          : modalGpu === "colab" ? { lipSyncProvider: "colab", colabLimitCU: Number(colabLimit) }
          : modalGpu || backup ? { lipSyncProvider: "modal", modalGpu: modalGpu || "H100", ...(backup ? {modalVersion:"1.5"} : {}) } : {})
        }) } : {}),
      });
      if (selectedProjectRef.current !== projectId || selectionEpochRef.current !== epoch) return;
      setPipelineResult(result);
      await refresh();
      await Promise.all([loadShots(projectId), loadCastMaster(projectId), loadCanonReadiness(projectId)]);
    } catch (err) {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setPipelineError((err as Error).message);
    } finally {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setPipelineBusy(false);
    }
  }

  async function loadCastMaster(projectId: string) {
    try {
      const { segments } = await api<{ segments: CastMasterSegment[] }>(
        `/projects/${projectId}/audio-segments?layer=composite_cast_master`
      );
      if (selectedProjectRef.current === projectId) setCastMasterSegments(segments);
    } catch (err) {
      if (selectedProjectRef.current === projectId) setCastMasterError((err as Error).message);
    }
  }

  useEffect(() => {
    if (activeProject) {
      loadCastMaster(activeProject.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProject?.id]);

  async function loadCanonReadiness(projectId: string) {
    try {
      const result = await api<CanonReadiness>(`/projects/${projectId}/canon-readiness`);
      if (selectedProjectRef.current === projectId) setCanonReadiness(result);
    } catch {
      if (selectedProjectRef.current === projectId) setCanonReadiness(null);
    }
  }

  async function loadSourceSegments(projectId: string) {
    try { const result=await api<{segments:SourceSegment[];sourceListeningReviewAvailable?:boolean}>(`/projects/${projectId}/audio-segments?layer=original_reading`); if(selectedProjectRef.current===projectId) {setSourceSegments(result.segments);setListeningReview({projectId,available:result.sourceListeningReviewAvailable===true});} }
    catch { if(selectedProjectRef.current===projectId) {setSourceSegments([]);setListeningReview({projectId,available:false});} }
  }

  async function loadImageGenerationCosts(projectId: string) {
    try { const result=await api<ImageGenerationCosts>(`/projects/${projectId}/image-generation-costs`); if(selectedProjectRef.current===projectId) setImageGenerationCosts(result); }
    catch { if(selectedProjectRef.current===projectId) setImageGenerationCosts(null); }
  }
  async function loadVideoGenerationCosts(projectId: string) {
    try { const result=await api<VideoGenerationCosts>(`/projects/${projectId}/video-generation-costs`); if(selectedProjectRef.current===projectId) setVideoGenerationCosts(result); }
    catch { if(selectedProjectRef.current===projectId) setVideoGenerationCosts(null); }
  }

  useEffect(() => { if (activeProject) void loadCanonReadiness(activeProject.id); }, [activeProject?.id]);
  useEffect(() => { if (activeProject) void loadSourceSegments(activeProject.id); }, [activeProject?.id]);
  useEffect(() => { if (activeProject) void loadImageGenerationCosts(activeProject.id); }, [activeProject?.id]);
  useEffect(() => { if (activeProject) void loadVideoGenerationCosts(activeProject.id); }, [activeProject?.id]);

  async function generateCastMaster() {
    if (!activeProject) return;
    const projectId = activeProject.id, epoch = selectionEpochRef.current;
    setCastMasterBusy(true);
    setCastMasterError(null);
    setCastMasterResult(null);
    try {
      const result = await api<VoicingResult>(`/projects/${projectId}/voicing`, { method: "POST" });
      if (selectedProjectRef.current !== projectId || selectionEpochRef.current !== epoch) return;
      setCastMasterResult(result);
      if (!result.ok) {
        setCastMasterError(result.reasoning);
      }
      await loadCastMaster(projectId);
    } catch (err) {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setCastMasterError((err as Error).message);
    } finally {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setCastMasterBusy(false);
    }
  }

  async function loadShots(projectId: string) {
    try {
      const { scenes, introPlan, endingPlan } = await api<{ scenes: SceneWithShots[]; introPlan: ChapterIntroPlan | null; endingPlan: ChapterEndingPlan | null }>(`/projects/${projectId}/shots`);
      if (selectedProjectRef.current === projectId) { setScenesWithShots(scenes); setIntroPlan(introPlan); setEndingPlan(endingPlan); }
    } catch (err) {
      if (selectedProjectRef.current === projectId) setCastingError((err as Error).message);
    }
  }

  useEffect(() => {
    if (!activeProject) return;
    const projectId = activeProject.id, epoch = selectionEpochRef.current;
    let open = true, timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      const results = await Promise.allSettled([
        api<{ scenes: SceneWithShots[]; introPlan: ChapterIntroPlan | null; endingPlan: ChapterEndingPlan | null }>(`/projects/${projectId}/shots`),
        api<{ segments: CastMasterSegment[] }>(`/projects/${projectId}/audio-segments?layer=composite_cast_master`),
        api<{ projects: Project[] }>("/projects")
      ]);
      if (!open || selectedProjectRef.current !== projectId || selectionEpochRef.current !== epoch) return;
      const [shots, cast, projectList] = results;
      if (shots.status === "fulfilled") { setScenesWithShots(shots.value.scenes); setIntroPlan(shots.value.introPlan); setEndingPlan(shots.value.endingPlan); }
      if (cast.status === "fulfilled") setCastMasterSegments(cast.value.segments);
      if (projectList.status === "fulfilled") setProjects(projectList.value.projects);
      timer = setTimeout(() => void load(), 5000);
    };
    void load();
    return () => { open = false; clearTimeout(timer); };
  }, [activeProject?.id]);

  async function submitShotReview(shotId: string, decision: "approved" | "flagged") {
    if (!activeProject) return;
    const comment = (reviewDrafts[shotId] ?? "").trim();
    if (decision === "flagged" && comment.length === 0) {
      setReviewError("Add a comment before flagging a shot.");
      return;
    }
    setReviewBusyShotId(shotId);
    setReviewError(null);
    try {
      await api(`/projects/${activeProject.id}/shots/${shotId}/review`, {
        method: "POST",
        body: JSON.stringify({ decision, comment: comment.length > 0 ? comment : undefined })
      });
      setReviewDrafts((prev) => ({ ...prev, [shotId]: "" }));
      await loadShots(activeProject.id);
    } catch (err) {
      setReviewError((err as Error).message);
    } finally {
      setReviewBusyShotId(null);
    }
  }

  async function generateCasting() {
    if (!activeProject) return;
    const projectId = activeProject.id, epoch = selectionEpochRef.current;
    setCastingBusy(true);
    setCastingError(null);
    setCastingResult(null);
    try {
      const result = await api<CastingResult>(`/projects/${projectId}/casting`, { method: "POST" });
      if (selectedProjectRef.current !== projectId || selectionEpochRef.current !== epoch) return;
      setCastingResult(result);
      if (!result.ok) {
        setCastingError(result.reasoning);
      }
      await Promise.all([loadShots(projectId), loadCanonReadiness(projectId)]);
    } catch (err) {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setCastingError((err as Error).message);
    } finally {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setCastingBusy(false);
    }
  }

  async function generateMedia() {
    if (!activeProject) return;
    const projectId = activeProject.id, epoch = selectionEpochRef.current;
    setMediaGenBusy(true);
    setMediaGenError(null);
    setMediaGenResult(null);
    try {
      const result = await api<MediaGenerationResult>(`/projects/${projectId}/media-generation`, {
        method: "POST", body: JSON.stringify(videoBackend ? { provider: videoBackend } : {})
      });
      if (selectedProjectRef.current !== projectId || selectionEpochRef.current !== epoch) return;
      setMediaGenResult(result);
      if (!result.ok) {
        setMediaGenError(result.reasoning);
      }
      await Promise.all([loadShots(projectId), loadImageGenerationCosts(projectId), loadVideoGenerationCosts(projectId)]);
    } catch (err) {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setMediaGenError((err as Error).message);
    } finally {
      if (selectedProjectRef.current === projectId && selectionEpochRef.current === epoch) setMediaGenBusy(false);
    }
  }

  return (
    <main className="studio-shell">
      <header className="studio-titlebar"><div className="studio-brand"><span className="studio-logo">H<span>W</span></span><strong>HeartWord <small>STUDIO</small></strong></div>
        <label className="chapter-picker">Workspace <select aria-label="Open chapter" value={activeProject?.id ?? ""} onChange={event => selectProject(event.target.value)}>{!projects.length && <option value="">No chapter open</option>}{projects.map(project => <option key={project.id} value={project.id}>{project.language} / {project.book} {project.chapter}</option>)}</select></label>
        <button onClick={() => setStudioPage(studioPage === "inventory" ? "console" : "inventory")}>{studioPage === "inventory" ? "Producer console" : "Chapter inventory"}</button><button onClick={() => setWorkspaceTool("chapter")}>Open / create…</button><span className="studio-local">LOCAL PRODUCTION RECORDS</span>
      </header>

      {error && <p className="error">{error}</p>}

      {studioPage === "inventory" ? <ChapterInventory projectId={activeProject?.id??null} paused={Boolean(workspaceTool)} onOpenProject={(id,shotId)=>{selectProject(id);setInspectShotId(shotId??null);}} onCreateWorkspace={async identity=>{const {project}=await api<{project:Project}>("/projects",{method:"POST",body:JSON.stringify(identity)});await refresh();selectProject(project.id);}} /> : activeProject ? <ProductionView key={`producer-${activeProject.id}`} projectId={activeProject.id} initialShotId={inspectShotId} onOpenTool={setWorkspaceTool} suspended={Boolean(workspaceTool)} /> : <div className="console-welcome"><h1>HeartWord Studio</h1><p>Open a language, book and chapter to inspect its production.</p><button onClick={() => setWorkspaceTool("chapter")}>Open chapter workspace</button></div>}
      <div className="workspace-scrim" hidden={!workspaceTool} onClick={() => setWorkspaceTool(null)} />
      <aside ref={toolsRef} className="workspace-tools" data-tool={workspaceTool ?? ""} hidden={!workspaceTool} role={workspaceTool ? "dialog" : undefined} aria-modal={workspaceTool ? true : undefined} aria-label="Chapter tools">
        <header className="workspace-tools-heading"><strong>Chapter tools · {workspaceTool}</strong><button autoFocus onClick={() => setWorkspaceTool(null)}>Return to console ×</button></header>
      <section data-tool-panel="chapter">
        <h2>Projects</h2>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => selectProject(p.id)} aria-pressed={activeProject?.id === p.id}>Open {p.language} / {p.book} {p.chapter}</button> — stage: {p.stage}, status: {p.status}
            </li>
          ))}
          {projects.length === 0 && <li className="empty">No projects yet.</li>}
        </ul>

        <form onSubmit={createProject}>
          <input
            aria-label="language"
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
          />
          <input
            aria-label="book"
            value={form.book}
            onChange={(e) => setForm({ ...form, book: e.target.value })}
          />
          <input
            aria-label="chapter"
            type="number"
            value={form.chapter}
            onChange={(e) => setForm({ ...form, chapter: Number(e.target.value) })}
          />
          <button type="submit">Create or open chapter workspace</button>
        </form>
        {activeProject && <p className="hint">Open workspace: {activeProject.language} / {activeProject.book} {activeProject.chapter}. A new chapter begins empty and never inherits another chapter’s shots, takes, timing, or provider work.</p>}
      </section>

      <section data-tool-panel="source">
        <h2>Chapter preparation</h2>
        {!activeProject && <p className="empty">Open a chapter workspace first.</p>}
        {activeProject && <>
          <p className="hint">Start with the verified chapter inputs. HeartWord will stop here when source alignment or another required producer review is needed; it does not skip those safeguards.</p>
          <label>Scene motion{" "}
            <select value={chapterMotion} onChange={event=>setChapterMotion(event.target.value)} disabled={pipelineBusy}>
              <option value="">Studio default</option>
              <option value="ltx">LTX local</option>
              <option value="packet">Packet.ai · LTX 2.5 (paid, $0.75 reserved per take)</option>
            </select>
          </label>{" "}
          <label>
            Lip-sync provider{" "}
            <select value={modalGpu} onChange={(event) => { setModalGpu(event.target.value as typeof modalGpu); setBackup(false); }} disabled={pipelineBusy}>
              <option value="">Studio default (Modal 1.6 unless configured)</option>
              <option value="H100">Modal LongCat · H100 (default)</option>
              <option value="A100-80GB">Modal LongCat · A100 80 GB</option>
              <option value="packet">Packet.ai · LongCat 1.6 (paid)</option>
              <option value="colab">Colab LongCat 1.6 · G4 then A100 80 GB</option>
            </select>
          </label>{" "}
          {modalGpu === "packet" ? <p>Each pending speaking shot uses a paid GPU. HeartWord reserves $1.50 per take against the film budget.</p> : modalGpu === "colab" ? <>
            <label>Colab compute units for this run <input type="number" min="2.34" step="any" value={colabLimit}
              disabled={pipelineBusy} onChange={e => setColabLimit(e.target.value)} /></label>
            <p className="hint">Sends the approved speaking image, speech and prompt to Colab. Allow at least 2.34 CU for startup and cleanup. Shots and retries share the limit. Usage can post late.</p>
          </> : <label><input type="checkbox" checked={backup} onChange={e=>setBackup(e.target.checked)} disabled={pipelineBusy}/> Use LongCat 1.5 backup on Modal</label>}{" "}
          <button type="button" onClick={() => void startChapterPreparation()} disabled={pipelineBusy || (modalGpu === "colab" && !(Number(colabLimit) >= 2.34))}>
            {pipelineBusy ? "Preparing chapter…" : "Start ingestion and chapter preparation"}
          </button>
          {pipelineError && <p className="error">{pipelineError}</p>}
          {pipelineResult && <div aria-live="polite">
            <p className={pipelineResult.stoppedAt ? "hint" : "approved"}>
              {pipelineResult.stoppedAt ? `Preparation paused at ${pipelineResult.stoppedAt.replaceAll("_", " ")}. Review the reason below before continuing.` : "Chapter preparation completed."}
            </p>
            <ol>{pipelineResult.results.map((result) => <li key={result.stage}><strong>{result.stage.replaceAll("_", " ")}</strong> — {result.reasoning}</li>)}</ol>
          </div>}
          {listeningReview?.projectId===activeProject.id && listeningReview.available && <p><a href={`/api/projects/${activeProject.id}/source-listening-review`} target="_blank" rel="noreferrer">Source listening clips — adjust to 0.01 s and verify each window</a></p>}
          {sourceSegments.length > 0 && <ContinuousSpeechReview key={activeProject.id} projectId={activeProject.id} intervals={sourceSegments} characters={characters} onSaved={() => void loadSourceSegments(activeProject.id)} />}
          {sourceSegments.length > 0 && <details><summary>Source alignment intervals — listen to anything marked uncertain</summary><ul>{sourceSegments.map(segment => <li key={segment.id}><code>{(segment.start_ms/1000).toFixed(2)}–{(segment.end_ms/1000).toFixed(2)}s</code> · {segment.verse_ref ?? (segment.editorialTitle ? "editorial material" : "unassigned")} · {segment.alignmentStatus ?? "Legacy alignment — detailed evidence not recorded"}{segment.reviewerName ? ` · reviewed by ${segment.reviewerName}` : ""}{segment.assignedText ? ` · ${segment.assignedText}` : ""}{segment.editorialTitle ? ` · title: ${segment.editorialTitle}` : ""}{segment.crossReferenceText ? ` · references: (${segment.crossReferenceText})` : ""}{segment.editorialNextVerseRef ? ` · next Scripture begins ${segment.editorialNextVerseRef}` : ""}{segment.automatedVerseRef ? ` · automated span was ${segment.automatedVerseRef}` : ""}{segment.textMatchScore !== null && segment.textMatchScore !== undefined ? ` · local text-match score ${segment.textMatchScore}/100` : ""}<br /><BoundedIntervalAudio src={`/media/${segment.source_path}`} startMs={segment.start_ms} endMs={segment.end_ms} /></li>)}</ul></details>}
        </>}
      </section>

      <details data-tool-panel="canon" key={activeProject?.id ?? "no-project"} open={Boolean(canonReadiness?.planned && !canonReadiness.allApproved)}>
        <summary>{canonReadiness?.allApproved ? "All identified chapter characters are approved." : canonReadiness?.planned ? `Character canon needs attention: ${canonReadiness.gaps.length} gap${canonReadiness.gaps.length === 1 ? "" : "s"}.` : "Character canon — needs will be checked after storyboard planning."}</summary>
      <section>
        <h2>Character canon</h2>
        {canonReadiness?.planned && !canonReadiness.allApproved && <p className="error">Resolve before media generation: {canonReadiness.gaps.map(character => `${character.name}${character.canon_status !== "approved" ? " is not approved" : " has no approved version"}`).join("; ")}.</p>}
        {canonReadiness?.allApproved && <p className="approved">All characters identified by this chapter's planned shots have an approved canon record and version.</p>}
        {!canonReadiness?.planned && <p className="hint">No storyboard cast is recorded for this chapter yet. This list remains available, but it does not establish chapter readiness.</p>}
        <ul>
          {characters.map((c) => (
            <li key={c.id}>
              {c.name} — {c.canon_status} ({c.region}
              {c.scope_chapter ? `, ${c.scope_book} ${c.scope_chapter}` : ""})
              {c.voice_provider ? ` — voice: ${c.voice_provider}` : ""}
            </li>
          ))}
          {characters.length === 0 && (
            <li className="empty">No characters yet — run `npm run db:seed-characters`.</li>
          )}
        </ul>
      </section>
      </details>

      <section data-tool-panel="production">
        <h2>Casting &amp; direction</h2>
        <p className="hint">
          Reuse an approved storyboard for another language or create one from the chapter’s reference text.
          A new crew plan uses paid calls. Previewing and adapting an approved plan is local.
        </p>
        {!activeProject && <p className="empty">No project yet — create one above first.</p>}
        {activeProject && (
          <>
            <ProductionCrew key={activeProject.id} projectId={activeProject.id} onUpdated={() => void loadShots(activeProject.id)} />
            {castingResult && <p>{castingResult.reasoning}</p>}
            {castingError && <p className="error">{castingError}</p>}
            {introPlan && <div className="scene-block">
              <h3>Chapter opening — {introPlan.status.replaceAll("_", " ")}</h3>
              <p>{introPlan.titleCard.title} · {introPlan.titleCard.language} title card ({(introPlan.titleCard.durationMs / 1000).toFixed(1)}s), then {introPlan.shots.length} pre-story location shot{introPlan.shots.length === 1 ? "" : "s"}. Natural location ambience; source recording begins at {(introPlan.sourceClockStartMs / 1000).toFixed(1)}s.</p>
              <p className="hint">{introPlan.reasoning}</p>
              {introPlan.reviewNotes.map((note, index) => <p className="error" key={index}>{note}</p>)}
              <ol>{introPlan.shots.map((shot, index) => <li key={index}><strong>{shot.role}</strong> ({(shot.durationMs / 1000).toFixed(1)}s) — {shot.description} Purpose: {shot.reason} Evidence: “{shot.evidence}”. {shot.endpointRule === "match_adjacent_frames" ? "Match its first/last frames to the adjacent shots. " : ""}Media is not assigned; reuse requires target-shot review.</li>)}</ol>
            </div>}
            {scenesWithShots.map((scene) => (
              <div key={scene.id} className="scene-block">
                <h3>
                  Scene {scene.sequence}: {scene.verse_start}–{scene.verse_end}
                </h3>
                {scene.englishText && (
                  <blockquote style={{ margin: "4px 0", padding: "8px 12px", borderLeft: "3px solid #999" }}>
                    {scene.englishText}
                  </blockquote>
                )}
                {scene.reasoning && <p className="hint">{scene.reasoning}</p>}
                {scene.lighting_continuity && (
                  <p className="hint">
                    <em>Lighting/continuity:</em> {scene.lighting_continuity}
                  </p>
                )}
                <ul>
                  {scene.shots.map((shot) => (
                    <li key={shot.id}>
                      <strong>Shot {shot.sequence}</strong> ({shot.characters ?? "no characters"}) — {shot.action}
                      {(shot.framing || shot.camera_movement) && (
                        <span className="hint">
                          {" "}
                          [{shot.framing ?? "framing?"}, {shot.camera_movement ?? "movement?"}
                          {shot.needs_lip_sync ? `, lip-sync: ${shot.dialogue_character ?? "?"}` : ""}]
                        </span>
                      )}
                      {!!shot.needs_lip_sync && <ShotPerformance key={activeProject.id+shot.id} projectId={activeProject.id} shotId={shot.id}/>}
                      {shot.caption_warning && <CaptionReview key={shot.caption_warning} projectId={activeProject.id} shotId={shot.id} warning={shot.caption_warning}/>}
                      {shot.verse_ref && <span className="hint"> ({shot.verse_ref})</span>}
                      {shot.coverage_plan === "covered_sequence" && (
                        <p className="hint">Needs covered-sequence coverage: {shot.coverage_notes}</p>
                      )}
                      {shot.reuse_candidate_notes && <p className="hint">Reusable media candidate: {shot.reuse_candidate_notes}</p>}
                      {shot.keyframe_path && (
                        <div className="keyframe-review">
                          <img
                            src={`/media/${shot.keyframe_path}`}
                            loading="lazy"
                            decoding="async"
                            alt={`Generated keyframe for shot ${shot.sequence}`}
                            title="Click to zoom"
                            style={{ maxWidth: 360, display: "block", marginTop: 4, cursor: "zoom-in" }}
                            onClick={() =>
                              setZoomedKeyframe({ path: shot.keyframe_path!, label: `Shot ${shot.sequence} — ${shot.action}` })
                            }
                          />
                          {shot.latest_qc_note && (
                            <details className="qc-review" style={{ marginTop: 4 }}>
                              <summary
                                className={shot.latest_generation_status === "accepted" ? "hint" : "error"}
                                style={{ cursor: "pointer" }}
                              >
                                {QC_STATUS_LABELS[shot.latest_generation_status ?? ""] ?? "QC review available"}
                                {shot.latest_qc_created_at && (
                                  <span className="hint"> — {new Date(shot.latest_qc_created_at).toLocaleString()}</span>
                                )}
                              </summary>
                              <div style={{ whiteSpace: "pre-wrap", maxWidth: 480, fontSize: "0.9em" }}>
                                {shot.latest_qc_note}
                              </div>
                            </details>
                          )}
                          {shot.latest_human_note && (
                            <p className={shot.latest_human_note_resolved ? "hint" : "error"}>
                              {shot.latest_human_note_resolved ? "✓ " : "⚑ "}
                              {shot.latest_human_note}
                            </p>
                          )}
                          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 4 }}>
                            <button
                              type="button"
                              onClick={() => submitShotReview(shot.id, "approved")}
                              disabled={reviewBusyShotId === shot.id}
                            >
                              Approve
                            </button>
                            <textarea
                              aria-label={`Comment on shot ${shot.sequence}`}
                              placeholder="Comment (required to flag)…"
                              rows={2}
                              value={reviewDrafts[shot.id] ?? ""}
                              onChange={(e) => setReviewDrafts((prev) => ({ ...prev, [shot.id]: e.target.value }))}
                            />
                            <button
                              type="button"
                              onClick={() => submitShotReview(shot.id, "flagged")}
                              disabled={reviewBusyShotId === shot.id}
                            >
                              Flag
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                  {scene.shots.length === 0 && <li className="empty">No shots planned yet.</li>}
                </ul>
              </div>
            ))}
            <ChapterEndingPlanView plan={endingPlan} />
            {reviewError && <p className="error">{reviewError}</p>}
          </>
        )}
      </section>

      <section data-tool-panel="media">
        <h2>Media generation</h2>
        <p className="hint">
          Keyframes use the assistant-operated built-in image handoff with approved canon and current planning references.
          Included usage and unreported costs stay visible; no paid image API is silently substituted.
          Reviewed keyframes become video candidates through the selected backend.
        </p>
        {!activeProject && <p className="empty">No project yet — create one above first.</p>}
        {activeProject && (
          <>
            <label>Video backend <select value={videoBackend} onChange={event => setVideoBackend(event.target.value)} disabled={mediaGenBusy}>
              <option value="">Studio default</option><option value="ltx">LTX local</option><option value="packet">Packet.ai · LTX 2.5 (paid, $0.75 reserved per take)</option><option value="veo">Veo</option><option value="kling">Kling</option>
            </select></label>
            <button type="button" onClick={generateMedia} disabled={mediaGenBusy}>
              {mediaGenBusy ? "Generating…" : "Generate media"}
            </button>
            {mediaGenResult && <p>{mediaGenResult.reasoning}</p>}
            {mediaGenError && <p className="error">{mediaGenError}</p>}
            <h3>Image-generation cost</h3>
            <p className="hint">Every retained image-generation attempt is listed, including retries and held candidates. Video and lip-sync costs are not included here.</p>
            {imageGenerationCosts && imageGenerationCosts.attempts.length > 0 ? <table>
              <thead><tr><th>Scene</th><th>Shot</th><th>Image model</th><th>Status</th><th>Cost</th></tr></thead>
              <tbody>{imageGenerationCosts.attempts.map(attempt => <tr key={attempt.attempt_id}><td>Scene {attempt.scene_sequence}</td><td>Shot {attempt.shot_sequence}</td><td>{attempt.model}</td><td>{attempt.status.replaceAll("_", " ")}</td><td>${attempt.cost_usd.toFixed(2)}</td></tr>)}</tbody>
              <tfoot><tr><th colSpan={4}>Total image-generation cost</th><th>${imageGenerationCosts.totalUsd.toFixed(2)}</th></tr></tfoot>
            </table> : <p className="empty">No image-generation attempts recorded for this chapter. Total: $0.00.</p>}
            <h3>Video-generation cost</h3>
            <p className="hint">Every retained draft and final-video attempt is listed, including candidates awaiting automated or producer review.</p>
            {videoGenerationCosts && videoGenerationCosts.attempts.length > 0 ? <table>
              <thead><tr><th>Scene</th><th>Shot</th><th>Video model</th><th>Operation</th><th>Status</th><th>Cost</th></tr></thead>
              <tbody>{videoGenerationCosts.attempts.map(attempt => <tr key={attempt.attempt_id}><td>Scene {attempt.scene_sequence}</td><td>Shot {attempt.shot_sequence}</td><td>{attempt.model}</td><td>{attempt.operation.replaceAll("_", " ")}</td><td>{attempt.status.replaceAll("_", " ")}</td><td>${attempt.cost_usd.toFixed(2)}</td></tr>)}</tbody>
              <tfoot><tr><th colSpan={5}>Total video-generation cost</th><th>${videoGenerationCosts.totalUsd.toFixed(2)}</th></tr></tfoot>
            </table> : <p className="empty">No video-generation attempts recorded for this chapter. Total: $0.00.</p>}
          </>
        )}
      </section>

      <details data-tool-panel="library" open={workspaceTool === "library"} onToggle={(event) => setMediaLibraryOpen((event.currentTarget as HTMLDetailsElement).open)}>
        <summary>Reusable media library</summary>
        {mediaLibraryOpen && <MediaLibrary key={activeProject?.id ?? "no-project"} projectId={activeProject?.id ?? null} targets={scenesWithShots.flatMap(scene => scene.shots.map(shot => ({ id:shot.id, sequence:shot.sequence, action:shot.action })))} />}
      </details>


      <section data-tool-panel="voices">
        <h2>Voice casting</h2>
        <p className="hint">
          Voices come from your ElevenLabs account (needs <code>ELEVENLABS_API_KEY</code> in{" "}
          <code>.env</code>). Pick a voice, listen to the preview, then Approve to save it. Only
          characters with attributed spoken lines in this chapter are listed here.
        </p>
        {voicesError && <p className="error">Couldn't load ElevenLabs voices: {voicesError}</p>}
        <ul>
          {speakingCharacters.map((c) => {
            const selected = pendingSelection[c.id] ?? c.voice_id ?? "";
            const selectedVoice = voices.find((v) => v.voiceId === selected);
            const approvedVoiceName =
              c.voice_id && voices.find((v) => v.voiceId === c.voice_id)?.name;

            return (
              <li key={c.id} className="voice-cast-row">
                <strong>{c.name}</strong>{" "}
                {c.voice_id ? (
                  <span className="approved">approved: {approvedVoiceName ?? c.voice_id}</span>
                ) : (
                  <span className="empty">no voice yet</span>
                )}
                <div>
                  <select
                    aria-label={`voice for ${c.name}`}
                    value={selected}
                    onChange={(e) => setPendingSelection({ ...pendingSelection, [c.id]: e.target.value })}
                  >
                    <option value="">— choose a voice —</option>
                    {voices.map((v) => (
                      <option key={v.voiceId} value={v.voiceId}>
                        {v.name}
                        {v.category ? ` (${v.category})` : ""}
                      </option>
                    ))}
                  </select>
                  {selectedVoice &&
                    (selectedVoice.previewUrl ? (
                      <audio
                        controls
                        src={selectedVoice.previewUrl}
                        style={{ height: 28, verticalAlign: "middle" }}
                      />
                    ) : (
                      <span className="empty">no preview available for this voice</span>
                    ))}
                  <button type="button" disabled={!selected} onClick={() => approveVoice(c.id, selected)}>
                    Approve
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-tool-panel="voices">
        <h2>Composite cast master</h2>
        <p className="hint">
          Re-voices each speaking segment of the real Hatam reading into its approved character voice via
          ElevenLabs speech-to-speech (narration carries through unchanged). Costs ElevenLabs credits per
          newly re-voiced segment, so re-running this reuses any clip already generated instead of
          regenerating it.
        </p>
        {!activeProject && <p className="empty">No project yet — create one above first.</p>}
        {activeProject && (
          <>
            <button type="button" onClick={generateCastMaster} disabled={castMasterBusy}>
              {castMasterBusy ? "Generating…" : "Generate composite cast master"}
            </button>
            {castMasterResult && <p>{castMasterResult.reasoning}</p>}
            {castMasterError && <p className="error">{castMasterError}</p>}
            <ul>
              {castMasterSegments.map((s) => (
                <li key={s.id}>
                  <strong>{s.verse_ref ?? "—"}</strong> — {s.speaker_name ?? "narration"}
                  <div>
                    <BoundedIntervalAudio src={`/media/${s.source_path}`} startMs={s.start_ms} endMs={s.end_ms} />
                  </div>
                </li>
              ))}
              {castMasterSegments.length === 0 && (
                <li className="empty">Not generated yet — click the button above.</li>
              )}
            </ul>
          </>
        )}
      </section>

      </aside>
      {zoomedKeyframe && (
        <div
          role="button"
          aria-label="Close zoomed image"
          onClick={() => setZoomedKeyframe(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            cursor: "zoom-out",
            padding: 24
          }}
        >
          <img
            src={`/media/${zoomedKeyframe.path}`}
            alt={zoomedKeyframe.label}
            style={{ maxWidth: "92vw", maxHeight: "82vh", objectFit: "contain" }}
          />
          <p style={{ color: "#fff", marginTop: 12 }}>{zoomedKeyframe.label} — click anywhere to close</p>
        </div>
      )}
    </main>
  );
}

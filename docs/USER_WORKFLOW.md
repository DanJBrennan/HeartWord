# User Workflow

This describes the end-to-end flow from the user's point of view (Dan, or
whoever runs the pipeline for a given language/chapter).

## Indonesian Scripture for Hatam projects

Use [Terjemahan Baru (TB)](PRODUCT_VISION.md) for Indonesian subtitles
and Scripture quotations across all Hatam books and chapters. Walter
Kennedy identified TB in his March 20, 2026 email on Proverbs 12, and
Dan confirmed the standard on December 14, 2026. Check the edition before
importing a chapter and keep the source reference with the export.
Time readable phrases to the approved Hatam recording. Save subtitled
copies separately so the original and Hatam Read Along remain available.

## Navigation

Open the normal app at `http://127.0.0.1:4000/` after `npm start`. It serves the
inventory, producer console and existing editing/production controls together
against the configured HeartWordData root. The port-4027 read-only preview is
historical demonstration tooling. Enabling the normal interface does not clear
holds, approve sources/canon, reconcile unknown charges or start production.

The producer selects a language, a book of the Bible, and a chapter (e.g.
Hatam, Mark, chapter 2), and lands on that specific video's current state —
whatever stage it has reached, from not-yet-started through a fully reviewed
cut. Available languages today are Hatam, Meyah, Sougb, and English; the existing
workspace creation contract accepts Mark, Acts and Genesis. This selector is the normal entry point into
the product, not a separate admin/debug view — see "Project Identity:
Language x Book x Chapter" in `docs/design/timeline.md` for how each
combination is modeled as its own project.

The chapter inventory is the entry surface. Choose language/book/chapter to
inspect automatic raw-audio-plus-text availability, saved alignment and casting
execution, identified characters and each visual character's approved canon
references. Book browsing includes Genesis and the New Testament already
recognized by the source catalog, plus retained project identities; a catalog
listing does not enable new book production. Chapters without workspaces remain
unstarted. Creating a workspace is explicit and uses the existing route; merely
browsing never binds source files, executes a stage or spends money.

Keyframes, video and lip-sync columns distinguish available files, generated /
reused origins and additional recorded attempts for the same target/operation.
Current production and all retained history are selectable; restart history and
cumulative film costs remain saved. File readiness is not source verification,
and an available or historically accepted file is not a completed chapter.
The selected chapter opens the same producer workspace and edit records.

The Cast & crew discussion tab replays actual saved role replies and historical
casting/coverage negotiation, with original timestamps, full outputs, findings
and affected-shot links. Play/pause, step, speed and scrub controls animate the
recorded sequence; long gaps are compressed and no speech is synthesized.
Filter by role, run or shot. Current structured objections are displayed apart
from historical verdicts. Empty history, missing tables and malformed saved
outputs stay explicit. Switching chapters resets replay; connection failure
pauses it and marks the snapshot stale until fresh evidence returns.

The producer console is the chapter's master viewing surface: menus open the
existing production/edit controls; resizable storyboard, program and inspector
panels share a zoomable review timeline. Stage evidence, next action, work/holds,
costs and decisions refresh in place. A second tab shows existing cartoon role
portraits with real saved discussion. Preview track enables are listening/viewing
preferences; saved chapter records, source performance and edit history retain
authority. Missing timing/footage and stale connections remain explicit.

## Inputs, per chapter

1. An existing audio recording of the chapter being read aloud in the heart
   language (the narrator's recording).
2. A translated/latinized text of that same chapter, aligned closely enough to
   the audio to drive scene and line breakdown.
3. A canon character library for the target community/culture (created once,
   reused across chapters) — see `docs/design/canonical-characters.md`.

## Pipeline run (autonomous)

### Use a storyboard from another language

After target ingestion, speaker review and scene breakdown, open **Casting &
direction → Production crew → Find approved plans** before creating shots.
Preview the same chapter in another language. Check the local cast matches,
the flagged emotional direction, and each shot against the target Scripture
and recording. Adapt actions that mention the old cast or timing. Choose
offscreen speech when appropriate. Select speaking intervals only when
confirmed by the recording. Unbound speech still requires timing review.
Approve the adapted plan to create editable shots. Existing shots are protected.

Use the existing Codex keyframe prepare and import commands in
`scripts/keyframes.ts`. Open **Load or refresh keyframes** to see shot IDs
and review imported stills. For a questionable still, type a specific question
and choose **Ask Gemini about this still**. This uses the existing film budget.
Read the saved answer, then approve the still or prepare a revised candidate.
Approval of the plan or an image does not authorize publication.

### Planned draft review for Hatam Mark 7

Open Hatam → Mark → 7 and watch two full-chapter still-keyframe drafts before
audio alignment. Each presents the crew's treatment at roughly twice the
intended pace, including at least ten moments that help viewers relate to the
people in the story. Read or ask the assistant for each cut's story and for a
verse- and playback-time comparison. Select A or B for production, or request
a third draft with guidance. The selected treatment feeds the normal pipeline
below. See the [draft film design and examples](design/shot-planning.md#pre-alignment-draft-films-for-producer-review).

### Production stages

1. Ingest audio + text, align them.
2. Break the chapter into scenes and lines.
3. For each scene: decide which canon characters appear, what the action/
   blocking is, and what each character says.
4. Generate the scene's visuals (background, characters, camera).
5. Lip-sync on-camera speech with LongCat 1.6 on Modal by default. In the shot list,
   choose **LongCat performance** after binding the exact utterance. Use
   **1 Tender**, **2 Gentle**, **3 Conversational**, **4 Firm** or
   **5 Forceful**. New undirected shots start at 3. Choose a level using the
   source delivery and scene context. The selection guides the next take and
   leaves the voice, source timing and existing footage intact.
   Chapter preparation defaults to H100. If the 1.6 weights are missing,
   preflight selects 1.5. To request 1.5 directly, check **Use LongCat 1.5
   backup on Modal** before starting the run.
   To use [Colab](production/COLAB.md) instead, choose **Colab LongCat 1.6**
   under **Lip-sync provider** and enter the total compute units for the run.
   HeartWord tries G4 first and verifies 80 GB of GPU memory on A100 fallback.
   Multiple pending shots in the same run share one loaded model. All shots
   and retries share the allowance. The runtime closes before producer review.
   Check each returned candidate before selecting it.
   Inspect the raw shot at any caption warning. Only clear a false alarm after
   viewing the take. If 1.6 generated lettering, leave the warning in place,
   [reconcile the charge](design/audio-and-speakers.md#modal-longcat)
   and select the backup for a replacement. Both takes retain their costs.
   Ordinary clip approval remains separate. The
   [local LTX procedure](production/LTX_LIPSYNC_EXPERIMENT.md#nepali-mark-7-fallback)
   remains available when Modal funds run short.
6. Assemble scenes into a single chapter video with continuous audio.

## Review and edit

The chapter crew panel also shows bounded creative feedback: separate hard
acceptance checks, Nell's evidenced craft dimensions, reviewer confidence,
findings routed to production owners, their revision responses, call/cost
limits and the selected pass. Reviews run before keyframes, against selected
coverage during editing and against the assembled audiovisual cut. At a
creative plateau or limit, passing hard checks allow the best acceptable
version to continue with its shortfall visible, following Dan's agreed policy.
Failed/unverified checks hold. Existing source, canon, spending, field and
release gates remain, without a separate producer chapter-plan signature.
Numeric scores have no calibrated acceptance cutoff or audience prediction.

The user watches the assembled chapter video. Because it's built from
independently generated scenes and stages (see `docs/ARCHITECTURE.md`), the
user can go back and adjust an individual scene's casting, action, or visuals
and re-run just that stage rather than the whole chapter — this is a starting
cut, not a final export.

## What the user does NOT have to do manually

Scene breakdown, character casting, blocking/action decisions, and lip-sync are
all automated. The user's manual work is reviewing and refining the result, not
producing it from scratch.

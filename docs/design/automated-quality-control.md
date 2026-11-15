# Automated Quality Control

November15 evidence-contract correction: new speaking promotions additionally
require independently decoded signal measurements and explicit whole-performance
frame coverage. This extends the existing acceptance module/notes and call paths;
there is no new stage, database table, generation provider or automatic repair.

`measureSpeechEvidence` hashes the exact media and decoded mono8kHz float PCM,
retains native frame count/rate and the measured audio-stream endpoint, and supplies
uniform100ms level windows. The immutable packet uses the existing ingestion
-30dBFS quiet-analysis reference as a signal-consistency check. That reference is
neither a mix target nor a speech/phoneme classifier. Claimed quiet that contradicts
the independently measured signal holds. Closed-mouth consonants, low-level words,
breaths and intentional listener cutaways are not automatically rejected.

A review's `speech` field links the measurement hash, `reviewedFrames` as integer
[startFrame,endFrameExclusive) ranges, and separate time-indexed audio/mouth
observations. Whole-performance coverage must actually be declared and supported;
it is never silently extended. Individual pause examples may be narrower than the
whole performance. Observation ranges cover the native picture clock. A short
absent-audio tail after the measured stream endpoint can be explicitly marked
`ended`, only within one retained frame; it does not manufacture silence, trim
picture, or certify completed words. Missing/uncertain observations remain held.

Source claims link independent `source_evidence_v1` records in existing review
notes through `sourceEvidenceNoteIds`. Each record pins `sourceContextHash`, its
specific check IDs, aspect, status, reviewer and evidence. Linguistic ownership
requires an independently recorded human competent-language review with the
matching language and explicit competence attestation. A human source label alone
is insufficient. Known-voice attribution is distinct and can use a scoped human
speaker comparison with its stated basis. Sample transport instead requires a
separate QC measurement record identifying method, source-input hashes, result
hash and this exact output-media hash. Transport cannot clear linguistic ownership.
The latest matching scoped record governs; older clear evidence cannot override a
later hold. A transport observation about a different output cannot retract one
for this output. Source context is separate from output/canon context, allowing
properly scoped source adjudication to remain usable when only picture changes.

The model adapter `reviewWithSpeechEvidence` binds actual submitted inputs and
copies observations without upgrading them. Model-supplied authority labels and
note IDs are ignored. The shared acceptance gate, including ordinary/covered and
producer/encoded paths, validates linked records itself; a canary-only downgrade
is unnecessary. Raw responses remain separate from enforcement findings. These
records do not establish cryptographic reviewer identity or replace honest human
judgment; they prevent a model response from manufacturing absent authority.
Typed source-evidence notes are excluded only from creative producer directions,
so recording QC does not invalidate an otherwise unchanged approved creative plan.
They remain retained and available to the QC gate. Ordinary producer guidance is
unchanged.

Approved historical playback/reopen paths retain their existing behavior. New
outputs require current evidence; no legacy note or Mark5 record is migrated or
reapproved. No native attestation has been invented for the unresolved Mark6 seams.


November14 recovery gates (isolated branch from82850d5): NEW media promotions
require structured actual-media assessments in the existing `review_notes`,
kind `media_acceptance_v1`. Free-text approvals, a correct cast ID, accepted
planning, and a craft continue-best-acceptable verdict cannot supply missing
hard evidence. Historical saved selections/renders reopen through their existing
idempotent paths; this does not retroactively reapprove them or approve derivatives.

`qc/acceptance-evidence.ts` builds the current target and validates reviews.
Context binds candidate request, selected duration/frame range/crop, source
binding/file hash, current canon/version/reference bytes and approved plan.
Existing LTX line receipts additionally bind native/source/submitted-audio/carry
hashes and continuous sample/frame partitions. These are transport checks, not
mouth-motion or linguistic judgments. A review names its actual reviewer, exact
output hash, native input geometry/rate, audio inclusion, each obligation's text
hash, status, evidence and observed intervals. Missing/stale/failed/unverified
hard checks hold. Latest scoped evidence controls; an older clear cannot mask a
newer hold. Speaking review requires native-rate audiovisual evidence over the
complete selected performance, including pauses and joins.

Ordinary/covered lip-sync, final motion and exact frame/crop selection apply the
gate before a NEW clip is accepted. Editorial and finishing execution share
`qc/encoded-acceptance.ts` for ordinary and producer-reviewed paths. An encoded
candidate is retained as `encoded_candidate_v1` in the same QC notes, with its
path/hash and original promotion metadata. It stays out of `chapter_renders`
until its OWN bytes pass the flash guard, required observations and applicable
post-render scorecard. Retry after review checks the retained bytes and current
inputs, then promotes that output without another encoding/provider call.
Changed input/output requires a separately identified review; history remains.
Delivery sample rate is measured from that file. The legacy ambience-floor and
breath thresholds remain scoped off in this shared path; intentional silence
and the approved mix are preserved. Default legacy scorecard behavior is unchanged.

Source ownership obligations are enumerated from unmerged source segments by
`sourceTurnBoundaries`, independently of continuous-master transport grouping.
Each transition requires its own observed mapped boundary interval. Complete
sample transport and a renewal-tail heuristic cannot clear unknown word ownership.
Planned shot actions remain required even when that shot disappears from a cut.
Current visible cast recognition/body/wardrobe and the existing approved
emotional treatment receive distinct observations. Treatment checks require an
assessment of the actual effect; weak subjective impact remains a craft finding,
separate from a missing required action/source/canon. No new emotion quota,
visible-shot duration cap, translation, canon policy or routine chapter signature
is introduced. Intentional listener coverage does not invent an on-screen speaker.

Operational review handoff uses `attemptAcceptanceTarget` or the retained
encoded candidate's `target`, then `recordAcceptanceReview` after actual review.
Range times are selection-local milliseconds; frame bounds/crop are additionally
pinned in the target. `requirementHash` is `evidenceHash(requirement.text)`.
Boundary observations use mapped chapter time; whole-cut reviews use cut time.
No helper fabricates clear results in production. Existing visual/linguistic
review must supply honest observations; this change adds no automatic face,
Hatam phoneme or emotional-effect detector and no paid review call. Until that
evidence exists, new promotions hold. Tests' synthetic clear reviews are confined
to test helpers and do not certify the retained films.

The bounded read-only replay is `scripts/replay-mark6-qc.ts`: pass the frozen
audit directory, data directory, frozen finishing brief and a new external JSON
report path. It opens only the snapshot database read-only, hashes/inspects
retained files, checks the final encoded flash, and verifies Mark5 delivery hashes.
It never selects, migrates, generates or repairs production media. See the
completed recovery report under `docs/plans/completed/` for evidence and limits.


November11 producer decision: one specific failed Mark6 AV request may consume
its entire $0.82 reserve after Dan explicitly authorizes that accounting. Its
original error, unknown usage and unresolved provider charge remain unchanged.
Known receipt totals and conservative exposure are recorded separately; both
consume the unchanged $8 review ceiling. The failed call still consumes a
request/category slot. The authorization pins that request, its retained input
hash and one named replacement; it grants no automatic retry or media approval.
Other unknown charges, active reservations and actual service limits still hold.
Only successful, measured provider receipts enter the actual cost ledger.

November11 Mark6 review transport: the bounded reviewer can attach original
media through Gemini's Files API when base64 plus the prompt, captions and
schema would exceed the conservative20MB encoded-request ceiling. Local and
server SHA256, byte count, MIME, resource URI, ACTIVE state and expiry must match
before inference. Captions and video sampling remain on the same content part.
The exact encoded body is checked before reserving a billable review, including
for inline-only packets. Upload/poll/delete are non-generative transport, with no
automatic upload or model retry. They do not change the model, review scope,
source, canon, dollar/request caps or unknown-charge holds. Original and proxy
evidence remain retained; no oversized packet grants media acceptance. This
extends the existing provider/reviewer, not a pipeline stage. See the official
[Files API](https://aistudio.google.com/docs/files) and
[video input guidance](https://aistudio.google.com/docs/video-understanding).

November6 historical carryover repair: normal shot, external-keyframe and coverage
critics receive scoped historicalSettingRules separately from artistic canon
exceptions. These are checks against actual visible content, including background
details, not permission to overlook errors. The same versioned doorway/location
facts reach crew packets and the Codex handoff. Hidden joints and exact ancient
geometry remain unverified; a clear still review does not approve motion or source
language. Mark6 repaired preview remains for Dan review before new footage.


Oversized ordinary motion files use a local review-only H264 copy before the
first model submission. It preserves every decoded frame, native dimensions,
frame rate and duration, strips the separately reviewed native sound, and retains
original/proxy hashes plus immutable encoding proof. A final candidate records
that input in typed history. Exact cached bytes can be reused after a root move;
incomplete or changed proof holds before any review call. Encoding failure or a
copy still over the inline limit holds the candidate without a provider retry.
The original deliverable and its audio stay intact, and model scores/findings
and all picture/native-audio acceptance gates retain their existing meanings.

Picture review also removes native sound from an ordinary file below the size
limit, using a verified video stream copy with identical decoded frames/timing.
This keeps an independently held generated voice or score out of the visual
verdict. A naturally silent small original is sent unchanged. Original video,
native sound, earlier findings and scores remain retained; no existing result
is automatically re-reviewed or promoted by this input correction.

## Scope

The bounded Mark 6 motion-review runner includes explicitly mapped supplementary
actor canon boards even when those actors are outside the principal cast's
reference numbering. It preserves image numbers and canon-versus-set roles,
checks reference bytes, and excludes unmapped set supplements from identity
inputs. This corrects review-packet coverage only; it does not re-review or
approve earlier media, change the rubric, or bypass request/cost limits.

Automated checks that run across generated media and the assembled chapter
video, to catch obvious problems the pipeline itself can detect (rather than
relying on the user to spot everything by eye), both per-shot as media comes
back from a generation provider and across the whole assembled video before
it's handed to the user for review.

## Automated Media Review (per returned shot)

November 2 Mark 6 production uses the existing shot/keyframe review path with
its own catalog Hatam source and English reference, extending its explicit
Mark 2/4/5 scope to Mark 6. This does not approve a candidate, change review
thresholds or enable unbounded paid calls. Actual returned media, identity,
wardrobe, source and budget checks retain their existing authority.

October 21 Mark 5 execution: built-in shot review uses the approved chapter's
catalog Scripture, scoped to Hatam Mark 2/4/5. Identity may use its approved
portrait while wardrobe/head covering uses the approved body reference for the
scene state; an older portrait cannot override that wardrobe. Material wardrobe
mismatch holds/retries independently of a general Critic pass. Composite review
estimates include research, duplicate, identity and fidelity calls only when all
components are reported. Missing charges remain unreported for the existing
film reservation/ledger, never summed as zero.

October 22 motion-review handoff: draft and ordinary final-video review use the
actual returned provider motion prompt, falling back to the submitted motion
request when a legacy adapter omits it. A still-image editing instruction is
not a motion requirement. Original accepted keyframes remain identity/setting
anchors; all earlier assessments, scores and holds remain retained without
automatic re-review or promotion. Picture and native-audio decisions stay separate.

Guided final motion also sends the provider's actual pinned END picture, labelled
separately from START. Its relative asset path must stay inside project assets
and its bytes must match the provider's saved SHA256 before review. Typed review
history retains this input. Review assesses concrete endpoint action, identity
and physical continuity against END, distinguishing minor stride/framing variation
from source-state failures; a running pose does not imply a frozen ending hold.
Missing, changed or unsafe reference metadata holds the returned candidate.
This does not rescore old results, approve native sound or bypass acceptance gates.

Planning and editing craft assessments use shot IDs and observed-coverage evidence;
their dimension timestamps remain null until the finishing review has an actual
assembled cut. Source-recording bounds and proposed edit times cannot serve as
whole-film observations. Executable editing entries still carry their clip offsets
and durations. Rejected replies and timing guards remain intact; clearer role
instructions do not retry an earlier incomplete production review.

Whenever a media producer (an image or video generation provider) returns a
result — a cheap draft or a full-resolution final, see
`docs/design/media-generation.md`'s Draft Room — HeartWord should
automatically examine it for:

- **Adherence to the request.** Does the returned media actually reflect
  what the shot asked for: the correct characters present, the specified
  action/blocking, and the intended camera framing?
- **Exact planned moment.** Does the image preserve the shot's causal state,
  rather than substituting a visually plausible adjacent event such as an
  arrival for a reaction shot?
- **Tone alignment with the Scripture passage.** Does the shot's emotional
  register match the passage being depicted (for example, not rendering a
  solemn passage comically, or a joyful passage somberly)?

Rather than relying on one fixed checklist, HeartWord should build and
evolve its own set of assessment criteria over time: track patterns in what
human reviewers approve versus reject, and refine the automated criteria used
for future review accordingly. This is meant to be a learning/adaptive
rubric, not a static one — closer in spirit to the Story Validator's retained
scoring rubric in `docs/PRODUCT_VISION.md` than to a hardcoded checklist.

Good seed dimensions for that rubric, beyond the two above — not a fixed or
complete list, but concrete enough to start from rather than inventing
criteria from nothing: canonical likeness (does the character actually match
their approved reference, not a generic look-alike), correct characters
present and no extras invented, plausible mouth-sync for a lip-synced
close-up, malformed or extra hands/faces, unwanted text or artifacts baked
into the image, continuity with the immediately preceding shot, and coverage
of the requested action without silently dropping part of it.

### Named-character wardrobe continuity

For every named character with an approved visual reference, review must also
compare the candidate's **visible wardrobe directly** to that reference. This
is separate from facial likeness and historical plausibility: garment cut and
neckline, layers and mantle arrangement, locked color-block and bands, visible
tassel/fringe treatment, and visible footwear are continuity facts. A material
visible mismatch fails the character-continuity gate and cannot be accepted;
an obscured wardrobe may be recorded as not visible, but a malformed or absent
assessment is held for review rather than silently passing. The result must
name the concrete drift so the next generation can correct it.

October 16: new-media Director review paths use the promoted refinement's
hash-verified coherent wardrobe/identity sheet when present. An older portrait
remains identity lineage and cannot supply superseded clothing. Reference-sheet
views depict one person; instance counts apply to the candidate scene. Missing
or changed sheet bytes hold. Director and standalone likeness audits preflight
take creation against recorded wardrobe promotion before any paid review or
invalidation: a take predating the successor is held untouched, retaining its
original authority. An explicit reuse/new candidate receives its own target
review. Legacy references and saved historical film reviews are not backfilled
or automatically re-audited by a canon promotion. The
[refinement workflow](../production/DISCIPLE_WARDROBE_REFINEMENT.md) also retains
specific candidate drift and separate producer identity/wardrobe decisions.

When review yields a verdict, it should resolve to one of a small set of
concrete outcomes rather than a bare pass/fail: accept, retry with the same
prompt (useful for a provider's own generation variance), retry with a
modified prompt, escalate to a different provider or tier, or hold for human
review. This gives the Draft Room's iteration loop
(`docs/design/media-generation.md`) something concrete to act on
automatically rather than stopping at "this draft looks wrong."

This review is especially valuable at the cheap draft-tier stage: catching an
off-tone or off-request draft before it's escalated to an expensive
full-resolution render protects the cost-governance model in
`docs/PRODUCT_VISION.md`. It should also run on full-resolution finals as a
last check before assembly.

As with other automated judgments in this project (see the Source Material
Validator's 0-100 assurance-score model in `docs/PRODUCT_VISION.md`),
automated media review should express a confidence level and hold uncertain
results for human review rather than silently approving or rejecting
borderline results. This connects directly to the Image Validator and Video
Validator stages in the staged production workflow.

A held-for-human-review result is a candidate producer-notification
event — see `docs/design/notifications.md`.

## Candidate checks (assembled video)

### Micro-clip / flash guard (implemented)

A **flash candidate** is any contiguous visual run of five encoded frames or
fewer (at the chapter's declared frame rate). It becomes a **flash** only when
the final encoded picture is visually discontinuous from both of its immediate
neighbours. A short tail continuing the prior close-up, or a short head that
continues into the next shot, is valid coverage and must pass.

Normal assembly and editorial rendering run the post-render rapid-scene-cut
audit before promotion. It samples the encoded boundary frames and holds only
the candidates that break continuity on both sides. The similarity floor is
calibrated to tolerate continuous camera or subject motion, rather than
mistaking motion for a new scene. Its findings are a
hold/review signal, not authorization to modify Scripture, source audio, or
the edit automatically. The remedy remains intentionally not automatic:
extend adjacent approved coverage or request a producer-reviewed repair; do
not invent, duplicate, or freeze picture simply to clear the gate.

### Post-render scorecard recurrence gate (implemented)

Every held chapter render is assessed by the deterministic scorecard gate before
promotion. It holds—not repairs—the cut when any of the following is present:
discontinuous flash candidates, near-frozen three-second-or-longer shots,
non-adjacent duplicate candidates, unintended sub-1.5-second inserts after
declared storm-impact exemptions, a within-scene colour discontinuity, a named
previously repaired defect that has recurred, a program minute whose 10th-percentile
short-term ambience is below -46 dB, editorial breaths outside their audible
target range, or a delivery
audio rate other than 48 kHz. The gate takes its facts from the reproducible
render analysis and records why the cut is held. It does not replace source
audio, extend shots, or generate media. Set-reference and performance-window
checks are input-plan gates: before a provider request,
`assertPerformancePlanReady` requires a new speaking image to cite the exact
approved set-reference attempt for its scene and requires its source window to
begin at the end of, and end at the start of, attested source pauses of at
least 250 ms. A failed plan is held; the gate never trims wording or silently
substitutes a different set.

### Whole-cut editorial review rubric (implemented)

The existing Stage 7 finishing review now requires the Picture Editor to
return a timestamped verdict for each of eight reusable questions before a cut
can be approved: repeated stills/takes or long unvaried angles; face-readable
coverage when a named character speaks; a listener or second character visibly
mouthing the active speaker's words; frozen action or awkward holds; approved
canon and spatial/staging continuity; intended wordless pauses with
appropriate ambience; and implied emotion expressed through passage-grounded,
nonverbal reactions without an invented event or generic synchronized celebration;
and a planned chapter-ending handoff without a stray frame, missing final speech,
geographic jump, or premature next-chapter action (not applicable if none is planned).
Each verdict is `clear`, `concern`, `unverified`, or
`not_applicable`, with evidence and a requested change. Concern or uncertainty
holds automatic approval; an absent checklist is an incomplete review.

Targeted video evidence can request a static sampling rate through the existing
Gemini review adapter's optional `videoMetadata.fps` (otherwise the API defaults
to 1 FPS). Captions retain native geometry, sampling, actual film/reel mapping
and transport compression limits. More frequent frames support inspection of
visible speaking/listening behavior; they do not certify sample-accurate visemes
or native-language pronunciation. `speaker_mouth` specifically asks whether a
listener mouths another speaker's words, independently of those separate checks.

The saved timeline also supplies deterministic *review targets* for long
consecutive placements of one shot, a shot reused three or more times, and a
planned wide lip-sync framing. These are leads for inspecting the actual
audiovisual cut, not evidence that the picture is defective. A compressed
review proxy cannot certify exact Hatam word boundaries, sample-accurate lip
sync, or a face's canon identity; those remain separate source/canon gates or
must be reported as unverified. In particular, a dramatic pause may be
suggested only when source timing and producer direction support it; QC never
inserts silence into a source utterance on its own.

Advance-treatment extension (October 14): for new plans with an accepted
emotional treatment, Nell additionally returns `emotionalBeatChecks`, one
actual-cut timestamped effect assessment per accepted beat. Missing, duplicate,
foreign or unverified beat evidence cannot approve a cut. Sam and Composer
return treatment verdicts for scene fit, cue transitions/levels/releases,
speech priority and mobile listening clarity. These extend existing finishing
contributions, findings and holds; the eight-item rubric remains intact.
Metadata and scripted fixture replies do not establish dramatic success or
real-phone approval. Existing accepted treatment/run/hash accompanies the cut.

New soundtrack listening reviews also require `speechDetected=false`, separate
from `intelligibleSpeech=false`: unintelligible voices/gibberish remain speech
and hold ambience/music admission. Historical accepted sound assets are not
retroactively relabelled. Source/cast speech stays independent of these assets.

- A speaking turn that becomes active again after a substantial pause, then
  ends abruptly on that new onset. Check the actual rendered speech asset at
  speaker changes and chapter end, not at every visual cut; allow a continuing
  same-speaker turn. Hold the affected render before promotion, retaining the
  detected gap, onset duration, level, and source interval IDs for automatic
  source-boundary reconciliation. Do not trim a phrase away to make QC pass.
- Audio/video sync drift across scene boundaries.
- Lip-sync accuracy/confidence per character line.
- Character appearance consistency across scenes (same character looks the
  same).
- Coverage: every line in the source text/audio is represented somewhere in
  the video, nothing dropped silently.
- Scene action doesn't contradict the source text (guards against the "not
  free-form content generation" non-goal in `docs/NON_GOALS.md`).

## Bounded production craft feedback (October 15 implementation)

This extends the existing crew runs in stages 3, 6 and 7. Nell, the executable
Picture Editor who already owns whole-cut editorial assessment, owns the craft
rubric. Her existing call follows the other production specialists, before the
independent challengers and Production Director. Theo remains an independent
clarity challenger. Vera remains declared; presentation-only critics acquire
no production authority. The future audience-facing pair below remains proposed.

Three kinds of evidence stay separate:

| Record | Meaning / authority |
|---|---|
| `acceptanceChecks`, deterministic checks, specialist findings and retained objections | Non-negotiable source wording/order/speed, safe pause/coverage, approved canon, producer decisions and applicable prerequisite gates. Failed/unverified checks hold; scores cannot compensate. Director `clear` cannot waive an independent check. |
| Nell's `craftAssessment` | Five evidenced ordinal judgments and up to three creative findings routed to accountable production owners. These can request a bounded revision, never dispatch a paid repair. |
| Dimension/finding confidence and limitations | Uncalibrated certainty in the particular claim; not quality, severity, weight or audience approval. Missing observations stay unscored. |

`heartword-craft-v1` assesses clarity, emotional development, pacing,
continuity of presentation, and feasibility with equal 20% weights. Scores
are 0 seriously ineffective, 1 weak, 2 mixed, 3 adequate for stated intent,
4 strong. Exact-source and canon continuity remain hard checks independently
of creative flow. Each dimension retains evidence, shot IDs, optional actual-cut
timestamps, confidence and limitations. A missing dimension is `null`; it
does not become zero or a renormalized comparable total. Full totals span
0–100, with five points per ordinal step in one dimension.

The [calibration audit](../production/CREATIVE_FEEDBACK_CALIBRATION.md) compares
Dan's recorded rejected/selected work. No producer-adjudicated evaluation cases
or matched numeric craft ratings exist in the inspected production database.
An example target of 3/4 in each dimension (75/100) is **proposed and inactive**.
No numeric cutoff is used to approve, hold or predict audience approval. Nell's
evidence-backed recommendation drives the bounded creative revision request.

Milestones use the existing records and calls:

- Planning: review Rufus's treatment and the specialist storyboard before
  keyframe spending. Existing treatment reviews, objections and generation
  authorization remain controlling; no additional chapter-plan signature.
- Editing/media: Nell examines accepted coverage/assembly intent and up to
  three selected MP4s, totaling at most 18 MiB, within her existing call.
  Captions retain shot/clip IDs and byte hashes and label omitted footage
  unobserved. Existing per-image/per-video QC and its saved notes remain
  separate gates; up to 50 retained chapter-scoped asset-review notes enter
  editing/finishing briefs as evidence, never producer instructions or current
  acceptance. A clip sample does not establish whole-cut pacing or source sync.
- Assembled cut: existing finishing review supplies the actual compressed
  audiovisual cut; timestamps must fit its bounds. Proxy limitations, the
  whole-cut checklist, emotional beat checks, source map and structural gates
  remain. Structural or stale-cut failure also updates the feedback explanation.

Policy comparison and limits:

| Concern | Existing behavior | This extension |
|---|---|---|
| Planning | Initial complete pass + one revision, 15 calls each; UI cap 30 | Same two passes / 30-call ceiling. |
| Editing | Eight-call first pass, five-call revision; UI cap 16 | Same roster and ceiling, at most 13 calls for both passes. |
| Finishing | Ten-call first pass, seven-call second; UI cap 16, autonomous calls capped at 14 | Cap/default becomes 17 for both manual and autonomous review, exactly funding one complete revision. Lower explicit budgets stop before a partial pass. No third pass. |
| Stage 7 cycle | Up to three reviews capped at 14 calls each (42 role calls), eight asset/listening pairs, one mix | Same outer cycle, now at most 51 role calls (3 × 17); nine more potential calls only when evidenced revisions need them and spending gates permit. No additional media generation pairs or mixes. |
| Image retries / gap negotiation | Existing five-correction image ceiling and ten-revision gap negotiation | Unchanged; no new retry budget or paid-image fallback. |
| Money | Existing evidenced per-call bound, reservations, ledger, outstanding-charge reconciliation and $200 cumulative film ceiling | Same gates before each real call; save configured per-call and derived run bound. Missing bound/cost stays unreported and cannot authorize a paid call. Test injection creates no provider spending. |

A new saved crew run requires the assessment and separate acceptance verdict.
An initial acceptable version may receive one creative revision when concrete
findings and the remaining complete-pass budget justify it. Stable finding IDs
route changes to owners. Owners must answer their assigned findings with change
and evidence; other affected roles may cite the same finding for a dependent
adjustment. A substantive creative change must cite retained creative feedback
or an existing explicit owner/objection response. The next review sees the
prior assessment and responses. Malformed, missing or foreign evidence cannot
pass. Existing hard-objection revision behavior remains protected.

Comparisons stay within the same run, milestone, input/media scope and rubric.
Improvement requires at least one higher ordinal dimension with none lower.
Ties, regressions and unscored comparisons are plateaus; ties retain the earlier
acceptable version. After the single possible revision there is no third pass.
Source/canon/producer changes during review still invalidate it through existing
hash/revision checks. A new deliberate run is not an implicit paid retry.

Dan selected **continue the best acceptable version and show the shortfall**
in this chat on October 15. At a plateau or call limit, apply that policy only
when all applicable hard checks and saved objections pass. Hard failure or
uncertain review holds, even when an earlier candidate was acceptable. An
explicit Director hold remains a hold. Best-version selection preserves its
directions, treatment and FDL snapshot; every later event/alternative remains
history. The saved result and existing producer panel show scores, evidence,
responses, selected pass, limits, and why production continued or stopped.
Old records acquire no invented scores or new approvals. Producer edits remain
authorized through their existing immutable-successor workflow; an earlier
assessment is evidence of its own input scope, not a new score for edited work.

## Future audience-facing whole-film review pair

After HeartWord assembles a first rough cut, a future two-house review pair
will assess the chapter as a first-time viewer experiences it. This is an
original HeartWord review format, inspired only by the usefulness of a
conversational critic duo; it must not use any real critics' names,
likenesses, voices, trademarks, or imitate any particular people.

- The **Story Critic** assesses first-time-viewer clarity, emotional movement,
  and engagement.
- The **Film Critic** assesses filmmaking craft: shot choices, performances,
  pacing, coverage, transitions, and sound.

They first review the assembled rough cut independently, then produce a short,
producer-visible discussion. Each review reports one strongest success, no more
than three evidence-based concerns with timestamps, and one recommendation:
**ready**, **revise**, or **hold**. The pair should not manufacture criticism
when the cut is working.

This is an audience-facing whole-film assessment, not a replacement for
Scripture review, cultural review, source-fidelity checks, or producer judgment.
It is planned to run once on the first rough cut and again after major
revisions, before final approval. It is a future role/gate only: no current
pipeline stage, provider call, or UI represents it as implemented.

## Reviewed-evidence evaluation

Evaluation cases are producer-adjudicated links to retained project records
(shot, clip, audio segment, review note, or project) and an immutable artifact
hash. They are not inferred from a model verdict. Cases and their human labels
are append-only; synthetic fixtures are explicitly excluded from comparisons.

Use `npm run evaluate:reviewed-evidence -- export <version>` to export a
versioned prediction baseline, `... -- import <version> <json-file>` to add a
validated candidate, and `... -- compare <baseline> <candidate> [held-out-project-id]`
to persist a reproducible comparison. Each prediction must include case ID,
label, evidence, optional confidence/cost, and any training-case provenance.
The comparison reports honest sample counts and insufficient calibration below
five factual cases. Protected source/canon/producer-hold regressions or use of
a held-out chapter in training provenance result in `do_not_adopt`; a passing
comparison only makes a candidate eligible for producer review, never deploys
it or changes authority.

## Recorded speaking-candidate review

Speaking candidates may be selected after recorded actual audiovisual QC under
an authorized autonomous film run. Such selection records the named automated
reviewer and evidence as `qc`; it must not manufacture a human approval. The
ordinary explicit producer action retains its human attribution. Assess identity,
wardrobe, actor count, observable mouth/audio timing and the source-grounded
performance against the approved starting picture and exact approved audio.
State the limits of language verification. Provider completion alone remains
insufficient. Video and ambience review schemas explicitly request confidence on
the existing 0–100 scale; malformed fractional historic verdicts remain held,
without silently rescaling them.

## Open questions

- Which checks are automatable now vs. need a human reviewer in the loop.
- What happens on a failed check — block assembly, flag the scene, or just
  surface a warning to the user alongside the finished cut.
- How the evolving assessment-criteria set is actually stored and updated:
  what counts as a new "criterion," how conflicting human decisions are
  reconciled, and how a producer can inspect or override what the system has
  learned to check for.
## Native speech observation calibration (bounded Mark6 experiment, November15)

The existing acceptance-evidence contract also accepts explicitly named native
frame/sample coordinates. The measured frame-rate numerator/denominator, frame
count, native audio sample rate and sample endpoint own the clock; `audio_end`
and `video_end` are distinct file endpoints, never linguistic judgments.
Unsupported or nonzero-origin clocks cannot enter this calibration contract.

Millisecond display values and original numeric claims are retained, with an
explicit conversion basis and declared decimal precision. They may represent a
named native edge by decimal rounding; closeness alone never supplies an edge.
Exact rational coverage still holds missing frames and single-sample gaps. Legacy
millisecond-only reviews retain their existing strict validation. No global
tolerance is widened, missing observation inferred, or raw response rewritten.

For the bounded observation-only canary, code supplies uniform native-coordinate
window IDs and immutable signal facts. The model supplies only visible mouth/jaw
activity, closure, visibility, observed detail and uncertainty for those IDs.
Audio classifications, overall clears and source-authority fields are rejected.
An adapter assigns signal states from the independently decoded PCM and preserves
uncertainty as unverified. Neither the adapter nor this canary grants semantic
acceptance or records a production approval. A brief closure or an intentional
listener is not itself a failure; an unobservable mouth cannot prove sync.

The experiment compares observations to a separately watched-and-listened,
media/plan-bound gross-activity reference. Its speaking and pause positive controls
and gross mismatch negative control are experiment eligibility/evaluation checks,
not additional chapter requirements. Unknowns and missing controls prevent a
reliability claim. This limited non-Hatam review cannot clear words, phonemes or
source ownership. A match on one retained clip does not calibrate a whole chapter.
There is no new pipeline stage, provider, DB table or routine producer signoff.

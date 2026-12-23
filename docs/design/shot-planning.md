# Storyboard and Shot Planning

Plan both sides of the cut. Specify the last and first visible action, supporting hand, distance, direction, posture and prop load. Show a step, lean or release beginning before the closer angle. Preserve the cause of continued travel. Stage arrivals in increments with room for people to move. Vary glances and weight shifts. During a retreat, time the important turn while it is still readable.

## Framing for motion

Specify the final field of view and actor size before generation. Keep travel companions consistent when cutting from close boarding actions to a wide boat or landing. A wide establishing view may prioritize geography, but recognizable people still need clear faces. Pair it with a closer motivated shot when needed. Reserve negative space for headings without shrinking the cast. Plan a native-speed source and test detail through motion. Flag proposed enlargement above 10% and request closer coverage first.

## Planning for scene changes

Use the target edition and recording for each production. Check heading
candidates even when a heading has no parenthetical reference. The verse
anchor proposes a place to listen. It cannot prove that the heading is
unspoken or that a pause is safe. Preserve resolved treatments. Never break
a continuous performance on an inferred verse boundary.

Plan wordless coverage before editing. Show where people were, how they
arrived, who is listening, and why their attention changes. In an ensemble,
establish the larger group and vary reactions across people whose responses
are motivated by the passage. Check weight, hands, clothing, eyelines, turns
and the physical cause of movement. Let important actions complete. Carry
location sound across the edit and use culturally appropriate music where
it helps. Give the final composition time to settle. Choose durations from
the local reading pace, performance, geography and story of this chapter.

Trace the travelling party from departure through arrival. Check who boards,
who waits, who rejoins and who continues on foot. Match capacity, seating,
propulsion and shore geography across the wide shots. Tighter angles can
leave people outside the frame once their positions are clear. Check the
background for contradictions, including an empty vehicle where people
should be waiting. Do not add companions or extra transport to fill gaps
without source support.

Compare each retry with the approved portraits and a photographic shot of
the same location in similar light. Check hair texture, age, skin detail,
cloth, water colour and reflections at delivery size. If successive edits
smooth faces or exaggerate highlights, start again from the original
references. Follow a rigid prop from grip through support to working end
in the still and throughout motion. For an oar, check that the shaft stays
straight, the blade clears people and the stroke explains the wake.

## Cross-language reuse

The producer can start an unplanned chapter from a current approved planning
revision of the same book and chapter in a different language. The normal
source, speaker, regional canon and reference checks apply. The preview
shows possible matches by role name, source-specific language and timing
to revise, and the target verse and interval evidence. The server rechecks
the source revision and preview inputs during the approval transaction.

Retain shot order, blocking, framing, camera movement and emotional intent.
Assign target scenes by starting verse and calculate coverage from target
speech. Target quotes replace source-edition quotations. Never copy bindings,
pause durations, sound cues, cast assets, attempts, costs or review decisions.
Unbound speech stays unbound. Save new shots and an accepted producer revision
with source project, run and shot links. A repeated planning request validates
the saved plan locally. A stale plan holds for reconciliation without a paid
fallback. Source and target revisions remain independent after adoption.

## Scope

How a chapter's storyboard and shot plan actually gets produced: the
book/chapter storyboard hierarchy, the manual trigger for producer-controlled
runs, and the multi-agent process that plans shots by having the film-
production role agents interact with each other rather than one model
deciding everything alone.

## Book-Level and Chapter-Level Storyboards

A storyboard exists at two levels of detail:

- **Book-level (overarching).** Spans the whole book (e.g. all of Mark) at a
  lighter level of detail: the narrative arc, where major turns happen,
  recurring settings and characters, and how chapters relate to one another.
  This exists before any single chapter is worked in detail, and gives every
  chapter's planning agents shared context about what comes before and after.
- **Chapter-level (detailed).** Produced when a specific chapter is actually
  worked on. This is where concrete scenes, shots, casting, staging, and
  camera coverage get decided — informed by the book-level storyboard's
  context for that chapter's place in the larger arc.

Working a chapter should update the book-level storyboard only where the
chapter's detail reveals something that changes the book-level picture (a
setting that recurs differently than assumed, a character introduced
earlier than expected) — the book-level storyboard is a living overview, not
a plan that gets silently invalidated by chapter work.

## Chapter-opening strategy

The first scene's shot planner also proposes a **separate, pre-source-clock**
chapter opening. It is not a verse-timed scene shot and never consumes,
shortens, or retimes the approved Scripture recording.

- Every chapter has the series' 2–3-second title card, using the verified
  source-language chapter title and language name. Its background is a
  darkened frame of the opening establishing view (or the first story view if
  no separate location footage is justified). See `chapter-title-card.md`.
- When the first scene establishes a setting, plan a short wordless progression
  from a wide location view toward the first story space. An arrival view may
  follow directly. A connecting bridge is optional and belongs only between
  two known views whose geography supports the move; its generated first and
  last frames must match those views. Never invent a landmark, route, arrival,
  dialogue, or Scripture action merely to fill an opening.
- Shot count and durations are justified by location clarity, pacing, and
  cost. Mark 3's three eight-second shots are a worked example, not a default
  quota. No location shot is required when the first scene has no grounded
  location to establish; that case remains visible for review.
- The card and each pre-story shot require audible, appropriate location
  ambience, not generated speech. The complete source recording starts with
  the first verse-timed picture after the opening. Assembly/QC must verify
  continuous audio, the visual seams, and the exact source-clock offset.
- Reusable footage is a discovery candidate, not an automatic timeline
  selection. Location, approved regional canon, continuity, target-shot fit,
  and provenance must pass the normal reuse review before assignment.

The chapter-level plan records each shot's purpose, exact grounding phrase,
duration, ambient-audio requirement, endpoint constraint, unassigned media
state, and the calculated source-clock entrance. In v1 it is stored separately
from `shots` in `chapter_intro_plans` and shown beside the storyboard. This
planning record does not itself generate or approve footage; media generation
and assembly must fulfill it through their existing reviewed stages. An
ungrounded or malformed proposal is held for review rather than silently
turned into a forced three-shot opening.

## Chapter-ending handoff

The last scene's planner also reads the **verified first English-reference verse
of the next chapter**, when it exists, to consider a separate wordless ending
after the current chapter's complete source performance. This is not another
verse-timed scene shot. It may propose zero to three 3–8-second shots that
connect the present setting to the next opening through a departure, journey,
or destination hint. Each shot records exact evidence from both chapter
boundaries, a reason, duration, ambience/optional score, and unassigned media
status. The inferred travel or recognition is labelled visual staging, not
Scripture. No route, crowd, aerial, or fixed duration is obligatory. The next
chapter's actual teaching, dialogue, boat use, or other action waits for its
own source recording; the ending may orient viewers but may not consume it.

The plan is retained in `chapter_ending_plans`, supplied to the existing
creative crew, and displayed beside the storyboard. Missing next-chapter
source evidence or invalid citations hold the handoff for review instead of
silently inventing a location. Its last image should be considered alongside
the next chapter's opening strategy for geographic/visual continuity. Generated
media and music remain candidate-only under their normal gates, and assembly
must confirm the source recording plays fully before any post-source tail.

## Manual Trigger

### Advance emotional treatment (implemented 2026-10-14)

Normal chapter planning now requires Rufus's versioned `emotionalTreatment`
inside the existing crew contribution/run. It records the chapter's progression
and ordered major passage beats: exact supplied source/reference trigger,
linked shots, intended audience experience, character response, qualitative
intensity, filmable means, the transition from the preceding beat and limitations.
Every source verse and planned shot must be represented; that coverage check
does not prove that the interpretation or beat divisions are good. The existing
specialists and independent critics judge those choices.

Live Mark 5 compatibility check (October 21): the Gemini `responseSchema`
transport rejects a numeric enum entry for this version field before model
generation. The request therefore uses an integer with an explicit version-1
description; existing runtime validation still requires the returned number to
equal 1. This changes no saved treatment version or review authority.
An explicitly clear review may also leave its required `requestedChange` string
empty, meaning no correction is requested. Evidence, limitations and bounded
confidence remain required; concern/unverified verdicts still require a concrete
requested change. This preserves the reviewer's actual verdict, not an override.

Consider motivated close-ups, anticipation, reactions, context/establishing
views, openings/endings, ambience, musical entrances/releases and wordless
space. Explain selected and omitted options. A 24-second introduction or
pull-away ending is an example to justify for a passage, never a quota. Existing
separate opening/ending plans and producer corrections remain controlling.

Each proposed pause names its beat, complete source-segment boundary, duration,
purpose, timing basis, wordless coverage shots/need and cost implication. Internal
continuous-speech boundaries still require independent safe-boundary evidence;
an exact supplied speaking performance cannot be split by a proposed pause.
Unassigned source intervals are not safe-pause evidence. Unknown necessary
timing raises a finding, rather than being guessed from English. Stretch means
additional presentation time through safe pauses and picture, preserving all
spoken wording, order and speed. A speaking face cannot fill that extra space.

Each music/ambience cue carries beat, purpose, timing basis, entrance, release,
coverage need, cost implication and speech-priority direction. Continuous or
sectional music is permitted when scene/action appropriate. Fuller music may
use suitable speech-free moments. Transitions, levels, arrangement and mobile
clarity remain reviewable; ambience cannot introduce invented dialogue.
Treatment cue timing is intent, not another executable timeline or permission
to generate an asset.

Nell, Sam and Composer participate before keyframes alongside Miriam and
Ada/Theo/Cora. Their explicit treatment verdicts and the Director's decision
are saved in the existing events/results. A concern or unverified assessment
becomes an existing blocking objection; clearing it needs the original owner's
explicit evidenced resolution. Both bounded planning passes include critics,
so a revised treatment is challenged before acceptance. There are at most
30 calls, no additional pass and no routine producer chapter-plan signature.

New generation requires a current accepted treatment. Its relevant beats and
pause/cue intent accompany reconciled Director/FDL direction; producer shot
overrides take precedence. Existing accepted assets are retained without
regeneration. Later editing/finishing briefs pin the treatment to the accepted
planning run/hash and consume the same saved record for manual/autonomous
triggers. Nell applies pauses/picture through the existing editorial objects;
Sam/Composer resolve sound cues against the actual spaced cut. Finishing
requires Nell's timestamped effect verdict for every beat and Sam/Composer's
actual-cut assessment of fit, transitions, levels, release and mobile clarity.
Insufficient evidence holds; a proxy never proves native-language, real-device,
field or release approval. Producer guidance and immutable successors retain
the same correction/history workflow.

The Production Crew panel shows the advance plan, current run status/verdict,
pause/cue costs and specialist reviews before keyframes. No demo conversation
is adopted into a production by this feature. Synthetic tests/proofs are not
live film decisions; any optional demo-agent transfer still requires a summary
and Dan's explicit adoption.

Alongside the autonomous default (HeartWord proposes a storyboard and shot
plan on its own, per `docs/PRODUCT_VISION.md`'s Product Behavior and Quality
Standard), the UI should provide an explicit **"Create Storyboard"** action
for a chapter, for when the producer wants to control exactly when and for
which chapter that work happens rather than relying on an automatic run. The
action's result is the same chapter-level storyboard described above,
whether it was triggered automatically or manually — manual operation is a
different trigger, not a different output.

## Pre-alignment draft films for producer review

Proposed for Hatam Mark 7. The producer can watch two complete chapter
treatments and direct the crew before alignment and production. This extends
chapter storyboarding and still-image review in the existing chapter workspace.

1. The crew reads the verified Hatam chapter text, its English reference and
   the approved regional canon. It plans **Draft A** and **Draft B** across
   the full chapter in Scripture order. Each has its own saved crew responses
   and at least ten humanizing moments, including an opening of about 24
   seconds and an ending of about 16–24 seconds at intended production pace.
   Each moment records its verse or chapter boundary, the human response,
   intended staging and framing, and why it belongs there. Draw on ordinary
   behavior and restrained reactions, such as the child's brief chicken chase
   and the healed man's amazed tears in Mark 2. Mark inferred performance
   details as staging. Preserve all source events and dialogue.
2. Play each treatment as a sequence of low-resolution 16:9 still keyframes.
   Use estimated production shot durations and play them at half duration.
   An eight-second shot gets a four-second hold in the draft. The opening
   takes about 12 seconds to review and the ending about 8–12 seconds. Reuse
   identical frames across the alternatives when their staging and framing
   match. For this story review, use a generated stand-in when a role lacks
   an approved Papuan reference. The producer reviews the role's action and
   framing here. Production casting follows the normal canon review. The
   draft clock represents editorial estimates. Motion generation, source
   alignment, cast voicing and lip-sync belong to production after selection.
3. Provide a short crew explanation for each cut and a comparison of the
   differences, with verse references and playback times for the changed
   moments. Explain what the viewer sees, whose response carries the scene,
   and what the staging or cut emphasizes. For the first review, keep the
   playbacks silent and make the explanation available alongside them and
   through the assistant on request. This keeps the stills quick to watch and
   lets the producer ask for detail at a particular moment.
4. Let the producer select A or B, or request a third treatment with notes
   informed by both. The selected revision, its crew rationale and its
   verse-linked staging become input to the existing pipeline. Reconcile all
   estimates against the complete Hatam performance during alignment and
   timed planning. Retain the unselected alternatives and their rationale for
   later review. In production, use 1080p for selected shots where visible
   expression or gesture needs the extra detail. Use 720p for standard shots.

### Illustrative Mark 7 comparison

Draft A follows individual vulnerability and relief. Draft B follows how
people notice, listen and respond to one another. Both show the complete
chapter, including the teaching in 7:6–13 and 7:14–23. These are sample
directions to demonstrate the review, ahead of the crew's planning runs.

| Story point | Draft A | Draft B |
| --- | --- | --- |
| Opening, about 24 seconds | Establish the gathering place and move in to the disciples at rest. | Establish the gathering place through shared meal details and end with people in the same space. |
| 7:1–5 | Stay with a disciple as a simple act of eating draws scrutiny. | Hold on the moment a visitor notices the hands and the attention shifts to Jesus. |
| 7:14–23 | Inside, hold on a disciple's earnest question as the public exchange gives way to private teaching. | Outside, watch people turn and make space when Jesus calls them to hear. |
| 7:24 | Hold on Jesus in the quiet of the house before the mother arrives. | Establish the house as a place of privacy and end with a clear view of its entrance. |
| 7:25–29 | Stay near the mother as she falls at Jesus' feet and gathers herself to speak. | Give her reply room to land, with a shared frame so the viewer can read the exchange between her and Jesus. |
| 7:30 | Follow the mother's gaze to her daughter lying on the bed and hold on her relief. | Let the child at rest carry the reveal, then bring the mother into the frame at the bedside. |
| 7:31 | Let a close view of the travelers' pace and tired posture give the journey time to register. | Give the route transition a wide view and keep the group together in the landscape. |
| 7:32–33 | Follow the man's perspective as Jesus takes him aside and gives him his full attention. | Stay on the people who bring the man long enough to show their concern as they ask Jesus to help. |
| 7:34–35 | Hold on the first instant the man's expression changes as he hears, then show him speak plainly. | Let Jesus' sigh set the pace, then hold a two-shot through the man's first clear speech. |
| 7:36–37 | Give one witness time to take in the change before the group reacts. | Show astonishment spreading across several faces as the witnesses proclaim what happened. |
| Ending, about 16–24 seconds | Return to the healed man's face and let the moment settle. | Let the witnesses' final expressions settle in a wide view of the same setting. |

## Implied Emotion within the existing shot plan

Continuous-speech update (2026-10-14): a confirmed run supplies the speaker,
covered verse range and exact outer audio bounds, while its internal verse
timing remains approximate/unresolved. Scene headings and picture changes may
cross that range without splitting the soundtrack or prompting for each verse's
exact word boundary. A confirmed run spanning a narrative scene heading supplies
its speaker to both scenes. It does not turn the heading into an audio edit.
Initial casting marks such coverage as needing an exact performance/phrase
window rather than claiming the whole speech's duration belongs to each verse
shot. Coverage-manifest construction uses saved exact shot bindings and reports
`needs_exact_interval` for unbound run/partial-range timing; existing generated
or accepted beats are retained. June owns attribution/alignment evidence, Kit
consumes exact performance windows, and Nell changes picture under continuous
audio. Emotion inference alone cannot provide phrase timing or authorize a pause.
See [audio and speakers](audio-and-speakers.md).

The shot planner treats emotion as an inference about **how people respond to
an event the passage already supplies**, not as permission to add an event,
line, or theological claim. For every scene its saved reasoning identifies
the textual trigger, the people affected, the emotional progression, the
intended intensity, and any uncertain interpretation. Shot actions make the
response filmable through specific facial, hand, body, or group behavior.
The source-grounded reasoning and shot action are the v1 record; this does
not create another pipeline stage or a separate emotional soundtrack.

After a healing, for example, the healed person may first be stunned and
then cautiously test restored movement before showing amazement. Nearby
witnesses may react at different moments with looks, breath, gasps, or
restrained applause. An opposing group may respond with visible frustration
and depart where the text says it does. A broad celebration or dance is a
passage-specific proposal for cultural and producer review, not a default
assumption about a people group. Contrast should preserve the scene's next
narrative turn, not drown it out.

The Director owns the progression; choreography specifies beginning, change,
and end of the physical response; cinematography supplies distinct coverage;
sound design proposes separately controllable nonverbal ambience; and script
supervision checks source, canon, speaker, causal order, and scene geography.
Prefer a motivated angle within measured narration coverage to a new clip.
When a short non-lip-sync reaction shot is needed, it follows the existing
generation, cost, review, and approval gates. No reaction may stretch or
replace source speech, show a listener mouthing it, or create intelligible
dialogue. Stage 7 judges the emotional progression on the assembled cut and
holds uncertain or unsupported inferences for producer review.

## Shot Planning as Multi-Agent Collaboration

Each film-production role named in `docs/PRODUCT_VISION.md` (director,
cinematographer, choreographer, costume designer, lighting designer, staging
designer, script supervisor/continuity, colorist, sound designer, composer)
is implemented as its own agent, not folded into one monolithic planning
call. For shot planning specifically, the core participants are the roles
that actually shape a shot: the director (scene purpose and emotional
intent), the cinematographer (framing, camera movement, coverage, light),
the choreographer and staging designer (blocking and action), the costume
and lighting designers (what's visually present), and the script
supervisor/continuity role (keeping characters, props, and exact Scripture
wording consistent with what's already been approved). Colorist, sound
designer, and composer typically engage later, closer to post-production,
but may weigh in during planning when a shot's plan depends on them (e.g. a
shot built around a musical beat).

These agents plan a chapter's shots by **interacting with each other**, not
by each independently proposing in isolation and having the results merged
silently. A director's stated intent for a scene should visibly inform the
cinematographer's coverage proposal; a staging/blocking choice should be
checked against continuity; a disagreement (e.g. a proposed shot the script
supervisor flags as inconsistent with an established character detail)
should be visible as a disagreement and its resolution, not silently
smoothed over.

## Interaction Log

Gap negotiations send the complete current idea to the Production Director,
including its exact shot anchor, cast, framing and camera direction. A revision
must be reviewed from its revised fields; a shortened description that omits an
already supplied anchor can otherwise exhaust the bounded negotiation on a
false missing-field objection. Original ideas, replies, costs and verdicts
remain in the existing negotiation log.

A returned malformed first-pass planning reply may be corrected by continuing
the same saved run from its exact completed role prefix. The caller verifies
the unchanged brief, original successful event outputs and returned failed
reply before resuming. Completed roles are neither called nor logged again;
the prior calls still count against the original cap. The rejected event,
costs and pre-continuation envelope remain retained. Planning Picture Editor
replies contain intent, with executable edits, pauses, audio cues and generation
requests left empty for the existing editing and finishing controls.

An unresolved disagreement, or a chapter reaching a reviewable state, is
also a candidate producer-notification event — see
`docs/design/notifications.md`.

The full multi-agent planning interaction for a chapter is captured as a log
— who (which role) said what, in what order, including proposals,
objections, and the final resolution — and that log is accessible from the
UI alongside the resulting storyboard, not just the storyboard's final
output. This follows the same reasoning as `AGENTS.md`'s existing principle
that a judgment call about content should log its reasoning so a human can
review and correct it, applied here to the planning conversation itself
rather than only to the pipeline stage's final decision. A producer should
be able to open a chapter's storyboard and see *why* it looks the way it
does — which role proposed what, and how any disagreement was resolved —
not just the final shot list.

### Shared scene-space plan

October 14: the [reference workflow](../production/CODEX_LTX_REFERENCE_WORKFLOW.md)
gives the authorized assistant a Blender snapshot helper for the Shot Planner.
Leon supplies source-grounded camera intent, Arlo the retained set evidence;
explicit model/version/hash, metre-space camera/target, lens/sensor and scale
are retained with the candidate. The original model is never saved over.
Pippa remains declared; no automatic worker/geometry reconstruction is claimed.
Existing target-set review and canon authority still control use.

The [FDL v2 design](film-description-language-v2.md) proposes a small versioned
JSON snapshot plus prose for this existing handoff: persistent canon/set facts,
local scene state, composition and timed clip changes remain separate. Its
anchor-inspection example records observations and proposals for approval;
accepting an image does not promote every depicted detail to canon. This is a
design contract only, not an additional stage or a new chapter-plan signature.

Before the individual shots for a recurring location are finalized, planning
records one shared spatial-continuity description: the location's relative
scale, stable architectural anchors, and staging zones. This is a
producer-reviewable production reconstruction, not an assertion that
Scripture specifies uncertain architectural details. Each shot records how
its camera relates to that shared space; a close view may deliberately omit
the wider room but may not contradict its scale or geography.

After an earlier view of the scene is approved, later keyframe generations
receive it as a set reference. It preserves room scale and visible anchors,
but is explicitly not a character reference and must not cause people, poses,
or framing to be copied. This gives a chapter continuity even before a
location has an approved archaeological research packet; such a packet may
refine the shared plan later without changing this control.

## Open questions

- How this multi-agent role model relates to the Staged Production
  Workflow's named stages in `docs/PRODUCT_VISION.md` (Story Creator, Story
  Validator, Scene Choreographer): whether each stage internally runs a
  subset of these role agents interacting, or whether the role-agent model
  and the staged-workflow model need to be reconciled into one design.
- How much of the interaction log a producer sees by default (a full
  transcript vs. a summarized version with the full transcript available on
  request).
- How disagreement between role agents actually gets resolved when it isn't
  obviously answered by Scripture text or established canon (a
  producer-decision prompt vs. a deference order between roles).
- Whether role agents are also used outside shot planning (e.g. during
  review of generated media, tying into
  `docs/design/automated-quality-control.md`) or are scoped to planning only.


### Continuity across shots and sections

Plan departure, elapsed time, landing and arrival as connected actions. Track travel companions, vessel capacity and direction. Introduce a gathering in stages. Vary principal listeners without losing established witnesses. Allow setup, contact, release and response, including brief sensitive actions in Scripture order.

For water travel, check draft and waterline against the load. Keep the hull afloat as the bow reaches shore and show the transfer of weight into the shallows. Match the next angle. A boat high on the beach needs a visible cause.

## Action and geography across angles

When the text describes an action and its outcome, reserve moving coverage for both, including relevant materials and the final count. Show the change of posture or distance leading into contact and separation. Allow offscreen travel time without adding dialogue. Give each destination a recognizable landmark and a different angle from earlier travel. Track where individual listeners settle across reactions and wide views.

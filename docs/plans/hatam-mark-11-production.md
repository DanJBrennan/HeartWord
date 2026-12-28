# Hatam Mark 11 production

**Status** — Plan approved. Production has not started.

Produce an editable, Scripture-faithful Hatam chapter for private review, using the established Hatam voices and a cumulative **$100 ceiling**. Preserve the original recording and text, including narration, pauses, speaker assignments and word order. Deliver clean material that can be mapped to other languages. Dan deferred the decision about ElevenLabs conversion for those languages. Keep the Bartimaeus pilots private.

## Before staging

1. Read [Current Goal](CURRENT_GOAL.md), the repository instructions, [Product Vision](../PRODUCT_VISION.md), [Non-Goals](../NON_GOALS.md), [Architecture](../ARCHITECTURE.md) and [User Workflow](../USER_WORKFLOW.md). Use the existing pipeline stages and their design guidance. Find the correct project, inspect existing work, back it up and record source hashes before applying changes. Keep the accepted Mark 10 and its chapter-only faces separate.
2. Compare each event with the other Gospels before canon preparation, casting or shot design. Check the edition's cross-references and unlisted parallels. Record differences, gaps, visual choices and reasons. Follow Mark's sequence, geography and speakers. Recheck at Scripture and picture review.
3. Reconcile the entire Hatam reading with its own text and original audio. Record speaker, addressee, first and last words, source clock, intended coverage and visual action for each phrase. Audit every handoff and sample other lines as described in [the alignment guidance](mark-language-mapping.md#when-to-stop-asking-for-alignment-approval). Surface uncertain names, variants, omissions and disputed speakers. Retain existing approval gates for new identities and unresolved source decisions.

## Five practices for this chapter

### 1. Prepare language mapping during the first edit

Build the Hatam timing first. Where authorized alternate recordings are available, compare narration and direct speech durations by event before ordering footage. Use each translation's own speaker assignments. Keep separate source and film clocks. Never speed up the recording to fit an edit.

For each location, select an establishing view and two distinct silent reactions or alternate angles where the edit needs them. Reuse existing coverage first. Retain natural motion before lip-sync, closed-mouth listening takes, text-free pictures, editable titles, original voices and separate audio stems. Keep at least a second of usable material at each end where possible. Record source hashes, canon versions, angle, crop, native speed, usable range, action start and end positions, and dependent edits. Check that each asset can be located and reopened.

### 2. Direct movement at natural speed

Give each shot an observable action, its cause and time to finish. At normal speed, check feet against the ground, weight transfer, hands, gaze and independent background motion. Let a listener shift stance or make room when supported by the passage. Protect quiet moments from distracting business. Do not invent dialogue, jokes, conflict or new events. Specify real-time movement in the prompt and review the native take before retiming. Record any editorial stretch, interpolation or speed exception and its reason.

### 3. Review each encounter before assembling the chapter

Inspect the first representative take for each role and setting before ordering more. Check identity against the approved reference, action, lighting, wardrobe, framing and articulation against the actual recording. Choose LongCat performance from the voice and scene. Inspect jaw opening, pauses and final consonants. Preserve the original mix when adjusting visual handles.

Play each assembled encounter at 1× with intended sound and at least two seconds of adjoining material where available. Log time, issue, importance, correction and acceptance check. Resolve material errors before accepting the encounter. Record the accepted picture and audio hashes. After a change, review the affected shots, joins and dependent edits, including downstream cue changes. Reuse verified unchanged work. Retain an editable cut and rollback point for each accepted encounter.

### 4. Use Packet first and recover unfinished work on Vast

**Production decision** — Use the [Mark 11 operator queue](../production/PACKET.md#hatam-mark-11-operator-queue) for eligible LTX and LongCat batches. Prefer Packet. Move only unfinished takes to Vast after confirmed capacity rejection, a verified startup timeout or measured risk of missing the rental deadline. The studio worker still stops on failure. Offline simulations passed. Observe the first production handoff and compare both receipts against the dashboards before relying on live billing unattended.

- Start with one representative job for each model queue. Compare warm step times with recent successful runs for the same model, GPU, resolution and duration. Investigate sustained times above twice the baseline. Exclude cold setup from the step comparison and include it in total cost. A slow step alone is insufficient reason to abandon a nearly complete take.
- On a confirmed capacity failure or projected timeout, stop adding work to that worker. Download and verify completed outputs. Confirm release or absence by unique rental identity and reconcile charges or reserve unresolved exposure. If ownership or termination is uncertain, hold the affected jobs. Never duplicate a live rental.
- Submit only missing takes with the same approved inputs, model settings, seeds and hashes. Use a fresh rental ID and a separate output directory. Verify host suitability, transfer cost, deadline, data permissions, shutdown guard and remaining budget before each dispatch. Stop after two related failures to diagnose the cause. Keep credentials and unrelated media off rented machines.
- Before activation, exercise the handoff without paid rentals. Simulate unavailable capacity, a slow partial batch, an ambiguous timeout, a returned file with a bad hash and a budget overrun. Verify each completed take is retained once, an unknown rental blocks duplicate spending and an over-budget fallback never starts.

Count actual charges, prepaid use, storage, transfers, failed attempts, retries, reviews and outstanding commitments once. Record included credits separately. Keep $25 initially available for repairs and finishing within the $100 limit. No top-ups. Log queue, startup, transfer, render, idle and review times, accepted seconds, cost per accepted take, provider receipts and confirmed shutdown. Use measured cost per usable second to refine dispatch.

### 5. Check continuity across the cut

Compare the last frames of each shot with the opening frames of the next. Check hand and prop positions, wardrobe, screen direction, distance, crowd placement and the cause of movement. Keep room for the full action, including standing headroom and the first step. Inspect faces in foreground and background at delivery resolution. Flag generated text, extra accessories, mouth copying and soft faces in motion.

Show the correct face at the first audible phrase unless the entrance is deliberately offscreen. Check the return to narration as carefully as the entrance. If the reader sounds like the previous speaker, cut to a listener or relevant action when the reader resumes. Time the listener's reaction to the words that cause it. Listen for clipped syllables, abrupt ambience changes and unintended silence. Log both clocks and the reason for exceptions.

## Private handoff

The last pass covers the entire export under the repository review requirements, even after incremental reviews. Check every frame against the edit, play the full master continuously at normal speed with sound, inspect every entrance and ending and report any limits honestly. The earlier Mark 10 autonomous review exception was chapter-specific. Keep all revisions and evidence tied to master hashes.

Deliver the private master, editable timeline and linked media, source and speaker tables, parallel-account record, reusable footage inventory, cost reconciliation and timestamped issues. Report original reuse separately from newly shared coverage and language-specific lip-sync. Check that the package reopens and that no paid workers remain. Update [Current Goal](CURRENT_GOAL.md). Publication requires a separate decision.

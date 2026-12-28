# Mark in many languages

The [Hatam Mark 11 plan](hatam-mark-11-production.md) identifies the practices adopted for the next chapter. The accepted Mark 10 film remains unchanged. Dan deferred the decision on replacing voices in other languages. Keep the recorded performances and clean dialogue sources available for either choice.

## Bartimaeus pilot results

On 28 December 2026, two private edits of Mark 10:46–52 used the original recordings at natural speed and the approved Hatam cast images. Both passed the Mark 9 autonomous review procedure. Dan's continuous review and native language checks remain open.

| Measure | Meyah | Sougb |
|---|---:|---:|
| Recording | 130.97 s | 168.43 s |
| Direct speech excluding handles | 36.10 s | 34.84 s |
| Speaking cues / LongCat segments | 7 / 15 | 8 / 15 |
| Picture from the original sources | 42.94% | 36.21% |
| Added silent shots | 26.15% | 40.24% |
| New articulation including handles | 30.92% | 23.55% |

Sougb runs 37.46 seconds longer despite having 1.26 seconds less direct speech. Its crowd rebuke is direct speech. Meyah reports the rebuke through the reader. Plan by speaker and event in each translation. Size the library of silent shots from the narration gaps. Both edits together shared 2,025 identical decoded frames (84.38 seconds). Count original reuse separately from material that can be reused in future. Neither met the proposed 75% original reuse target.

The review caught a shared hand reset, lost headroom during the rise and faces leaving the shot during the walk. Preserve a complete standing pose and the first step in action masters. Match performance direction to the recording. In Sougb, check the apparent name variation at 00:17 and 00:30 with a native listener before release. Strong alignment scores did not resolve it.

The five matched tests used the same references, prompts, seeds, audio and rendering scripts. Packet's two successful sessions totaled 38m18s and Vast's 41m51s. Packet was cheaper. Repeated request identifiers confounded some earlier availability results. In the longer pilot Packet returned five lines, two slow workers were released and another returned only one take. Vast completed the remaining ten lines and 12 silent shots. All recovered speech jobs used one host. These results do not establish general provider reliability.

Observed wallet changes totaled $7.70, approximately $1.96 for the comparison and $5.74 for the pilots including failed work. This is about $1.15 per pilot minute in GPU account changes. It excludes creating the original film, local costs and human review. There was no independent rebuild control. The proposed one-third cost target remains untested.

The LongCat 1.6 worker used 93 frames for the first segment and 80 per continuation at 25 fps. A 3.75-second Sougb input needed 94 frames for 3.12 seconds of speech plus handles. Test reducing verified trailing silence in the model input by 40–80 ms and restoring the visual handle in the edit. Preserve the master audio and check the last consonant. Estimate savings from the resulting segment count before changing a shot.

Private evidence lives under `E:/HeartWord/Bartimaeus-20261228` in `Comparison.md`, `Pilot.md` and `Review9/Review.md`. Use `Review9/Compare.html` for timed comparisons.

## Start with one encounter

For the next test, use the same Mark 10:46–52 encounter and existing silent footage pool with another authorized recording where the community accepts the visual cast. Measure the additional work before commissioning new footage. Check the actual target reading against its own text, including verse boundaries. Do not derive a performance from an English paraphrase.

1. Preserve the clean picture before lip sync, original motion at native cadence, reference stills, approved character versions including chapter-only overrides, seeds and crop coordinates. Keep a handle of at least one second on either side where possible. Retain original durations and editorial speed separately.
2. Keep dry speech by speaker, narration, room tone, effects and music separate. Retain title-free and caption-free masters, editable titles and references to the authorized texts. Store words, phrase boundaries, reference, speaker, addressee, delivery, and the action that must coincide with the words. Source and film clocks must remain distinct. Hatam Mark 10 begins 16 seconds into the film.
3. Mark each shot as reusable, new articulation, text replacement, or action needing new staging. Save listening shots with closed mouths. Flag shots where incidental mouths followed the speaker. Do not feed a previously lip-synced face through another generation if the clean take exists.
4. Give each language its own timeline keyed to the same Scripture events. Align the natural target audio first. Start a reply on the correct face, cut to a listener for an internal phrase if needed and return for the final syllable. Keep the transition from calling to standing to answering in Mark's order. Do not shorten words, accelerate the recording or stretch a walk to fit.
5. For longer readings, use an unused reaction, alternate angle, or action already supported by the passage. For shorter ones, remove optional coverage first. If a language has a different textual reading, explicitly account for it with the local translation team. No invented bridges.
6. Lock the shared shots once. Queue both languages together by model and settings, with distinct audio, output directories and approval records. Never share a voice without permission. Keep a visual change local unless it really corrects the shared master. Recheck every dependent language after a shared change.

Compare each target against building the encounter independently. Measure accepted seconds reused, new lip-sync seconds, added footage, staff minutes, time to first acceptable cut, failed takes and all-in cost. Advance to a chapter only after both encounters pass fidelity checks. A useful initial target is 75% picture reuse by duration and mapping cost below one third of the source production cost. Treat these as hypotheses to measure, never reasons to compromise a line.

## Review at the point of change

| When | Review | What permits progress |
|---|---|---|
| Before rendering | Listen to each speaker entrance and exit, see the text, compare parallel accounts and resolve ambiguous attribution. Check the casting and intended action. | Every source event accounted for once, no invented speech or action with new narrative meaning. |
| First take per role or location | Compare face, hair, clothing, light, gait and mouth direction against canon and the previous accepted angle. | A passing representative take before ordering more. |
| Every take | View at 1× with sound. Check face detail through motion, closures in pauses, jaw peaks, onset, final consonant, listener mouths and body mechanics. | Accept, trim, repair locally or regenerate only that take. |
| Each encounter | Play the assembled exchange, including two seconds on both sides. Check pacing, emotional progression, offscreen entrances and reader joins. | Freeze the encounter with picture and audio hashes. |
| Every revision | Review changed ranges with handles, dependent joins and any repeated source. Compare unaffected decoded frames and audio packets. If timing moves, review downstream transitions on the new clock. | Show Dan one short before-and-after reel with jump links and remaining decisions. |
| Release | Run whole-file technical checks, the agreed Mark 9 review and one final continuous screening by Dan. | Signed-off master, correct editions and checked public links. |

Prefer a dozen short checks while the set and model are still available over five full-film correction rounds. Release a GPU when the next useful job is blocked by review and the estimated idle bill exceeds a restart.

### When to stop asking for alignment approval

Start exception-only review with the next Hatam chapter. Automatically advance unambiguous lines after exact text reconciliation, contiguous audio coverage, verse order, speaker identity and independent boundary checks pass. Compare the first and last phrase of every speaker change with the actual recording. Route uncertainties, missing or repeated words, disputed speakers, unassigned audio, reading variants and conflicting timings to review. Never silently normalize a difference in meaning.

Text coverage of 100% cannot prove timing or attribution. For initial calibration, flag separate alignment estimates more than 120 ms apart at a speaker boundary. Audit every handoff and a stratified 10% of other lines, including fast speech, names and low-confidence passages. I would retire the routine chapter alignment sign-off after two consecutive clean audits with zero missed text or speaker errors and no audible boundary cuts. Reopen the gate after any critical miss. Calibrate again for each new language, reader and alignment model. A native listener should assess the pilot and ambiguous lines. This concerns alignment only.

## Make motion believable

Of 139 placements in the accepted Mark 10 edit, 27 use motion interpolation and 23 contain an explicit constant stretch. These counts overlap. The edit instructions slow portions of shot 1.02 to 75%, 1.11 to 54% and 7.07 to 46%. This demonstrates an editorial contribution. It does not measure the model's inherent pace. See the private delivery file `private/retiming.csv`.

Request the required duration at 24 fps with extra handles. Describe the starting pose, the action in real seconds and where it ends. Compare raw generation, conformed clip and final placement at 1×. Check presentation timestamps, frame duplication, native frame rate, gait, hand contact and acceleration. If the raw take is slow, change the action or duration before interpolation. If only the edit is slow, shorten the cut or add another view. Try ordinary motion at 1× first and flag speed outside 0.95–1.05 for a reason. [LTX pipeline timing](https://github.com/Lightricks/LTX-2/blob/main/packages/ltx-pipelines/docs/pipelines.md) distinguishes frame count and playback duration.

| Passage | Action to request | Safeguard |
|---|---|---|
| 10:1–9 | One listener shifts a knee to see past the person ahead. The neighbor turns toward the questioner, then back. | Stagger reactions. Keep mouths still. |
| 10:13–16 | The mother redistributes the child's weight before stepping forward. A disciple lowers his blocking hand when Jesus welcomes the children. | Show the reason for the change. Keep the child's posture continuous. |
| 10:17–22 | A planted foot, a transfer of weight and one smooth rise. Hold the quiet look before departure. | Preserve the pause and Jesus' loving attention. |
| 10:32–45 | The group changes spacing on the road. A disciple moves half a step for a clear view. At verse 41 two disciples exchange a glance and turn toward the brothers. | Mark supplies fear, astonishment and indignation. Teasing, shoving or an invented contest would assign motives and change the scene. |
| 10:46–52 | A nearby listener turns at the first cry. The crowd makes room after Jesus calls. Keep the cloak, rise and step causally connected. | Show the response after its cause. Protect the contrast between the cries and the quiet request. |

For each location capture one wide view and two distinct silent reactions, about 3–5 seconds each, with matching light and eyelines. Let important lines land in stillness. Give one background person a task at a time. Scratching or adjusting clothing can work at a transition, but repeated incidental gestures will compete with the speaker.

## Spend the next dollar where it buys a usable shot

Revision 12 spent $9.46 for 16 distinct selected LongCat takes. $6.41 went directly to selected takes. Counting everything gives **$0.59 per selected take** versus $0.40 from selected attempts alone. The $3.05 difference is about 32% of the bill. Do not count a split take twice, or charge two listening shots extracted from it as separate generations. This sample is one correction batch, not a quote for the next chapter.

For each provider, machine, model version, resolution, duration band and job type, record the billed interval, queue time, setup, transfer, generation, QC, idle time, storage, egress, retries, termination receipt, approved take and usable seconds. Reconcile totals against invoices. Divide total spend including abandoned work by distinct accepted takes and separately by unique accepted seconds. Keep delivery time and cost as separate measures. With no successes, mark a configuration unproven.

1. Compare the same small set of approved test inputs, including a quiet close-up, a cry, two faces, a walk and a crowd. Keep seeds and settings comparable and grade blind. Measure cold and warm runs separately.
2. Require memory fit, approved data handling and acceptable identity, natural motion, speech and reliability first. Of the qualifying offers, prefer the lowest expected cost per accepted second that can meet the deadline. Use observed startup and 90th percentile completion time. A cheap GPU that often fails can lose to a faster one.
3. Start one worker per useful model queue. Pack similar jobs together. Add the next worker only when remaining ready work justifies another cold start and the current queue would miss the target. Keep unproven offers to one small trial at a time. Stop after two related failures and inspect the cause. Reuse a warm worker only while there is ready work.
4. Keep the $100 film ceiling including errors, credits used, storage and paid review. Initially reserve $20 for repairs and $5 for distribution and verification. Stop new dispatch if actual spend plus open commitments and required reserve would exceed the ceiling. This is a planning suggestion, not new purchase authority for other films.

### Object storage and model caches

Keep a private, versioned master store for approved reusable assets. Send one signed shot manifest per job with expiring access to only its inputs and output. Separate public downloads from unreleased media. Verify content hashes on arrival and before releasing a worker. Keep raw voices, credentials, project databases and unrelated languages out of shared images. Use only weights with suitable distribution terms.

Start with one regional object store plus a disposable local model cache. Do not duplicate the whole library per provider. Preload common model weights, runtime and dependencies once per worker or attach a persistent volume where repeat jobs and availability justify it. Download only changed references and audio. A remote bucket still needs a network transfer into the worker. A machine-local volume can save more loading time but limits placement. [Vast volume placement](https://docs.vast.ai/guides/instances/storage/volumes) and [transfer methods](https://docs.vast.ai/guides/instances/storage/data-movement) illustrate the trade-off.

Break-even per month is storage and refresh charges divided by the savings per successful warm start, including avoided transfer cost. For example, $6 monthly storage and eight minutes saved on a $0.90/hour worker save $0.12 a start before bandwidth. That takes 50 warm starts to break even. Count actual cache hits and extra waiting for a particular host. Benchmark cold download, regional bucket and warm volume over identical batches before investing. A provider-specific price and reliability study is a separate next step.

### OpenRouter

Trial it as a second opinion for visual review and structured text comparisons. It can route model inference and handle [video inputs on compatible models](https://openrouter.ai/docs/guides/overview/multimodal/videos). Keep the existing GPU scheduler responsible for LTX and LongCat jobs. Pin a model and approved endpoints during comparisons. Use [provider routing controls](https://openrouter.ai/docs/guides/routing/provider-selection), disable unapproved fallbacks and enforce strict retention settings for private footage. Start with authorized public excerpts.

Blind-test 20 known defects and 20 accepted controls, including the ruler's pause, Jesus' face, crowd lip leakage, exaggerated jaws, natural blinks and intentional offscreen entrances. Require time, frame, speaker, evidence and confidence per finding. Compare missed defects, false alarms, turnaround and cost per confirmed issue with the current critic. Keep deterministic audio, text, frame and mouth tests in place. A model must never rewrite or certify Scripture.

## Build anticipation for the whole book

Use a 30-second invitation, a 12-second vertical version and an audio-only invitation. Start with a local speaker identifying the language. Use an uninterrupted approved excerpt once the language recording is cleared. Preserve the exact recorded words and do not splice separate sayings into one quotation. Before dubbing is ready, use a silent scene and clearly labeled local narration about the work.

| Seconds | Picture and sound |
|---|---|
| 0–4 | A local reader opens Mark. Show the community's preferred language name. |
| 4–12 | From the chapter, use Jesus welcoming the children or Bartimaeus hearing the crowd. Choose one encounter and leave room for the voice. |
| 12–20 | Show a real local reviewer listening and checking a line, with permission. Explain that the team is preparing the whole Gospel of Mark. |
| 20–26 | Invite prayer for accuracy, wisdom, cooperation and clear understanding. |
| 26–30 | Display a short address, tested QR code, audio option and the next confirmed milestone. |

Additional footage needed is two 5–8 second shots of local readers and reviewers with consent, a quiet recording of the invitation and room tone. Capture horizontal and vertical framing. Reuse the chapter footage. Avoid promising a release date until the recording, rights and review calendar are confirmed. Give churches a low-bandwidth file to share and a language-specific progress page. Track which chapters are ready, which are being checked and how to submit a correction. Invite prayer at the first excerpt, first approved chapter and each subsequent group of chapters.

Suggested invitation outside the Scripture recording:

> We are preparing the Gospel of Mark in [language]. Please pray for the readers and reviewers, that every word will be faithful and clear, and that families will hear and understand the good news of Jesus. You can watch the first chapter available and follow our progress at [link].

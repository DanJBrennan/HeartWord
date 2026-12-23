# Current Goal

## December 22, 2026 · Hatam Mark 8 published and verified

Dan submitted the candidate approval in the corrected local review form. Commit 9a60bfe09ef80ce4ed4b025ebd0fb718234e2b15 reached main and Cloudflare deployed it. The repeat verification matched all 1,192 static files after six transient mismatches during rollout. All ten hosted downloads passed SHA-256 and attachment checks. Browser playback started on all three editions. Verified 126 sharing URLs and QR images. Public pages are https://heartlanguagemedia.com/hatam-mark-8, /hatam-mark-8-read-along and /hatam-mark-8-tb. Do not resubmit or republish.

Chrome sent a null Origin under the local preview's no-referrer policy. The same-origin policy preserves the required local origin while keeping external referrals private. The server still rejects missing, null and foreign origins. Typecheck, 911 Vitest tests and 59 Python tests passed.

### December 17 · Website source moved to GitHub

Use the [private website repository](https://github.com/DanJBrennan/HeartLanguageMedia)
as the staging baseline. Its initial commit `9f9bd44` matches all 1,042
published files. The 33 unreviewed recordings remain outside the repository.
Pushes to `main` now publish automatically. The README-only verification
commit `205557b` triggered Cloudflare version `08b2d03b` at 100% traffic.

### Optional Packet.ai rendering

[Packet.ai](../production/PACKET.md) is selectable independently for LTX
2.5 and LongCat 1.6. Defaults and active chapter edits are unchanged.
December 22 live validation on the isolated branch used private copies of
Hatam Mark 8 inputs. Both provider classes completed through the paid worker
in London after an unallocated US launch returned HTTP 409. LTX 2.5 with
GPU text encoding produced 193 frames for 2.07 in 6m15s. The lower hand
starts opening at 7.33s. LongCat 1.6 produced the same file as the earlier
Packet test of 4.06 in 21m54s, including both segments and the full 5.70s
audio. Both instances were removed. The observed wallet debit was $0.13
($0.04 and $0.09) versus about $0.36 for elapsed time at the quoted rate.
These are validation observations, not price guarantees. The live test used
an isolated spending check and bypassed the production UI and film ledger.
No published media or production configuration changed.

### December 17 · Funding section removed

Cloudflare `3f2ebb0a` introduced the [updated partnership pages](heart-language-media-site.md).
The original snapshot is `HeartWordData/revisions/hlm-no-funding-20261217/site`.
Keep the funding section off the site until Dan asks to restore it.

### December 17 · Nepali narration awaiting review

The [private draft](heart-language-media-site.md) adds 33 recordings to the
nine live stories. Open `HeartWordData/revisions/hlm-nepali-stories-20261217/Review.html`.
Review pronunciation, Simon's title in story 16 and the wording for children
before publication. Rebase the draft on the latest live site before release.

### December 17 · Listen & Play live

Cloudflare `ed808bbe` introduced [Listen & Play](heart-language-media-site.md).
Verified all 1,042 files after retries and all 36 localized film and directory
pages. Nepali narration currently covers nine distinct Mark 7 stories.

### December 17 · Watch this character live

Cloudflare `d2db2592` introduced the approved [scene links](heart-language-media-site.md).
All 1,040 live file hashes matched. Chrome verified all 104 distinct starts
across 11 editions, three directory languages, return navigation and blocked
autoplay. The preflight audit checked 1,107 localized links. Shared crowd and disciple
scenes give context. Individual faces in the older ensembles are uncertain.
All 900 repository tests and 26 Python cast tests passed.

### December 16 · Nepali interface and Mark 7 narration live

Cloudflare `561cca0e` was the [Nepali release](heart-language-media-site.md).
Its rollback files are in `HeartWordData/revisions/hlm-nepali-ui-20261216/site`.
All 1,038 public hashes matched. Live checks covered 22 Nepali pages at three
widths, all 13 portraits in the directory and both chapter editions, language
switching, all nine original recordings and all 42 download headers. The
218 Nepali QR codes decoded before deployment. Staging passed 900 repository
and 22 Python cast tests. Fluent wording and pronunciation review remains
recommended. The offline reviewer file stays private.

### December 16 · Earlier bilingual film libraries release

The [library release](heart-language-media-site.md) was Cloudflare
version `3204dbb0`. Its rollback files are in
`HeartWordData/revisions/hlm-libraries-20261216/site`. All 784 production
files matched the local hashes. Live Chrome checks covered mobile and desktop
navigation, language switching, copied links, QR display, bookmark redirects,
English and Indonesian biography playback and video and audio starts in all
three film languages. The 42 download headers matched. No WhatsApp messages
were sent. Staging verified 436 QR codes and 738 profile controls. All 900
repository tests and 18 Python cast tests passed before deployment.

### December 16 · Private Nepali Mark 7 listening pilot

Open `HeartWordData/revisions/nepali-mark7-biographies-20261216/index.html`
offline. Nine Nepali retellings cover all 13 portraits. The English sources,
Scripture references and review prompts accompany each clip. The MP3s and
script are in `Mark-7-Nepali.zip`. ElevenLabs Alice v3 used 2,241 included
credits for 2m47s. All nine were auditioned, decoded and played offline in
Chrome at 320 and 1280 px. Ask a fluent Nepali reviewer about the accent,
variable pronunciation of येशू, ख्रीष्ट for Messiah, फोनिके and vocabulary
for children before publication. Production remains unchanged.

### December 16 · English and Indonesian biography narration published

The [336-file speaker release](heart-language-media-site.md) is the new
production baseline, version `1a6abea3`. It contains 84 English and
Indonesian recordings for the 42 distinct profiles. Both directories and
the chapter profile panels use the same on-demand MP3s. Future releases
reuse unchanged recordings and report missing ones before staging.
Local playback, all 900 repository tests and 14 cast tests passed.
No Hatam, Meyah or Nepali biography translations or recordings were made.

### December 16 · Meet the Characters directory live

The previous 250-file release introduced the directory.
[English](https://heartlanguagemedia.com/characters) and
[Indonesian](https://heartlanguagemedia.com/id/characters) each list 59
portrayals across eight chapter casts. The existing staged publication
command now regenerates both directories and updates the sitemap. Keep
the separate review and deployment step. Films and PDFs are unchanged.

### December 16 · Bilingual character profiles live

Use the [246-file release](heart-language-media-site.md) as the new baseline.
All 11 chapter editions have clickable portraits in English and Indonesian.
All 332 portrait links across 16 guides target profiles with Scripture references.
The [release command](../USER_WORKFLOW.md#meet-the-cast-at-publication) reuses
the profile library and holds new or incomplete entries for review. Existing
group portraits describe shared actions. Dan approved the distinctions
recorded in the release notes. No character approvals or films changed.

### December 16 · Indonesian cast translations automated

The [release workflow](../USER_WORKFLOW.md#meet-the-cast-at-publication)
automatically translates familiar names and roles. New labels no longer
all require manual translation. The private `translation-review.json`
collects uncertain cases for Dan before PDF generation. The current eight
casts have no unresolved captions. A staging rebuild matched all 187
published files, so production remains on `2bf2f9e2`.

### December 16 · Automatic book mapping for chapter releases

The [publication command](../USER_WORKFLOW.md#meet-the-cast-at-publication)
now resolves staged catalog IDs to existing language, book and chapter
records across 66 books. The release test used temporary projects to
check 132 English and Indonesian PDFs, thumbnails and both sets of links.
A fresh build from the real Mark projects matched all 187 files of
`2bf2f9e2` byte for byte. No deployment, database migration, workspace
creation or source ingestion change was needed.

### December 16 · Bilingual cast guides published

Use the [187-file release](heart-language-media-site.md) for future changes.
The Indonesian catalog and all 11 chapter editions now open Indonesian
one-page guides. English PDFs retain their original URLs and bytes.
Every new chapter release includes a thumbnail and both guides using
the [staged site command](../USER_WORKFLOW.md#meet-the-cast-at-publication).
Publication remains a separate review and deployment step.

### December 16 · Chapter guides and thumbnails published

The [179-file website release](heart-language-media-site.md) supersedes
the initial Nepali guide. All 11 chapter editions link to one-page guides
for Hatam Mark 2:1–12 and 3–7, Meyah Mark 4 and Nepali Mark 7. Both catalogs
have lazy-loaded thumbnails. The local and public Nepali PDF use completed
film wording. Regenerate from approved portraits using the
[publication workflow](../USER_WORKFLOW.md). No film or approval changed.

### December 16 · Nepali Mark 7 cast guide published

[Meet the Cast](https://heartlanguagemedia.com/nepali-mark-7#cast)
opens the original one-page PDF. Both editions and both interface languages
link to it. Use the [140-file release](heart-language-media-site.md) for
future site work. No other chapters were changed.

### December 16 · Colab runtime reuse verified

Modal H100 remains the default. [Colab](../production/COLAB.md) now
shares one loaded LongCat model across pending single-speaker shots
in the same run. Restart an already running Studio server to load the
change. Each shot retains its own approval, checkpoint, receipt and
producer hold.

The [two-shot benchmark](../production/COMPUTE_REVIEW.md#runtime-reuse--december-16)
used an 80 GB A100 after G4 was unavailable. Shots 3.07b and 1.13
completed on one runtime in an estimated 9.27 CU, below the authorized
10 CU. Confirmed shutdown. The warm 1.13 MP4 matched the cold Colab
output byte for byte. Both candidates remain private. The live run
used isolated provider inputs. The chapter workflow was tested offline.
900 repository tests, 14 bridge tests, typecheck and web build passed.
Packet.ai remains untested and needs Dan's approval before spending.

### December 16 · Bilingual downloads and live Colab verification

[Heart Language Media](heart-language-media-site.md) now offers English
and Indonesian across all 16 pages. Share [Unduh film Hatam](https://heartlanguagemedia.com/id/#downloads)
for direct access. Cloudflare deployment `19595562` passed public checks.

Colab is configured for this Windows account. Restart any already running
Studio server to load the private environment. The [live provider test](../production/COMPUTE_REVIEW.md#integrated-provider--december-16)
on Nepali Mark 7 shot 1.13 passed using automatic fallback to an 80 GB A100.
Both attempts together cost an estimated 5.15 of the authorized 10 CU.
Shutdown and local recovery were verified. The isolated take awaits creative
review and did not change a chapter. Modal H100 remains the default.
Ask Dan before spending anything on Packet.ai.

### December 16 · Optional Colab integration

Stage 5 now offers [Colab LongCat 1.6](../production/COLAB.md) in chapter
preparation. Modal H100 remains the default. Enter a run-wide CU limit
when selecting Colab. The bridge tries G4 then a verified 80 GB A100,
checks the production revision before each allocation and can restore a
verified step-2 checkpoint after runtime loss while the local supervisor
survives. Native CU evidence stays separate from USD. Completed candidates
still require review. Unknown shutdown prevents automatic resubmission.

The prepared source archive and Python environment are local. The earlier
runtime-loss experiment below used the prototype. Following the live
integration test, 899 repository tests, ten Python tests, typecheck and
the web build passed on the updated implementation.

### December 16 · LongCat 1.6 survived complete Colab runtime loss

[Shot 1.13 recovery evidence](../production/COMPUTE_REVIEW.md#longcat-16-runtime-loss--december-16).
G4 was unavailable. Two distinct verified 80 GB A100 assignments ran
the test. The supervisor saved step 2 locally, deleted the runtime during
step 3, confirmed zero assignments and resumed at step 3 on a new runtime.
The recovered 173-frame MP4 matched the uninterrupted A100 file exactly.
Immediate balance change 5.80 CU, estimated allocation windows 6.78 CU
against a 10 CU limit. Zero runtimes after shutdown. Private review copy
in `HeartWordData/revisions/colab-api-20261216-longcat/Recovered-113-with-audio.mp4`.
This proves one inference checkpoint with a surviving local supervisor.
No production integration or chapter approval. Ask Dan before Packet.ai spend.

### December 16 · Automatic Colab fallback and recovery

[The follow-up experiment](../production/COMPUTE_REVIEW.md#automatic-fallback-and-recovery--december-16)
passed on the third run. Real G4 capacity failure triggered automatic
fallback to a verified 80 GB A100. An earlier 40 GB assignment was
released before upload. A fresh local worker resumed a synthetic stereo
WAV from a halfway checkpoint on the same runtime after forced exit.
Download matched the reference exactly. Zero active sessions and zero
burn after deletion. Estimated 0.57 CU across both API tests against
10 CU, pending final metering. No live production change. Recovery
requires the supervisor and remote storage to survive. Full runtime
loss and LongCat inference recovery remain untested.

### December 16 · Live Colab API test

[Allocation, CUDA execution and shutdown](../production/COMPUTE_REVIEW.md#live-api-experiment--december-16)
passed on an A100-SXM4-80GB. G4 was eligible but returned
`NO_RUNTIMES` in the completed operation. Check the operation result
even when create returns HTTP 200. The fallback was initiated separately
after confirming zero runtimes. A100 high-memory was ready in 32 seconds.
Verified 81,920 MiB, a synthetic CUDA calculation, successful DELETE,
empty inventory and zero burn. No chapter assets left the workstation.
This test did not qualify automatic failover or production routing.
Keep Modal as the default. Ask Dan before Packet.ai spend.

### December 16 · Compute review and benchmark baseline

See the [repository map and API findings](../production/COMPUTE_REVIEW.md).
`npm run benchmark:mark7` reports 73 historical Nepali Mark 7 renders.
`npm run benchmark:mark7 -- verify` reproduced the snapshot from local
evidence. Only shot 1.13 matches across LongCat 1.6 providers. With the
model loaded, Modal H100 took 432.18 s and Colab A100 took 818.48 s.
Keep production defaults, approval and cost accounting unchanged.

After Dan approved enablement, the Colab API was already enabled on
recheck. With Colab OAuth and the active project in `x-goog-user-project`,
all three public GETs succeeded. Without the header, specs still gave
403. Pro included G4, A100, L4 and T4 eligibility. Capacity, VRAM and
rates remain unverified. Balance was 194.04 CU with zero runtimes and
zero burn. The read-only check required no project change or GPU launch.
Benchmark implementation passed typecheck and 893 tests.

### December 16 · Colab LongCat 1.6 experiment

G4 was selectable but unavailable. With Dan's approval the comparison used
an A100-SXM4-80GB at 13.1 units/hour. Verify the actual GPU before loading
weights. Colab also assigned a 40 GB A100 on an earlier request. After
shutdown Colab showed zero sessions and 194.04 of 200 units remaining
(5.96 used against the 10-unit limit). No new Modal spend or provider change.

Open `HeartWordData/revisions/colab-g4-20261216/Comparison.mp4` under the
user profile. See README.md there for inputs, the FlashAttention repair,
measurements and review limits. Nepali Mark 7 shot 1.13 took 818 s on the
loaded Colab A100 versus 432 s on the Modal H100. Both yielded 173 frames
at 25 fps with clear caption scans. Colab caught the short opening phrase
better but brought both hands into view around 4 s. Both opened early
after the first phrase. Sampled review only. Keep these experimental takes
separate from the released film. G4 performance remains unmeasured.

### December 16 · LongCat direction and caption review integrated

The automatic speaking stage defaults to Modal LongCat 1.6 at the 720p
preset with 1.5 available at preflight or by producer selection. The
[chapter workflow](../USER_WORKFLOW.md) describes the per-shot five-level
direction control, provisional metering and review of unwanted captions.
The existing cast timing, accepted footage and ordinary scene-motion
provider remain independent. No release was regenerated.

The local scan detected the unwanted text on the original 1.6 scribe
at 920 ms. It cleared the 1.5 scribe, two other 1.6 comparisons and all
five Jesus direction tests. The encoder preserved all 330816 audio samples
in a local test with 173 synthetic frames. All 889 tests, type checking and
web build passed. Both authenticated cache checks returned a $1.89 H100
reservation. No paid GPU run was made with the integrated worker.
The last observed December workspace headroom was about $0.80.

### December 16 · Five performance directions tested

Open `HeartWordData/revisions/longcat16-comparison/levels/Review.html`
under the user profile. The five LongCat 1.6 takes use Nepali Mark 7 shot
1.13, identical reference and voice, seed 71, 480p and 25 fps. Only the
performance directions change. Levels 1–3 produced similar mouth movement.
Levels 4–5 had wider openings and more hand movement. Treat the five terms
as directing language. This test does not establish five discrete levels of
jaw movement. No caption artifact was detected in sampled frames or in the
lower-frame scan. Modal reported $1.26 for the stopped app. No production
defaults, billing settings or published assets changed.

### December 15 · LongCat Avatar 1.6 comparison complete

Modal has a separate `heartword-longcat-avatar16-weights` volume. The
on-demand runner and local review player are in
`HeartWordData/revisions/longcat16-comparison` under the user profile.
Open `Review.html` to compare the unretimed Nepali Mark 7 shots 3.07b,
1.13 and 1.10. Modal reported $2.78 including setup. Both GPU runs stopped.
In sampled frames 1.6 reduced extreme jaw opening on the mother and Jesus,
but added spurious text on the scribe's robe. No consistent timing advantage
was established. Production still uses 1.5 and neither release changed.

### December 15 · Cross-language storyboard reuse

Use [the producer workflow](../USER_WORKFLOW.md#use-a-storyboard-from-another-language)
after target scene breakdown and before new casting. The approved Hatam Mark 7
revision b2570494 passed the current-plan check. An isolated preview matched
59 shots and 13 roles. Historical Nepali timing needs explicit narrator review
at 18, 19 and 34 to meet the standard attribution gate in a fresh adaptation.
Shot 4.11 has no matching on-camera speaker. Simulated confirmations and
localized directions were used only in memory to exercise the full import.
Both released projects remain unchanged. Gemini image opinions were mocked.


### December 15 · Both Nepali Mark 7 editions approved and published

Dan approved the [Read-Along](https://heartlanguagemedia.com/nepali-mark-7-read-along)
and requested publication. Both editions are marked New. The
[Read-Along library entry](https://heartlanguagemedia.com/#nepali-mark-7-read-along)
offers 360p, 540p and the unchanged approved 720p file. All three passed
622 highlight checks each, retained the audio and played on the live site.
See heart-language-media-site.md for release 2ba2437a. No new paid generation.

Dan approved the film and authorized publication. The [film page](https://heartlanguagemedia.com/nepali-mark-7)
and [download entry](https://heartlanguagemedia.com/#nepali-mark-7) are live.
See heart-language-media-site.md for deployment 9f920779 and media checks.
The approved production master remains unchanged.

The [local Read-Along](file:///C:/Users/danbr/HeartWordData/exports/Nepali-Mark-7-Read-Along/Mark-7-Nepali-Read-Along.mp4)
has a private Timing folder containing the alignment, renderer,
word CSV, VTT and checks. The 622 words include the announcement.
The 133 lines use the Nepali text from speaker-clock.csv, aligned
against cast-review.wav with local Whisper and adjusted after checking
pauses and the mother's reply. Yellow highlighting targets a 105 ms
lead. Each word passed a highlight check on a frame during its cue.
The verse text, 7764 frames and encoded AAC match the approved source.
Agent review used selected frames and audio excerpts. It did not include
continuous viewing or independent fluent Nepali timing review.

### December 15 · Nepali Mark 7 production complete

Dan took responsibility for the uninterrupted final viewing with sound
and requested closure of the production goal. The private master and
editable project are delivered. No final viewing result or publication
approval is recorded. Only the approved website excerpt is public.
Modal closed at $11.06 gross. No further work is queued.

### December 15 update at 15:15 Eastern

Independent FCPXML reconstruction matched all 67 source hashes and
picture cuts. Rebuilding the mix from the timeline differed by at most
one 16-bit PCM step. Full 1x ffplay run with virtual sound and display
completed in 324.2 seconds, ending 3 ms apart on the player clocks.
Mark-7-Nepali-player.log is in the production folder. This machine check
does not establish perceptual lip sync. Continuous viewing with sound
remains open. No changes to the film, project or spending.

### December 15 update at 15:08 Eastern

Nepali Mark 7 private master and editable project delivered for review.
Under HeartWordData/revisions/nepali-mark7-production use Mark-7-Nepali.mp4,
Mark-7-Nepali.fcpxml and Mark-7-Nepali-review.md. Keep media paths stable.
link.cjs attach COMMITTED once. Do not rerun it or re-ingest. Project
ab34afbb-5c38-4941-a81c-5484c836f1c8 reopened in finishing with matching
SHA-256, 59 linked shots, 59 source intervals, nine cues, 13 identities,
three closing beats and zero structural findings. Assembly remains in
progress for review. No final approval recorded.

The real-time technical comparison passed all 7764 frames and 646 audio
windows with zero measured lag against the mix. Reviewed the full audio
in consecutive sections, sampled every picture piece at 720p and checked
all 11 cast entrances in consecutive frames. Continuous normal-speed
viewing with sound remains unassessed. See review notes for timestamps,
expressive mouth shapes, nod softness and implied spitting. Preserve
the approved mother v3 shift. No pending render or provider work.
Modal closed at $11.05991815 gross. ElevenLabs used 2790 included credits.
Only the approved How Do We Do That sample is public. Keep chapter private.

### December 15 update at 15:02 Eastern

First complete master in nepali-mark7-production/Mark-7-Nepali.mp4.
All 7764 frame timestamps exact, 323.500 s both tracks. No active
renders. 5.02b continues from frame 192 of 5.02. Ear and tongue contact
checked frame by frame. Use the first 27 frames of 4.06b with the
downward gesture and leave the description to the reader. Reject b2
because the hand comes up to the mouth. 4.09-reaction uses an unused
two-shot before he speaks. 4.13 ends at 6690 to keep the speaker looking
toward the elder. See hearing-edit.py and conform.py.

native-package.py Mark-7-Nepali.mp4 and edit-xml.py passed, as did
the complete link.cjs check rollback. Attach only after master checks.
Mark-7-Nepali.fcpxml has 67 picture and 11 audio elements, including
the muted original recording. Keep all revisions paths stable. No
further provider submissions. Complete sound and picture review,
record limitations, run link.cjs attach once and confirm the live
project. Keep the master private. Only the website sample is public.

### December 15 update at 10:16 Eastern

Use Teaching-review-v2.mp4, which replaces the grinning disciple with
2.14b at the same timing. 4.01 is ready and lake.ps1 continues through
4.06c before ending.ps1. 51 of 67 pieces, 6256 frames. Modal stopped
at $11.05991815. No additional paid submissions.

loadCrewBrief now selects South Asia - Nepali for Nepali Mark 7 and
keeps the project, approval and asset checks. The real project reads
13 characters, 59 shots and 59 source intervals. Typecheck and all
871 tests passed. First rollback trial of link.cjs check succeeded.
No timeline changes committed. Under the production folder regenerate
assembly-check.py, export.py NAME 0.01 6.01 and native-package.py NAME.mp4
after all pieces are in. From the repo root use node --require tsx/cjs
with link.cjs check, then attach once verified. The native clips group
the title over the recorded lead with 1.01 and the first 46 frames
of shared reaction over the source tail with 4.14. The remaining
reaction, final close and credits follow as separate editorial beats.
Preserve all pieces in the external edit. Use the full mix for review.

### December 15 update at 07:22 Eastern

The Mac completed Tyre and courtyard motion. room.ps1 is rendering,
followed by lake.ps1 and ending.ps1. 42 pieces, 5,235 frames checked.
Tyre-review.mp4 is the private excerpt at 4197–5571. At 1.07 cut before
the disciple grows a head covering. Meal-v2.mp4 uses cut points 121,
241, 587, 746 and 831. In 1.05 both jar bases move with the stone ledge
as the camera eases in. At 2026 use the 39 unused frames of 1.12 in
listener-edit.py to avoid the younger man's smirk. The selected file
is conform/1.16-reaction.mp4. See assembly-check.py for the full list.

Use conform/title.mp4 and conform/credits.mp4, remuxed at timescale
24000. The first title export lost 55 frames when the filter reset.
export.py now keeps the frame counter across changes in clip metadata.
Courtyard-review.mp4 verified 2,532 frames, uninterrupted timestamps
and matching 105.5 s of chapter mix. Run python assembly-check.py
before export.py. Full viewing with sound is still required.

### December 15 update at 02:55 Eastern

All four scene-sync takes have returned and are conformed. Check brief
softness as Jesus nods at 2:12 in 2.07 and the expressive second half
of 2.13 with the listener coverage. 27 pieces, 3,542 frames so far.
The Mac hold is cleared. After A2V the resident-only check failed
before any 3.11 submission. motion.cjs now uses the existing LTX
adapter in mark6-recovery-pilot that verifies local-only policy and
supports downloaded Fast. No files changed in that checkout. Confirmed
3.11 began at 02:54. Watch finish-tyre-2.log then meal.log. Do not
restart active jobs. The Mac took about 15 minutes per five seconds
and 30 minutes for ten seconds. No change to settled spend.

### December 15 update at 02:08 Eastern

Reject local-sync/2.02. The roster portrait held its lips closed over
the speech, with a plain studio wall. Use scene-sync/2.02 instead.
scene-packets.py preserves the original approved portrait separately,
checks the source references for the matching scene frame and verifies
identical speech. The courtyard retry clearly articulates the line.
conform.py uses its first 96 frames at 2601–2697. The local scene takes
2.07, 2.09 and 2.13 are running serially under scene-take.ps1. Their
caller removes mac-lipsync.hold once all three hashes check, resuming
3.11 and 3.09. Inspect scene-*.log and the performance folders first.
The four local windows and adjacent silent shots have matching frame
boundaries in conform.py and assembly-check.py. No further Modal work.

### December 15 update at 01:36 Eastern

Paid submissions stopped. All 16 Modal receipts, including both rejected
takes, were reconciled at $11.05991815 gross. A further $1.78 reservation
would exceed $12.50. The dashboard showed $37.46 workspace usage, $30
credits and $7.46 charges at 01:35. Keep the per-job ledger and dashboard
figures separate. See modal-stop.json. Do not resubmit 2.04 on LTX.

3.05 and 3.10 returned. Tyre-middle.mp4 carries the revised cuts from
4598 through 5328. The appeal leads into his answer without a gap.
Room-15-v2.mp4 starts at 4087, leaving 29 more listener frames at the
front to avoid a wide jaw. Match the end of 2.14 accordingly. 2.04
uses Crowd-appeal.mp4. 23 pieces conformed, 3169 frames.

After 3.10 finished, 3.11.waiting confirmed idle. Started local A2V
2.02 at 01:36 using local-take.ps1. Inspect local-2.02.log and
local-sync/2.02/performance before continuing. For the remaining local
windows 2.07, 2.09 and 2.13 use the same script from the repo root,
serially. Keep mac-lipsync.hold while using the Mac for A2V, then remove
it to let finish-tyre.ps1 resume. Check the workspace processes first.

### December 15 update at 01:09 Eastern

Both 4.07 and 2.11 have returned. Use Command-v2.mp4 with the right
edge cropped to remove an extra profile. Check the strong mouth shapes
on the command and Room-11.mp4 at 2:32 with the adjacent footage.
Gross posted $9.9163, $11.1121 with 2.11 reserved. Modal showed $6.35
charges at 01:05. One guarded 2.15 launch is waiting for 2.11 to settle.
Check quiet-2.15.log and modal/2.15 before any further submission.
The Mac queue checks for mac-lipsync.hold in next.ps1 after a take
returns. Wait for the corresponding *.waiting receipt before local A2V.
Remove the hold only when the Mac is clear to resume motion.

In the Nepali production folder, assembly-check.py reads the live
project without writing to the database. It checks the 59 shot IDs,
59 audio intervals including gaps, and 67 picture pieces. 19 pieces
verified, 2,712 frames. The local backup boundaries are provisional.
Use score.py for four original synthesized sarangi-inspired cues,
atmosphere.py for five synthesized ambience beds and soundtrack.py
for music/Mark-7-Nepali-mix.wav. No native LTX ambience is included.
3.01–3.04 had animal calls, breath or footfalls to avoid under the
mother's appeal. The mix has 15,528,000 mono samples, no speech delay,
−20.1 LUFS integrated, −1.2 dBTP. Listen with the finished picture.
The mother's reply and the group reaction have no score. The first
phrase after the witnesses enters at 294 seconds under the man's close.

### December 15 update at 01:03 Eastern

Use Tyre-arrival-v2.mp4 for 3.01–3.04. The new cut at frame 4598
lets the mother finish bowing. A left crop removes an extra person
at the edge of 3.04. Preserve the locked v3 timing in the reply.
3.05 is rendering. All remaining opening images are prepared. The Mac
motion queue continues through lake.ps1 and ending.ps1. In conform.py
use 4.06a/b/c at 6010, 6050 and 6086 for the three actions in 7:33.
Review contact, withdrawal and order in motion. Check the continuation
after frame 192 of 5.02 before accepting the final sixteen seconds.

Modal 4.07 and 2.11 are outstanding. Posted gross $9.452, $12.306
including reservations. Reconcile before deciding on 2.15. Five local
backup packets passed local-check.py against the approved cast audio.
No backup lip-sync has run. Score for the general Nepali audience using
the sarangi direction below. Keep the private full chapter separate
from the published demonstration.

### December 15 update at 00:42 Eastern

Dan approved publication of the eight-second demonstration only. The
[live section](https://heartlanguagemedia.com/#how-do-we-do-that) works
with the original Davar waveform and the first 196 frames of the locked
v3 clip. The website baseline is now `hlm-process-20261215/site` under
HeartWordData/revisions. See [release notes](heart-language-media-site.md).
Keep the full chapter private.

For the chapter, use early.py and Tyre-dialogue-v2.mp4 as the working
3.06–3.08 edit. The last words of Jesus in 7:27 continue over 18 frames
of the mother listening from frame 5047, avoiding a grimace at 3:30.3.
Use conform/3.06-short, 3.07-in, 3.07 and 3.08 in order. The 209 locked
frames still start at 5065. Cut to 3.09 at 5328. The Mac completed 3.03
and started 3.04. room.ps1 follows listeners.ps1 with eight silent shots.
All 15 scene two references, 4.01 and 4.14 are prepared. Inspect the new
3.03 bow against the start of 3.04. Courtyard-exchange.mp4 covers 1.10
and 1.11. Check the emphatic mouth shapes on 1.11, 1.17 and 1.19 with
sound before lock. 1.15 uses quiet.py and a different seed.

Modal gross $7.26, $11.27 including 1.19, 4.14 and 1.15 reserves.
The billing page showed $1.78 charges at 00:31, with credits exhausted.
Recheck it and meter.py plus exposure.py before switching. 1.19 has
returned, 4.14 and 1.15 were submitted. Pending speech angles after
those are 1.13, 2.02, 2.04, 2.07, 2.09, 2.11, 2.13, 2.15 and 4.07.
Prioritize longer performances within the chapter cap.

## In production — Nepali Mark 7, December 14, 2026

Use [the production folder](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-production/)
and `assets/source/nepali/SOURCE-MARK-7.md` under HeartWordData. Dan approved
all 48 poses for direction, the general Nepali audience, and the four
[Nepali auditions](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-production/Nepali-Voices.html).
Prithak voices Jesus, Muna the mother, Abi the principal scribe and Prince
the crowd spokesman. Keep the Davar reader on narration. Credit
[Davar Audio Bibles](http://davaraudiobibles.org) on screen and in exports.
Use the new credits.mp4 after the two closing holds. Preserve the recording
and text attributions and CC BY-SA 4.0 in Credits.txt.

The 287.400 s Davar ULB recording, 37 verse markers and Door43 text match
the pilot edition. See speaker-clock.csv, dialogue.json, cast-review.wav and
picture-plan.csv for the working edit. Verse 16 excludes the printed note.
In 34 only the command is cast. In 36 the narrator reports the instruction.
All 11 direct-speech passages have candidate takes. ElevenLabs reported
2,790 included credits including both audition rounds. Check the full mix
and all joins before final acceptance. A first listen across 22 transitions
found no clipped words. The non-dialogue samples match the source exactly.
HeartWord workspace `ab34afbb-5c38-4941-a81c-5484c836f1c8` now has the
bound Nepali ULB text and Davar audio, 52 original segments, four approved
voice mappings and 59 planned shots (18 speaking views). The external
production files still need to be linked into the edit. The project
stage has not been advanced or signed off. Avoid rerunning ingestion over
the saved speaker cuts. Title, two closing holds and credits are separate.
The catalog and parser changes passed 870 tests and typecheck. All 37
spoken verse texts matched the USFM extract including parenthetical 7:3.

At midnight December 15, Modal 3.07 and 3.07b had returned and reported
$0.72707852 and $0.87356694 gross. Hold 3.07 for an exaggerated mouth
at 3:38.4. Use [Mother-reply-v3.mp4](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-production/Mother-reply-v3.mp4).
Dan saw a delay in v2 and approved the three-frame picture advance in v3.
Use locked-3.07.json for this shot alone. Preserve the voice timing.
See modal/3.07b/edit-v3.json for the exact filter. Trim three frames
AFTER converting to 24 fps, preserving phase. The audio is identical
to v2. Check the early breath and last syllables
in motion with surrounding shots. Hold 3.06 for a camera look and strong
gesture. 3.06b uses a lower eyeline over the mother's shoulder. Keep each $1.78
reservation until reconciliation. From the production folder run
`python meter.py` and check each modal/*/modal.json before spending more.
Do not duplicate pending work. The bridge uses the cached H100 LongCat
workflow. take.py refreshes meter.py and uses exposure.py to reconcile
completed takes with metered egress, verified hashes and five minutes
of billing time. Recheck late usage before switching providers.
The workspace showed $26.52 gross, fully credited, $42.50 usage limit
and $12.50 spend limit before launch. The chapter gross ceiling below
still applies. The Mac completed 3.01 and 3.02 and started
3.03. Local queue scripts tyre.ps1 and finish-tyre.ps1 wait on receipts
for 3.04, 3.05, 3.10, 3.11 and 3.09. meal.ps1 then queues 1.01 through
1.09b. Check active processes and assets/generated/nepali/mark-7/*.mp4.json
before any restart. 3.08 returned with an emphatic ending. Review the
first phrase and consider cutting to her earlier. 1.10 submitted.
Tyre-still-review.mp4 is a timing preview only. Frames 1.01 through
1.14 and all 11 Tyre frames are in the production folder.
Use only the hash-checked approved-roster.json assets for cast identity.
The working timeline at 24 fps is 7,764 frames including the new credits.
Neither the cut nor publication has been approved.

December 15 at 00:24 Eastern. The refreshed Modal page showed a $20
workspace spend limit, $42.50 usage limit, $0 charges and $0.14 credit
remaining at 00:22. The job meter is ahead at $4.13 chapter gross,
$8.22 including open reservations for 1.10, 1.11 and 3.06b. Keep the
$12.50 gross chapter ceiling. Run meter.py then exposure.py. Check
question.log, teach-1.11.log and retake.log before further submissions.
teaching.py accepts one planned teaching angle at a time. Check the
actual picture and budget first. No automatic paid queue.

conform.py now prepares frame-counted silent picture for the working
edit in conform/. 3.07 uses the locked filter. 3.08 ends at frame 5328
and 3.09 starts there, superseding the planned 5352. This gives her
reaction another second at the first pause without touching speech.
Carry the change through to HeartWord on linking. 3.01, 3.02, 3.07
and 3.08 have initial conforms. All courtyard starting angles are ready.
listeners.ps1 is waiting on meal.ps1 to render the four reverses.
Scene 2 references through 2.05 except 2.04 are ready. Return to the
2.02 angle for 2.04. 2.05 sets the private room axis, teacher on right.

## Next production — Mark 7 in Nepali, December 14, 2026

Start a fresh thread in HeartWord on `codex/mark7-production-prep`. Aim for a
complete, editable Nepali chapter with a reviewed master. First locate the
Nepali chapter recording and matching text, verify the edition and align
verses, speakers and pauses. Check the 48 poses with Dan and establish voice
approvals before shooting. Use the approved roster below. The local
`HeartWordData` directory holds the actual cast, media and database outside Git.

Use the approved Hatam V3 and Draft D as creative references. Rebuild the
timing from Nepali. Give the mother's reply room. Preserve the intended
eight-second shared astonishment and sixteen-second healed-man close where
the recording permits. Check stationary jars, transitions, clothing and
audible dialogue at mouth openings. Consult the Nepali scoring note below.
Review the full master at normal speed with sound and record chapter-clock
findings before handoff. Obtain Dan's approval before publication.

Use Modal first for lip-sync so the Mac can render other shots. Dan will set
the workspace spending control himself. Verify the saved setting and available
headroom before use. Treat $12.50 as the ceiling for new Modal work on this
chapter, including outstanding reservations and retries. Track gross usage
separately from credits and actual charges. Reconcile pending jobs before
switching. If the next take cannot fit or funds run out, stop paid submissions
and use the [local LTX fallback](../production/LTX_LIPSYNC_EXPERIMENT.md#nepali-mark-7-fallback).
No automatic provider switch. Report progress, actual spend and unresolved costs.

Dan sent the cast handout to Ehab and told Ryan about the website and the
[Arfak local curriculum opportunity](https://www.antaranews.com/berita/5913479/pegunungan-arfak-gandeng-setara-foundation-kembangkan-muatan-lokal).
Keep Hatam audio with Indonesian TB subtitles for each chapter as a separate
future initiative. Ryan is the sole evaluation contact. Keep the complete
talking book and print PDF private pending his response.

## Website discovery, December 14, 2026

Published and verified the HLM structured data, video sitemap and 11 individual
video pages. Use `HeartWordData/revisions/hlm-discovery-20261214/site` as the
prior website baseline. The full talking book and printable edition remain private.
See [website release notes](heart-language-media-site.md).

## Nepali live-action cast for Mark 7, December 14, 2026

Dan approved the 13 Nepali faces and the standing Jesus B costume shown in
the cast gallery. All 13 character and version records are now approved.
The 14 approved assets match approved-roster.json. Jesus A and C remain
superseded. No Nepali voices, shot assignments or new poses were approved.

[Review 48 numbered poses](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-canon-20261214/Mark-7-Nepali-poses.html).
The 16 sheets are review material only. See poses/review.json beside the
gallery for IDs, source hashes, prompts and shot references. The younger
scribe observes the meal. Only Andrew holds bread. The last three views
are silent reactions. Keep review sheets out of production inputs.
The approved cast handout is in output/pdf/Mark-7-Nepali-Cast.pdf within
the same revision. Dan shared it privately with Ehab.

### Earlier selection of Jesus (superseded by cast approval above)

Dan selected **Jesus B**. Use his exact v1-B headshot for the Nepali
identity. A and C remain archived as superseded. Only the face is
approved. The new standing pose and costume await review, so v1-B remains
a candidate under the character tool's full visual approval rule.

[Review all 13 roles](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-canon-20261214/Mark-7-Nepali-cast.html).
The adjacent roster.json maps the 59 reference shots to the Nepali IDs,
asset hashes and dialogue roles. Andrew, the younger scribe and five
witnesses complete the draft headshot list. Keep the three companions
consistent through the final scene. The Nepali groups and their spokespeople
are separate from the Hatam cast. No shots or voices were assigned.
The twelve supporting faces, pose sets, costumes and community fit remain
open for review. The private ZIP contains the gallery and 14 images.

### Initial options before selection

Dan requested a separate Nepali draft canon. HeartWord region
`South Asia - Nepali` uses the study's broader geography for planning.
Community fit elsewhere remains open. Dan identified the Horn of Africa
portraits as Illustrated Bible assets. Keep them separate from film casting.

[Compare Jesus A, B and C and the five supporting drafts](file:///C:/Users/danbr/HeartWordData/revisions/nepali-mark7-canon-20261214/Nepali-Mark-7.html).
The adjacent manifest.json records version and asset IDs, prompts and hashes.
The eight headshots are candidates only. Jesus and Peter are global within
the cast. The principal scribe belongs to Mark. The mother, daughter and
man Jesus heals belong to Mark 7. Peter is a possible disciple for continuity,
with no individual speech assignment. No existing cast, voice, shot or film
was replaced. No public release of these drafts.

The [portrait comparison](https://heartlanguagemedia.com/regions#compare)
is live as of December 14, 2026. It pairs existing Papuan and Horn of Africa
portraits of Jesus, Peter, Andrew and John son of Zebedee. No canon changed.

## Regional cast map published, December 14, 2026

[Regional casts](https://heartlanguagemedia.com/regions) now explains how
local feedback guides cast reuse and when a new region requires a new film.
Visitors can find a language, compare assumptions and download the study.
The 19 test areas are proposals. The map does not assign production casts.
See [website release notes](heart-language-media-site.md) for verification.

## Regional canon planning study, December 14, 2026

The [study](file:///C:/Users/danbr/HeartWordData/research/regional-canon-20261214/Regional-canon-study.pdf)
and [scenario planner](file:///C:/Users/danbr/HeartWordData/research/regional-canon-20261214/Canon-planner.html)
estimate language counts in candidate test areas. Local fit and production
readiness are unmeasured. No new canon, casting assignment, film regeneration
or change to Hatam's Papuan requirement was authorized by this study.

## Hatam Mark 3 and 4 published December 14, 2026

[Mark 3](https://heartlanguagemedia.com/#hatam-mark-3) uses Dan's
approved r15. [Mark 4](https://heartlanguagemedia.com/#hatam-mark-4)
uses preserved v73. Both have 360p, 540p, original 720p and M4A.
All eight public files matched their staged hashes and began playing
in Chrome. Full decoding and sampled frames were checked. No new
continuous viewing with sound was performed for this distribution pass.

## Library streaming published December 14, 2026

The [live library](https://heartlanguagemedia.com/#downloads) plays
the existing 29 distinct R2 downloads on request. The video selector
defaults to 360p on phones for Hatam and 240p for Meyah. All prior
download URLs remain unchanged. No chapter media was duplicated.

## Literacy sample published December 14, 2026

The [Literacy menu](https://heartlanguagemedia.com/#literacy) opens
the seven-page Hatam talking book sample for Mark 7:24–30. The full
chapter talking book and printable PDF remain private pending Ryan's
feedback. Keep both out of public releases until Dan authorizes publication.

## Mark 7 Hatam talking book for evaluation, December 14, 2026

Dan requested a full chapter for Ryan and Walter to evaluate. The
[offline talking book](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Book/Markus-7-Hatam.html)
and [A5 PDF](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Book/Markus-7-Hatam.pdf)
use V3 stills, the film soundtrack in the digital edition and the approved
Read Along wording. The cover carries the chapter announcement. Both
editions use reading pages 1–42, dividing verses 4, 19, 22, 24 and 37 at
phrase breaks. The two covers bring the print count to 44. Page 32 is
the mother's reply. Use the printed numbers when collecting feedback.

Verified the text against the Hatam document, all 43 audio decodes,
1,006 highlight positions in a simulated player, PDF text bounds and
rendered page previews. Browser playback and fluent review of the page
breaks and word timing remain open. The Indonesian controls follow the
prototype. The generation and test files are in HeartWordData/revisions/hatam-mark7-book.
No public release or email.

## Hatam Mark 7 with Indonesian subtitles published December 14, 2026

Dan approved the TB edition for release. The [live example](https://heartlanguagemedia.com/#indonesian-subtitles)
plays the mother's reply and links to the [four download choices](https://heartlanguagemedia.com/#hatam-mark-7-tb).
The three videos and shared Hatam M4A matched the staged hashes.
This supersedes the private status below.

## Hatam Mark 7 with Indonesian subtitles, December 14, 2026

Dan chose Terjemahan Baru (TB) as the Indonesian Scripture standard
for all Hatam projects. The [workflow](../USER_WORKFLOW.md) records
the decision. The private [720p subtitled film](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Indonesian-TB/Markus-7-Hatam-Indonesia-TB.mp4)
and [WebVTT](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Indonesian-TB/Markus-7.id.vtt)
use [Markus 7 TB](https://alkitab.sabda.org/bible.php?book=Mrk&chapter=7&tab=text)
from Lembaga Alkitab Indonesia. The announcement and all 37 verses
use 128 phrase cues on V3's Hatam clock. Verse 26 retains TB's
introduction before the request, so correspondence there is by verse.
The export folder retains the source, timing decisions and build script.
Full decode, 13,339 frames, matching encoded audio, subtitle text and
midpoint brightness checks passed. Sampled frames only. Continuous
normal-speed audiovisual review and fluent timing review remain open.
The website and both approved editions are unchanged.

## Hatam Mark 7 Read Along published December 14, 2026

Dan approved the captioned film for website distribution. The
[reading practice section](https://heartlanguagemedia.com/#read-along)
uses the mother's reply in Mark 7:28. The separate Read Along entry
offers 360p, 540p and 720p with the existing identical soundtrack.
Public file hashes matched. At 390 px the preview played through and
the download link expanded the new chapter. The original remains available.

## Hatam Mark 7 read-along film (December 14, 2026)

Dan chose the yellow word highlight in sample 2. The separate
[full read-along MP4](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Read-Along/Markus-7-Hatam-Read-Along.mp4)
uses 180 lines covering the spoken announcement and all 37 verses.
It retains V3's encoded audio and 13,339 frames. All 149 word cues in
verses 25–30 match the sample on the chapter clock. Each of the 1,006
word positions passed a yellow-pixel check on a frame during its cue.
The Timing folder retains the word CSV, plain VTT, renderer and verification.
Word onsets are estimated by ear with a target 105 ms lead. Review used
audio in sections and sampled frames. A continuous normal-speed viewing
with audio and fluent timing review remain open. No website changes.

## Hatam reading comparison (December 14, 2026)

The [three private samples](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-Reading-Comparison/)
use 05:39.500–06:55.500 of V3, Mark 7:25–30. Compare standard captions,
gold word highlighting and a bouncing ball. The 149 words come from the
approved document. Timing was estimated by ear against the finished mix,
with word cues about 105 ms early. Check the mother's faster reply near
00:41 of the sample with a Hatam reader before extending to the chapter.
All three MP4s decoded fully with matching audio and 1,824 frames each.
The published film is unchanged.

## Hatam Mark 7 published December 14, 2026

Dan approved V3 and authorized website distribution with separate audio.
The [live chapter](https://heartlanguagemedia.com/#hatam-mark-7) has
360p, 540p and 720p video and a lossless copy of the film's AAC stream
in M4A. The 266 MB HD web encode fits the dashboard upload limit. The
494 MB master and editable V3 remain intact. All four public downloads
matched the staged SHA-256 hashes and returned attachment headers.
Checked the expanded entry at 390 px. See the
[release manifest](file:///C:/Users/danbr/HeartWordData/revisions/hatam-mark-7-web-20261214/release.json).
The earlier private distribution status is superseded for these four files.

## Hatam Mark 7: produce and review the finished film (2026-12-12)

Dan authorized autonomous production with progress updates. Preserve the
editable chapter, render and review at full resolution and normal speed
with audio, and check the closing holds before credits. Field distribution
and public release remain separate.

### December 13 opening retake

[V3 opening](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-20261213-v3/Opening.mp4)
and the adjacent full film use LTX opening take 03 from 00:10.500 to
00:18.500. The V2 fixed floor against the moving shot produced a visible
seam. This replacement uses 192 consecutive frames with a gentle camera
push, no composite and no cut at 00:15.500. Check Andrew's head angle
and the bread height on the cut to the existing close-up at 00:18.500.
Only shot 0.03 changed. The encoded audio matches V2. The opening was
sampled with sound. Continuous full-film review with sound remains open.

### December 13 private revision

[V2 film and editable package](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-20261213-v2/)
preserve V1 separately. The vessels stay fixed per angle from 00:10.500
through 00:18.500. At 07:57.167 the picture cuts to the healed man's
smile under the unchanged reader. The score covers the opening, the
mother's return home and the solo reaction into credits. Leave the
mother's reply and the eight seconds of shared astonishment unscored.
The sixteen-second solo hold remains intact. All six stems sum exactly.
Restoring 2,152 files and reassembling the 66 shots reproduced the
same MP4 (SHA-256 ec4173abe62f0023c22d2ac77932dce54ced9479116224ae5c428be834a2afe9).
The changed passages have sampled picture and audio checks. Continuous
720p review at normal speed with sound is still outstanding.

### Earlier production notes

The [working picture review](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/production/Markus-7-Tyre-review.html#1)
now begins with a 60-frame title at 24 fps. Editable title, opening frames
and reference hashes are in `assets/preparation/hatam-mark7-opening-20261212`.
The native opening reads back at 26.500 s and all seven editorial
beats now have media. The second 0.03 keeps the torn piece in Andrew's
right hand. bread-cut.py removes a double exposure with a cut at 15.500
and interpolates within each angle. Check fingers at the grip, then
follow the bread into the arrival. Package scan clear for 1,498 files.
Shots 1.01–1.19 and 2.01–2.15 have selected frames.
The Mac queue continues with the meal, listeners and seven indoor takes
after the opening. Indoor pairs 2.10 and 2.12 carry frame 144 into the
second six seconds. Inspect Andrew's shoulder fold at 2.14 and Jesus's
hairline at 2.15. Both primary reviews passed despite auxiliary scores
of 68 with matching descriptions. Exclude the first
1.10 for eye contact with camera and smiling. The 1.11 cue at 01:50.130
includes a pause before the audible M at 01:50.620. Check broad vowels
against a quieter take. The first four Modal charges for these shots total
$3.62070126. The 7:16 appeal is on camera from 03:41.230 to 03:46.307.
Cut directly to the three seated inside at 2.05, retaining the approved
green bands on Andrew despite the first critique. The visible cast in
Draft D identifies Andrew for the questioning reaction. Andrew's revised
1.08 passed likeness and wardrobe. At 1.09 the seated party is intentionally
outside the reverse on the visitors. The 13 scene 1–2 speaking windows have
hashed performance audio in addition to their original cues. Use the
`pictureInMs` offsets in `production/modal/*-performance.json` for picture
only, keeping the chapter dialogue fixed. The review now includes the
first 8.530 s of the canon kneeling shot at 05:48.500. Exclude the first
3.09 for an invented visitor. Frames 132 and 240 from 3.04 guide a new
solo shot queued after the ending. The second 3.10 keeps the mother
alone in samples. The first 200 frames of 3.03 include the approach and
kneeling. Check the sandal and mat at the reverse. The first 203 frames
of 3.05 are in the edit. Sampled the 1,384-frame 3.03–3.08 excerpt over
the reader, first reply and listening cuts. The mother looks left to Jesus
and her hands settle before the reverse. Omit the generated breath.
The 1,897-frame 3.01–3.08 excerpt includes the joined 3.02. The
1056 × 594 crop from the upper left removes an unintended visitor at
+10.59 s. Recheck Jesus's gaze at +7.2–8.5 s. The 615-frame 4.14–5.01
excerpt ends with 192 frames of shared astonishment. Check the change
in the speaker's eyeline at the cut. The 1,335-frame closing excerpt
`checks/Markus-7-4.14-to-Credits-d5ef33e9e118.mp4` has zero timing drift.
HeartWord reads back 8 s together, 16 s on the healed man and 14 s of
credits. Frame 192 of the first portrait generated the continuation.
The eyes stay down across the join at film 08:53.792. Checked adjacent
frames and listened through both holds into the credits. Location sound
continues across the join. Both source takes and their hashes are in the
selection records. The package scan found zero problems in 1,388 files
after correcting four relative references. Continuous review is pending.
The solo 3.09 retake keeps the kneeling mother alone for all 151
selected frames. The final reverse looks up screen left. In the
2,336-frame `checks/Markus-7-3.01-to-3.11-3417432f622c.mp4`, sampled
picture and listened from 06:17.592 through the end of Tyre. The full
reply plays on her face, her hand settles, Jesus listens and begins
speaking in frame. His voice continues over her listening until the
pause before the reader. Her look down at home leads to the resting
daughter. Recheck the broad vowels and her fingers at normal speed.
All 66 picture slots are filled as of December 13. The Mac finished
2.14 at 16:58 Eastern. Andrew looks down as Jesus continues.
The [private review cut](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-20261213/Markus-7-Hatam.mp4)
runs 13,339 frames at 24 fps, 1280 × 720 with stereo sound.
The adjacent HeartWord package restored 2,139 files in a fresh root.
The restored edit rebuilt an identical MP4 with SHA-256
1426891ee5e849e218cc85208c97a3ceb1700734e2e5b10202d67d55f46d32ff.
Restored native finishing reads 59 clips, 66 timeline entries and 130
audio intervals with no structural findings. Posted costs total $31.56.
See [review notes](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-20261213/Review.md)
for speech changes, joins and closing frames. Audio reviewed in
successive sections with sampled picture. Continuous normal-speed
720p viewing with sound is still outstanding. Keep private.
The follow-up [shot checks](file:///C:/Users/danbr/HeartWordData/exports/Hatam-Mark-7-20261213/Shot-checks.csv)
cover a full-size sample of each shot, all 13,339 frame timestamps
and the exported mix. Review.md records the 26 audio boundaries,
the internal cuts at 07:32.708 and 07:33.833, and the 08:53.792
join. Recheck the wide vowels, belt roll, Andrew's gaze, cool
teeth at 04:59 and motion softness at 07:25.583 at normal speed.

The new 1.18 crop excludes an extra
head. At 04:00.500 Jesus meets Andrew's look before the answer.
At 04:11.000 Andrew lowers his gaze. andrew-listens.py ends before
he looks at the camera. The 2.10 and 2.12 joins hold across frame
144. At 04:32.625 the reader continues briefly over Jesus before
the next line. The interior ambience uses filtered room sound from
2.08, excluding a thump in 2.05. The six tracks reproduce the mix.
The second 1.08 holds the bread in Andrew's right hand without
another bite. In the first 1.09 the scribe turned away before the
reverse. visitor-look.py uses 86 frames over 130 to maintain his
screen-left gaze at 01:36.417. Sampled the new 411-frame excerpt
with sound through the first words. The 1,080-frame 1.19–2.05 excerpt has
no clock drift. The Hatam appeal cuts directly to the room. Use the
first 63 frames of 2.05 interpolated to 149 to avoid both disciples
looking into the lens. Check the knee and hand at speed. The crowd
returns at 03:41.230. The brief onset just before the cast at
03:41.990 belongs to the original verse 16 opening. Preserve it
and recheck articulation against voicing/16-compare.wav.
In the 761-frame
0.04–1.03 excerpt Andrew turns as sandals approach. He holds a torn
piece in his right hand and takes a single bite under the reader.
Check the cut from his left hand on the raised knee to his lap, and
the visitor's position at the right edge before returning to 1.04.
In the 470-frame bedside-to-road excerpt, Jesus leads in cream and
blue and Andrew continues right in the tighter angle. Road ambience
and sandal scuffs now under the reader at 06:56.125. Listened over the
transition and checked all six stems sum exactly. Check headroom and
sleeve fringe in motion. Reject the first 4.03 for a modern watch.
The working edit starts 4.04 at 07:16.375 and 4.05 at 07:23.500,
avoiding the generated ring while keeping the man visible through
verse 32. Jesus reaches out and leads him into shade. Omit dog barks.
The second 4.03 keeps the helpers in place without a visible watch in
samples. Frame 4.04 on the two witnesses making the request, retaining
the man's shoulder at left. The 181 frames of 4.06 use takes 3, 4 and
2 in that order. Exclude Jesus touching his own ears in take 1 and the
early tongue gesture in take 2. Inspect both cuts and the final contact
again at speed. The expulsion peaks at 07:33.972 in the reader's pause.
Sigh before the command at 07:43.410. At 07:50 a bird call accompanies
the man's first reaction. The second 4.09 reaches the next pose at
07:55. Use only the Hatam recording under 4.10. Check the tighter
three-person framing of 4.12 at speed and the first phrase at 4.14.
The 5,688-frame Tyre-to-credits working excerpt is
`checks/Markus-7-3.01-to-Credits-92ad69214c7c.mp4` with zero clock drift.
The six stems sum exactly and the project scan found zero problems
in 1,445 files. Sampled picture and audio only. Master review pending.
Exclude the second 1.10
for camera gaze and overstatement. The review uses the third 1.10
with a crop and feathered patch of empty wall from frame zero over an
intruding hand. Recheck the edge, teeth and eyeline. The 2.07 crop
removes malformed fingers. Check softness at master size. Preserve
both reframe.cjs recipes and hash receipts in the editable assembly.
The review includes quieter 1.11 and 2.09 retakes, 1.13, 1.15, 1.17,
2.02 and 2.04. Check 2.09 for a smile on the last consonant. Modal
shots 1.19, 2.11 and 2.15 are in the review. Both 2.13 takes show teeth
on the same vowel at +3.42. The second has a lower gaze. Check at speed.
The ledger reached $31.55653336 including $0.41423885 in late usage
across 14 Modal apps. All 28 reservations are settled. The extra 2.13
take added $0.92523469 to the earlier $30.63129867 total. Run cost-report.py
for the ledger and per-shot CSVs. The $45 reserve is outside these amounts.
Repeat production/modal/refresh-billing.py then late.cjs check and
post after settlement. A second pass reported zero additional cost.
See `production/motion-review.json` for sample observations.
Continuous master review and final mix are pending.

The working review now opens at the title and plays a stereo audition.
In production/voicing run check-joins.py, courtyard-fill.py and sound-pass.py
in that order. All 19 original cue hashes and samples match dialogue-pass.
Listened to the source and cast sides of all 13 entrances and exits in
paired two-second windows. At film 03:41.990 the cast lost the G in
Gino. The conform restores the first 48 ms from the aligned Hatam audio
and blends to cast over 31 ms. Reduce the sharp transient on dihyet for
35 ms. The attempted original release doubled the ending and was discarded.
Check this line and all joins again with moving picture. The original
reply at 06:20.590–06:28.290 is sample-identical at reader gain in
the dialogue stem. The mother stays on camera until 06:29.086.

The separate courtyard fill uses quiet source gaps under the first four
cast passages to avoid cutting away the recorded crowd. Opening and Tyre
exteriors are guide tracks. Check repeated birds and replace against
actual motion. The working sound review uses exact millisecond timings.
The 24 fps WAV finishes the full recording before the next frame boundary
(1,712 extra samples). Zero-based frames 12427–12618 are for the witnesses,
12619–13002 for the healed man and 13003–13338 for credits with the ensemble.
Confirm the images when rendered. The 24 fps stem has 26,678,000 samples
per channel. Keep all 491.256 seconds of chapter audio at original speed.

Run production/picture-clock.py after rebuilding the working review.
Markus-7-picture-24fps.csv has 66 slots, 27 with moving picture or cards,
and checks the full duration of all 19 dialogue windows. Clamp fractional
edge samples to the end frames for 2.15, 3.06, 3.08 and 4.14. Check in
motion. The 776-frame Markus-7-reply-timing.mp4 is a test excerpt from
frame 8772 through 9547. Jesus continues offscreen into 3.09 beyond the
test. The first render led the visible P and B closures. In reply-timing.py
the silent lead absorbs two 25 fps source frames of picture delay while
the voice stays fixed. Checked closures at excerpt +15.53 and +22.23,
hands settling, the last syllable and the reverse at +23.583. The reader
introduces Jesus over his silent reaction before he answers. His high
eyeline and the mother's intake still need normal-speed review. The
browser approximates this offset. Use the frame map in the MP4 receipt.

Run prepare-edit.py for separate 720p clips and edit/Markus-7-edit.csv.
All 19 speaking windows have motion candidates. Empty media fields are
unfinished slots. Keep the originals and the matching frame receipts.
check-reply-edit.py compared all 776 frames to the timing test, minimum
SSIM 0.989. This checks picture correspondence only. prepare-stems.py
verified that the six tracks in edit/audio sum to the exact 24 fps mix.
Use placement.csv for sample offsets with mono at unity on both channels.

The 720p browser review now loads the prepared clips where available.
Keep the original motion paths for the frame map. Run rebuild-tyre-review.py
again after prepare-edit.py. assemble-range.py takes contiguous shot pairs
such as 3.03-3.04 and refuses empty picture slots. The seven sampled section
checks in checks/section-review.json have exact 24 fps timestamps. The
3.04 crop hides the mat change and 4.07 uses a tighter view and one source
frame of picture delay for the F in Efata. Check both for softness at speed.
In closing run closing-lead.py before voicing/sound-pass.py. The new
location stem starts 31 seconds before the witnesses' hold. Six footfalls
from 3.03 are in the exterior track. All six tracks still sum to the
stereo master audition. Match these beds to final location sound during
review. No new paid takes for these changes.

Before packaging, repeat verify-remote.py check then save for completed
Mac takes. The first 15 references now resolve through the existing
recovery projection. Seven outputs matched SHA-256 on both machines.
Eight deleted temporary uploads matched retained source hashes and
request paths in completed receipts. Project package inspection returned
zero missing references. Include the editable production files explicitly
at export. Exclude machine-specific projection backups in preservation.

The [timing review](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/production/Markus-7-dialogue-review.html)
plays the approved Draft D timing with the cast dialogue or original reader.
Dan selected the canon mother, daughter and healed man over draft likenesses.
The adjacent `Markus-7-canon-references.json` identifies the exact assets,
shot IDs and hashes for 18 views including Jesus reverse references.
The arrival matches the corrected v2 file with Jesus in cream and blue.
Portraits guide identity only. Group compositions still require review.
The wordless opening and ending are silent in this review. The 491.256 s
dialogue mix, cue WAVs, receipts and rebuild script are in the adjacent
`voicing` folder. All 13 quotes match the confirmed CSV, including the
new continuous groups for 6–8 and 16. The 12 ElevenLabs takes used 3,611
reported subscription credits. The mother retains the source recording.
All 19 approved speaking windows are bound to their shots (153.673 s).
The exact 48 kHz cue files match the dialogue mix sample for sample in
`assets/generated/hatam/mark-7/modal-inputs`. Check actual lip-sync and
joins in the film. Shot 4.14 must animate only the spokesperson.

After the initial citation failure, run
`b2570494-8d97-4f2e-9298-b584560b3273` passed on its first 15 calls.
Planning ledger total across both attempts is $4.219894.
The $200 ceiling includes a $45 conservative preproduction allowance.
The production folder contains the 720p Modal reply test adapted from
`da23734` in `modal/reply.cjs` and the Mac bedside job in `bedside.cjs`.
The first reply take `50f1277e-9247-4bee-b867-b0f68d6b4cf3` is held.
The 1312×704 picture starts articulating late and overstates several
syllables. The original 7.700 s audio is intact. Sample review and charge
evidence are retained. The Modal report settled at $0.75073117.
`modal/full-reply.cjs` uses reservation
`d727a551-fba9-46be-a323-5733a3964f7b` ($1.78 maximum) for a separate
11.286 s performance with verified 2.790 s and 0.796 s quiet handles.
Two hourly Modal rows settled this second take at $0.91436648.
The [Tyre working review](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/production/Markus-7-Tyre-review.html)
plays this test and the canon daughter's bedside shot against the
chapter track. See `motion-review.json` for sampled observations.
Her gestures settle by the end, though facial tension and the early
intake need normal-speed review. Keep the original assembled speech.
The Mac output for 3.11 survived a database lock and was registered
from the verified receipt without a second generation.

The Mark 7 keyframe handoff now checks the current plan and approved
canon using its own source files. 866 tests and typecheck passed.
Six selected keyframes cover 3.01–03, 3.05–06 and 3.08. The replacement
portraits supersede the two low-scoring candidates. For 3.03 review the
whole descent from the selected standing start to the kneeling endpoint.
3.05 deliberately shows Jesus from behind. Verify 3.08's low gaze in
motion. The reversible preview flip of 3.04, 3.07 and 3.09 matches the
entrance axis. Verify costume, light and hand continuity before export.
Exclude first 3.08 and 3.06 takes for lettering and eye direction.
Their Modal charges settled at $0.78513434 and $0.88416799. Revised 3.08
(`81960b8c-6a10-4ff2-a93f-f543597cf33d`, $0.67612665) is in the working
review for comparison. Samples show clear background, high gaze and
broad gestures. Check against the kneeling reverse before selection.
3.06 revision `c3a38cdf-5f82-434b-a9b5-f9a179539df4` ($0.88963332)
plays into the mother's reply in the same review. Check high gaze and
hands in motion before selecting. Selected 4.04–07 and 4.11 frames.
For 4.06 the auxiliary profile score was 68 despite affirmative visual
evidence and a passing primary review. Check the hands against
`4.06-reader.wav` from 423.000 to 430.556 s on the source clock.
The initial pose covers only the first touch. Preserve gesture order.
Verify collar continuity between the close and standing references.
First 4.07 ($0.71444853) ends on an open mouth. The [revised command](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/production/Markus-7-Tyre-review.html#457056)
($0.71992688) has 900 ms of extra picture. Lips close at +8.13 s.
The working review carries the picture 320 ms into the explanation,
cutting at film 465270 ms. Original audio and approved source timings
remain intact. Confirm this in the editable assembly. 4.11 ($0.73919628)
shows a hand on the chest before speech, released early. Check the
first vowel and gesture against the actual cut. After a locked review charge,
SQLite recovery and quick checks succeeded. The 4.11 second review
has exactly one $0.025106 ledger entry. Use PERSIST on all writes.
Shots 4.12–14 have selected frames. The revised 4.14 shows the elder's
rose tunic and beard, resolving the earlier wardrobe attribution error.
The [final witness review](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/production/Markus-7-Tyre-review.html#500169)
uses the 17.587 s Modal take ($1.29202678) with a 1.321 s lead and
2.146 s tail. The samples show a silent listener and the speaker
settling after the final consonant. Check hands at speed. Browser
readback confirmed both timed transitions, currently reference stills.
The `mac-tyre.cjs` local queue follows the bedside shot with 3.10,
3.01, 3.04 and 3.09 in sequence. `mac-tyre-second.cjs` waits behind
it for a stationary 3.10 replacement, 3.03, 3.05 and a two-part
continuous 3.02. Exclude first 3.10 for an extra figure at +3.825 s.
The first 8.345 s of the completed 3.01 push are in the working review.
Listen to the birds and insects separately when mixing.
Direct Ethernet 2 and SSH to 192.168.77.2 are restored. The refreshed
encrypted Desktop session and local-only Fast inference were verified.
The `closing` audition keeps ambience alone through both holds and
starts the final 14 s of the ensemble study with credits. Draft D's
location sound takes priority over the composer's earlier entrance.
The two-card 14 s silent credits candidate, editable text and
recording metadata are in `assets/preparation/hatam-mark7-credits-20261212`.
The 480×270 check preserved the full address. The title and credits are
selected on editorial beats 1 and 7 via production/select-cards.cjs.
The working review switches to credits at 541.756 s and ends at 555.756 s.
Four opening beats and both closing reactions are registered for
generation. The shared reaction starts at 517.756 s and the healed
man's uninterrupted shot runs from 525.756 to 541.756 s. The editable
assembly and preview passed a synthetic export test for this sequence
including the final source sample. All 867 tests and typecheck passed.
Verify the actual pictures, sound and credits separately before delivery.
The Mac queue continues into `mac-ending.cjs` after Tyre. 5.01 uses
the four witnesses in 4.12. 5.02 starts on the canon first-hearing image.
Use frames 0–191 of each 8 s pass and carry frame 192 into the next
pass. Inspect the continuation for any visible seam or change of pace.
Next in the same local queue is `mac-healing.cjs`. Twelve input checks
passed, covering the journey and all non-speaking shots in scene 4.
Use direct canon arrival and first hearing. 4.06 uses two guided takes
sharing the middle pose in `4.06/gesture-guides.json`. Trim and retime
against the narration only after checking contact and the spitting action.
For 4.08 the profile score was 68 despite a match in the report. Check
shoulder contact and release. 4.10 must show the man lowering his own
hand and speaking plainly, with the reader alone audible. Andrew's green
stripes and belt match standing v2 including the journey. Check 1.01's
profile, Andrew's right hand, and the vessel positions across the meal.

### Draft D storyboard approved

Dan approved the full storyboard review. Project note
`ac1c6fa1-5618-42d7-83ad-827be9db87f2` records the reviewed HTML and CSV
hashes. All 59 source shots matched the saved project on readback.
The crew reference check and individual media reviews remain separate.

The [shot review](file:///C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/Markus-7-Draft-D-shot-plan.html)
and companion CSV are linked in the project notes. The first pass proposes
four opening views including the title, 59 source shots across the four
saved scenes and two closing holds. It covers all 91 original intervals
and 13 confirmed quotations. Review the proposed cuts within long speeches
by ear before binding performances.

The 59 source shots are saved as planned in the four scenes. The review
page and CSV include the saved cast and Hatam passage context. Andrew
represents the unnamed disciple as an editable staging choice. The opening
is proposed. The ending record flags the two holds for assembly because
the travel handoff cannot represent them.

Dan directed use of Hatam where the English reference omits a verse.
The bound ESV includes 15 and skips 16. The crew brief now reads all
37 Hatam verses, the 36 supplied English verses (including 3 and the
poetry in 6–7), and all 59 source shots. The reference hold is resolved.
Use Hatam for any citation spanning 7:16. Shot 2.04 keeps Jesus on screen
for the full 3:15.490–3:19.060 line. Source, alignment and storyboard
hashes remain unchanged. The crew still needs to review the plan.

Use Modal for the 19 Mark 7 speaking views and keep the Mac available
for other video. The existing LongCat workflow is a standalone pilot.
Verify full-duration speech and framing before running the chapter batch.
No Mark 7 lip-sync jobs have been submitted.

Draft D images are 640×360. The approved mother’s reply, daughter’s bedside
and healed man’s first-hearing references are already 1672×941.

Shot 3.07 stays on the mother from 5:51.300 to 6:02.586, including her
original 5:54.090–6:01.790 reply. Jesus listens in reverse before answering
at 6:04.700. After the decoded recording ends at 8:11.256, stay with the
witnesses together for eight seconds and the healed man for sixteen.
With the proposed 26.5-second opening, credits enter at film time 9:01.756.

### Draft selection and alignment history

Dan selected Draft D for Mark 7 and authorized audio alignment. The Hatam
Mark 7 project records the exact selected export as production guidance.
Carry the witnesses' shared astonishment into the closing for eight seconds
at intended production pace, then finish with sixteen seconds on the healed
man. The original Hatam performance governs the source clock.

The first audio alignment pass retained 59 intervals and matched 98.1% of
the supplied Hatam text. Ingestion is held for named source review. The
opening phrase is unresolved, the span around the heading and verse 14
has low confidence, and verses 5, 6, 9, 10, 13, 26 and 32 have partially
unmatched wording. The two spans tentatively labeled non-Scripture near
verses 26 and 32 remain in the source. Seven contextual listening excerpts
are in `C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/alignment-review/index.html`.
Scene planning has not started.

The follow-up checked all seven excerpts against the Hatam text and checked
the disputed words again without supplying that text. The provisional
reconciliation identifies the opening as the chapter announcement, the
suspected heading span as the end of verse 13 and verse 14, and the two
short spans as Scripture from verses 26 and 32. The production project has
an open QC note pointing to the revised listening guide and proposed
labels under `alignment-review/`. The source, original timing, and named
review hold remain. Confirm the exact wording at the 5–6 and 9–10 seams,
the 13–15 handoffs, and the clipped edges in verses 26 and 32 with a Hatam
speaker before scene planning.

The shareable `alignment-review/Hatam-Mark-7-Listening-Packet.zip` contains
seven focused WAV clips, exact printed Hatam excerpts, review questions, and
stereo waveforms with the current boundaries on the original recording clock.
Open `alignment-review/Hatam-Mark-7-Waveform-Editor.html` to select and
audition start and end times in 10 ms steps for those seven excerpts. The
offline editor shows a moving playhead on the chapter clock and exports
proposed times and reviewer notes as CSV.

Dan confirmed all seven listening selections and authorized their
application. All seven are verified in Mark 7's source listening review.
The four word-level selections for verses 5, 6, 9 and 10 are retained as
timing landmarks. Verses 14 and 15 now start at 2:54.10 and 3:03.66. The
confirmed verse 26 fragment spans 5:27.72–5:29.77. The verse 32 fragment
now carries its Scripture label with its existing bounds. Every source
interval remains covered and the recording bytes match the original.
The CSV and application receipt are in `alignment-review/reconciliation/`.

Scene planning remains held pending named whole-chapter source attestation
and reviewed speaker or narrator coverage for the quoted speech. Dan's
confirmation applies to the seven selections. Draft D remains the selected
story and closing treatment for planning after those checks are cleared.

The listening guide at `alignment-review/Hatam-Mark-7-Speaker-Review/index.html`
provides the original chapter and written Hatam text, plus 13 source clips
for direct-speech review. Each clip lists a proposed speaker and has a
waveform, centisecond controls, and separate speaker and boundary decisions.
The review exports a CSV for reconciliation. It records no source approval
or speaker assignment in the chapter until the confirmed decisions are applied.
The guide preselects proposed quotation ranges where the evidence supports
them. For verse 5, 1:10.97–1:21.60 isolates the representative's question
from the narrator's setup and the narrator's introduction to verse 6.
The proposed ranges remain reviewable in the guide.

All 13 quotation clips now have proposed ranges. Dan's confirmation for
clip 1 and speaker confirmation for clip 2 are reflected in the guide.
His original clip 2 export is retained. A revised end at 1:59.49 is
proposed for clip 2 because its saved range includes the next narrator
lead-in. The guide adds before/after playback at each selected edge and
shows measured pitch differences at the early handoffs. Automated audio
comparison did not establish reader identity. Speaker assignments and
chapter approval still require confirmed source review.

Dan confirmed all 13 final quotation ranges and proposed story roles in
the December 12 export. The ranges are applied and 12 are bound to approved
Papuan speakers. The mother’s verse 28 timing is in place at 5:54.09–6:01.79,
pending an approved canon identity. The existing Jesus, principal scribe,
and Mark Crowd Witnesses spokesperson cover the other quoted roles. The
original recording and its covered intervals are preserved. The first seven
verified selections remain readable after reconciliation. The retained CSV,
timecoded reference set and quotation application receipt are in
`alignment-review/reconciliation/`. The method for pre-filling future
chapters and evaluating automation is in the
[audio design](../design/audio-and-speakers.md#prefill-quotation-ranges-for-listening-review-mark-7-december-12).

On December 12, Dan gave named producer approval to proceed with the current
Hatam text, recording, and alignment. The attestation is bound to the
current revision (`6cb818e5-55b0-4883-bc08-f5982988f7f1`). Independent
whole-chapter Hatam-speaker validation was unavailable. The seven listening
selections and thirteen quotation ranges are applied. The source gate cleared
and scene breakdown saved the four sections, Mark 7:1–13, 14–23, 24–30, and
31–37. The Draft D planning brief carries eleven humanizing beats, including
eight seconds for the witnesses and sixteen seconds on the healed man.
`Markus-7-Draft-D-scene-planning.md` is in the Mark 7 review folder and
linked in the project's producer notes.
Dan confirmed that the closing credits must display
`heartlanguagemedia.com`. The Mark 7 credit card follows the full Draft D
story ending, including the closing hold on the healed man.
Mark 7's chapter-specific visual canon is approved. Dan selected the
original Hatam performance for the mother's Mark 7:28 reply. The cast
master retains that complete original quote as her speaking audio.
The daughter and healed man have no quoted lines.

The shareable whole-chapter source review packet is
`alignment-review/Hatam-Mark-7-Whole-Chapter-Review.zip` in the Mark 7
review folder. It contains the bound Hatam recording and text, the
current alignment, and an offline form that exports a named approval
or timecoded corrections bound to that source and alignment revision.
When an approval is returned, verify the revision before recording the
attestation in HeartWord. The review form does not itself change the project.

Dan directed generated music in every chapter to draw on the intended
language community's documented instruments. Hatam Mark 7 and future
Hatam, Meyah, and Sougb scores share the Arfak keucoawa, funa, and pikon
palette. The Composer and music provider both receive it. Other regions
require language-community instrument research before their palettes are
registered. Mark 7 will use the guidance during Draft D finishing after
source review, scene planning, and the timed cut.

Dan clarified that a traditional instrument can introduce a theme and
remain part of a larger Lyria-generated orchestral arrangement. Shape the
orchestration around the passage's emotions. The standalone Hatam Mark 7
study **A Sound He Can Hear** uses the Lyria take with an exposed bamboo-like
flute melody and bowed and plucked string development. The review mix adds
synthesized pikon-like pulses and funa-like low tones where the generator
did not clearly supply them. The alternate generations, listening notes,
and exact mix provenance are in `lyria-score-study/` in the Mark 7 review
folder. This cue study is for listening review before score placement.
The 30-second WAV review edit fades the cue from 27.5 to 29.9 seconds
and leaves a tenth of a second of silence before the clip ends.
Dan approved the edit for the public
[How we make films page](https://heartlanguagemedia.com/how-we-make-films#a-sound-he-can-hear).
The website lists the Lyria flute and string arrangement and the synthesized
pikon-like and funa-like layers. Live playback was verified at 30 seconds.

### Nepali Mark 7 scoring note (2026-12-12)

Dan asked to carry the Nepal instrument research into the upcoming Mark 7
edition. Establish the intended language and audience community before
choosing a palette. For a general Nepali-language audience, the
[Gandharba sarangi](https://collection.powerhouse.com.au/object/426882)
is a candidate for an original instrumental score. For a specific community,
start from the local tradition, such as
[Tamang damphu and tungna](https://risingnepaldaily.com/news/63940),
[Limbu ke or chyabrung](https://ninglekhu.com/en/culture/music-and-dance),
[Dumi Rai dhol and chyamta](https://hav.univie.ac.at/collections/ritual-space-mimesis/media/10473/),
[Gurung madal](https://omeka-s.grinnell.edu/s/MusicalInstruments/item/2952),
[Dangaura Tharu mandra](https://elibrary.tucl.edu.np/JQ99OgQIizUxyjI9nB0on9OyLkqsGIf4/api/core/bitstreams/35df7c1a-945d-4d62-81b2-004397f8e443/content#page=12),
or [Newar dhimay and bhusyah](https://www.o-em.org/index.php/fieldwork/20-dhimay-the-most-popular-ethnic-drum-).
Check local musicians' guidance on ceremony-specific sounds, especially the
sacred [Chepang dhyangro](https://wmic.net/nepal-dhyangro-chepang/).

The HLM site now has a standalone Nepal score study,
[A Mother’s Relief](https://heartlanguagemedia.com/how-we-make-films#a-mothers-relief).
The 30-second edit combines Lyria's tungna-inspired plucked lute and
bowed strings with a synthesized damphu-like pulse. The cue demonstrates
the Tamang-inspired approach for a possible future chapter.

The Syrophoenician mother has a visual close-up candidate for Mark 7:28 at
`C:/Users/danbr/HeartWordData/assets/characters/mark7-candidates/syrophoenician-mother/closeup-candidate-v1.png`.
Built-in ImageGen reused Draft D's casting reference and rust wardrobe.
The saved framing leaves the whole headwrap, both eyes, and the resting
mouth visible. The adjoining JSON records the prompts and provenance.
The candidate awaits canon review.

Dan chose the mother's waiting close-up at 2:59 in C and D as the preferred
identity reference (`evidence/stills/draft-a-1.6.png`). The other draft
stills vary in likeness. `closeup-candidate-v2.png` in the same candidate
folder is the higher-detail version made exclusively from that reference.
The original still remains the identity anchor. Canon approval is pending.

The mother's candidate pose set is scoped to Mark 7. Four references cover
her arrival, kneeling appeal, reply to Jesus, and relief at the doorway.
The same candidate folder contains `pose-review.html` and the exact
ImageGen prompts and reference hashes in `pose-candidates-v1.json`.

Dan approved the visual set. It is registered as **Syrophoenician mother
(Mark 7)**, Papuan canon v1, scoped to this chapter, with the preferred
2:59 identity still, the revised headshot, and four pose references.
Her reply is bound to the confirmed 5:54.09–6:01.79 source interval, which
clears the quoted-speaker check. The approval receipt is in the candidate
folder. The `voice-audition-mother/` folder preserves the original
7.700-second clip, the Indah comparison, and the 128-credit request
receipt. Dan preferred the original. The cast master maps all three
source intervals to one continuous local extract at 5:54.09–6:01.79,
with the mother's attribution and original timings preserved. Use the
original performance for lip-sync. Matthew
15:21–28 also records the encounter and calls her a Canaanite woman.

Dan liked the Syrophoenician daughter’s close-up and requested the remaining
canon references. Her Mark 7:30 set includes that close-up, the original
Draft D reveal, and a matching medium-wide bedside view. Her mother’s relief
precedes the reveal, and the daughter has no spoken line. The reference set
and ImageGen provenance are in
`C:/Users/danbr/HeartWordData/assets/characters/mark7-candidates/syrophoenician-daughter/reference-set-v1.json`.
Dan approved the set. It is registered as **Syrophoenician daughter
(Mark 7)**, Papuan canon v1, scoped to Mark 7. The reference manifest links
to the approval receipt.

The man Jesus heals has a close-up candidate based on Draft D’s final
image (4:22–4:30 on the draft clock). It preserves the draft likeness
and his quiet expression after he begins to hear. The image and
ImageGen provenance are in
`C:/Users/danbr/HeartWordData/assets/characters/mark7-candidates/healed-man/`.
Dan liked the close-up and requested the remaining positions. Three
matching references cover his arrival with companions, standing apart
before the healing, and his first moment of hearing. The close-up anchors
the final reaction after the witnesses. After Dan flagged Jesus's likeness
and clothing in the arrival shot, the revised candidate used the approved
Papuan Jesus v5 headshot and standing costume. The revised set and exact
prompts are in `pose-set-v2.json` in that folder. Dan approved the revised
arrival and the other poses. **Man Jesus heals (Mark 7)** is registered
as Papuan canon v1, scoped to Mark 7. The arrival reference applies at
verse 32, the standing reference at verses 33–34, and the first-hearing
reference at verse 35. The pose manifest links to the approval receipt.

Draft D (`Markus-7-Draft-D.mp4`) keeps C through 4:18 and extends the
witnesses' shared astonishment into the closing. At intended production
pace the 24-second closing spends eight seconds with the witnesses and
sixteen with the healed man. The silent draft runs 4:30. On the draft clock
the witnesses carry through 4:22 and the man closes the film at 4:30.
`evidence/verification-D.json` records the cut and its checks.

Draft C is ready in `Markus-7-Draft-C.mp4`. It uses A as its base and brings
in B's shared frame and closer view of the mother's reply at 3:11–3:20
on the draft clock. The mother's relief at 3:25, the man's first moment of
hearing at 3:55, and his closing reaction at 4:18 follow A. The original
still holds, silence and 4:28 runtime carry through. `evidence/verification-C.json`
records the cut and its checks.

The original standalone story drafts are in
`C:/Users/danbr/HeartWordData/reviews/hatam-mark7-story-drafts-20261211/`.
`Markus-7-Draft-A.mp4` follows individual reactions. `Markus-7-Draft-B.mp4`
follows how people notice, help and respond to one another. Each is a silent
4:28 MP4 with 40 still placements in 640 × 360 and 11 humanizing moments.
Still holds use half the estimated production duration. The opening represents
24 seconds and the ending 20 seconds at intended production pace. Built-in
ImageGen used the approved Papuan Jesus reference and generated stand-ins
for this story review where approved visual identities were unavailable.

`Compare-A-and-B.md` explains each treatment and the differences at matching
playback times. `evidence/` retains the two cut timelines, moment list, prompt
set, picture sources, and verification. Both files decoded completely. Each
placement was checked against its assigned still. The timing estimates use
the Hatam text and total recording length. No timing was aligned to speech.

The selection carries into alignment and timed production planning. The
[shot-planning design](../design/shot-planning.md#pre-alignment-draft-films-for-producer-review)
and [producer workflow](../USER_WORKFLOW.md#planned-draft-review-for-hatam-mark-7)
describe the proposed app experience. The delivered review is standalone.

## Live: Heart Language Media public website (2026-12-11)

Dan confirmed the ministry brand, launch slate, both Nepali voice tests and
public download permission for the selected film and audio editions. The
public site includes the approved Hatam photos, Ryan's profile for his review,
and the first download catalog. The BVET Mark 2:1–12 pilot was recovered from the artifact store, and Dan
supplied its published YouTube link. The latest full-length Mark 6 cut is
v5e from December 6. The [launch plan](heart-language-media-site.md) records
the source checks, costs, Outlook sending and automatic publishing.
The live site includes six Hatam testimonials from Dan’s deck and the November 24
Meyah field testimonial and photos. [Heart Language Media](https://heartlanguagemedia.com/)
runs on Cloudflare Workers Static Assets. All 19 launch files on R2 passed
public download checks. The Hatam Mark 3 and 4 archive cuts still need
release selection. Mailbox activation and publishing automation are pending.

Dan selected the conversation mark and “Scripture in the language of home.”
The public site uses the new mark and favicon. The
[brand kit](../assets/branding/heart-language-media/guide.html) records the
public identity and future film credits with heartlanguagemedia.com and
HeartWord Studio.

The [How we make films website update](https://heartlanguagemedia.com/how-we-make-films)
is live. It explains localized
instrument-inspired scoring, community voice selection, the original
narrator and Scripture recording, and regional faces with first-century
clothing. Fourteen instrument entries include sourced images or labeled
illustrations and listening players. The [website plan](heart-language-media-site.md#how-we-make-films-and-instrument-studies-2026-12-12)
records the verified package and deployment.
Both 30-second studies are also featured directly below the introduction on
the [HLM homepage](https://heartlanguagemedia.com/#score-studies), with
players and links to their instrument credits.
The homepage also features an illustrated
[Where we fit](https://heartlanguagemedia.com/#where-we-fit) section showing
how Scripture moves from translation to audio, video, engagement teams,
and native speakers. It highlights Heart Language Media's video production
role and how native speakers contribute throughout.
The homepage also explains how HLM is self-funded, its current production
pace, and how rented GPU time could increase capacity.
[How we are funded](https://heartlanguagemedia.com/#how-we-are-funded)
uses Modal's H100 rate of $4.29 per GPU-hour to estimate $171.60 in GPU
rental to generate 10 minutes of footage.
The homepage also introduces Dan Brennan and his prayer team in
[Who Are We?](https://heartlanguagemedia.com/#who-are-we), with details
from Dan's LinkedIn profile on his security and applied AI experience.
The site now includes [Work with us](https://heartlanguagemedia.com/#contact),
a playable [Hatam case study](https://heartlanguagemedia.com/#hatam-case-study),
a [screening guide](https://heartlanguagemedia.com/#screening-guide), and
[Pray with us](https://heartlanguagemedia.com/#pray-with-us). Partnership
inquiries and prayer-letter requests use `info@heartlanguagemedia.com`
after Dan confirmed test delivery to his Verizon inbox. A reply from
that forwarded copy in classic Outlook reached the original Gmail sender
from the ministry address.
The ministry inbox is pinned in Outlook Favorites. A reply from that
inbox automatically used the ministry address, verified in Gmail.

## Ready for review: Mark 5:36 LongCat sample on Modal (2026-12-10)

The standalone LongCat Avatar 1.5 run used the prepared Mark 5:36 portrait,
Hatam cast audio, and saved prompt with the public pilot's H100 settings.
The returned MP4 is 3.25 seconds long with 81 frames at 25 fps (640 × 608).
Decoded audio matches the complete prepared line, including the opening and
ending, with zero measured sample offset. Sampled frames show articulation.
Producer playback is pending for word-level lip-sync and performance review.

Review file: `C:/Users/danbr/HeartWordData/prototypes/modal-longcat-mark5-20261210/mark5-36-longcat-h100.mp4`.
The Modal job stopped after returning the clip. The chapter film, production
records, and saved prompts were left untouched.

The A100 80 GB comparison used the same inputs and settings. Function runtime
was 235.6 seconds on the A100 and 183.9 seconds on the H100. Modal metered
$0.2313 and $0.2722 respectively, with $0.00 billed to the workspace. Both
clips have identical decoded audio and 81 frames on the same timeline.
`mark5-36-longcat-gpu-comparison.mp4` in the prototype folder shows the H100
on the left and A100 on the right with one shared Hatam audio track.

## Completed: Public LongCat pilot on Modal (2026-12-10)

LongCat Video Avatar 1.5 turned the upstream public image and audio into a
3.72-second MP4 on one Modal H100 80 GB. The standalone image-to-video run
used the 480p preset, INT8 weights, eight distilled steps, and seed 42. The
function returned in 157 seconds. Local decoding verified 93 frames at
25 fps, 768 × 512 picture, and a stereo audio stream. Sampled frames show
mouth and head motion. Source-language synchronization still needs review
with a HeartWord test line.

The clip, runner, and logs are under
`C:/Users/danbr/HeartWordData/prototypes/modal-longcat-public-20261210/`.
The reusable model cache is in Modal Volume `heartword-longcat-avatar15-weights`.
All pilot apps stopped after completion. Only the upstream sample assets were
used. No production provider, film, production record, or prompt changed.

## Completed: Exact-render QC recovery (2026-12-10)

The shared pipeline now requires a finishing approval tied to the current
render ID and media SHA-256 when adopting, reconciling, or reusing QC. A revised
cut stays pending review in the producer console. The unchanged approved cut
can resume from saved evidence without repeating review. Applying a finishing
recipe creates a render that must receive its own review of the applied mix.
Verification used isolated chapter fixtures. Mark 6 media and production
records were left untouched.

## Completed: Nepali Jesus casting study (2026-12-09)

Three fictional 1920 × 1080 candidates and an A–B–C comparison strip are
under `C:/Users/danbr/HeartWordData/prototypes/nepali-mark5-lipsync/Jesus-casting/`.
The references form a small editorial sample with three geographic ties.
The ages below refer to the person at the indicated date or milestone.
The reference photos do not all have documented capture dates.

| Candidate | Public portrait research | Adaptation |
| --- | --- | --- |
| A | Sompal Kami, born in Gulmi, age 30 in December 2026. [Biography](https://www.cricket.com.au/players/CA:488/sompal-kami) · [Portrait](https://www.cricnepal.com/player/sompal-kami-1030) | Lean face, loose waves and light cheek beard. |
| B | Aarif Sheikh, born in Birgunj, age 28 in February 2026. [Biography](https://crex.com/player/aarif-sheikh-10Y/info) · [Portrait](https://www.ipl.com/cricket/series/aarif-sheikh/) | Longer face, swept-back hair and fuller beard. |
| C | Mingma David Sherpa, raised in Phaktanglung, Taplejung, age 32 in the 2021 profile and 30 at his 2019 climbing milestone. [Portrait and profile](https://kathmandupost.com/art-culture/2021/12/25/made-for-the-mountains) · [Milestone age](https://apnews.com/article/e9ae86de3bfb1018bfaab3f9c9202819) | Broader face, straighter hair and light jaw stubble. |

The built-in ImageGen prompts used the Papuan Jesus v5 standing asset for
the cream tunic and cream mantle with indigo bands. They used the earlier
pilot's near-frontal composition, with A and B framed slightly tighter
than C. The reference locations describe the subjects' documented ties.
The resulting portraits are invented casting options for producer and
Nepali audience review.

<details>
<summary>Image generation prompts</summary>

**A**

> Make a fresh photoreal 16:9 single-subject film still of a fictional Nepali Jesus approximately 30 years old reassuring the woman in Mark 5:34. This will be a first frame for avatar lip-sync. Image 1 is a garment sample only: use this period cream woven tunic and predominantly cream mantle with two narrow vertical indigo trim bands, one along each opening edge. Image 2 is an editorial reference for natural age and broad grooming inspiration only; invent a significantly distinct adult, omit all modern objects, clothing, accessories and the real person's identifying details. Compose the same head-and-shoulders framing as a cinematic 85 mm portrait, eye-level with camera, nearly straight on, crown at about 3 percent down the frame, eyes at 33 percent, relaxed closed mouth at 51 percent, collar opening at 80 percent, shoulders extending close to both lower sides. Neutral soft focused warm limestone backdrop, very diffuse even warm daylight, restrained color, skin has natural texture. Both eyes and mouth in crisp focus. One single person, no decoration on the artwork, no text, no halo, no photo borders. An alert, lean oval face with a long gently tapered chin, straight brows and an understated half-smile. Fine, sparse beard growth on the cheeks, more defined short chin beard, fine mustache with clear lips. Soft, irregular waves in naturally black shoulder-length hair. Use a fictional face structured differently from the real sports portrait.

**B**

> Make a fresh photoreal 16:9 single-subject film still of a fictional Nepali Jesus approximately 30 years old reassuring the woman in Mark 5:34. This will be a first frame for avatar lip-sync. Image 1 is a garment sample only: use this period cream woven tunic and predominantly cream mantle with two narrow vertical indigo trim bands, one along each opening edge. Image 2 is an editorial reference for natural age and broad grooming inspiration only; invent a significantly distinct adult, omit all modern objects, clothing, accessories and the real person's identifying details. Compose the same head-and-shoulders framing as a cinematic 85 mm portrait, eye-level with camera, nearly straight on, crown at about 3 percent down the frame, eyes at 33 percent, relaxed closed mouth at 51 percent, collar opening at 80 percent, shoulders extending close to both lower sides. Neutral soft focused warm limestone backdrop, very diffuse even warm daylight, restrained color, skin has natural texture. Both eyes and mouth in crisp focus. One single person, no decoration on the artwork, no text, no halo, no photo borders. A strong angular oblong face with a square jaw and distinctly fuller, dense but short black beard, clean well-defined lip line. Thick naturally black hair, slightly wavy and brushed back from a subtle off-center part, remaining shoulder-length. Direct, gently attentive gaze and relaxed mouth. Use a fictional face structured differently from the real sports portrait.

**C**

> Create one photorealistic 16:9 landscape film still as an alternate fictional Jesus casting candidate for the Nepali dub of Mark 5:34, man approximately 30 years old. Image 1 establishes framing, expression, diffuse daylight, and the soft stone background only: match its centered almost frontal head-and-shoulders close-up with both eyes and the mouth clearly visible and about 4 percent headroom above the full crown. Image 2 is the approved Jesus wardrobe and silhouette guide only: a simple cream woven first-century tunic and a predominantly cream outer mantle with two narrow vertical indigo bands along the edges where visible, modest period construction, natural shoulder-length dark hair and facial hair. Do not use either earlier Jesus face. Image 3 is a public editorial casting research reference, informing broad natural styling and plausibility only; create a fictional individual with a distinct identity, no exact likeness, and omit the reference photo's modern wardrobe, accessories and pose. Maintain matched eye-level framing, warm diffuse light, horizontal centered position, and near-frontal gaze toward the listener. Make the lip contour clear with lips gently closed, gentle reassuring expression, sharp eye and mouth detail. No visible text, borders, captions or watermarks. Give this fictional man a somewhat broader, softer face, a restrained mustache with light jaw stubble, straighter shoulder-length hair, and a fleeting warmth at the corners of his closed lips. Keep his face unweathered enough for age 30 and the eyes clearly visible.

</details>

## Completed: Nepali pilot portrait comparison (2026-12-09)

The alternate ImageGen portrait is
`C:/Users/danbr/HeartWordData/prototypes/nepali-mark5-lipsync/Nepali-Jesus-Kling-1080p-v2.png`.
It uses the first portrait's framing, period tunic and mantle, and
stone backdrop with alternate casting. Both candidates are 1920 × 1080.
Nepali audience feedback is pending.

<details>
<summary>Image generation prompt</summary>

> Edit the supplied fictional Jesus film still to create an alternate casting take for Nepali-speaking viewers of Mark 5:34. Preserve the original 16:9 eye-level head-and-shoulders framing, scale and position of the head, facial angle and near-camera gaze, quiet reassuring expression, warm diffuse lighting, soft stone backdrop, exact cream woven period tunic and muted terracotta mantle, and realistic film photography. Change the face to a clearly distinct fictional Nepali actor in his early thirties, cast with visual inspiration from contemporary Kathmandu Valley portrait photography, with an individual, understated appearance and natural skin texture. Give this version straighter shoulder-length black hair with a slight natural wave, a softer oval face, and a shorter, carefully shaped beard and mustache that leave both corners of the mouth clear. Retain both eyes in sharp focus and naturally closed, relaxed lips that can animate cleanly. Maintain the same historical wardrobe and setting. Single subject, no text, no added props or accessories.

</details>

## Completed: Nepali Mark 5:34 Brian audition (2026-12-09)

The audition WAV is
`C:/Users/danbr/HeartWordData/prototypes/nepali-mark5-lipsync/Nepali-Mark-5-34-Brian.wav`.
One ElevenLabs multilingual speech-to-speech conversion used the exact
Davar excerpt and Brian voice ID `nPczCjzI2devNBz1zQrb` at speed 1.
ElevenLabs reported 98 credits for request `Zf6rPcaAjYrdLLI2YZTP`.
The provider MP3 sits beside the WAV. The export removed 858 near-silent
tail samples at 48 kHz, yielding the same 5.880 seconds as the Davar clip
without stretching the speech. Compared with the source, the measured
edges of the four main pauses differ by at most 38 ms. Automated Nepali
transcription recovered the same broad phrases but does not verify each
word or pronunciation. Native-speaker comparison is pending.

## Completed: Nepali Mark 5:34 pilot portrait (2026-12-09)

The Kling starting image is
`C:/Users/danbr/HeartWordData/prototypes/nepali-mark5-lipsync/Nepali-Jesus-Kling-1080p.png`.
The built-in ImageGen tool used the Hatam Avatar test's source portrait
as a framing reference. The output is a verified 1920 × 1080 PNG saved
beside the 5.880-second pilot WAV. This is a candidate for the pilot.

<details>
<summary>Image generation prompt</summary>

> Create a new photorealistic live-action film still, a landscape 16:9 head-and-shoulders close-up of Jesus for a Nepali-localized telling of Mark 5:34, intended as a Kling lip-sync starting frame. The attached Hatam test portrait is a framing reference only: echo its eye-level near-frontal camera, centered large face, complete crown with a small amount of headroom, and visible shoulders and upper chest. Compose for 16:9 with extra room on both sides. Cast a distinct Nepali man in his early thirties, with natural individual features, dark wavy shoulder-length hair, and a short-to-medium neatly shaped beard and mustache that leave the lips clearly visible. His expression is quietly reassuring as he looks just beside the lens toward the woman he is speaking to, with relaxed, gently closed lips. Keep his head virtually frontal so both eyes and both corners of the mouth are clear. Plain handwoven first-century undyed tunic and muted earth-toned mantle. Soft even daylight across the entire face, with both eyes and mouth sharply focused, natural skin and cloth texture, and a softly blurred warm stone backdrop. Single subject, with no text, halo, border, or watermark.

</details>

## Completed: Nepali Mark 5:34 lip-sync audio (2026-12-09)

The standalone pilot WAV is
`C:/Users/danbr/HeartWordData/prototypes/nepali-mark5-lipsync/Nepali-Mark-5-34-Jesus.wav`.
The chapter cut runs from 4:00.620 to 4:06.500, with 5.880 seconds of
original 48 kHz mono audio. Local Nepali transcription identified the
transition from narration to Jesus' direct speech and back. Waveform
inspection placed both cut points in the adjoining pauses. Readback
matched all 282,240 decoded source samples. Native-speaker review is
pending.

## Completed: Nepali Mark 5 pilot source setup (2026-12-09)

Saved Door43's Nepali ULB Mark 5 text with all 43 verses under
`C:/Users/danbr/HeartWordData/assets/source/nepali/text/Mark/`.
Saved the original Davar chapter MP3 and matching Open.Bible timing file
under `audio/ULB/Mark/` in the same source root. The MP3 decoded in full
and all 43 verse starts are ordered and fall within its duration.
`SOURCE-MARK-5.md` records release provenance and credits. The timing file
marks verse starts. See the entry above for the separate Mark 5:34 audio.

## Mark 6 handoff replay baseline (2026-12-03)

Prepared a read-only baseline from the retained Mark 6 audit for
commissioning coverage and canon, banquet and aftermath actions,
and the opening and ending. It records 469 historical prompt
records and 66 planning runs, the largest saved inputs by role,
and the expected evidence for the replay. The 16,166,002-character
maximum describes a saved record. The baseline pins the Mark 5
delivery checkpoint, actual Mark 6 production checkpoint and
subsequent QC evidence revision. Next, replay the existing bounded
crew packet builder against these cases and measure what reaches
each role before selecting any implementation changes. No provider
calls or production changes were made during baseline preparation.
See `C:/Users/danbr/HeartWordData/prototypes/mark6-handoff-replay-20261203/historical-baseline.json`.

The December 10 offline replay decoded 24 saved planning requests and
captured 285 local deliveries across 33 role and phase combinations using
the bounded builder from the Mark 6 recovery worktree. At the prior pilot
limits, Staging and Costume each received 57 of 114 assigned shots before
preflight held the next request. The other phase-entry probes delivered their
packets. Text chapter packets indexed audit notes for retrieval, and
finishing packets carried all nine replay note bodies. The commissioning
identity finding survived a new take on the same shot and retained its old
binding when assigned a new unlinked shot ID. The findings concern the frozen
November audit. The snapshot SHA-256 matched before and after replay. The
film, live production records and prompt files were untouched, and there
were no provider calls. Role receipts are in `crew-role-replay-verified-20261210.json`
beside the baseline.

## Hatam Mark 5:19 review excerpt (2026-12-02)

Created an eight-second review cut using five seconds of retained boat
over-the-shoulder footage and the approved three-second Jesus lip-sync
close-up. The cut falls inside a source pause. The complete Hatam cast
performance remains continuous and the PCM master matched the retained
source samples exactly. The MP4 decoded successfully. The close-up retains
its studio backdrop, so the change in setting is visible at the cut.
The review cut, PCM master and input hashes are in
`C:/Users/danbr/HeartWordData/prototypes/mark5-19-listener-cut-20261202/`.
Producer review is pending.

LTX Desktop 1.3.3 failed the separate three-second Mark 5:19 lip-sync
replay. Both automatic prompt enhancement settings were verified off
before submission. Dan reported that only about the first quarter-second
matched the Hatam speech. The review audio decoded identically to the
approved 1.2.7 take. Use the retained approved 1.2.7 take for this excerpt.
The failed replay and its setting readback are retained in
`C:/Users/danbr/HeartWordData/prototypes/ltx-133-no-enhance-mark5-19-20261202-215422/`.

The lakeshore review revision uses a defocused crop of the retained boat
footage behind the three-second close-up. The face and mouth were retained
through compositing. All 192 picture timestamps and the complete encoded
Hatam audio packets and timestamps match the previous review cut. Full
decode passed. Dan said this review revision looked good. Playback file is
`Mark 5-19 - Hatam - lakeshore review.mp4` in the same folder.

The LTX Desktop 1.3.3 picture diagnostic compared an opening-frame-only
render with a timed-anchor render at 0, 2, and 4 seconds. Both local 540p
takes used the same opening image, prompt, seed, and disabled prompt
enhancement. Timed guidance kept the listener's shoulder placement and
the seated figure's head position closer to the reference framing. Dan
identified an identity swap in the timed take: the seated figure looks
like another copy of the restored man. The timed take therefore fails
canon review for this shot. Inputs and the silent comparison are in
`C:/Users/danbr/HeartWordData/prototypes/mark5-19-ltx133-timed-keyframes-20261202-221326/`.

The LTX 2.5 Ingredients adapter downloaded after Hugging Face access
was granted. Its local 1.3.3 test used the approved Jesus portrait,
approved restored-state Gerasene reference, and a crop of the same
lakeshore. The five-second result held its own layout across sampled
frames, but darkened the scene and changed the wardrobe, shoreline
detail, and placement. Dan rejected the take after playback because
Ingredients replaced Jesus with a duplicate of the restored man.
Dan identified the same failure on the timed Keyframes side of the
comparison. Both takes are rejected for this shot. The silent
side-by-side compares the first four seconds. Inputs and both review
files are retained in
`C:/Users/danbr/HeartWordData/prototypes/mark5-19-ltx133-ingredients-20261203-005647/`.

The follow-up compared the exact timed inputs against the approved
character references and the matching frames at 0, 2, and 4 seconds.
The Mac input PNG hashes match the pinned PC copies. The disputed
seated likeness is already present in the retained boat shot used
as input, and timed generation closely follows it at the anchors
and in sampled intermediate frames. This supports inherited likeness
drift. The foreground angle hides most of the restored man's face,
so a literal duplicate of the same face could not be verified.
See `canon-identity-comparison.jpg` in the timed test folder.

The corrected-anchor replay used the approved Jesus portrait to edit
all three boat anchors. The 1.3.3 local timed render retained the
prior prompt, seed, 540p settings, and anchor times. The corrected
seated likeness carried through sampled frames, with some differences
in head motion and shoreline detail. Most of the restored man's face
is still hidden by the over-the-shoulder composition. The side-by-side
decoded successfully and is pending producer playback review. The
edit prompts, inputs and comparison are in
`C:/Users/danbr/HeartWordData/prototypes/mark5-19-ltx133-corrected-keyframes-20261203/`.

Dan approved the corrected boat appearance for the excerpt. The
eight-second review uses that boat take at about 81% picture speed
to reach the existing cut at five seconds. The approved three-second
lakeshore close-up matches the previous cut frame-for-frame after
decoding. All picture timestamps and encoded Hatam audio packets
match and the file fully decoded. The corrected cut and assembly
recipe are in the Mark 5:19 listener-cut folder above.

The full-chapter context review uses the approved R9 720p delivery and
replaces picture frames 5963–6154 only. The other 13,545 decoded frames,
all picture timestamps, and all 26,832 audio packets match the approved
delivery. The full review copy and a 22-second context excerpt are in
the listener-cut folder. Dan noted that the first angle has audible
Jesus dialogue without matching mouth movement and liked the lip-synced
closing close-up. This remains a review copy.

The reverse-angle review covers the first five seconds of the same
line with the restored man listening. ImageGen used the approved
restored-man reference and adjacent boat views, then LTX 1.3.3
animated the new anchor locally. The listener's mouth stayed at
rest in sampled frames. Only chapter picture frames 5963–6082
changed. The lip-synced close-up and all other decoded picture
frames and 26,832 soundtrack packets match the previous review
copy. The full film and 22-second preview are in the
`reverse-listener/` subfolder of the review cut.

A labeled 22-second side-by-side plays the approved R9 film on the
left and the reverse-angle review on the right, with one continuous
Hatam soundtrack from R9. Both picture tracks use the same chapter
interval and include the neighboring shots. The comparison MP4
decoded successfully.

After watching the comparison, Dan preferred the approved original
because he likes seeing Jesus speak through the line. He found the
reverse-angle version's cut from the listener over-the-shoulder shot
to the tight Jesus close-up too abrupt. Keep the approved R9 edit
for Mark 5:19 and retain the alternatives as review evidence.

## Hatam Mark 5:39 Jesus frame-carry test (2026-12-03)

Verified LTX Desktop 1.2.7 with automatic image prompt enhancement
off before each local render. Two sub-four-second speech windows
meet at frame 94 within the measured mid-line pause. The second
render used the last retained first-section frame, with the
caption band removed. Both submitted audio sections matched their
source samples. The joined PCM master preserves all 346,112 samples
of the continuous Hatam line. The first section showed articulation
in sampled speech frames. In the continuation, speech resumed
about 0.23 seconds in while the mouth still held the outgoing pose,
then several samples showed nearly the same open mouth across
speech and a pause. The join is structurally verified and the
continuation is held for lip-sync review. Mark 6 production stays
outside this diagnostic. Full and individual review clips are in
`C:/Users/danbr/HeartWordData/prototypes/ltx-127-mark5-39-jesus-frame-chain-20261203/`.

The second-segment portrait control used the approved Jesus portrait
with the same submitted WAV, prompt, seed, and local 1.2.7 request
settings. Auto-enhance was verified off. The portrait take began
articulating closer to the speech onset and showed more varied mouth
shapes than the carried-frame take. In both, sampled mouth movement
failed to cover the whole segment convincingly. The portrait take
settled while speech still had measurable energy in the final
second. The initial image affected performance, but substituting
the portrait did not resolve full-segment sync. The labeled comparison
MP4 retains one verified matching Hatam audio track.
Dan rejected both takes after playback. The carried-frame take never
appeared to speak, and the portrait take's mouth motion did not
synchronize with the Hatam words. Neither take is approved, and this
test does not establish a reliable Jesus continuation workflow.

Two shorter controls subdivided the rejected second window at the
original source pause at 6.416667 seconds. The 2.500-second and
1.431678-second excerpts were both run on 1.2.7 with automatic
prompt enhancement verified off, the approved Jesus portrait,
and the same prompt and seed as the portrait control. The original
samples in each submission were verified. Padding filled the
local five-second generation minimum. The separate review clips
use the original unpadded excerpts and a consistent caption crop.
Sampled frames show changing mouths through each excerpt, with
mouth movement slightly ahead of the measured first speech
activity and exaggerated expression in the shorter take.
Dan confirmed on playback that both takes match the Hatam words
exactly. He accepted the emphatic lip movement because it makes
the speech easier to follow. This approval covers the two individual
portrait-start clips. Both clips are in `short-segment-controls/`
under the Mark 5:39 test.

## Hatam Mark 6:10 coverage review (2026-12-03)

An isolated review cut replaces two portions of the 427-frame
commissioning close-up with retained footage from the same scene.
Jesus remains visible in three short passages of 56, 66, and 77
frames. A gathering wide and a Peter-and-Andrew listener angle
cover the intervening speech. Only the two picture intervals
changed, verified against the decoded original context. The PCM
master preserves the existing chapter mix sample-for-sample
across the 757-frame context. The review and labeled comparison
decoded successfully. Retained speaking performance and the edit
remain pending producer playback review. Files and provenance are in
`C:/Users/danbr/HeartWordData/prototypes/mark6-10-coverage-review-20261203/`.

The follow-up regenerated all three Jesus views independently from
the approved portrait on local LTX Desktop 1.2.7 with auto-enhance
verified off. Clean Hatam conditioning windows were aligned against
the existing chapter mix. A background plate based on the same
commissioning facade was composited behind the generated portraits.
An initial last-shot render mouthed during the opening pause. The
review uses a second render with a 14-frame resting picture lead
and a correspondingly shorter inference excerpt. The audio was
never shifted. Verification confirms only the 199 selected speaking
frames changed and all 1,514,000 stereo PCM sample frames match the
prior review. The new cut and comparison are in
`regenerated-speaking/` under the Mark 6:10 review. Hatam
lip-sync acceptance remains pending playback.

Dan's playback found the replacements sharper, but the cut at
9.08 seconds jumps from the softer retained Mark 6:9 likeness
to an older-looking, sharper Jesus. Dan also reported blur and
sync drift in the last two seconds. The last regenerated view
ends at 26.88 seconds in the preview, then the retained Mark 6:11
footage resumes. The final two seconds of the preview are part
of that retained footage. The boundary comparison is saved as
`continuity-and-tail-check.jpg`.

Dan clarified that the blurry retained likeness returns at about
27 seconds and that sync fails from 29 seconds to the end of the
preview. The tail revision replaces the first 61 frames of that
Mark 6:11 interval with a same-scene listener angle and the last
51 frames with a local 1.2.7 portrait-start render. Auto-enhance
was verified off. Picture switches back to Jesus at 29.42 seconds
in a measured pause. Verification confirms that the first 645
picture frames and all PCM samples match the previous review.
The corrected ending is in `mark6-11-tail-repair/` under
`regenerated-speaking/`. Lip-sync acceptance awaits playback.

## OneDrive upload check (2026-11-13, cloud restore still pending)

Dan requested checking upload completion and restoration from cloud. At
22:47:49 UTC (17:47 Eastern), Windows Cloud Files metadata confirmed 634 of
5,050 repository files / 11,151,697,102 of 88,838,437,098 bytes in sync;
4,416 files remained pending. OneDrive's personal-account popup independently
reported "Uploading files (11%)" at 22:45 UTC. Confirmed files increased from
585 to 634 during the check, so upload was progressing. The adjacent recovery
catalog was also still pending at the first scan.

Full cloud restoration is NOT verified: cached local repository bytes cannot
stand in for missing cloud delivery/readback evidence. No cloud-restore success
was claimed and no live data, backup, sync settings, cache or schedule was
changed. The verified D: backup remains available. Operational evidence:
`D:/HeartWordBackupEvidence/cloud-20261113/metadata-latest.json` and
`D:/HeartWordBackupEvidence/cloud-20261113/ui-status.json`.

## External deduplicated backup and scoped cleanup (2026-11-13, verified)

Dan authorized a current deduplicated backup, verification and removal of only
safe old staging/recovery-test copies, and supplied D: with about 1.04 TiB free.
D: is a separate WD Elements USB disk. Existing D: files and OneDrive snapshots
are retained. Product acceptance is preservation of existing editable chapters,
source/canon/history and producer workflow, with no provider calls or source
corrections, before removal of either local historical-copy root.

Native restic 0.19.1 was downloaded from the official release and its ZIP SHA-256
verified against the release checksums. The current capture passed source
stability: 198,447 files / 462.30 GiB logical, including 102 independently
SQLite-backed/checked databases and 1,286 application files. Snapshot:
`431c99c30baa04f7b926975f29951764b98321d4e45ac7e3ac13ee4832e45b34`.
Packed added data is about 82.57 GiB. Ordinary data and standalone SQLite
overlays are retained with an explicit restore map. A read-only audit of all
102 databases / 5,861 tables / 1,123,672 rows found no cleanup-root references;
43 present external review/provenance files (175,457,656 bytes) are separately
captured in snapshot `b8bd615ed3a9b3d4c3357ae32a7f9212c4281bc64230962bb8fa3685bc548e42`.
Existing absent historical external paths remain recorded rather than invented.

Archive capture completed: all 206,193 files / 417.17 GiB are retained in
`c3ad94264313cf6416e78072f1bbb61af149b5acfd2d74baa89c44b9110408dc`.
Deduplication added just 72.26 MiB of packed archive data. Restic checked all
5,036 packs with no errors. Independent folder restores verified all 102 current
databases (integrity/foreign keys), 1,286 application files, retained full film,
source audio, canon asset and all 43 external references (SHA-256). Archive
tests restored every archived database (12 staging, 64 recovery) plus selected
media/manifests; complete archive membership and source stability also passed.
This is full repository verification plus selected tree restores, not a complete
materialized restore of every data file or a claim of universal historical
project editability. Whole-root Windows
restores exposed a protected C:/Users ancestor timestamp failure; folder-level
restores avoid that ancestor and passed three real-restic integration tests.
Never suppress errors or use skipped-file restoration as proof. Evidence,
recovery instructions and the repository key are retained outside C: under
`D:/HeartWordBackupEvidence/20261113`, `D:/HeartWordBackupRecovery` and
`D:/HeartWordBackupTools`; repository: `D:/HeartWordBackups/restic`.

Both old C: roots were removed only after their corresponding restore proofs;
the new temporary C: validation trees were also removed. About 417 GiB of old
copies were retired; C: had 567 GiB free before the initial OneDrive local copy.
The live HeartWordData, revisions, worktrees, exports and older OneDrive
snapshots remain in place. Cross-drive/reference audits found no additional
present files on other drive letters and no cleanup-root database references.

The Windows task **HeartWord verified backup to D and OneDrive** is installed
and passed an actual scheduler launch in CheckOnly mode. It runs at 23:30
Eastern, retries hourly, requires the expected D: disk/personal OneDrive root,
and checks 15 minutes of user/database inactivity before capture. Consistent
deduplicated capture and independent verification precede Robocopy of encrypted
repository changes. No /MIR, /PURGE or automatic snapshot pruning is used.
Code/config/key are installed outside the checkout under
`C:/Users/danbr/.config/HeartWordBackup`, with recovery copies on D:. The initial
OneDrive local repository copy completed with zero Robocopy failures/mismatches;
all 5,050 copied files / 88,838,437,098 bytes passed SHA-256 verification. Cloud
upload/remote recovery remains unconfirmed. A small verification/recovery
catalog accompanies local copies. Final C: free space is about 483 GiB.

Seven native-restic integration tests and the 857-test project suite passed.
Additional real Windows probes checked scheduling, changed-data-root refusal,
and guarded scratch cleanup with a 301-character path. The dedicated final
Goal Guardian review passed: completed copy/cleanup receipts match; all 102
source databases/WAL state remain unchanged, current data/revisions stay in
place, and deletion stayed within the authorized old roots and temporary C:
test trees. No generation, provider calls, migrations, approvals or production
workflow changes were performed. Evidence and final space/schedule results:
`D:/HeartWordBackupEvidence/20261113/goal-guardian-review.json` and
`D:/HeartWordBackupEvidence/20261113/final-result.json`.

## Disk-space review (2026-11-13)

Dan requested advice on disk capacity. Read-only metadata/allocation scan found
HeartWordData at 462.11 GiB (including 285.97 GiB of revisions), separate backup
staging at 174.09 GiB, recovery drills at 243.08 GiB and HeartWordExports at
28.11 GiB. Personal OneDrive's HeartWordBackups occupy only 23.72 GiB locally
despite 316.84 GiB logical content. HeartWord language-edition and Mark 6
worktree directories additionally occupy 68.44 and 15.01 GiB respectively.
Evidence: `outputs/disk-space-20261113.json` and its measurement script.
Allocation totals are approximate: links were skipped, inaccessible system
files omitted and hardlinks may be counted per path. No file content was read
by this scan, and no cleanup, move, cache eviction or schedule was performed.
Recommended priority is a current verified backup, then review/archive of old
staging/recovery copies, followed by duplicate revision/output consolidation.
No originals or editable history are designated disposable by this review.

## Manual backup delta measurement (2026-11-12)

Dan requested measuring changes since the last OneDrive data backup and whether
a delta fits. Read-only comparison against `20261030-before-gemma/backup.json`
(completed October 30 at 20:18 UTC) measured 197,166 current files / 462.11 GiB:
76,079 new paths, 20 modified files, 121,067 unchanged files and three removed
paths. Copying every new/modified path would require 303.45 GiB before overhead,
exceeding the 140.56 GiB free on C:.

Whole-file content reuse against the baseline, plus deduplication among new
files, reduces new payload to 40.69 GiB (44.76 GiB with 10% headroom). Two such
copies would fit within current local capacity. Hash comparisons used current
file bytes and the saved manifest; baseline media was not recalled. No measured
file changed during the scan. Evidence: `outputs/backup-delta-20261112.json` and
its measurement script. This is a sizing result, not a backup or restore proof;
application changes, consistent SQLite snapshot overhead, metadata and external
referenced assets were outside the measurement. The existing full-copy runner
does not implement this deduplicated delta. No backup format, retention policy,
scheduling or production behavior was changed. The earlier cloud-readback gap
below remains unresolved. Dedicated Goal Guardian review: measurement serves
preservation of saved chapter media/history and the existing producer workflow;
no generation, new product requirement or backup implementation was introduced.

## October 30 manual backup: cloud readback blocked by local capacity (2026-10-31)

The completed `20261030-before-gemma` snapshot passed local capture and published
copy verification (122,375 files, 57 SQLite databases). All 122,376 cloud entries,
including the manifest, passed uploaded/in-sync and online-only metadata checks
before readback. The separate code checkpoint already passed cloud bundle
readback. Capture source-stability checks have finished.

Fresh full cloud content verification is **incomplete**. Explicit long-path
downloads finished, but C: now has only 10.4 GiB free while about 137.6 GiB of
snapshot content remains offline. Only the scoped read-only verifier was stopped
to protect disk headroom; production, original files and all snapshots remain
intact. About 147.3 GiB additional free space is needed for the remaining recall
plus a 20 GiB reserve, or an adequately sized recovery destination is needed.
Evidence and exact byte counts are in `fresh-backup-cloud-verification.json`
under the October 30 Codex preservation evidence directory. No new full restore
is claimed; October 26's isolated drill remains separate historical evidence.
Nightly scheduling remains disabled. The temporary backup follow-up is stopped
pending Dan resolving capacity; no model integration or production change made.

## R9 closing website-line removal (2026-10-31)

Dan subsequently approved all three R9 versions and requested OneDrive copies
for distribution to Ryan. The 720p, 540p and 360p MP4s were copied into
`C:/Users/danbr/OneDrive/Documents/HeartWord Distribution/Hatam Mark 5 - Ryan - 2026-10-31/`
and each copy's SHA-256 verified against its approved source. The exact approval,
hashes and copy receipt are retained in
`R9_PRODUCER_APPROVAL_AND_ONEDRIVE_COPY.json` beside the delivery report, and a
verification record accompanies the copies. This supersedes the earlier R9
producer-approval-pending state for these versions only. Native field approval
is not inferred; no message, public publication or shared link was created.
Local OneDrive copies are verified; cloud synchronization has not been verified.

Dan has deferred a new ministry name pending partnership discussions and explicitly
requested removal of only `heartword.ai` from this Hatam Mark 5 closing scroll.
The revised candidate keeps the seven other credit lines, their original pixel
positions, background, scroll speed and 14-second duration. This is a chapter-only
override of the older website credit, not an adopted rebrand or new domain claim.

`Markus5_Hatam_no_website_r9_720p.mp4` is under the same revision export directory
as R8. All 13,402 delivery frames before the replacement are exactly R8; all
audio packet data/timestamps and the full presentation clock are exactly R8.
The 13,737-frame, 572.38-second film fully decodes. The 360p viewing copy is
49,405,334 bytes. Dan also requested a 540p delivery: 960x540, 123,226,713
bytes, with the same 13,737 frames, duration, clock and bit-identical AAC packets
as the 720p revision; full decode passed. Source/canon rows, live database, approved master and all prior
candidate/archive evidence remain intact. The producer-retained R5 bridge issue
remains recorded and unresolved. No new provider calls or API fees.

Existing editorial-media selection, native render/finishing records and the
portable source recipe carry the edit in the isolated revision workspace. A
fresh SQLite snapshot reopens with 112 picture placements, 146 source intervals,
13 cue bindings, the revised closing and no programme issues. R9 scripts, graphics,
text, checks and database snapshot are retained under
`assets/preparation/sequence-score-revision-20261030/credits-r9/`.
The existing self-contained R8 archive is unchanged; R9 is retained in the working
revision and snapshot, with no new self-contained archive or clean-machine/full
cold-render claim. Repository check outcomes are recorded in `R9_REPORT.txt`.
Separate Goal Guardian review confirms the requested scope and editable chapter
workflow, without introducing another brand, new stage, or release approval.

## R8 Jesus closeup continuity repair complete (2026-10-31)

Dan's4:09 wrong-listener report is fixed by reframing the existing Jesus speech
shot, crop896x504 at32,0 to720p. All192 native frames checked: incorrectly
short-haired white-shouldered foreground man absent; Jesus' original performance
preserved, with correct healed-man views either side. No generated face/speech.
Actual filmframes5963–6154, nominal248.470–256.450s; source/audio clock unchanged.

Native render`4b5f963e-6450-46e5-8aaf-c9fccc3bc7b3`, SHA256
`76854fcb6484a7fab0de61ef8c403ad4b40a331753fc19b15c35e2c955c40a2d`. All13737 actual delivery frames match R7 plus encoded closeup;
every other decoded delivery pixel EXACTLY R7. All final audio packets/timestamps
match R3.12 changed native placements match source-frame recipe; full decode
passes. Source/canon/live DB/approved master/R3–R7/criticism and pinned prior
reports/receipts/archive markers preserved. Earlier R5 bridge issue stays open.

Fresh857tests/126files and both TypeScript checks pass; no runtime code change,
generation, paid QC or other media API call. Ledger/protected budget unchanged
$193.626948/$200, old timeout maximum still unresolved.
Standard archive fully copied/restored to new root:4528files/
24167419548bytes, all hashes, native112placements/146source intervals,
13 cue tracks/six assets and portable recipe verified, no programme/FK issues;
unresolved bridge note also verified. Separate Goal Guardian completion passes
source-faithful editable workflow. No new full lossless working render, second
cold picture render, clean-machine or producer/native/release approval claimed.

Delivery under`C:/Users/danbr/HeartWordData/revisions/hatam-mark5-sequence-score-20261030/exports/sequence-score-review-candidate-20261030`:
`Markus5_Hatam_Jesus_close_candidate_r8_720p.mp4`, `R8_REPORT.txt`,
`editable-chapter-r8-Jesus-close-20261031`, `r8-package-reopen-proof.json`.
Held for review, all earlier candidate/archive history retained, no live promotion.

## R7 producer-selected R5 bridge candidate complete (2026-10-31)

Latest Dan choice is honored: keep R5 messenger bridge and finish other repairs
with its issue recorded. Exactly183 working frames at433.625–441.25s are R5;
every other working frame remains R6. Chain/anguish/approach/kneel/bow repairs,
two wrist-hiding reframings, approved offscreen anguish, woman reorder, brown
quote foreground/original performance, food bite/chew, score and credits stay.
The R5 jump at436.125s and ambiguous recipient establishment remain UNRESOLVED,
recorded in native shot review and report; no continuous-turn/staging-pass claim.

Native render`6dab0084-3314-49b8-ac56-d369f0480a54`, SHA256
`e9d8170fc0d67b6f51915175c51173bce0972e873c38dd642c2bf808d3764e94`. H264High720p24fps/13737frames/572.38s;
112picture placements/146source intervals,13 native cue tracks/six assets.
Exact working-frame selection, source/canon/master/live DB/R3–R6 preservation,
native changed-placement reconstruction, original audio packet/timestamp identity
and full decode pass. Fresh857tests/126files and both TypeScript checks pass.
One local render failed the frame gate and remains held; corrected output passes.
No runtime code changes for R7; no new generation/paid review/API fees.

Standard editable archive exported and fully copied/restored into a new empty
root: 4484files/23641618887bytes, all hashes checked; native cue controls,
recipe verification, no programme/FK issues. Separate Goal Guardian media/native
and final restoration passes preserve product scope and Dan's review workflow.
No second cold picture render or clean-machine install claim. R6 and all older
candidates/archives/criticism remain intact. Protected budget unchanged
$193.626948/$200; prior timeout maximum still unresolved.

Delivery under`C:/Users/danbr/HeartWordData/revisions/hatam-mark5-sequence-score-20261030/exports/sequence-score-review-candidate-20261030`:
`Markus5_Hatam_R5_bridge_candidate_r7_720p.mp4`, `R7_REPORT.txt`,
`editable-chapter-r7-R5-bridge-20261031`, `r7-package-reopen-proof.json`.
Held for review with bridge issue retained, no producer/native/release approval
or live production promotion inferred.

## R6 local continuity review candidate complete (2026-10-31)

Goal Guardian: source-faithful editable Hatam Mark5 chapter for Dan to review as
one complete candidate, using existing stages and normal producer/edit workflow.
Authorized chain/anguish/approach/kneel/later-bow repairs now pass actual-motion
and assembled AV checks. Matching cuff/remnants persist on visible wrists; two
later original reframings hide wrists; approved offscreen anguish stays. R5 woman
reorder, existing quote performance, R4 food bite/chew and ten-cue score remain.

Messenger is a reviewed deliberate clean-angle cut at436.791667s, not a continuous
camera turn. Both raw messenger takes stay held; no additional generation was
needed after latest editorial direction. Six local video calls total; seven
built-in reference edits; no cloud video or paid request retry. Source audio,
cast order/speed/clock, source/canon rows, approved master, R3/R4/R5, independent
critique and live DB are unchanged. Final audio packets/timestamps match R3.

Final native render`384574e1-d306-4bc4-bdc6-f9934b67649a`, SHA256
`c1f971375c12e47e4be9502e7127df48e594162b6dc53d992d0c98661ba669cb`. H264High720p24fps,13737frames,572.38s;
112picture placements,146source intervals,13cue bindings/six assets. All11 changed
native EDL placements reconstruct verified working pixels; full final decode
passes. Intermediate native bin/offset discrepancies were corrected in new held
records, with old history retained. Full857tests/126files and both TypeScript
checks pass. Necessary existing-packager chunked hashing was separately reviewed.

Editable archive exported and actually restored to a different empty root:
4438files/23115608591bytes, all package/restored hashes checked; native
reopen and portable recipe verification pass, no FK/programme issues. Actual
automated technical finishing review exposes all13 native cues; producer
and release approvals remain unset. Standard package format unchanged; verified
unchanged-file reuse preserves older archive/restore/cache without deleting them.
Archive/restored files have different identities; no second full byte-copy claim.
Separate Goal Guardian media/native and final restoration passes found scope/workflow
preserved. No full second cold picture render or clean-machine install claimed.

Additional Gemini usage estimate$0.96730725 plus
$0.1375035 unresolved timeout maximum =
$1.10481075/$2 incremental cap. Unused capacity released;
invoice reconciliation pending. Protected whole-film commitment
$193.626948/$200. Local video/configured free text
encoding API fees$0; built-in images/Sol Medium planning used Codex allowance.

Delivery/report/archive under:
`C:/Users/danbr/HeartWordData/revisions/hatam-mark5-sequence-score-20261030/exports/sequence-score-review-candidate-20261030`.
Watch`Markus5_Hatam_continuity_candidate_r6_720p.mp4`; report`R6_REPORT.txt`;
archive`editable-chapter-r6-local-continuity-native-cues-final-20261031`;
proof`r6-final-package-reopen-proof.json`. Held for Dan's review; no producer, native
Hatam, field, source/canon or release approval/promotion inferred.

## Approved woman/messenger picture reorder (2026-10-30)

Dan approved finishing the woman episode before beginning the messenger handoff.
Native R4 inspection finds a19-frame return to the woman at435.333–436.125s,
between60 arrival frames and123 waiting frames. A separate R5 review candidate
moves those19 frames before the arrival: woman432.833–433.625s, messenger from
433.625s onward. Quote onset441.250s stays fixed. Lossless finished-picture
permutation preserves every decoded picture frame; final audio packets/timestamps
are copied unchanged. All13,737 decoded frames exactly match the authorized
permutation; every audio packet payload and timestamp matches R4. Isolated native
registration/reopen passes: render3e81a037-dd93-48b9-9e3f-a7718dce55a2,112 picture
placements,146 source intervals,103 retained reconstruction input hashes verified.
Full suite:855/856 pass, one5s timeout; isolated17-test file rerun passes with
30s timeout. No runtime code changed. R5 is a held review candidate, not film
approval; prior R4 portable archive remains R4, not a new R5 archive.
No chain generation/repair is included, and R4/old archives remain preserved.

Dan additionally raised the unclear recipient at441.250s. Approved Jairus wears
cream and dark umber; the quote's foreground shoulder is rusty red. Intended
recipient is Jairus in the brief, but the partial head cannot certify identity,
and the selected approach does not show a clear turn to him. Retained alternatives
do not supply an honest turning bridge. Exact inputs/options are prepared; no
new image/video generation or paid review has been dispatched. The approved
swap also exposes the existing arrival/waiting take cut at436.125s; do not claim
one seamless approach or that the swap resolves the recipient issue.

Local correction evidence and exact before/after EDL:
`C:/Users/danbr/.codex/visualizations/2026/10/30/01a18f02-ab9a-7172-94c7-7bcb56ad4747/sequence-score-revision/messenger-handoff-r5/FINDINGS.txt`.

## Read-only opening chain-continuity review (2026-10-30)

Dan's current R4 review identifies an intact-chain reset at51s, weakly motivated
release, and missing wrist remnants in later anguish/run/kneeling. His latest
clarification explicitly accepts dangling broken remnants and explores intact
restraints first, visible effort causing a break, then persistent remnants.
Do not interpret older broad cuff concerns as a categorical ban or add an
unwritten removal. No canon policy, approved asset or film has been changed.

Local native-frame/clip inspection confirms the51s cut resets earlier broken
aftermath to joined restraints; cuffs themselves remain after the central chain
span drops.65–72s wide anguish,84–89s run and89–91.630s kneeling expose bare wrists;
72–78s approved offscreen-injury close-up and78–84s spotting crop hide wrists,
so they are not evidence of bare wrists. Preserve the specific72–78s override.
An old emergence take has useful dangling remnants but its proposed later run/
kneeling join is unverified. The stronger old breaking take has failed chain
physics; the current take has weak effort. Reordering alone is not a full fix.

An integrated picture-only proposal and complete shot-state map are ready for
discussion, including all later wrist repairs and exact5s/8s options. Showing
breaking at arrival is an illustration of the source's habitual prior strength,
not an explicitly dated new event or Jesus-caused miracle; narrative-time choice
remains for Dan. No chain revision, new generation, paid review, source/audio/
timing change or live production write. The separate approved R5 messenger edit
above does not implement the chain proposal. Prior approval history retained.
Evidence and viewable excerpts:
`C:/Users/danbr/.codex/visualizations/2026/10/30/01a18f02-ab9a-7172-94c7-7bcb56ad4747/sequence-score-revision/chains-continuity-review-20261030/FINDINGS.txt`.

## Review candidate ready: Hatam Mark 5 sequence, score and food revision (2026-10-30)

Dan authorized correcting opening causality and making roughly ten emotional
music beats audible while preserving the approved source performance and clock.
Work extends existing assembly/finishing and chapter-preservation stages in an
isolated restoration; no runtime code, live production DB or approved master was
changed. The source-faithful, editable assembled-cut review workflow remains the
acceptance target, rather than a new subsystem or wholesale regeneration.

Initial held R3 replaces only the premature 22–30s run with retained portrait/
coast imagery and crops the 80–83.212s spotting shot. The actual later approach,
all 146 source intervals, care pause and credits retain their clock. Ten explicit
music cues use the three admitted instrumental assets with local level preparation
and speech ducking; quieter cast windows get detector-only extra ducking. Actual
final audiovisual QC hears all ten cues with speech foreground and finds the
opening coherent. This is review evidence, not producer/native/release approval.

Native render/manifests/held finishing decisions retain 112 editable placements,
exact source/cast mapping, numeric cue recipe, originals and rejected history.
Existing normal producer view exposes the full film and timeline; separate cue
audition stays held because this manual candidate lacks an approved crew finishing
review. No approval was fabricated to clear it. The offline reconstruction
verifier passes 103 selected input hashes; a second full cold helper render is
not claimed. Standard chapter-package inspection passes with no dependency or
editability issues; export/verification receipts accompany the delivery.

Selected held R4 now corrects food action in the unchanged553.380–558.380s
slot. Exactly one authorized local LTX2.5 Fast5s take used the accepted composed
keyframe; source/canon/spend/idle/lease gates passed. Saved encrypted session and
installed on-demand model were verified. Current primary docs establish the
configured API text encoding FREE; I2V enhancement and API-video preference
were off. Earlier assumed dependency/cost permission holds are superseded.
No24.5GiB download or paid video fallback. Original returned121frame704p video
and unexpected audio are retained; the selected120frame720p picture excludes
generated audio. Standalone motion and actual final9s audiovisual context QC
observe bite, reduced bread portion and subsequent chew, with no material new
integrity/transition concern. R4 reuses110 verified picture placements and
copies the entire R3 final AAC bytes and packet timestamps. All146 source
intervals, care pause and credits clock remain. Full decode, native112-placement
projection, source/canon/original hashes and103-input reconstruction checks pass.
R4 is a candidate awaiting Dan; swallowing/native/release approval not claimed.
A deeper reopen pass caught five missing native finishing-brief cue IDs; an
append-only held record reconciles all13 cue references to six retained verified
assets. Prior history, movie/audio and approval gate remain; no render/QC repeated.

Final corrected native archive verification and fresh-root reopening pass:
4,042 retained files / 12,590,745,972 bytes, all copied-file hashes, foreign keys,
112 native placements, 103 reconstruction inputs and all 13 cue references to
six verified assets. Matching restored application reads the selected R4 movie.
No second full picture render or clean-machine installation is claimed.
`DELIVERY_COMPLETE.json` beside the report identifies the final archive, reopened
root, review comparisons, complete current costs and unchanged original hashes.
All previous archives and records remain retained.

Food QC estimated $0.1267485/$0.15; earlier revision QC $0.845031 and independent
review $0.81969675. Total Gemini reviews $1.79147625 estimated; protected film
commitment $192.52213725/$200 including saved unknowns/liabilities, invoice
pending. Isolated native ledger contains idempotent receipts and settled food
reservation; live DB/ledger remains untouched, so future live gates must still
include these sidecar costs. Local video/API text encoding cost $0 per existing
design and current primary pricing. Original one saved-login Sol Medium planning
call remains36,105 input/5,616 output tokens, with no paid planning fallback.
No global runtime/provider/mixer changes, publishing or distribution. R3 and
approved original archives remain intact; latest food preservation receipts and
current detailed report are linked below. Earlier active work remains preserved.

Full suite rerun with four workers: 856 tests / 126 files PASS. The first run
retains two 5-second timeouts (854 passed); neither timeout recurs with reduced
parallelism. Dedicated Goal Guardian pass confirms scoped review workflow and
documents the interface limitation, food blocker and retained canon concern.
Original master, bound sources, production DB and pristine first independent
critique retain pinned hashes. All earlier entries/active backup decision below
remain preserved; no multi-purpose plan document was moved as fully complete.

Delivery and full report:
`C:/Users/danbr/HeartWordData/revisions/hatam-mark5-sequence-score-20261030/exports/sequence-score-review-candidate-20261030/REPORT.txt`.

## Completed: independent Hatam Mark 5 film critique (2026-10-30)

Dan requested an independent review of the unchanged delivered film before any
corrections. A fresh Gemini audiovisual call received the complete native 720p
master with original soundtrack, verified Hatam/English text, and neutral craft
instructions; no earlier verdicts, producer complaints or experiments entered
its input. Its untouched first report remains retained. A separate 56-second,
native-size review reel checked selected concerns at a requested 24fps after
the full-film pass's requested 4fps sampling.

Evidence checks did not sustain the initial high-severity eyeline allegation.
Remaining candidates concern anguish performance/sound, swine-plunge motion,
minor rising/cloth artifacts and optional walking-insert variety. They are
qualified model observations, not native Hatam or release certification. The
full report explicitly rejects unsupported studio-monitoring/frame-matching
claims and follow-up observations outside the supplied excerpts.

Two review calls used 983,084 input, 12,113 candidate and 9,856 thinking tokens:
usage-based estimated cost $0.81969675, invoice pending, below the $1 cap and
the $0.878667 conservative aggregate bound. Existing read-only film spending
gate passed with $9.269339 available including retained liabilities. Isolated
receipts retain this additional cost; the unchanged production ledger does not
yet include it, so later spending must account for the receipt separately.
No paid retries, fallback, corrections, generation, source/canon/production DB
changes, rendering or distribution occurred. Master/source hashes remain pinned;
later alignment work must preserve this delivered baseline. Earlier work and the
active backup decision below remain unchanged. Full suite: 856/126 PASS.

Report, initial critique, verification, usage receipts and separate Goal Guardian:
`C:/Users/danbr/.codex/visualizations/2026/10/30/01a18f02-ab9a-7172-94c7-7bcb56ad4747/independent-film-review/REPORT.txt`.

## Completed: corrected focused-context trial (2026-10-30)

Dan authorized restoring essential canon facts and producer decisions, then one
new Sol Medium subscription-authenticated opening-planning call. It used
121,295 input / 5,112 output tokens in 104.024 seconds: 61.9% fewer input tokens
than the retained representative baseline, with no baseline rerun. The weekly
account meter remained 33% used; shared rounding/delay prevents exact quota
attribution. No expanded-context settings or paid API-key fallback were used.

All 27 deterministic checks for the identified essential input set pass. The
result now cites the detailed approved Gerasene canon note and carries its
restraint/chain concern forward, alongside the applicable producer overrides,
source clock, role-owned concerns and audio exclusions. Eleven valid placements
cover the unchanged 76,212-ms source interval. The bounded metadata trial passes;
application still needs actual media/producer review and canon reconciliation.
This is no new defect verdict or production hold on the approved film.

Narrow context filtering is suitable for further limited trial, not production
rollout or architecture redesign. Stopped after step 1: no independent critique,
reviewer packet, film/music edit, generation, provider routing or production DB
write. Master, bound sources and 12 candidate clips rehash unchanged. Gemini's
source/audio alignment role and native Hatam distribution gate remain intact.
Report, receipts, completeness checks and dedicated Goal Guardian review:
`C:/Users/danbr/.codex/visualizations/2026/10/30/01a18ee3-abe6-7072-b621-06c18f7d92c2/sol-context-comparison-20261030/corrected-focused-20261030/REPORT.txt`.
Full suite: 856 tests / 126 files PASS. Earlier work below remains preserved.

## Completed: bounded Sol Medium context comparison (2026-10-30)

Dan authorized a controlled subscription-authenticated Sol Medium comparison of
existing versus focused context for Hatam Mark 5 opening picture planning.
Two model turns completed at standard/default speed: 318,142 versus 109,038
input tokens (65.7% reduction), 4,977 versus 5,398 output tokens, and 113.753
versus 98.097 seconds. Both metadata plans preserve the approved opening and
76,212 ms of continuous source audio; no film or production record changed.

The focused packet failed full context-completeness: it omitted the detailed
approved Gerasene canon note that allowed the baseline to surface a
verse-specific restraint/chain concern. This is no new defect verdict on the
approved film. Improve the existing context packet's retention of controlling
canon facts and producer decisions before broader substitution; no full
architecture redesign or provider migration was implemented or approved.
Gemini retains verified Scripture-to-recorded-audio matching. Media inspection
and generation remain separate capability questions.

The shared weekly account meter read 31%, then 32%, then 32% used; concurrent
activity, rounding and reporting delay prevent exact per-call attribution or a
token-to-quota conversion. Later large contexts exceeded CLI character/default
practical token limits; an earlier complete prompt was used as a disclosed
representative baseline, with no silent truncation. No paid API-key calls,
fallback, edits, generation or blinded film critique occurred. Master, bound
sources and 12 candidate clips rehash unchanged. Native Hatam field review is
still required before distribution.

Report and retained prompts, outputs, usage receipts, verification and separate
Goal Guardian review:
`C:/Users/danbr/.codex/visualizations/2026/10/30/01a18ee3-abe6-7072-b621-06c18f7d92c2/sol-context-comparison-20261030/REPORT.txt`.
Full repository suite: 856 tests in 126 files PASS. This completed experiment
does not replace the existing preservation/backup work below.

## Work preservation before local Gemma evaluation (2026-10-30)

Dan requested saving unfinished work and organizing open chats before evaluating
local Gemma. All 16 registered Git checkouts now have named preservation refs;
a verified all-refs Git bundle and hash-checked copies of 232 modified/untracked
files are retained outside the repository at
`C:/Users/danbr/OneDrive/Documents/HeartWord Work Checkpoints/2026-10-30-before-gemma`.
The checkpoint manifest identifies original paths, HEADs, branches and hashes.
This is a code checkpoint, not a production-data or Mac backup; cloud sync of
this checkpoint has not been verified. Original checkouts remain intact.

Seventeen completed chats and nine parked-work chats were organized into named
sidebar sections without deleting chats or worktrees. Separate branches remain
separate; no merge, reset or production approval was inferred. The current main
and Meyah language-edition branch tips match GitHub. Full suite: 856 tests in
126 files passed. A separate Goal Guardian pass found only preservation and
organization changes, preserving the existing producer workflow.

Dan then explicitly requested a fresh manual production backup. The existing
snapshot procedure will capture the current database/media/application state;
completion, cloud upload and recovery verification must be reported separately.
Nightly scheduling remains disabled pending the existing daily-policy choice.
No Gemma installation, provider migration or production generation has begun.

## Recorded: preferred production lip-sync technique (2026-10-30)

After watching the Peter last-frame continuity test, Dan said "It looks good"
and explicitly requested recording this technique as preferred for production
runs. **Prefer local LTX Fast A2V with short speaking sections (aim three seconds,
maximum four), each continuation using the previous clip's last retained frame
as its starting-image reference.** Preserve one continuous original audio track
and source clock, remove generated text, and review the full line/joins through
existing production/QC before acceptance. Five-second speaking clips failed;
five-second native generation containers may contain only tail silence beyond
the selected short speech window. No delayed lead, retiming or added dialogue.

The authoritative procedure is now at
`docs/production/LTX_LIPSYNC_EXPERIMENT.md#preferred-production-technique--producer-decision-october-30-2026`,
linked from PRODUCT_VISION, ARCHITECTURE, USER_WORKFLOW and the audio/media design.
It supersedes the October 6 Kling-first preference. Derived last-frame refs
remain distinct from approved canon, retain source/video/frame/hash provenance,
and preserve native framing rather than accumulating crop zoom. Initial-image
conditioning is not a hard timed-keyframe lock; expression/motion may still drift.
Kling remains available under existing production/source/cost/review gates.

Implementation gap is explicit: the verified standalone runner and retained
assembly procedure support the technique, but `src/pipeline/voice-lipsync/index.ts`
still directly constructs `KlingLipSyncProvider`. Ordinary scene-motion LTX
selection does not implement A2V chaining. This unit records Dan's production
policy; it does not claim or perform automatic-stage migration or regenerate
accepted footage. Production planning/operator-run work should use the preferred
procedure; future automatic integration belongs in the existing stages.

The preference is also active global production-crew guidance, lesson
`968013ad-2358-4765-9372-5d6e8051ef89`, saved through the existing guidance API
with Dan's source note and activation history. Readback confirms global/active
status and no conflicting active provider/lip-sync lesson. No production run
was started. Audit: `outputs/ltx-production-preference-guidance-20261030.json`.
Documentation whitespace/procedure-link checks and all 856 tests in 126 files
passed (`outputs/ltx-production-preference-tests-20261030.txt`).

Goal Guardian: matches source-faithful voice/lip-sync and inspect/correct workflow;
records an explicit producer decision without new stages, invented requirements,
source/canon/voice changes or blanket acceptance of future takes.

## Completed: Peter last-frame continuity test (2026-10-30)

Dan still saw transitions and requested carrying the outgoing last frame as the
next keyframe. The local A2V route accepts an initial image, not a forced timed
keyframe. The complete frame-chain test is ready:
`C:/Users/danbr/HeartWordData/prototypes/ltx-peter-frame-chain-20261030/peter-full-line-frame-chain.mp4`.
See the packet's `RESULTS.md` for evidence and limits.

Reuse section 1 from the prior Peter line. Section 2 (`db9b86fc`) is generated
from native frame 75, the last of 76 retained first-section frames. Section 3
(`4e0f9921`) uses new section 2 native frame 77, the last of 78 retained frames.
Carried refs preserve native coordinates and every top 550 pixel exactly; only
bottom 154px outside the delivery crop is edge-padded to remove caption carryover.
This avoids progressive crop zoom. Approved Peter v4 remains separately pinned;
derived frames are not new canon approvals. Source-video/reference hashes,
source-frame indices, original canon/audio binding and pixel proof are retained.

Both joins visibly retain outgoing pose much more closely than independent
canon starts. Fixed face-region adjacent-frame mean absolute RGB change falls
from 22.55 to 4.57 and 23.44 to 3.89 at the two cuts. These are boundary measurements,
not proof of lip-sync, identity stability or seamless performance. LTX still
reconstructs initial images and changes subsequent motion/expression; section 3
quickly widens the eyes. Producer playback must assess the full sequence.

Straight joins at 3.166667s and 6.416667s deliberately use no interpolation,
dissolve, held lead, audio shift or speed change. Exact original speech windows,
236-frame 24fps clock and complete full-line AAC are preserved. Every audio
packet hash, PTS/DTS and duration matches the preceding full-line assembly.
A retained PCM MOV verifies every original sample. All decoded final frames
match selected sections in order; full decode passed. Native captions are
removed by the same 980x550 x150/y0 crop, scaled to 1280x720; all 236 selected
lower-frame regions were inspected without text or edge-padding stripes.

The isolated experiment harness accepts pinned continuity-frame evidence,
checks last retained index versus padded tail, retains approved canon separately
and keeps approved-canon comparisons labelled correctly. Typecheck and all 856
tests in 126 files passed, logged in
`outputs/ltx-peter-frame-chain-typecheck-20261030.txt` and
`outputs/ltx-peter-frame-chain-tests-20261030.txt`.

Goal Guardian dedicated pass saved in the packet: delivers the requested
source-faithful continuity experiment and inspect/correct workflow, with limits
explicit. No new stage, invented dialogue, production-provider change,
canon/source approval or chapter edit. Playback acceptance remains with Dan.

## Completed: longer Peter line split and smoothed (2026-10-30)

Dan requested the same short-clip/stitch/smooth experiment for Peter, original
audio timing and no text. The complete approved Peter v4 Mark 5:31 performance
(9.798821s, 432128 mono samples at 44.1kHz) is ready:
`C:/Users/danbr/HeartWordData/prototypes/ltx-peter-stitched-20261030/peter-full-line-smoothed.mp4`.
The packet's `RESULTS.md` indexes the final, individual reviews and evidence.

Three new local LTX Fast requests (`201401b1`, `aff699f8`, `c1bd4565`) use the
same approved portrait, direction and seed 42. Exact source speech sections:
3.166667s, 3.250000s, 3.382154s. Cuts at 3.166667s/sample139650 and
6.416667s/sample282975 are frame-aligned inside measured pauses. Both submitted
stereo channels match original selected PCM, only tail silence fills native
five-second requests, and all samples cover the full source with no gap/overlap.

One uninterrupted full original WAV supplies the assembled soundtrack, encoded
once; smoothing copies every AAC packet and its PTS/DTS/duration unchanged.
A retained PCM MOV verifies every original source sample. No added audio pause,
shift, speed change, gain change, repeated word or synthesized speech.
All 236 video timestamps remain at the original 24fps clock (9.833333s picture;
only its last frame extends 34.512ms past the source endpoint).

Motion interpolation smooths frames 74–79 (3.083333–3.291667s) and 151–154
(6.291667–6.416667s), wholly within measured source pauses. The second bridge
ends on the incoming closed-mouth pose to avoid spreading later mouth opening
backward into the pause. A longer initial bridge is retained separately.
Short interpolation softness remains, especially at the first join. Every
outside-bridge frame matches the straight cut in the lossless picture master.

All native takes invented captions; identical 980x550 x150/y0 crop, scaled to
1280x720, removes them. All 236 selected lower-frame regions and 10 bridge
frames were inspected without text. Full decode, selected-frame equality,
outside-bridge master equality, audio packet/timestamp and original PCM checks
passed. Typecheck and all 855 tests in 126 files passed; logs:
`outputs/ltx-peter-stitch-typecheck-20261030.txt` and
`outputs/ltx-peter-stitch-tests-20261030.txt`. No core code change needed.

Speaking shapes vary; section 2 has limited opening in its middle, and section 3
is more expressive. Sync and transition suitability remain for Dan's playback;
file/audio validity is not a lip-sync pass. Raw and individual text-free clips,
straight assembly, source/evidence, lossless audio/picture masters and recipe
are retained. Dedicated Goal Guardian pass: requested source-faithful lip-sync
experiment and inspect/correct workflow preserved; no invented narrative, new
stage, canon/source approval, production-provider change or chapter edit.

## Completed: smooth Jesus stitch within existing pause (2026-10-30)

Dan requested smoothing without audio timing changes or text. Delivered:
`C:/Users/danbr/HeartWordData/prototypes/ltx-jesus-stitched-20261030/jesus-full-line-smoothed.mp4`.
Eight frames (89–96, anchors 3.708333–4.000000s) use motion-compensated
interpolation between resting-mouth poses, within the measured 3.660862–4.150272s
source pause. It eases the expression/head-position jump, with slight softness
in intermediate frames. All other frames remain identical in the lossless
picture master; the review picture is encoded at CRF16. The original straight
cut remains available. No new generation or repository code change was needed.

All original audio packet hashes, PTS/DTS and durations match exactly: sound
was stream-copied without reencoding, shifting, crossfading or added silence.
Video retains all 189 frame times / 7.875s. Modified frames were inspected
without text; full decode and frame/timing checks passed. Recipe inputs,
verification and a dedicated Goal Guardian pass are retained under the packet's
`smooth-transition/`. Scope matches source-faithful audio and producer review;
no new content, production-provider change or pipeline stage. Playback judgment
remains with Dan.

## Completed: longer Jesus line stitched from short LTX clips (2026-10-30)

Dan reports that three-/four-second clips work well and five seconds fails.
He requested one longer line split into short clips, original audio timing,
text removed, to inspect transitions. The complete approved Jesus v5 Mark 5:39
performance is now stitched and ready:
`C:/Users/danbr/HeartWordData/prototypes/ltx-jesus-stitched-20261030/jesus-full-line-stitched.mp4`.
Full findings, limits and review index are in that packet's `RESULTS.md`.

The first 94 frames (3.916667s) reuse the existing four-second take. New local
Fast generation `b860f9ad` supplies the exact remaining 3.931678s, with tail
silence only to the five-second native minimum. The split is source sample
172725 of 346112 at 44.1kHz, inside the measured 3.660862–4.150272s pause.
Both approved canon/reference, direction and seed 42 are held constant.

A straight picture cut at 3.916667s exposes a visible expression/head-position
reset; no dissolve or still hides it. Both sides use the identical disclosed
caption crop (980x550 at x150/y0, scaled to 1280x720). No text remnants were
observed across all 189 selected lower-frame regions. Every assembled decoded
frame matches its prepared section; all picture PTS match the 24fps clock.
Audio is the one complete original WAV, encoded once to AAC for review, without
section audio concatenation, gap, overlap, inserted silence, offset or speed
change. A retained MOV with PCM audio verifies every original sample exactly.
The 7.875s picture exceeds the 7.848345s source by only its final frame-grid
remainder (26.655ms). Full decode passed. Raw/individual clips and timing/source
evidence remain retained. Producer playback must judge sync and the join.

The isolated experiment harness now accepts fractional three–four-second
excerpts and rounds review frame counts up. A regression checks the actual
frame-aligned and fractional windows. Typecheck and all 855 tests in 126 files
passed; logs: `outputs/ltx-stitch-typecheck-20261030.txt` and
`outputs/ltx-stitch-tests-20261030.txt`.

Goal Guardian dedicated pass saved as `goal-guardian.json` in the packet:
complete source-faithful dialogue and USER_WORKFLOW's inspect/correct flow are
preserved. No invented content, new pipeline stage, production-provider change,
canon/source approval or chapter edit. Experiment delivery complete; playback
acceptance remains with Dan.

## Completed generation: short LTX ladder ready for morning playback (2026-10-30)

Dan judged Peter 3s "Promising through all three seconds," then explicitly
requested unattended Jesus 3s and 4s alongside the running Peter 4s. Jesus 5s
was authorized only if both shorter Jesus results looked promising. All four
new clips are now generated and ready under:
`C:/Users/danbr/HeartWordData/prototypes/ltx-short-ladder-20261029`.
See `RESULTS.md` there for the complete review index, rationale and limits.

- Peter 4s (`1eb88a5a`): `peter-4s/performance/review-no-text.mp4`.
  Existing Mark 5:31 cast window 1.200–5.200s, approved Peter v4 portrait.
  Mouth changes into the fourth second; exact sync pending Dan's playback.
- Jesus 3s (`4a7c8d34`): `jesus-3s/performance/review-no-text.mp4`.
  Mark 5:19 window 4.987642–7.987642s, approved Jesus v5 portrait.
  Promising changing mouth shapes across the window, resting near the 3s
  speech endpoint in the native silent tail. Precise sync remains unconfirmed.
- Jesus 4s (`3f88f6ed`): `jesus-4s/performance/review-no-text.mp4`.
  Mark 5:39 window 0–4s, same approved Jesus version. Mouth changes across the
  speech window and rests near the final pause around 3.66s. A suspicious
  limited-opening interval at 2.2–2.7s was checked at 24fps; changing lip
  shapes remained, so a sustained freeze was not established. Sync unconfirmed.
- Jesus 5s (`e58adf8b`): `jesus-5s/performance/review.mp4`.
  Mark 5:19 window 0–5s. **Likely failed speaking coverage:** mouth settles
  around 3.2s while source speech continues to approximately 4.848s.
  Strong source-audio energy through 3.25–4.75s supports this concern.

Both shorter Jesus results looked promising on a provisional visual screen,
so the conditional five-second test was submitted; `five-second-gate.json`
records the reasoning and its limits. No human approval or exact phoneme
alignment is claimed. Dan has not yet reviewed these four new clips.
The prior longer Jesus/Peter failures remain recorded below.

All inputs preserve approved canon/source/voice bindings and original PCM.
Both submitted stereo channels exactly match the selected mono source samples;
only tail silence fills LTX's native five-second minimum where needed.
Three/four-second native requests are unavailable: these test usable short
speaking windows, not short-generation efficiency. Source boundaries lie in
measured pauses; full verse text is context, not an excerpt transcript.
Jesus 3s ends one sample before the source endpoint to respect ffprobe rounding.
No lead, hold, offset, time stretch, added word or timing correction was applied.

Delivered reviews are exactly 3/4/5s and 72/96/120 frames at 24fps. Native frame
timestamps are unchanged; all full decodes passed. Peter 4s and Jesus 3s/4s
needed the disclosed picture-only caption crop (980x550 at x150/y0, scaled to
1280x720); audio packets are unchanged by cropping. All delivered lower-frame
regions were inspected without text remnants. Jesus 5s had no observed text
and retains full native framing. Raw files, source evidence, PCM proofs,
requests, progress, per-clip assessments and verification remain retained.
The native audio muxes the input; matching audio does not prove lip-sync.

The isolated experiment harness now also accepts five-second excerpts.
Typecheck and all 854 tests in 126 files passed, logged in
`outputs/ltx-overnight-typecheck-20261029.txt` and
`outputs/ltx-overnight-tests-20261029.txt`.

Goal Guardian dedicated pass (`goal-guardian.json` in the packet): serves
PRODUCT_VISION's source-faithful voice/lip-sync stage and USER_WORKFLOW's
inspect/correct/selective-rerun workflow. Generation/delivery is complete;
adequacy still needs producer playback. No new stage, production-provider
change, canon/source approval, chapter edit or invented narrative content.

## Completed: longer Jesus and Peter LTX tests expose speaking-coverage failures (2026-10-29)

Dan authorized two more local lip-sync samples, preserving original timing and
removing any generated text. The isolated package is
`C:/Users/danbr/HeartWordData/prototypes/ltx-mark5-expanded-20261029`:
Jesus's complete Mark 5:19 cast line (~7.988s, approved Papuan v5 headshot) and
Peter's complete Mark 5:31 cast performance (~9.799s, approved Papuan v4 headshot).
Peter is the saved production's representative for the disciples' quotation;
this does not assert that Scripture names him individually in that verse.
Read-only evidence pins each canon version/headshot, source-mapped voice file,
full source recording hash, utterance bounds and saved exact Hatam words.
Each request is 720p/24fps/10s, seed 42, with character-specific appearance and
source-appropriate direction. Both stereo channels match the complete original
mono PCM. No added lead silence, hold, speed change, offset or speech cut is used;
only end silence fills the request. Raw results stay retained. Any text removal
will use a disclosed picture crop after inspecting the returned frames.

Jesus completed local inference (Desktop generation `8be27de5`) in 30m26s
including transfers and review preparation. All 241 lower-frame regions and
the full contact sheet were inspected: no text observed, so no caption crop
or other picture edits were applied. Raw/review video frame timestamps are
identical. Decode passed; review audio correlates 0.99970 with its source-timed
input at zero offset (native audio 0.99906). The recognizable face animates;
native framing crops upper hair. **Dan rejected the Jesus result:** it does
not align with the audio, and animation stops around seven seconds while
speech continues roughly another second. These are producer-reported
approximate times. This longer-line lip-sync test failed despite intact audio,
valid files and no captions. The failure is retained in
`jesus-long/performance/assessment.json`; no timing repair or regeneration is
being used to conceal it.
Read-only installed-code inspection found no seven-second request/conditioning
cutoff: the complete audio is padded/truncated to the full video's latent
duration and conditions both stages. The returned native soundtrack is the
original waveform, so its fidelity cannot establish mouth alignment. The
Desktop distilled wrapper accepts but does not forward negative_prompt to its
positive-only inference call; previous negative-prompt strengthening was not
an effective control in this installed path. Exact paths/findings are in
`NATIVE_A2V_INSPECTION.md` in the package. No Desktop/model patch or retake was
made; the underlying cause of the visual failure remains unproven.
Peter completed local inference (Desktop generation `3a49bc24`) in 30m16s
including transfers/review. All 241 lower-frame regions and the full contact
sheet were inspected with no text observed, so no crop was applied. Raw/review
picture timestamps match; review audio correlates 0.99991 with the input at zero
offset. **Dan rejected Peter as well:** usable lip-sync lasts only about the
first second, then animation stops while the audio continues. The earlier
coarse visual estimate of mouth settling at 7.5–8s missed this much earlier
loss of meaningful synchronization and is not an acceptance measure. Both
longer tests failed producer lip-sync review; the soundtrack/file checks do
not overturn those failures. Peter's report is retained in
`peter/performance/assessment.json` and the package `RESULTS.md`.
No timing fixes or corrective holds
were applied. Both raw and review clips remain under their performance folders,
with assessment JSON and a package result memo. No paid
fallback, provider migration or production record change occurs. Runner changes
extend the existing experiment CLI with source-pinned longer performance packets,
not a pipeline stage. Neither result is accepted for production lip-sync.

Dan explicitly requested saving the session token for future use. It is saved
outside the repository under LOCALAPPDATA/HeartWord/credentials with Windows
user-bound DPAPI encryption; round-trip verification passed. The non-secret
`scripts/experiments/ltx-session.ps1` helper loads it only into process memory,
restores the previous process environment after execution and supports explicit
clipboard refresh when Desktop rotates the token. Plaintext was not saved.

Goal Guardian: tests reliability of source-faithful canon speaking shots and
the existing watch/compare workflow before Dan decides on a provider. Acceptance
is two inspectable original-timing, text-free viewing samples with full raw
provenance and checks, not automatic adoption or production approval.

## Completed: first LTX take restored, text crop only (2026-10-29)

Dan rejected the second take's held lead as introducing a speech delay and
requested the previous result with only the text removed. The first stereo
baseline's `review.mp4` was cropped to remove its subtitle band and rendered as
`C:/Users/danbr/HeartWordData/prototypes/ltx-lipsync-mark5-canon-20261029-stereo/baseline/review-no-text-original-timing.mp4`.
All 145 video frame timestamps match the original first review exactly, and
the encoded audio packet SHA-256 matches byte-for-byte. No lead hold, audio
offset, retiming, regeneration or source speed change was applied. All frame
regions containing the former captions and the full contact sheet were
inspected with no text remnants observed; full decode passed. Evidence:
`baseline/no-text-original-timing-verification.json`. Prior takes remain.
Goal Guardian: fulfills Dan's explicit return to the first performance and
timing with a disclosed text-area crop only, preserving the source audio and
existing review workflow. No code or production record changes.

## Completed: second local LTX take with disclosed caption/onset edits (2026-10-29)

Dan requested another local take without invented captions or visible talking
before Hatam speech. A separate package at
`C:/Users/danbr/HeartWordData/prototypes/ltx-lipsync-mark5-canon-20261029-take2`
retains the same approved Papuan Jesus v5 headshot and full Mark 5:36 cast line.
The `clean` case strengthens no-text direction and negative terms, changes seed
to 314 and supplies complete speech at generation time zero. The installed A2V
path explicitly rejects timed keyframes, so the review renderer restores the
original 500ms silent lead using the exact resting-mouth canon frame, followed
by generated picture. All words and original review audio timing stay intact;
raw generation is retained independently. This is a disclosed assembly fix,
not evidence that raw LTX learned a silent lead. Caption-free output still
requires inspection of the new generated frames; it is not guaranteed by prose.
Dan copied the current session token. An initial SSH setup failure submitted
no generation; the connection then passed health/settings checks. The clean
case completed local inference (Desktop generation `7b3fae91`, submitted
about 19:01 EDT) in 17m20s including transfer and initial review rendering.
Cloud generation and image-to-video prompt enhancement were both disabled.
The stronger prompt still produced invented captions; native caption
suppression failed. Raw output and the uncropped review remain retained.
`clean/review-caption-free.mp4` is the disclosed corrected deliverable: a
980x550 crop at x=150/y=0 removes the subtitle band, resized to 1280x720.
It retains the closed-mouth 500ms canon lead followed by the new generated
performance. All 144 delivered lower-frame regions and full-frame contact
sheets were inspected; no caption remnants were observed. Decode passed,
the first 12 frames are stationary, speech begins at 0.500s, and audio
correlates 0.99979 with the original six-second source-timed review WAV.
Native raw audio correlates 0.99820 with its zero-lead input. Source words and
speed are unchanged. `clean/assessment.json` retains hashes and checks.
This is a corrected viewing sample, not evidence that native LTX now obeys
caption exclusion or silent leads. Dan/native Hatam speaking-quality review
is still pending. No third generation was submitted.
Type checking and the full 852-test suite passed. Both stereo channels of the
zero-lead input match the complete original mono PCM exactly. A separate,
labelled harness using the prior take verified rendering and all 12 resting
lead frames; it is not a new generated result or caption-removal evidence.

Goal Guardian: serves the source-faithful speaking-shot and watch/correct
workflow in PRODUCT_VISION and USER_WORKFLOW. Acceptance is a new inspected
take without generated text and with a silent/resting lead, complete original
speech and retained raw evidence. No production stage, canon, provider choice,
chapter record or backup-policy decision changes.

## Completed first baseline: isolated local LTX lip-sync experiment (2026-10-29)

Dan requested an experiment to assess local LTX lip-sync adequacy. The prepared
package is at `C:/Users/danbr/HeartWordData/prototypes/ltx-lipsync-mark5-canon-20261029-stereo`;
instructions and provisional review criteria are in
`docs/production/LTX_LIPSYNC_EXPERIMENT.md`. `npm run ltx:lipsync` prepares,
runs one explicitly selected case, or rebuilds local review files. Dan corrected
the source choice: use the approved Jesus from Hatam Mark 5 and a canon headshot,
not Luma's film. The revised package uses the Papuan Jesus v5 approved headshot
and the complete existing Mark 5:36 cast line ("Do not fear, only believe").
Read-only checks confirm the headshot hash, Mark 5's v5 utterance bindings and
the cast-map source hash/version. `source-evidence.json` retains those records
and exact saved Hatam words. Six-second baseline/repeat cases have 500ms lead
silence; delayed has 1250ms. All speech PCM is preserved. The previous Luma
package is superseded and rejected by this runner. No Luma/Kling footage is
included in the new package. Comparison shows the static canon beside LTX.

Dan supplied the Desktop token through the Mac clipboard. The first mono
attempt definitively failed in the A2V encoder, which requires stereo. Its
attempt remains retained in the original Mark 5 experiment folder; Desktop
reported error/no running job before only its matching lease was released.
The revised inputs duplicate identical original PCM into left/right channels,
verified sample-for-sample. The separate stereo-folder baseline completed
local A2V inference (Desktop generation `eee9a010`) in 17m12s including transfer
and local review preparation. A2V loads downloaded
weights on demand and does not appear as a resident scene pipeline in health.
The preflight now handles that distinction and Desktop's camelCase setting,
while still rejecting unknown/cloud settings. Output is 1280x704, 24fps,
145 frames / 6.041667s. Full decode passed. Native audio correlates 0.99863
with the supplied Hatam WAV at zero offset. The headshot remains recognizable,
but the take invents subtitle-like text, begins mouth motion in the silent
lead and crops the upper hair/forehead. This fails the no-generated-text
requirement; lip-sync naturalness/phoneme adequacy still awaits Dan/native
Hatam assessment. No repeat/delayed request was submitted. The runner checks local-only
settings, shares the existing inbox lease, retains uncertain submissions, never
automatically retries, and records exact inputs/request/output for Dan's review.
No production database, source performance, canon approval or provider selection
was changed. Kling Avatar remains production lip-sync; the backup-policy goal
below remains pending separately.

Verification of the revised Mark 5 package: full suite passed 851/851 tests
in 126 files and type checking passed. Input
audio checks prove unchanged decoded PCM, six-second duration, silence-only
padding and an exact 750ms shift. A static canon/audio preview is clearly
labelled `input-preview-static-not-ltx.mp4`. The comparison-render smoke check
uses only a static canon fixture in a separate labelled scratch folder and is
not an LTX result. Actual generated output is retained under the stereo
folder's `baseline/raw.mp4`, `review.mp4` and `compare-canon.mp4`;
`assessment.json` records measured audio/runtime and visible shortcomings.
Dedicated Goal Guardian
review found the work limited to the requested feasibility experiment and
existing producer watch/compare workflow. Human/native Hatam assessment
remains pending; technical checks do not establish lip-sync adequacy.

## Verified first disaster backup; daily policy pending Dan (2026-10-26 UTC)

The first completed snapshot, `20261024-first-personal`, survives in Dan's
selected personal OneDrive account, which passed the 750 GiB-free condition.
All 101,156 retained files plus the completion manifest reached cloud-only
storage before recall. Every file hash and all 56 SQLite integrity/foreign-key
checks passed; an isolated full restore completed outside synced storage with
live production content access denied. All 59 main production tables / 16,423
rows compare equal apart from 1,623 exact retained-file path projections.
Original unprojected records remain in the immutable cloud SQLite snapshot.

The recovered application was installed from its retained lockfile and built.
Normal Hatam → Mark → chapter 5 navigation opened the existing storyboard,
18 approved Papuan visual cast entries and 657 discussion entries. The recorded
cut played beyond two minutes; the full video/audio decode passed and both the
delivered film and the normal app's recorded-cut asset match the approved
Mark 5 SHA-256. The recovered chapter audit has 3,225 files and no dependency
or editability findings. No provider call, paid regeneration, producer decision,
source/canon change or release approval occurred.

Evidence and exact roots: `outputs/disaster-backup-deployment-20261024.json`,
`outputs/disaster-backup-cloud-restore-proof-20261024.json`,
`outputs/disaster-backup-normal-workflow-20261026.json`, and the
[recovery guide](../production/DISASTER_RECOVERY.md). Failures and fixes are
retained separately. OneDrive's long-path automatic recall failed; explicitly
requesting downloads recovered the cloud bytes with matching hashes. This
recovery step is now documented. The live database remains outside sync.

Final follow-through: the updated recovery guide, design notes and verification
receipt are independently cloud-read/hash verified in OneDrive /
`HeartWordBackups/recovery-guide-20261024-first-personal-20261026/`.
The completed snapshot's 101,157 files are again online-only after the drill;
C: has 350,629,101,568 bytes free and the isolated working restore is retained.
The setup follow-up stops here pending the daily-policy choice below.

**Daily protection is not deployed.** The first full transfer reached verified
cloud-only storage about 14.6 hours after publication. A full-copy 23:30 schedule
cannot yet reliably meet Dan's one-working-day loss limit during daily work;
the existing runner also accumulates staging and sync copies. It remains
disabled. Dan has been asked to choose fast nightly backups to separate USB
storage with OneDrive as an additional copy, changed-file OneDrive uploads,
or an explicitly larger loss allowance. No new backup format or retention
deletion is implemented without that decision. External SMS delivery is still
unavailable. This remaining deployment decision does not reopen the completed
Mark 5 production or Sougb preparation below.

## Completed: Hatam Mark 5 production

Updated 2026-10-24T14:59:12.898Z. Dan explicitly approved the finished film: **“I approve the finished film.”** The complete production, whole-film checks and verified editable delivery meet the requested goal. No production work or producer review remains. No further generation, voice conversion, paid review, rendering or re-export is required without a new correction request.

The product/workflow result is a source-faithful, watchable full chapter with inspectable editorial reasoning and editable components. The existing autonomous stages were used; no new pipeline stage or unrelated product feature was introduced.

### Approved film and delivery

- Master: C:/Users/danbr/HeartWordData/exports/hatam-mark5-20261024/Markus5_Hatam_720p.mp4
- Render: f6709702-7e82-4a99-b072-7358d9e685a8. SHA256: 286799361ba58fbcd190f7096d33ee2bf9016d2fd7eacdab4bb79f8ca844dc5b.
- Duration 9:32.380; 1280×720, 24fps, 13737frames, stereo48kAAC. The approved film bytes are unchanged.
- Bundle: C:/Users/danbr/HeartWordData/exports/hatam-mark5-20261024. Includes native720p, mobile360p, low-data216p, audio-only and README.
- Editable archive: editable-chapter-r3, 5846 retained files plus schema/records/manifest (5849 actual files, 8597835888bytes). All retained bytes, schema and records were verified again when recording approval. Zero missing-dependency or editability findings. ManifestSHA: 9d646139ef798a3f41b70f1eb9838effb90bd793d627862c30df4fae022efed9.
- Genuine full offline reconstruction:111picture placements/35continuousaudio groups/146sourceintervals. Current finishing reproduces identical encodedpicture packets and decoded48kPCM; prior audio completion reproduces the exact delivered whole-fileSHA. No originalworkingdata/application reads or network/provider attempts occurred. Current archive runtime and picture-input hashes match the retained reconstruction proof.
- Normal cold restoration and producer workflow passed with the full playable chapter, all18Papuanvisualcast entries,657savedcrewreplies and18loadedcrewportraits. Restored working root: C:/Users/danbr/HeartWordData/m5final-20261024. Matching hostNode/FFmpeg/localdependencies were used, not a cleanOSinstaller claim.

### Source, review and preservation

All543504ms of the approved Hatam performance retain original words, speed, order and reviewed boundaries. There are17characterutterances/15speakingvideos,146sourceintervals and111pictureplacements. The fullsource occupies12000–555504ms, followed by2876mscarepause andcredits558380–572380. All17actualmixedcast windows have zero lag at48k. The approved12sopening and complete soundtrack remain.

Approved Papuan identities and wardrobe, the clean-shaven John portrait, literalMark5:40 physicalexitofall5mourners, approvedMark5:5 anguishclose-up/offscreenstonecutting and food/care ending remain. NoMark6transition. **1/19nativegroans/gasps remain held and excluded**; final film approval does not approve that unused audio.

Current internal wholefilm picture/sound review96e507fb-b813-425c-8130-cf96af3d874e is approved. All old findings, original scores, errors, rejected/superseded takes and fees remain retained. Existing20priorrecordset/53currentcanon preservation, sourceauthority andFKchecks passed. Original scope limits for historicalNULLhashes/nativephonetic/physicalphonechecks remain honest. No provider request was repeated for approval or closure.

Latest implementation validation remains848tests/125filesPASS andboth typechecksPASS. Approval changes only saved decision/report/checkpoint metadata; no runtime implementation changed.

Protected cumulative ledger and conservative liabilities: **$190.730661/$200**, remaining$9.269339. Includes historical33.50allowance, unknownvoice/image allocations and12audio bounds. Unreported usage remains bounded, not zero.

### Approval and completion evidence

Paths below are relative to C:/Users/danbr/HeartWordData/assets/preparation/hatam-mark5-production-20261021 unless stated:

- assembly/final-producer-approval-20261024.json: direct human statement, exact render/SHA and existing producer-decision history row50167efc-364c-4f6f-86dc-041f00b6ef9d, sequence1730.
- assembly/final-production-completion-audit-20261024.json: all10requirement checks pass against current productionDB, delivered film, original proofs and rehashed editable archive.
- assembly/final-approved-delivery-20261024.json: current approved delivery receipt. Earlier preapproval delivery receipts remain unchanged as history.
- checkpoints/latest-reconciliation-20261022.json: current producer-approved production-complete checkpoint. Earlier blocked-review audits remain historical.
- Bundle verification/final-producer-approval.json and final-producer-approval-records-delta.json retain the subsequent approval beside the immutable R3 export-time snapshot.
- Bundle verification/full-film-offline-rebuild-current-runtime-r3.json, preservation-at-final-delivery.json, goal-guardian-final.json and producer-workflow/final-archive-normal-reopen.json retain full reconstruction, preservation and workflow evidence. Their preapproval humanApproval=false values describe their original recording time and are superseded only for producer approval by the new explicit decision.

Production report: http://127.0.0.1:4000/media/preparation/hatam-mark5-production-20261021/index.html#full-cut.

**Distribution remains separate.** Ryan/native Hatam field review is required before distribution. No field approval, publication or messages to others have been authorized or invented. This is a future release gate, not unfinished work within the approved production goal.

## Completed: Sougb New Testament source text preparation (2026-10-24)

Dan designated Sougb as the third language target and requested the entire New
Testament PDF prepared in the same chapter DOCX layout as Meyah Mark. The 27
books are now 260 chapter files under
`C:/Users/danbr/HeartWordData/assets/source/sougb/text/<Book>/`, with each
book's printed Sougb title and separate numbered text paragraphs. All 7,450
printed verse markers cover their chapters in order. The PDF's 439 combined
verse ranges remain single paragraphs with their range labels; no internal
wording boundary was guessed. The original PDF and Meyah reference are intact.

The extraction manifest, hashes and verification report are at
`C:/Users/danbr/HeartWordData/assets/preparation/sougb-nt-text-20261024/`.
The converter is `scripts/source-preparation/prepare_sougb_nt.py`. A second PDF
extractor matched the source wording on all 1,040 pages after ignoring marker
placement differences. All 260 DOCX files passed a source-text and package
audit, and their 894 rendered pages yielded the complete expected text with no
blank or wrong-size pages. Representative page images were inspected. The full
repository suite passed: 849 tests in 125 files.

This completes the requested source-file preparation. Sougb source attestation,
audio alignment and application catalog binding remain separate workflow steps;
the disaster backup deployment goal above remains active.

## Completed: isolated Luma Mark 4 Hatam lip-sync first pass (2026-10-28)

A separate 35-second local first pass used Luma's own Jesus footage and the
original film's continuous Hatam soundtrack. Two short boat views were
lip-synced locally against measured Mark 4 source intervals; the remaining
seed/sower views continue from the existing film. Source and film hashes,
audio timing, render checks, shot choices, costs and first-pass visual limits
are recorded at
`C:/Users/danbr/HeartWordData/prototypes/luma-mark4-lipsync-20261028/PROTOTYPE_PLAN.md`.
There were no paid provider calls or changes to the original film, approved
chapter productions, or production database. Dan rejected the local sample
on 2026-10-28 because it looked unnatural and the lips barely matched; it is
retained only as a comparison artifact and superseded by the Kling trial below.
The disaster backup decision
above remains the active repository goal.

## Completed: isolated Luma Mark 4 Kling comparison (2026-10-28)

After Dan rejected the local lip-sync pass, a separate 35-second comparison
was rendered with Kling's video lip-sync on two original Luma boat shots at
their chronological film times. It retains the film's exact Hatam soundtrack,
Luma's Jesus, the intervening original shots, and all source assets. The
mapping, visual choices, technical checks, remaining visual limits, and
20-credit provider cost are recorded in
`C:/Users/danbr/HeartWordData/prototypes/luma-mark4-lipsync-20261028/KLING_TRIAL.md`.
The sample is for Dan's review, not approved production or release. No chapter
production record or film original was changed; disaster backup remains the
active repository goal.

## Completed: isolated Luma Mark 4 Kling Avatar close-up trial (2026-10-28)

Dan asked for a closer, steadier test with HeartWord's approved Jesus voice and
without a silent visible-speaking gap. A separate 31.8-second Mark 4:7–8 sample
uses two Kling Avatar shots based on a frame of Luma's own Jesus, with the
approved Hatam Jesus voice-converted audio at measured source/film speech
boundaries. Existing Luma seed and harvest footage fills the remaining time.
The silent boat interval between the two close shots was removed. The sample,
source mapping, editorial choices, 64-credit cost, input hashes and verification
are recorded in
`C:/Users/danbr/HeartWordData/prototypes/luma-mark4-lipsync-20261028/avatar-20261028/AVATAR_TRIAL.md`.
The original film, approved chapter productions and production database remain
untouched. This is a review sample, pending Dan's and native Hatam assessment;
disaster backup remains the active repository goal.

Dan liked the Avatar comparison and requested a final five-second return to
Jesus with a slight smile. The revised 34.8-second sample ends on a restrained
silent Kling animation from an exact Luma film frame, after the approved Jesus
voice finishes. The original film's quiet ambience continues; there is no new
dialogue or Hatam loop. The added clip cost 15 existing Kling credits, bringing
this isolated Avatar trial to 79 credits. Its source, hashes, render and checks
are recorded in the same `AVATAR_TRIAL.md`. The 31.8-second version remains
retained for comparison. This revision still awaits Dan's review.

Dan then noted that the 34.8-second cut hid the narrator and ended silently.
That version is retained but superseded. A corrected 39.767-second isolated
review sample, `sample-kling-avatar-narrator-smile-speaking.mp4`, keeps the
approved Mark 4:7–8 Jesus voice, plays 6.349 seconds of the original film's
Mark 4:9 narrator audio over original grain footage, and ends with Luma's
Jesus speaking the exact approved 3.669-second Mark 4:9 line in a closer Kling
Avatar shot with a slight closing smile. One API request used 2 trial units
($0 cash; no web credits); its source map, billing, retained inputs, visual
limits and audio verification are in
`C:/Users/danbr/HeartWordData/prototypes/luma-mark4-lipsync-20261028/avatar-20261028/AVATAR_TRIAL_NARRATOR_SMILE.md`.
The source film, Hatam recording and approved chapter records remain intact.
Full repository tests passed 849/849. This is a review sample awaiting Dan's
and native Hatam assessment; disaster backup remains the active goal.

Dan requested at least a half-second break before the narrator at the 0:29
handoff. A further isolated revision, `sample-kling-avatar-narrator-pause-smile-speaking.mp4`,
adds 0.600 seconds of the film's original quiet field footage/audio after the
Mark 4:8 Jesus line (sample 28.052–28.652 s). Two earlier wordless cutaways
were shortened by 0.300 seconds each, so the sample remains 39.767 seconds;
all Hatam words, narrator onset and final Jesus line remain intact. No new
provider call or credits were used. The retained earlier sample, revised render,
source timing, measured pause (-54.4 dB RMS), audio checks and limitations are
recorded in
`C:/Users/danbr/HeartWordData/prototypes/luma-mark4-lipsync-20261028/avatar-20261028/AVATAR_TRIAL_NARRATOR_PAUSE.md`.
The original film and approved productions remain untouched. Full tests passed
849/849; disaster backup remains the active repository goal.

A month-later retrieval copy of the final Luma Mark 4 Kling Avatar pause
prototype was placed in the user's OneDrive Documents at
`C:/Users/danbr/OneDrive/Documents/HeartWord Review Samples/Luma Mark 4 Kling Avatar - 2026-10-28/Luma Mark 4 - Kling Avatar - narrator pause - review sample.mp4`.
The copy's SHA-256 matches the original prototype file; a readme and prototype
record sit beside it. This changes no approved production record or active goal.

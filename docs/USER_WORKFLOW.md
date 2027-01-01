# User Workflow

## Parallel Gospel accounts

For each chapter of Matthew, Mark, Luke or John in every language, check
each event against the other three Gospels before proposing cast, wardrobe,
locations or action. Start with the edition's cross-references and check for
unlisted parallels. Read the passages in context. A similar saying alone
does not establish the same encounter. Record references and decisions in
the producer's review, including differences, unavailable evidence and events
with no identified parallel. Check them again at Scripture and visual review.

Use compatible details to make the scene more complete. For example, Mark
10:17–22 describes wealth, Matthew 19:20–22 supplies youth and Luke 18:18
identifies a ruler. Show a young adult of standing. His exact age and clothing
are artistic choices. Preserve the selected account's participants, speaker
assignments, geography, event order, text, titles and recorded performance.
Keep parallel references off screen. When accounts differ, follow the selected
account and document the difference. Never manufacture dialogue or a new
event to reconcile them.

At picture review, compare the finished action with the account again.
Record which details made it into the shot, which were left out and why.
Check numbers, groups, repeated actions, reactions and consequences. For
Mark 11:15–16, show more than one money table overturning, buyers and
sellers clearing the area, the pigeon sellers’ seating and the blocked
passage. John 2:13–22 describes a whip of cords in a different narrative
setting. Flag that uncertainty before importing the prop into Mark.

## Carry forward the Mark 12 review

At the next edit of an existing chapter, and before locking any new cut, apply these checks to the actual timeline. Record the chapter time, film time, result and any correction in the review log. Recheck affected cuts after a repair.

- Compare the printed chapter, approved recording and parsed verses through the last word of each paragraph. Mark 12:34 and 37 lost audience responses across paragraph or heading breaks. Compare words as well as verse counts. Keep unspoken headings separate. When timing changes, refresh the speaker map, stems, shot ranges, lip sync, English guide and caption cues from the same approved alignment.
- Check each narrative introduction against the first quoted words by ear. In Mark 12:9 the reader retained the five introductory words. Decide each new boundary from its own evidence. Compare the joined mix with the recording for partial words, gaps and repeats. Watch every listener through the opening and closing phrase for echoed articulation, even in the background. Keep reactions alive without mirroring the speaker.
- Check the actual reference image for the story moment, including costume and injury state. Keep later portraits out of earlier shots and cast guides. Recheck at peak movement. Confirm who is present from the passage and the parallel review before counting the group.
- Retain a clean picture and editable headings on the master clock. Follow the [edition and publication checks](design/chapter-publication.md#captioned-editions) when preparing derivatives. Record playback coverage, package relinking and native editor import separately. A prior chapter's approval never transfers.

## Natural movement in every film

Before generating a shot, describe what the character notices, the change
in expression, where they look and how their body responds. Distinguish
an acting choice inferred from the situation from an emotion the text
names. Match the recording. Check the final prompt and starting image
for conflicting cues such as relaxed brows during a frustrated response.
For physical action, specify each hand's grip, wrist position, weight
transfer and release. Follow the contact through the entire action at
review, including the less visible hand and the object's landing.

Use real time by default. Reserve slow motion for rare, intentional moments
and log the reason, film time and speed. A clip at 1× can still depict slow
motion. Check steps and weight transfer, hand contact, falling objects,
camera travel and the timing of individual background reactions in the
actual cut. If movement drags, choose a more natural take or adjust silent
coverage and review it again. Use another angle when narration needs more
time. Keep speech, lip sync and the recording at their approved timings.

For each chapter and language, review the actual cuts around entrances, replies and changes of audience. Report resets in distance, hand position or posture with film times. Listen through pauses for a break in the location sound. Keep the source clock available beside the film clock. Show the producer the cost of retries and external comparisons alongside project charges, counting each once.

## Picture quality across editions

Review at the largest intended delivery size before making smaller editions. Plan shots at the intended framing. Reserve the top for headings and the bottom for reading text. Keep the same standard for faces during headings, dialogue, entrances, turns and group action. The editor should flag enlargements over 10%, show the original reference beside the affected moment, and record why a take was retained or replaced. A producer should be able to inspect those choices without operating the generation tools.

This describes the end-to-end flow from the user's point of view (Dan, or
whoever runs the pipeline for a given language/chapter).

## Scene transitions and reading time

At the storyboard review, show where the audience needs time to understand a new
location, a group arriving, or the effect of a line. Plan moving coverage,
varied listening faces, ambient sound and musical entrances and releases.
Keep the speaker visible through the start of a reply when appropriate.
Plan a 10–15 second musical finale between the last spoken word and the
first credit unless the producer specifies a different ending. Let the last
image finish its movement before credits. Check the exported sound against
the music stem and the planned entrance and release. Preserve the approved
speech clock, including its final pause.
When a group travels, follow the same people through the departure and
arrival shots. Show where companions wait or rejoin before a larger group
appears. Check this again in the finished sequence.

For every language, compare the target edition's section headings with the
recording. After the chapter announcement and at major changes of section,
show verified unspoken headings in their original script over moving footage.
Allow enough time to read them. Keep explicit decisions about spoken or omitted
titles. Leave out parallel references and use a visual transition alone where
the edition has no heading. Record pauses separately from the source performance.
The review should show both chapter and film times so timing corrections survive
a longer edit.

Place headings near the top, clear of faces and the lower reading area.
For Read Along and translated subtitles, show each heading by itself through
both fades. Clear the reading panel and word highlight during added pauses.
Check the last word before each pause and the first word after it, including
the transition from the spoken chapter announcement.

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

### Optional Packet.ai rendering

In Prepare Chapter choose scene motion and lip-sync separately. Packet.ai
can render either or both. Generate media also offers Packet scene motion.
Each pending take starts a paid rental. Check the [operator guide](production/PACKET.md)
before enabling it. Review returned media through the usual candidate controls.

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

## Meet the Cast at publication

For a new film, follow [Chapter publication](design/chapter-publication.md).
HeartWord prepares a private copy from GitHub, runs the generators below and
opens a review page. Only Dan approves the exact website commit for deployment.
Distribution of the film files requires separate approval before public upload.
The manual steps below also support work on the cast guides alone.

Every chapter release includes a small catalog thumbnail, one-page
English and Indonesian cast guides and linked character profiles. After portrait approval and chapter
review, add the edition and its poster to a fresh staging copy of the site
in both languages. From HeartWord on the production Windows machine, run
`npm run cast:guides -- --out C:/Users/danbr/HeartWordData/revisions/cast-review/private --site C:/Users/danbr/HeartWordData/revisions/cast-review/site`.
Python needs Pillow, ReportLab, PyMuPDF and beautifulsoup4. The command
uses both staged catalogs to select projects by language, book and chapter, creates missing thumbnails
from the film posters, and links the matching language PDF from both the
film and the catalog. Indonesian names and roles are translated automatically
using the existing captions, Bible names and common role patterns.

If the command flags uncertain captions, open `translation-review.json`
in the private output folder. Each item shows the original character name,
verse references, possible translation when available, and why it needs review.
Add the item's exact key and confirmed caption to `scripts/cast-id.json`
and repeat the command. A key like `hatam:acts:13|Saul` applies only to
that chapter. Use an unqualified English label only for a translation that
is correct everywhere. The generated review report is replaced on each
translation check. Do not publish an older staging copy after a failed check.
After translations pass, check `profile-review.json` in the same folder.
HeartWord matches known profiles, including chapter-specific groups,
and creates reading prompts for unfamiliar roles from available shot references.
A shot establishes where the film depicts someone. Check the passage before
attributing a name, action or line to that person. Supply the checked English
and Indonesian paragraphs and supporting references in
`scripts/cast-profiles.json` under the suggested key. Use a qualified
key such as `mark:7|Her daughter` when a role depends on the chapter.
Rerun until both review files are empty lists. Test a portrait from each
language's PDF and film page. A PDF opens the online profile on the main
edition, so a new chapter's links go live when the staged site is published.
Review the PDFs and both site languages before publishing only the site folder.
The same `--site` command rebuilds `/characters` and `/id/characters`
from both catalogs and the approved profile records. No separate directory
entry is needed. Select the new chapter in the film filter and check a
portrait, Scripture references and the link to the film before publishing.
Recurring characters share one card per canonical identity. Alternate
editions share their main chapter's entry. A standalone PDF run does not
change the directory.

### Film libraries and sharing

Keep both homepage chapter cards in sync with each film page. Include a
file size in the last description field of each format row and use the same
download URLs on the film page. Staging the full site regenerates the
language libraries, featured films, Read Along links, and sharing controls
using the existing guide command. Check the phone view, open each new
chapter, compare file sizes, and test a QR code before publishing. A new
address will resolve publicly only after deployment. Keep the staging
folder and private records separate.

### Character scene links

The full-site cast command automatically adds Listen & play to the English,
Indonesian and Nepali homepages, character directories and film cast sections.
It uses the existing approved portraits, profiles, recordings and Scripture
references. Check the chapter filter, portrait speakers, next story, matching
activity and print preview before publishing. Shared recordings play once per
playlist. Nepali pages identify English stories where translation is pending.

The same full-site cast command builds Watch this character links for each
film profile and directory story. Check `scene-review.json` in the private
output against the actual encoded film. For new chapters, stage after the
final render. The selector uses the latest project's render timeline and
canonical shot cast. It ranks dialogue, single-character shots, close framing,
smaller groups and longer usable shots, then takes the earliest tie. It
reports the render, shot, verse, framing and selection reason. Shots shorter
than one second and unbound editorial inserts are skipped. Check for
offscreen dialogue or characters missing from a generated group.

Use the English film page runtime in minutes and seconds or set
`data-duration-seconds` on its video. A missing or incompatible timeline
or an uncovered character stops the build with the affected profiles in
the report. For a custom cut or a correction, record the checked film slug,
runtime, scene starts in seconds and profile anchors without the person-
prefix in `scripts/cast-scenes.json`. Include a group explanation for
ensemble scenes. Recheck overrides whenever a film is replaced, even if
the new duration is identical. Only share timing for alternate editions
when the image clock is unchanged. Rebuild and preview before deployment.

### Biography audio

Keep the existing `site/narration` folder in the staging copy. Both languages
must have a recording for each distinct biography before the site build
can finish. If the release stops, check `private/narration-needed.json`.
Use `python scripts/cast_speech.py --private PRIVATE --site SITE` with the
same private and site paths as the guide run. Without a credit allowance
this only estimates the missing recordings. Review the paragraphs first.
Either supply reviewed MP3s at the listed paths or, with Dan's authorization,
add `--credits N` to generate the missing paragraphs using ElevenLabs.
The cap includes prior requests logged in the same private folder. Use
`--sample 1` for a pair of samples. Listen for names, complete sentences and
pace. Rerun the staged guide command, then try Listen and Dengarkan on a
phone. No credit is spent by the guide command or by visitors.
Check changed guides for earlier chapters too, since the command rebuilds
the full catalog from current approvals. Keep `provenance.json` private.
Give the matching catalog entries a `language-book-chapter` ID such as
`hatam-genesis-2`, `hatam-1-john-2` or `hatam-song-of-songs-1`. Use the exact
book slug stored on the project. An edition suffix like `-read-along` gets
its own poster thumbnail and shares the chapter's PDFs. The command reads
existing approved projects. It does not enable workspace creation for new books.
For a single pair of PDFs, replace `--site` and its path with
`--chapter hatam:1-john:2`. The shorthand `--chapter hatam:6` still means
Mark 6. With neither option the original eight chapters are built.
See [website releases](plans/heart-language-media-site.md) for publishing.

## What the user does NOT have to do manually

Scene breakdown, character casting, blocking/action decisions, and lip-sync are
all automated. The user's manual work is reviewing and refining the result, not
producing it from scratch.


### Continuity across shots and sections

Check source frame ranges for reused footage even when the crop changes. Watch both sides of each cut for an action that restarts. Use a different response or continue the movement, and document any deliberate replay.

Before private review, watch through each transition with sound. Check who was present, how they arrived, what changed in the light and how each person responded. Compare recurring listeners across the chapter. Record any unexplained changes and repair them before signoff. Keep the final movement visible long enough for the last words to settle.

## Following an action through a cut

For every chapter and language, watch what causes a change before judging its result. Allow believable time for news to travel and for people to stop, turn or move apart. Count each arrival once across camera angles. During private screening, report missing steps, unintended contact and changes in crowd movement with film timestamps.

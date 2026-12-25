# Heart Language Media website

## December 25, 2026 · Localized film titles published and verified

Candidate 7592c9d6a137ac627e98962274d52dfeeb8c3430 in HeartWordData/revisions/publish-localized-titles-20261225 was approved by Dan and published. All 1,393 public files matched. A second live check verified all 27 changed files and the three localized catalogs. Use localized film headings on the homepage and sharing previews. Omit the language on each language page. Checked the English, Indonesian and Nepali previews, repeat generation and 6,295 unchanged link, media and element attributes. The review uses the existing Mark 9 release records and unchanged downloads.

## December 25, 2026 · Hatam Mark 9 published

Dan approved revision 9, 24c2cbd3ae63, and public distribution. Hatam, Read Along and Indonesian TB are hosted in three sizes with one shared soundtrack. The ten attachment downloads matched the release SHA-256 values. Private records and prepared files are under HeartWordData/revisions/hatam-mark-9-delivery-24c2cbd3ae63. Do not repeat generation or overwrite downloads. Dan authorized 3,019 included ElevenLabs credits for the cast. All 16 clips were generated and heard through their ends.

Published commit 2a95a3511fb70fd861f242f0898acb0cac42c971 in HeartWordData/revisions/publish-hatam-mark-9-bbyipk7s. All 1,393 public files verified. Keep earlier cuts and production material private.

## December 22, 2026 · Hatam Mark 8 published and verified

Dan submitted the candidate approval in the corrected local review form. Commit 9a60bfe09ef80ce4ed4b025ebd0fb718234e2b15 reached main and Cloudflare deployed it. The repeat verification matched all 1,192 static files after six transient mismatches during rollout. All ten hosted downloads passed SHA-256 and attachment checks. Browser playback started on all three editions. Verified 126 sharing URLs and QR images. Public pages are https://heartlanguagemedia.com/hatam-mark-8, /hatam-mark-8-read-along and /hatam-mark-8-tb. Do not resubmit or republish.

Chrome sent a null Origin under the local preview's no-referrer policy. The same-origin policy preserves the required local origin while keeping external referrals private. The server still rejects missing, null and foreign origins. Typecheck, 911 Vitest tests and 59 Python tests passed.

Dan approved final cut 5cbd9f080aa2 and authorized public distribution of the film, Hatam Read Along, Indonesian TB subtitled film and shared soundtrack. This supersedes earlier private-only instructions for these exports. Keep source material, reviews, production data and earlier cuts private. Master SHA-256 7762c896fb8b43e35562c873d782264193b88242b362415e73f948665b8a5712. Approval evidence is in the workprint's film-approval.json.

Delivery directory under HeartWordData/revisions is hatam-mark-8-delivery-5cbd9f080aa2. Check private/verified.json for full decodes and AAC comparisons, private/hosted.txt for publicly verified files and private/prepare.log for the staged website folder. Check remote status before resuming and never overwrite. English and Indonesian cast narration was separately authorized. All six clips reviewed, ElevenLabs usage went from 36,110 to 37,619 (+1,509 included credits). Reuse guide/*.mp3. No new video spending. Do not repeat generation. Publication complete. See Delivery.md and private/preview.log.


## Chapter releases · December 17, 2026

Use the [review and publication workflow](../design/chapter-publication.md)
for new chapter films. It replaces manual copying for these releases. Review
the whole local candidate, including changes to older pages. Approval pushes
only that commit against its original main revision and starts live verification.
Do not put drafts, private reports or pending Nepali recordings in the site.

## Private website repository · December 17, 2026

Start with an up-to-date copy of `site/` on the main branch of
[HeartLanguageMedia](https://github.com/DanJBrennan/HeartLanguageMedia).
The local checkout is `C:/Users/danbr/OneDrive/Documents/HeartLanguageMedia`.
HeartWord generates release assets in a separate staging folder. Copy
only reviewed public output back to the website checkout. Keep private
drafts, credentials, review files and unapproved recordings outside it.
The 1,042 files in commit `9f9bd44` match the live import from `3f2ebb0a`.

Pushes to `main` deploy automatically to the existing `heart-language-media`
Worker. Branch previews are disabled. Review changes on a branch before
merging. The GitHub app is restricted to this repository. The managed
Cloudflare build token has account-wide permissions, so limit write access.
The build runs `npx --yes wrangler@4.176.0 deploy` from the repository root.
After the Workers Builds check succeeds, run `python verify.py` from a
clean checkout of the deployed commit to compare every tracked site file.
The README-only test commit `205557b` triggered version `08b2d03b` in 43 seconds.

## Funding section removed · December 17, 2026 · Published

Archived at `HeartWordData/revisions/hlm-no-funding-20261217/site`.
Cloudflare `3f2ebb0a` replaced `ed808bbe`. Only the three homepages and
three partnership pages changed. The [release patch](hlm-no-funding-20261217.patch)
applies with `git apply` from the root of a copy of the previous site's
public files. It reproduces all six published files byte for byte.
The funding sections, links and legacy
homepage fragment mappings are gone. All six public hashes matched and
mobile checks verified the contact and prayer links in all three languages.
The previous release retains the original content for possible restoration.
The private Nepali draft predates this change. When resuming it, use this
new baseline to avoid restoring the funding section.

## Nepali biographies · December 17, 2026 · Private review only

In `HeartWordData/revisions/hlm-nepali-stories-20261217`, Review.html embeds
all 33 additions. Nepali-biographies.zip also holds individual MP3s. Keep
both private. The source was the published English text from ed808bbe.
The 33 stock Alice readings used Eleven v3, language ne, speed 0.95 and
7,577 included credits. No new charge is needed to rebuild the review.
The journal is charges.json. Do not regenerate unchanged readings.

Run qc.py, stage.py and review.py in that directory with Python. Use
serve.cjs on localhost port 8180 and run test.cjs and playlist.cjs with Node.
The separate draft site matches all 42 recordings to the English story key
and portrait IDs. Each interface has 369 profile placements including
directory chapters. The unfiltered directory uses the first chapter per
portrait, so chapter filters expose additional stories.

Review notes are in notes.txt and the listening guide. Start with 06, 09,
16 and 19. Review the alternate labels in 13 and 17, the film interpretation
in 20, and child suitability in 29–33. Confirm names and accent with a
fluent Nepali reviewer. Before publishing, incorporate the approved pairs
from private/cast-ne-additions.json into scripts/cast_nepali.py alongside
the existing Mark 7 rules and carry over the draft discover.js change to
preserve first occurrence order in shared recordings. The normal repo build
still targets the nine approved recordings. Only site contents are for deployment.

## Listen & Play · December 17, 2026 · Published

Archived at `HeartWordData/revisions/hlm-children-20261217/site`.
Production version `ed808bbe` replaced `d2db2592` at 15:34 UTC.
All 1,042 hashes matched after rollout retries. All 52 changed files matched
on three further passes. Run `python live.py` for hashes and use Node with
`live-home.cjs`, `audit-pages.cjs`, `audit-play.cjs`, `live-end.cjs` and
`live-jump.cjs` for the verified live flows. Mobile Chrome checks covered
36 pages, three homepages, print layouts, games, playlist completion and
scene playback across 11 editions. Printing was simulated in the browser.
Check the homepage link, directory filters and each film's cast section in all
three interfaces. Portrait speakers play one story. The playlist advances through
distinct recording URLs in the selected language and stops at the end. The
matching activity uses distinct portraits and names, offers a picture hint,
and links to the existing scene. Printing uses the current portrait selection.
No child accounts, scores, or activity history are stored.

Related portraits share a chapter and, where indicated, the same film cue.
This makes no claim about who met in Scripture. Nepali narration currently
covers nine Mark 7 stories. Other stories indicate the English fallback.
Keep private review records outside the site archive.

## Watch this character · December 17, 2026 · Published

The 1,040 public files in `HeartWordData/revisions/hlm-scenes-20261216/site`
are packaged in that release's cast.zip.
Cloudflare production version `d2db2592` replaced `561cca0e` (rollback).
All 1,040 public hashes matched with `python live.py`. Run `node live-all.cjs`
to verify the 104 live scene starts, `node live-jump.cjs` for profile and
directory playback and `node live-blocked.cjs` for autoplay and chapter switching.
Keep review.html, proof/, private/ and the tests outside the upload.
Use `node serve.cjs` locally at 127.0.0.1:8178. Run `node all.cjs`
to exercise each distinct start and save frames, `node jump.cjs` for
playback and return navigation, `node blocked.cjs` for autoplay fallback
and directory switching, and `python audit.py` for the link checks,
private frame review page, hashes and archive.

Film and directory links use the same #watch-person-… fragment for each
role within an edition. The film player looks up its local cue, checks the
media duration and seeks. The browser may require a second tap to play.
The directory uses the primary film. Chapter profiles retain alternate
editions. PDF links still open the profile, which includes the new control.
The [cast workflow](../USER_WORKFLOW.md#character-scene-links) generates
the private selection report and supports reviewed timing corrections.

## Historical release · Nepali interface and Mark 7 biographies · December 16, 2026

Cloudflare version `561cca0e` used the 1,038 public files under
`HeartWordData/revisions/hlm-nepali-ui-20261216/site`.
Its predecessor was `3204dbb0`. Only site contents are in
`cast.zip`. In the release directory, `python live.py` checked every public
hash and `node live.cjs` tested all 22 Nepali pages and language switching.
`node films.cjs` verified playback starts and share destinations for all
13 portraits in both editions. `node stream.cjs` sampled both films and
soundtracks. `node test.cjs live` and `python head.py` checked English and
Indonesian playback and the 42 downloads. Run `node serve.cjs` there and open
`http://127.0.0.1:8177/ne/`. Use `node check.cjs`, `node test.cjs`,
`python verify_ne.py` and `node offline.cjs` for verification. The latter
checks the self-contained reviewer file outside the public folder.
QR and WhatsApp links target production URLs.

The first draft was produced from a copy of the library site using
`scripts.cast_nepali.stage(site, pilot_audio_directory)` with both arguments
as Paths. The audio source is `nepali-mark7-biographies-20261216/audio`.
Subsequent full cast runs on a staging site containing ne/index.html rebuild
the Nepali pages and verify the copied audio. The English paragraph hash and
portrait IDs identify the matching story. If wording or audio changes, review
the new pair together before updating scripts/cast-ne-mark7.json. Refresh the
offline review file from the corrected source pilot as well. For future
chapters review the interface, film descriptions and names in
scripts/cast-ne.json. New English content can remain untranslated.

For fluent review, check the narrator's accent and pronunciation of Jesus,
Andrew, Christ and Phoenicia, children's vocabulary, the names used for
each portrait and the Hatam and Meyah transliterations. English biographies
outside the pilot and English cast PDF links are marked in the Nepali UI.
Longer ministry and regional material retains English detail with Nepali
introductions. Nepali is an explicit choice. Indonesia's country default
and the English default elsewhere remain unchanged.

## Historical release · Language libraries · December 16, 2026

Cloudflare version `3204dbb0` used the 784 public assets from
`HeartWordData/revisions/hlm-libraries-20261216/site`. Its predecessor
was the speaker release `1a6abea3`.
Only the site contents are packaged in `cast.zip`. All 784 live file
hashes matched. Use `python live.py` to repeat the comparison, `node live.cjs`
for navigation, layout and sharing, `node stream.cjs` to sample the three
libraries, and `node test.cjs live` for biography playback.
Serve extensionless URLs locally with `node serve.cjs` at 127.0.0.1:8176.
Run `node checks.js` against that preview and `node test.cjs` for audio.
`python verify.py` checks page links, profile controls, QR destinations,
unchanged assets and media links against the speaker release and packages
the public files. `python head.py` checks live download headers.

The public catalog remains the source of language, edition, thumbnail and
size data. Staging builds both sets of libraries and the sitemap, and adds
sharing to film pages, chapter profiles and the character directory.
No messages are sent by staging. Use the localized production URL when
checking QR codes after publication. Keep the existing /qr/ image directory
with both languages. The latest main edition in catalog order for each
language supplies its featured film. Edit ministry and partner material on
the new about.html and partner.html pages in both languages after migration.
The homepages route older section bookmarks to those pages with JavaScript.

## Historical release · Biography audio · December 16, 2026

Version `1a6abea3` used the 336 public files in
`HeartWordData/revisions/hlm-speakers-20261216/site`. Its predecessor was `3679f2c5`.
Only `site/` goes into `cast.zip`. Its sibling `private/` contains original
MP3s, the request ledger and local reading lists for possible future languages.
Keep these private. The speaker is independent of film dialogue, subtitle
timing, character voices and the original chapter recording. ElevenLabs
Multilingual v2 stock voice Alice reads the English and Indonesian paragraphs
at 0.95 speed. Language and paragraph hashes identify the web MP3s.
The first 84 files used 19,629 included credits. Follow the
[audio workflow](../USER_WORKFLOW.md#biography-audio) for future releases.

`package.py` checks all 738 profile controls, `qa.py` decodes all recordings
and reports level, duration and approximate speaking rate. `test.cjs` tests
playback in Chrome and `verifyweb.py` checks the release hashes and original
media download links. Use the latter two with `live` after deployment.

## Historical release · Meet the Characters · December 16, 2026

Cloudflare version `3679f2c5` uses the 250 public files in
`HeartWordData/revisions/hlm-directory-20261216/site`. Rollback is
`467d8666`. The sibling `package.py` compares 330 localized stories with
the film profiles and checks the expected release contents. Use `test.cjs`,
`extra.cjs` and `verifyweb.py` for this release, with the `live` argument
for production checks. Upload only the public site contents.

The [publication workflow](../USER_WORKFLOW.md#meet-the-cast-at-publication)
builds both directory pages from the same manifest as the one-page guides.
`scripts/cast_directory.py` groups by canonical character ID across projects
and uses the main film per project. The UI includes both English and
Indonesian search labels. Chapter buttons switch the profile, portrait,
Scripture references and film URL together. Without JavaScript, links still
reach the film profiles. Keep the generated pages, CSS, JavaScript, sitemap
and links from the catalog and film pages together in each deployment.

## Historical release · Clickable cast profiles · December 16, 2026

Production `467d8666` uses the 246 files in
`HeartWordData/revisions/hlm-profiles-20261216/site`. Rollback is
`2bf2f9e2`. The sibling `package.py`, `test.cjs`, `deep.cjs` and
`verifyweb.py` check this release. Only the contents of `site/` are public.
The original local Nepali guide was updated and its prior version saved as
`private/previous-nepali.pdf`. Check against this snapshot before future uploads.

Film pages use native fragment links and CSS to display one biography at a time.
PDF links set the guide language explicitly. Portrait thumbnails are derived
from the linked PDF squares. Other-film links require the same character ID
and matching profile. Unnamed groups use chapter-specific entries. The
translation and profile reports, original labels and scene references stay
in the private output. Scripted reference checks validate formatting only.
Review text against Scripture, including supporting passages outside Mark.

Dan approved retaining the Matthew (Levi) and Thaddaeus (Jude) film captions
without asserting either identification in the biographies. Mark 4's scribes
are described as a film choice. The four carriers and other unnamed groups
share group stories rather than fictional personal histories.

## Indonesian cast translation · December 16, 2026

The release command resolves the full list of captions before rendering.
Chapter-specific decisions in `scripts/cast-id.json` take precedence over
global decisions, followed by the offline glossary in `scripts/cast_translate.py`.
It uses Terjemahan Baru names and translates common roles, numbers, titles
and family relationships without adding identities. For examples see
[Matthew 1](https://www.bible.com/id/bible/306/MAT.1.TB),
[Hebrews 11](https://www.bible.com/id/bible/306/HEB.11.TB) and
[Acts 13](https://www.bible.com/id/bible/306/ACT.13.TB), where verses 9
and 21 distinguish Saulus and Saul. Role wording is editorial.

Unknown labels, ambiguous terms and duplicate Indonesian captions within
a cast require [review](../USER_WORKFLOW.md#meet-the-cast-at-publication).
The private provenance file records each translation and its basis.
No network translation service or changes to canon records are involved.

## Bilingual guides · December 16, 2026

Production version `2bf2f9e2` uses the 187 files in
`HeartWordData/revisions/hlm-bilingual-casts-20261216/site`.
Rollback is `a5737179`. The eight new `-Cast-id.pdf` guides use
the same approved portraits as the English guides. Only the Indonesian
catalog and 11 Indonesian chapter pages changed among existing files.

For every future chapter, copy this public baseline to a fresh site folder.
Follow [Meet the Cast at publication](../USER_WORKFLOW.md#meet-the-cast-at-publication).
Use the existing chapter template, matching edition IDs in both catalogs,
local video posters and the film links block. The release command uses
`scripts/cast_site.py` to discover editions, generate missing thumbnails,
and add both guide links. `scripts/cast_books.py` recognizes all 66 books
using lowercase English slugs and supplies Indonesian titles. Numbered books
use a hyphen after the number (`1-john`). For `psalm` / `psalms` and
`song-of-solomon` / `song-of-songs`, use the exact spelling in the database.
Only Meyah Mark 4 uses a different project's cast. Other missing projects
stop the build instead of borrowing characters from a different book.
Review new translations, face framing and proof pages before upload. Verify
the intended language on both the catalog and film pages. Keep the two
Nepali verse tests separate. The release's sibling `proof.py`, `package.py`,
`test.cjs` and `verifyweb.py` contain checks specific to this snapshot.

## Historical release · Chapter guides and catalog thumbnails · December 16, 2026

Use Cloudflare version `a5737179` and the 179 public files in
`HeartWordData/revisions/hlm-chapter-casts-20261216/site` as the baseline.
The adjacent `build.py` reproduces this release from the previous 140 files
and `private/` output from HeartWord's `npm run cast:guides` command.
It derives thumbnails from existing posters, retains the Markus 5 thumbnail,
and links the same English guide across alternate editions. Both site
languages label the guides. The two Nepali verse tests share one catalog
entry and have no chapter guide. Only upload the contents of `site/`.

Guides reflect shot membership and dialogue at generation time. Meyah
Mark 4 shares the Hatam project's Papuan cast. Hatam Mark 2 stops at verse
12. When an approved headshot is unavailable, `scripts/cast-frames.json`
records the reviewed face center (fractions of width and height) and square
side (fraction of width) keyed by the approved sheet's SHA-256. Review any
new sheet before adding a frame. The private manifest records the actual
hash even for legacy assets without database hashes. Run `python proof.py`,
`node test.cjs` and `python verifyweb.py` in this release folder, then use
the `live` argument on the last two checks after publishing. Rollback is
version `5af167c5`. The previous Nepali guide is in `private/original.pdf`.

## Historical release · Nepali Mark 7 cast guide published December 16, 2026

Cloudflare version `5af167c5` replaced `19595562`. Use the 140 public
files in `HeartWordData/revisions/hlm-cast-20261216/site` as the baseline.
Its sibling `build.py` layers this release on the previous bilingual site.
Keep the cast section when rebuilding that site. Upload only `cast.zip`.

The Nepali Mark 7 and Read Along film pages have a `#cast` section below
the downloads in both interface languages. The catalog entries also link
to the [original English PDF](https://heartlanguagemedia.com/Mark-7-Nepali-Cast.pdf).
It describes the film as upcoming, so the pages present the portraits as
a production guide. The supplied PDF is unchanged. Verified the production
links, new tabs, portraits, PDF headers and bytes, and layout from 320 to
1280 pixels with `node test.cjs live`. All 140 live file hashes and 44
download attachment checks passed with `python verifyweb.py live`.

## English and Indonesian published December 16, 2026

Dan approved publication after testing. Cloudflare Workers Static Assets
version `19595562` replaced `2ba2437a`. The 135-file release baseline is
`HeartWordData/revisions/hlm-bilingual-20261216/site`. Share
[Unduh film Hatam](https://heartlanguagemedia.com/id/#downloads) for direct
access to the Indonesian catalog. The Hatam section comes first. The language
switch changes the interface and keeps the current page, query and anchor.
Film languages, credits, streaming files and download URLs are unchanged.

On the English routes a saved choice takes priority. Otherwise the browser
reads the country code from same-origin `/cdn-cgi/trace`. ID opens Indonesian,
with English elsewhere or if the lookup fails. No location permission is
needed. A VPN can change the detected country. The explicit `/id/` routes
remain Indonesian even without JavaScript. The switch stores the choice in
local storage when available.

Keep the sibling release scripts with the baseline. `build.py` uses the
December 15 source, indexed translations, `dynamic.py` and the language
assets. Update both languages for later releases. Upload only the public
contents packaged in `bilingual.zip`. Run `node test.cjs` locally and
`node test.cjs live`, `python verifyweb.py live` and `node download.cjs`
against production after publication. The local browser tests simulated ID,
US and unavailable country data. All 16 Indonesian pages passed at 320,
390 and 1280 pixels. All 135 live hashes matched and 44 download URLs
returned attachment headers, including 31 Hatam files. A mobile browser
test downloaded the complete Hatam Mark 3 360p MP4 through the Indonesian
catalog. It matched the December 14 SHA-256 and decoded without errors.

## Nepali Mark 7 Read-Along published December 15, 2026

Dan approved publication. Deployment `2ba2437a` replaced `9f920779`.
Use `HeartWordData/revisions/hlm-nepali-read-along-20261215/site` as
the previous 113-file baseline. Both Nepali editions are marked New.
The [Read-Along page](https://heartlanguagemedia.com/nepali-mark-7-read-along)
credits Davar Audio Bibles and shares the film soundtrack. The three
new MP4s passed full public SHA-256 and attachment checks. Tested 360p
on the watch page and switched from 540p to 720p in the mobile library.
All changed public files matched after propagation. The catalog has
44 media links, 13 video records and 17 sitemap locations.
Run `python check.py live` from the release directory.

## Nepali Mark 7 published December 15, 2026

Dan approved the film and requested publication. Use
`HeartWordData/revisions/hlm-nepali-mark7-20261215/site` as the
111-file baseline. Deployment `9f920779` replaced `0bd0319b`.
The homepage features [Mark 7 in Nepali](https://heartlanguagemedia.com/nepali-mark-7)
with a New label. The [library](https://heartlanguagemedia.com/#nepali-mark-7)
offers 360p, 540p, 720p and M4A. All four R2 paths have attachment
headers. Verified full downloads against release.json, checked the
changed live files and tested playback at 390 px including a quality
switch. All 37 previous download links remain in the 41-link catalog.
The site includes 12 video records and 16 sitemap entries.

The 221.2 MB 720p file is a web encode to fit the 300 MB uploader
limit. The 405.5 MB production master is unchanged. Every version
retains its AAC stream. The Read-Along was published separately above.
Run `python check.py live` in the release directory to check this deployment.

## How Do We Do That? December 15, 2026

Use `HeartWordData/revisions/hlm-process-20261215/site` as the current
109-file baseline. Dan approved publication of the [Nepali Mark 7:28
example](https://heartlanguagemedia.com/#how-do-we-do-that) only.
Cloudflare deployment `0bd0319b` supersedes `fd112e33`. The wave player
loads a local copy of the WAV on approach to support seeking even when
the host replies to a byte-range request with the whole file. Confirmed
live seeking to 5.1 seconds through the end, film playback and reciprocal
pause, phone layout at 390 px, all changed hashes and the 37 existing
download links. Use `python check.py live` in the release directory.

The original 48 kHz Davar reading starts at sample 10127674. The wave
uses all 392000 samples of that excerpt. The film uses the first 196
frames of Mother-reply-v3.mp4 with its original voice timing. Both run
8.167 seconds because the last syllable is still ahead at 7.5 seconds.
Preserve the attribution and the distinction between the original
Davar reading and the adapted character voice. The rest of Mark 7
in Nepali remains private.

## Search and sharing on December 14, 2026

Use `HeartWordData/revisions/hlm-discovery-20261214/site` as the latest
baseline. The 103-file Cloudflare release adds organization, website,
language and literacy metadata, canonical links and sharing previews.
Each of the 11 public videos has a linked page, still, player, download
options and VideoObject using the existing media. Keep these pages and
the video sitemap in sync when adding films. Only the Mark 7:24–30
talking book sample is public. The regional study remains the only PDF.

Checked 37 media links, 14 HTML pages and 15 sitemap locations. Verified
changed files against the release on the live domain and confirmed that
robots.txt advertises the sitemap. Tested the Read Along page at phone
width and played the public stream from the library link. The release
folder contains the ZIP, manifest and verification script (`python check.py live`).

## Portrait comparison on December 14, 2026

The `HeartWordData/revisions/hlm-portraits-20261214/site`
78-file release adds eight WebP portraits and updates only
regions.html and regions.css. The sibling sources.json records the active
HeartWord Papuan headshots and BVET Global Horn of Africa portraits.
Verified all ten public files against the manifest and checked paired
framing at 1100 and 375 pixels. The comparison link is /regions#compare.

## Regional casts on December 14, 2026

Published [Where to test first](https://heartlanguagemedia.com/regions#explore)
and [the study](https://heartlanguagemedia.com/Regional-canon-study.pdf).
Use `HeartWordData/revisions/hlm-regions-20261214/site` as the new baseline.
The sibling build.py, page.html and manifest.json document the release.
The 70-file hlm-regions.zip has SHA-256
`3E9EDACA49D1DFCE0D92730F1178D792A95DB0A00BD60B64AA8745F57F2E166B`.
All eight new or changed files matched production byte for byte.
The other 62 stayed unchanged. The complete talking book and print edition
remain private.

Checked script syntax, desktop and phone layout, Hatam by code and direct
link, Hausa across borders, zoom and fit adjustments. At 80% assumed fit,
eight areas give 3,012 languages and ten give 3,279 out of the 6,190
estimated candidates. All 6,713 inventory entries are searchable.

## Hatam Mark 3 and 4 on December 14, 2026

Replaced both placeholders using the approved r15 Mark 3 archive and
the v73 Mark 4 preservation package, identical to the working master.
Both 720p files are unchanged. The smaller videos and standalone audio
retain the encoded AAC streams. Extended the Cloudflare attachment rule
to eight new exact paths. The library has 37 distinct downloads.
[Release hashes and sizes](file:///C:/Users/danbr/HeartWordData/revisions/hlm-mark-3-4-20261214/release.json)
match the public downloads. Tested all eight streams at 390 px.

## Browser playback on December 14, 2026

The [library](https://heartlanguagemedia.com/#downloads) builds one
player from the existing format links. Choose Watch or Listen to start
loading media. Changing resolution keeps the current chapter position.
Staging in Chrome played the start of all 29 distinct files, including
both Nepali voice tests. Verified seeking on Mark 6 HD, reciprocal pause
with the talking book, live Mark 5 audio and video at 390 px, all prior
download URLs and the five changed public file hashes. No R2 object or
attachment rule changes. [Deployment manifest](file:///C:/Users/danbr/HeartWordData/revisions/hlm-streaming-20261214/manifest.json).

## Literacy menu and talking book sample on December 14, 2026

Both main navigation menus link to [Literacy](https://heartlanguagemedia.com/#literacy).
The reader covers only Mark 7:24–30. The existing Read Along and Indonesian
examples retain their anchors. Verified the 18 changed or added files
against the [release manifest](file:///C:/Users/danbr/HeartWordData/revisions/hatam-mark7-literacy-web-20261214/manifest.json).
Tested navigation and slower playback at 390 px on staging and playback,
pause and highlighting in production. The full book and PDF are private
pending Ryan's feedback.

## Mark 7 with Indonesian subtitles on December 14, 2026

[One story, two languages](https://heartlanguagemedia.com/#indonesian-subtitles)
shows how a family can watch together using Hatam audio and TB text.
The Mark 7:28 preview played through 10.5 seconds. At 390 px the link
expanded the 360p, 540p, 720p and shared M4A choices. Added the three
MP4 paths to the Mark 7 attachment rule. After refreshing the cached HD
URL, all four public downloads matched the [release record](file:///C:/Users/danbr/HeartWordData/revisions/hatam-mark-7-tb-web-20261214/release.json).
The deployment archive and site files are beside it.

## Mark 7 Read Along on December 14, 2026

The [literacy example](https://heartlanguagemedia.com/#read-along)
includes nine seconds of Hatam Mark 7:28. The film craft page explains
how highlighting works offline. The separate Read Along entry adds
three exact video paths to the existing attachment rule and shares
the original M4A. The library has 26 distinct downloads. The
[release record](file:///C:/Users/danbr/HeartWordData/revisions/hatam-mark-7-read-along-web-20261214/release.json)
includes the verified public hashes. The updated site and deployment
archive are beside it.

## Hatam Mark 7 release on December 14, 2026

Dan approved V3 for the website and standalone soundtrack. The live
catalog now lists 23 downloads. Mark 7 adds 360p, 540p, 720p and M4A.
The Cloudflare response header rule `Hatam Mark 7 offline downloads`
sets attachment disposition only for the four exact R2 paths. The
site ZIP, media and verification manifest are under
`HeartWordData/revisions/hatam-mark-7-web-20261214`. All four public
files matched their local hashes. The live chapter expanded at 390 px.

Status: first public release live on December 11, 2026.
[Heart Language Media](https://heartlanguagemedia.com/)

## Launch goals

Give viewers and ministry partners a place to understand the ministry and find
Scripture films they can play offline. Put the Hatam Gospel of Mark first.
Keep video and chapter audio easy to find and show each file size before the
download. Give Meyah, Sougb and the Nepali test clip their own sections.

Dan confirmed Heart Language Media as the public ministry, with the subline
“Scripture in the language of home.” HeartWord Studio is the production tool.
The [brand kit](../assets/branding/heart-language-media/guide.html) includes the
conversation mark and an example of future end credits with the website address. The homepage uses a still from the Hatam Mark 5
delivery cut, system fonts and a compact layout without autoplay. The Hatam
page uses two photos from Dan's approved Hatam collection. Ryan will review
his profile after posting. Collect testimonial permissions as quotes become
available.

| Section | Launch content |
| --- | --- |
| Home and mission | Ministry overview, vision, and strategy. Explain that films start from existing Scripture and recordings, go through local review, and are packaged for offline sharing. |
| Hatam | Feature the Mark series, the Arfak Mountains near Manokwari, and a dated speaker estimate. Ger Reesink published an estimate of about 16,000 in 1999. Ask the local team for a more recent sourced estimate if they have one. [A Grammar of Hatam](https://openresearch-repository.anu.edu.au/server/api/core/bitstreams/06b2ff77-b5ca-438a-8d65-1a3a65556f4e/content#page=18) |
| Ryan Kennedy | Draft a short profile about his family's roots with TEAM and his work getting Scripture resources to churches around Manokwari. Ryan will review the short profile after posting. Add his photo when available. [All by Grace Ministries](https://www.abgministries.com/indonesia/), [Papua Kini's 2023 report](https://papuakini.co/2023/09/17/hut-pekabaran-injil-ke-65-daerah-minyambou-diwarnai-peletakan-batu-pertama-tugu-3-misionaris/) |
| Meyah | One film, <i>Markus 4</i>. The 720p master and 480p and 240p review exports are staged locally. The November 24 field testimonial and photos are in the Meyah section and linked from Testimonials. The message identifies the screening as Mark 3. |
| Sougb | Project description and production status. No films yet. |
| Nepali | Two Mark 5:34 voice tests for feedback from a Nepali speaker. Both are staged locally and labeled by take. |
| Testimonials | Six Hatam testimonials from Dan’s `Hatam Responses on Mark Pilot Film.pptx` (slides 3 and 7–9), plus a link to the November 24 Meyah field update. Use the English wording and attributions supplied in the deck. |
| Contact | Make the public info address clickable once tested. Keep the forward destination in the mail provider's settings. |

## Hosting and cost

Dan registered the domain through Dynadot for $11.62. The registration expires
December 11, 2027. Cloudflare manages DNS. The root domain uses HTTPS, and
the `www` address redirects there while preserving paths and queries.
[Verisign registry lookup](https://rdap.verisign.com/com/v1/domain/heartlanguagemedia.com)

- Cloudflare Workers Static Assets hosts the seven website files in the
  `heart-language-media` project. Static asset storage and requests are free.
  Cloudflare R2 Standard hosts public media at
  `downloads.heartlanguagemedia.com` under the `heart-language-media-downloads`
  bucket. [Static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- R2 Standard includes 10 GB-month of storage, one million Class A operations
  and ten million Class B operations per month. Direct R2 transfer out is
  free. At the announced 2027 storage rate of $0.0185 per GB-month above the
  included allowance, 50 GB held for a full month costs about $0.74 for
  storage, and 100 GB about $1.67. Requests over the included quotas cost
  extra. [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- Use a $10/year Purelymail mailbox for info@heartlanguagemedia.com. Keep the
  original message in that mailbox and forward a copy to Dan's Verizon inbox.
  Add the ministry mailbox as a second account in Dan's existing Outlook
  profile. Reply to the forwarded copy from the Verizon inbox and switch the
  From field to the ministry account, or reply from the original in the
  ministry inbox. Verify the From address and original sender on a real test
  message after setup. Set MX, SPF, DKIM and DMARC at the domain. [Outlook From options](https://support.microsoft.com/en-gb/outlook/change-the-account-used-to-send-email-messages), [Purelymail Outlook setup](https://support.purelymail.com/support/solutions/articles/159000437381-how-to-set-up-microsoft-outlook-and-apple-mail-on-macos), [Purelymail pricing](https://purelymail.com/pricing)
- Estimated base cost is $21.62/year at today's listed prices and within free
  hosting and storage quotas. Allow for taxes, price changes and any setup or
  maintenance time. The estimate excludes film production and optional
  adaptive streaming.

Hatam Mark 5 illustrates the size tradeoff. The current public-site candidate
example is based on the packages explicitly approved for delivery to Ryan. Its
360p, 540p and 720p files total about 0.55 GB. Sixteen sets of that size would
total about 8.8 GB before audio, extra resolutions or retained revisions.
Chapter lengths and export settings vary.

## Proposed automatic publishing

Keep the website separate from HeartWord Studio. Use the prepared delivery and
existing review workflow as the entry point for a small publisher. A public
release decision for a specific revision and each media asset is required to
publish. Confirm worldwide website download rights for the recording,
translation and other included media, plus the intended audio-only edition.
The public grant should cover any reuse or offline sharing the website invites.
Dan confirmed worldwide website and separate audio download permission for
the selected launch films on December 11, 2026. [HeartWord distribution vision](../PRODUCT_VISION.md#post-production-and-distribution)

Once approved, the publisher should:

1. Read the release metadata for language, chapter or excerpt, approved
   revision, titles, credits, poster, actual dimensions, runtime, audio type,
   file size and checksum. Accept the variants actually approved for that
   chapter, including audio when available.
2. Upload to versioned keys while the objects are private. Verify the set,
   including file integrity, content types and download filenames.
3. Make the validated, cleared files available and update the catalog as one
   complete change. Keep a stable chapter address and show each available
   format, with the smallest and audio choices easy to find. Verify links from
   a phone-sized page. Repeating the same release should not create duplicate
   entries.
4. Record the published revision and failed steps. Keep the prior catalog
   visible if a release fails. Provide a way to withdraw a release and disable
   its file URLs, including cached responses where necessary.

The live contact links use the ministry mailbox after Dan confirmed a
forwarded test in his Verizon inbox. A reply from the forwarded copy in
classic Outlook reached the original Gmail sender from the ministry
address. Ryan will review his profile after posting.

## Launch catalog and remaining setup

| Item | Release status |
| --- | --- |
| Hatam Mark 2:1–12 pilot | Recovered the archived BVET v56 assembled film, 4 min 50 sec. Published 1080p, 720p, 540p, 360p and audio-only. Public watch link is Dan’s [YouTube upload](https://youtu.be/lBiO_og_XNU). |
| Hatam Mark 3 | Published r15 at 360p, 540p and 720p with audio-only. |
| Hatam Mark 4 | Published v73 at 360p, 540p and 720p with audio-only. |
| Hatam Mark 5 | R9 delivery to Ryan published at 360p, 540p and 720p with audio-only. |
| Hatam Mark 6 | Published the latest full-length cut, v5e from December 6, 14 min 14 sec, at 720p, 540p and 360p with audio-only. |
| Meyah Mark 4 | Published the finished 720p master, 480p and 240p video copies, and audio-only. |
| Nepali Mark 5:34 | Both 7.2-second voice tests published. |
| Sougb | Language section only. |

### Recovered Hatam cuts

- **Mark 2:1–12.** BVET’s product vision identifies v56 as the rough pilot.
  The BVET migration manifest archives the completed file as
  `claude-pilot/out-flow-eval-v56/mark-02-pilot.mp4`, SHA-256
  `816eae76a4395438665329cd630a23dc827c9518c0d1a4ab7261798632d8b2cb`.
  The recovered H.264 packets match the archived `video-with-hold.mp4`
  exactly. The decoded soundtrack matches the archived faded mix at four
  sampled windows. YouTube’s metadata confirms the upload title and uploader.
  [Mark 2 pilot on YouTube](https://youtu.be/lBiO_og_XNU)
- **Mark 6.** `Mark 6 Hatam - chapter recovery review v5e.mp4` in
  `HeartWordData/prototypes/mark6-chapter-recovery-20261204/` matches its
  production receipt at SHA-256
  `f7a1f76486a673b420e8902720b90f0d42cd042766d14e5e3ef2655af045249f`.
  Its source has one default and one alternate audio track. The audio-only
  edition and smaller copies use the default film soundtrack.

The local audio drafts use the finished film soundtrack from each staged
chapter master or archive copy. The audio streams were copied into M4A, verified
against the source audio streams, and decoded in full. The underlying Scripture
readings are a separate editorial option.

The live catalog links to 19 files totaling 2.47 GB. Public HTTPS checks matched
all 19 file sizes, media types and download names to the upload manifest, and
three sample byte-range responses matched the staged files. The production HTML
and each referenced site asset matched the deployment folder.

Automatic publishing remains open.

## How we make films and instrument studies (2026-12-12)

The staged site adds a linked **How we make films** page. It describes the
professionally recorded Scripture reading, retained narrator, character
voices, intentional pauses, ambience, and faces modeled on the intended
language community. It also explains the default first-century clothing
and the Hatam community's participation in choosing Jesus's voice.

The page presents fourteen Hatam/Arfak and Nepal instrument entries with
photo or illustration credits, a player on each entry, links to documented
performances where available, and two synthesized score studies. It
identifies the sarangi recording and labels modeled sounds, the keucoawa
reconstruction, and photos of related instruments. Mark 7's Arfak palette
is planned for finishing. The published Nepali excerpts are voice tests.

The complete staged Cloudflare upload is
`C:/Users/danbr/HeartWordData/revisions/heart-language-media-instruments-20261212/heart-language-media-site.zip`.
Local verification confirmed all 19 existing download URLs, 14 instrument
cards, and 16 decodable audio players. Cloudflare deployment `9998a33e`
published the [live page](https://heartlanguagemedia.com/how-we-make-films)
on December 12, 2026. The public page and sarangi playback were verified.

Deployment `5c42a674` added the approved 30-second
[A Sound He Can Hear](https://heartlanguagemedia.com/how-we-make-films#a-sound-he-can-hear)
study. The credit identifies the Lyria-generated bamboo-like flute and
bowed and plucked strings, plus synthesized pikon-like and funa-like
layers. The web MP3 decodes to 30 seconds and includes the quiet tail
from the approved edit. The release ZIP is `heart-language-media-site-30s-cue.zip`
beside the initial upload.

Deployment `4c446680` added the Nepal score study
[A Mother’s Relief](https://heartlanguagemedia.com/how-we-make-films#a-mothers-relief).
The 30-second edit combines a tungna-inspired plucked lute and a bowed
string ensemble generated by Lyria, with a synthesized damphu-like
frame-drum pulse. The public player and instrument credits were verified.
The package is `heart-language-media-site-nepal-cue.zip` beside the
previous upload.

Deployment `c2be3c6e` added [Hear the score studies](https://heartlanguagemedia.com/#score-studies)
directly below the homepage introduction. Both studies have a 30-second
player and a link to the detailed instrument credits. Live checks verified
both players and all 19 existing download links. The release package is
`heart-language-media-site-featured-scores.zip`.

Deployment `7fe63109` added the illustrated
[Where we fit](https://heartlanguagemedia.com/#where-we-fit) homepage
section. Five steps explain the roles of Bible translators and producers,
audio Bible producers, video Bible producers, Scripture engagement teams,
and native speakers. Heart Language Media is highlighted at the video
step, and the section also explains how native speakers participate
throughout. The live illustration, five steps, two score players, and all
19 download links were verified. The release is
`heart-language-media-site-where-we-fit.zip`.

On December 12, 2026, deployment `cdcf6cee` added
[How we are funded](https://heartlanguagemedia.com/#how-we-are-funded).
It describes self-funding, the current production pace, GPU rental, and
the vision for a video Bible in every language. The $20 example covers
video-generation compute for a 10-minute chapter at an assumed rental rate
of $0.50 per GPU-hour. The live section and both score players were verified.
The release is `heart-language-media-site-funding.zip`.

On December 12, 2026, deployment `bb0d58c6` added
[Who Are We?](https://heartlanguagemedia.com/#who-are-we).
The section introduces Dan Brennan and his prayer team, explains the role
of regular prayer letters, and links to Dan's LinkedIn profile. The bio
uses Dan's account of his experience. The live section and both score
players were verified. The release is
`heart-language-media-site-who-we-are.zip`.

Deployment `9c822257` followed the signed-in LinkedIn review and expanded
Dan's bio with his 25+ years in technology, 100+ security and architecture
assessments, and applied AI work with nonprofits, churches, and Hatam
devotionals. The live bio and prayer-team text were verified. The release
is `heart-language-media-site-who-we-are-profile.zip`.

Deployment `04a36fee` updated the funding estimate to Modal's listed
H100 SXM rate of $4.29 per GPU-hour. At 15 seconds of footage per GPU-hour,
10 minutes uses about 40 GPU-hours and costs $171.60 for video generation.
The live estimate was verified. The release is
`heart-language-media-site-h100-pricing.zip`.

Deployment `e803d574` added Work with us, a Hatam voice-selection case
study with the Mark 2 pilot, a screening and sharing guide, and Pray with
us. Partnership and prayer-letter requests go to Dan's LinkedIn profile
while the ministry mailbox is pending. The four sections and live pilot
playback were verified, and all existing library links were preserved.
The release is `heart-language-media-site-get-involved.zip`.

Deployment `66a01f30` switched partnership and prayer-letter requests to
`info@heartlanguagemedia.com`, with separate email subject lines. Purelymail
validated the Cloudflare mail DNS records. An exact-address filter keeps
a mailbox copy and forwards to Dan's Verizon inbox. Dan confirmed receipt
of the Gmail test before the website deployment. Both live links were
verified. The release is `heart-language-media-site-ministry-email.zip`.

On December 12, 2026, Dan connected the ministry mailbox in classic
Outlook. The reply to the forwarded test in his Verizon inbox used
`info@heartlanguagemedia.com` in Outlook's From field. The original Gmail
account received it in its inbox and showed the ministry address as sender.
The ministry inbox was added to Outlook Favorites. A reply from the
original message in that inbox automatically selected the ministry address
and was verified in the original Gmail inbox.

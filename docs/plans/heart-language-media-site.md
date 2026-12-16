# Heart Language Media website

## Nepali Mark 7 Read-Along published December 15, 2026

Dan approved publication. Deployment `2ba2437a` replaced `9f920779`.
Use `HeartWordData/revisions/hlm-nepali-read-along-20261215/site` as
the current 113-file baseline. Both Nepali editions are marked New.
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

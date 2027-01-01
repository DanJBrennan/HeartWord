# Chapter publication

A finished film stays private until Dan has seen the complete cut and the website changes.
Keep source, canon, field and final film reviews in place. The release command extends
the cast and library generators after those reviews. It never renders a film, purchases
narration or uploads video.

## Prepare locally

Use the production Windows account with Python 3.11+, the cast guide dependencies,
ffprobe, Git, authenticated GitHub CLI and curl. Save a UTF-8 JSON recipe beside
the approved poster and encodes, outside both repositories. Replace the example
copy in all three languages. Include only files intended for distribution.

```json
{
  "slug": "hatam-mark-8",
  "poster": "poster.jpg",
  "files": ["hatam-mark-8-360p.mp4", "hatam-mark-8-540p.mp4", "hatam-mark-8-720p.mp4", "hatam-mark-8-soundtrack.m4a"],
  "en": {"title": "Mark 8 in Hatam", "description": "Reviewed English description"},
  "id": {"title": "Markus 8 dalam bahasa Hatam", "description": "Deskripsi yang telah ditinjau"},
  "ne": {"title": "हाताम भाषामा मर्कूस ८", "description": "समीक्षा गरिएको विवरण"}
}
```

Run `npm run chapter:release -- prepare "C:/path/to/recipe.json"`.
Use the existing language and Bible project slug. At least one MP4 with audio is
required. Its filename specifies the actual height. The smallest video is the
default player. The M4A is optional. For burned-in captions, add an optional
`editions` array of cards with the same fields, a `-read-along` or `-tb` suffix,
`"captions": "burned-in"`, and only MP4 files. Match the primary film clock.
Check audio identity and caption placement before upload. These cards share
the main audio download, cast guides and chapter review. New languages,
replacements and interactive timed players need separate work.

Each run clones website main into a new HeartWordData/revisions/publish-* folder.
Only candidate/site changes enter its local commit. Review records remain in private/.
If generation stops, inspect the reports, resolve uncertainties and prepare again.
For missing narration, check private/narration-needed.json. Get separate permission
before spending credits. Pass `--recordings "C:/path/to/reviewed-clips"` to prepare
with the requested filenames. Only missing English and Indonesian clips are imported.
Keep pending Nepali material separate.

## Captioned editions

Keep section headings editable from the first cut. Where the heading would overlap captions, use the matching clean picture interval and place one compact heading above the caption area. Retain the approved timing, including credits, and the original audio. Check every distinct heading and caption combination for clipping, contrast and separation at phone size. Inspect highlighting against the spoken words and check Indonesian line breaks independently. Compare the frame count, duration and audio of each edition with the approved master. Use the same cast scene clock only after confirming the clocks match.

Review locally before distribution. Before asking Dan to submit the publication form, obtain separate media approval, upload the exact approved downloads and verify every public URL, attachment header and hash. An early submission can fail on a missing download. Check main and the publication receipt first. If nothing was pushed, resolve the missing files and reopen review for Dan. If pushed, use verify only.

After deployment, compare the tracked files and test each public language index and edition. Check playback, seeking, downloads, soundtrack, both guides, profile recordings, scene jumps, activities, printable cards and QR destinations. Retry ambiguous QR scans with a second reader. Report sampled playback accurately.

## Decide and verify

Run the printed `npm run chapter:release -- review "C:/path/to/publish-folder"`
command. Keep the terminal open. The random local review link opens on this machine.
Check each language, player, download, guide, scene, profile and activity. Inspect
private reports, changed assets and text comparisons. Share links, QR codes and PDF
destinations target production and may be unavailable before publication.
Stop with Ctrl+C to defer. Correct inputs and prepare afresh for changes.

**Media approval is separate.** Preview plays local files. Only after Dan approves
public distribution of the media, arrange upload of those exact files to the existing
downloads bucket under their filenames with attachment disposition. They are public
as soon as uploaded, even before the website links appear. Never overwrite an existing
object. The approval step downloads each hosted file once to check its SHA-256.

Only Dan should complete the checklist, type the candidate-specific phrase and click
**Approve and publish**. This pushes the reviewed commit to the private website repo
on main, triggering Cloudflare. A changed candidate, media, review record or upstream
base stops the release. Never bypass the decision with a manual push. This guard
applies to the HeartWord workflow. Direct repository writers can still deploy.

Keep the process running for the Cloudflare check and comparison of every tracked
site file. If interrupted, inspect GitHub main before retrying. If already pushed,
use `npm run chapter:release -- verify "C:/path/to/publish-folder"` without pushing
again. Verification failure can occur after publication. Investigate the live site
and review a corrective change separately. Check playback, sharing and QR targets
on the published chapter as well.

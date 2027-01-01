# Packet.ai scene motion and speech

## Windows setup

Use Python 3.12 or newer with Paramiko 4 or 5 in a dedicated virtual
environment. Make PowerShell 7, FFmpeg and ffprobe available to the server.
Set HEARTWORD_PACKET_PYTHON to the environment's python.exe and
HEARTWORD_PACKET_ENABLED to 1 in the server environment. Keep the studio
defaults unchanged to choose the provider per run.

The controller reads the existing PowerShell SecureString exports packet.xml
and (for LTX) hf.xml in the HeartWord folder under LocalAppData. Run under
the same Windows account that saved them. LTX requires Hugging Face read
access to Lightricks/LTX-2.5. A secret manager may instead inject
HEARTWORD_PACKET_TOKEN and HEARTWORD_PACKET_HF_TOKEN into the process.
Keep credentials out of source, command arguments, .env and logs.

In the configured environment run both read-only checks from the checkout.
Exit code zero confirms access and a suitable quote. Capacity and rendering
are only tested during a paid job.

```powershell
& $env:HEARTWORD_PACKET_PYTHON scripts/packet/worker.py check ltx
& $env:HEARTWORD_PACKET_PYTHON scripts/packet/worker.py check longcat
```

Start HeartWord in that environment when the current production run is idle.

## Choose a provider

* **Prepare Chapter** offers separate Scene motion and Lip-sync provider
  choices. Select Packet for either or both. Existing accepted media and
  unresolved reviews still take precedence. Each pending take rents a fresh
  instance and downloads the models. Many shots can mean many startups.
* **Generate media** offers Packet as the video backend. The final-video and
  media-generation endpoints accept `provider: "packet"`. Chapter runs accept
  `videoProvider: "packet"` and/or `lipSyncProvider: "packet"`. Omit Modal
  GPU/version and Colab credit settings for Packet speech.
* Optional studio defaults are HEARTWORD_VIDEO_PROVIDER=packet and
  HEARTWORD_LIPSYNC_PROVIDER=packet. These also affect unattended callers.
  A failed Packet take stops without switching providers. Keyframes, drafts,
  voicing and reviews retain their own providers and costs.

LTX 2.5 distilled uses one approved start frame, 193 frames at 24 fps,
1280 × 704 and separate ambience review. The default GPU text encoder works
without the Mac. To match the hosted encoder used for the boat comparison,
set HEARTWORD_PACKET_ENCODER=mac, LTX_SSH_HOST, LTX_SSH_USER and absolute
Mac paths in HEARTWORD_PACKET_MAC_BACKEND and HEARTWORD_PACKET_MAC_PYTHON.
This requires noninteractive SSH, LTX Desktop's API key on the Mac and prompt
enhancement off. The hosted service receives the prompt. The Mac returns
embeddings. Any encoding charge is separate from Packet.

LongCat Avatar 1.6 uses the approved speaking image and clipped cast WAV,
25 fps, seed 71 and automatic continuation after 93 frames. Review the mouth,
speaker identity, first phrase, continuation and ending before accepting.

## Rental and recovery

The default is one RTX PRO 6000 in region 84. HEARTWORD_PACKET_REGION_ID
can select another region such as 108. HEARTWORD_PACKET_GPU accepts
rtx6000 or, for LTX alone, a100 (tested in region 99). Quotes above
$0.80/hour and accounts with active instances are rejected. Use the wallet
exclusively during a job. Other rentals or top-ups distort the wallet debit.

HeartWord reserves $0.75 for LTX or $1.50 for speech at launch. These
accounting limits cannot guarantee a provider spending cap. Keep the controller
awake and online. A separate local process requests deletion on release or
ten minutes before the estimated allowance expires. Network or power loss
can prevent shutdown. After interruption immediately check the
[dashboard](https://dash.packet.ai/) and terminate only the matching instance.

Look under assets/generated/video/packet-UUID or assets/generated/lip-sync/packet-UUID.
Match the name and instance ID in lease.json or owner.json. A release marker
only requests deletion. Verify removal and the debit. A complete packet.json
links the request, output hashes, instance and cost. The VM receives rendering
scripts, the shot image and prompt, required speech or conditioning and
temporary LTX download links. Account credentials stay on the controller.

An interrupted speaking import with a complete receipt can reopen locally
through the same stage with matching inputs. For missing receipts, uncertain
charges or held video jobs, preserve the directory and reconcile the original
job and reservation against the dashboard before another attempt.

## Hatam Mark 11 through 15 operator queue

This opt-in command runs a private production batch outside the studio UI.
It uses the existing Packet setup, the GPU text encoder and the restricted
Vast key in `~/.config/vastai/vast_api_key`. Use the same local controller
and live database for all chapter controllers. Keep automatic top-ups off.
Run from the checkout with the project Node dependencies installed.

Reconcile the selected chapter’s budget in the live HeartWord database first,
including external costs and commitments. Each provider needs a separate
reservation. The queue rejects commitments above $75, preserving $25 of
the $100 film ceiling. The approved Mark 12 project alone permits $175 before finishing under its $200 ceiling. Vast estimates include 150 GB allocated disk in the
hourly quote, ten minutes for teardown, 200 GB inbound and 10 GB outbound.
These are accounting bounds. They cannot enforce a provider-side hard cap.

For Mark 12 through 15, run independent approved batches concurrently on either provider.
Each fresh process probes Packet first. For LTX, leave the GPU and region
unset to use the tested A100 region 99 when the RTX 6000 is listed unavailable
and the A100 available. Explicit selections take precedence. LongCat keeps
the RTX 6000 requirement. Legacy controllers must finish before new Vast
fallbacks since they require an empty Vast account on exit. A catalog quote cannot guarantee a launch.
The shared active-packet.json and active-vast.json beside the database track
concurrent exposure under a short controller lock. Keep those records intact.
An unregistered provider instance requires checking its ownership. After a crash,
match the exact lease ID, label, instance, watchdog and provider inventory before
clearing a stale entry under the same lock. Never terminate a sibling rental.
The Vast controller excludes concurrent offer IDs under the admission lock.
Controllers and watchdogs share six-second inventory snapshots. On HTTP 429
they wait before refreshing inventory, without resending a launch request.
Mark 11 and the standalone worker retain their exclusive scheduling.

Check the shared Mac mini queue at HeartWordData/tools/mac-queue.log.
The local mac_queue.py feeder scans the four production folders for chapter
audio and stores sample-verified ALAC copies under mac-lossless. Keep it
running while producing. The companion mac_review.py verifies MP4 hashes,
frame timestamps and near-still runs on Apple AVFoundation. mac_faces.py
measures visible faces and inner lip proportions using Vision. Inspect
*.mac-frames.csv and *.mac-faces.csv alongside the source. A missing detection
or a large ratio on an oblique face needs visual review. The tools are local
to Dan’s workstation under HeartWordData/tools. Check mac-review.log and
mac-faces.log and the running processes before starting any feeder.
Use additional ready conditioning, encoding or
review jobs when this queue drains. Avoid dummy jobs or paid probes.

Use one private directory per batch with one model and already approved
inputs. Put each existing Packet request, reference.png and, for LongCat,
speech.wav in `packet-<take UUID>/`. Keep the UUID stable across retries.
Start with a representative short take. Create `queue.json` as below.
Replace example values with the live project, request file SHA-256 and
measured seconds per warm take and denoising step for the same model, GPU,
resolution and length. Set allowVast only for transfers approved for both hosts.

```json
{
  "database": "C:/path/to/HeartWordData/db/heartword.sqlite",
  "chapter": 13,
  "project": "<Hatam Mark 13 project UUID>",
  "engine": "longcat",
  "allowVast": true,
  "takes": [
    {
      "id": "<take UUID>",
      "requestSha256": "<64 lowercase hex digits>",
      "warmSeconds": 240,
      "stepSeconds": 12
    }
  ]
}
```

For LTX use `"engine": "ltx"`. Match the numeric chapter, project UUID and
fallback variable to the same authorized chapter. Omitting the chapter
selects Mark 11 for older queues. Check both provider accounts for other
chapters' leases and outstanding commitments before dispatch. The following
Mark 13 example **can spend money**.

```powershell
$env:HEARTWORD_MARK13_FALLBACK = '1'
& $env:HEARTWORD_PACKET_PYTHON -m scripts.packet.mark11 run $batchDirectory
```

After investigating repeated assignment failures, the operator can set
`HEARTWORD_MARK11_EXCLUDE_VAST_HOST` to a single numeric host ID for the run.
All existing offer and cost checks still apply.

Packet goes first. A launch conflict with verified absence and zero debit,
a known startup timeout after release, sustained slow progress that projects
a timeout, or the last minute of the rental window can trigger one Vast
attempt. LongCat uses the pinned model and seed 71. LTX retains each request
seed. The controller verifies each closed MP4 against its remote SHA-256.
Only missing media and the common runtime go to the second host.
Review the candidates in `results.json` before import. Rental costs or holds are
already on the film ledger. Do not charge them again on import.

On any hold inspect the provider dashboards and the separate
`<provider>-run-*/` folders. Match lease.json, owner.json, progress.json
when present, receipt.json and the film reservation by rental ID. A release
file alone proves nothing. Confirm shutdown and actual charges, especially
delayed transfer billing. An ambiguous launch, a failed checksum, or a missing release confirmation stops the affected job. The full unresolved
reservation remains committed. Do not rename a take to bypass a hold.
Preserve verified files. For settlementPending receipts use the ID and times
to match provider records later. estimatedComputeCents excludes transfers.
Keep the original reservation until settling once against that ID.
Recheck adjacent receipts across chapters. If every competing attempt is a confirmed zero-cost refusal and the next balance confirms the debit, settle the original ID once and save settlement.json alongside the unmodified receipt. A later settlement supersedes the pending marker. Never assign the entire shared balance change to each lease. Continue other
ready work with available headroom during reconciliation.
If a launch timed out without an instance ID, check both dashboards,
recheck both inventories for a delayed launch and match the unchanged
wallet to the reservation. Only after verifying absence, with no owner,
transfer or output, record a separate zero-cost reconciliation with
`launchAbsentVerified`, `releaseVerified` and `dashboardVerified` true
and all original IDs in `reviewedMissing`. This authorizes one unchanged
LongCat retry on Packet. A timeout alone never authorizes a second rental.
If that first actual rental subsequently returns only part of the batch,
stop and diagnose before any further dispatch. After independent partial
reconciliation, `afterAbsentLaunch` permits one isolated render retry for
each verified missing take only when the earlier zero-cost absent launch,
original input hashes and subsequent rental claim all match. The monitor
records exit status and selected error categories without saving raw logs.
For an interrupted LongCat batch with a verified partial return, retain the
original receipt. After checking release and dashboard charges, the operator
can settle the original reservation with a separate reconciliation record.
Set `releaseVerified` and `dashboardVerified` only after those checks. Include
the exact missing take IDs in `reviewedMissing` and preserve the original
outputs and received times. The ledger records one additional Packet claim
per reviewed missing ID, tied to the original request, job, reference and
speech hashes. Use a fresh directory and lease with the unchanged take IDs.
Normal settlement never authorizes this retry. A renderer exit alone does
not trigger Vast.

The same partial-return procedure applies when the LongCat monitor stops
a Vast lease for sustained slow steps. Keep the precise reason in the
receipt. This path requires a pending settlement, a verified prefix of
completed outputs and a render start for the first missing take after
the last receipt and before release. A generic timeout is insufficient.

For an interrupted Vast LongCat rental with a partial return, verify the
original owner, removal, absence on the dashboard and final instance charge.
Match every received file to the hash from the remote worker and check the
original inputs. Preserve the receipt and record a separate settlement with
`returnedHashesVerified`, the original outputs and received times, and
`reviewedMissing` in original order. Only the missing takes can reuse the
one-time Vast recovery path with unchanged hashes. Start with Packet on a
fresh lease. Keep the full hold until the instance charge is verified.
Observe the first live handoff. Tests use simulated providers and a temporary
database, with no credentials or rentals.

For a single missing Mark 13 LongCat take on that recovery path, an
assigned Packet retry can time out during provisioning before SSH. Keep
the entire Packet reservation. Verify lease and owner, removed flag, no
upload, empty result and received maps, controller TimeoutError and two
post-release Packet inventory checks at least 15 seconds apart. Include
the receipt and log hashes, owner ID and absence times in
`packetTimeoutReview` on the separately funded Vast reservation. The
same one-use fallback claim and input fingerprints apply. An uncertain
release, changed request or renderer failure cannot use this exception.

If the Vast LongCat SSH channel drops during the first render with zero
files returned, use the same billed interruption review. Verify no local
media including partial files and verify empty outputs and received maps.
Preserve the first render timestamp, two confirmed absence times at least
15 seconds apart, and connectionLossAudit with noLocalMedia, the SHA-256
of the error log in logSha256 and error `SSHException: Server connection dropped`.
This excludes ordinary renderer failures. Retry unchanged through Packet first.

For Mark 12 through 15, a Vast startup failure before SSH or upload can be reconciled
once. Match the original lease, owner, watchdog removal and instance billing.
Check the controller log for no upload, the directory for no partial output
and the provider for absence. Preserve the original evidence and supply a
separate settlement with `startupFailureVerified`, `releaseVerified` and
`dashboardVerified`, both `ownerInstance` and `billingInstance`, and
`billedUsd` rounded up to cents in `costCents`. Preserve the take IDs,
requests and input hashes. Use a fresh lease. One Packet retry is available
and a Vast fallback requires a settled zero-cost Packet refusal. This does
not cover an interrupted transfer or a failed render.


If billing is still pending, use review-startup to preserve the full prior hold.
Require two absence checks at least 15 seconds apart after the failure and no SSH,
upload or output. Match the watchdog removal to the owner ID. An unassigned
offer collision instead requires the competing lease, label, instance and same
offer, an absent launch and no owner. Keep release protection armed. Record
the evidence with the original lease. Retry the original take IDs and inputs
only once through Packet first. Settle later against the original event without
requesting another recovery.

For a Vast launch with no assigned contract and no identified collision,
keep the full reservation. Record two separate live absence checks at least
15 seconds apart. Check every instance charge from before launch through at
least five minutes after the failure. Require a complete nonempty report,
every charge mapped to another known lease and no matching label. Confirm
the shutdown guard armed, no owner, no upload, no connection and no output.
Save the audit and its digest alongside the lease and use review-startup with
unassignedAudit. This grants the same single unchanged Packet-first recovery
without asserting a removal or settling a charge.

For Mark 15 a reviewed LongCat connection loss may be followed by a
Vast HTTP 400 before any contract is assigned. Match the prior recovery
claim and input fingerprints, retain the entire unassigned hold and
apply the unassigned audit above once before returning to Packet.

For a Mark 15 Packet reservation subprocess timeout before rent, verify
the controller log against the lease ID and preserve the log and inventory
digests in cancelledBeforeRent. Require a cancellation, no owner, no
connection, transfer or output, and two dashboard checks at least 15
seconds apart with a stable Packet balance. Only this proven local
cancellation can be recorded as zero despite other wallet activity.
An uncertain request to the provider remains on hold.

For Mark 15 only, when a zero-cost Packet capacity refusal is settled
and the Vast reservation never went through, a new capacity check may
support one more Packet launch. Check both inventories, all lease folders,
no owner, cancellation and no output or transfers first. Keep the original
receipt, member order, take IDs, request and input hashes. Supply
`capacityReview` with the original ID, receipt digest in `receiptSha256`,
reason, cost, empty output and received maps, and verified `absent` and
`cancelled` flags. The ledger rejects a previous Vast claim or recovery
and blocks a competing Vast claim unless the second Packet attempt has
settled at zero or the following pre-upload failure is verified. If region
84 again refuses capacity at zero cost, one reviewed change to region
99 or 108 is available under the same checks. Reference the latest refusal
and retain both receipts. The regional claim also blocks competing work.
If the London RTX 6000 is also unavailable and the refusal settles at zero,
an LTX batch can use the listed A100 in UK-5 once with the same evidence
and ceiling. Keep all prior IDs and receipts. LongCat stays on RTX 6000.
For Mark 15 LongCat, a settled zero-cost UK-5 refusal after both region 84
refusals allows one London (108) attempt with the identical inputs and
the same ceiling. Recheck all three refusals and cite the UK-5 receipt.
The claim blocks another Packet dispatch and concurrent Vast use.

For a Mark 15 LongCat redispatch that timed out retrieving Packet connection
details before SSH, retain the entire Packet hold. Verify the owner, removal,
empty transfers and outputs, no render or upload, and two live absence checks
at least 15 seconds apart after release. Save the receipt and traceback hashes
with these observations in `packetTimeoutReview`. One independent Vast claim
may then use the unchanged ordered inputs under a fresh reservation.
Never reuse the original rental ID or submit returned work.

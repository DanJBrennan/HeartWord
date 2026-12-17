# HeartWord compute review · 16 December 2026

## Decision

Keep the chapter workflow intact. The producer can still review and replace
a single take without redoing the chapter. Use the recorded workload below
to compare execution choices before changing any provider defaults. The
first useful decision is where to run **the same approved performance**.
Changing language, reference, voice, model version or direction is a
different creative decision.

The [workflow](../USER_WORKFLOW.md), [audio design](../design/audio-and-speakers.md)
and [current goal](../plans/CURRENT_GOAL.md) supersede older descriptions
of Kling-only speech in the vision and architecture. The review covers P0
and a historical baseline from the December 16 proposal. No live scheduler,
new chapter stage, billing policy or production route was introduced.

## Repository map

Paths below are relative to the repository root.

| Decision | Current owner | Integration boundary |
|---|---|---|
| Direct a shot | `src/pipeline/creative-direction/production-director.ts`, `src/pipeline/voice-lipsync/performance-direction.ts` | Carry the exact shot revision, reference hashes, permitted voice window, language, prompt, seed and five-level direction. Preserve producer overrides and existing holds. |
| Ordinary motion | `src/providers/video-selection.ts`, `src/providers/types.ts`, `src/pipeline/media-generation/final-video.ts` | LTX is the default. Veo and Kling are explicit alternatives. Compare execution options before submitting. Return candidates through the existing generation and acceptance functions. |
| Mac worker | `src/providers/ltx/{index,transport,http,output}.ts` | Windows drives Desktop over SSH. Preserve its inbox lease, busy checks, last-frame constraints, metadata, native geometry, 24 fps and ambience review. [Local procedure](LTX_LOCAL.md). |
| On-camera speech | `src/pipeline/voice-lipsync/index.ts`, `src/providers/modal/index.ts`, `scripts/modal_longcat.py` | Modal H100 and LongCat 1.6 by default. Keep 1.5 explicit or preflight-only backup, with the existing A100 option. The one-shot worker and comparison batch are distinct. Keep the supplied WAV clock, 25 fps and final partial frame. Local LTX speech fallback has its own [procedure](LTX_LIPSYNC_EXPERIMENT.md). |
| Progress and recovery | `src/pipeline/media-generation/video-job-status.ts`, `src/db/schema.sql` | `video_generation_jobs` projects progress. `directed_video_jobs` stores shot-level direction state. Neither is a provider lease. Recover an uncertain dispatch before issuing another paid call. |
| Costs | `src/pipeline/voice-lipsync/performance-direction.ts`, `src/server/routes/projects.ts` | Preserve reserve, settle, retain and reconcile operations, including outstanding reservations, edit history and the existing USD ledger. Record native CU separately. Reserve shared startup once per lease and keep uncertain charges outstanding after shutdown. |
| QC and retention | `src/providers/modal/captions.ts`, `src/pipeline/qc/`, `src/pipeline/media-generation/media-library.ts` | Keep `generation_attempts` authoritative. Recover later results by attempt and input revision. A valid file or clear caption scan cannot approve a performance. Keep unselected takes and review notes. |

**Proposed changes after review.** Derive an immutable request from the
existing stage input. First compare only qualified executions of that same
request in a report with no side effects. Record requested versus assigned
hardware, measured capacity, timing scope, allowed media destination and
a reason for exclusion. Approval for one provider does not transfer private
media rights or spending authority to another.

**Storage and rollback.** No database migration is required for this report.
If dispatch is later enabled, follow the additive migration pattern in
`src/db/client.ts` and `schema.sql`. Link an external lease and its native
reservation to existing attempts through a durable dispatch ID created
before submission. One lease may cover many takes. Keep the existing
USD ledger as the single dollar charge record. Test on a database copy
with replay, cancellation, crash after create, stale results, interrupted
batch and delayed billing. Disable new submissions independently of
recovery. Keep reconciliation active until every owned lease and charge
is accounted for. Removing the offline report alone has no DB effect.

## Recorded evidence

Run `npm run benchmark:mark7` anywhere in this checkout for the offline
[versioned record](nepali-mark7-benchmarks.json). No database, network,
media or provider credentials are needed for the report. Values are
milliseconds unless otherwise labeled.

| Historical sample | Renders | Median elapsed | Scope |
|---|---:|---:|---|
| Mac LTX Fast, 5 s | 34 | 15m 06s | Provider elapsed |
| Mac LTX Fast, 6 s | 4 | 18m 05s | Provider elapsed |
| Mac LTX Fast, 8 s | 8 | 23m 48s | Provider elapsed |
| Mac LTX Fast, 10 s | 2 | 30m 12s | Provider elapsed |
| Modal LongCat 1.5, mixed lengths | 16 | 8m 42s | Worker runtime, provisional metering |
| Modal LongCat 1.6, 720p | 3 | 8m 57s | Two warm shots only, different lengths |
| Modal LongCat 1.6, 480p | 5 | 2m 19s | Four warm takes only, different directions |
| Colab LongCat 1.6, 720p | 1 | 13m 38s | Loaded shot, A100 80 GB |

Only the **1.13 720p pair** is a matched LongCat 1.6 comparison across
providers. Both used the same image, prompt, 6,892 ms speech and seed 71,
two segments, eight distilled INT8 steps, both LoRAs and 4 mixing steps at
alpha 1. Both yielded 173 frames at 1312 × 704. The H100 batch interval
was 432.18 s and the A100 shot was 818.48 s (1.89× as long). The PyTorch
and FlashAttention versions differ. No G4 was assigned. The A100 reserved
69.06 GB in PyTorch despite 54.44 GB allocated. A 40 GB A100 is not an
equivalent fallback. Review was sampled, with a better opening on Colab
but hands entering around 4 s. No production acceptance rate, cost per
accepted minute, or provider-wide quality ranking can be inferred.

**Timing and charges.** First Modal intervals include initialization. Later
intervals subtract consecutive cumulative receipts in log order. GPU
allocation is a batch high-water mark. The two Modal app totals are gross
USD for their respective renders, excluding separate cache/setup apps.
Legacy receipts retain their original metering state. Mac provider cost
excludes hardware and electricity. Colab generation alone estimates 2.978
CU at 13.1 CU/h. The 5.96 CU balance change includes allocation checks,
setup, the failed import, repair and download. Do not add the estimate to
that total or convert prepaid CU to USD. For future qualification include
failed and rejected attempts, operator time, setup, transfer, shutdown,
unit settlement and actual approval outcomes.

### Reproduce the record

Use `npm run benchmark:mark7 -- verify` on the production workstation with
FFprobe on PATH. Set `HEARTWORD_DATA_DIR` for a different data root (default
`~/HeartWordData`). To review an updated export, run
`npm run --silent benchmark:mark7 -- export` and capture stdout to a new
file. Verify compares the entire rebuild to the saved snapshot. No command
overwrites it. This is a fixed historical cohort, not live telemetry.

Under the data root, see `revisions/` for the following evidence.

- `nepali-mark7-production` holds LTX receipts and keyframes. Check generation
  IDs against the sidecars in `assets/generated/nepali/mark-7` under the data
  root. Output hashes for Mac media were calculated at collection. The
  `modal/<shot>` requests, candidates and receipts are the 1.5 cohort.
- `longcat16-comparison` and its `levels` folder supply batch receipts,
  native silent files, prompt variants and spending logs. Execution order
  is in `gpu2.log` and `levels/gpu.log`. The reference/voice hashes come
  from the earlier requests. The scribe 1.10 comparison had a caption
  warning at 920 ms. These cohorts include technically successful renders
  regardless of creative disposition.
- `colab-g4-20261216` holds the A100 file, README, measurements and review
  video. The collector pins the manual notebook observations to the exact
  shot and output hashes. Verification rechecks files and metadata. It
  cannot independently replay the notebook timer, reconcile the provider
  bill or verify the original environment.

The snapshot intentionally omits source media, prompt text, account IDs,
access tokens, cloud links and absolute paths. Keep private assets outside
the repository. Test with `npm test` and `npm run typecheck`.

## Colab API investigation

Checked the [public discovery document](https://colaboratory.googleapis.com/$discovery/rest?version=v1beta)
(revision 20261216), [REST reference](https://developers.google.com/colab/api/reference/rest),
[MCP tools](https://developers.google.com/colab/api/reference/mcp) and
[official CLI](https://github.com/googlecolab/google-colab-cli) 0.8.1. The
CLI is isolated under `HeartWordData/tools/colab-cli` on the test machine.
No dependency on the CLI is needed for normal HeartWord runs.

| Question | Finding |
|---|---|
| Which hardware can this account request? | [List runtime specs](https://developers.google.com/colab/api/reference/rest/v1beta/runtimespecs/list) returns variant, accelerator, shape and eligibility. Eligibility does not establish capacity or VRAM. Verify assigned GPU, VRAM, disk, system RAM, runtime version and actual rate before uploading private assets. |
| Are credits visible? | The discovery schema for `GET /v1beta/subscription` exposes a tier only. The [CLI client](https://github.com/googlecolab/google-colab-cli/blob/8ba63ff1702dc15a7ac47bf68d187ca826f1d9b7/src/colab_cli/client.py) uses Colab's session service for `colab usage` (balance, aggregate burn rate and active count). A working balance check cannot establish public API access, guarantee a rate or attribute concurrent sessions. |
| What access is needed? | The specs and subscription endpoints accept `colaboratory.readonly`. Runtime listing and creation require the full Colab scope in this discovery revision. The existing Cloud SDK token returned HTTP 403 `ACCESS_TOKEN_SCOPE_INSUFFICIENT` for specs. Use a separate Colab login and explicitly select an enabled quota project as described below. Keep tokens and session metadata out of logs and the repository. |
| Can a worker execute without browser automation? | Public REST manages runtimes. The CLI documents upload, exec, download and stop. Google's MCP exposes session execution. Direct per-attempt transfers could avoid a Drive mount. A successful notebook test establishes neither headless dispatch nor a guarantee of drawing from this subscription through these interfaces. |
| How should a paid request recover? | [Create](https://developers.google.com/colab/api/reference/rest/v1beta/runtimes/create) returns an operation. Persist a UUID4 requestId and unique runtimeId first. Use the same requestId on an uncertain create, reconcile the operation and inventory, and never launch another worker just because the response timed out. Do not assume the CLI provides REST idempotency. |

**Read-only account check, December 16.** The CLI's copy-and-paste login
did not persist. Google's OAuth library completed the browser callback
with the CLI client, identity and Colab scopes. The account matched the
intended Google account. The CLI session client reported **194.04 CU,
0 CU/h and zero assignments**. This agrees with the notebook shutdown
reading. No runtime was requested. The temporary local credential file
was removed after the check. Future checks require sign-in again.

With that authorization, subscription, runtime specs and runtime list
all returned HTTP 403 `SERVICE_DISABLED` for the CLI client project.
Repeating the specs GET with the active Cloud SDK project explicitly
selected as quota project returned the same error for that project.
This was separate from the original scope error.

**Follow-up after Dan approved enablement.** Cloud SDK already reported
`colaboratory.googleapis.com` as ENABLED on the existing project when
rechecked. No configuration change was necessary. With fresh Colab login
and the header `x-goog-user-project: <enabled-project-id>`, subscription,
runtime specs and runtime list each returned HTTP 200. Omitting the header
still reproduced HTTP 403 `SERVICE_DISABLED` on specs with the CLI client.

- The API reported Pro and zero runtimes. The session service again
  reported 194.04 CU, 0 CU/h and zero assignments.
- Eligible GPUs were G4 and L4 standard, plus A100 and T4 standard and
  high-memory. H100 standard was listed without an affirmative eligibility
  flag. CPU standard and high-memory and TPU V5E1 and V6E1 were eligible.
- Eligibility does not guarantee capacity, VRAM or price. The high-memory
  A100 option alone cannot establish 80 GB VRAM. No worker was launched
  and the temporary credential file was removed after the checks.

### Live API experiment · December 16

Dan authorized up to 10 CU across G4 and an 80 GB A100 fallback. The
test used separate interactive OAuth, the project header above, public
REST create/get/delete and Google CLI's Jupyter client. Each create had
a distinct runtime ID and UUID4 request ID. A local supervisor monitored
usage and owned cleanup independently of the execution subprocess. The
time limits were 100 seconds per attempt and 240 seconds cumulatively,
with early stops for rates above 60 CU/h or observed draw of 4 CU.
These are client controls. No server-side spending cap was tested.

| Local time | Observed result |
|---|---|
| 15:46:27–15:46:59 | G4 standard create returned HTTP 200, then the operation failed with code 9 and reason `NO_RUNTIMES`. Verified absence and zero consumption before fallback. |
| 15:47:14–15:47:46 | A100 high-memory create returned HTTP 200 and the operation completed successfully. Meter showed one assignment at 13.1 CU/h. |
| 15:47:49–15:47:55 | Remote `nvidia-smi` reported NVIDIA A100-SXM4-80GB, 81,920 MiB. PyTorch multiplied two 1024 × 1024 matrices of ones on CUDA. All values equaled 1024 and the returned checksum matched the per-request challenge. |
| 15:47:56–15:47:59 | DELETE returned HTTP 200. Public runtime list was empty. Session service reported zero assignments and 0 CU/h. |
| 15:49:31 | Both operations terminal, no runtimes, zero burn. Balance still 194.03937444 CU, unchanged from 15:46:24. |

At 13.1 CU/h the roughly 10 seconds from observed assignment to deletion
would cost 0.036 CU. Counting the entire 42 seconds from A100 request
through deletion at that rate gives 0.153 CU. Neither estimate is a
settled charge. The experiment had a 10 CU total budget.

The first worker stopped on the unfamiliar code 9. After checking that
the operation had ended, the operator started the fallback probe with
the same budget record. Allocation, execution and shutdown on A100 ran
automatically. This did not test unattended failover, private file
transfer, LongCat inference or crash recovery. No media was uploaded.
Local evidence is in `HeartWordData/revisions/colab-api-20261216/experiment.log`.

### Automatic fallback and recovery · December 16

The follow-up used a synthetic 6.892 s stereo PCM WAV at 48 kHz, with
different tones per channel. The CUDA task exchanged left and right
channels in two halves. This gives a deterministic check of timing,
sample order and the boundary where work resumes. No project media,
Drive mount or other provider was involved.

Three supervised runs used the same time and balance ledger. Each
started with G4 and received a real `NO_RUNTIMES` operation error.
The supervisor confirmed cleanup and zero burn before requesting A100.

1. High-memory A100 also lacked capacity. Standard A100 returned
   40,960 MiB. The hardware check rejected it before upload and DELETE
   succeeded. The next run excluded standard A100.
2. A high-memory assignment lost its Jupyter connection during preflight.
   Cleanup succeeded. The next run allowed one preflight reconnection
   on the same assignment. That retry branch was not needed on success.
3. G4 failed at 15:59:03. Automatic A100 creation began at 15:59:08.
   At 15:59:42 the worker verified A100-SXM4-80GB with 81,920 MiB.
   It uploaded 1,323,308 bytes through the Jupyter contents API, checked
   SHA-256 and wrote the first 165,408 stereo frames to a checkpoint.
   At 15:59:51 the worker deliberately exited without graceful cleanup.
   The supervisor started a fresh process. It looked up the sole runtime
   by the recorded ID, checked the device and both input and checkpoint
   hashes, and processed just the second half. No second create or upload.

The downloaded WAV matched the local reference byte for byte. SHA-256
was `5181f934fae470c33cfd2f36cbb97aecc0fe97490dd048dbdbb1a36a7b54c888`.
FFprobe found 330,816 stereo frames. Independently swapping channels
with FFmpeg produced the same decoded PCM hash as the download. DELETE
returned HTTP 200 at 16:00:01. All seven operations reached terminal
states. The runtime list was empty and the session meter showed zero
assignments and 0 CU/h.

**Budget.** Pricing the entire create-to-delete windows of assigned
runtimes gives about 0.42 CU (9 s at 9.59 CU/h and 108 s at 13.1 CU/h),
or 0.57 CU including the earlier API test. No assignment was observed
on failed capacity requests. Balance remained 194.03937444 CU at the
post-run check. These estimates are provisional. The cumulative watchdog
recorded 337 s including failed requests and the earlier API test.

Local evidence lives in `HeartWordData/revisions/colab-api-20261216-recovery`.
The log covers all three runs. The probe reflects the last revision.
The successful run needed no manual action after launch. The supervisor
and the remote disk survived the client interruption. Losing either,
resuming a partial network transfer, restoring an inference checkpoint
and settling delayed charges remain untested. Keep production routing
unchanged. The test authorization does not cover future paid failover.

### LongCat 1.6 runtime loss · December 16

**Passed for Nepali Mark 7 shot 1.13.** The local experimental supervisor
destroyed an active Colab runtime and resumed on a new one. The silent
result equaled the earlier uninterrupted A100 MP4 byte for byte. This
repeats the same performance and does not add a distinct creative take.

| Local time | Evidence |
|---|---|
| 16:17:34–16:20:13 | Started with 194.0394 CU, zero sessions. G4 and the first A100 high-memory request returned `NO_RUNTIMES`. Retry yielded A100-SXM4-80GB, 81,920 MiB, 13.1 CU/h. |
| 16:28:42–16:29:13 | After two of eight first-segment denoising steps the worker waited for the workstation to verify 31,443,243 bytes in 11 parts. |
| 16:29:19–16:29:23 | A synchronized hook confirmed the first transformer block of step 3 had executed. The supervisor terminated the worker and deleted the runtime before step 3 completed. HTTP 200, empty public inventory and zero session assignments preceded replacement. |
| 16:29:25–16:33:17 | One capacity miss, then a distinct runtime ID and independently verified 80 GB A100 at 13.1 CU/h. Uploaded the same job and checkpoint, verified the reassembled digest and repeated cold setup. |
| 16:40:09–16:51:52 | The replacement restored step 2, executed steps 3–8 and ran all eight continuation steps. No replay of steps 1–2. |
| 16:52:03–16:52:08 | Verified 10,926,240 output bytes. DELETE succeeded, all five operations were terminal, no live runtimes remained and usage was 0 CU/h. |

The test used a private copy of the earlier 720p INT8 bundle, original
image, prompt and WAV hashes, seed 71, both LoRAs and four mixed steps.
The experiment added explicit NumPy and Python seeds and a checkpoint
hook to the pinned inference code. It saved the latent tensor, scheduler
position and schedule, audio and prompt conditioning, generator and
CPU/CUDA RNG states and job digest. The replacement checked the schedule,
job identity and shapes before restoring. The partial third step was
discarded. Checkpoint SHA-256 was
`220f17e0342fc6d1a19d8780e5ba8fbdcefd03838e8c4cc1788d0df026435a0a`.

Direct byte comparison and SHA-256 matched the uninterrupted baseline
(`c8c95c6e44adeed345d71b1ce065a3acdff56c5e7047b750015d3d1f0ad1c86d`).
All 173 decoded frames matched (minimum SSIM 1.0). The separate review
copy muxes the original speech as AAC. Both tracks start at zero. Video
is 1312 × 704 at 25 fps for 6.920 s and audio lasts 6.892 s.
This is a technical recovery test without continuous creative review.

**Cost.** The immediate balance was 188.2403 CU, down 5.7990 CU.
Charging both successful request-to-deletion windows (584.6 and 1278.5 s)
at 13.1 CU/h estimates 6.78 CU against the 10 CU limit. The balance
can lag. Neither observation is a final provider invoice.

The private folder `HeartWordData/revisions/colab-api-20261216-longcat`
contains the experiment scripts, log, checkpoint, report and videos.
Keep it outside Git. The workstation survived the outage. This test
does not establish recovery after supervisor loss, a corrupt checkpoint,
interruption before the first save, or a change of GPU family. The hooks
are experimental. Production provider selection and approvals are unchanged.

### Integrated provider · December 16

The configured TypeScript Colab provider ran Nepali Mark 7 shot 1.13
through the Python bridge with an isolated revision and input authorization
check. The prepared PNG and WAV each matched the original after decoding.
The provider appended its usual no-caption direction. This was a cold
provider test outside the production chapter database. Keep the earlier
matched pair for the Modal timing comparison.

- Both G4 requests returned `NO_RUNTIMES`. Both fallback assignments
  reported NVIDIA A100-SXM4-80GB, 81,920 MiB at 13.1 CU/h.
- The first attempt stopped during setup without a candidate. The precise
  cause was not recorded. Its attempt entry incorrectly reported completion.
  DELETE returned 200 and inventories cleared. The bridge now retries
  transient monitoring reads up to two times and records a hold on monitor
  failure. The regression tests exercise both paths without retrying creation.
- Reserved 0.60 CU for the first attempt before setting the retry ceiling
  to 9.40. At 17:26:18 the workstation verified a 31,443,243-byte step-2
  checkpoint. The same runtime completed both segments. The private output
  matched SHA-256 `5f4c500c9de9f24ffa896e0b53626debf7057cf816e93305e210b7d692d98199`.
  DELETE returned 200 at 17:38:37. Both retry operations were terminal,
  with zero runtimes, zero assignments and 0 CU/h on independent recheck.
- The successful A100 allocation window was 1,258.53 seconds including
  setup, transfer and cleanup. The combined estimate was 0.5659 + 4.5797 =
  5.1456 CU. The immediate balance moved from 188.2403 to 184.7001 CU.
  Balance updates can lag. Retain the larger estimate for this 10 CU budget.
- Local receipt recovery returned the same candidate without another
  allocation. No forced runtime loss in this run. The full decode and
  caption scan passed for 173 frames at 1312 × 704, 25 fps. Video and
  48 kHz AAC start at zero and last 6.920 and 6.892 seconds respectively.
  The take remains held for review. No continuous creative playback review
  or chapter replacement was performed.

Private evidence is under `HeartWordData/revisions/colab-api-20261216-integrated`.
See `verification.json`, `colab-jobs` and
`assets/generated/lip-sync/colab-integrated-113b/candidate.mp4`.

### Runtime reuse · December 16

**Passed.** Using the actual provider with isolated reservations, the
workstation submitted the first two shots from the recorded Modal 1.6
batch in order with the saved PNGs, WAVs and directions. HeartWord adds
its standard no-lettering cue. G4 and the first A100 request returned
`NO_RUNTIMES`. The second A100 request yielded an A100-SXM4-80GB
(81,920 MiB) at 13.1 CU/h. Both reports show process 1772 on the same
runtime. The second shot skipped setup and had its own verified checkpoint.

| Nepali Mark 7 | Colab A100 | Estimated CU | Recorded Modal H100 |
|---|---:|---:|---:|
| 3.07b, cold | 1,654.67 s | 6.0212 | 810.84 s |
| 1.13, warm | 893.08 s | 3.2498 | 432.18 s |
| Total | 42m 28s | 9.2710 | 20m 43s |

Colab intervals span the successful create request, setup, checkpoint
transfer, between-shot validation, downloads and deletion. Including
capacity misses and backoff took 44m 18s from the first G4 request.
Modal intervals use cumulative batch result timestamps, with different
setup, transfer and checkpoint overhead. The earlier app's three shots
cost $2.76752603 over 1,885.15 s. Allocating cost by elapsed time gives
about $1.82 for the first two. At an illustrative $0.10/CU, Colab would
cost $0.93. Keep both estimates separate from actual invoices.

The first checkpoint took 30 s to fetch. The second used bounded parallel
downloads and took 45 s. No transfer speedup established. During the run,
the remote fallback shutdown was adjusted from 18:57:40 to 18:58:35
using the measured allocation start and retaining the 0.5 CU cleanup
reserve. The local monitor stayed active with its original limit. The
bridge now computes this timing at launch. Deletion at 18:57:46 returned
HTTP 200. All three operations were terminal. Both inventories were empty
and consumption was 0 CU/h. The immediate balance fell from 183.5942 to
175.1661 CU, a lagging 8.4281 CU. Budget against the higher estimate.

The warm 1.13 allocation interval fell 29% versus the previous standalone
1,258.53 s. Output SHA-256 matched the standalone Colab MP4 exactly.
Both candidates passed decode, speech duration and caption checks (242
and 173 frames). No continuous creative review or production approval.
The private folder `HeartWordData/revisions/colab-api-20261216-reuse`
contains `benchmark.mjs`, `results.json`, job evidence and `Comparison.mp4`.
The latter uses center crops and the original WAVs at the approved lengths.

**Packet.ai.** The [listed rates](https://packet.ai/pricing) for the
80 GB PCIe A100 are $0.79/h Dynamic and $1.29/h Dedicated. The same
42m 28s would cost about $0.56 or $0.91 before any persistent storage.
[Dynamic shares the GPU](https://packet.ai/dynamic-gpu-cloud), so actual
throughput, availability, setup and quality remain unmeasured. Compare
total time and cost per accepted take before changing defaults. Stopping
still incurs charges. Terminate and verify removal.

Packet remains a separate decision. Before any spending, present the
specific test, applicable quote, total maximum including shutdown and
storage, expected media exposure and termination procedure to Dan for
approval. No Packet request is necessary for this review.

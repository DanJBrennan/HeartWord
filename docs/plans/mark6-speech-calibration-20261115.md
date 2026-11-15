# Mark6 retained speech calibration — November15, 2026

Status: code, regression checks and retained offline replay complete; independent
activity reference and any eligible observation-only call remain pending.

Dan authorized this bounded unit from4413f2b. Worktree:
`C:/Users/danbr/.codex/worktrees/mark6-speech-calibration/HeartWord`, branch
`codex/mark6-speech-calibration`. No existing checkpoint was rewritten or merged.

## Product goal and acceptance

PRODUCT_VISION and USER_WORKFLOW require the autonomous pipeline to preserve the
existing heart-language recording and approved canon, with actual source-bound
lip-sync and inspectable failed/unverified checks. CURRENT_GOAL retains the Mark6
recovery hold. This unit fixes false timing rejection, separates signal facts from
model observations and makes any perceptual comparison depend on independent
evidence. It does not replace human Scripture verification or approved Mark5
production behavior, create a new stage or regenerate media.

Acceptance: native frame/sample endpoints survive display rounding; genuine gaps,
missing frames and premature audio-end claims still hold; saved unsupported clears
remain rejected for intended reasons; model claims cannot overwrite measurements;
brief closures/listeners avoid automatic rejection; uncertain or unobservable
evidence and missing linguistic authority remain unverified. Perceptual reliability
requires independent labels with positive and negative controls, not universal holds.

## Implementation and results

- Native rational clock with integer frames and native audio samples, explicit
  `audio_end`/`video_end`, exact coverage and retained conversion provenance.
  Raw display times must actually round from the named coordinates; an unrelated
  early timestamp cannot be extended. Legacy millisecond-only validation remains.
- Code-owned uniform observation windows. Strict observation-only model response:
  mouth/jaw activity, closure, visibility, detail, uncertainty. Additional audio,
  overall-clear or authority fields are rejected. PCM assigns signal states;
  uncertainty holds. The adapter produces no obligation clears or source authority.
- Independent gross audiovisual reference comparison, with positive speaking/rest
  controls and a negative gross mismatch control. Missing reference, unknown labels,
  missing controls or disagreement cannot be called calibrated perception.

The exact retained candidate SHA256 is
`d2be10f93ecab841c045ee90ce1f6d2cecbbd1a27672273b3b883f04f0b7457c`.
It has94frames at24fps; native audio ends at186768/48000samples =3891ms.
Video ends at94/24seconds =3916.666666…ms, displayed as3916.67ms.

Both unchanged raw saved responses were replayed on these exact retained bytes.
The first remains held for missing whole-performance speech evidence and scoped
linguistic authority. Its3false quiet claims were also isolated and rejected using
test-only counterfactual copies, never an approval or production record.

The second response, after explicit native timing conversion in a separate copy,
no longer fails interval/coverage because of the3916.67display. It still fails the
quiet2600–2900ms claim against measured−27.70dBFS (reference−30), plus unsupported
source authority. This is signal contradiction evidence, not phoneme adjudication.

Validation: all1472tests across153files passed (234.35seconds), including17new
calibration tests and all37prior speech-contract/acceptance tests. Server and web
typechecks passed. Full-suite log and offline replay receipts are in the artifact
root below. Historical reopening, encoded candidate holds, transport/package
preservation and normal/producer assembly regression paths remain covered.

## Independent review packet and bounded call

Artifact root:
`C:/Users/danbr/Downloads/HeartWord_Mark6_Calibration_Review_2026-11-15`

`review.html` includes the exact original audiovisual clip,94decoded full PNGs,
94fixed native-pixel mouth crops (x640,y290,300×180), frame stepping, measured RMS
and an initially unverified activity form. No video was re-encoded, enhanced or
generated. The exported JSON is local observation evidence only, not approval.
No expected labels or prior model verdicts are included in the packet.

Dan volunteered to review it; no completed reference has been received at this
stop. The preparation script's first incomplete staging directory,
`C:/Users/danbr/Downloads/HeartWord_Mark6_Calibration_2026-11-15`, is also retained;
it contains only a copied clip from the initial failed plan-coverage assertion.
The bigint comparison was corrected before the delivered packet and full suite.

`scripts/run-mark6-calibration-review.ts` accepts an explicitly supplied completed
reference path. Before any network request it requires the reference binding and
independent watch/listen attestation, adjudicated controls, green current-code
checks and matching packet hashes. It allows at most one observation-only review
with the same gemini-3.6-flash/low/4096 settings and$0.25maximum exposure; no retries.
The request uses the full native AV clip and94indexed fixed crops; reference labels
are withheld. It retains raw response/usage and compares observations to the
reference, without a production DB or acceptance write. Missing prerequisites stop
before inference. This script has not submitted a model request in this unit.

No inference cost, footage, production DB writes, source edits or corrections to
the original film occurred. Basic AV labels will not clear Hatam words/phonemes,
the3unresolved seams or full chapter reliability. No new generation is authorized.

## Preservation and separate Goal Guardian review

`preservation.json` verifies both forensic heads13146d4/82850d5, unchanged QC/canary/
evidence-contract worktrees,3988hashed production working files,16981evidence file
sizes/mtimes, exact expanded untracked status, the frozen snapshot and Mark6film
hashes, prior retained response hashes, first canary files/database and all3Mark5
golden delivery hashes. The second prior repeat was fingerprinted without opening
its database. All implementation and new artifacts stay outside those worktrees.

Dedicated review against PRODUCT_VISION, CURRENT_GOAL, USER_WORKFLOW and NON_GOALS:
the result extends the existing QC stage, retains source and identity authority,
preserves historical reopen behavior and introduces no new workflow signature,
language inference, provider migration or production stage. The canary can prove
safe rejection while perception remains unverified; that distinction is explicit.
The unit stops at the independent reference handoff rather than manufacturing
ground truth or certifying unsupported speech/source correctness.

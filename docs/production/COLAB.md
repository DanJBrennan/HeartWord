# Colab LongCat 1.6

Choose **Colab LongCat 1.6 · G4 then A100 80 GB** under **Lip-sync provider**
in chapter preparation. Enter a compute-unit (CU) limit for this run.
The server default remains Modal H100. Changing projects resets the choice.
A new run has its own limit. Reusing the same number authorizes another
run up to that amount. Colab is for approved single-speaker shots only.

### Multiple shots

Select Colab once for a chapter run. Two or more pending speaking shots
share a runtime automatically. HeartWord prepares the batch on the workstation,
then sends one authorized shot at a time. There is no idle GPU between runs.
The second shot skips installation, model download and model initialization.
Keep the workstation running until shutdown is confirmed.

Each shot retains its own reservation and review decision. The bridge checks
the preceding candidate and asks HeartWord to revalidate the next input
before transfer. A caption warning, stale authorization or insufficient
remaining budget ends the batch. Previously completed candidates are retained
for review. If a runtime is lost, only the current shot may resume from its
verified checkpoint. A later run cannot claim the old assignment.

In each `colab.json`, `limitCU` identifies the shared ceiling. `availableCU`
records how much was left before dispatch. Sum the incremental `estimatedCU`
values and compare with the change from the first balance to the last.
The `reused` flag on a successful attempt and the same runtime identifier
indicate reuse. The remote `HW model ready` event in each `report.json`
includes the process ID. A matching ID on the same assignment confirms
that the model process survived the handoff.

## Set up the workstation

The optional Python bridge uses the [Colab API](https://developers.google.com/colab/api/reference/rest)
and the [Google CLI](https://github.com/googlecolab/google-colab-cli) client.
Use a Google account with prepaid Colab units and an enabled quota project.
The project is sent explicitly on every public API call. Browser sign-in
is independent of Cloud SDK application defaults.

The test workstation already has the isolated Python environment below and
the verified LongCat source archive. On another Windows machine, run these
commands from the repository root. The archive is checked against a pinned
SHA-256 before use. No runtime is created during setup.

```powershell
$venv = Join-Path $HOME 'HeartWordData/tools/colab-cli'
python -m venv $venv
& "$venv/Scripts/python.exe" -m pip install google-colab-cli==0.8.1 google-auth-oauthlib==1.6.0 filelock
& "$venv/Scripts/python.exe" -B scripts/colab/bridge.py --prepare
```

For sign-in, use the Google tool in that environment. Replace the two
placeholders. Use an account-private location for the refresh credential
outside the checkout, media, backups and synced folders. Treat the file
like a password. Enter credentials only in Google's browser window.

```powershell
$venv = Join-Path $HOME 'HeartWordData/tools/colab-cli'
$env:HEARTWORD_COLAB_PYTHON = "$venv/Scripts/python.exe"
$env:HEARTWORD_COLAB_PROJECT = '<enabled project ID>'
$env:HEARTWORD_COLAB_ACCOUNT = '<Google account email>'
$env:HEARTWORD_COLAB_CREDENTIALS = Join-Path $env:LOCALAPPDATA 'HeartWord/colab/credentials.json'
& "$venv/Scripts/google-oauthlib-tool.exe" --client-secrets "$venv/Lib/site-packages/colab_cli/oauth_config.json" --scope openid --scope https://www.googleapis.com/auth/userinfo.email --scope https://www.googleapis.com/auth/colaboratory --save --credentials $env:HEARTWORD_COLAB_CREDENTIALS
$env:HEARTWORD_RUN_CU = '10'
& $env:HEARTWORD_COLAB_PYTHON -B scripts/colab/bridge.py --check
```

The last command checks the account, remaining balance, compatible
runtime specs, idle inventory and source archive. Its sample CU value
does not authorize a render. Start HeartWord from this shell or configure
the four `HEARTWORD_COLAB_*` settings in the private server environment.
Only the credential **path** belongs in server settings. Remove the
credential when finished if you want fresh sign-in on next use.

## Dispatch and recovery

- The chapter endpoint accepts e.g. `{"lipSyncProvider":"colab","colabLimitCU":10}`.
  All pending shots share the allowance. The CU guard leaves 0.5 CU for
  cleanup and checks a minimum startup window of 330 seconds at 20 CU/h,
  rounding the minimum input up to 2.34 CU. This is a local guard, not a
  quote or a provider-enforced spending cap. Allow enough time for model
  downloads, inference, checkpoint transfer and a possible second cold start.
  See [the shot 1.13 experiment](COMPUTE_REVIEW.md#longcat-16-runtime-loss--december-16).
- Each create requires current production authorization, a unique runtime ID
  and an idempotency key. G4 standard comes first when eligible. On capacity
  failure or an unsuitable assignment, the supervisor checks for shutdown,
  then tries A100 high-memory. A100 must actually report 80 GB. Never upload
  to a 40 GB assignment. Other providers require a separate choice.
- Only the prepared reference PNG, exact WAV, prompt and verified worker
  files are uploaded. No chapter database or Drive mount. The first segment
  checkpoints after denoising step 2. The local worker verifies the chunks
  before acknowledging them. A confirmed lost runtime can be replaced up to
  twice within the remaining allowance. A replacement restores the original
  job's checkpoint and repeats step 3 onward, including any continuation.
  The local supervisor and checkpoint must survive. Loss before checkpoint
  verification, model errors, consent requests or ambiguous shutdown stop work.
- Check `colab-jobs/<reservation>/usage.json` and `events.log` under the
  HeartWord data directory. Keep job bundles and tensor files private.
  For a pending operation inspect its recorded ID and Colab's active
  sessions before another paid action. Only terminate a positively identified
  owned runtime. Uncertain jobs keep their reservation. Rerunning with a
  completed receipt verifies the existing candidate without creating a GPU.
- The candidate, original submission, hashes and `colab.json` are retained under
  `assets/generated/lip-sync/colab-<reservation>`. The run deducts the larger of
  measured balance drop and estimated allocation cost. CU observations can lag.
  The edit history retains native usage separately from the USD ledger.
  Paid voicing and other stages retain their ordinary dollar checks.
  Caption warnings and producer selection still apply.

Run `npm test`, `npm run typecheck` and, in the prepared environment,
`python -B tests/providers/test_colab.py -v`. These tests use simulated
Colab sessions. The archive check uses the local prepared source.

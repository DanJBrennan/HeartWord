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

## Hatam Mark 11 operator queue

This opt-in command runs a private production batch outside the studio UI.
It uses the existing Packet setup, the GPU text encoder and the restricted
Vast key in `~/.config/vastai/vast_api_key`. Use the same local controller
and exclusive provider accounts throughout. Keep automatic top-ups off.
Run from the checkout with the project Node dependencies installed.

Reconcile the Hatam Mark 11 budget in the live HeartWord database first,
including external costs and commitments. Each provider needs a separate
reservation. The queue rejects commitments above $75, preserving $25 of
the $100 film ceiling. Vast estimates include 150 GB allocated disk in the
hourly quote, ten minutes for teardown, 200 GB inbound and 10 GB outbound.
These are accounting bounds. They cannot enforce a provider-side hard cap.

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
  "project": "<Hatam Mark 11 project UUID>",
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

For LTX use `"engine": "ltx"`. The following command **can spend money**.

```powershell
$env:HEARTWORD_MARK11_FALLBACK = '1'
& $env:HEARTWORD_PACKET_PYTHON -m scripts.packet.mark11 run $batchDirectory
```

Packet goes first. A launch conflict with verified absence and zero debit,
a known startup timeout after release, sustained slow progress that projects
a timeout, or the last minute of the rental window can trigger one Vast
attempt. LongCat uses the pinned model and seed 71. LTX retains each request
seed. The controller verifies each closed MP4 against its remote SHA-256.
Only missing media and the common runtime go to the second host.
Review the candidates in `results.json` before import. Rental costs are
already on the film ledger. Do not charge them again on import.

On any hold inspect the provider dashboards and the separate
`<provider>-run-*/` folders. Match lease.json, owner.json, progress.json
when present, receipt.json and the film reservation by rental ID. A release
file alone proves nothing. Confirm shutdown and actual charges, especially
delayed transfer billing. An ambiguous launch, a failed checksum, an unknown
debit or a missing release confirmation stops automation. The full unresolved
reservation remains committed. Do not rename a take to bypass a hold.
Preserve verified files and reconcile before preparing any new work.
Observe the first live handoff. Tests use simulated providers and a temporary
database, with no credentials or rentals.

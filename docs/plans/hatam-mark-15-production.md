# Hatam Mark 15 autonomous production

## Shared production priority for Mark 12 through 15

Dan authorizes concurrent GPU rentals for independent, ready batches across these chapters. Follow [Packet operations](../production/PACKET.md) and the existing chapter authorization. Query cheaper Packet first on each dispatch, including during Vast jobs. Keep the Mac mini supplied with useful work across chapters. Check the shared Mac queue before submitting duplicate work. Use separate lease IDs, watchdogs, receipts and full worst-case chapter reservations. Continue independent work during best-effort wallet reconciliation. Exact allocation of overlapping debits can wait. Keep each chapter ceiling and finishing reserve intact. This supersedes older instructions to serialize rentals for accounting. It does not launch a chapter or grant a new budget.

**Original prelaunch brief.** For work in progress, resume from [Current Goal](CURRENT_GOAL.md) and the latest chapter receipts. The following describes the starting point at preparation. The canon and three new voices are ready. No Hatam Mark 15 project was present at preparation. Audio alignment, source approval, filming and release are outstanding. Deliver a private, editable film of the complete Hatam recording with synchronized English guidance. The proposed $100 chapter ceiling includes $25 for finishing and takes effect only when Dan sends the launch message. The increased Mark 12 ceiling is specific to that production.

## Apply Mark 12 Edit 28 at the next review

Use the [Mark 12 review checks](../USER_WORKFLOW.md#carry-forward-the-mark-12-review) on existing footage and every revision. Log timestamped findings and retest repairs before handoff. In verses 1–5 check the handoffs between the reader, Pilate and Jesus. Preserve the silence after the accusations. Compare the trial and later shots with the approved injury stage for each verse, including the portraits selected for any guide.

Keep a clean master and separate headings for [captioned editions](../design/chapter-publication.md#captioned-editions). Follow the current chapter status and authorizations in [Current Goal](CURRENT_GOAL.md). The original launch text below is for initial activation only. Do not restart an active production or inherit Mark 12 publication permission.

## Launch instructions

Open a new Codex chat in HeartWord with this working tree, including uncommitted ingestion, reference and budget changes. Confirm the same HeartWordData and local canon are accessible. Leave the existing chapters and chats intact. If these terms suit you, paste the following in the new chat.

```text
/goal Create and activate the autonomous Hatam Mark 15 production goal. Read AGENTS.md, docs/plans/CURRENT_GOAL.md and docs/plans/hatam-mark-15-production.md. Begin immediately with the source audit, correct the three missing Hatam passages, then perform and verify the complete audio alignment before casting or generating scenes. Bring me the audited reading and speaker windows for a named alignment decision. Continue independent work during review waits. After approval, carry the chapter through all improvement cycles and verified editable private delivery. I authorize a separate cumulative US$100 ceiling for Mark 15 with $25 of that amount initially reserved for finishing, automatic Vast.ai fallback under the plan and included ElevenLabs credits for approved cast conversions. Use the approved Mark 15 images and voices, including the twelve Jesus continuity references. Carry forward accepted corrections through the latest Mark 14 work. Coordinate shared resources, monitor and verify the first live GPU handoff, and report measured progress. Do not top up accounts, purchase new voices, interrupt another chapter or publish Mark 15.
```

Confirm the active goal in the new thread names Mark 15. Update only its section of [Current Goal](CURRENT_GOAL.md). Report project ID, source checks, alignment findings, first usable shot, first verified handoffs by model, accepted seconds, bottleneck, cost exposure and draft estimate based on measured throughput. On interruption inspect authoritative job state and receipts before resuming.

## Before production

1. Read [repository instructions](../../AGENTS.md), [vision](../PRODUCT_VISION.md), [non-goals](../NON_GOALS.md), [architecture](../ARCHITECTURE.md), [workflow](../USER_WORKFLOW.md), [canon](../design/canonical-characters.md), [QC](../design/automated-quality-control.md) and the relevant stage designs. State the product goal and acceptance criteria before changes. Extend existing stages. Read [Mark 12](hatam-mark-12-production.md), [Mark 13](hatam-mark-13-production.md) and [Mark 14](hatam-mark-14-production.md), checking completed plans if archived. Verify accepted Mark 10 Revision 12, Mark 11 Draft 08, and the latest actual cuts and decisions in chapters 12–14. Recheck at assembly and delivery.
2. Query Hatam / Mark / 15 again. Resume an existing project or create once. Check disk, snapshot and test recovery without overwriting shared work. Use HeartWordData/reviews/hatam-mark15-storyboard-01 with originals, alignment-review and production subfolders. Keep the existing hatam-mark15-canon-01 separate. Record source hashes, versions, IDs and decisions. Use HeartWord's database connection and PERSIST journal mode. Coordinate Windows and Mac work across all active chapters.

## First task · source repair and audio alignment

The verified originals are relative to HeartWordData/assets/source. Rehash them and pin copies before ingestion. Use the non-drama reading. A separate drama MP3 exists.

| Source | SHA-256 |
| --- | --- |
| hatam/text/Mark/Mark 15.docx | 77a807f1ea39e8da1ea024ed663f11f08219ffeed4c03d7397fe1a6f0743219a |
| hatam/audio/Hatam_had_LAI_NT_Non-Drama/B02___15_Markus______HADLAIN1DA.mp3 | 768cbf22ed1e86988e86255c12e9c64740db9b7da43a17674a7f9772967c5a5d |
| english-esv/text/Mark/Mark 15.docx | 833c1bc307e94589114caa350241148d50822dc90adc3ef7dbd9979dae244b5b |

The MP3 reports 606.952 seconds. A preparation decode at 24 kHz stereo yielded 14,566,464 sample frames, **10:06.936**. This is a duration check only. Reconfirm the decoded clock including title, silence, pauses, ambience and tail. Keep original and film clocks separate throughout.

1. **Repair ingestion before aligning.** Inspect the raw DOCX paragraphs independently of the heading parser. At preparation all 47 Hatam verse numbers parsed but three continuations disappeared. Fix [source parsing](../../src/pipeline/ingestion/parse-source-text.ts), add regression tests, check neighboring chapters and run the suite. Preserve the original DOCX and recording. Append each paragraph once to its preceding verse. The two false headings currently appear before verses 3 and 15.

   | Verse | Required continuation | Check |
   | --- | --- | --- |
   | 2 | Yesus buhup “Bit leu nok apaisi dima.” | Reader introduction and Jesus’ answer follow Pilate’s question. |
   | 14 | Lene iba ighyet di kui yam bimbrua ser noni bipai “Apek Noni ei biei salibti hak ug!” | Preserve the second, louder crowd response and its introduction. Keep the first in 13. |
   | 32 | Yo cin di isibut di ipek yok ei biei salibti simiak Yesus cem iba ighyet bicig Noni bu. | Reader describes the two men joining in. Keep it before the next heading. |

2. Reconcile every paragraph, quotation, continuation and word in order. Expect six editorial headings at 1, 6, 16, 21, 33 and 42. Check each by ear. Compare by verse number throughout. Hatam includes bracketed 28. The supplied English ESV contains 46 verses and omits 28. Determine whether 28 is read. Preserve its printed status and document any audio difference. Label the English gap explicitly or use a separately verified, labeled explanatory gloss. Never shift verses 29–47, supply missing speech or invent an ESV quotation.
3. Use existing ingestion and source-listening review. Inspect the local Mark 14 alignment-review scripts for the MMS_FA workflow and Mark 12 production/source-02 for continuation checks. Adapt the methods with fresh Mark 15 paths, hashes and IDs. Never replay a prior chapter's writes or decisions. Preserve untouched audio and a lossless PCM reference. Record model and normalization choices, compare two independent timing estimates with different starting offsets and documented spelling treatment, then map words back to unchanged printed text. Distinguish agreement of two runs of the same model from independent listening.
4. Build word, verse and speaker tables with millisecond and sample boundaries, confidence, discrepancies, role, canon ID, evidence and reasons. Separate narration, quoted speech, group speech, quoted inscriptions, translation glosses and nonverbal cries. Verify every change at 1× with surrounding audio, including first and final syllables, overlaps, effects, breaths and silence. Audit a stratified 10% of remaining lines and all low-confidence spans. Investigate differences over 120 ms, apparent omissions, repeats and pronunciation differences. Follow [alignment guidance](mark-language-mapping.md#when-to-stop-asking-for-alignment-approval). Seek a native listener on unresolved readings. Do not force speech into silence.
5. Produce a private clickable Hatam and English listening guide with complete original audio, timed windows and handles. Save hashes, listening notes, unresolved issues and the proposed speaker map. Ask Dan once for the named whole-reading and window decision with the evidence and exceptions. Portrait and voice approvals cover casting assets only. Apply the decision through the existing source-review stage, verify the applied alignment and receipt against the current source, then authorize downstream casting. Preserve history if a revision becomes necessary.

### Speaker checklist for listening

- Pilate in 2, 4, 9, 12, 14 and **44**. The Hatam prints a direct question in 44 where English reports it indirectly. Jesus answers in 2. Do not fill his silence in 5.
- Distinguish both crowd cries in 13–14, soldiers in 18, passersby in 29–30, chief priests and scribes in 31–32, bystanders in 35 and the person offering the sponge in 36. Use existing approved spokespeople where appropriate and check their voices. Keep the inscription in 26 and the quotation in 28 with the reader unless the recording establishes otherwise.
- In 34 preserve the exact Hatam cry “Eli, Eli, lama sabakhtani.” Audit its explanation separately. Preserve the final cry in 37 and the centurion’s confession in 39. Check Joseph’s request and the centurion’s report in 43–45 for narrated delivery. Avoid a second invented line. Confirm actual windows from audio before assigning any count.

## Approved canon and continuity

Open the [canon gallery](<file:///C:/Users/danbr/AppData/Local/HeartWord/Private%20review/Hatam%20Mark%2015/Canon%2001/Review.html>) and Inventory.json alongside it. Verify 14 identities, 42 images, 12 additional Jesus portraits, approved versions and three ElevenLabs IDs against the live database. Registration evidence is in HeartWordData/reviews/hatam-mark15-canon-01/complete.json. Never rerun registration. The Indonesian voice samples are for casting only. Use the exact approved Hatam segments and preserve the reader, all source joins and independent stems. Verify voice rights, included credits and assignment before conversion.

- Pilate, the centurion and lead Roman soldier have voices. Reuse the second soldier, Barabbas, Simon of Cyrene, the two criminals, Joseph of Arimathea, Nicodemus, Mary Magdalene, Mary mother of James and Joses, Salome and Mary mother of Jesus. Distinguish Simon from Simon the leper and the apostle. Continue the three women named by Mark into chapter 16. Reuse Caiaphas, council, scribes and suitable witnesses. Preserve Papuan casting, period dress and distinct roles.
- Jesus retains his existing identity and voice. Use Inventory.json state IDs and explicit shot pins. Verify each resolved image and hash before generation. J01 council aftermath, J02 hearing, J03 scourging aftermath, J04 purple robe, J05 crown, J06 reed blows, J07 carrying the beam, J08 after Simon takes it, J09 on the cross, J10 cry in darkness, J11 after death, J12 burial. Where verse ranges overlap choose by action order. Maintain the approved graphic injury progression, right cheek swelling, lip cut, blood, dust, crown and clothing changes across angles and distance. The makeup is a reconstruction. Never let these images appear in other chapters. Keep the subject covered and preserve dignity.

## Encounter and parallel review

Read each account in context before staging and again against the export. Document differences, gaps, visual inferences and actual times. Mark controls order, dialogue and emphasis. Parallel material provides visual context where compatible.

| Mark 15 | Compare | Required coverage |
| --- | --- | --- |
| 1–5 | Matthew 27:1–2, 11–14, Luke 23:1–12, John 18:28–38 | Match the end of Mark 14, dawn consultation, binding, transfer, accusation, answer and silence. Show Pilate’s surprise. Keep Luke’s Herod hearing separate. |
| 6–15 | Matthew 27:15–26, Luke 23:13–25, John 18:39–19:16 | Establish prisoners and Barabbas, leaders influencing an active festival crowd, distinct cries, release, scourging and transfer. Preserve Mark’s sequence. Avoid importing Matthew’s handwashing or wife’s message. |
| 16–20 | Matthew 27:27–31, John 19:1–5 | Move inside the headquarters. Show the soldiers, cloak, crown, salute, blows, spitting, mock kneeling, removal of purple and return to his clothes. Tie each effect to its cause. |
| 21–32 | Matthew 27:32–44, Luke 23:26–43, John 19:17–27 | Establish Simon and the weight transfer. John informs the preceding carry. Show Golgotha, refused drink, crucifixion, clothing lots, charge, two men on opposite sides and distinct mockers. Track screen direction, time and witnesses. Do not add Luke’s dialogue. |
| 33–41 | Matthew 27:45–56, Luke 23:44–49, John 19:25–37 | Show darkness, cry, Elijah misunderstanding, sponge on reed, death, curtain tearing top to bottom, centurion facing Jesus and women watching from a distance. Preserve Mark’s order and distinguish John’s closer grouping. |
| 42–47 | Matthew 27:57–61, Luke 23:50–56, John 19:38–42 | Evening before Sabbath. Show Joseph’s courage, Pilate’s inquiry and confirmation, linen, removal, wrapping, rock tomb, stone and the two Marys observing. Nicodemus is visual context from John. End with the tomb closed and record its geography for Mark 16. |

Use Blender blocking where needed for the judgment seat, crowd paths, procession, cross positions, sightlines and tomb entrance. Check support, grip, weight transfer and stone travel. Keep bystanders reacting naturally. Respect the scattered disciples. Do not impose a group of Twelve here.

## Motion, sound and edit

- Direct each take with emotion, listener, trigger, start and end poses, duration, contact and follow-through. Inspect hands, feet, weight, props and consequences in sequence. Apply the Mark 11 continuous lift lesson to the beam handoff, the reed and sponge, lowering the body, wrapping the linen and moving the stone. Reject feints, resets, backtracking, floating props, jitter, frozen extras and synchronized reactions. Compare native and exported movement at 1×. Flag rates outside 0.95–1.05, skipped or repeated frames, interpolation and any slow motion. Prefer fresh coverage. Log rare motivated exceptions.
- Compare every principal with canon at entrance, turns, peak movement and exit, including distant figures. Inspect clothing, hair, age, hands, crowd identity and accessories at master resolution. Check first articulation, final consonants, pauses and every visible non-speaker. Listen across each reader return for leaks, double voices or clipped words.
- Test LongCat 1.6 on representative Hatam phrases. Log actual weights, settings and seeds. Performance direction runs from 1 tender through 2 gentle, 3 conversational, 4 firm and 5 forceful. Verify the worker applies the control. If ineffective, test supported controls, alternate takes or a verified 1.5 route. Check jaw opening, peak vowels and closure against accepted examples for every speaker. Preserve the audio.
- Build 1280 × 720 at 25 fps with a 16-second moving musical opening before the reading. Spot both original cues using [Hatam regional direction](../../src/pipeline/creative-direction/regional-score.ts). Record prompts, hashes and listening checks for Arfak-inspired instrumentation. Keep score, location air, festival movement, cloth, steps and practical impacts separate. Protect speech and avoid invented dialogue.
- After the final phrase hold 12 seconds of moving picture before credits. Ease back from the two women and closed tomb in the evening light. Keep the stone in place and save the final camera position for Mark 16. Preserve the audio tail. Verify both musical entrances, transitions and release by ear and against the isolated stem. Run check_finale in [picture_detail.py](../../scripts/picture_detail.py) with real film times and the aligned score. Check credits and attributions. Repair any failure before packaging.

## Shared resources and spending

1. Check Windows, Mac, queues, disk, balances, provider dashboards and outstanding leases across all chats. Give existing jobs priority. Use idle capacity for independent preparation, tests, audio or assembly. Log Mac results or measured constraints. Coordinate shared file edits and database writes. Never terminate another chapter's job or reuse its project, lease, claim, approval or ledger.
2. Follow [Packet operations](../production/PACKET.md). Verify the shared Mark 15 route in the current checkout. Check the external keyframe handoff and verse-specific portrait selection for Mark 15. Verify and test the existing operator, chapter 15 project guard, spend ledger, recovery, watchdog and fallback before renting. Test wrong-project refusal, simultaneous claims, duplicate submissions, capacity denial, timeouts, uncertain ownership, corrupt results and exhausted funds offline. Run the full suite after changes. Hold only work without verified ownership or adequate reserved funds.
3. Reserve maximum outstanding exposure before dispatch. Count setup, prepaid use, failures, retries, transfers, storage, review and delayed debits once. Track included credits separately. Keep the finishing reserve within the ceiling. Keep every chapter budget and account hold separate. Continue local work if paid capacity closes.
4. Prefer Packet. Monitor the first live LTX and LongCat handoffs from input hashes through worker identity, media return, decode, visual and audio review, receipt, cost and confirmed release. Verify a usable sample before scaling. Measure accepted seconds, queue time, cost per accepted minute, bottleneck and draft ETA.
5. For confirmed capacity refusal, startup timeout or measured deadline risk, reconcile the original rental and confirm its absence by ID before automatic Vast.ai fallback. Send only missing takes with matching settings and fresh IDs. Keep credentials off workers. Verify shutdown protection and data permissions. Diagnose two related failures before retrying. Release idle rentals promptly and verify both dashboards.

## Review and completion

Review each encounter at normal speed with sound and handles. Run a separate Scripture, visual and continuity critique. For every export inspect every shot and speaker change at master resolution and review continuously at 1× with synchronized audio through credits. Record hash, both clocks, evidence, defects, severity and retests. When continuous viewing is unavailable, keep improving with adjoining audio and timed frames and disclose the open check. Never certify playback from a decode or contact sheet.

Use the separate 1–10 issue scale. Record all requested improvements, including graphic injury continuity, and compare each correction against the actual master. Fix all actionable findings, including polish, re-export and review the whole film again. Repeat while required checks fail, any producer correction is actionable or any issue exceeds 5. Preserve rollback points. Stop spending at the authorized ceiling and report remaining work. Avoid unnecessary cycles once the checks pass.

Deliver a private master, synchronized clickable English player and headings, clean motion and handles for language mapping, editable Blender and FCPXML projects, relinkable media, stems, source and speaker tables, decisions, costs, review evidence and portable ZIP. Reopen the package, verify hashes, links, picture, mix, seeking and first and last verses. Report native editor import separately. Confirm all Mark 15 rentals released. Update Current Goal and archive only when complete. Final approval and publication remain separate.

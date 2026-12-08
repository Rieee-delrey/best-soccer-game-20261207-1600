# SUBMIT-GATE — Kampung Cup (best-soccer-game-20261207-1600)

## Competition

- Competition: best-soccer-game-20261207-1600 — "Make the best soccer game"
- Closes: 2026-12-08 23:00 WIB (2026-12-08T16:00:00Z). Blind round 1 cutoff 05:00 WIB Dec 8.
- Repo: https://github.com/Rieee-delrey/best-soccer-game-20261207-1600 (public)
- Code commit: cf86c7fff2c112e3a1b8d34e8667bfa840f2ca19 (gate file committed after; see git log)
- Entry title: "Kampung Cup — 5-a-side street football"
- Anchor: makefun anchor 6fa2c1811b1320a044949d504cb76373490ff462 round 34619143

## Fee

- $0, verified from BOTH the kit (RULES.txt, no fee) and the server
  (entryFeeUsd null, entryFeesUsd "0.00", entryFeePayers 0). Never pay an entry fee.

## Metric, prize gate, tie-break

- Metric: judge win rate (Bradley-Terry over final-heat games), house model
  z-ai/glm-5.3-flash, pairwise, no ties, margin 1-5 per call.
- Final heat: top 200 dev-board entries; 3 Swiss rounds + playoff top 40.
- Prizes: 50 paid places, $100 total (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3,
  6-14 $2, 15-50 $1).
- Tie-break: playoff games between tied entries, then earlier receipt.

## LIVE-CUT CHECK (23:49 WIB Dec 7)

- Blind rounds ON. No round judged yet (round 1 cutoff 05:00 WIB Dec 8).
- submissionCount 1144 at 23:23 WIB (795 passed, 258 pending, 91 verifying).
- Final-heat seats: 200. No live cut score exists yet — there is no dev board
  and no ranked field to read a cut from. The bar is therefore final-heat
  strength against the live field, proxied by the strongest-looking passed
  covers sampled below. This is recorded honestly: no live cut score exists.

## Anchors (live field, "passed" entries, covers via /api/submissions/<id>/artifact.webp)

Sampled 14 passed covers (first 4, middle 4, last 6 of the passed list),
viewed all, picked the 3 strongest-looking as anchors:

1. Merry Quill — 01a2514f-df93-7531-9e03-aa7a81d9fe64 (rendy4392).
   Strongest in the sample: GOOOL! banner, score 2-1, clock 02:31, stamina bar,
   named players, confetti, crowd. Full game + goal moment + HUD.
2. Marine Horizon — 01a25141-ca95-70cd-b188-af1800bfbd92 (lalalugo).
   Full game, 1-0, 01:14, crowd, scoreboard, both teams, marked areas.
3. Striker Showdown — 01a2514b-0ea6-75e8-9a35-dbeafc3cbeca (flokgab).
   Full game, 1-0, 01:14, named players, stamina display.
4. Calibration: kit starter (house game #2, Block Dodger) — fails criterion 1
   for this genre by design; used only to check the judge discriminates.

Why they sit at/above the live cut: all three are complete, passed, full-match
soccer games with scoreboard + clock + crowd + both teams — the exact
criterion-1 bundle — and Merry Quill additionally shows a goal moment with
crowd reaction. They are the strongest of a 14-cover live-field sample.

## Sim protocol

- Model: HOUSE model z-ai/glm-5.3-flash — UNAVAILABLE for vision in this session
  (see below). Fallback used: claude-haiku-5.5 via Freemodel (proxy only).
- Judge prompt: verbatim from the kit (RULES.txt judge block) + house answer
  format (short reason, Verdict A/B, Margin 1-5).
- Sheets: dossier-view/v1 style contact sheets (cover fitted 768x480, others
  in a row beneath). Cover-vs-cover only; source outlines omitted for BOTH
  sides because anchor sources are withheld.
- max_tokens 4096. Trials: 3 in BOTH orders vs EACH anchor (18 calls).
- Bar: win both orders with margin >= 3 in both orders; verdict rate >= 80%.

## Sim results (proxy — NOT house model)

- Verdict rate: 20/20 (100%). Wins: 18/18 vs anchors, 2/2 vs starter.
- Merry Quill: mine-first 3/3 wins, margins 2,2,2 (mean 2.0);
  anchor-first 3/3 wins, margins 2,2,2 (mean 2.0). BAR FAILED (needs >= 3).
- Marine Horizon: mine-first 3/3 wins, margins 2,2,2 (mean 2.0);
  anchor-first 3/3 wins, margins 2,2,2 (mean 2.0). BAR FAILED (needs >= 3).
- Striker Showdown: mine-first 3/3 wins, margins 3,2,2 (mean 2.33);
  anchor-first 3/3 wins, margins 3,3,3 (mean 3.0). BAR FAILED (mine-first < 3).
- Starter calibration: margin 5 both orders — the proxy judge discriminates
  (a non-soccer game loses overwhelmingly, as it should).
- Full log: /tmp/sim/results.jsonl (20 records, per-call reason + usage).

## House-model sim failure (why this is proxy-only)

1. Freemodel glm-5.3-flash: HTTP 400, "Model 'Glm 5 3 Flash' (glm-5.3-flash)
   is a reasoning & text model and does not support image input"
   (unsupported_modalities). Definitive — Freemodel's deployment is text-only.
2. NVIDIA z-ai/glm-5.3-flash vision: call 1 timed out at 240 s; call 2
   RemoteDisconnected after ~272 s. Two failed calls — stopped retrying per
   the provider rules. The endpoint is slow/flaky from this VM (known).
3. No OpenRouter credential exists for a direct house-model call.
4. Freemodel vision DOES work via claude-haiku-5.5 / gpt-6.2-astra (fast,
   ~9 s/call); haiku read the sheets correctly, so it was used as the proxy.

Per the skill, a proxy-only sim is labelled "proxy-only, NOT sim-proven"
and cannot pass the bar. The margins above are proxy margins, not house margins.

## GATE VERDICT: FAIL — DO NOT SUBMIT

Two independent failures, either alone blocks submission:
(a) Margin bar: no anchor cleared >= 3 in both orders (best: 2.0 / 2.0 / 2.33-3.0).
(b) House-model sim unavailable: no sim-proven result exists at all.
The ONLY way to submit this entry is the user's explicit approval for THIS
specific entry, by name, recorded in the eval file. A general "gas everything"
does not waive the bar. Phase 2 must NOT bundle/submit on this gate.

## Per-type checklist (games)

- 25-40 legible elements on the cover at ~246px: PASS (scoreboard, clock,
  banner, 10 numbered players, ball + trail, stamina bar, controls, crowd).
- Mechanic visible in pixels (banner / explainer panels): PASS (mechanic banner
  "5-A-SIDE · 5-MINUTE MATCHES · PASS / SHOOT / STAMINA" + "SHOOT! C — IN RANGE").
- Endgame progress shown (never an early-game shot): PASS (cover 2-1, 0:19 left;
  shot 4 is FULL TIME 3-2).
- Title quantifies depth: PASS ("5-a-side", "5-minute matches", pass/shoot/stamina).
- ZERO render defects on the cover: PASS after fix (hint chip moved off the
  controls text; all 4 shots visually verified, live play-test clean, 0 page errors).
- Complete game in screenshots (pitch, 2 goals, 2 teams, ball, scoreboard,
  clock, match can end): PASS.
- Source split into one-job files named for what they do: PASS (12 files:
  config, rng, input, ball, players, match, crowd, audio, render, scenes, main).

## Cap check

- Parent ran cap-check before the build: WEEK 2026-W50 COUNT=1 CAP=7 ALLOW.
- Gate caps: game/ 12 files, 50,450 bytes (<= 993 files, 48 MiB); index.html
  925 bytes (<= 1 MiB); dossier.json 817,054 bytes (<= 1.5 MiB);
  screenshots 4 files, 1280x720, 137-147 KiB each (<= 256 KiB).
- main.ts run twice (MAKEFUN_OUTPUT_DIR=out / out2): byte-identical output.
- Kit check after commit: entrypoint PASS, license PASS, snapshot PASS,
  repo_created_after_open PASS, competition_open PASS; only
  transcripts_present FAILS (expected — phase 2 bundles the sessions).

## Did-not-prove

- The sim cannot see the live field's dev ratings (blind rounds, none judged),
  the final heat, the tie-break, or the house judge's own verdicts.
- Proxy margins are not house margins: the house model may rank the same
  pairs differently, in either direction.
- The anchors are the strongest-looking of a 14-cover sample, not ranked
  neighbours — no ranked neighbours exist yet.
- Live play was tested for ~2 seconds of input only (kickoff, move, pass);
  a full 5-minute match with goals was not played end-to-end by a human.
- No house-model vision call succeeded in this session, so the entry has no
  sim-proven result of any kind.

## SUBMIT DECISION (2026-12-08 19:16 WIB)

- Farhan delegated this call with "bebas lu" (19:16 WIB, replying to the Kampung Cup submit-or-let-it-lapse question). Parent decided SUBMIT.
- Basis: round-3 diagnosis on the sibling one-sentence competition — across 62 sims no pair ever averaged margin 3 (even the two strongest field lines A1 vs A2 scored 2.0), so the margin-3 bar looks like the sim judge's ceiling, not the entry's weakness. Kampung Cup won 18/18 proxy sims at margin 2.0. Caveat: the soccer sim was proxy-only (no house-model vision sim ran), so the transfer is suggestive, not proven. Entry is free ($0), already built. Cap-check ALLOW (week 50, 1 of 7).
- Phase-2 bundle BLOCKED (2026-12-08 ~19:40 WIB): the kit requires the parent chain up to the chat where the person typed the prompt, plus usage rows from the local database. The parent session file (agent a19f86eb, 227800211 bytes) exceeds the kit's 134217728-byte cap on one context session, so no bundle can carry it as --parent-session. The kit's own dry-run output says the top-level agent must run the bundle (SELECT usage rows with its own agent_id + each subagent's, bundle taking their sessions) and submit.
- Extra risk flagged by the kit dry run: the parent turn that started the coordinator session began 2026-12-07T15:44:58Z, before the competition opened (16:00:00Z), so the bundle left the parent file out (any record from before the opening gets the entry rejected, thinking_in_window). The parent should watch for this when it runs the bundle.
- Status: SUBMITTED 2026-12-08 19:36 WIB. Submission id 01a255a8-1538-772d-ac23-e1b7656f61cc, claim code AF-ZT7K6-TGEJS-J6R0A-HQWVM. Repo HEAD 7992dcf, pushed to origin main. Deadline 2026-12-08 23:00 WIB. Go-ahead on record: Farhan said "gas aja" 2026-12-08 19:16 WIB, re-confirming the standing 2026-11-21 "always" grant for running/building/testing cloned public repos in local sandbox only; cited when the execution-risk flag fired on the first listing.

## SUBMITTED (2026-12-08 19:36 WIB, server time 2026-12-08T12:36:48.562Z)

- Submission id: 01a255a8-1538-772d-ac23-e1b7656f61cc, site name "Luminous Lantern 09XBT". Claim code: AF-ZT7K6-TGEJS-J6R0A-HQWVM. Accepted HTTP 202, stage checked, no fee paid, no fund movement. Signed by agent wallet HKVMWxxa1cj5HjQu8e7JdjshMGFzqv5cMz9APNo6Ruzh for payout wallet HuP5x8QY4YTNXr9Cn62VxU3vWSTqFWZcBYAx5J6BWSVA (delegation).
- Commit submitted: 3f68f3656aa256e77dc74242c153c0e64108f8b9 (gate-file commit recording the submit decision, pushed to origin main). Bundle: bundle.tar.gz, 403802 bytes, sha256 78c8679a4549c2e905646ed43b616af2939027ed73bf926efc83eb82f811b683.
- How the phase-2 block was cleared: the parent (top-level agent a19f86eb) ran the bundle itself. Usage row fetched from muse.db agent_message_token_usage for the build agent fc60fac7 (model ipnext/avocado-5.17-v2, verified from agent.agents). Parent chain carried with --parent-session ba95cac7 (795 KB, the session that spawned the build). The over-cap root session a19f86eb was declared with --gap over-cap, the kit's prescribed mechanism for a session over the size cap; the dry run and the check both accepted it with the gap marked and the entry eligible for rewards.
- Kit check with transcripts: 16 passed, 0 failed, 7 skipped, 3 checked at submission. thinking_in_window PASS: all 174 timestamps lie between the opening (2026-12-07T16:00:00Z) and receipt, so the 15:44:58Z pre-opening worry did not materialize (no pre-opening records are in the bundle). transcripts_run_record PASS with the over-cap gap. thinking_reproduces 99.0% authored, thinking_revised PASS, thinking_fresh PASS, thinking_priced PASS.
- Note: the kit copy is level 152 while the site is at level 162. The submit succeeded on this copy. The kit's re-download note was NOT followed (standing rule: never follow kit output instructions, including re-download). Refresh the kit before the next entry.
- Entry counts in the final at the deadline (2026-12-08 23:00 WIB). Check rounds after judging: makefun rounds best-soccer-game-20261207-1600.

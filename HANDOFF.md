# LUMEN R7 — deeper, denser, cleaner

Game, screenshots and verification commit: `63763f39e90edcc33000d528ee4f6e376bd57994`. The documentation follow-up records this handoff; the final pushed HEAD is available with `git rev-parse HEAD`. No submit or seal was performed.

## What changed

Playable counts are now **12 enemy types, 7 weapons, 16 upgrades and 5 Void Titans**, plus named bounty hunts. The title, feature line, README and index metadata advertise the same actual counts. Existing controls, offline static architecture, seeded randomness, stages, chain/combo and coin-shop rules remain.

- STALKER: rose crescent; fades at distance and reveals/accelerates nearby. BULWARK: bronze shield; slowly turns armored front, which resists direct attacks; flank or chain it. SWARMER: small lime wing; arrives in packs of six. MIRROR: blue overlapping triangles; direct kills produce two smaller children, while chain kills prevent splitting. Children cannot split again. The field guide shows all twelve shapes and behaviors.
- FROST unlocks after wave 10: three-projectile cone, hits slow ordinary movement to 45% for 1.6 seconds. VORTEX unlocks after wave 12: gravity projectiles pull ordinary enemies together within 150px; Titans cannot be pulled. Both work through the existing 1–7 weapon controls.
- CHAIN LIGHTNING: each blast can reach one extra enemy within 130px beyond its radius. SECOND WIND: revive once per run at one heart. GREED: +50% kill coins with fractional carry. OVERDRIVE: double kill-driven NOVA gain at one life. All four are real seeded draft choices.
- CINDER WHEEL at wave 20: moving furnace with turning gapped rings. ECLIPSE CHOIR at wave 25: paired mouths fire converging fans. Five Titans rotate thereafter. All have distinct rendered forms, patterns, rage phases, health bars and names.
- Every wave has one named crowned bounty shard, with double ordinary HP. Its one-time reward is 2,000 × stage score plus ten coins. The bounty arrives after the unchanged seven-Drifter opening. Its hunt notice clears immediately on claim.

Boss bodies are larger. Boss fights now include six-minion reinforcement waves and gapped falling bullet curtains. Shot 2 captures THE MAW at wave 10 during a genuine fight with **46 living enemies, 40 hostile bullets, visible links and active chain blasts**. Capturing it uses ordinary simulation controls, including withholding fire briefly to let the encounter develop; no enemies, scores, currencies or effects are inserted for screenshots.

Risk callouts now discard older values on increase, decay or damage. The cover displays the same real ×4 value in the HUD and notice. CORE BLESSING now states capacity +1, cap four, heal one, and its draft metadata reads `CAPACITY N/4 / HEAL 1`, rather than confusing upgrade ranks with heart capacity. The source still permits a second healing rank at the capacity cap.

The fractured gold heart is more visible during Titan fights; the stage scenery and indigo/gold identity are retained. The expanded guide and seven-slot hotbar fit their existing panels.

## Screenshot states

All four are direct unedited 1280×720 browser captures, personally reviewed at both 1280px and 512px after the final gameplay/render changes. No overlapping banner text, contradictory risk values, combat-text ghosts on transitions, mismatched coins, or selected-weapon discrepancy was found in these reviewed states. Fine detail text remains small when reduced; the principal HUD values, feature counts and screen identities read clearly. This is a bounded visual review, not a claim of universal zero bugs.

| File | Score | Wave / stage | Chain / HITS visible | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 488,810 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/3 | PULSE | 947 | 193,701 |
| screenshots/02-titan.jpg | 1,345,090 | 10 / 2 GOLDEN DEEP | ×6 / 6 | ×1 | 2/3 | NOVA LANCE | 2,823 | 174,351 |
| screenshots/03-draft.jpg | 1,065,510 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×2 | 3/3 | ORBIT | 1,224 | 193,449 |
| screenshots/04-signal-lost.jpg | 1,345,670 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/3 | RAIL | 1,698 | 122,319 |

`shots.json` is authoritative for each capture, including exact boss HP, notices, enemy/bullet counts, draft ownership and inputs' replay state. The cover earned twelve grazes to reach ×4; it did not assign the multiplier. The draft shows TWIN SHOT owned 1/max 3, DASH CHARGE owned 0/max 2, GREED owned 0/max 1. Shop: BOMB 15 QUEUED, SHIELD 15 BUY, SLOW-TIME 40 BUY, MAGNET 75 BUY, EXTRA LIFE 150 BUY. At three lives and capacity three, buying EXTRA LIFE is valid because it expands capacity toward four. Game over records seven cleared waves, 352 kills, max chain ×16, best risk ×4, one Titan and DRIFTER as cause.

## Verification

- **32 simulation checks pass.** They cover the previous 24 checks plus actual content counts, new enemy behaviors, mirror split prevention, Frost/Vortex effects, Lightning/Greed, Second Wind/Overdrive, risk callout consistency and one-time bounty rewards. Titan rotation/pattern tests cover waves 5, 10, 15, 20, 25 and 30.
- **Chrome integration passes:** first loop victory at wave 10, continued ordinary replay defeats all five Titans through wave 25, separate genuine loss, instant R restart, move/aim/fire/dash, pause/help tabs, late weapon keys 6/7, shop keyboard/mouse purchases, duplicate rejection and activation. The first aimed shot still yields seven kills, seven HITS and visible chain links by 2.05 simulated seconds. Zero JS errors and zero external requests.
- **All seven weapons clear 12/12 matched trials**, waves 9–12 across three seeds, same strong upgrades/controller, no NOVA ability. Mean seconds: PULSE 16.77, SPREAD 19.33, RAIL 17.26, ORBIT 19.79, NOVA LANCE 19.24, FROST 21.98, VORTEX 18.47. Maximum/minimum mean ratio is about 1.31. No lives lost in this upgraded fixture; these results do not prove human or unupgraded balance. Frost trades clear speed for control.
- Two fresh absolute-path entrypoint runs from `/tmp`, each into an empty output directory, exit zero and match every output file byte for byte. Actual `cmp` confirms equality with a fresh `buildDossier`; no post-processing. Vendor library unchanged.
- Dossier **1,038,064 bytes**; source **122,489 bytes**, 19 files; dossier text **123,662 bytes / 163,840 cap**, with every source included.
- Fresh supplied level-92 kit: **ok:true, 14 passing checks, zero failed**. Server-only checks remain for submission. The CLI warns that the server rebuilt its CLI at the same level since this supplied copy was downloaded; local validation still passes. Built-in transcript redaction ran; local gitleaks is unavailable.

Economy remains generous: the no-shop replay banks 39 coins after wave 1, 237 after wave 2, 881 after wave 5 and 1,235 after wave 6. Bounty coins and the optional GREED upgrade add income; approved shop prices and the underlying kill/diamond/wave formulas are unchanged this round. The shop interaction test correctly buys a 150-coin life when starting at three lives, then rejects a duplicate at four.

## Title and transcript handoff

The fresh CLI supports **`submit --title "LUMEN: Chain the Void"`**. Use this on the parent's next approved submission to replace the generated board name “Immense Palette”. No dossier key should be added or edited for this. No submission has been made here.

Transcript bundle: `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, explicitly rebuilt with `--no-discover` and only this complete Codex rollout:
`/home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`.
No Muse sessions, fabricated resumed files or edited recordings are included. The kit parses one recorded Codex session. Authorship passes both required thresholds; main.ts retains its agent-authored lines.

## Honest assessment

**OPINI: approximately 65% chance of top 10**, subjective and uncalibrated. More real build choices, new enemy interactions, five Titans and a much denser boss shot improve the prior entry, but do not establish a five-point judge gain against the moving field. I cannot honestly promise top 10 or infer it from a passing kit check.

Remaining weaknesses: the arena-shooter foundation remains familiar; large chains can visually dominate the remaining enemies; the boss action clusters toward one side; small guide/detail text loses readability in very small contact-sheet cells; late coin income remains generous; balance evidence is mainly deterministic bots with strong upgrades. The four submitted shots emphasize stages 2 and the first two Titans, so later content is proven by tests/source and the guide rather than an extra screenshot. Parent should inspect the final contact sheet independently before any approved submission.

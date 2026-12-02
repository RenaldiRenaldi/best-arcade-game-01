# LUMEN R9 — surgical polish

Game/screenshot commit: `19e971d50a257a71ee4b2c5b702b8e4ed88335bd`. The final documentation commit follows it; `git rev-parse HEAD` identifies the complete snapshot. No submit or seal was performed.

## Requested defects and fixes

1. **Clipped footer:** feature text is now 22px at y=703, with the control hints raised to y=685. Actual browser glyph bounds are x=214.88–1065.45, y=694.06–709.06 on the 1280×720 frame: more than ten pixels of bottom clearance. A rendered regression checks this on title, play, draft, loss, victory, guide and pause.
2. **Life-cap contradiction:** one `LIFE_CAP = 4` constant now governs starting capacity, shop limits and Core Blessing healing/copy. Start remains three lives, displayed as 3/4 with four heart slots. EXTRA LIFE restores one up to four. Core Blessing restores one up to four; its two ranks are healing picks, not additional capacity. Boss recovery can now refill the fourth slot without first buying a capacity upgrade. This is the necessary behavioral consequence of choosing a fixed cap; no prices, coin formulas, enemies, stages or chain rules changed. README and accessibility copy agree; the latter also had obsolete feature counts and now lists the true 12/7/16/5.
3. **Placeholder-looking loss text:** replaced ENTER TITLE with “THE LAST STAR WAITS. IGNITE ANOTHER CHAIN.”
4. **Empty loss background:** slightly reduced the battlefield dimming and added faint amber fractured-core afterglows beside the panel. Actual defeated-run remnants remain visible, while score, cause, statistics and restart stay clear.
5. **Risk and boss recheck:** the cover pill and risk notice both show genuine ×4. The new boss capture is an active THE MAW fight with 8 living enemies, 46 hostile bullets, 3 visible chain links and 4 active blasts; left/center/right object counts are 13/24/17. THE MAW has 89.33/155 HP. Both captures come from real seeded input replay, with no assigned scores or fabricated effects.

## Screenshot states

All four were recaptured directly from the fixed browser build and personally viewed at native 1280×720 and resized 512×288. No clipped footer, touching callout text, transition text ghost, contradictory life cap, stale risk value or selected-weapon mismatch was found in these reviewed images. Principal HUD, chain and feature labels read at 512px; tiny controls and explanatory copy remain smaller than the main labels.

| File | Score | Wave / stage | Chain / HITS shown | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/4 | PULSE | 452 | 204,259 |
| screenshots/02-titan.jpg | 1,731,360 | 10 / 2 GOLDEN DEEP | ×4 / 4 | ×1 | 1/4 | NOVA LANCE | 726 | 191,809 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 3/4 | ORBIT | 466 | 200,505 |
| screenshots/04-signal-lost.jpg | 1,397,455 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/4 | RAIL | 532 | 132,954 |

Draft: TWIN SHOT owned 1/max 3, DASH CHARGE owned 0/max 2, GREED owned 0/max 1. BOMB 15 is queued; SHIELD 15, SLOW-TIME 40, MAGNET 75 and EXTRA LIFE 150 are buyable at 466 coins and 3/4 lives. Loss: 7 waves cleared, 355 kills, best chain ×16, best risk ×4, one Titan, cause SNIPER BOLT.

## Fresh verification

- Simulation suite: **36/36**, including shared cap/healing regression and the unchanged seven-Drifter opening.
- Rendered UI regression (`node tools/ui-polish-tests.mjs` with game served on port 8080): **7/7 screens**, actual /4 life text, matching shop and blessing cap, no ENTER TITLE string and safe measured footer bounds. Zero JS errors.
- Browser integration: **passed** win, loss, R restart, movement/fire/dash, pause/resume, field guide, all four consumable purchases/duplicate rejection/activation, and full-life purchase rejection. First shot: seven kills with visible links in **2.05 seconds**. Won wave 10; continued through all five Titans to wave 25. Zero JS errors and zero external game requests.
- Weapon regression: **all seven weapons clear 12/12 matched trials**. Mean times 17.64–22.16s; no balance or acceptance threshold changes. The existing livesLost statistic is a net life delta, so negative values include boss healing.
- Economy unchanged: no-shop banks after waves 1/2/5/6 remain **39 / 237 / 436 / 488**. At full life, browser shop spending is 488→343 for the four consumables; EXTRA LIFE is correctly blocked.
- Determinism: **two absolute-entry runs from /tmp with fresh empty output directories, exit 0, byte-identical output manifests**. Both dossier files match fresh `buildDossier` output via byte comparison and `cmp`; no post-processing.
- Dossier **1,100,975 bytes**, text **125,589 / 163,840 bytes**, 19 game source files totaling **124,415 bytes**. All four screenshots are 1280×720 JPEG and below 256 KiB.
- Required **fresh3 level-92 kit: ok:true, zero failures** using the explicit complete rollout bundle and `--worktree`. The CLI now warns that the server is level 93. This does not certify level-93 server acceptance. Gitleaks is unavailable; bundle redaction used built-in rules.
- Transcript bundle: `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, `--no-discover`, only the complete Codex rollout `rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`. This resumed work appends to that same file; there is no distinct resumed rollout to include twice. No Muse sessions. Authorship check passes, but notes absent historical lines; it is not a claim that every line was attributed.

## Honest assessment

**OPINI: approximately 55% top-50, below 80%.** This is a subjective estimate, not a calibrated forecast or a promise. The supplied latest result (#103, 68.25%) is stronger evidence than previous optimistic handoffs. These fixes improve visible finish and numerical consistency; they cannot establish a five-point judge-score gain. The familiar arena foundation, crowded large-chain score feedback and small explanatory copy in secondary contact-sheet cells remain weaknesses. Scripted success is not a substitute for broad human playtesting. No new visible defect was found in the eight required image inspections, but “zero flaws” cannot be guaranteed.

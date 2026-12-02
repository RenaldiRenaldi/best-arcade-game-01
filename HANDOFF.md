# LUMEN R13 — spectacle search and pitch-flow check

Capture/tool commit: `da886f13aaec522a5f693a114ad0013e0220fb51` (following initial search commit `9c8ae14`). The following documentation commit records the verified result; `git rev-parse HEAD` identifies the complete pushed snapshot. No submit or seal was performed.

## What changed, and what did not improve

- **NOVA-preferred boss capture:** tools/playtest.mjs now tries 36 deterministic, genuinely earned NOVA detonations before the existing centered/dense MAW search. It varies the firing delay and equipped weapon through real simulation controls. No score, enemy, boss, charge, damage or renderer state is staged.
- **Explicit fallback used:** none of those 36 attempts retained the existing density while the NOVA ring remained visibly inside the arena. Across 288 visible-ring frames, hostile bullets peaked at six, versus the required 30. NOVA immediately clears hostile bullets and kills active ordinary enemies; its rapidly expanding ring soon leaves the arena. This search is not proof no possible timing exists, but it found no acceptable NOVA capture. As requested, NOVA was relaxed first, preserving the centered MAW, density and readable frame.
- The chosen fallback has nine living enemies, 48 hostile bullets, three links, three active chain blasts and left/center/right coverage of 24/16/16. THE MAW is at x=518.56/y=408.80 with 131/155 HP. No NOVA ring is shown. Search aggregates are recorded in shots.json; the complete per-attempt trace is in the browser test log.
- **README flow checked first:** ran main.ts into a fresh empty output directory and searched dossier.text for README.md and the distinctive README phrases “Let the void gather, ignite one shard” and “You are LUMEN, a cyan spark defending”. All were absent. main.ts packages game/ and screenshots/, not root README.md. Per the task, README editing was skipped entirely.
- **All four screenshots were recaptured.** Their bytes match R12: no visual improvement is claimed. Only capture tooling, its generated capture manifest, verification output and this handoff changed. Production game sources, gameplay, economy, stages, onboarding and rendering remain untouched.

## Screenshot states and visual review

Personally viewed each direct browser capture at 1280×720 and each 512×288 reduction. No clipped footer, overlapping callout text, contradictory risk, heart-cap inconsistency, stale title placeholder or weapon mismatch was found. The five-label cover cap remains intact; THE MAW remains distinct from the amber heart. Key labels and values read at 512px, though supporting detail becomes weaker below that scale. No claim of absolute zero flaws is made.

| File | Score | Wave / stage | Chain / HITS shown | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/4 | PULSE | 452 | 197,414 |
| screenshots/02-titan.jpg | 1,685,250 | 10 / 2 GOLDEN DEEP | ×3 / 3 | ×1 | 2/4 | PULSE | 720 | 180,993 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 3/4 | ORBIT | 466 | 219,493 |
| screenshots/04-signal-lost.jpg | 1,397,455 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/4 | RAIL | 532 | 145,099 |

Draft: TWIN SHOT 1/3, DASH CHARGE 0/2, GREED 0/1; BOMB 15 queued, SHIELD 15 / SLOW-TIME 40 / MAGNET 75 / EXTRA LIFE 150. Life cap remains four, with three starting lives. Loss: seven waves cleared, 355 kills, maximum chain ×16, best risk ×4, one Titan, cause SNIPER BOLT. HUD values match shots.json.

## Fresh verification

- **37 simulation checks pass**, including the draw-only label-cap score/coin payout regression and four-heart-cap checks.
- **Browser integration passes:** win, loss, instant R restart, movement/fire/dash, pause, guide, shop purchases/duplicates/full-life block and next-wave effect activation. First-shot seven-kill linked onboarding takes 2.05 seconds. Wave-10 win continues through all five Titans to wave 25. Zero JS errors; zero external game requests. Browser integration and output verification ran again after making capture diagnostics concise; screenshots remain identical.
- **Seven-screen UI checks pass:** play/draft/over copy minimum 18px; 240 upgrade and 80 shop glyph-bound checks; three card pointer checks. Footer bottom is y=709.06, safely within 720px.
- **Deterministic output passes:** two absolute-entry runs from /tmp into empty directories; byte-identical manifests; generated dossier equals fresh buildDossier output, including cmp. No dossier post-processing.
- **Dossier:** 1,119,528 bytes; text **126,167 / 163,840 bytes**. Nineteen source files total 124,993 bytes. All four screenshots are 1280×720 JPEG, under 256 KiB.
- **Fresh3 kit: ok:true, 14 passed checks, zero failures.** Initial check failed when verbose generated per-attempt capture records took unwritten lines to 40.5%; keeping full diagnostics in the test log and concise aggregates in the capture manifest resolved that failure. No production code was rewritten or reformatted for authorship credit.
- Kit level 92 still trails server level 93; no redownload. Gitleaks is unavailable, so built-in transcript redaction was used. Historical absent-line notes remain; local success does not guarantee server acceptance or a grade.
- **Transcript bundle:** `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, rebuilt with the explicit complete Codex rollout and --no-discover. Original and resumed turns share `/home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`; no distinct resumed rollout exists to duplicate. No Muse sessions included.

## Honest OPINI

**Approximately 70% top-50, still below 80%, unchanged from R12.** Neither proposed lever produced a visible or judge-facing pitch change: the NOVA search selected the authorized fallback, and README text does not enter the dossier. Raising the estimate because a tool search finished would be unjustified. The familiar arena foundation, busy chain spectacle and loss of secondary detail in tiny contact-sheet cells remain weaknesses. This round is verified tooling and evidence, not a claimed ranking improvement. Parent verification and any submission decision remain outstanding.

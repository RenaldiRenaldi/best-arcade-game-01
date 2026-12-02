# LUMEN R10 — clean drama

Game/screenshot commit: `2081ee37abd67b68a3a9176d14f6b406f0e56b04`. The documentation follow-up records these verified results; final pushed snapshot is available with `git rev-parse HEAD`. No submit or seal was performed.

## Changes within the requested scope

**Five score labels, draw-only.** `visibleCombatLabels` filters obscured labels, protects the player/callout/heart zones, ranks awards by amount with a recency weight and draws at most five. It sorts a temporary view, never the simulation array, and does not consume labels, change their lifetime or alter score/coin awards. The cover retains its genuine 685,785 score, 452 coins, risk ×4 and 16-hit chain; only five awards are drawn instead of the previous wall of numbers. The heart and cyan player remain clear.
**THE MAW is the subject.** The capture search uses ordinary seeded movement, aiming, firing and weapon selection. It now requires the boss near the center, separated from the player and heart, with at least six living enemies, 30 hostile shots, visible links and three to seven active blasts. It stopped at x=518.56, y=408.80: nine living enemies, 48 hostile shots, three links and three blasts, with left/center/right object counts 24/16/16. Boss HP is 131/155. The shot contains two floating awards and readable MIRROR/SWARMER silhouettes. No boss size, HP, path, pattern, damage, spawn or gameplay state is assigned for the picture.
The first stricter capture search found no suitable frame and failed closed; it did not save an invalid boss image. The final search retains density while allowing the genuine central crossing. Draft and loss were recaptured and are byte-identical to R9: no layout or styling changes there. Only game/render.js changes production behavior, and that behavior is visual selection. No economy, progression, onboarding, life-cap or chain rules changed.

## Final screenshot states

All four are direct 1280×720 JPEG browser captures under 256 KiB. Each was personally inspected at native size and at 512×288; the final replacement boss image was inspected again at both sizes. Draft and loss match the already-inspected recaptures byte for byte. The cover reads as CHAIN ×16 + 16 HITS + a clear heart and player with five separated awards. The central green Maw and its long tail read instantly in the boss shot. No clipped footer, overlapping callout, ghost text, mismatched risk/life count or selected weapon was found in these reviewed images.

| File | Score | Wave / stage | Chain / HITS shown | Risk | Lives | Weapon | Coins | Labels drawn | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/4 | PULSE | 452 | 5 | 198,852 |
| screenshots/02-titan.jpg | 1,685,250 | 10 / 2 GOLDEN DEEP | ×3 / 3 | ×1 | 2/4 | PULSE | 720 | 2 | 180,564 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 3/4 | ORBIT | 466 | 0 | 200,505 |
| screenshots/04-signal-lost.jpg | 1,397,455 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/4 | RAIL | 532 | 0 | 132,954 |

Draft: TWIN SHOT owned 1/max 3, DASH CHARGE 0/2, GREED 0/1; BOMB 15 queued. SHIELD 15, SLOW-TIME 40, MAGNET 75 and EXTRA LIFE 150 are buyable with 466 coins and 3/4 hearts. Loss: 7 cleared waves, 355 kills, best chain ×16, best risk ×4, one Titan; cause SNIPER BOLT. The shared four-heart cap, three starting lives, finished loss tagline and unclipped feature footer remain intact.

## Fresh verification

- **37 simulation checks passed**: previous 36 plus a regression comparing identical kill sequences with/without repeated draw selection. Every score, coin payout, kill statistic and label remains identical; at most five labels are selected, and no combat labels are selected on transitions.
- **Browser integration passed**: win, loss, immediate R restart, movement/fire/dash, pause, field guide, shop purchases/duplicates/full-life blocking and next-wave effect activation. First real shot chains seven kills with links in 2.05 seconds. Won wave 10 and continued through all five Titans to wave 25. Zero JS errors; zero external game requests.
- **Rendered polish regression passed on seven screens**: matching four-heart cap, shop/blessing copy, no placeholder and measured footer inside the frame. Footer glyphs end at y=709.06 in a 720px frame.
- **Deterministic output passed**: two absolute-path entry runs from /tmp into fresh empty directories, exit 0, byte-identical complete output manifests. Dossier is byte-identical to fresh `buildDossier` output, including `cmp`; never post-processed.
- **Dossier:** 1,079,353 bytes; **text 126,166 / 163,840 bytes**; game source 124,992 bytes across 19 files.
- **Required fresh3 kit check: ok:true, zero failures.** Level 92 now warns the server is level 93; no kit download was performed. Gitleaks is unavailable, so transcript redaction used built-in rules. Authorship checks pass but note historical absent lines; this is not full per-line attribution or a server-acceptance guarantee.
- **Economy unchanged:** no-shop bank after waves 1/2/5/6 remains 39/237/436/488. Prices remain 15/15/40/75/150. The render cap never changes score or currencies.
- **Transcript bundle:** `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, explicit complete Codex rollout with `--no-discover`. The original and resumed turns append to the same `rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`; no second resumed file exists to include separately. No Muse sessions.

## Honest assessment

**OPINI: approximately 65% top-50, still below 80%.** This is a subjective estimate rather than a calibrated forecast. The cleaner cover and central boss improve immediate visual hierarchy, but the supplied latest rank #103 remains the strongest outcome evidence. I cannot honestly infer an above-80% paid-zone chance from render-only changes. The familiar arena foundation and small draft/shop explanatory copy in secondary contact-sheet cells remain limits; numerous blast rings can still make peak combat busy. Those remaining effects and screen layouts were intentionally kept within the authorized scope. No new visible defect was found in the reviewed shots, but zero flaws and a ranking recovery cannot be guaranteed.

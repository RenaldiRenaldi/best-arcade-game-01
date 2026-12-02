# LUMEN R8 — spread, bigger, gold, tighter

Verified game/screenshot commit: `1adc7763d80ed6290b33b29eda377ac9f5afc900`. The documentation follow-up records these results; `git rev-parse HEAD` gives the final pushed snapshot. No submit or seal was performed.

## The four requested fixes

**Spread boss action.** THE MAW now telegraphs diagonal crossings between opposite arena ends, rather than continually chasing the same player-side cluster. Crossings run at 240px/s, with a slower settling phase. Its longer visible tail retains shared health; both projectiles and ORBIT blades damage that existing hitbox, with the same blade cooldown. All Titans receive six-minion reinforcements from rotating positions across all four arena edges. Gapped curtains alternate between paired vertical and paired horizontal edges. No Titan HP, weapon damage or shop price was changed.

The final boss capture is a live wave-10 THE MAW fight: HP 131/155, eight living enemies, 48 hostile bullets, four links and four active blast objects. Left/center/right object counts are 24/15/16. MIRROR's overlapping blue triangles are plainly visible on the left, and SWARMER's six lime wings on the right. The player is visible above the heart, below the callouts, with PULSE selected in both HUD and hotbar. The capture controller searches real firing/weapon timings and rejects dead, inactive-chain or poorly spread states. No gameplay numbers, spawns or effects are assigned for pictures.

**Bigger important text.** Wave numerals grow 32→38px, score 38→42px (with long-score fitting), life count 19→26px, CHAIN callout 27→34px, boss name 17→25px, feature footer 20→25px and draft titles 18→22–25px. The weapon name is larger and on a separate line from dash icons, including upgraded dash capacity. Labels close to the player are suppressed so the cyan spark remains findable. Existing callout/number separation and transition clearing remain intact.

**Indigo and gold identity.** The fractured amber heart grows from 1.45× to 1.8× base scale and remains more visible during Titans. It draws after blast effects but before all combat objects, preserving the landmark without hiding enemies, shots or the player. GOLDEN DEEP's outer field is deeper indigo, retaining its gold clouds and filigree. HUD hearts, weapon readout and NOVA accents are warm gold; the magenta HITS burst remains the combo accent. The two new enemy types above are visible in the actual boss shot, rather than only advertised.

**Tighter late drops.** Waves 1–2 remain unchanged. Kill and diamond drop values are multiplied by 0.2 in waves 3–5 and 0.1 from wave 6, using deterministic fractional carry; GREED still boosts kill coins by 50%. Wave-clear +5, stage-clear +20 and bounty +10 remain fixed. Shop prices remain 15/15/40/75/150. Score and NOVA gain are unchanged.

| No-shop bank | R7 | R8 |
| --- | ---: | ---: |
| After wave 1 | 39 | 39 |
| After wave 2 | 237 | 237 |
| After wave 5 | 881 | 436 |
| After wave 6 | 1,235 | 488 |

The ordinary replay earns 58/60/81/52 additional coins during waves 3/4/5/6. A full five-item shop costs 295; late income no longer replenishes that every wave. A 150-coin life takes several ordinary later waves of saving, while 15-coin utility remains usable. The browser buys all four consumables and a life at the wave-6 draft: 488→193 coins, unchanged score, three→four lives. The economy still permits accumulated savings; it is tighter, not a claim of perfect human balance. Screenshot banks differ from this no-shop benchmark because they use separate real input sequences.

## Final screenshot states

All four are direct unedited 1280×720 JPEG browser captures. Every final shot was inspected at 1280px and at both 512px and 480px; a simulated 768px-wide contact sheet with the three 256px secondary cells was also inspected. Principal score/wave/life values, CHAIN/HITS, boss identity, upgrade names and feature counts read at 480–512px. Small explanatory text cannot all remain legible in the much smaller secondary contact-sheet cells; this is still a practical limit. No contradictory numbers, overlapping callout text, transition ghosts or selected-weapon mismatch was found in the final reviewed states.

| File | Score | Wave / stage | Chain / HITS | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 2/3 | PULSE | 452 | 205,667 |
| screenshots/02-titan.jpg | 1,685,970 | 10 / 2 GOLDEN DEEP | ×4 / 4 | ×1 | 1/3 | PULSE | 720 | 185,475 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 2/3 | ORBIT | 466 | 201,484 |
| screenshots/04-signal-lost.jpg | 1,395,355 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/3 | RAIL | 530 | 124,860 |

The cover earns its actual ×4 risk through grazing (19 grazes in its replay), rather than assigning it. The draft shows TWIN SHOT owned 1/max 3, DASH CHARGE owned 0/max 2 and GREED owned 0/max 1. BOMB 15 is QUEUED; SHIELD 15, SLOW-TIME 40, MAGNET 75 and EXTRA LIFE 150 correctly show BUY. Game over reports seven cleared waves, 350 kills, max chain ×16, best risk ×4, one Titan and DRIFTER as fatal cause. Exact underlying state, new-enemy positions and left/center/right coverage are in `shots.json`.

Review aids: `/tmp/lumen-r8-review-512.png`, `/tmp/lumen-r8-review-480.png`, `/tmp/lumen-r8-contact.jpg`. Only the four direct JPEG captures go in the dossier.

## Verification

- **35 simulation checks pass:** all previous 32, plus unchanged early/scaled late currency, full-width Maw crossings/four-edge escorts/curtains, and shared-tail ORBIT damage/cooldown. One-shot onboarding still produces seven kills, seven HITS and chain links by 2.05 simulated seconds.
- **Browser integration passes:** wave-10 victory, continuation defeats all five Titans through wave 25, separate genuine loss, instant restart, movement/aim/fire/dash, pause/help, keys 6/7, shop purchases/duplicates/activation. Zero JavaScript errors and zero external requests. All 12 enemies, seven weapons, 16 upgrades, five Titans and bounties remain.
- **Seven-weapon benchmark passes, all 12/12 clears.** Mean seconds: PULSE 17.64, SPREAD 19.44, RAIL 18.17, ORBIT 22.16, NOVA LANCE 20.74, FROST 21.57, VORTEX 19.13. Slowest/fastest ratio ≈1.26, within the unchanged 1.35 assertion; zero lives lost in this strongly upgraded fixture. The first spread-Maw version failed the timing guard (ORBIT 27.09s, ratio 1.56); slower crossings and accepting blades on the existing tail hitbox fixed that regression without relaxing the assertion or changing weapon damage.
- **Deterministic output passes:** two absolute-path runs from `/tmp` into empty directories, zero exit status and identical output bytes. Actual `cmp` confirms a fresh `buildDossier` match. No post-processing; vendor file also matches fresh2's starter byte for byte.
- Dossier **1,084,141 bytes**; game source **123,653 bytes**, 19 source files; dossier text **124,827 / 163,840 bytes**, all sources included. All four images are below 256 KiB.
- **Fresh2 kit: ok:true, 14 passes, zero failed.** Supplied path: `/home/hatch/workspace/makefun/best-arcade-game/kit-fresh2/best-arcade-game-20261201-2000-kit`. Server-only checks remain. The server has again rebuilt its CLI at the same level 92 since this supplied copy was downloaded; the local check reports that warning but passes. Local gitleaks is unavailable; built-in redaction ran.

## Submission handoff and assessment

Transcript bundle: `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, rebuilt with `--no-discover` and only the complete recorded Codex rollout `/home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`. No Muse sessions or fabricated resumed recordings. Main.ts retains authored lines. The fresh-kit transcript checks pass.

Parent's next approved submission should retain `--title "LUMEN: Chain the Void"`; the CLI supports this title flag. Do not add a title key to dossier.json. This work does not submit or seal.

**Honest OPINI: approximately 88% top-50 and 70% top-10**, subjective and uncalibrated. R8 makes the boss spread, core identity and advertised depth more visible, improves important small text and makes late purchases consequential. It does not establish a new judge score or guarantee a placement.

Remaining limits: familiar arena-shooter foundation, a busy high-chain cover, small explanatory text in the smallest secondary contact-sheet cells, and mainly automated balance evidence. Withholding fire to capture a dramatic boss frame is dangerous (the capture replay has one remaining life); the ordinary firing bot still clears and continues. Human balance, especially long-term spending choices, is less tested than deterministic rules. Parent should independently inspect the final shots/contact sheet before deciding whether to submit.

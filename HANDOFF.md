# LUMEN R11 — make the depth legible

Game/screenshot commit: `28595201d19fa2bd12c807ddb22d042ade16089f`. This documentation follows the verified game commit; `git rev-parse HEAD` identifies the final pushed snapshot. No submit or seal was performed.

## What changed

- Existing three upgrade cards widen from 270 to 344px while retaining their row, height and role. Titles grow to 32px; effect descriptions wrap at 22px; owned/max counts grow from 13 to 22px with gold contrast; pick prompts grow to 19px. The secondary flavor sentence is omitted from draft cards to give the actual effect room; upgrade descriptions, pool, limits and effects are unchanged.
- “PICK 1 OF 3 / KEYS 1–3” is now a prominent 24px heading. Icon/category and choice number share the header row to keep everything inside each existing card.
- Shop names grow to 23px, descriptions to 19px and prices from 18 to 28px. Prices remain 15/15/40/75/150. Purchase prompts grow to 20px, with NEED COINS fitted at 17px to avoid the price coin icon. The per-price coin icon moves left to clear three-digit prices.
- `DRAFT_LAYOUT` supplies both drawing and pointer hit regions. Updating the click region is UI alignment, not a change to upgrade selection rules. Actual browser clicks in all three widened edge regions select the correct card.
- Cover, boss and game-over were recaptured and remain byte-identical to R10. The five-label cap, central Maw capture, heart cap, footer, onboarding and all score/coin formulas are untouched.

## Final screenshot states

All four direct 1280×720 JPEG captures were personally viewed at native size and at 512×288. The draft now clearly shows TWIN SHOT / DASH CHARGE / GREED, their actual effects, owned/max numbers and all five shop prices. No card overflow, text collision, clipping, stale risk or mismatched weapon was found in those images. The original HUD/footer remain unchanged.

| File | Score | Wave / stage | Chain / HITS shown | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/4 | PULSE | 452 | 198,852 |
| screenshots/02-titan.jpg | 1,685,250 | 10 / 2 GOLDEN DEEP | ×3 / 3 | ×1 | 2/4 | PULSE | 720 | 180,564 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 3/4 | ORBIT | 466 | 214,418 |
| screenshots/04-signal-lost.jpg | 1,397,455 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/4 | RAIL | 532 | 132,954 |

Draft values: TWIN SHOT owned 1/max 3, +1 projectile per volley; DASH CHARGE 0/2, +1 dash and 15% faster recharge; GREED 0/1, 50% more kill coins. BOMB 15 is QUEUED; SHIELD 15, SLOW-TIME 40, MAGNET 75 and EXTRA LIFE 150 are buyable at 466 coins and 3/4 lives. Boss: THE MAW HP 131/155, nine living enemies, 48 bullets, three links and three blasts. Cover: five labels drawn with genuine ×4 risk and 16 HITS. Loss: 7 cleared waves, 355 kills, best chain ×16, best risk ×4, one Titan, cause SNIPER BOLT.

## Verification

- **37 simulation tests pass**, including fixed heart-cap and draw-only score/coin-payout regressions.
- **Browser integration passes** win/loss/R restart, movement/fire/dash, pause, field guide, shop buying/duplicate rejection/full-life rejection and effect activation. First-shot seven-kill linked onboarding takes 2.05 seconds. Won wave 10 and continued through all five Titans to wave 25; zero JS errors and zero external game requests.
- **Seven-screen UI regression passes**, including shared four-heart cap and safe footer bounds. Expanded tests measure **240 upgrade glyph bounds** across all 16 normal and recycled descriptions and **80 shop glyph bounds** across affordable/unaffordable and full/injured life states. NEED COINS does not run into the price icon. Three real pointer clicks test all widened card edge regions. No JS errors.
- **Determinism passes** two absolute-entry runs from /tmp into empty output directories, exit 0, byte-identical complete output. Dossier matches fresh `buildDossier` bytes including `cmp`; never post-processed.
- **Dossier 1,097,972 bytes; text 126,232 / 163,840 bytes.** Nineteen source files total 125,058 bytes. All four screenshots are 1280×720 and under 256 KiB.
- **Required fresh3 kit: ok:true, zero failures.** Its level 92 trails server level 93; no mid-session kit download was performed. Gitleaks is unavailable, so built-in transcript redaction was used. Authorship checks pass but still note historical absent lines; this is not complete per-line attribution or a guarantee of level-93 acceptance.
- **Transcript bundle:** `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, explicit complete Codex rollout and `--no-discover`. Original/resumed turns append to the same `rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`; there is no separate resumed rollout to duplicate. No Muse sessions.

## Honest OPINI

**Approximately 70% top-50, still below 80%.** The draft now exposes its choices, costs and stack counts at 512px instead of relying on tiny detail text. This removes the specific readability weakness targeted in this round. It does not supply a new judge score or evidence that justifies crossing an 80% confidence threshold: the supplied latest rank #103 remains the strongest outcome evidence. The arena foundation remains familiar, and secondary contact-sheet cells smaller than 512px inevitably lose some supporting copy. Large-chain effects can still be visually busy. These are limitations, not observed clipping defects in the reviewed images. No ranking or zero-flaw guarantee is claimed.

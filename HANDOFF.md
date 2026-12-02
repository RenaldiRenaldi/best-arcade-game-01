# LUMEN R12 — big only

Game/screenshot commit: `9f0932ede1b8dd84f6245aaecf27eb10e07e20e7`. The following documentation commit records these verified results; `git rev-parse HEAD` identifies the complete pushed snapshot. No submit or seal was performed.

## Render-only changes

- **Run proof:** final score grows 43→58px; FINAL SCORE label 18→22px; death cause 21→28px; all five stat values 24→36px and stat headings 16→20px. Existing stat panels become slightly taller in the same row. Every actual score, wave, kill, chain, risk and Titan value remains unchanged. Restart text is shorter and 22px; the finished tagline grows 16→20px.
- **One readable notice:** the renderer selects one active notice, prioritizing genuine current risk, and draws it at 22px in a single fixed 330×40 plate. RISK MULTIPLIER is abbreviated to RISK; the redundant bounty notice is not drawn alongside it. Other notices too wide to fit at 22px are omitted visually. The simulation notice array and all rewards remain untouched. Floating-label exclusion follows the new notice zone.
- **Remaining combat copy:** small HUD labels grow to 18–20px, the chain subtitle to 18px, and drawn floating awards have a 20px minimum. Seven hotbar labels combine each key and abbreviation at 18px instead of separate 8px keys and 15px abbreviations. The tiny in-play movement hint is removed; the title-screen controls and onboarding are unchanged. The five-label cap is retained.
- **Draft:** the gear timing line grows 16→20px, categories 16→18px, and insufficient-funds text 17→18px. Price coin icons shift six pixels right so the larger shortage label still clears them. R11 card sizes, 32px titles, 22px effects/counts and 28px prices remain. No shop price or behavior changes.
- Only game/render.js changes production code. No economy, wave, enemy, boss, onboarding, chain, input or life-cap rule changes.

## Screenshot review and states

All four direct 1280×720 JPEG captures were personally inspected at native resolution and at 512×288. Final cover/boss images were inspected again after raising the last small floating-award font; draft/loss pixels were unchanged by that final adjustment. Score, death cause, all five run stats, risk, CHAIN/HITS, shop prices and the draft framing read at 512px. No new clipping, overlapping callout text, stale risk, transition ghost or weapon mismatch was found. The footer retains its verified safe bounds.

| File | Score | Wave / stage | Chain / HITS shown | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 685,785 | 6 / 2 GOLDEN DEEP | ×16 / 16 | ×4 | 3/4 | PULSE | 452 | 197,414 |
| screenshots/02-titan.jpg | 1,685,250 | 10 / 2 GOLDEN DEEP | ×3 / 3 | ×1 | 2/4 | PULSE | 720 | 180,993 |
| screenshots/03-draft.jpg | 1,090,695 | 6 cleared / 2 GOLDEN DEEP | none / 0 | ×3 | 3/4 | ORBIT | 466 | 219,493 |
| screenshots/04-signal-lost.jpg | 1,397,455 | 8 / 2 GOLDEN DEEP | none / 0 | ×1 | 0/4 | RAIL | 532 | 145,099 |

Cover: one RISK ×4 notice, five floating awards and genuine 16 HITS. Boss: THE MAW at x=518.56/y=408.80, HP 131/155, nine living enemies, 48 bullets, three links and three blasts. Draft: TWIN SHOT 1/3, DASH CHARGE 0/2, GREED 0/1; BOMB 15 queued, SHIELD 15 / SLOW-TIME 40 / MAGNET 75 / EXTRA LIFE 150 buyable with 466 coins and 3/4 lives. Loss proof: 7 waves, 355 kills, maximum chain ×16, best risk ×4, one Titan, SNIPER BOLT cause and final score 1,397,455.

## Verification

- **37 simulation checks pass**, including label-cap score/coin payout and four-heart-cap regressions.
- **Full browser integration passes:** win, loss, instant R restart, movement/fire/dash, pause, guide, shop purchases/duplicates/full-life block and effect activation. First-shot seven-kill linked onboarding takes 2.05 seconds. Won wave 10 and continued through five Titans to wave 25. Zero JS errors and zero external game requests.
- **Seven-screen UI checks pass**, with a new assertion that play/draft/game-over fixtures draw no text below 18px. Existing 240 upgrade and 80 shop glyph-bound checks, shortage-label spacing and three widened-card pointer tests also pass. Footer ends at y=709.06, over ten pixels inside the 720px frame.
- **Deterministic output passes:** two absolute-entry runs from /tmp into empty directories, exit 0, byte-identical output manifests, dossier byte-identical to fresh `buildDossier` output including `cmp`. No dossier post-processing.
- **Dossier:** 1,119,528 bytes; text **126,167 / 163,840 bytes**. Nineteen game source files total 124,993 bytes. All screenshots are 1280×720 JPEG and under 256 KiB.
- **Required fresh3 kit check: ok:true, zero failures.** Its level 92 trails server level 93; no mid-session download. Gitleaks is unavailable, so transcript redaction used built-in rules. Authorship checks pass but note historical absent lines; full per-line attribution and level-93 server acceptance are not claimed.
- **Transcript bundle:** `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, explicit complete Codex rollout with `--no-discover`. The original and resumed turns share `rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`; there is no distinct resumed file to duplicate. No Muse sessions.

## Honest OPINI

**Approximately 70% top-50, still below 80%; unchanged from R11.** The specific small-copy defects are addressed and the final run proof is stronger at 512px. That does not provide new ranking evidence sufficient to raise a numerical probability solely because another iteration finished. The familiar arena foundation and unknown judge preference relative to the competing field remain the main weaknesses; very small secondary contact-sheet cells will always retain less detail than 512px views. Large chain effects remain busy by design. No visible defect was found in the reviewed shots, but neither zero flaws nor an above-80% paid-zone chance can honestly be guaranteed.

# LUMEN review handoff — round 6 distinct stages

Verified game/screenshot commit: `aa5fafd32b8b2f1ec5d4456a34a3dbc6f68f1a23`. The documentation-only follow-up records these results; `git rev-parse HEAD` identifies the final pushed snapshot. No submit or seal was performed.

## Progression and arenas

- Stage 1 / waves 1–5 / EMBER WAKE: indigo starfield, sparse amber dust and the original fractured LAST STAR heart. Ordinary enemy count ×1 and movement speed ×1.
- Stage 2 / waves 6–10 / GOLDEN DEEP: broad soft golden nebula clouds, curving gold currents, large drifting peripheral gold shards, denser gold dust and a paired curling filigree border. Count ×1.25, movement speed ×1.1; mid/tough types are more common and cluster radii are ×0.8.
- Stage 3 / waves 11–15 / PALE THRONE: pale/violet crystal field with faceted crystal buttresses along the top and bottom, angular background seams, falling diamond-shaped snow and an angular crystalline border. Count ×1.5, movement speed ×1.2; toughest types have greatest weight and cluster radii are ×0.65.
- Stage 4 onward / ENDLESS: five waves per stage; each further stage compounds count ×1.1 and speed ×1.05, and cycles all three scenery sets. Cluster radii continue gently tightening with a safety floor. Counts round up and retain the existing wave recipe baseline. Boss escort counts scale too; boss HP/pattern logic itself is unchanged.

Every chapter has a large stage-start announcement, stage number/name in the HUD and stage identity in the draft. Each fifth-wave clear adds 5,000 × stage number score and 20 coins, explicitly shown in STAGE CLEAR drafts (and the wave-10 victory screen). Rewards are paid once. The wave-1 seven-Drifter opening coordinates/timing and chain rules remain unchanged. Ordinary enemy HP, score and collision radii stay fixed; the old per-loop ordinary HP scaling is removed in favor of the requested count/speed system. All movement components, including split children, receive the stage movement factor.

`stages.js` shares authoritative progression/composition values; `scenery.js` draws deterministic decoration without collision, state mutation or gameplay RNG. The arena rectangle is unchanged. Gold and crystal places were separately viewed at 1280px and 512px, including their start banners. Stage announcements now survive an upgrade confirmation and shop bomb activation. The mini-challenge is suppressed during announcements, preventing the overlap found during review. Floating score labels are suppressed under risk notices; the LAST STAR caption stays out of a live combo or nearby player.

## Economy

Approved prices are BOMB 15 / SHIELD 15 / SLOW-TIME 40 / MAGNET 75 / EXTRA LIFE 150. Ordinary wave clear pays 5; stage clear adds 20. Kill income remains 1 + floor(capped chain depth / 4); collected diamonds remain +2. Currency is separate from score. Purchase limits, activation timing and effects are unchanged.

Fresh no-shop browser replay banks **29 after wave 1, 217 after wave 2, 1,166 after wave 6** (stage-1 clear: 800). One or two items per stage are comfortably affordable; the shop is not unusable. Honest limitation: this is still a generous economy. More spawns and tight chainable clusters offset the reduced wave bonus, so the wave-6 bank exceeds the old replay. I applied exactly the requested prices/income and did not silently tighten further. The risk-cover controller now loses two lives while earning ×4; stage difficulty is visibly higher, while the ordinary bot still wins.

## Final screenshots

All four are direct browser captures, 1280×720 and below 256 KiB, personally viewed at both 1280px and 512px after the last renderer changes. No remaining text overlap, ghost callout, mismatched currency, clipped shop tile or weapon/hotbar mismatch was found in these reviewed states. The cover shows real ×4 risk, capped ×16 chain and 16 HITS; its state is earned through simulation controls, not assigned values.

| Screenshot | Score | Wave | Stage | Chain / HITS visible | Risk | Lives | Weapon | Coins | Bytes |
| --- | ---: | ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 456,725 | 6 | 2 GOLDEN DEEP | ×16 banner / 16 HITS | ×4 | 2/4 | PULSE | 848 | 190,929 |
| screenshots/02-titan.jpg | 306,050 | 5 | 1 EMBER WAKE | no banner / 19 HITS | ×1 | 4/4 | RAIL | 738 | 123,539 |
| screenshots/03-draft.jpg | 871,585 | 6 | 2 GOLDEN DEEP | no banner / 0 HITS | ×4 | 2/4 | ORBIT | 1,133 | 191,213 |
| screenshots/04-signal-lost.jpg | 1,329,280 | 8 | 2 GOLDEN DEEP | no banner / 0 HITS | ×1 | 0/4 | RAIL | 1,609 | 117,984 |

The boss shot shows HOLLOW STAR at 80/105 HP, 19 real hits and the chain meter capped at ×16; its transient CHAIN banner has expired. The draft shows BOMB 15 QUEUED, SHIELD 15 BUY, SLOW-TIME 40 BUY, MAGNET 75 BUY and EXTRA LIFE 150 BUY (correctly affordable with two of four lives). Its 1,133 balance equals 1,148 earned minus 15 spent. Game over records 7 cleared waves, 335 kills, best risk ×4, one Titan and DRIFTER as the fatal cause. Draft/over have no combat banner or floating numbers.

Additional stage-boundary QA captures are `/tmp/lumen-stage-gold.png`, `/tmp/lumen-stage-pale.png`, `/tmp/lumen-stage-clear.png` and their `-512.png` counterparts. They come from the same ordinary-input bot replay. They are review aids, not extra dossier images.

## Verification

- 24 simulation checks pass: the previous 20 plus stage boundaries/banners/attributes, one-time clear rewards, endless compounding/palette cycling, and tougher composition/tighter formations/upgrade transition coverage.
- Fresh Chrome integration wins wave 10, continues to wave 15 and defeats all three Titans; separately loses and restarts. Actual keyboard/mouse movement, fire, dash, pause, shop keys/clicks, duplicate/full-life blocking, activation, reset and guide tabs pass. The first ordinary shot still produces 7 kills, 7 HITS and visible links by 2.05 simulated seconds. No JavaScript errors or external requests.
- All five weapons clear 12/12 unchanged matched trials (waves 9–12, three seeds, same upgrades/controller, no NOVA ability). Mean seconds: PULSE 16.69, SPREAD 18.44, RAIL 17.47, ORBIT 20.2, NOVA LANCE 19.17. Each reports zero lives lost in this upgraded fixture; this does not prove balance for humans or unupgraded runs.
- Two fresh absolute-path server-style runs from /tmp into empty directories exit zero and match all output bytes. Actual cmp confirms dossier equality with a fresh buildDossier. No dossier post-processing; vendor library unchanged.
- Dossier 949,039 bytes; source 113,770 bytes; dossier text 114,942 bytes (cap 163,840). All game source is included.
- Supplied-kit check **ok:true / 14 pass / zero failed**. Server-only checks remain for submission. Known kit level 91 versus server level 92 warning remains, intentionally not refreshed. Local gitleaks is unavailable; built-in transcript redaction was used.

## Transcript and assessment

Bundle: `/home/hatch/workspace/makefun/best-arcade-game/lumen-transcripts.tar.gz`, rebuilt with --no-discover and the explicitly named complete original rollout. Original, resumed and this continued round append to the same live file: `/home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl`. There is no separate resumed rollout for this work, so none was duplicated, fabricated or edited. The CLI parses one whole recorded session.

**OPINI: approximately 82% top-50**, a subjective, uncertain estimate rather than a calibrated probability or competitive result. Distinct places and readable stage progression improve the prior borderline presentation. Remaining weaknesses: familiar arena-shooter combat, a busy high-chain cover cluster, still-generous late coin banking, and limited human play/balance evidence. The five-weapon benchmark uses strong upgrades and its perfect survival understates ordinary difficulty. Four dossier shots show stages 1 and 2; stage 3 is demonstrated in the additional QA views and source, not a fifth submitted shot. No claim of universal zero bugs or guaranteed placing is justified by these tests.

Committed and pushed for the parent’s independent review. Do not submit or seal from this handoff.

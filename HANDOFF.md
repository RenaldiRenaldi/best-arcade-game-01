# LUMEN review handoff — round 4 coin shop

Verified game/screenshot commit: `982fc9a4901be6a8ff2d0a9848f3a4296514a831`. A following documentation-only commit records these results; `git rev-parse HEAD` identifies the final snapshot pushed to origin/main.

Opened references-v5/1-trigger-chain.png before this round's changes. Added only the requested coin shop: BOMB / SHIELD / SLOW-TIME / MAGNET / EXTRA LIFE, priced 10 / 10 / 30 / 50 / 100. Keys 4–8 or tile clicks buy before selecting an upgrade with 1–3. Spending deducts coins immediately without changing score. Purchases are limited to one of each per draft; unaffordable items and EXTRA LIFE at four lives are disabled. Extra life applies immediately and capacity is capped at four throughout the game. Other gear activates next wave. An unused purchased shield persists until hit; slow-time halves foes and hostile shots for five seconds; magnet attracts gold for the whole next wave.

BOMB primes at wave start and detonates all active enemies on the first live arrivals, clearing hostile shots. This avoids consuming it on an empty arena; warning-phase arrivals are not targeted. Its tile explicitly says “First foes explode.” A bomb can start ordinary fiery chains. No chain/combo, weapon or enemy balance was redesigned.

Coins follow the specified formula: each kill pays 1 + floor(capped chain depth / 4), every wave clear pays ten, collected diamonds pay two. Coins reset on restart. The HUD and draft show the same actual balance. New shop.js owns purchase/effect rules. README documents controls, timing, prices and the four-life cap. Floating awards now reserve space until fully expired and have a dark outline so bright blast rings cannot wash out their digits. The label regression now injects more awards while older ones drift and fade.

All four final browser captures were inspected personally at 1280px and 512px. No overlapping callouts, ghost combat text, clipped shop tiles, incorrect grey states or weapon/hotbar mismatches were found. The cover retains its genuine twelve-graze risk ×4, 16 HITS and chain ×16. Float awards are separated and outlined. Shop names, prices, descriptions and purchase states are readable at 512px, although upgrade flavor copy remains small. All screenshots are 1280×720 and below 256 KiB, directly captured without image editing.

| Screenshot | Score | Wave | Chain banner | Risk | Lives | Weapon | HITS shown | Coins |
| --- | ---: | ---: | ---: | ---: | --- | --- | ---: | ---: |
| screenshots/01-chain.jpg | 537,450 | 6 | 16 | ×4 | 4/4 | PULSE | 16 | 975 |
| screenshots/02-titan.jpg | 324,655 | 5 | 7 | ×1 | 4/4 | RAIL | 7 | 849 |
| screenshots/03-draft.jpg | 847,950 | 6 | 0 | ×4 | 4/4 | ORBIT | 0 | 1,150 |
| screenshots/04-signal-lost.jpg | 1,220,995 | 8 | 0 | ×1 | 0/4 | RAIL | 0 | 1,548 |

Draft: BOMB 10 QUEUED; SHIELD 10 BUY; SLOW-TIME 30 BUY; MAGNET 50 BUY; EXTRA LIFE 100 MAX LIFE (grey). Its 1,150 balance equals 1,160 earned minus ten spent. Pending gear is BOMB. Maximum HITS shown is 16. HOLLOW STAR is at approximately 67/105 HP. Game-over records seven cleared waves, 318 kills, best risk ×4 and one Titan, DARTER cause. HUD chain meter shows its baseline ×1 after combat text is cleared; no old CHAIN banner or HITS starburst is rendered on transitions.

Verification: nineteen simulation checks pass (the original eleven plus eight shop checks). They cover exact kill/pickup/clear awards, price deduction without score change, insufficient funds, duplicate rejection, four-life cap, shield consumption, one-shot bomb timing, slow-time duration/movement and magnet expiry. Browser integration passes ordinary keyboard/click purchases, duplicate and full-life rejection, queued effects, first-loop victory, third Titan at wave 15, genuine loss and immediate R restart resetting score/coins/purchases. No JavaScript errors or external requests. A final browser rerun initially found the development server had stopped; restarting that server and repeating the test passed. The final screenshots remained byte-identical by sha256 comparison.

Weapon regression: all five weapons clear twelve of twelve matched waves 9–12 trials; mean clear times 13.26–16.69s (NOVA LANCE 15.21s). These trials deliberately do not buy gear, preserving the prior baseline.

Two absolute-path runs from /tmp into empty output directories exit zero and are byte-identical. cmp confirms each dossier matches fresh buildDossier output. Dossier 817,993 bytes; dossier text 107,805 bytes; source 106,742 bytes, below the 163,840-byte text cap. No dossier post-processing. Vendor unchanged.

Official supplied-kit check: ok:true, 14 passed, zero failures. The check also reports server-side/submission-only checks separately; these have not been represented as local passes. It warns that the supplied kit is level 91 while make.fun reports level 92, and gitleaks is unavailable locally. The parent should account for those caveats in her final intake verification. No local competitive judge result exists.

Transcript bundle: ../lumen-transcripts.tar.gz, refreshed using --no-discover and the explicitly supplied complete rollout. Original and resumed work append to the same file: /home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl. There is no separate resumed rollout to pass twice. The original recording was not edited or reconstructed.

OPINI: approximately 75% top-50, highly uncertain and still BELOW the requested 80% gate. The shop is complete and adds a clear spending decision, but the mandated coin formula is generous: an efficient no-shop bot banks 51 after wave 1, 250 after wave 2 and 1,140 after wave 6. Thus 100-coin purchases become affordable early; one purchase of each per draft bounds the effect, but long-run scarcity is weak. Prices and earnings were kept as explicitly requested. Human difficulty, shop balance and competitive placement remain less certain than the automated checks. Familiar arena structure and tiny flavor text at contact-sheet size remain limits. Passing tests and screenshot review cannot establish universal zero bugs.

Pushed to origin/main for the parent's independent review. No submit or seal was performed.

# LUMEN: Chain the Void

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/RenaldiRenaldi/best-arcade-game-01/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/RenaldiRenaldi/best-arcade-game-01/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**SHOOT ONE SHARD — ITS BLAST CHAINS TO THE NEXT.**

You are LUMEN, a cyan spark defending the LAST STAR, a fractured amber heart that lights the indigo arena. Let the void gather, ignite one shard, and follow the detonation through the swarm. Fly close to danger to build a risk multiplier; spend your charged NOVA for safety at half score.

**12 enemy types · 7 weapons · 16 upgrades · 5 bosses · named bounty hunts · 5 waves per stage · combo to ×16 · risk to ×8 · 3 starting lives.**

![Wave 6: a real chain ×16 with earned risk ×4](screenshots/01-chain.jpg)

## Play

Node 22.18 or later. No dependencies and no build step:

```sh
node serve.ts
```

Open http://127.0.0.1:8080 in desktop Chrome. Any static HTTP server can serve `game/`. The game uses no network, fonts, images or audio files; all visuals are canvas drawings and all sound is synthesized with WebAudio.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Mouse | Aim |
| Hold left click / Space | Fire |
| Shift / right click | Dash: invulnerable, detonate crossed shards |
| Q / a fresh Space press at full charge | NOVA: clear the screen, half score |
| 1–7 | Select an unlocked weapon |
| 1 / 2 / 3 or click | Pick an upgrade between waves |
| 4–8 or click a shop tile | Buy optional gear before picking your upgrade |
| R | Restart instantly |
| P / Escape | Pause / resume |
| M | Mute / unmute |
| H | Field guide: enemy tells, arsenal, upgrades, scoring |

## Build your chain

The first wave opens with seven connected Drifters: one aimed shot demonstrates the chain. Every kill starts a delayed radial detonation. Chained kills raise the combo up to ×16; keep a kill streak alive within three seconds. Graze each enemy or bullet once to build risk from ×1 to ×8. Taking damage resets risk. A wave begins with a new chain.

Twelve enemies have separate shapes, colors and tells: DRIFTER pursues; DARTER telegraphs a lunge; SPINNER curves and splits; WEAVER sways; ORBITER circles and fires orbs; SPLITTER creates Darters; SNIPER telegraphs an aimed bolt; MIMIC mirrors your movement; STALKER is a rose crescent that fades until close; BULWARK is a bronze shield with turning front armor (flank or chain it); SWARMER is a lime wing arriving in sixes; MIRROR is a blue double-triangle that splits into two children after a direct kill, while chains prevent its split. New arrivals show warning rings before becoming dangerous.

Clear waves 2/4/6/8/10/12 to unlock SPREAD / RAIL / ORBIT / NOVA LANCE / FROST / VORTEX alongside the starting PULSE. Choose one of three seeded upgrades after each wave. Stack fire rate, projectiles, chain reach, dash capacity, graze gain, shields or other combinations. A shield renews every wave. Stardust adds score, NOVA charge and coin drops scaled by the current wave.

HOLLOW STAR arrives at wave 5, THE MAW at wave 10, VOID KING at wave 15, CINDER WHEEL at wave 20, and ECLIPSE CHOIR at wave 25. The five Titans rotate thereafter. CINDER WHEEL fires turning gapped rings; ECLIPSE CHOIR fires paired converging fans. Every Titan has its own pattern, rage phase, health bar and summons. A Titan kill restores a life within your capacity. Finish wave 10 to win the first loop, then continue into endless scaling: more numerous and faster ordinary enemies in increasingly tight formations. Start with three lives and a fixed four-heart cap; Core Blessing or an EXTRA LIFE purchase restores one heart. Every death reports its cause.

## Coin shop

Coins are separate from score. Waves 1–2 keep full drops: every kill earns 1 + floor(chain depth / 4) coins (depth capped at 16), and collected gold diamonds earn 2. Kill and diamond drops pay 20% in waves 3–5 and 10% from wave 6, with exact fractional carry. Wave clears still pay 5, stage clears add 20, and bounties pay 10. Late gear is a choice: save for a life or buy consumables now. Spend coins in the draft before choosing your upgrade; one of each item per draft. Grey tiles cannot be bought.

| Key | Item | Coins | Effect |
| --- | --- | ---: | --- |
| 4 | BOMB | 15 | Primes next wave; detonates all active enemies on the first live arrivals and clears hostile shots. |
| 5 | SHIELD | 15 | Absorbs the next hit; unused protection persists until hit. |
| 6 | SLOW-TIME | 40 | Halves enemy and hostile bullet speed for the first five seconds of the next wave. |
| 7 | MAGNET | 75 | Attracts gold across the arena for the whole next wave. |
| 8 | EXTRA LIFE | 150 | Adds a life immediately, to a maximum of four. |

Queued gear activates when the next wave begins. Picking an upgrade immediately continues, so buy any desired gear first. Coins and purchases reset on restart.

## Files and verification

`main.ts` copies the static game and four screenshots to the output directory, then writes exactly the bytes returned by the unchanged kit library `vendor/makefun-game.ts`. It runs independently of the current working directory.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
node tools/simulation-tests.mjs
```

The game is split by job: `world.js` owns simulation; `enemies.js`, `bosses.js`, `waves.js`, `weapons.js`, `shots.js`, and `upgrades.js` own combat systems; `shop.js` owns currency purchases and consumables; `input.js` handles synchronous controls; `render.js` draws all screens; `audio.js`, `feel.js`, and `particles.js` handle feedback; `random.js` supplies separate seeded gameplay, draft and visual streams; `config.js` holds shared geometry and balance; `main.js` runs the fixed-step loop.

`tools/playtest.mjs` drives Chrome through ordinary inputs and the public fixed-step replay interface, with no staged scores or inserted decorations. It checks restart and pause, wins the first loop, continues through the fifth Titan, then captures gameplay, a boss, an upgrade draft, and a genuine loss. It needs Playwright and Chrome installed for development only; optional `PLAYWRIGHT_MODULE` and `CHROME_PATH` select those installations. `shots.json` records the exact states in the four unedited 1280×720 browser captures.

Original game code, shapes, effects, names and synthesized score. MIT licensed. Built for [make.fun](https://make.fun/bounty/best-arcade-game-20261201-2000).

### Five-wave stages

EMBER WAKE (waves 1–5) is an indigo starfield. GOLDEN DEEP (6–10) moves into curling gold nebulae, drifting shards and a filigree border; PALE THRONE (11–15) has crystal buttresses, falling pale dust and a faceted frame. The amber heart remains your landmark. These decorations never collide. HUD, stage-start banners and cleared-stage drafts identify each chapter.

Stage 2 multiplies ordinary enemy count by 1.25 and movement speed by 1.1; stage 3 uses 1.5 and 1.2. Tougher types become more common, formations tighten, and ordinary enemy HP, score and radii stay fixed. After stage 3, ENDLESS stages each compound count by 1.1 and speed by 1.05, cycling the three places. Bosses have larger bodies, alternating gapped curtains from all four edges and six-minion reinforcement waves across the arena. THE MAW telegraphs long diagonal crossings between opposite ends instead of chasing a single crowded corner. Its shared tail hitbox accepts both projectiles and ORBIT blades. Every fifth wave awards an additional 5,000 × stage number score and 20 coins. Wave 1 retains its seven-shard first-shot chain. `stages.js` owns progression; `scenery.js` draws the non-interactive environments.

## R7 chaincraft and bounty hunts

FROST fires a three-projectile cone and slows hit enemies to 45% movement speed for 1.6 seconds. VORTEX fires slow gravity seeds that pull ordinary shards into chainable clusters; Titans cannot be pulled. Both remain selectable with keys 1–7 once unlocked.

Four new draft upgrades bring the total to sixteen: CHAIN LIGHTNING makes each blast reach one additional target within 130px beyond its ordinary radius; SECOND WIND revives a fatal hit once per run at one heart; GREED pays 50% more kill coins with exact fractional carry; OVERDRIVE doubles kill-driven NOVA gain at one life. CORE BLESSING restores one heart within the shared four-heart cap; its two draft ranks count healing picks.

Every wave has one named, crowned bounty shard with double its ordinary HP. Claiming it pays an additional 2,000 × stage number score and ten coins. Names rotate through ASH CROWN, DUSK RELIC, CINDER WRAITH, GILT SENTINEL and NIGHT HERALD. The wave-1 bounty arrives after the unchanged first-shot opening cluster. Bounty status and rewards are shown as transient notices.

For the parent’s next approved submission, the fresh CLI supports `--title "LUMEN: Chain the Void"`. This sets the entry title; it does not require altering dossier.json. This build does not submit or seal.

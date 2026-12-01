# LUMEN review handoff — screenshot fixes

Gameplay and screenshot fix commit: `2f3ecbcbd01758bc794c4e1f365a81477a0c6165`. The subsequent handoff-only commit records these results; `git rev-parse HEAD` identifies that final hand-in commit.

Changed only the reported presentation defects: the chain callout has a fixed opaque backing plate with a reserved floating-text exclusion zone; score awards stagger into free space and are suppressed when crowded; draft, victory and game-over transitions clear combat banners, notices and labels; other UI transitions also clear combat text. Non-playing views never render combat labels or callouts. The risk pill is larger, gold and explicitly labelled RISK. The cover now captures a real chain ×16; its actual risk is still ×1, using the user's permitted prominent-pill fallback rather than fabricating a multiplier.

All four screenshots were recaptured from deterministic gameplay in the fixed browser build and inspected at 1280px and 512px. The banners are clean, floating awards are separated, and draft/game-over backgrounds contain no combat-text ghosts. The ordinary core label and environment remain visible.

| Screenshot | Score | Wave | Callout chain | Risk | Lives | Weapon |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| screenshots/01-chain.jpg | 453,820 | 6 | ×16 | ×1 | 4/4 | PULSE |
| screenshots/02-titan.jpg | 324,655 | 5 | ×7 | ×1 | 4/4 | RAIL |
| screenshots/03-draft.jpg | 553,550 | 6 cleared | cleared (0) | ×1 | 4/4 | ORBIT |
| screenshots/04-signal-lost.jpg | 740,460 | 8 | cleared (0) | ×1 | 0/4 | RAIL |

The Titan is HOLLOW STAR at 56/105 HP. The loss names DARTER, seven cleared waves, 318 kills, best chain ×16, best risk ×2 and one Titan. shots.json records the actual replay states. JPEGs are 1280×720, all under 256 KiB.

Verification: all 11 simulation tests pass, with added assertions for transition clearing and crowded award spacing. Browser integration wins wave 10, continues through the third Titan at wave 15, loses, restarts, pauses/resumes and tests real keyboard/mouse controls and field-guide tabs. No browser errors or external requests. Two fresh absolute-path runs from /tmp exit zero and produce byte-identical output; an actual cmp confirms each dossier matches fresh buildDossier bytes. Dossier: 636,927 bytes; text: 95,593 bytes; game source: 94,584 bytes. No dossier post-processing.

Official kit check with the refreshed transcript bundle: ok:true, 14 passed, zero failures. No local competitive grading exists for this kit. Transcript bundle: ../lumen-transcripts.tar.gz. The resumed turns are appended to the original rollout, so both original and resumed authoring are in the same complete recording: /home/hatch/.codex/sessions/2026/12/01/rollout-2026-12-01T20-14-02-01a2333e-2c03-70d0-ba09-6847eadb6552.jsonl. Bundled explicitly with --no-discover; no second rollout exists and no recording was reconstructed or edited.

Honest weaknesses: cover risk still ×1; fine secondary text is small in a contact sheet; the fixed banner masks some center-arena action briefly; familiar neon-arena visual language; balance has automated tests and short control checks rather than extended human play. NOVA LANCE plus Twin Shot can dominate. OPINI: approximately 45% top-50 chance, highly uncertain and not a measured judge rate. Cleaner presentation improves confidence modestly.

Push the final committed tree to origin/main for parent review. Do not submit or seal: the parent makes that decision.

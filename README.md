# Nuomici Fishing 🍡🎣

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/honeyboo7/nuomici-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/honeyboo7/nuomici-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A pink mochi fishing game for the make.fun best-fishing-game competition.

NUOMICI FISHING · DUSK ON THE LAKE — the big pink mochi boat drifts on a
dusk lake: cast the line, watch for the bite, fight the fish on the tension
bar, and land it for the day's catch log and shop.

<!-- Gameplay -->
- Cast with Space / C or click the water; when the bobber dips and "!" pops, press Space / click to hook.
- Fight: hold Space / mouse to reel (tension rises), let go to slacken. Keep the needle in PERFECT, flirt with DANGER — hold it too long and the line snaps; too slack for 1.2 s and the fish slips off. Rare fish dart left/right: follow with A / D or arrow keys.
- 36 fish in the Codex (8 Common / 8 Uncommon / 8 Rare / 7 Epic / 5 Legendary), each with its own look, weight and base price; first catch unlocks its entry. Catches pay by weight around the base price.
- Golden Hour: every 5th catch opens a 30-second golden window — the lake turns amber, Rare+ bite weights double, and catches pay a +50% Golden bonus booked as a split line in the log (e.g. +$45 = $30 + $15 Golden).
- Catch streaks pay trophy bonuses (+$5 at x3, +$10 at x5, +$15 at x8, +$25 at x12); a snapped line or slipped hook ends the streak.
- Mochi bait: Plain (steady), Black Sesame (+rare), Matcha (++rare). Rods: Bamboo → Cherry Blossom $60 → Mochi Master $150. Buy in the Shop with the day's earnings.
- Today's Catch panel logs every fish, the day's total value, and the next gear you can afford. P pause, R new day, M mute, 1/2/3 to switch bait, L/X/B panels.

- Play: `node serve.ts`, then open http://localhost:8080
- Screenshots: staged from real gameplay (1280×720)
- Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

No libraries, no network requests, no external assets — everything is
canvas-drawn and Web-Audio-synthesized in `game/`.

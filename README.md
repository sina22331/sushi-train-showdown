# Sushi Train Showdown — 60 Cards, 8 Customers, 24 Dishes

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sina22331/sushi-train-showdown/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sina22331/sushi-train-showdown/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A bright kaiten-zushi (conveyor-belt sushi) card duel. Plates ride the belt,
you and Rival Chef Goro take turns grabbing them, and whoever completes the
customer's order first serves it for the plate prices plus a chained tip.
Goro does not just serve his own orders — he steals the plates *you* need.

**60 cards · 6 dish families · 24 dishes · 8 customers · 3 plate tiers ·
×3 tip chains · lunch + dinner shifts · endless mode**

## How to play

- **Goal:** reach the customer's ¥ target before Goro, or lead when the
  14-turn shift ends. Five satisfaction hearts; an expired order costs one.
- **The belt:** 6 plates on the conveyor. Take 1 per turn (click, or keys
  1–6). Every plate shows its family, price, plate tier (blue / red / gold)
  and freshness % — freshness fades each round and fresher plates pay more.
- **Orders:** each customer wants 3 dish families (e.g. Nigiri + Maki + Tea).
  Hold all three and press **SERVE** (Enter). The starred bonus dish pays +¥80.
- **Tip chain:** serve on consecutive turns to raise the tip multiplier to
  ×3. Lunch Rush events double tips; today's special family pays +50%.
- **Discard:** select a hand card (←/→ or click) and press Space to sell it
  back for ¥30, once per turn.
- **Shifts & events:** lunch turns into dinner (gold plates ride more often),
  with rotating events — Lunch Rush, Golden Hour, Fresh Catch, quiet moments.
- **Growth:** clear 8 customers (student → VIP chairman), unlock all 24
  dishes in the Menu Book, earn up to 3 stars each, then chase the Endless
  Service record. No hard fail — retry any customer freely.
- **Controls:** mouse or keyboard (1–6 take, ←/→ select, Enter serve,
  Space discard, E end turn, M menu, H help). Works at phone width too.

## Features

- Complete loop: title → 8-customer ladder → conveyor-belt duels vs a
  stealing AI → win/loss screens → Menu Book dish inspector → endless mode.
- Persistent progress (localStorage): unlocked customers, stars, endless best.
- Procedural art only (SVG dishes, chefs and customers) and synthesized
  WebAudio music + chimes with a mute toggle. Zero network requests, no
  libraries, no external assets — open `game/index.html` and play offline.

## Run

Open `game/index.html` in any modern browser, or serve the folder:
`python3 -m http.server` then visit the page. Staged screenshot states are
available at `?shot=cover`, `?shot=battle`, `?shot=menu`, `?shot=win`.

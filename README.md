# gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/logs-id/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/logs-id/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Taman Senja — a gardening game

Plant seeds, water the soil, watch the seasons turn and sell your harvest.
Crops grow only on watered soil, and each crop has seasons it thrives in and
seasons it wilts in — plant for the season you are in, or the one coming.

## How to play

- **1 / Penyiram** — click a plot to water it (soil moisture carries between days).
- **2 / Tanam** — pick a seed card, then click an empty plot to plant it.
- **3 / Panen** — click a mature crop to pick it into your basket.
- **E / Akhiri Hari** — end the day: watered crops grow, soil dries, the
  calendar moves on. A summary tells you what ripened, wilted or went thirsty.
- **Jual Semua** — sell the whole basket for coins, then buy more seeds.

Crops pay off on different schedules: Bawang is fast (2 days) and grows in
any season; Wortel loves cool Spring and Autumn; Tomat and Cabai thrive in the
Summer heat; Stroberi is sweet in Spring and Summer; Labu is a slow Autumn
giant (6 days). Ten days make a season: Semi, Panas, Gugur, Dingin.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network requests, no external assets; sounds are synthesised with
WebAudio.

## Screenshots

The four shots in `screenshots/` are renders of this game's own code:

1. `1-cover.jpg` — Spring day 3, crops at every stage, watering can in hand.
2. `2-water.jpg` — watering dry soil on Spring day 5.
3. `3-harvest.jpg` — Summer day 12, mature crops ready to pick.
4. `4-summary.jpg` — the end-of-day summary after a Summer day.

# word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Li758258/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Li758258/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Vowel Thief** — the thief stole every vowel. Put them back before the clock runs out.

A word arrives with its vowels blanked and only a category as a clue. Type the missing vowels left to right (keyboard A E I O U, or tap the big on-screen buttons) to solve it. Fast solves pay more, a streak pays extra, a hint costs 25 points. Three hearts: a wrong word or an empty clock costs one. Endless mode runs as long as you last; Daily Heist deals the same 10 words to everyone, every morning.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server and open `index.html`. No build step, no network, no account.

## How it is built

- `game/` — the game itself: `index.html` + `styles.css` and ES modules under `game/src/` (rules in `game.js`, rendering in `render.js`, input in `input.js`, the word list in `words.js`, seeded randomness in `random.js`, sounds in `sound.js`, screenshot scenes in `shots.js`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — three maker screenshots (title / a round in progress / game over), staged by `?shot=start|play|end&seed=7`.
- `shots.json` — the shot scenes behind those screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?ref=73q4gb35&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

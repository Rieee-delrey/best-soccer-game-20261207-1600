[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Rieee-delrey/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Rieee-delrey/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

# Kampung Cup — 5-a-side street football

A complete, original 2D canvas soccer game for make.fun's best soccer game bounty: Kampung Merah vs Kampung Biru, a 5-a-side night final under the floodlights. Two goals, two teams, a ball, a scoreboard and a clock, and a match that ends at the final whistle.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome (or run `node serve.ts` and open http://localhost:8080). No network request, no build step.

- **Move** — WASD or arrow keys (you control the ringed Merah shirt)
- **Pass** — X, or click where you want the ball to go
- **Shoot** — C, or click inside the shooting third
- **Sprint** — Shift, but sprinting drains stamina

## Depth

- **Passing** — passes pick the teammate best placed for the run, weighted toward the goal you attack; a pass travels with a visible trail.
- **Pressing** — the nearest opponents press the carrier from the goal side, and a clean tackle can win the ball back.
- **Shooting** — a shot rises off the grass and bends for the far post; in range, the HUD tells you to shoot.
- **Stamina** — sprinting drains it, walking restores it, and a gassed player runs slower, so shaping a move beats chasing the ball.
- **The crowd** — neighbours in the stands sway, wave, and jump out of their seats when the ball crosses the line, with a GOOOL banner and a cheer.
- **The match** — five minutes on the clock, kickoffs after every goal, and a full-time whistle with the result.

## Structure

One job per file, named for what it does, under `game/src/`:

| File | Job |
| --- | --- |
| `config.js` | every tuning number: pitch, teams, clock, physics, stamina |
| `rng.js` | seeded random source for reproducible scenes |
| `input.js` | keyboard and mouse intents |
| `ball.js` | ball physics, the rising shot, goal-line crossing |
| `players.js` | both teams, your player, the AI (support, press, keeper), stamina |
| `match.js` | clock, score, kickoffs, goal flash, final whistle |
| `crowd.js` | the crowd: sway, wave, jump on a goal |
| `audio.js` | synthesized whistle, kick and cheer (WebAudio, no files) |
| `render.js` | every pixel: pitch, goals, kits, ball, scoreboard, banners |
| `scenes.js` | the four fixed match moments the screenshots are taken from |
| `main.js` | the loop, the state machine, passing and shooting |

Screenshots are real renders of the game's own code (`?shot=cover|play|goal|end`).

## License

MIT. See LICENSE.

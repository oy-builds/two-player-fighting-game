[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/oy-builds/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/oy-builds/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Wok Wars — Night Market Duel

A complete two-player fighting game that runs offline in a desktop browser from
static files. Two night-market cooks settle who rules Jalan Malam: **Sari**, Wok
Master, against **Bimo**, Satay Grill King. First to 2 rounds takes the market.

## How it plays

- Two fighters on one screen with health bars, round pips and a 60-second timer.
- Four moves each with distinct reach and recovery: a fast jab, a heavy wok/pan
  swing, a pan upper, and a fire toss — a flaming wok that flies across the stage.
- Blocking cuts damage to a chip hit and shows a blue guard shield; clean hits
  freeze the action (hit-stop), burst into sparks, knock the loser back and shake
  the screen. A KO ends the round; the winner screen names the market champion.
- The stage is a lantern-lit night market: shophouses, food stalls, a low moon.

## Controls

| | Move | Jump | Block | Jab | Swing | Fire toss |
|---|---|---|---|---|---|---|
| **P1 — Sari** | A / D | W | S | F | G | H |
| **P2 — Bimo** | ← / → | ↑ | ↓ | J | K | L |

Mouse: click the left/right half of the canvas to jab with that player.
Enter starts the match and rematches after a winner is crowned.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network requests, no libraries — just `game/index.html` and
its ES modules (`fighters.js`, `combat.js`, `input.js`, `render.js`, `audio.js`,
`main.js`), each with one clear job. Sounds are synthesized with WebAudio.

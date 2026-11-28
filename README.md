# turkey-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/li123shengsheng-cyber/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/li123shengsheng-cyber/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash is a turkey escape game: Thanksgiving dinner is at 6, the farmer has the carving knife, and one turkey is running for its life. Jump fences, hay bales and rolling pumpkins, slide under the swinging carving knives, duck into haystacks when the farmer gets too close, and grab corn on the way — 800 metres through the farmyard, the barn and the kitchen, and out the back door to freedom. The farmer never stops closing in: every stumble brings him nearer, every corn cob buys a little more road.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080. The game is plain static files under `game/` with no build step and no network request at run time; all art is drawn on canvas and all sound is synthesized live with WebAudio.

- **Space / click** — jump
- **↓** — slide under knives, or hide in a haystack
- **P** — pause · **M** — mute

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nct8f6hz&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

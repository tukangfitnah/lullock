# lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/tukangfitnah/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/tukangfitnah/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle game: one slow rotating puzzle for an adult who plays to switch off. Turn the ring — arrow keys, drag, or mouse wheel — and settle each of eight drifting stars into its nest. As the stars come home the room gradually dims and the ambient hum gradually quiets. When the last star rests, a short breathing cue closes the session: three slow rounds, breathe in for four seconds, breathe out for six, then sleep well. No score, no timer, no fail state, no fast action. All art is drawn in code and all sound is synthesized with WebAudio. No libraries, no network, no build step — plain static files under `game/`.

## Run it

```sh
# Play it: serve game/ with any static server, then open index.html
python3 -m http.server 8080 --directory game
# Hand it in (writes game/, screenshots/ and dossier.json to out/):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are taken from the game's own `?shot=` scenes (`shots.json`): `1-start`, `2-turning`, `3-dimmed`, `4-breathing`, each a real render of the game in a browser at a fixed seed.

## License

MIT. See [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>

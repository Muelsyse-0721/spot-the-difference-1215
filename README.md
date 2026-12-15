# Twin Lanterns — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Muelsyse-0721/spot-the-difference-1215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Muelsyse-0721/spot-the-difference-1215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun competition](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
New to make.fun? Join with my referral link: https://make.fun/?ref=dn46qn0d

## The game

Four hand-drawn, procedurally painted scenes — **Harbor Dawn**, **Garden
Market**, **Night Observatory**, and **The Corner Bakery** — each shown as two
near-identical pictures side by side. Every scene hides 8–9 differences: a sun
that lost its rays, apples that turned green, a comet that vanished, a clock
showing a different time…

- Click either picture to mark a difference; a ring and check badge appear on
  both pictures, the progress dots fill, and the **Remaining** counter ticks down.
- Wrong clicks cost 5 seconds and 15 points; clicking an already-found
  difference is free. Consecutive finds build a streak bonus.
- Three lantern hints per scene pulse around one hiding place (−40 points).
- Timer, score, mistakes, star rating, time and flawless bonuses, and a win
  card with the next scene.
- Fully keyboard playable: arrow keys move a lantern cursor, Enter marks,
  Tab switches picture, `1`–`4` pick a scene, `H` hint, `R` restart, `M` mute.
- Gentle WebAudio chimes, no audio files. No network requests, no external
  assets, no libraries — every pixel is drawn by the game's own canvas code.

## Run it

The game is static files under `game/`:

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Handing it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`, exactly as the competition kit's starter does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game in a browser,
staged mid-game via `?shot=play&level=N&found=K` (markers on the found
differences, several still unfound, remaining counter visible).

## Layout

- `game/index.html` — page, HUD, styling
- `game/src/scenes.js` — the four procedural scenes and their difference lists
- `game/src/main.js` — game logic, input, markers, hints, scoring, sound
- `main.ts`, `vendor/makefun-game.ts` — make.fun hand-in program and kit library
- `screenshots/` — 4 mid-game screenshots

## License

MIT — see [LICENSE](LICENSE).

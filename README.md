# Twin Postcards

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Dongdong412825/twin-postcards/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Dongdong412825/twin-postcards/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two postcards arrived from the same trip — but someone has been retouching
one of them. **Twin Postcards** is an original spot-the-difference game:
six hand-drawn SVG postcard scenes (a lantern lane at dusk, a harbour
morning, a garden tea party, a mountain campsite, a market square and a
snowy village), each shown as ORIGINAL vs ALTERED side by side, with
8–9 differences per card and 51 in total.

## How to play

Open `game/index.html` in a desktop browser — it is a single offline file
with no network requests, no external scripts, fonts or images.

- Click any spot that differs, on either picture. Found differences are
  ringed and numbered on **both** postcards, and the big **LEFT TO FIND**
  counter ticks down.
- Chain finds without a mistake to grow the combo multiplier (up to ×4).
  A wrong click costs 50 points and breaks the combo.
- Three hints per card pulse a golden ring around a hiding difference.
- The magnifier lens zooms into the ALTERED card as you hover.
- Timer, score, star rating (1–3 stars) and a completion screen with a
  time bonus; level select keeps stars and best scores in `localStorage`.
- Pause and help overlays, WebAudio bleeps with a mute toggle.
- Keyboard: arrow keys move the aiming ring (Shift = faster), Enter
  marks, H = hint, M = magnifier, P = pause, 1–6 jump to a postcard.
- Demo states for screenshots live at `game/index.html?shot=1` … `?shot=4`,
  and `?autotest=1` runs a logic self-check that prints a PASS line.

## Contents

- `game/index.html` — the whole game (art, rules, sound) in one file.
- `main.ts` — Node 22 checker/packager: verifies the bundle (scenes,
  difference count, counter, offline, keyboard, autotest modes,
  screenshots), copies `game/` and `screenshots/` to the output
  directory, and writes `dossier.json` via the vendored library.
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.
- `screenshots/` — four 1280×800 JPEGs of the game in play.
- `.makefun/owner.json` — payout wallet for the bounty.

## Run the checker

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It prints one `ok` line per bundle check, writes `out/dossier.json`, and
exits non-zero if anything is wrong. Running it twice produces identical
output.

## License

MIT — see `LICENSE` (`SPDX-License-Identifier: MIT`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

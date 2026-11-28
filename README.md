# Gobble Dash — The Great Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/itserwe/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/itserwe/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game that plays offline in a desktop browser from its own
files. Entry for the make.fun bounty
[Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

## The game

Thanksgiving is coming, and you are the turkey. Run 1500 metres from the farmyard,
through the barn and across the kitchen — past fences, hay bales, pumpkins, pitchforks,
swinging carving knives and a lit oven — while the farmer chases you from behind.
Get caught three times and you are dinner. Reach 1500 metres and you are free.

- **Jump** fences, hay bales, pumpkins, crates, pitchforks, ovens and pots.
- **Slide** under low branches, swinging knives and knife racks.
- **Grab corn** for points, pie slices for a feast, and a rare **golden egg** to mend a heart.
- The farmer closes in on every stumble — watch the gap bar at the top.
- Three stages, rising speed: Farmyard (0 m), The Barn (400 m), The Kitchen (900 m).

## Controls

- **Space / W / ↑ / click top half** — jump (also confirms on menus)
- **S / ↓ / click bottom half** — slide under low hazards
- **P** — pause
- **M** — mute the synthesised gobbles and chirps

## Screens

Title screen, a run in play with a HUD (score, distance, stage, lives, farmer gap,
escape progress), and caught / escaped end screens with a restart.

## Play it

No build step, no network. Serve `game/` with any static server and open
`game/index.html` in a desktop browser, or run `node serve.ts` and open
http://localhost:8080.

## Files

- `main.ts` — the entry program (Node 22, standard library only): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with the vendored library.
- `game/` — the playable game: `index.html` plus ES modules in `src/` (config, random,
  input, audio, world, render, shots, main). All art is drawn on canvas; all sound is
  synthesised with WebAudio.
- `screenshots/` — four real renders of the game's own code (title, farmyard run,
  kitchen run, caught).
- `vendor/makefun-game.ts` — the kit's library, unchanged.

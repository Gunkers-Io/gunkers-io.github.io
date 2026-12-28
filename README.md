# Raid ghost

**What held you back?** Paste a Warcraft Logs raid and see what to fix first. For every damage dealer in World of Warcraft Forever.

Live: https://gunkers-io.github.io/

- Type your character, pick a raid, filter on a boss.
- Race against an average, purple or orange log, or the top 5 of your spec on that boss.
- See when the gap opened and which spell caused it, what you missed at the pull, and watch it in 3D.

The benchmarks are collected in [warlock-desk](https://github.com/Gunkers-Io/warlock-desk).

You sign in on Warcraft Logs' own page. Everything runs and stays in your browser.

## Log review

[review.html](https://gunkers-io.github.io/review.html): paste a raid and get the same page for every boss. `src/review-load.js` reads Warcraft Logs, `src/review-core.js` holds the rules (no page code), `src/review.js` draws. `tools/logs.mjs` turns the nightly kills into the parse table (`data/logs`). `review-barrow.json` and `review-hyjal.json` are the example.

## Import your character

1. Install the [SimulationCraft addon](https://www.curseforge.com/wow/addons/simulationcraft) and type `/simc` in game.
2. Copy the text and paste it into **Import /simc**.

Your gear, enchants, talents and bags are read. Everything stays in your own browser. Nothing is uploaded. You can keep several characters and switch between them. Clearing your browser data removes them.

## How far to trust it

Answers assume level 60, raid buffs and one target for three minutes. They come from a simulation, so close calls are shown as "same". Fights with a lot of movement are only a rough estimate.

## Build

`npm i three esbuild && tools/bundle.sh` turns `src/` into `js/`. Files called old-* are no longer used. Any static web server runs the site.

## Run it yourself

Any static web server works, for example `python3 -m http.server`. Opening `index.html` straight from disk does not.

`node tools/check.js` runs the checks. Every day a GitHub Action fetches the newest sim files, runs those checks and publishes the site only if they pass.

## Credit and licence

The damage engine and item data are [Xn's WarlockSIM](https://github.com/XNWLK/WarlockSIM), used unchanged in `sim/`. The log reader in `wcl/` is from [Xn's WCL Analyzer](https://github.com/XNWLK/WCL), with only the client ID changed. [three.js](https://threejs.org) (MIT) draws the world. Fonts: Big Shoulders and Barlow (OFL). `demo.json` is a real kill with the names taken out. Boss plans are cut down from the Remix guild's raid guides. Because of that this project is GPL-3.0 too: see [LICENSE](LICENSE). Item names, icons and tooltips come from [Wowhead](https://www.wowhead.com/forever). World of Warcraft belongs to Blizzard Entertainment. This is a fan project with no link to either.

# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/ganjnameh/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** everything under 2026-12-15 below; the scene is still uncommitted.

## 2026-12-15: second state `complete` briefed, not started
- **Changed:** nothing. A brief for a `complete` state (about 500 BC, the inscriptions fresh, the royal road, no modern
  paving) was written (`briefs/2026-12-15-ganjnameh-eras-task.md`); no build log and no code for it exist.
- **Reviewed by:** none
- **Left:** the whole `complete` state.

## 2026-12-15: pass 1, work in progress, not committed yet
- **Changed:** `src/scenes/ganjnameh.js` and `src/scenes/ganjnameh/` (`rock.js`, `tex.js`, `site.js`, `light.js`,
  `trees.js`) written; they exist only in the working tree (no commit touches them). About 125 reference photos
  collected (travel sites, a photo site, Wikimedia Commons; no night photo). The terrace view chosen (`refs/r58.jpg`).
  Built the boulder height grid with exact panel recesses, slope boulders, wall, steps, railing, lamps, boards, grass
  and poplars (day 5.05 ms). Compared with r58 and fixed: boulder outline rebuilt as a leaning slab tilted 18°, recess
  shading, lighter greyer granite, smooth boulders with split joints, boards moved into frame, poplars pulled back,
  stair to the boulder's right end, softer night floods. Day 5.5 ms, night ~6.2 ms (headless). Stopped at the usage
  limit (`briefs/2026-12-15-progress.md`, brief `briefs/2026-12-15-task.md`).
- **Reviewed by:** none (no file in `reviews/`)
- **Left:** re-check the day frame after the crest change; the smooth hill left of the boulder; poplars too dark and
  near; paving grid and steps; wall tone; flat grey far hills; the night pass; the phone check; a final comparison;
  people and birds from `src/lib/`; then `built: true`, the loader in `src/view.js` committed, the README.md row and a
  commit.

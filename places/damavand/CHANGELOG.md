# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: on phones, what is far off in fewer triangles
- **Changed** (shared code only, `src/lib/far.js`): things set up many times are drawn by distance in lighter shapes whose loss is about one point of the screen; computers as before. `?far=0` turns it off, to compare.
- **Measured** (phone emulated), triangles: 1.9 to 1.4 million at the opening, 1.7 to 1.4 from 40 m up, 0.4 to 0.25 from 300 m. The first picture comes as soon as before.
- **Checked:** two independent judges, blind, the order swapped: opening, going in, 40 m and 300 m up, day and night: the same in all eight pairs, both times.
- **Left:** the figures on a real phone.

## 2026-12-26: what stands outside the picture is not drawn
Grass, flowers, stones and cushions stand in cells, and the turf that travels with the visitor in squares; three.js leaves out those outside the picture. On a phone view (412 x 915), triangles at the most while walking: 4.7 to 1.1 million. The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.5 to 0.23 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-23 · Site map mended
- **Changed:** the site map has no button to pull floors apart: the hut is too small to see on a map of 25 km.
- **Left:** see README, Known gaps.

## 2026-12-22: the third camp, the summit crater and the site map
- **Added:** the new hut of the third camp, outside and inside on two floors, walkable; the old shelter (outside); 38 tents
  behind rings of stones, some lit at night; the summit crater with its snow, crag, ash, sulphur and steaming fumaroles;
  the site map of the whole place, 18.6 × 25.7 km, with every hut room; a lighter land mesh.
- **Reviewed by:** Codex: unavailable (at its usage limit); checked by the builder against `hut-new-1…5.jpg`,
  `crater-1.jpg`, `crater-2.jpg`, `fumarole.jpg`, `summit-1.jpg`, day and night, desktop and phone.
- **Left:** the hut's real room plan; the other shelters, mosque, villages, glaciers and the Lar dam; people in the camp;
  sharper crags in the west; better sheep; frame time on a quiet machine (last known over budget).

## 2026-12-22: plants and stones underfoot
- **Changed:** grass, flowers, cushion plants and loose stones now travel with the visitor over the whole mountain and
  plain, growing by height, slope, water, roads and snow; gravel and earth in the ground's paint close by.
- **Reviewed by:** Codex: unavailable; checked by the builder against `refs/refs3/fl_fl1_13.jpg`.
- **Left:** as below, less the plants.

## 2026-12-22: the real mountain, at true scale
- **Changed:** the miniature, invented land is replaced by the real one from elevation data: Damavand 12.3 km away with
  its own ridges and gullies, the real hills between, the Delichai and its bluffs, the Lar reservoir, the Alborz to the
  horizon; the viewpoint is now a real spot. Rivers, roads and paths at their mapped places. Explore mode walks, climbs
  and flies over 18 × 25 km up to the summit (it was a 600 m plain with a painted mountain). Snow lies in the real
  gullies. Buttercups with cupped, tilted flowers and leaves, thinner drifts, gaps in the grass, leafy cushion plants,
  a quieter night meadow.
- **Reviewed by:** Codex: unavailable (at its usage limit); the older Codex review's points and the photos were used.
- **Left:** plants round the visitor away from the viewpoint; site map; huts, dam, crater; crags too round.

## 2026-12-22: place folder
- **Changed:** `places/damavand/` made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** URLs for the 198 reference images are not recorded; everything under "Left" below.

## 2026-12-16: outside review and refine brief
- **Changed:** no code. An outside review scored the working-tree pass 3 at realism 5/10, accuracy 5/10, with seven
  findings (summit and snow too even; foothill faces and the left spire; phone framing loses the sun or moon and the
  cone's right shoulder; river too clean; flowers flat and repetitive; night too blue-black on the phone; sheep in a
  line). A refine round was briefed (`briefs/2026-12-16-task.md`): fix the phone sun and moon first, then confirm or
  reject each review point against the photos. No log of that round exists.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator note "not checked against the photos yet"
  (`briefs/2026-12-16-later.md`)
- **Left:** the whole refine round.

## 2026-12-15: pass 3, work in progress, not committed yet
- **Changed:** 189 new reference photos (`refs/refs3/`, none from Commons); proportions and colours measured from the
  day and night match photos; the 10 biggest differences listed and worked: cone rebuilt (per-pixel snowfields, lava
  ribs, purple-grey rock over pink-tan aprons, ~30° under the summit, small crater); small sun top left with light
  raking from the left; baked shadows; 30,000 buttercup clumps in drifts; hummocks; brown rounded boulders and pink
  thorn cushions; bluer, calmer river; mostly grassed foothills with limestone cliff bands; brighter night. Seven files
  in `src/scenes/damavand*` modified. Log: `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** Codex, afterwards (`reviews/2026-12-16-codex-codex.md`)
- **Left:** sun and moon outside the phone frame (blocks committing); foothills still rounder than the real ridge;
  river one channel without cut banks; coarse left Alborz peak; faint Milky Way; frame 8.4 / 9.0 ms day / night.

## 2026-12-15: pass 2 (`07b61c1`)
- **Changed:** small bright sun at ndc [−0.3, 0.88] clear of the engine's clouds, light on the same bearing; engine
  glare dimmed and the scene's own glare sprite; planar mirror for the river; summit gullies fade out upward and the
  pole seam hidden; fractured andesite boulders with lichen; mixed meadow drifts and flowers by kind; tilted coloured
  Alborz strata with snow in gullies; fixed a pass-1 bug that dropped the rocks' scale. Log:
  `briefs/2026-12-15-progress-pass2.md`, brief `briefs/2026-12-15-task-pass2.md`. This is the live version.
- **Reviewed by:** none
- **Left:** the cone surface and the sun glare (taken up in pass 3).

## 2026-12-15: pass 1 (`110f6dc`)
- **Changed:** rounded soft-ridged foothills with droplet-erosion gullies; cone gullies along the fall line, snow cap
  with tongues, browner rock; warmer far Alborz; upright olive grass; river ripples fading with distance; sharper
  boulders; sun at ndc [0.7, 0.8] with the key light from the same direction; a 6.5° portrait pan towards the cone.
  Eight Commons photos in `refs/`. Committed with Masuleh. Log: `briefs/2026-12-15-progress-pass1.md`, brief
  `briefs/2026-12-15-task-pass1.md`.
- **Reviewed by:** none
- **Left:** faint radial convergence at the summit; speckled river glitter; far Alborz strata; frame ~1–1.5 ms above
  the committed version.

## 2026-12-14: first version (`4cb3f46`)
- **Changed:** the scene made, one of the three founding scenes (with Persepolis and Masuleh), by day and night.
- **Reviewed by:** none
- **Left:** tall hay-like near grass with a visible far edge, the river hidden behind it, flat grey far ridges, lumpy
  foothills, plain boulders (as listed in the pass-1 brief).

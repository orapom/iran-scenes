# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 3.8 to 0.39 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: the site map in three dimensions
- **Changed:** `sitemap.js` only: the garden's terraces, side strips and channel at their own heights (1.36 m a wall, `layout.js`), tall slim trees along the axis and low ones in the groves, the pavilion's middle block and lower wings, the gatehouse, the ground behind the pavilion from the OpenStreetMap wall.
- **Reviewed by:** own check, day and night, desktop and phone, five or more parts clicked. Codex: not asked (the map, not
  the scene).
- **Left:** the two garden houses' roofs and domes; no slope outside the walls.

## 2026-12-22: colours of the set view
- **Changed:** beside r01, part by part: the field-stone walls lighter with softer joints, the steps' brick paler, the
  shallow sheet round the big pool ochre again, fresher green in the planes, a darker dead tree.
- **Reviewed by:** own nine-part comparison with r01 and r03. Codex: unavailable (usage limit) for the finished version;
  the next pass must ask again.
- **Left:** as below; the set view's trees show few of the pale trunks of r01; the fountains stand higher than in r01
  (they follow r02); no clouds as in r01 unless the sky picker gives them.

## 2026-12-22: the gatehouse, the front buildings and the court before the gate
- **Changed:** new, from the survey's plan (r46) and photos r62–r86: the gatehouse with its tiled fronts (tile patterns
  drawn in code), portal with the garden's name, twin columns, waving garden side, arcaded upper floor, wooden eaves;
  inside, the passage and vestibule with its folded-kite dome, four rooms, a stair, two upper rooms and the verandas
  (explore level `gate-upper`). The front buildings (outside only) with domes and corner towers, the lane behind them,
  the court with latticed walls, oval pool, steps and entrance walk, the car park. Site map: all of it, three floors.
- **Reviewed by:** own comparison with r48, r62, r75, r76, r79, r82, r86; the stair walked up; day and night.
- **Left:** the rooms inside the front buildings, the bath and service buildings at the upper corners, the pavilion's
  basement; the true places of the two inner stairs; finer relief on columns and capitals.

## 2026-12-22: the pavilion, outside and in
- **Changed:** the pavilion rebuilt from the survey's plans and elevations (r46) and photos r35–r42, r57–r62: stepped
  central block with deep niches and balconies, the orsi and the great door, alcoves with three doors, doorways with
  their stairs and plaster half-domes, three-arched loggias, basement openings, roof domes, balustrades. Inside, new:
  the lower hall, side room, stair, the upper hall of the orsi with its side room, six rooms in the wings, furnished;
  walkable on both floors (explore level `pavilion-upper`). Night after r42. 30 more photos in SOURCES.md. Site map:
  the rooms and the upper floor.
- **Reviewed by:** own comparison with r35, r37, r40, r42, r57, r58; walk test up the inner stair and the outer ones.
- **Left:** the true place of the inner stair, the basement, painted or stucco detail inside; the gatehouse.

## 2026-12-22: second pass, the garden on its true plan
- **Changed:** the plan measured again from the survey drawing (r46) against OSM: 11 walls in uneven bays (the first pass
  had 12, evenly spaced), channel at full width without basins, the big pool's raised basin in its shallow sheet, steps
  with ramps beside them, side walls with clipped hedges, the court behind its low wall. New: field-stone walls, brick
  steps, cascades in separate streams over dark brick, uneven fountains with falling drops, beds and pots after the
  photos, all trees (leafy cores with leaf sprays; planes, cypresses, groves, the dead tree), garden wall and desert
  outside, wall lamps, tree floodlights, 50 m elevation data over the axis. The camera solved from r01. The sun and the
  moon stand in the strip of sky over the axis. One thing per file with `meta`. The site map redrawn from the plan.
- **Reviewed by:** Codex (`reviews/2026-12-22-codex.md`, of the version before: realism 5, accuracy 6; its findings 1
  and 3–8 are worked in here, 2, the pavilion, is next); own comparison with r01, r04, r09, r14, r28, r44.
- **Left:** the pavilion's outside in full and its rooms, the gatehouse, the front rooms, the corner buildings.

## 2026-12-22: site map and explore mode
- **Changed:** explore mode (walk up the terraces from the forecourt to the pavilion's porch, posts round the pools,
  basins and channel and at every tree trunk; fly over) and the site map (`src/scenes/shazdeh-garden/sitemap.js`, a
  worked example of `src/lib/sitemap/`): the garden wall, pavilion outline, roads, walks and steps from OpenStreetMap,
  the scene's built parts with where a click takes you, two levels. Fit to the earth in NOTES.md; sources in SOURCES.md.
- **Reviewed by:** orchestrator (headless: every built area's click lands, unbuilt areas refuse, the marker follows,
  the water stops you; day and night, desktop and phone; map closed costs nothing, open ~0.01 ms a frame). Codex:
  unavailable for this infrastructure step.
- **Left:** the gatehouse and the pavilion's rooms, upper hall and roofs (on the map, not built); wall spacing check.

## 2026-12-22: the moon and sun behind the trees
- **Changed:** the tree crowns no longer cut a gap toward the drawn sun or moon (trees.js, shazdeh-garden.js): the moon,
  its glow and the sun are hidden by the crowns as they rise and set, and only show in the gap of sky over the axis. With
  the shared sky fix (src/lib/sky/behind.js, src/engine.js) the bodies, stars and clouds are also always behind the Jupar
  range. Frames before/after scrubbed through a day and a night.
- **Reviewed by:** orchestrator brief (bug from the live site); Codex: not run (shared-library bug fix)
- **Left:** the bodies are seen only in the narrow gap of sky over the axis, as in reality.

## 2026-12-22: first build
- **Changed:** the scene built from scratch: plan from the site plan and satellite view, 12 cobble terrace walls,
  channel, cascades, basins, the big and upper pools with their jets, beds, pots, hedges, tree rows, the pavilion with
  its wings, the Jupar range from SRTM, 34 visitors; day and night. 56 reference photos (SOURCES.md), 16 measured facts
  (NOTES.md).
- **Reviewed by:** none yet (worker self-review against r01, r02, r25, r26)
- **Left:** Codex and orchestrator reviews, a fix round, `built: true`, publish; known gaps in README.md.

## 2026-12-22: place folder
- **Changed:** places/shazdeh-garden/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole build (below).

## 2026-12-20: task brief
- **Changed:** brief written (`briefs/2026-12-20-task.md`): build the classic view up the central axis from the
  gatehouse, day and night. No build work logged; `src/scenes/shazdeh-garden.js` is still the placeholder (untracked,
  not committed).
- **Reviewed by:** none
- **Left:** collect ≥40 photos and the site plan, measure, build, compare, fix; then Codex and orchestrator reviews, a
  fix round, `built: true` and publish.

# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 4.5 to 0.47 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: the castle rebuilt at its true plan, outside and inside
- **Changed:** a measured plan was found, and the old castle proved about 1.6 times too broad with five of its eight
  towers. Rebuilt from the plan: hill, road, retaining wall, eight towers, walls, merlons, gate; the set view solved
  from the classic photo. New: the lobby, the ramp, both courts, 37 halls and rooms with their vaults, the corridor, the
  stairs, the roofs, museum cases, the park's fence, the courts' night lamps. Explore mode reaches every room and the
  roofs on foot (flood-fill test; no way through the walls found). The site map is drawn from the same plan, with every
  room named. Old `castle.js` and `trees3d.js` removed.
- **Reviewed by:** own review against itto-ghaleye, itto-night-view, the aerial photo and the Commons interiors, day and
  night, desktop and phone. Codex: unavailable (usage limit); the next pass must try again.
- **Left:** see README, "Known gaps": rooms in four towers, the well's shaft, door leaves, people, richer brick mouldings
  in the courts, a more varied slope.

## 2026-12-22: the site map in three dimensions
- **Changed:** `sitemap.js` only: the hill in 3D with contour lines, sampled from the scene's own ground (`src/scenes/falak-ol-aflak/relief.js`, cut off at the hill top), the towers, walls and gate at the heights in NOTES.md; the castle's true plan as a ghost.
- **Reviewed by:** own check, day and night, desktop and phone, five or more parts clicked. Codex: not asked (the map, not
  the scene).
- **Left:** the hill behind the castle beyond the scene's walking ground takes the nearest height.

## 2026-12-22: site map and explore mode
- **Changed:** the scene opts into explore mode (walk the park, the slope, the ramp, the landing before the gate and the
  road round the bastion; fly over; the walls and towers stand as cliffs) and has a site map
  (`src/scenes/falak-ol-aflak/sitemap.js`, the first worked example of `src/lib/sitemap/`): the true outline and two
  courts from OpenStreetMap, the park and streets around, the scene's built parts with where a click takes you, three
  levels. Fit of the scene to the earth and its residuals in NOTES.md; sources in SOURCES.md.
- **Reviewed by:** orchestrator (headless checks: every built area's click lands, unbuilt areas refuse, marker follows,
  floors switch; day and night, desktop and phone; map closed costs nothing, open ~0.01 ms a frame). Codex: unavailable
  for this infrastructure step (not a visual pass of the scene).
- **Left:** the inside (courts, halls, rooms, roofs, rampart walks) is on the map, not built; the scene's castle is
  broader than the true plan.

## 2026-12-22: refine round (outside review and orchestrator review)
- **Changed:** each point checked against the photos and logged (all confirmed; red and purple shrubs kept per the
  16 Dec check). Towers tapered to the photo, the big tower's upper drum straight on its right flank, a recessed dark
  course on its skirt, eroded drum faces; right corner tower lowered to 17.5 m. Gate block rebuilt narrow and flush
  against the right tower with pilasters, a framed window panel with two latticed windows and pointed hoods, portal and
  carved pediment; arched tower windows; the low blind arch left of the gate. Paved landing before the gate on a
  retaining wall, the road round the right bastion down to the ramp. Brick and rubble textures without the regular
  stripes: wandering courses, broad irregular dark bands, restoration patches, washed joints, runnels, angular rubble;
  round-headed merlons; castle colour matched to the day photo. Slope planted in connected masses of ivy and juniper,
  shrubs at the edges, beds of red and purple shrubs, conifers and small trees. Night: narrow floodlight shafts, darker
  walls between, uplight rings at the drum feet and on the step, bollards on the road, short lamp pools. Own phone view
  holding the big tower and the gate. Day 4.6 ms, night 4.7 ms headless at 2560×1600 (pass 2: 6.33 / 4.97).
- **Reviewed by:** none yet (worker's own comparison with itto-ghaleye, itto-night-view, a35-2;
  `briefs/2026-12-22-progress-refine.md`)
- **Left:** see README Known gaps: faint brick hatching, landing and road walls too prominent, ivy stamps close up,
  clear sky and flat front light, dim lower slope at night, town and park foreground, the March 2026 damage.

## 2026-12-22: place folder
- **Changed:** places/falak-ol-aflak/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** per-photo URLs for SOURCES.md (none were recorded when the photos were saved); the refine round and the
  `complete` era below.

## 2026-12-19: orchestrator review of fresh frames (no code change)
- **Changed:** nothing in the scene. The review agrees with all seven points of the 16 Dec review and adds four: tapered
  mud-brick towers with soft edges instead of stepped cylinders with painted stripes; irregular courses, patching and
  erosion runnels; continuous ivy masses, conifers, a clear path and retaining walls on the slope; night pools of light
  at tower feet and ledges, path lamps on the slope, moonlit edges; phone framing of tower and gate together.
- **Reviewed by:** orchestrator (`reviews/2026-12-19-orchestrator-orchestrator-review-19-dec-fresh-frames-.md`; brief
  in `briefs/2026-12-19-task.md`)
- **Left:** all points; the refine round has not run.

## 2026-12-16: outside review and refine brief (no code change)
- **Changed:** nothing in the scene. Outside review: realism 4/10, accuracy 5/10, seven points rated high (tower
  profiles, entrance, approach, masonry, hillside, night lighting, phone framing). Orchestrator check
  (`briefs/2026-12-16-later.md`): points 1–4 confirmed on three photos; point 5 partly rejected, as the red and purple
  shrubs are real, keep some colour. A refine-round brief was written.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`), orchestrator (`briefs/2026-12-16-later.md`)
- **Left:** the refine round (check each point against the photos, fix worst first, frame cost no higher).

## 2026-12-15: `complete` era briefed (not started)
- **Changed:** nothing in the scene. Brief for a second state: the double enclosure with its twelve recorded towers,
  moat and gate, old Khorramabad around it (`briefs/2026-12-15-falak-ol-aflak-eras-task.md`).
- **Reviewed by:** none
- **Left:** everything: collect plans and reconstructions, then build.

## 2026-12-15: pass 2, planted hill and floodlit night (`15d02aa`)
- **Changed:** commit `15d02aa` "Falak-ol-Aflak Castle: round brick towers on the planted hill, ivy wall, floodlit
  night". After the orchestrator review of pass 1: 49 reference photos; tower ratios and day and night colours measured;
  drums tapered, irregular merlons, floodlight brackets, a weathering shader, browner brick with dark bands, greyer
  rubble base, the NE corner tower and return wall; new `veg.js` (ivy, junipers, shrubs, grass, pines, cypresses,
  broadleaf trees as merged cards) and `rocks.js` (bedded rock, the conglomerate knob with its cave); the ramp wall in
  coursed blocks; key light from the left; Zagros ridges and town blocks; shorter, varied night floods, hot spots,
  brighter lanterns. Day 6.33 ms, night 4.97 ms headless at 2560×1600 (`briefs/2026-12-15-progress-before-refine.md`).
- **Reviewed by:** orchestrator, of pass 1 (its points are in the pass 2 brief, `briefs/2026-12-15-progress-before-refine.md`)
- **Left:** overcast sky of the reference, walls regular up close, ivy curtains as rows of blobs, junipers too light and
  few, town barely visible, park foreground of the photo not modelled, smooth ridges; `trees3d.js` left unused.

## 2026-12-15: pass 1, first build (not committed on its own)
- **Changed:** 28 reference photos; the classic view from the park below the entrance side chosen; `castle.js`,
  `textures.js`, `geo.js`, `trees3d.js` built; crown gap and a wall z-fight fixed; stone and brick toned honey-buff;
  camera moved closer. About 5.8 ms day, 5.3–7.2 ms night (noisy) at 2560×1600 (`briefs/2026-12-15-progress-pass1.md`).
  Committed together with pass 2.
- **Reviewed by:** orchestrator (review in the work folder's REVIEW.md, not copied here; its points are summarised in
  the pass 2 brief): massing and night light good; plants like floating balls, slope, wall wear, setting, night
  foreground and front shade to fix.
- **Left:** everything handled in pass 2.

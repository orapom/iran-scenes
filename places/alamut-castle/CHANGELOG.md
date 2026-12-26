# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: opens sooner and without a standstill, the picture the same
- **Changed:** the build stops between the pieces of the rock, the land, the sheets and the orchards; each tone of the ground is read once and not once for every point (`land.js`).
- **Measured** (emulated phone, processor slowed four times): first picture 9.6 to 5.3 s, longest stop 1.5 to 0.6 s.
- **Checked:** every shape and sheet of both eras equal by checksum; three views equal but for birds and clouds. Nothing new was built, so no review.

## 2026-12-23 · Site map mended
- **Changed:** the site map shows one state at a time (today or complete), and the castle stands on its rock. Checked at phone size in both states.
- **Left:** see README, Known gaps.

## 2026-12-22: next pass, steps 2-4: walk in, the rooms, the map
- **Added:** explore mode in both states. `complete`: a real gate passage (white-plastered, studded leaves, two guard
  rooms), courts and stairs up the crest, two inner gateways, four storerooms, a dwelling room and a kitchen, the great
  room with its anteroom, the library, the open cistern with its vine; each in its own file, taken from the survey plan
  where it is known (NOTES.md, "Plan") and said to be invented where not. `today`: a railed walkway over the crest.
  The people come from the shared library. Close up, the walls show small rubble and the rock its pebbles.
- **Reviewed by:** the worker against the photos and the plan, and a flood test on the explore grid (every built room
  is reached on foot from the landing); Codex: unavailable (usage limit).
  A site map of the whole place (54 areas on four levels, 12 of them not built yet); every built area's click was tried.
- **Left:** see "Known gaps" in the README; frame times to be measured again on a quiet machine.

## 2026-12-22: next pass, step 1: stone, cliff, hills, scaffold (both states)
- **Changed:** the walls' joints are soft and full of pale gypsum instead of black cuts, so the stone reads as rubble
  from afar and at night (`com/c33`, `com/c44`); the rock under towers and walls broken into beds and blocks, no smooth
  cones; light thrown back into the clefts (no black holes); the hills behind lost their sheer sides and dotted rills;
  the path's landings lie on the drawn ground, uneven and earth-coloured; the grass on the rock goes grey at night.
  `today`: scaffold two poles deep, tied at every 2 m lift, rust-coloured; shelter roofs tilted up to the front as in
  `com/c33`; fewer, smaller holes in the face.
- **Reviewed by:** the worker against the photos; Codex: unavailable (usage limit).
- **Left:** see the entries above.

## 2026-12-22: refine round (both states)
- **Changed:** `complete`: the spur below the castle dry and stony (straw grass, green only in hollows, bare earth,
  scree, ~2300 loose stones, ~300 rock ledges, few dry shrubs); the straight walled stair replaced by a mountain path
  of short rough flights and earth landings, and a gatehouse at the east wall (the survey's entrance); the loose rock
  blocks under walls and towers replaced by a continuous rock skirt in the slab's own material; walls in stepped
  lengths with bare rock between, lower inner blocks, one hoarding; masonry keeps its mixed stones at 250-300 m; a
  deep saddle behind the crag and sharper far ranges with snow in the gullies; softer torch spill at night, brighter
  moonlit rock; the phone view closer. `today`: no even striping on the rock (fewer, broken bed partings), the ruin's
  foot on a rock shelf with a rock skirt (no cloth drape), scaffold and railing tubes in 3D, thicker shelter posts,
  weaker lamp spill on the rock. Frame (preview machine, load ~40 from other workers): complete 6.4-10 / night 6.5 /
  phone 4.0 / 4.3 ms; today 4.6 / 6.4 / 3.0 / 3.4 ms at 2560x1600 and 375x812.
- **Reviewed by:** CODEX.md and CODEX-complete.md points checked on the photos (log in the worker's PROGRESS.log).
- **Left:** the real sky now opens on the date's weather (22 Dec: overcast, sun faint); the path's landings are flat
  plain colour; the far ridges are still soft at 1x; today's ruin is still rounder than c33's face; the village is
  barely in view.

## 2026-12-22: place folder
- **Changed:** places/alamut-castle/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** most reference image URLs were not recorded (SOURCES.md rows say `unknown`); the refine round below.

## 2026-12-19: orchestrator review of `complete` (refine round still not run)
- **Changed:** no code. Seven points on `complete` added to the brief, worst first: lawn-like slope (should be dry,
  stony, ledged), straight "railway" stair, boxy rock ledges, one tall unbroken castle block, soft background ranges,
  orange night patches, small castle on the phone (`briefs/2026-12-19-task.md`).
- **Reviewed by:** orchestrator (`reviews/2026-12-19-orchestrator-orchestrator-review-19-dec-do-the-refine.md`)
- **Left:** run the refine round for both eras: check each review point on a named photo, CONFIRMED / REJECTED, fix
  worst first, frame ≤ 10 ms.

## 2026-12-16: outside reviews and a refine round briefed
- **Changed:** no code. Outside reviews: `complete` realism 5/10, accuracy 4/10; `today` realism 5, accuracy 5, but
  made on the old pass-2 village frames, not the committed `today`. Later notes: the ruin hangs like cloth, scaffold
  should stand in bays, roofs float, ledge rocks read as separate blocks, stonework smooth at DPR 1
  (`briefs/2026-12-16-later.md`). Refine round written into the brief.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex-complete.md`, `reviews/2026-12-16-codex-codex.md`)
- **Left:** a fresh outside review of the current `today`; the refine round.

## 2026-12-16: the complete castle of about 1200 and today's ruin, switchable (a0235d0)
- **Changed:** passes 3 and 4. The owner said the village view did not show the castle and asked for both states.
  New `top.js`, `masonry.js`, `kit.js`, `complete.js`, `today.js`, `mist.js`, `shadow.js`; `fore.js` dropped from
  use; camera moved into the air off the south-east spur. Pass 4: masonry as a per-lift Voronoi shader (no
  wallpaper), squatter drum tower, hall and domed block, fewer towers on rock ledges, ruin rebuilt as a rubble mass
  with ~2 m scaffold bays, decks and shelters on posts, badland gullies, mountain ring, static shadow map, night torch
  pools, Milky Way re-aimed. `places.js` gained `opens: 'complete'` and `completeYear: 1200`.
  Frame 6.5-9.2 ms (`complete`), 7.0-7.8 ms (`today`) at 2560 × 1600 on the preview machine.
- **Reviewed by:** orchestrator, after pass 3 (`reviews/2026-12-19-orchestrator-review-after-pass-3-do-pass-4-not-publis.md`;
  file dated by its copy, written 16 Dec)
- **Left:** tower tops fairly even; ledges read as separate blocks; faint Milky Way; mist mostly below the view; ruin
  larger and rounder than `com/c33`; badland gullies a little regular; frame time over budget.

## 2026-12-15: the tilted rock slab with the castle on its crest, orchards and village below (dddbb5a)
- **Changed:** passes 1 and 2, a new scene. 128 reference images; view from Gazor Khan's car park below the
  south-west face; pass 2 rewrote the rock as one slab of long parallel dipping beds with lips and clefts and a
  re-measured crest, lowered the camera, added a village foreground (`fore.js`), rebuilt houses, crest walls,
  shelters, scaffolding and night pools of light. Day 6.25-6.8 ms, night 7.0 ms.
- **Reviewed by:** orchestrator, after pass 1 (`reviews/2026-12-15-orchestrator-review-not-accepted-yet-pass-1-log-progr.md`)
- **Left:** the castle hardly shows from the village (led to passes 3-4).

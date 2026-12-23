# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-23: pass 3, true outlines, and the places before and beside the gate
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores-2.md` opened this pass; another independent scorer closed it (`reviews/2026-12-23-opus-scores-3.md`).
- **Scores, before to after:** whole 5.5/5.5 unchanged. Mean change of the parts this pass worked on: realism +0.31, accuracy +0.5; of the parts it did not touch:
  +0.3 and +0.0 (the scorers' own noise). New parts: car park 4.5/5.5, south garden and square 5/5, south path 5.5/5, playground 4.5/4. Found and open: green cabin
  turned wrong, plaza's east corner 5-6 m too far, trees in the west not drawn when flying over the plaza, the wood too thin.
- **Outlines mended** (NOTES.md, "Outlines measured again"): tunnel of lights turned 2° and moved at the gate, stepped walk south of the bridge 4-5 m east, bridge
  turned 10°, kiosk, round pool, the statues on its rocks; the metal stair's head 2.7 m and its upper flight 13°, weighed between the leaning
  satellite picture and two photos. The rock was baked again under the stair. The two tiled walls across the pool. The coffee house's floor stands
  on a stone wall instead of in the air; two lamp posts that hung in the wide steps' opening stand on the terrace.
- **New:** car park and end of the boulevard, drive and forecourt, islands with painted kerbs, walled median, orange trees, poles with wires, double-armed
  lamps, high mast, fifteen parked cars; south lawn and its building; the square with the round basin; the path with five platforms up to the bridge;
  the playground; two clearings; benches, yellow bins, lanterns; over 400 more trees and bushes. All to their crooked outlines, day and night.
- **Also:** 39 invented town houses that stood on the car park and the boulevard are gone; bare earth beyond the yard wall; the scrub on the far slopes no longer
  stands in rows; paler, more even brick and a taller finial on the gate.
- **Done differently:** every outline drawn as a line over the satellite picture first, and at the end a frame from 2 km up laid over it: errors show
  at once. The two gate photos' cameras read from the gate's width, then compared side by side three times.
- **Checked:** ray test (55 152 points over the larger bounds, none without a surface; caves as in pass 2); thirteen walks with real keys, among them car park to gate, gate into the tunnel,
  gate to playground, square along the south path (in four pieces) to the paving below the bridge, metal stair to the big cave, terrace to twin cave, up the wide steps, up the
  stepped walk under the bridge. Three more along the south path failed: one
  found benches standing in the way (moved since), and in two long ones the tool's own shortest way ran over the rock's foot beside the path. Day, night, desktop,
  phone; console clean; site map check and check-places clean. Opening view against the version before, in turn: 5.95 to 5.86 ms by day, 6.93 to 7.14 by night: no difference
  that can be told from noise.
- **The opening view:** the eye moved 1.4 m and turned 1.5°, because at its true place the stair would stand in it, which the photo contradicts. The big fallen block looks larger than before.
- **Left:** promenade and north-west half of the park, upstream valley, Salman Park; the small building's inside; slot width, cave mouth, coffee-house room, people (next
  pass); grass is still single tufts; asphalt has few of the photo's cracks; crowns thinner than in the photos; the cars are plain near by; the paving is too clean.
- **Seen by the orchestrator before publishing, for the next pass:** some bushes along the car park grow out of the asphalt before the low wall; from the air the land outside
  the detailed block shows a repeated blotch pattern with a hard straight seam; grass is still single tufts.

## 2026-12-23: pass 2, the rock from near, the slot, the inside of the big cave, the stairs
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores.md` opened this pass; another independent scorer closed it (`reviews/2026-12-23-opus-scores-2.md`).
- **Scores, before to after (realism/accuracy):** slot 4/4 to 5/4, stairs 4.5/4.5 to 5.5/5, big cave inside 4.5/4.5 to 5/5, whole 5.5/5.5 unchanged. Parts this pass did not
  touch moved by up to 1 between the two scorers, mostly down, so half a point is within the noise. New and still open: outlines off the satellite (light tunnel, metal
  stair, walk south of the bridge, slot width), the coffee house's floor, the divider walls of the round pool.
- **The rock from near** (slot, both caves, west jamb): knife edges, flat facets and stretched texture had three causes: the baked mesh is made for eight metres
  and more, the shader showed its flat faces on purpose, and the texture's direction came from smoothed normals that did not fit the faces. Now the mesh is
  divided and broken up in the page round the visitor (`rock-near.js`), the shader uses smooth normals near, and the texture follows the real faces.
- **Slot:** a stream bed of gravel, cobbles, silt, blocks, oleander, almond and herbs instead of the bare green sheet; massive, scooped lower walls, beds above.
  All inference: no photo from the ground was found (NOTES.md, "Slot").
- **Big cave inside:** daylight from the mouth on walls and floor; pale, flaked, scooped walls; the mouth an eye shape with a low curtain of drip
  stone instead of a row of teeth; the ridge across the floor. The west jamb breaks into upright faces instead of lumps.
- **Twin cave:** pillar and jambs in folds, wider at the foot, massive rock round them.
- **Stairs:** the wide steps are cut open through terrace, lawn and walls; no rock on the metal stair, which has grey steel treads, a concrete foot and a
  gravel path before it (also on the site map).
- **Two old faults found on the way:** all stone walls were turned inside out (hence the grey band above the brick and the joints like black holes at
  night); the bake threw away wall triangles beside plain ground (hence the torn feet of the walls).
- **Done differently:** relief made in the page from the baked mesh instead of a finer bake: a finer bake of the slot alone cost 600 KB, this costs none. Old and new
  version timed in turn in one browser: differences of 0.1 ms can be read on a busy machine.
- **Checked:** ray test (38 402 points of open ground, none without a surface; caves: 1 of 7 503 without a floor, at a wall); five walks with real keys, gate to
  pool, metal stair to big cave, plaza to twin cave, up the wide steps, slot to its end; day, night, desktop, phone; console clean.
- **Left:** a few thin spikes and dark notches high on the slot's walls; the boulders of the slot are smoother than broken limestone; the high slot walls
  still show even courses; the hood over the big cave and the second hollow beside it (review, "big-cave-outside") are untouched; from the photo's own
  camera the metal stair still shows where the photo has none; planters with flowers on the steps; grass tufts too solid.

## 2026-12-23: fixes after the outside review, before the first publish
- **Reviewed by:** an independent reviewer that had not built the scene (`reviews/2026-12-22-opus-review.md`: four blockers, fifteen
  findings). Codex: unavailable (not installed on this machine); the next pass must try again.
- **Blockers:** the ground north-west of the grove is closed; the slot now ends in a bend of its north wall, and the walk stops before
  it; the holes in the caves came from the bake throwing away small corners of surfaces that went on in the next chunk; the basin's and the
  pool's water ends inside their walls. A ray test every metre over the whole bounds and every half metre in both caves is in
  `briefs/PROGRESS.md`.
- **Rock:** the relief is made of broken beds: blocks between joints, undercut at the foot, with slopes that step down along the beds; new
  textures (chips, pits, grit; courses with a shadow under each ledge) instead of the drawn crack net and wood grain; the lip before
  the cave runs level, with hollows of earth and herbs; the two landmark blocks cut by their own planes; the west jamb dark and craggy, with
  its long crack; drip stone in tapering curtains; the brow over the big cave, the grey apron full of shrubs.
- **Views:** the photo from the west hall and the one from the metal stair now fit (the second camera was solved again: NOTES.md).
- **Waterfall:** black wet tufa with dry ochre pillars, a hollow under the lower ledge, many thin broken threads of water, plants on the ledges.
- **Trees:** a second, feathery spray, more shapes of the two commonest kinds, lighter grey-green crowns, a grove of about 590 trees and shrubs.
- **Also:** gullied bare ridges across the plain; one floor for the coffee house; pool statues (two flamingos, two cranes, a crocodile);
  the green cabin's mossy roof, the red cabin's one slope, a paler town; the grove meets the tunnel's paving; people lit by
  the lamps, a warm lamp and the blue beam in the court; only the lamps that reach the view are worked out.
- **Left:** frame time on a quiet machine (see README.md, "Frame time"); the walls near the coffee-house mouths and inside the caves are
  still coarse and sharp-edged close by; the opening view by night is still over the 6-7 ms asked for; the front rock keeps some fine dark fissures; leaves are cards; the gaps listed in README.md.

## 2026-12-22: first version
- **Changed:** the whole gorge as one walkable place: both walls, the big cave, the twin-mouthed cave with its coffee house, the
  narrow slot, the plaza with its terraces and cabins, the stepped walk, bridge, metal stair and wide steps, the pool, basin,
  waterfall and geese pool, the statues, the gate, the forecourt and the tunnel of lights, the grove of eight kinds of tree, the plain, the
  town and the ridges; the night with its coloured lamps; the site map. Six photos were solved together for the camera and the heights: the
  high mast is about 27 m, not 19-20.
- **Reviewed by:** the builder, against the photos (`briefs/PROGRESS.md`). Codex: unavailable (not installed on this machine); the next pass
  must try again.
- **Left:** the gaps listed in README.md; not built: the upstream valley, the ruined enclosure, Salman Park. Bird library: rock nuthatch,
  wheatear and laughing dove are missing.

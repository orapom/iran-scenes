# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 4.5 to 0.58 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: pass 4, second part: the great cones
- **Changed:** 24 broad cones now carry the skyline, with the smaller ones round them; the rock is browner; walkers on the main
  street; scrub and tall grass before the viewpoint; the home's front lit evenly by its lamp; the stone steps clear of the ground.
- **Reviewed by:** Codex: unavailable. Own comparison with c66 and mn-2831650.
- **Left:** see "Known gaps" in README.md.

## 2026-12-22: pass 4, the whole village on its true plan, walkable
- **Changed:** everything rebuilt; the earlier layout had been invented. Ground from elevation data; streets, stepped lanes
  and bridges from OpenStreetMap; 270 houses at the places and sizes of their real roofs (126 more placed by eye or
  estimated); about 1000 trees where crowns stand. The cones are one fused rock made from a distance field, with
  niches for more than 400 doors and windows. Houses have real reveals, balconies, shops and yard walls. New: the walled stream and bridges, lanes with steps, poles and wires,
  parked cars, villagers, a furnished home in the rock to walk into, explore mode (walk and fly), and the site map.
  The viewpoint is solved from c66.jpg: across the stream, lower and wider than before.
- **Reviewed by:** Codex: unavailable (usage limit; asked on 22 Dec, the next pass must try again). Own review against c66, a-22, a-2, a-4, a-12,
  a-28, mn-2831650, night-commons. The eight points of the 20 Dec review were taken up in the rebuild.
- **Left:** see "Known gaps" in README.md.

## 2026-12-22: place folder
- **Changed:** places/kandovan/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the eight points of the second outside review (see below); SOURCES.md rows have no recorded URLs.

## 2026-12-20: second outside review
- **Changed:** nothing in code. Realism 5/10, accuracy 5/10, 8 points on the refined scene: rock formation, village
  layout, cave openings, night readability on the phone, stairs, house facades, backdrop, trees; keep the sun and moon,
  the flat roofs and the magenta rock lighting.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-codex.md`)
- **Left:** all 8 points not yet checked against the photos or acted on.

## 2026-12-20: refine round (5e8af45)
- **Changed:** every point of the first review checked against photos and confirmed. `cones.js` rewritten: blunt
  lumpy thumbs fused on rock masses with deep clefts, notches and hollows; openings rebuilt as niches and dents;
  houses in loose broken rows wedged between the cone feet with stepped lanes; gullies, rock bands and 14 hill groups;
  mixed tree kinds in groves; night as lamp pools, 10 % floodlights and one magenta group, moonlit grey-blue rock, white
  LED windows; phone camera re-aimed; wall weathering and stronger tuff normals. Day 7.9 ms, night 7.2 ms at 2560×1600.
  Commit 5e8af45 "Kandovan: lumpy tuff cones full of homes, a fuller village, the night floodlights".
- **Reviewed by:** orchestrator (`reviews/2026-12-19-orchestrator-orchestrator-review-19-dec-fresh-frames-.md`, the
  brief for this round) and Codex (`reviews/2026-12-16-codex.md`); log in `briefs/2026-12-20-progress.md`, brief in
  `briefs/2026-12-19-task.md`.
- **Left:** houses keep box edges and level roofs; cone surfaces smoother than real tuff close up; no people, cars or
  animals; the stone-lined stream channel is missing; frame above the 6 ms budget.

## 2026-12-16: first outside review
- **Changed:** nothing in code. Realism 4/10, accuracy 4/10, 7 points: evenly fluted needles, houses a separate tier of
  brick boxes, openings stamped on smooth rock, night crowns lost under amber squares, a smooth hillside, trees all one
  silhouette, the phone crop clipping the right rock group. The orchestrator confirmed all of them.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex.md`); orchestrator note in `briefs/2026-12-16-later.md`
- **Left:** all 7 points, done in the refine round of 20 Dec.

## 2026-12-15: pass 2 (5462b3b)
- **Changed:** about 80 more photos from outside Commons; cones as slim spires and sugarloaves with uneven flutes and
  snapped tips, greyer tuff, a faster cone build; door stairs and lintels; houses of stone, mud and brick with
  balconies, outside stairs and roof clutter, rows up to the cone feet; khaki steppe hill with shrub dots, ash scars,
  footpaths, outcrops and about 40 lone cones; night floodlights on about a quarter of tall cones; lobed tree crowns.
  Commit 5462b3b "Kandovan pass 2: fluted irregular cones, rubble and mud-brick village, dry steppe hill, patchy night
  lights".
- **Reviewed by:** orchestrator (its review is the pass-2 brief); log in `briefs/2026-12-15-progress-before-refine.md`
- **Left:** cones like draped cloth, houses like a grid of boxes, flat hill, orange night wash, identical trees (first
  outside review).

## 2026-12-15: pass 1 (3b3fc35)
- **Changed:** the placeholder replaced: about 90 photos gathered; terrain (stream, house terraces, cone band, ash,
  hill), 552 cones clustered to about 120, houses, poplars, willows and walnuts, stream, terrace walls; baked sun
  shadows through the cones and baked night lamp light; camera lifted to y = 46. Day 5.75 ms, night 5.24 ms, phone
  4.3 ms. Commit 3b3fc35 "Kandovan: tuff cone homes with windows and doors above the village, poplars by the stream,
  lit windows at night".
- **Reviewed by:** none (brief `briefs/2026-12-15-task-pass1.md`, log `briefs/2026-12-15-progress-pass1.md`)
- **Left:** cones too smooth and alike, plain brick houses, flat hill texture, even golden night, blobby trees.

# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: opens three times faster on a phone
- **Changed:** the painted tiles, rugs, bricks and stones (94 drawn pictures, over 4 of the 4.6 s of the build) are drawn by workers beside the page and kept on the device (`tex/drawn.js`, `tex/drawn.job.js`, `src/beside.js`). The drawing files no longer need three.js (`tex/sheet.js`). A picture that several materials share is made once.
- **Measured** (emulated phone, processor slowed four times): first picture 18.8-22.4 to 5.5-6.3 s, on the second visit 4.0-4.5 s; longest stop 6.5 to 0.5 s.
- **Checked:** every shape equal by checksum. The pictures are the same drawings, but the worker's browser canvas softens some edges a little differently: 0 to 2 % of the points of a sheet, most of them by a few of 255. In the scene the mean difference is 0.004 to 0.02 of 255 by day on a computer (eight views), up to 0.18 at night on a phone (five views). Nothing new was built, so no review.
- **Left:** as below, without the long step.

## 2026-12-26: the build in steps, the picture the same
- **Changed:** the parts are made one after another with a stop between, so that the page goes on while it opens: longest step 8.2 to 3.5 s with the processor slowed twice. The time to the first picture is not shorter for it.
- **Checked:** every shape equal by checksum. Nothing new was built, so no review.
- **Left:** one step of 3.5 s (the painted tiles of the hall's court front); what was left in the pass before.

## 2026-12-25: rooms keep their own light
- The west and the east hall, the way in and the upper rooms; the warm light before sunset now comes in at the windows and thins out with depth, and columns are stone-coloured at dusk, not violet. The north-east room is not named yet. The rooms and their openings: `rooms.js` in the scene's folder, used by the shared sky (`src/lib/sky/rooms.js`).
- Reviewed by: two blind Opus 5.6 judges, live beside new (light and colour only); the new one better in every pair, a court unchanged.
- Checked: noon, sun 3 degrees up, blue hour, night, inside, from the court and from the air; phone size; no console errors.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still on a winter morning.
- The coloured glass goes with it: the pools of colour on the rugs, their glow on columns and vaults and the beams in the air. After sunrise they reach deep into the hall, toward noon they draw back to the windows, in the afternoon and in high summer there are none, as in the real hall; the eye then opens a little to the glass's own light.
- The scene opens on 24 December at 08:20, the hour it was composed for.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: pass 12 — connected muqarnas, the south iwan's tiles from the photo, white lamps in the hall, daylight in the side rooms (Codex: unavailable)
- **Reviewed by:** a Claude review before the pass (`reviews/2026-12-22-REVIEW-12.md`: realism 6, accuracy 7, completeness 8). Codex: unavailable (usage
  limit); still owed. Not reviewed since.
- **Fixed (review 12):** 1 every hood is now one closed surface: folded tiers of nearly square facets, under every foot a sloping soffit with a cut-tile
  rosette and six points (r34, r35), no loose blocks; 2 the south iwan's tiles drawn anew after r38: pale spandrel with fine vines and turquoise corner
  medallions, blue squares with ochre wreaths, rose and rosette strips, three pointed panels in brick arches with a row of cartouches over them; 3 the hall's
  lamps neutral white, one to a bowl, thrown up strongly; bowls copper (r39); 4 the upper rooms: light from their window and lamp, dark corners, soft shadows
  under things, real rugs (they were grey: the runner's picture did not repeat), stuffed cushions, the tray clear of the floor; 5 rugs wine red, their fields
  filled with small sprays; 7 portico, entrance and vestibule: star tiles in turquoise, black and buff, ribs that stand out, light from the open side only,
  even brick; 8 street doors no longer flicker at the foot, stained stone, the portal's floodlights on arms, cables, iron covers; visitors in varied dress.
- **Finding 6 (blank lozenges on the banna'i arches), solved another way:** the square Kufic is still unread, so it is not set. The nearest arch in r39 has no
  writing there, only brick lozenges one in the other: that real pattern now stands on every arch.
- **Facts:** the portal's blind arch is pointed (r30). r39, saved in pass 10 without its source, has its row in SOURCES.md.
- **Not done:** the joined shoulders of finding 8: the figures belong to the shared people library (noted for it).
- **No new sculta relief:** the muqarnas facets are laid in code, as before (sculta's booleans refuse cells that share faces).
- **Checked:** 25 walking routes: 24 at once, one had not reached its start when the machine was slow and passed when given time; 28 map areas, three of them
  likewise; 29 explore shots inside and out; day and night on desktop and phone; no console errors.
- **Left:** frame time over budget (README); most bands, the tablets and the Kufic unread; muqarnas counts estimated; upper, north-east and outer east rooms assumed (no
  photo); the vestibule's mosaic band coarser than r32; the north iwan's great spandrels still bold gold scrolls; faces and shoulders of near figures; Codex review.

## 2026-12-22: pass 11 — portal, vestibule and north iwan rebuilt from the photos, deep muqarnas, the hall's night light (Codex: unavailable)
- **Reviewed by:** a Claude review before the pass (`reviews/2026-12-22-REVIEW-11.md`: realism 6, accuracy 6.5, completeness 7.5). Codex: unavailable (usage
  limit); still owed. Not reviewed since.
- **Fixed (review 11):** 1 the north iwan's walls are each one great framed picture, brick ribs on every arch, the soffit in chains of cartouches; 2 muqarnas
  with broad hanging blocks before deep dark hollows, in clusters, starting below the arch's springing; 3 the portal rebuilt to sizes measured on r30:
  round-shouldered arch, ribs of cut brick, arched and square panels, mosaic niches, stone door frame with rope and carved corners; 4 the vestibule after
  r32: mosaic band, blue tympanum, studded door, brick courses that follow the arches; houses, trees and ridges close the street's far end; 5 dusky, uneven
  tiles over the middle aisle, finer ribs, a new floral band on its arches; 6 rugs with small dense flowers, finer borders and a stronger pile; 7 by night
  the windows' colours lie on the paving, less warm fill, the portal floodlit; 8 every window bay its own colours, lozenge transoms, more yellow and green.
- **Facts:** the portal's inscription is whole (its last words read letter by letter); the basmala over the vestibule's inner arch is set; the east hall's
  boards show pictures (made up). The square Kufic stays plain: still unread.
- **Also:** the hall by night after a real photo (r39); the east hall lit by its lamps; pier strips and brick ropes on every front as in r14, r30, r37; the
  upper room's shelf niches are real recesses; paler brick; old glaze colours less bright.
- **Rejected:** larger teeth on the capitals (left from pass 10): measured on r01 there are two to a flute, about 0.8 of a flute's
  width high; ours have the same count and stand 1.2 high.
- **Faster:** the sun is worked out only where a window lies toward it (the untested patch of pass 10, now measured: all but the same
  picture, 3–9 % less GPU time by day, none at night). The frame is still over budget: best 8.3 ms by day, 7.9 at night (README).
- **Checked:** all 25 routes walked with the real keys: 21 at once; four stopped at first (a gallery wall drawn too far in, a hood too low over the
  lanterns' stair), put right and walked again; all 28 built map areas reached; 25 explore shots inside and out, day and night on desktop and phone,
  no console errors.
- **Left:** most bands and the Kufic unread; muqarnas counts estimated; the vestibule's sizes estimated; upper and north-east rooms assumed and evenly lit; the
  frame time; the south iwan's hood is pale where the sun strikes it; Codex review.

## 2026-12-22: pass 10, columns — new shafts and capitals (Codex: unavailable)
- **Reviewed by:** the orchestrating session before the pass (REVIEW-10, findings 1 and 2). Codex: unavailable; still owed. Not reviewed since.
- **Fixed:** 1 the shaft's flutes are broad and rounded with a sharp groove, start upright under the teeth and bend into the twist in one
  crisp knee (r01, r06); 2 the bell has one upright palmette on each face and each corner: a pointed ribbed leaf between nested fingers (r01).
- **Kept:** 20 flutes, not the review's 12: r01 shows about nine on the visible side, and their spacing gives 19 to 21 round the shaft.
- **How:** sculta lofts the flutes straight and `convert.mjs` turns them into the spiral; the far columns' shaft has its own lighter loft.
- **Checked:** the opening view on top of the live site, day and night on desktop, day on the phone, no console errors; 669k triangles by
  day (763k before). Not checked: explore mode, the phone at night, frame time (machine overloaded).
- **Left:** the teeth are smaller and closer than in r01; finding 4 (middle vaults) and 8 (night light).

## 2026-12-22: pass 10 — rugs redrawn, brick window reveals, brighter glass (Codex: unavailable)
- **Reviewed by:** the orchestrating session before the pass (REVIEW-10: realism 6, accuracy 7). Codex: unavailable (usage limit); still
  owed. Not reviewed since.
- **Fixed (review 10):** 3 the window recesses' arches are brick, courses following the curve, lit by the glass, no longer like boards;
  5 rugs with a clear field, scalloped corners, lobed medallions and straight edges; 6 clear panes brighter, a stronger glow round the
  windows by day; 7 softer coloured light on the columns.
- **Tried and put back to pass 9:** 4 the middle vaults' muted tiles (too dark against r08); 1 and 2 the new shafts and capitals (drawn,
  not yet converted to a mesh).
- **Checked:** the final build on top of the live site, day and night, desktop and phone, no console errors; the first 13 walking routes
  (hall, court, iwans, east hall, stairs, gallery, roof) with the real keys, none stopped; the remaining routes not walked again.
- **Left:** 1, 2 and 4 above; 8 night light against a real night photo; the Kufic panels unread; frame time not measured (machine
  overloaded) and still over budget.

## 2026-12-22: pass 9 — columns, glass, vault tiles and rugs rebuilt from the photos; people (Codex gpt-6.3-astra)
- **Reviewed by:** Codex gpt-6.3-astra before the pass (`reviews/2026-12-22-CODEX-9.md`: realism 5.5, accuracy 7). Not reviewed since.
- **Fixed:** 1 daylight: stronger sun, narrower penumbra, the piers and reveals lit by the glass, a less red bounce, people and columns cast
  shadows in the pools; 2 the leaves' real nets of wheels, pentagons and stars, and timber that stands proud of the glass; 3 columns (sculta):
  the palmettes as one crisp skin, a vase under every flute, 40 teeth, softer impost carving, granular cream-grey stone; 4 banna'i laid brick
  by brick, finer nets, rose domes and floral arches; 5 brick piers with joints and stone skirting; 6 rugs with thickness, edges, fringes and
  tiles showing between them; 7 glass and timber lit from inside at night; 8 the phone looks down the hall.
- **Rejected:** the part of finding 4 and of FACTS that asks for the square Kufic: its drawing is traced in NOTES.md, but its words are not
  read, so by the rule for holy sites the panels stay plain.
- **Added:** visitors in the hall and the court. An invented knot pattern that looked like Kufic is gone from the banna'i elsewhere.
- **Faster where unseen:** from the set view only what the open door shows of the court is drawn; columns behind the eye are left out.
- **Fixed on the way:** a jump to a spot without a floor could land under the building.
- **Checked:** 25 routes walked with the real keys, none stopped; all 28 built map areas reached; day and night, desktop and phone shots; no console errors.
- **Left:** frame time over budget (README); the Kufic panels and most bands unread; every window bay its own colours; muqarnas counts; evidence
  for the assumed rooms, which are bare and evenly lit; tile walls of the north iwan repeat.

## 2026-12-22: pass 8 — readable inscriptions, new muqarnas, coloured night court; the last rooms of the plan (Codex: unavailable)
- **Reviewed by:** a Claude review before the pass (`reviews/`, REVIEW-8: realism 6, accuracy 7, completeness 7). Codex: unavailable
  (usage limit); still owed. Not reviewed since.
- **Fixed (review 8):** 1 muqarnas as tiers of niches with hanging feet; 2 the invented scroll is gone: three real inscriptions, other
  bands plain; 3 roofs and quarter: parapets, spouts, seams closed, brick courses at true size, houses with doors and windows, paved alleys;
  4 night court: coloured floodlights, darker sky; 5 vault tiling with a tone, tilt and gloss of its own per brick; 6 window leaves with
  ten-fold stars; 7 quieter, finer, worn rugs; 8 columns in veined cream-grey stone. Carved dado on the piers. KEEP list kept.
- **Rejected:** nothing.
- **Added:** the east hall's recesses and windows, the south door's porch, the well chamber and its passage, the small north-east yard with
  two arcades, furnishings in the small rooms. Their plan is measured, the rest assumed (NOTES.md).
- **Checked:** 25 routes walked with the real keys, none stopped; all built map areas reached; day and night, desktop and phone shots; no
  console errors.
- **Frame time:** still over budget, not measurably different from pass 7 (README).
- **Left:** the unread inscriptions, evidence for the assumed rooms, muqarnas counts, people, more window colourings, light in the upper
  rooms, frame time.

## 2026-12-22: pass 7 — deep muqarnas, six panel designs, new domes; the last stairs and upper rooms (Codex: unavailable)
- **Reviewed by:** a Claude review before the pass (`reviews/`, REVIEW-7: realism 6, accuracy 6, completeness 6). Codex: unavailable
  (usage limit); still owed. Not reviewed since.
- **Fixed (review 7):** 1 night hall: whiter lamps, visible bulbs, more light on columns and middle domes; 2 muqarnas: fewer, larger cells
  that slope and hang, shaded in their depths, wide black-and-white rosettes, paler grounds; 3 six panel designs instead of one vase,
  finer scrollwork, layered roses; 4 middle domes redrawn as a fine rose-pink radial field with a clean rim; 5 rugs lap over each other and
  the runners, uneven wear; 6 transoms of interlocking four-lobed panes in red, blue and turquoise; 7 pale even paving, a rounded kerb,
  looser geraniums; 8 upper floors: clipping gone, finer brick, plaster. Facts: openings under muqarnas in the south iwan's upper niches; red,
  green and warm light in the lanterns. KEEP list kept.
- **Rejected:** nothing. The blank bands stay (no sourced text).
- **Changed method:** the muqarnas are laid facet by facet in code; sculta refused the sloping cells (cutters that share faces).
- **Added:** the north-east room, lobby and stair; the north-east upper room and gallery; the room over the portico inside; the spiral
  stair to the lanterns and the south iwan's roof; the south door open to the lane; the east roofs underfoot; a thinned far column.
- **Checked:** 21 routes walked with the real keys, up and down all three stairs, none stopped; all 24 built map areas reached; 32 shots, day and
  night, desktop and phone; no console errors.
- **Frame time:** still over budget, about as before (README).
- **Left:** the small north-east yard, the well chamber, the south door's porch, the east hall's side recesses, sourced inscriptions, people, the
  quarter's houses; light and furnishing in the upper rooms.

## 2026-12-22: pass 6 — true muqarnas, drawn tile panels, night, plants; the first upper floor (Codex: unavailable)
- **Reviewed by:** a Claude review before the pass (`reviews/`, REVIEW-6: realism 5, accuracy 6, completeness 5). Codex: unavailable
  (usage limit); still owed. Not reviewed since.
- **Fixed (review 6):** 1 one star-and-kite muqarnas plan, cut in sculta, each facet its own bordered tile (iwans, portal, niches,
  mihrab); 2 a drawn panel for every spandrel, strip, niche wall and square, a new band; 3 brighter night, all columns and domes
  readable; 4 the qibla wall as one drawing with nested borders, a muqarnas mihrab; 5 leaf-card geraniums, round shrubs instead of
  cones; 6 sharper, deeper colour pools; 7 star vault of closed facets with five concave medallions; 8 broader, flatter palmettes,
  flutes that bend into the upright, finer rugs. Also: orosi from outside as dark glass behind orange lattice, gilt finials, two
  wrong captions in SOURCES.md. KEEP list kept.
- **Rejected:** only part of 6, light on the arches: a sun low enough for it is hidden behind the east range.
- **Added:** the stair by the entrance (walked up and down), the passage, the room over the entrance, the north-west upper room and
  gallery, the west hall's roof underfoot, the south door's vestibule; furnishings in both halls. Site map updated.
- **Checked:** 14 routes walked with the real keys, none stopped; all 18 built map areas reached; 25 explore shots, day and night,
  desktop and phone; no console errors.
- **Frame time:** over budget: 6.4–10 ms at the opening view in the quietest minutes (README).
- **Left:** north-east stair and upper rooms, lantern stair, well chamber, north-east rooms, the lane at the south door, sourced
  inscriptions, people, the quarter's houses; a lighter far column.

## 2026-12-22: pass 5 — the measured plan, the right way round; hall, fronts and entrance rebuilt (after Codex review 5)
- **Found while checking the review:** (1) the whole scene was a **mirror image** since run 0 (facing the windows, the qibla
  wall must be on the right); (2) a measured plan and elevation exist (p02): columns, vaults and windows were ~35% too tall,
  the hall's front 9 m instead of 6.2, the court 27.7 x 20 instead of 33 x 24.1, the entrance in the wrong corner, the north
  front one storey short; (3) a 1 cm skin of brick closed every window head above 3 m
  (in the generator since pass 3 at least, the oldest version in git). All three fixed.
- **Fixed (review 5):** 1 glass redrawn from the photos, with full pointed heads and the middle bay's own lattice; 2 vault
  tiling by zone, lighter, with floral middle domes, lozenge nets, banna'i bands; 3 beams kept to the openings, soft pools,
  more daylight; 4 columns rebuilt in sculta: spiral turning upright, alternate columns mirrored, new capitals, no foot
  plates; 5 phone view on one whole window; 6 the qibla wall tiled, with the mihrab's niche, and the north panel; 7 shallow
  copper dish lamps lighting the vaults over them; 8 seven denser rugs, waved edges, red runners. KEEP list kept (two rows,
  arcade rhythm, red rugs). Nothing in the review was rejected.
- **Added:** the north front in two storeys and its cross-shaped iwan with a star vault, two open north rooms, tall
  muqarnas niches, six-sided lanterns, the true portal, vestibule and entrance bay, the east portico and hall on their plan
  with brick vaults, the quarter's real outlines, a site map.
- **Checked:** walked with the real keys through every doorway (`walktest`: 10 routes, none stopped), every built area of
  the map clicked, 20 explore shots day and night; no console errors.
- **Reviewed by:** Codex gpt-6.3-astra, review 5 (`reviews/`), before this pass. Not reviewed since.
- **Frame time:** about the same as the version before it under the same load; not confirmed within budget (README).
- **Left:** upper floor, stairs, well chamber, north-east rooms, south door; finer muqarnas; the mihrab's muqarnas;
  inscriptions once sourced; furnishings; people.

## 2026-12-22: pass 4 — windows, night, muqarnas, planting (after a Claude review; Codex: unavailable)
Written in pass 5 from the build log. Pass 4 was not published on its own (its build failed at the time).
- **Changed:** four-centred arch profile shared by openings and glass; new window drawing; lamp pools at night; cooler
  vaults; muqarnas hoods as sculta relief; framed vase panels; geraniums, a low strip and cypresses; roof cupolas and
  parapets; the court seen through the open door.
- **Reviewed by:** a Claude review (`reviews/`, REVIEW-4). Codex: unavailable.

## 2026-12-22: pass 3 — review-3 fixes, and the whole mosque roughed in and walkable
- **Fixed (review 3, part A):** (1) vaults cooled: the glaze greyed and cooled, the bounce weakened and cooled above
  3.4–6 m, a cool fill high up, so the banna'i reads buff and blue-black; (2) the sail domes regenerated in sculta
  with the side-aisle domes stopping at the middle row (no overlapping shells or slivers); (3) night: lamp falloff
  steeper, less orange, a pierced glowing band on each lamp, lower ambient; (4) lamps rebuilt as deep brass bowls on
  rods with a moulding, a ring and an opal disc (r11); (5) the middle domes get a ring of 16 pointed cells and 8 star
  ribs (painted in the vault material); (6) rugs: a pile shader, per-rug tint and size.
- **Rejected:** "turrets above the north iwan": the photos (r23, r26, r38) and the sources put the two turrets on the
  south iwan; built there.
- **Added (part B):** the hall's courtyard facade, roof and roof domes; the courtyard paving; the pool with a mirror
  water surface and fountain bowl; pots and small trees; the side ranges; the north iwan with ghorfeh and a muqarnas
  hood; the south iwan with its two turrets; the east portico (8 arches) and east hall (16 domes, 7 columns, rugs); the
  street portal with its muqarnas, the octagonal vestibule and the passage; the street and the quarter as plain
  blocks; explore mode (walk, collide, fly; the middle orosi door is open, the others shut); the rest of the mosque is
  not drawn from the hall's set view. Every part in its own file with `meta` and `build`; `tex.js` split into `tex/`.
  Fixes found while walking: the land under the courtyard showed in the pool mirror (now cut out); the muqarnas
  backing vault was open to the sky at the back (now closed); roofs z-fought with the fill under them (raised).
- **Reviewed by:** orchestrator review 3 (`reviews/`); Codex gpt-6.3-astra not run in this pass.
- **Frame time:** the machine was heavily loaded (load average 70–90): opening view 9–25 ms day, ~11 ms night;
  inside the iwans and halls 4–10 ms. Re-measure on a quiet machine.
- **Left:** upper storeys, stairs and rooms behind the ranges; walkable roofs; muqarnas as sculta relief and less
  regular; real inscriptions; the east-hall domes seated on their arches; stronger lamp pools at night; plant species;
  the quarter's houses.

## 2026-12-22: pass 2 — light balance, beams, vaults, recesses (after orchestrator review 2)
- **Changed:** a dim hall: ambient cut by ~2/3, window fill nearly off, bounce kept only near the pools, the glass
  HDR (cores burn to white, saturated edges) with a soft glare round each window; the sun lowered to 14° and turned
  nearer east, so the pools run as long parallel streaks across the rugs and up the columns; beams in the air (thin
  additive sheets along the sun, 12 per window, faded near the camera and on the phone view); vaults by a triplanar
  projection (no box stretching or seams), a darker banna'i net in the side-aisle vaults, the pink floral medallion
  only in the middle domes, the glaze dulled and darker; the bay vaults rebuilt in sculta as sail domes (an ellipsoid
  cut to each bay) instead of crossing barrels, which removes the thin fins where they met the arch tunnels; window
  recesses deepened to ~0.9 m (wall 1.25 m), walls now cast sun shadows; the six side windows' leaves made of plain
  coloured panes with a lozenge each (r05), the rosette heads kept; columns cream-grey, the shaft's ridge contrast
  lowered, the impost block 22% lower; rugs nearly wall to wall with smaller medallions and denser fields; the dado
  a plain grey band flush with the wall, round the piers and into the recesses. Place folder made (README, SOURCES
  with Commons URLs and licences, NOTES, reviews, briefs).
- **Reviewed by:** orchestrator (review 2, `reviews/2026-12-22-orchestrator-pass1.md`; Codex gpt-6.3-astra was at
  its usage limit). Not yet reviewed after this pass.
- **Frame time:** not measurable cleanly in this pass: other jobs held the GPU (an empty frame took ~10 ms); the
  scene added ~3–4 ms over that, day 13–18 ms in total at 2560×1600. Re-measure on a quiet machine.
- **Left:** muqarnas/ring of cells in the middle domes; banna'i panel-by-panel variety; beams not cut by the columns;
  rug pile; niches and mihrab; frame time to confirm.

## 2026-12-21: run 0 and pass 1 — references, sculta column and hall, coloured light (after Codex review 1)
- **Changed:** run 0: 16 Commons reference photos studied; plan (`src/scenes/nasir-al-mulk/PLAN.md`); the twisted
  column (12 ridges, twist, foot tongues, necking teeth, palmette capital, impost) and the hall block-out modelled in
  sculta and instanced; coloured morning pools projected from the real window pattern through a shared shader patch;
  places.js entry and LOADERS line. Pass 1 (all 8 Codex findings): two orosi designs from r10/r12/r14; softer pools
  and a bounce map; per-surface vault decoration; a new capital and carved impost in sculta; pale stone; five rug
  designs and runners; seven east-aisle lamps by night; the phone camera down the east aisle (r11); thresholds and
  sills under the windows.
- **Reviewed by:** Codex gpt-6.3-astra (`reviews/2026-12-21-codex-pass0.md`, realism 4/10, accuracy 5/10).
- **Left:** even, flat light; vault tiles too busy and box-projected; windows flat on the wall; pink columns; carpets
  with tile lanes (all taken up in pass 2).

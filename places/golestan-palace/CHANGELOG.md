# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: sheets of numbers in half or a quarter of the memory
- **Changed:** glow, roughness and relief stood in pictures of four channels of which one or two are read; now only those are kept (`RedFormat`, `RGFormat`). Textures on the emulated phone 230 to 194 MB, at most 266 to 229.
- **Checked:** the same views of both versions point by point, phone by day and desktop by night, six each: equal but for birds. Nothing new was built, so no review.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.7 to 0.49 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still at bearing 112, 35 up.
- The scene opens on 2 April at 08:50, when the real sun stands just there. The view looks north, so the sun is no longer drawn turned round into the picture (`exact: 'sun'`): it stands behind the right shoulder, where the front is lit from.
- Baked and left: the light and dark sides of the trees' crowns.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: inside the main palace
- **Changed:** the stair hall (22 marble steps, landing, two upper flights, gallery, mirror work, tiled dado), the Mirror
  Hall over the portico and the Salam Hall (43 x 20.7 m, four groined vaults in white and pale blue stucco, the mirror
  arch, curtained windows, tile floor, carpets, chandeliers), lit by their own lamps and windows, day and night; a second
  explore level, so one walks in at the door and up; visitors in the grounds and the hall; two lamps by the portico; the
  map ticked. README rewritten. Then: no console warnings on entering explore mode; NOTES on what is measured inside.
- **Reviewed by:** Codex: unavailable; own check against the photos, day and night, doors and walls tested.
- **Left:** see "Known gaps" in README.md.

## 2026-12-22: the whole grounds in explore mode
- **Changed:** on the first step into explore mode the rest of the palace is built at its true plan (`site/`): the main
  palace's 130 m front with its portico, the Karim Khani nook (walk in: vaults, tiled lunettes, basin) and its court, the
  arcade wall, Shams-ol-Emareh (front, mirror iwan, two towers, clock tower), the east garden with its eight-sided pool,
  channel, round basin, beds, trees, roses and lamps, the garden walls, and plain blocks of the city beyond. The Badgir,
  Almas, Abyaz, tent house, Bab-e Ali and north lodging stand as plain volumes. Night light round the new lamps.
  The opening view does not draw any of it.
- **Reviewed by:** Codex: unavailable; own check against the photos, day and night, walls and floors tested.
- **Left:** all interiors but the nook's and the Marble Throne's; the plain volumes; lamps and trees are not surveyed.

## 2026-12-22: the site map
- **Changed:** `sitemap.js`: the whole walled ground at its true plan, every building, court, bed, pool and walk, and the
  rooms of the main palace and Shams-ol-Emareh on their floors, from OpenStreetMap and the nomination file's measured
  plans (`site/plan.js`); the fit to the earth and the measured sizes in NOTES.md.
- **Reviewed by:** Codex: unavailable; own check, flat and 3D.
- **Left:** everything but the Marble Throne building and its garden is still "not built yet" on it.

## 2026-12-22: the front, the pool and the garden redrawn from close photos
- **Changed:** the long pool as built: a low narrow coping, a pale stone shelf under the water, the deep turquoise
  channel, a granite south kerb with the spout stone, eight-sided fountain stubs with a broken spray (`long-pool.js`,
  `water.js`). The tile front in its own file (`facade.js`) at twice the sharpness: buff brick, mirrored flower fields
  with acanthus scrolls and roses, the great tiled arch with its oval vent and landscapes, lion roundels, lozenge-net door
  niches, round vents, a bracketed cornice, and the lower outer wings with square windows. The iwan darker, with lattice
  windows, tall mirrors, a ceiling of mirrors in wooden bars and a new lattice in the arch (`hall.js`); the summer
  curtains gone; fluted capitals (`columns.js`); a thin pale canopy. Green lamps with three lanterns and one above
  (`lamps.js`). Finer leaves, more varied crowns, clipped cones. Night: the lanterns light the paving, hedges and crowns.
  The building now has a back and ends. Every part has the standard `meta` and builds alone.
- **Reviewed by:** Codex: unavailable (usage limit); own list of 10 differences against refs3/flickr_f79, f29, refs/m08,
  m09, m10, m15.
- **Left:** see the entry above this one, if any; tile scenes are in the right manner, not copies of the real panels.

## 2026-12-22: pass (Codex review of 16 Dec + own review), first explore mode

Reviewed by: Codex (gpt-6.3-astra) review of 16 Dec, points re-checked against the photos (a fresh Codex run on 22 Dec
hit the usage limit: "Codex: unavailable" for a new review; the next pass must try again); orchestrator's check of
16 Dec (LATER.md); own side-by-side review with refs3/flickr_f79 (day, same spot), refs3/flickr_f88 (dusk), refs/m09,
m15, m02, m19 (close).

Changed
- Pool end: the invented central stair is gone; the iwan's carved base runs unbroken; a new low oval basin with a
  moulded rim and one jet stands on the paved crossing (`basin.js`); five-step stairs only to the side doors (m09, m15).
- Iwan: a deep mirror porch with a recessed pointed arch (1.4 m) at the back whose lattice is a few big
  eight-pointed star-and-cross motifs in mirror strips; tall stained-glass windows either side; finer mirror facets;
  the lintel as 3 x 16 framed grey-blue panels; a marble hall floor.
- Marble Throne rebuilt (`throne.js`): deck on 13 carved standing figures, twisted centre post, scrolled back and
  side panels, statuettes on posts, stepped blocks and a lying lion; veined yellow-marble texture, also on the twisted
  columns (deeper eight-strand twist, no masonry courses).
- Wings rebuilt bay by bay: door bays with stairs and tall panels, triple round-headed timber windows on both floors
  (the lower three under one big tiled arch), narrow bays, square-headed window bays; buff brick between the tile
  fields; grounds yellow, cream and pale blue (cobalt only in borders); honey-brown sashes; dado carving redrawn.
- Office block: lower, its top floor a ribbon like the rest, a thin cap, lower grey roof plant.
- Fountains: thinner fading jets, a ring of broken water at each post, smaller heads.
- People from src/lib/people.js (city palette) instead of primitive figures.
- Sky: stars limited for central Tehran; crowns kept out of the two windows where the real-sky engine draws the
  southern sun and moon (they were hidden behind the right-hand crowns); phone view steps 9 m up the pool.
- Explore mode (first): walk both walks, the lawns, the crossing, round the basin and up the door stairs; fly in to
  the mirror hall and the throne. Grid 660 x 992 at 0.1 m, built in ~55 ms on entering.

Frame cost: headless 2560x1600 day 7.9-9.9 ms, night 8.2-8.9 ms when the machine was quieter (load ~50 from other
workers made later runs 15-30 ms for old and new alike); phone 6.2 ms day; explore views 4.0-4.2 ms (1280x800 x2).

Still missing / differs
- Inside the wings: the halls behind the doors (Talar-e Ayneh, Talar-e Salam, the museum rooms) are not built; the
  doors are painted at the backs of their niches. The iwan cannot be walked into (its 1.3 m base, as in reality);
  flying reaches it.
- Shams-ol-Emareh, the Karim Khani nook, Talar-e Salam and the other sides of the garden are not built yet.
- Tile panels are generic haft-rangi, not the real scenes bay by bay; mirror facets are 20 cm hexagons (real ones are
  a few cm); the ceiling is plain beams and coffers.
- The tree rows are lower in the upper corners than in f79 (needed so the sun and moon show); trees still read as
  leaf cards up close; plane bark is pale and similar from tree to tree.
- The throne's pierced step panels are plain blocks; its figures are lathe-turned, not carved.
- No true night photo from this spot (the palace closes at dusk); the night lighting is inferred.

## 2026-12-22: place folder
- **Changed:** places/golestan-palace/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** per-file URLs for the reference photos were never recorded (SOURCES.md rows are `unknown`); the refine round below.

## 2026-12-16: outside review; refine round asked for (not done)
- **Changed:** no code change. An outside review scored the scene realism 5/10, accuracy 6/10 with 8 points (pool
  terminus, iwan depth, throne, facade bays, garden edges, backdrop, fountains, phone framing). A refine round was
  briefed (`briefs/2026-12-16-task.md`, "REFINE ROUND"): confirm or reject each point on the photos, then fix the
  confirmed ones worst first. No log and no commit for it exist.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator check confirming points 1–4 on m15, m09,
  m02 (`briefs/2026-12-16-later.md`)
- **Left:** all 8 review points; see README "Known gaps".

## 2026-12-15: pass 2, corrections (49a325a)
- **Changed:** 52 reference photos in `refs3/`, mostly not from Commons. Sun disc in the crown gap with light from the
  east; trees rebuilt (lobed plane crowns, limbs, mottled bark, a tall plane before the office block); office block
  rebuilt; iwan darker with a tile-and-mirror lintel, white curtains, pale columns, blue/pink/yellow tile mix and
  orange-brown sashes; green lantern standards on the walk edges; weathered tan pots on the paving; visitors;
  knobbly fountain heads; pool glint capped; phone tilt 0.075; cool grey walks; west railing; a less even night flood.
  Committed as 49a325a "Golestan Palace: the long pool to the Marble Throne iwan, tiled walls, plane trees, lantern-lit
  night" (scene file, six modules, `built: true`, README row, loader). Frame headless 2560×1600: day 6.1–6.9 ms, night
  6.5–8.1 ms, phone 3.7–4.2 ms (`briefs/2026-12-15-progress-before-refine.md`).
- **Reviewed by:** orchestrator (REVIEW.md, 6 points, between the passes; not copied into `reviews/`)
- **Left:** night inferred (no night photo from the spot); generic tile panels; simplified mirror hall and throne;
  approximate office-block top; fountain jets line up into a white streak; leaf cards up close; the sun stands roughly north.

## 2026-12-15: pass 1, first build (in 49a325a)
- **Changed:** replaced the placeholder: the view from the pool's south end north to the Takht-e Marmar iwan; 50
  Commons photos plus 125 from elsewhere; main file, `garden.js` (pool, walks, posts, pots, lamps, office block, side
  wings) and `water.js` mirror on top of the palace front, paint and trees; rope-column UV merge bug fixed; trees set
  back, reflector at 0.36 resolution, `PCFShadowMap`. Frame headless 2560×1600: day 5.6 ms, night 6.6 ms, phone
  4.3 / 4.6 ms (`briefs/2026-12-15-progress-pass1.md`). Not committed on its own; it went in with pass 2.
- **Reviewed by:** none before pass 2 (the orchestrator's REVIEW.md came after it)
- **Left:** simplified iwan lintel and mirror hall; generic tiles; plain office block; simple side wings; card-like
  leaves; large near kerb on phone.

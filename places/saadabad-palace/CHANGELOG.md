# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 3.4 to 0.86 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: pass 10, the Green Palace's lower floor
- **Added:** the lower floor, down two stairs from two low doors that now stand open on both sides of the entrance hall. South-west: the stair hung with flame-stitch cloth, its arch, runner and corridor. Below: the lobby with its ledges of short
  columns, watered silk and coves of dark panes in a gilt lattice; the reception hall with the white fluted columns, grey damask, chimneypiece and gilt mirror, bookcase, cases, urns, crystal lights and seats round two carpets; the red dining
  hall, 11.5 m long: crimson damask, windows in white and crimson frames, red lacquered ceiling with gilt-edged ogee straps, the table laid for twenty-four, marquetry secretary, chandelier. North-east: the red stair with the silver shell before its window.
  Where the rooms lie was worked out from the walk-through film and checked from outside (NOTES.md). Site map: a floor of its own; explore mode: a level of its own.
- **Changed:** in explore mode the ground of the elevation data no longer runs on inside the palace's walls (one could step over to it from the lower floor). The near plane comes in while one walks under the low doors.
- **Reviewed by:** Codex: unavailable (tried, at its usage limit). Own check beside green-palace-113, 152, 153, 215 and stills of the film from their own cameras, day and night, desktop and phone; walked with the keys down one stair and up the other, furniture stops the walker, map jumps, console clean. Frame times beside the live site equal within the noise.
- **Left:** the two guest bedrooms and their baths were never photographed: shut. Mirrors reflect a flat tone; damask, tapestries, marquetry and bronzes are simpler than the real ones; the dark glazed case and floor lamps of the film are left out. Next: the garden on the palace's axis.

## 2026-12-22: pass 9, the Green Palace's dining room
- **Added:** through the mirror hall's north-east front door, now open: the dining room, 5.1 x 7.5 m, the khatam room's twin: the two built-in white and gilt cabinets with their turned columns and lattice doors, painted panels planned like
  carpets in six designs, white and blue-grey dado, pale blue frieze, sea-green silk, the round-ended table with six chairs and green glass vases, half-round consoles, crystal chandelier. Site map and walking shapes.
- **Changed:** the two rooms beside the mirror hall are drawn only when the eye turns towards their doors.
- **Reviewed by:** own check beside green-palace-134 and 192 from their own cameras, day and night, desktop and phone; walked with the keys, map jumps, console clean; frames beside the live site within the noise (load 64).
- **Left:** see PARTS.md. With this every photographed room of the main floor is built but the bathroom; the basement's two halls (152, 211, 212, 215, 222, 223) and the corridor to them (113, 153, 221) come next.

## 2026-12-22: pass 9, the two marble lions
- **Changed:** the lions beside the portal sculpted anew: turned heads with brow, eyes, muzzle and nose, 220 single locks in the mane, paws with toes, the tail over the haunch, a thin marble slab under each. Made by script (`green-palace/blender/`), shipped
  as a packed mesh of 18,000 triangles (245 KB, fetched only near the palace); before, they were worked out in the browser, which also stopped the picture for about 0.3 s.
- **Reviewed by:** own check beside green-palace-109, 116, 140 (by eye), day and night, console clean.
- **Left:** the face is plainer than the real one; the mane reaches less far down the chest.

## 2026-12-22: pass 9, the Green Palace's mirror bedroom and the small room before it
- **Added:** through the landing's left-hand door, now open: the small dark-papered room (paisley paper in white panelling, crystal dome, crimson runners, marquetry cabinet, coats in a glass case, a look into the marble bathroom) and
  behind it the mirror bedroom, 7.5 x 6.9 m: walls, reveals and ceiling in cut mirror with lobed and oval medallions, broken straps over the mirrored fireplace, six rows of hanging prisms round the ceiling, the bed's niche with its three
  lights under a half dome of prisms, taupe silk, the bed and seats in blue-green damask, the ebony cabinet, commode, red marble table, crystal chandelier, the carpet with its great medallion on a cream field.
- **Added outside:** a bay in the north-east side, which the bedroom's niche proves; no photo shows that side, so how it looks is assumed. Site map: both rooms, and the bathroom greyed.
- **Reviewed by:** own check beside green-palace-031, 047, 053, 065, 166, 167, 200, 219 through solved cameras, day and night, desktop and phone; walked with the keys, collision, map jumps, console clean. Frames beside the live site: no difference beyond the noise (load 48-119).
- **Left:** see PARTS.md; the pattern of the straps, medallions and stars is freer than the real one; the mirrors do not mirror the furniture.

## 2026-12-22: pass 9, no stops on the way in; the opening view after the review
- **Changed:** walking into the Green Palace or the White Palace no longer stops the picture. Every room, the Green Palace's outside and their drawings are made in slices of 6-14 ms a frame (`slices.js`), the room one stands in first,
  and stay hidden until shapes, textures and shaders are on the graphics card. All 487 meshes are the same as before, point for point. Longest frames on a busy machine, before and after: before the door 577-2557 and 378-591 ms, in the
  entrance hall and rooms 62-270 and under 45-53 ms; White Palace's porch 444-543 and 120-318 ms, great waiting hall 589-1109 and 60-243 ms, upper hall 120-371 and under 45 ms.
- **Changed, after the review:** the great spruce by the lamp modelled anew, twig by twig (167); window glass that mirrors sky and trees, each pane a little differently (167); steps of single stones with staggered joints, worn edges and stains (005, 117, 230);
  the way in no longer a black hole but a dim lit room (207); night floodlight nearly white and reaching the eave (051); on the phone the boots and the whole stair foot are in the picture; darker pine trunks on the bank.
- **Reviewed by:** Codex: reviewed (`reviews/2026-12-22-codex-before-pass-9.md`). Points 1-6 and 8 taken up above; the hanging porch lanterns it misses are there, hidden by the piers from the opening view; 7 had been done in pass 9c. The sun and moon stand behind the camera in this view and are left at their true places.

## 2026-12-22: pass 9c, the bronze boots
- **Changed:** the boots modelled anew, same place and height. Trouser cloth in slanting folds on the statue's right leg, upright ones and a seam line on the left, cut off unevenly and hollow; a flat cuff line;
  nearly straight leather shafts creased at the ankle; shoes with welt, thin sole, arch and heel, the toes rubbed golden; runs and pits of the casting in a normal map. The two legs meet at the cut, as in the photos.
  They stand on a bare patch with the asphalt broken off round it. At night the lamps shade them by their slope; before they were a flat dark shape.
- **How:** in code (`boots-form.js`, `boots-ground.js`), no file to load; under the old budget of 40,000 triangles.
- **Reviewed by:** Codex: reviewed (`reviews/2026-12-22-codex.md`, before this pass; its finding 6 is taken up here). Own check beside boots-statue-018, 027, 002, 029 (by eye, cameras not solved), the opening view day and night, phone, console, the map's jump, walking up to them.
- **Left:** the bolts, the letters cast on one shaft and the small cover in the ground; real bronze reflects the sky more than ours; the folds behind are partly a guess (only a video still shows the back).

## 2026-12-22: pass 9b, the Green Palace's khatam room
- **Added:** the khatam room, 5.1 x 7.5 m, through the mirror hall's south-west front door, which now stands open: a dado of star fields in khatam, eight tall panels worked like carpets
  (two gold ones with a blue medallion, a narrow chain at each side of the corner, ochre with blue medallions, olive with a long lozenge, two on the mirror hall's wall), one more over the white fireplace
  with rose tiles; blue velvet under khatam pelmets; the pale blue and white plaster frieze and laced ceiling; the bronze chandelier of winged figures; desk, fan-backed chair, armchair,
  trestle, shaped, low and eight-sided tables, bookstand, vase in khatam; three cabinets with bronzes; the dark carpet. The inlay is true small stars and triangles, drawn at their real size, readable from close up.
- **Changed:** site map, walking floor and walls for the new room. Two earlier notes set right: green-palace-192 shows the dining room; Codex is installed, only not on PATH.
- **Changed, after the review:** the entrance stair's risers darker under a pale worn edge on every tread (white-palace-082, 167); the White Palace's curtains paler and not all alike (117, 167); the bronze boots' toes rubbed
  bright, deeper folds in the breeches, a little light on them at night (boots-statue-018).
- **Reviewed by:** Codex: reviewed (`reviews/2026-12-22-codex.md`, the opening view at the White Palace, not this room). Of its findings 2, 3 and 6 are taken up above; 4 (three hanging porch lanterns missing) does not hold: they hang there as in 117, hidden by the piers from the opening view; 8 not taken; 1, 5 and 7 stay for the next pass (whiter floodlight, the spruce's comb-like twigs, the paved apron before the stair). Own check of the room beside green-palace-051, 096, 100, 160 through their solved cameras, day and night, desktop and phone; walked with the keys, collision, map jump, console.
- **Left:** see PARTS.md for what is plain or left out; the chandelier's figures and the frieze's groups are simplified; the room's side wall and the loggia behind it do not agree by about 2 m (NOTES.md).

## 2026-12-22: pass 9a, the Green Palace's stone readable at night
- **Changed:** outside at night the walls were nearly black under a flat olive tint. The terrace's four lanterns and the loggias' lamps now light the stone by distance and by its slope, so blocks,
  veins, carving and corners read; a faint, nearly neutral light of moon and sky does the sides no lamp reaches; the eave keeps the lanterns off the roof. The white marble lions and reliefs, which had
  been left dark, are lit from where they really stand. Only `green-palace/stone.js`; the daylight is unchanged.
- **Reviewed by:** Codex: not run in this pass (this entry first said it was not installed; it is, only not on PATH: `tools/work/codex-review.sh` finds it). Own check, before and after from the same six cameras (front, terrace, oblique, garden side, close, phone) by night and by day, dusk, and the opening view at night beside the live one.
- **Left:** no night photo of this palace was found, so its night light is an assumption (NOTES.md); the windows are black at night, and so is the pool's water; the lanterns cast no shadows.

## 2026-12-22: pass 8, inside the Green Palace
- **Added:** the entrance hall, walked into through the open door and the museum's glass lobby: a well 4.2 m wide and 7.4 m high; ten steps with two crimson runners between
  carved balustrades (guards of the ancient reliefs in linked ovals, rosettes, lotus); white marble columns with vine-carved shafts at the stair head; lilac walls in fields
  bordered with cut silver and sea green, their feet running down with the stair; the waved dark silver arches, the shell cove, gilt sconces with ribbon bows, the cartel
  clock, the brass and crystal chandelier; the landing with its two arched mirrors. Loaded only as one comes near; from the terrace it is seen through the door and the lattice.
- **Added:** the mirror hall behind it, 7 x 11.75 m, through the landing's open door: walls and groined vault covered in cut-mirror work (dado of medallions and little columns,
  star, fret and lozenge panels, banded pilasters, a cornice hung with prisms, a star round the chandelier), two fireplaces with rose tiles, the garden window in taupe silk under its
  arched silver head, the crystal basket chandelier, gilt armchairs and settee in flowered tapestry, commodes with turquoise bowls, corner cabinets, bust, jar, the great carpet.
- **Added:** the reception room in the south-west front corner, 12.1 x 7 m, through the landing's right-hand door: walls in fields between silver and sea-green borders, crested
  fields over the openings, a cornice on leafy brackets, the cove of shells, lace corners and a rose on the ceiling, five windows under carved heads in sea-green silk, the greenish marble
  chimneypiece with its gilt mirror, settees and armchairs in tapestry, tulipwood piano, cylinder desk, glazed cabinet, two black commodes, crystal chandelier, crimson carpet.
- **Reviewed by:** Codex: unavailable. The reception room beside green-palace-104, 159, 199 and white-palace-030, the mirror hall beside green-palace-121, 145, 150, 154, 194, the hall beside green-palace-099, 119, 130, 182 through their solved cameras, day and night, desktop and phone; walked with the keys.
- **Left:** the rooms behind the landing's left door, the reception room's two inner doors and the mirror hall's four; the carpet's woven text (not legible, not invented); the debris of 2026 in some of the photos is not shown (the hall is as in 2024-25).

## 2026-12-22: pass 7, the White Palace's games room and service corridor; the Green Palace outside
- **Added:** the games room, 6.2 x 9.6 m, entered from the south alcove: mahogany panelling in gilt lines, the billiard table with balls and cues, the glazed
  bookcase, two black inlaid cabinets with their porcelain elephants, the cue stand, scoreboard, chess table, globe, green lamps, basket parquet.
- **Added:** the service corridor west of the north alcove with the glass door into the office, and the lift lobby at its end: rose and pale marble in diamonds, brass
  wall lights, the mahogany console under the window, the lift, the foot of the back stair behind its chain.
- **Added:** the Green Palace, outside, on every side: walls of green-veined Khamseh stone laid block by block over a green marble dado, the portal with its cusped arch of set
  stones, star mosaic and hexagram lattice, two white marble reliefs and two lions, four kinds of window behind wrought-iron grilles, the great arched garden window, the corner
  loggias with their clustered columns and coffered black ceilings, the black eave with its scalloped tiles, the stepped green roof; the paved terrace, the turquoise pool and four
  lamps. Loaded only as one comes near. The ground there and along the garden's axis is level now, not the elevation data's tree tops. Six places on the site map.
- **Fixed:** the south alcove's side walls have two doors each, as filmed (there was one, in the wrong place); two windows of the west front stand where the rooms inside show them.
- **Reviewed by:** Codex: unavailable. Own check beside white-palace-202, 219, 242, 288-295, day and night, desktop and phone; walked with the keys; the Green Palace beside green-palace-012, 020, 021, 086, 118, 120, 162, 165 through their solved cameras.
- **Left at the Green Palace:** every room (the door is dark), the garden's axis (parterre, spruces, pedestal, flags); its text cartouche stays plain; the north-east side is a mirror image.
- **Left in the White Palace:** the rooms nobody has photographed (music room, king's bedroom, baths, south-east corner), the back stairs, and the basement museum
  (three photos that do not show where in the basement it lies).

## 2026-12-22: pass 6, the White Palace's state dining hall, resting room and queen's bedroom
- **Added:** the fourth room of the first floor, 24.3 x 12.1 m along the north side, furnished and lit, day and night, entered from the upper hall
  through its north door, which now stands open: sage panelling with gilt lines, twelve windows in peach drapery, three chandeliers of 108
  candles, three painted landscapes, a deep white relief cornice and ceiling ornaments, the 145 m² carpet, round tables laid with china and cut
  glass, tables under cloths, mahogany chairs, consoles, showcases, the red marble shelf with its gilt clock. The two corner mirrors show the room.
- **Added:** the fifth room, the resting room, 6.2 x 9.6 m west of the family hall, with the short passage that leads to it from the upper hall's south-west corner
  door (now open): gold damask, cream and gilt doors and dado, deep cornice, two windows on the loggia under embroidered pelmets, the day bed under its canopy,
  the black cabinet with its bronze horseman, glass table, tiger skin, crystal lights, a carpet of 55 m².
- **Added:** the sixth room, the queen's bedroom, 8.2 x 10.4 m over the office, with its passage from the upper hall's north-west corner door (now open): pale woven
  walls over a white embossed band, three windows in fringed curtains, the embroidered bed under its corona, two blue-green commodes with gilt looking glasses,
  the skirted dressing table, blue-green seats, the red-topped desk, a carpet of 65 m².
- **Fixed (review notes of 08:50), the opening view:** the great spruce built again with close-set hanging twigs, darker, its crown clear of the stair;
  tall bare-trunked pines on the bank behind the north corner; the forecourt's asphalt pale and warm; the boots one dark patina; the view tilted
  up 2.5 degrees, as in the photo, and the phone's view brought onto the paving. At night the floodlight falls off towards the eave, the post lamps and porch
  lanterns light the ground, walls and branches near them, some windows glow behind their curtains, the flower bed's kerb no longer shines.
- **Fixed (the same notes), inside:** the ceremonies hall's damask is a close net of tone-on-tone medallions, its cornice is gilt relief that runs on over the
  ceiling's edge, the middle ornament stands in its lozenge, the velvet is plain russet. The upper hall's four canvases are painted again at the photos' scale:
  figures most of the canvas's height, modelled in light and shade, three onagers before the white horse, the rider sinking against his black one.
- Three more windows in the north side's upper row, over the reception hall's outer end. The site map shows the three rooms and leads into them.
- **Reviewed by:** Codex: unavailable. Own check beside white-palace-114, 124, 162, 177 and the stills 278-284 (dining hall); 087, 097, 156, 164, 173 (resting room); 073, 074, 151, 174 (queen's bedroom); 082, 084, 167 (opening view); 125, 127 (ceremonies hall); 099, 100, 236, 241 (canvases).
- **Corrected:** two photos filed as the White Palace's music room show the Green Palace's reception room; the music room has no photo and stays closed.
- **Left:** music room, king's bedroom, baths (none photographed); the games room, corridor, corner room and basement; the hall's area (294 m² solved, 220 m²
  published); the east landscape's subject; the window tails' folded ends; the relief is a bump, not cut in depth.

## 2026-12-22: pass 5, the White Palace's upper hall, family hall and ceremonies hall
- **Added:** the first three rooms of the first floor, furnished and lit, day and night, walked into from the head of the main stair. The upper hall:
  honey marble columns and floor, cream and sage walls, teal doors, the lantern with its four painted canvases and pointed windows, the gilt ring
  chandelier, carved black furniture, inlaid tables. The family hall: blue-grey walls, chintz curtains and seats, marble chimneypiece, basket
  chandelier. The ceremonies hall: green damask, arched gilt doorways, gilt relief, three crystal chandeliers, russet and tapestry suites.
- The southern of the two doors at the stair's head stands open. The site map shows the three rooms and leads into them. The first floor is
  fetched only once a visitor is on the stair, and only the rooms the eye can reach are drawn.
- **Reviewed by:** Codex: unavailable. Own check beside white-palace-170, 100, 099, 048 (upper hall), 089, 086, 172 (family), 125, 127, 159 (ceremonies).
- **Left:** state dining hall, music room, resting room, bedrooms, baths; the games room, corridor, corner room and basement; the lantern's height, 1.7 m
  apart inside and out; finer painting of the canvases, porcelain and gilt mounts; mirrors do not reflect.

## 2026-12-22: pass 4, four rooms round the White Palace's hall
- **Added:** the great waiting hall (chimneypiece, coffered ceiling, chintz curtains at nine windows, grand piano), the small reception hall (the
  long table laid for eighteen, tusks and gong, sideboards), the office (green damask in gilt boiserie, gilt frieze, writing desk) and the small
  waiting hall (painted doors with pediments, swags, tapestry chairs), furnished and lit, day and night, walkable from the hall's alcoves and
  from one to the next through their open doors. Each plan is solved from the museum's panorama of the room and flat photos.
- **Fixed:** the entrance hall, its alcoves and the stair stand 1.5 m further west, on the one axis they share with the loggia, the new rooms and the
  roof lantern (pass 3 had put them off it); the stair's treads are 0.30 m; the vestibule is deeper. The "north annex" is the reception
  hall's outer end: narrower, with windows on three sides. The north side's windows follow the rooms behind them. The west recess is 1.35 m deep.
- The site map shows the four rooms and leads into them; the games room and the corridor are on it, greyed.
- **Reviewed by:** Codex: not run (wrongly noted as not installed; it is, only not on PATH). Own check beside white-palace-083, 095, 096, 133, 138, 142, 145, 178, 213.
- **Left:** games room, service corridor, the south-east corner room (never photographed), basement, the whole first floor; finer bronzes,
  porcelain and gilt mounts; the carpets' true drawing.

## 2026-12-22: pass 3, into the White Palace: vestibule, entrance hall, main stair
- **Added:** the middle of the ground floor, inside, walkable from the porch's open doors: the vestibule; the entrance hall with its four
  onyx columns, plaster ceiling (coffers, roundels, long panels, medallion beams), painted doors and pilasters, two column alcoves,
  marble floor, Kashan carpet, chandelier, sconces, eight mirrors, seats, tables, piano, cabinets, bronzes; the main stair with its return
  flights, balustrade and the gallery at the first floor. Every room is lit by its own lamps and windows, day and night. The rooms
  load when the visitor is near; the park is left undrawn while it cannot be seen. The site map shows them and leads into them.
- **Fixed from the review of 05:50:** the piers' pilasters and the wing strips are real relief; the wall's joints and streaks fade with distance;
  the great spruce at the right of the opening view, conifers and a grass bank behind the corner; darker boots; soft lamp halos
  with pools of light. The ground north-west of the palace rises gently instead of in a 13 m step. In explore mode the trees' detail and the
  shadows now follow the walker (they followed the opening view's camera).
- **Reviewed by:** Codex: unavailable. Own check beside white-palace-058, 085, 092, 148, 167, 208, 212, 264.
- **Left:** every other room of the palace (their doors are closed); the portrait busts (left out on purpose); a true tapestry on the
  stair; finer bronzes; the stair window's size and the west side's outside, which no photo shows.

## 2026-12-22: pass 2, the White Palace outside
- **Added:** the White Palace, outside, all sides, at true scale: plan and heights measured anew from six solved photos;
  stone walls with their strips and grooves, basement, 52 windows, the three arched windows, iron rails, eave, green roof
  with lantern and chimney, the deep porch, the two-storey loggia with 12 columns, all outer doors with their grilles,
  both stairs (28 and 24 risers), lanterns, the north annex; floodlit at night. Its ground: forecourt, paving, lawn, round
  pool, the north flight. The bronze boots, six cast-iron lamps, visitors by day, a first planting of planes and conifers over
  the park. Walkable up both stairs into the porch and the lower loggia. The site map (89 areas, 4 floors).
- **Corrected from pass 1:** the palace's axis (109.5°, not 114°), one eave level instead of two, 28 risers instead of
  24, the porch's depth, the ground round the palace, the opening camera.
- **Reviewed by:** Codex: unavailable. Own check beside white-palace-001, 082, 117, 161, 166, 167, 264.
- **Left:** the palace inside (doors stay shut); the west court and west windows (no photo); finer boots; the archer;
  MaterialCraft stone; every other building; the trees are placed by density, not surveyed.

## 2026-12-22: pass 1, the evidence, the plan and the ground
- **Changed:** 1,110 reference images gathered, looked at and described (SOURCES.md); the measured facts (NOTES.md), the
  list of every part (PARTS.md) and the plan (`src/scenes/saadabad-palace/PLAN.md`) written; the ground of the whole
  complex built from elevation data, with roads, paths, river, pools and 60 footprints; the opening view solved from a
  photo; explore mode over the whole outline. Not published: a bare site is not worth showing.
- **Reviewed by:** none (Codex: not run in this pass; there is no building to review yet)
- **Left:** every building; the ground level round the White Palace; the ten evidence gaps in `briefs/PROGRESS.md`.

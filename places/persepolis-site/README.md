# «تخت جمشید، همهٔ محوطه» — Persepolis, the whole site

- **Persian / English:** «تخت جمشید، همهٔ محوطه» / Persepolis, the whole site (as in `src/places.js`)
- **Province / country:** Fars (فارس), Marvdasht county, Iran
- **Scene:** `src/scenes/persepolis-site.js`, parts in `src/scenes/persepolis-site/`
- **Live:** https://orapom.github.io/iran-scenes/persepolis-site/
- **State:** built (west front, Great Stairway, Gate of All Nations, Apadana, ground); more parts planned

## What it is
Persepolis, the ceremonial capital of the Achaemenid kings, on its stone terrace at the foot of Kuh-e Rahmat in the
plain of Marvdasht. This scene is the one in the project that is not a single fixed frame: it is a true-scale 3D model
of the whole terrace, built part by part at the real positions, that can be walked through and flown over. Built so
far: the terrace's west front, the Great Stairway, the Gate of All Nations, the Apadana with its relief stairways and
standing columns, and the plain and mountain around them, in two eras (today's ruin and as built).

تخت جمشید، پایتخت آیینی شاهان هخامنشی، بر صفهٔ سنگی خود در دامنهٔ کوه رحمت و در دشت مرودشت است. این صحنه برخلاف
صحنه‌های دیگر یک نمای ثابت نیست: مدلی سه‌بعدی به اندازهٔ واقعی از همهٔ صفه است که بخش به بخش و در جای درست خود ساخته
می‌شود و می‌توان در آن راه رفت یا بر فرازش پرواز کرد. تاکنون نمای غربی صفه، پلکان بزرگ، دروازهٔ ملل، کاخ آپادانا با
پلکان‌های نقش‌دار و ستون‌های برپا، و دشت و کوه پیرامون ساخته شده‌اند، در دو دوره: ویرانهٔ امروز و بنای کامل.

## The viewpoint and why
Default view (desktop): the standpoint of the reference photo `lv-persepolis-stairs-of-all-nations-1.jpg` ("lv-1",
SOURCES.md), solved from that photo by fitting all its features at once (jambs, column tops, niche corner, the
flights' parapet line; rms 7.7 px against 54 px for the earlier guess). It is on the gravel about 92 m out from the
front and 41 m south of the stair's axis (terrace frame tx −100.2, tz +40.6), eye 1.6 m above the plain, looking 16.7°
north of the axis toward the gate, tilted 7° up, vertical lens 25.1° (the photo's 39° horizontal at 16:10). The wall
sits low and wide under a big sky, the gate on the skyline over the stair with its columns standing clear between the
jambs. This is the classic first view of the site from the approach; the Apadana is hidden behind the front from here.

Phone (aspect < 0.8): the same line of sight 40 m nearer (tx −62, tz +32), vertical lens 54.6°.

Explore mode (`?explore=1` or the page button): walk at eye height from the plain up the stair to the gate and the
Apadana, or fly up to 75 m over the site. `?part=<id>` shows one part alone in an orbit viewer; `?parts=1` lists them.

## How it is built
Frame (`frame.js`): metres, +x east, +y up, −z north, origin on the Great Stairway's top landing; each part is laid
out in the terrace's own axes (turned 21° west of north) and rotated into the site frame. The scene builds from a
registry of parts (`parts.js`, `apadana.js`, the generic `src/parts.js`).

| Part | File(s) | How |
|---|---|---|
| frame, outline, stair constants | `src/scenes/persepolis-site/frame.js` | site and terrace frames, `toSite()` / `toTerrace()`, terrace outline, `topH` heights |
| parts registry | `src/scenes/persepolis-site/parts.js`, `apadana.js` | each part with its measured bounds, needs, sources and frame cost |
| stone | `stone.js`, `geo.js` | procedural masonry (level courses of uneven height, upright joints, stepped beds, a pattern per wall plane), each block its own tone, runs of rust and black from the top edge, small holes; night floodlight wash baked once into three textures |
| Great Stairway | `stair.js`, `complete-parapet.js` | 2 × (63 + 48) steps, landings, parapets as their own course, merlons; near steps and far ramps; today's timber covers |
| terrace front | `terrace.js` | the retaining wall round the whole outline, broken top courses, clamp sockets |
| ground everywhere | `ground-grain.js`, `loose-ground.js`, `terrace-soil.js` | the one gravel and the one earth all open floors use; loose stones and tufts round the visitor |
| ledges and boulders | `mountain-rocks.js` | the broken limestone of the slope seen from the terrace |
| ground and mountain | `ground.js`, `dem.js` | plain, fields, road, paved plaza and walk, gravel forecourt; Kuh-e Rahmat from SRTM elevation data with a rock shader |
| trees, furniture, town, people | `trees.js`, `trees3d.js`, `furniture.js`, `town.js`, `people.js` | pines and cypresses, shelter and signs, Marvdasht in the haze, instanced visitors (today only) |
| lamps | `parts.js`, `complete-light.js` | floodlights and 17 masts today; torches and braziers in the complete state |
| Inscriptions | `cuneiform/` (signs, one data file a text, `pack.js` for the shared writing of `src/lib/script/`, `worn.js` today's stone round them, `tools/`), `gate-texts.js`, `apadana-texts.js`, `tachara-text-west.js`, `tachara-texts.js`, `founder-stone.js` | thirteen Old Persian and ten Elamite texts cut sign by sign after their stones, one Kufic text (today); made when a visitor comes within 25-60 m |
| Gate of All Nations | `gate.js`, `gate-ruin.js`, `gate-stone.js`, `gate-column.js`, `gate-ground.js` | eroded jamb courses, columns with 48 flutes, footings and boardwalk; near/far LOD |
| Skins and light shared by the buildings | `stone-skin.js`, `stone-coat.js`, `plaster-skin.js`, `ground-grain.js`, `ground-used.js`, `light-field.js`, `room-light.js` | crisp stone, clay, mud and earth surfaces made at the start; daylight in rooms worked out from walls, doors and roof in a worker |
| the visitors' things on the terrace today | `stair-today.js`, `plaza-glass.js`, `road-walk.js`, `show-stand.js`, `pipework.js` | decks, panes, the glass house, the Army Road's planks, the seats of the evening show (NOTES.md, "From the official sources") |
| the horned parapet, the bank at the southern wall | `horned-parapet.js`, `south-bank.js` | today only |
| gate colossi | `gate-sculpt.js`, `gate-figures.js`, `gate-bull-head.js`, `gate-manbull-head.js`, `gate-head-carving.js` (and, not committed yet, `gate-bull-body.js`, `gate-manbull-body.js`, `gate-bull-surface.js`) | bulls and winged man-bulls as signed-distance solids meshed by marching cubes in Web Workers; course joints cut through the bodies |
| gate, complete | `complete-gate.js` | crisp jambs, lintels and cornices, plastered mud-brick walls with niches, roof, doors, glazed frieze |
| Apadana platform | `apadana-platform.js`, `apadana-earth.js`, `apadana-plan.js` | platform walls, kerbed wall beds, gravel and fallen blocks; every shared measurement |
| Apadana stairways and reliefs | `apadana-stair.js`, `apadana-relief.js`, `apadana-stone.js` | 4 × 31 steps per stairway; who stands where on the reliefs, as a height atlas (16 × 10 m, 3.9 mm), with meshes of the figures near the eye (3.6 mm, heads 2.2 mm); figure and ground one stone, stains from the wall's top; the steel shelter |
| the reliefs' figures, all palaces and tombs | `relief-people.js`, `relief-dress.js`, `relief-carve.js`, `relief-lionbull.js`, `relief-beasts.js`, `relief-royal.js`, `apadana-figures.js`, `apadana-head.js` | all our own construction: dress and arms from heads, joints and drapery rules, the lion and bull from joints and thicknesses, the rest in round measures by eye; photographs only looked at (NOTES.md "Reliefs"); no two parts alike in height |
| the sculptors | `relief-raster.js`, `apadana-sculpt.js` | in Web Workers: the first builds a figure as a height field, mass over mass, each with a cut run round it, drapery in stepped folds; the second joins solids (heads, capitals, ornament) |
| Apadana columns | `apadana-column.js` | bases, the 13 standing columns and a short shaft, carved composite capitals; `broken-stone.js`: the fallen blocks, split along planes with sharp edges |
| Apadana ground | `apadana-ground.js` | rails, walks, signs, 13 floodlights at the columns, six rows of small fittings along the stairs' fronts |
| plaster and daylight as built | `gate-ground.js` ('plaster'), `door-light.js` | uneven, lightly worn mud plaster on every whole wall and floor; light through the halls' doors and windows (PLAN.md, "The plaster as built") |
| Treasury and harem | `treasury*.js` | footings today, whole walls as built, from the excavation report's plans (PLAN.md, Part 8); `treasury-grass.js`: spring grass between the footings |
| the harem's rooms as built | `harem-plan.js`, `harem-column.js`, `harem-doors.js`, `harem-torches.js`, `harem-furniture.js`, `harem-rooms.js` | columns, niches, doors and floors as the report measured them; torches at the height of the sockets it found; **judgement:** the openings high in the walls, the furniture's places and colours, curtains' cloth (PLAN.md, "The harem again") |
| paint as built | `relief-paint.js`, `column-paint.js`, `treasury-shell.js`, `hall-bands.js` | each carved mass names its pigment while the relief is carved, stamped into a colour picture beside the height atlas; columns, bulls, beams and wall bands; evidence and grades in NOTES.md, "Paint, furniture and people" |
| the great halls inside, as built | `apadana-inside.js`, `hundred-inside.js`, `tachara-inside.js`, `hadish-inside.js`, `tripylon-inside.js`, `treasury-stores.js` (each a part); shared: `hall-fit.js`, `hall-doors.js`, `hall-cloth.js`, `hall-throne.js`, `store-goods.js` | door leaves with bronze and gold, hangings, carpets, the seat of state, couches, arms, the Treasury's goods; kinds attested, **places a judgement** |
| people as built | `people-asbuilt.js` | guards, courtiers, attendants, a delegation, scribes, on the shared figures of `src/lib/people.js` with hats and lances of our own |
| soldiers' quarters inside, as built | `garrison-inside.js`, `garrison-house-inside.js`, `quarter-room.js`, `soldier-goods.js` | mats, arms, scale armour, kitchen, mill, stores, latrine; the kinds by the finds of the one house dug |
| the Apadana's towers and stores inside, as built | `apadana-stores-inside.js`, `apadana-tower-stair.js`, `tower-mastiff.js` | stacked furniture, two stone mastiffs, pots and bones, building supplies, the stair |
| daylight in a columned hall | `hall-cube.js`, `door-light.js` | the doors' and windows' light on a coarse grid, dimmed behind the columns |
| the museum today | `treasury-museum.js`, `museum-doors.js`, `museum-cases.js`, `museum-finds.js`, `museum-floor.js` | the harem's rebuilt wing; cases with finds by kind, our own simple shapes |
| fires and lamps beyond the shader's slots | `lamp-pool.js`, `fire.js` | the nearest to the eye are worked out, fading in and out |
| debug camera | `fly.js` | `?fly=1` free camera |
| scene entry | `src/scenes/persepolis-site.js` | camera, light, sky, eras, explore bounds, label |
| the southern fortification as built | `south-fort.js` | the line of the excavation report's fig. 21; heights ours |
| the rest of the terrace | `garrison*.js`, `north-fort*.js`, `east-fort*.js`, `fortress.js`, `apadana-stores*.js`, `court-things.js`, `courts.js`, `griffin-capital.js`, `cistern.js`, `tachara-shelter.js`, `terrace-soil.js` | from the excavation report's plan of the whole terrace and the satellite; `mudworks.js` builds today's footings and the whole walls from one plan (PLAN.md, Part 10) |
| round the terrace | `south-houses*.js`, `mountain-wall.js`, `south-today.js`, `west-today.js`, `tent-city.js`, `pine-woods.js`, `around-soil.js`, `kit.js`, `around.js` | traced on the satellite; today's buildings plain |
| the tent city of 1971 | `tent-city.js` (layout), `tent-frame.js`, `tent-floor.js`, `tent-fountain.js`, `honour-frame.js`, `woods-map.js` (tree cover off the satellite), `garden-paving.js` | NOTES.md, "Today: the tent city and the woods" |
| the drains | `drain-plan.js`, `drain-walk.js`, `drain-stone.js`, `drain-openings.js`, `drain-mouth.js`, `pierce.js` | one stretch to walk in, the openings, the open channel, the mouth (NOTES.md, "The drains"); explore mode has a floor of its own for the tunnel (`drains`) |
| Palace G's small stair, statues of beasts | `hadish-g-stair.js`, `beast-statues.js` | five steps, two bulls; bull, ibex and leopard for the place's entrances |
| the Treasury's rooms as built | `treasury-stores.js`, `treasury-goods.js`, `treasury-statues.js`, `store-goods.js`, `harem-pegs.js` | each find in its room (NOTES.md, "The Treasury, room by room") |
| the museum's show walls today | `museum-show.js`, `museum-small-finds.js`, `museum-panels.js` | after the base's round pictures |
| the fort on the mountain | `mountain-wall.js` (line, today's bank), `mountain-fort.js` (as built) | corridor, towers, pilasters, one stretch with its vaulted inside (explore level `fort`) |
| the face of undug mud-brick walls | `pier-face.js`, `pier-slot.js` | the Treasury's piers, stepped niches and arrow slots; the slots are real recesses 53 cm deep whose sunlight is worked out point by point (NOTES.md, "The slots") |
| the whitish coat on carved stone | `stone-coat.js` | as built only |
| the fence on the mountain | `mountain-fence.js` | today only |
| the sunk court of the southern plain | `south-court.js` | parapet, four stairs, two ibexes and two leopards after the dig of 1934 |
| the double man-bulls | `manbull-capital.js` | the Tripylon's and the Hundred Columns' portico's capitals |
| Building A's porticoes, the great hall on the plain | `south-portico.js`, `south-great-hall.js`, `south-great-walls.js` | ten columns, lions and man-bulls, walls and stone doorways of the great hall; Building A's walls: `south-houses.js` |
| the southern quarter: B, D, F, G, the small house; the steps of the ground; H's halls and bath | `south-quarter-plan.js`, `south-levels.js`, `south-great-houses.js`, `lotus-base.js` | plan of 1976 laid over the satellite; walls: `south-houses.js` |
| the stone-cutters' yard; the shade at statues' feet | `nw-workshop.js`, `contact-shade.js` | as built; both states |
| the plain as built | `plain-plan.js` (where everything lies), `plain-soil.js`, `plain-ditches.js`, `garden-trees.js`, `plain-houses.js` | gardens, ditches, houses after the surveys of 2003-14; plants and single lines a guess (NOTES.md, "The plain as built") |
| thorn scrub on slopes and plain | `scrub.js` | today by the satellite's density, as built a guess |
| soldiers' rooms by torchlight | `room-torches.js`, `north-fort-inside.js` | light, soot, wear; all A |
| the two rooms closing the street by the harem | `street-rooms.js` | the 1953 report, pp. 263-264 |
| the fortification round the Great Stairway as built | `stair-fort.js` | course from the excavation report's figs 21 and 26, height its estimate; battlements, loopholes, its ends and how it meets the gate ours (NOTES.md, "The fortification round the Great Stairway") |

Measurements: `NOTES.md` here (copied from `src/scenes/persepolis-site/PLAN.md`, the master list).

## Day and night
### How the light works
Since 24 Dec 2026 the light stands where the real sun or moon stands over Persepolis at the clock's hour (`src/scenes/persepolis-site/sunlight.js`; the positions come from `src/lib/sky.js`).
The scene opens on 31 Jan 2027, 14:30: the sun is then where the scene was composed for (bearing 220°, 32° up), so the opening picture is the one it always was.
- **One light, many readers.** The key light turns when the sun has moved half a degree, and with it: the 4096² shadow map of the west front, gate and Apadana; the palaces' own shadow pictures (`sun-picture.js`, one shared module
  in place of six copies; while the clock is dragged they take turns, one a frame); the carved shade of reliefs and inscriptions, which read the light itself; the trees' lit side; what the sunlit ground throws back into shade;
  how strongly each side of a hall lets day in; the patches of sun on the halls' floors; the part viewer's light.
- **A low sun** is weak and warm. The skyline is read off the elevation data: Kuh-e Rahmat stands 9 to 11° high in the east, so in winter the sun reaches the terrace about an hour after sunrise; in the west the plain is open.
- **The moon** takes over once the sun gives no light any more (3 to 8° down), as bright as its phase and height make it. A night without a moon is dark but for the lamps.
- **Lamps, torches, floodlights** come on between sunset and 4.5° under it and go out the same way in the morning. Only the wall torches of rooms without windows (as built) burn by day too, weaker. Flames flicker and their light with them.
- **What does not follow, and why:** the soft shade in corners and at the feet of walls (it is the sky's, from all sides); the floodlights' pools, baked once (the lamps do not move); clouds cast no shadow.

### No stops
A walk or a fast flight used to stop for up to a second wherever something was seen for the first time. What is made late is now made ahead, a little a frame, or beside the page:
- **Shaders** (about 250): asked for right after the first picture, the nearest part first (`ahead.js`). What comes into view sooner is drawn with a plain matt stone until its own is there, never waited for (`stand-in.js`); that shows on a first visit only, for a few seconds.
- **The palaces' relief pictures** are drawn in a worker (`atlas-job.js`, `atlas-worker.js`), by the same code as before; where there is no worker the page makes them itself. When the other state is called for, the reliefs of the palaces within 110 m of the visitor are ordered
  before the rest of it is built (`atlas-near.js`), so that they stand painted about a second after one has arrived. The paint's numbers are kept packed, for the case that a state is built a second time (`repaint()` in `relief-paint.js`).
- **Big textures** go to the card 2.5 MB a frame; a palace's first shadow picture 3 MB of shapes a frame, their places only.
- **Texts** are cut a line at a time, from 35 m before they show; the loose stones and tufts of every ground, and the near figures of the crowd, are made while the visitor still stands.
- three.js asks for each new shader's error log and waits for it: off here. `?shaders=1` turns it on: use it when working on a shader.

### On a phone
Same picture, less to carry (26 Dec 2026; numbers in NOTES.md, "Weight on a phone"). `phone` is `isPhone()` of `src/fit.js`; `sheet-size.js` holds the switch for this scene.
- **First what the opening view sees** (`slices.js`, `FIRST`; upright phones): eight parts, then the picture; all others are made while it is shown (`rest()`, `work()` in `persepolis-site.js`). `?early=0` builds all at once, `?early=1` does so with reduced motion too (the comparing tool needs it). A new part the opening
  view sees must go into `FIRST`.
- **In units, the nearest first** (`units.js`): what the others are cut and laid to (floors, land, terrace, mountain: `BASE`), then one palace or quarter after the other, each finished by itself: made, cut, kept lean, parted into tiles, hung in hidden and shown once its shaders are there. A jump on the map waits only for
  what stands within 45 m of the place it goes to (for another floor: the units it is read from, `LEVEL`); while somebody waits nothing else is begun, and nothing at all while they land. A new part belongs to the unit its id begins with; what others are laid to goes into `BASE`. A floor of its own (tombs, chambers, drains...) counts only once all it is read from stands (`relay()`).
- **Beside the page** (`lean-away.js`): leaning, tiles and bounding balls are worked out in a worker; without one, on the page as before. `swift.js` does three.js's own sums over a shape about five times quicker, to the last bit the same (every device).
- **Pauses in the long builders:** a builder written `whole(function* ...)` runs through for whoever calls it and pauses for `partPieces()`, if its id is in `LONG`.
- **Relief sheets** (`sheet-size.js`): whole on the card only while one stands so near that a point of the picture is no larger than one of the sheet; else only the smaller levels the card reads anyway. Shaders that ask for a level by number go through `sheetLod()`.
- **Sun pictures** (`sun-picture.js`): depth only on every device; on phones 16 bits, the three places nearest the visitor whole, the others half as wide.
- **Shapes** (`lean-shapes.js`, every device): a corner that repeats is kept once, bit for bit; normals in 16 bits on phones.
- **Out of view is not drawn** (`tiles.js`, phones; `?tiles=0`): whole-site shapes (plain, pines, hedges, footings) in tiles on the same numbers.
- **From high above** (27 Dec 2026; numbers in NOTES.md, "From high above"; ceiling 300 m over the plain): columns and beasts under a closed roof are not drawn for an eye over it (`roofs.js`, every device; the rule is exact: they could be seen through a doorway only, and where the line of sight leaves the hall above the doors they are left out);
  a frame that draws the shadows anew no longer draws the picture itself in full (`wholeForShadows()` there); on phones a lighter shape is taken once its cell is under one point of the page instead of half a point (`far.js`, by the near plane the flight sets, so never on foot), and light shapes nobody looks at are let go over 60 MB; more than 75 m up no loose stones are laid.
- **Change of state** opens the page anew on a phone; the visitor's place is waited for as after a jump, in longer pieces (150 ms) while the loading page covers all, and the rest is made once one stands there.
  Tried and left out (29 Dec 2026): the stone, gravel and glazed-brick sheets, the halls' wall cuts and the Treasury's ground made in small pieces instead of at one go. By turns with the live build at the plaza, 12 pairs on a busy computer (emulated phone, processor at a quarter): today to as built the longest stop was shorter in 5 pairs of 6
  (median 0.9 s against 1.8 s), but back only in 3 of 6 (1.2 s against 1.5 s), with as many stops over 250 ms (30 on average) and no surer time (41 s against 44 s, single runs 32 to 56 s). The long stops that remain come mostly with the first picture: look there first, not at the sheets.
- **A guard** in `persepolis-site.js` (`scene.onBeforeRender`) turns the depth test on before every drawing, because the speed test in `src/fit` leaves it off; it can go once that is mended there.
- **What stands still is left alone** (`calm.js`, every device): places kept, groups out of view passed over whole; the texts' signs are no solids, so a text that arrives no longer has the walk's ground read again.

Night, today: the west front and stair are washed in warm sodium orange from
floodlights at the wall foot and lamps on 17 masts round the plaza, matched to the one real night photo found
(`lv-night-10250.jpg`: an even wash with darker bands); the gate and the Apadana columns are floodlit from below. The
Apadana's night has no night photo to check against.

## Eras
`today` / `complete` (the era switch or `?era=complete`), same camera for both.
- **today:** the ruin as it stands, with timber step covers, paving, rails, lamps and visitors.
- **complete (as built): early 330 BC, the last months before the fire.** The plans we build from are the buildings as the fire left them, and only then did the works of all the kings stand together. So the Unfinished Gate and the unfinished tomb are
  unfinished, the Treasury has its third form, the palace of Darius the stair of Artaxerxes III; Palace H and the pavilion below it are left out, because the excavation report believes them later than the fire, and the southern fortification stands in the pavilion's place.
  The date of every building, with its page, and what is still open: NOTES.md, "The complete state, dated". First built were the west front, the Great Stairway and the Gate of All Nations: whole courses and
  merlon parapets, sharp steps, the roofed gate hall with plastered mud-brick walls, timber ceiling, open doors, a glazed
  frieze, whole colossi with heads, torches and braziers at night. Evidence: the 1953 excavation report's plans and
  elevations (measured), excavated traces (footings, pivot stones, fallen merlons), and analogy for the rest (painted
  plaster analyses, the glazed bricks of Susa); each choice and its grade is in NOTES.md "Complete state" and
  `PLAN.md` "Complete west". The palaces, the Treasury and the harem are built whole too, painted, furnished and peopled (NOTES.md, "Paint, furniture and people").

## Known gaps
- The fortification round the Great Stairway (as built) rests on a suggested course and an estimated height only; its inside, any towers and its way up are unknown and not shown.
- The low trees of the garden south of the terrace throw no shadow beyond the garden's own picture; mountain and clouds throw none on the plain (the mountain's shade is only a fading of the whole light).
- From straight above, the bare plain as built shows a faint even mottle.
- What of the real place is not here yet: NOTES.md, "In the real place, not here yet".
- Frame time over budget at the desktop default view (see below), mostly the mountain's shader.
- Colossi (both eras): stand like free statues on narrow plinths instead of carved from the jamb's block; bodies thin,
  legs short, man-bull wings a fan of ribs; complete faces are interpretations (bull's jaw boxy, man-bull's ears too
  wide). A rebuild of bodies, wings and jamb bond is in progress, not committed.
- Complete state: torches are small cones without glow, their light ignores occlusion; plaster colours and batter low
  confidence.
- Apadana's reliefs: the delegations' dress and gifts are of the right kind, not each checked against its plate; guards with four poses, faces
  nine; the northern end panel's Elamite and Babylonian texts only ruled; the stairs' night has no photograph. Capitals' volutes read as round bosses.
- Gate today: stone more evenly tan than the photos' grey skin with orange breaks; man-bull fronts too blocky.
- Against lv-1: the mountain stands higher and browner behind the gate; tall black lamp masts the photo does not show; no rubble on the plaza; stars where the night photo's sky is black.
- The ground: no puddles, ruts or footprints; the slope right under the tomb platform is smoother than in the photographs; high up the mountain is still a painted skin.
- Tombs: the carved panels are more even in colour and less worn than in the photos; a fine ripple on the quarry blocks' faces.

## Frame time
From the build logs (`?debug=1`):
- Desktop default view, 2560 × 1600: day 6.6 ms, night 7.1-7.2 ms (20 Dec 2026, after the camera moved); with the
  Apadana built 6.9 ms (6.7 without), 21 Dec 2026, machine under load.
- Phone 375 × 812 at device pixel ratio 2: day 3.1-3.7 ms, night 3.4-3.6 ms.
- Complete state, headless, median: complete 4.2 day / 4.7 night, today 4.1 / 4.4 (21 Dec 2026).
- Per part, alone, 1280 × 800 at device pixel ratio 2: ground 7.4 ms, front 1.4, stair 1.0, trees 1.0, columns 0.9,
  gate 0.7, others ≤ 0.5 (20 Dec 2026).
- First load (local): 2.1-2.2 s to the view; the relief meshes arrive ~4.5 s later from background workers.

- From high above at phone size, processor at a quarter: 33 to 60 pictures a second at the 300 m ceiling, 0.83 to 1.0 million triangles (27 Dec 2026; table in NOTES.md, "From high above").

## History of the place
Persepolis (Persian Takht-e Jamshid, "Throne of Jamshid", after the mythical king it was later credited to) was
founded by the Achaemenid king Darius I; building of the broad stairway began around 519 BC, and the earliest remains
date to about 515 BC ([Wikipedia](https://en.wikipedia.org/wiki/Persepolis)). The Apadana, the great audience hall,
was begun by Darius and completed by his son Xerxes I ([Wikipedia](https://en.wikipedia.org/wiki/Apadana)). Xerxes I
also built the Gate of All Nations at the head of the Great Stairway; its name comes from his inscription in the gate,
known as XPa ([Wikipedia](https://en.wikipedia.org/wiki/Gate_of_All_Nations)). The city was taken by the army of
Alexander the Great in 330 BC and its timber parts were soon destroyed by fire
([Wikipedia](https://en.wikipedia.org/wiki/Persepolis)). Of the Apadana's columns, 20 still stood in 1619 and 13 by
1840, as today (the 1953 excavation report, SOURCES.md). The first scientific excavations began in 1930 and ran for
eight seasons; their report is the main source of this scene's measurements. Persepolis was inscribed as a UNESCO
World Heritage Site in 1979 ([UNESCO](https://whc.unesco.org/en/list/114),
[Wikipedia](https://en.wikipedia.org/wiki/Persepolis)). More: [Persian Wikipedia](https://fa.wikipedia.org/wiki/تخت_جمشید),
[Commons category](https://commons.wikimedia.org/wiki/Category:Persepolis).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs persepolis-site`).
- `NOTES.md`: measured facts and proportions with their sources (the master list is `src/scenes/persepolis-site/PLAN.md`).
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

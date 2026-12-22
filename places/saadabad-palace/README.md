# «مجموعهٔ کاخ سعدآباد»: Saadabad Palace Complex

- **Persian / English:** «مجموعهٔ کاخ سعدآباد» / Saadabad Palace Complex (as in `src/places.js`)
- **Province / country:** Tehran, Iran (Tajrish, north Tehran)
- **Scene:** `src/scenes/saadabad-palace.js`, parts in `src/scenes/saadabad-palace/`
- **Live:** https://orapom.github.io/iran-scenes/saadabad-palace/
- **State:** in progress. The White Palace stands complete outside, with its forecourt, garden and the bronze boots; inside, every room that has been photographed can be
  walked, but for the basement museum. The Green Palace stands with its terrace and pool, and its entrance hall, mirror hall, reception room, khatam room, dining room, small dark-papered room and mirror bedroom can be walked, and below them, down two stairs, the columned reception hall and the red dining hall. The other buildings are still marked flat on the ground

## What it is
A royal summer estate of about 110 hectares on the foothills of the Alborz, with the Darband river running through a
wood of old plane trees and some eighteen palaces and houses among them, most of them museums today. The largest is the
White Palace; the most richly made is the small Green Palace, faced in veined green stone, on the hill in the north-west.
In front of the White Palace stand two bronze boots, all that is left of a giant statue.

مجموعهٔ سعدآباد باغی سلطنتی به وسعت حدود ۱۱۰ هکتار در دامنهٔ البرز است. رودخانهٔ دربند از میان چنارهای کهن آن می‌گذرد و
نزدیک به هجده کاخ و عمارت در آن پراکنده‌اند که بیشترشان امروز موزه‌اند. بزرگ‌ترین آن‌ها کاخ سفید (کاخ ملت) است و پرکارترینشان
کاخ سبز (کاخ شهوند)، با نمای سنگ سبز رگه‌دار، بر تپهٔ شمال غربی. جلوی کاخ سفید دو چکمهٔ برنزی مانده است: تنها بازماندهٔ
یک تندیس بزرگ.

## The viewpoint and why
On the drive south-east of the White Palace, eye height, looking north-north-west (329°): the entrance front with its
three arched windows, the great stair, and the bronze boots by the stair's south wall. The entrance front is the view
most photos take, and this oblique one shows the boots as well. The camera is solved from a photo
(`refs/white-palace/white-palace-167.jpg`; NOTES.md, "Views"). The sun and moon stand in their true places (`exact`), so
neither is ever in this north-north-west view: turned into the frame they would light the front from behind all day.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan of the work | `PLAN.md` | frame, order, loading by distance, views |
| height data, layout | `dem.js`, `layout.js` (made by `gen/ground-data.py`) | Copernicus GLO-30 and OpenStreetMap |
| ground | `terrain.js`, `height.js`, `ground-material.js` | 5 m mesh over the complex, 150 m to the Alborz crest and the city |
| White Palace: plan and levels | `white-palace/plan.js`, `levels.js` | every number the parts share; the ground solved from the stairs |
| its walls and basement | `walls.js`, `basement.js` | faces with real openings and reveals; strips, grooves, ledge |
| its openings | `window.js`, `arched-window.js`, `door.js`, `rail.js` | timber frames, curtains, bars, folding grilles, iron scrolls |
| its eave and roof | `cornice.js`, `roof.js` | boarded soffit, sheet hips with seams, lantern, chimney |
| porch, loggia, columns, stairs | `porch.js`, `loggia.js`, `column.js`, `stair.js` | true depth; 28 and 24 risers |
| lanterns, north annex | `lanterns.js`, `annex.js` | instanced ironwork; the annex is the reception hall's outer end |
| forecourt, garden, pool | `forecourt.js`, `garden-pool.js` | asphalt, paving, lawn, corner steps, north flight |
| its materials | `stone.js` | one shader in metres with joints, stains and the night wash; no image files |
| inside: loading, plan, light | `interior.js`, `rooms/plan.js`, `rooms/light.js`, `rooms/index-light.js` | the rooms are fetched within 24 m of the entrance; each lights its own surfaces from its lamps and windows |
| vestibule, entrance hall, main stair | `rooms/vestibule.js`, `hall-shell.js`, `hall-ceiling.js`, `marble-column.js`, `stair-hall.js`, `joinery.js` | solved from photos (NOTES.md); walkable up to the first floor's gallery |
| first floor: upper hall | `rooms/upper/hall.js`, `hall-shell.js`, `hall-ceiling.js`, `teal-door.js`, `canvases.js`, `ring-chandelier.js`, `carved-black.js`, `cabinets.js`, `elephant.js`, `plain-mirror.js` | fetched on the way up the stair; the square hall under the lantern with its four painted canvases |
| first floor: state dining hall | `rooms/upper/dining.js`, `dining-shell.js`, `dining-paintings.js`, `dining-side.js`, `dining-stuffs.js`, `great-lustre.js`, `klismos.js`, `round-tables.js` | entered through the upper hall's north opening |
| first floor: resting room and its passage | `rooms/upper/resting.js`, `resting-props.js`, `day-bed.js`, `tiger-skin.js`, `gilt-door.js`, `passage.js` | entered through the upper hall's south-west corner door |
| first floor: queen's bedroom and its passage | `rooms/upper/queen.js`, `queen-props.js`, `embroidered-bed.js`, `passage-north.js` | entered through the upper hall's north-west corner door |
| first floor: family hall, ceremonies hall | `rooms/upper/family.js`, `family-props.js`, `chintz-seats.js`; `ceremonies.js`, `ceremonies-shell.js`; both use `stuffs.js`, `pieces.js` | entered through the upper hall's south and east openings |
| plaster relief | `rooms/relief.js` | coffers, roundels, bands drawn in canvas as one height map |
| the four rooms round the hall | `rooms/great.js`, `recep.js`, `office.js`, `wait.js`, `pieces-rooms.js` | great waiting hall, small reception hall, office, small waiting hall: solved from the museum's panoramas (NOTES.md), each drawn only while the eye can see into it |
| what the rooms share | `rooms/room-shell.js`, `surfaces.js`, `props/{curtains,carpets,pictures,armchairs,commodes,lustres,dining-set,hearth}.js` | walls, dados, doors, cornices; silk, chintz, parquet, gilt plaster; furniture. Carpets, pictures and tapestries are drawn anew in code |
| furniture and lamps | `rooms/furnish.js`, `pieces.js`, `rooms/props/*` | chandeliers, sconces, mirrors, seats, tables, piano, cabinets, bronzes, carpet, each a file |
| bronze boots | `boots-statue.js`, `boots-form.js`, `boots-ground.js` | surfaces laid round each leg, creases placed by hand; the patch of broken ground |
| trees, lamps, visitors | `grounds/wood.js` (`plane-tree.js`, `conifer.js`, `pine.js`, `foliage.js`), `spruce.js`, `lamp-post.js`, `night-lamps.js` (where the lamps stand and their light), `visitors.js` | two levels of detail by distance; people from `src/lib/people.js` |
| Green Palace, inside | `green-palace/interior.js`, `green-palace/rooms/*` (`entrance-hall.js`, `stair.js`, `hall-columns.js`, `mirror-hall.js`, `mirror-drapery.js`, `mirror-furniture.js`, `reception*.js`, `khatam-*.js`, `small-room.js`, `bedroom*.js`, `dining-room.js`, `lights.js`, `materials.js`) | fetched near the door; entrance hall and stair, mirror hall, reception room (`reception.js`, `reception-drapery.js`), khatam room (`khatam-*.js`) |
| site map | `sitemap.js` | OpenStreetMap and the solved plan, four floors |
| roads and paths | `paths.js` | ribbons on the ground, widths by class |
| footprints | `footprints.js` | the 59 buildings not built yet, flat on their pads |
| water | `water.js` | the river in its bed, the pools |
| everything else | not built | listed in [PARTS.md](PARTS.md), row by row, with photos and tool |

Next, in this order: the garden on the Green Palace's axis (its bath and the lower floor's two guest bedrooms have never been photographed: closed) (the White Palace's music room, king's bedroom and basement plan have never been photographed: closed), the other palaces, and the
grounds last.

## Day and night
At dusk the lanterns, the cast-iron lamps and a warm floodlight from below come on, the loggia and porch brightest, fading
towards the eave; the lamps light the ground, walls and branches near them, and a few windows glow behind their curtains (which ones is a guess), after an old dusk photo (white-palace-051) and three stills of night concerts (night-003 to 005, their
coloured stage light left out). Visitors are there by day only. Inside, the lamps burn day and night, as the photos show
them; by day the entrance and the stair's window add their light.

## Eras
`today` only. The state shown is the one before the blast of 17 March 2026, which most photos show; the photos of the
damage are kept because they show how walls and ceilings are made.

## Known gaps
- Of the Green Palace's rooms only those in the table of PARTS.md marked built can be entered; the garden on its axis is not built; its north-east side mirrors the south-west one (no photo); no night photo of it was found, so its lamps' light is a guess.
- Of the White Palace's inside, the vestibule, the entrance hall, the main stair, the great waiting hall, the small reception hall, the
  office, the small waiting hall and, upstairs, the upper hall, the family sitting hall, the ceremonies hall, the state dining hall, the resting room and the queen's bedroom, and on the ground floor the games
  room and the service corridor with the lift lobby, are built; the south-east corner room, the back stairs, the basement and the first floor's other rooms are not, and their doors are closed. Walls and windows are solved to ~0.1-0.4 m; loose furniture stands within ~0.6 m, and
  was moved between one photo and the next. The vestibule's size and the stair window's are estimates.
- In the four rooms the pictures, tapestries and carpets have the real ones' size, place, plan and colours but their own drawing; portrait
  busts are left out; porcelain, bronzes and gilt mounts are simplified.
- The lantern's windows are ~1.7 m higher outside than the inside photos say; not resolved. The upper rooms' furniture was moved between
  photos: it stands within ~0.5 m of one of them. The four canvases show the real scenes in a plainer hand.
- In the hall the group of three portrait busts is left out, the small bronzes are simplified, the museum's ropes and boards are
  not shown; the tapestry over the stair carries a carpet pattern instead of its own flowers.
- Its west side is known from one slanting photo: two windows a floor at each end are set, the recess between is plain.
  The walled court west of it is known only from above and is not built.
- No measured drawing of any palace was found; sizes come from solved photos (about ±2 % between photos, scale from OpenStreetMap).
- The iron scrolls and the lamps' feet follow the photos' main forms only. The archer's island is empty.
- The trees are right in kind and density, not tree by tree; the ground under them, away from the White Palace, is
  probably 3-10 m too high.
- Very few photos of the Ahmad Shahi palace, the Leila palace, the library, the octagonal palace, the Negarestan palace.

## Frame time
2560 × 1600, median of 24 frames, 22 Dec 2026, on a machine very busy with other work (load average 70-100): opening view
7.2-7.6 ms by day, ~7.6 by night; garden front 7.2-9, porch 5.9-7.3, from the air 5.7-6.8, in the wood 5.7-7.3; phone 4-5.
Pass 3, same kind of load (95-125): opening view 7.2 ms at best, 8.6 median by day; 9.2 and 11.8 by night; inside the hall 5.3-8.9 by day and
6.1-15.7 by night; stair 4.1-8.4; loading the rooms takes ~0.3-0.4 s once, on approach. Start-up 0.7-1.5 s, the scene's own build 0.33 s calm, 0.55 busy. The palace costs ~1 ms, the trees ~2.5. Over the 6 ms aim: measure
on a quiet machine first; if it stays, thin the far trees.

Pass 10 (load 30, same way, least of four runs; in brackets the version live before it): opening view 15.3 ms (15.4), Green Palace's entrance front 15.9 (18.0), entrance hall 7.0 (6.8); red dining hall 5.5, columned hall 6.3.
Walking into the Green Palace: longest frame 61 ms before the door, under 45 ms inside.

Pass 9b (1280×800 at double density, load 90-115, too busy for exact numbers; in brackets the version live before it, in the same runs): opening view 10.2-14.8 ms (8.3-14.9), Green Palace's entrance front 8.5-12.0 (9.2-11.7),
mirror hall with the khatam room's door open 6.7-7.1 (6.3-18.9), khatam room 5.5-8.5 ms.

Pass 8 (load 10-42; in brackets the version live before it, in the same runs): opening view 8.0-9.8 ms (7.9-13.0), Green Palace's entrance front 8.3-9.9 (8.3-10.4), garden front 6.3-8.7 (6.2-9.1), from the air 7.1-9.4 (6.7-8.6);
mirror hall towards the window 5.4 ms, towards the door 7.6 ms (the terrace is seen through it); reception room 4.9-6.5 ms.

Pass 7 (load 15-72; in brackets the version live before it, in the same runs): opening view 8.3-14.8 ms (8.4-13.9), games room 4.7-11.8, service corridor 5.2-10.7, Green Palace's entrance
front 9.0-15.9 (7.7-11.2, an empty plot then), its corner 7.7-10.5, garden front 6.7-9.6, from the air 7.9-12.4. Over the 6 ms aim on this busy machine; most of it is the trees.

Pass 6 (load 12-124): opening view 7.8-13.6 ms by day, 11.4 by night (the version live before it, in the same runs, 8.5-11.3 and 12.4-15.1); ceremonies hall
6.1-7.9, upper hall 6.2-12.3, state dining hall 7.8-8.1, resting room 5.7-7.4, queen's bedroom 5.0-9.7; from the air 7.5-14.5. Still over the 6 ms aim.

Pass 4 (load 15-45): opening view 6.7-8.1 ms by day; inside the four rooms 4.4-5.7 by day, 4.3-8.1 by night; in the north alcove, with three
rooms in sight, 7.9-8.2. The four rooms are made one after another on approach, 0.06-0.25 s each. Start-up 1.0-1.4 s.

## History of the place
- Qajar times: summer houses of courtiers in the village of Saadabad on the Darband river. The oldest palace left, the
  Ahmad Shahi, was begun in 1918 ([encyclopaedia](https://fa.wikifeqh.ir/کاخ_احمدشاهی_(تهران))).
- 1920s: the gardens were bought one by one and joined into a royal estate; the Green Palace was built in 1922-28
  ([official page](https://sadmu.ir/detail/182), [history](https://sadmu.ir/detail/523)).
- 1930s: the White Palace (1931-36 by the official page; the museum's own panel gives later dates) and palaces for the
  family ([official page](https://sadmu.ir/detail/183)). The Saadabad Pact was signed here on 8 July 1937.
- 1966-70: the White Palace was refitted inside; the Green Palace became a guest house for heads of state.
- After 1979: the palaces became museums, the first two in 1981; part of the estate is used by the presidency.
- 2025: the White Palace was restored and reopened
  ([report](https://www.kojaro.com/news/307466-saadabad-white-palace-opened/)).
- 17 March 2026: a blast nearby damaged about fifteen of the buildings, worst the Green Palace, the Vali mansion and the
  Omidvar museum ([report](https://www.kojaro.com/news/308653-saadabad-damage-war/)).

## Files here
- `PARTS.md`: every part to build. `NOTES.md`: measured facts with sources and grades.
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs saadabad-palace`;
  video stills have no image address and must be taken again from the page and time code).
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

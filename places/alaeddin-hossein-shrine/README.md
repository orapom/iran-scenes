# «امامزاده سید علاءالدین حسین (ع)» — Shrine of Sayyid Ala al-Din Husayn

- **Persian / English:** «امامزاده سید علاءالدین حسین (ع)» / Shrine of Sayyid Ala al-Din Husayn
- **Province / country:** Fars, Shiraz
- **Scene:** `src/scenes/alaeddin-hossein-shrine.js`, parts in `src/scenes/alaeddin-hossein-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/alaeddin-hossein-shrine/
- **State:** in progress: the outside, the tomb chamber, its rooms, porticos, the two halls of piers, great hall, mosque, galleries, seminary court, library and museum; the east court, streets and car parks round it; two rooms whose contents are assumed (see PARTS.md)

## What it is
The Astaneh, the second great shrine of Shiraz: the tomb of a son of the seventh Imam, a brother of the one buried at
Shah Cheragh, in the old quarter 370 m south of the Nasir al-Mulk Mosque. A two-storey tiled front between two tiled minarets,
a tall pear-shaped dome of glazed brick, a tomb chamber lined with green and clear mirror, and large new prayer halls behind.

آستانه، دومین زیارتگاه بزرگ شیراز: آرامگاه یکی از فرزندان امام موسی کاظم (ع) و برادر احمد بن موسی (شاهچراغ)، در بافت
کهن شهر، در جنوب مسجد نصیرالملک. نمای کاشی‌کاری دوطبقه میان دو گلدسته، گنبد بلند آجرکاشی، حرم آینه‌کاری سبز و سفید و
شبستان‌های بزرگ تازه در پشت آن.

## The viewpoint and why
From the square before the court, at the solved camera of photo bl07: front, dome and both minarets whole, the clock tower on the
left. The eye is 3.2 m up so that the entrance cabins hide less of the lower arches.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan, frame, sizes | `plan.js`, `PLAN.md` | OpenStreetMap outline, nine solved photos |
| front, iwan, porch | `front.js`, `dado.js` (stone foot), `brick-face.js`, `tile-pieces.js` (mosaic piece by piece), `facade.js`, `sheet-front.js`, `tile-fields.js`, `medallions.js` | one half built and mirrored; painted tile, raised brick lines |
| side faces | `sides.js`, `sheet-side.js` (every design once, laid where it stands), `side-motifs.js`, `side-bunch.js` (flower and bird panels), `side-vault.js` (upper bays), `side-band.js` (east: sura 76; west: sura 62), `side-panels.js`, `side-shields.js` (west: twelve names) | the same bays on both; the blind panel by the minaret 2.65 m broad in the east, 1.8 in the west |
| inside the side iwans and galleries | `side-iwan.js`, `iwan-vault.js`, `tile-fields-inside.js`; back walls `iwan-wall.js`, gilt doors `iwan-gold-door.js`, round texts `iwan-roundels.js` | v-jKi5c-126.4, c2017-4 at 8320 px, bl18 (east); eitaa-336-1 (west); each iwan its own wall; built after the first frames |
| minarets | `minaret.js`, `minarets.js`, `minaret-cap.js`, `minaret-foot.js`, `minaret-tiles.js`, `muqarnas.js` | lathe; three tiers of hollow blue niches with hanging blocks, thirteen columns of lozenges round the shaft (c2015-minaret, dh-minaret-east-up), pierced balcony, open lantern |
| first step (what must stand where, the rest nearest first) | `arrive.js`, `slices.js` (long work cut up), `hollows.js` (what closes the tomb's and the mosque's doors meanwhile) | nobody sees or enters what is not built yet |
| lightness (nothing of it visible) | `lean.js`, `lean-table.js`, `warm.js`, `warm-table.js` (tables by `make-lean.mjs`), `idle.js`, `cull.js`, `unseen.js` (the set view) and `unseen-ground.js` (all other ground, after the first picture; both by `make-unseen.mjs`), `frame-cull.js` with `sub-boxes.js` (what lies outside the picture), `ask-cull.js` (what stands behind something, asked of the card while one stands) | shared programs, later parts built in small steps, hidden parts at rest, what no eye can see left out; how: `briefs/HANDOVER.md` |
| opening on a phone | `alaeddin-hossein-shrine.js` (builds at full pace while the loading page stands; `FIRST` in `src/view.js`), `early.js`, `early-list.js`, `early.job.js` (plants and the drawn mirror panel in workers), `lean.js` (`even`: materials that differ only by an empty picture or by dullness share a program) | `programs.csv`: every shader, who uses it and when; the halls' and the library's are asked for only when one comes near, jumps there or stands still for 8 s |
| tea house on the square | `tea-house.js`, `tea-house-things.js`, `tea-house-sheets.js`, `tea-house-plan.js`, `letters/tea-house.*` | os2214, eitaa-2899, -2708; place told by the owner; lit and served by night, closed and quiet by day (inferred) |
| upper galleries, stairs | `galleries.js`, `stairs.js` | dh-front-low, dh-front-low2, c2018, c2017-1; the stairs are grade D |
| names on the front, signs on its piers | `medallions.js`, `pier-signs.js`, `letters/names.mjs`, `letters/signs.js` | read on c2017-1; mh-04, bl09 |
| dome | `dome.js`, `sheets.js` | profile and heights solved on four photos (NOTES 17 to 20, P29-9); pattern set brick by brick |
| halls behind, roofs | `hall.js`, `sheet-brick.js` | bays, buttresses, windows cut in |
| **inside:** plan, materials | `inner-plan.js`, `inside.js`, `inner-kit.js` | sizes solved from the photos; light by place, worked out in the shader |
| mirror work, painted sheets | `mirror-sheets.js`, `inside-sheets.js`, `portico-sheets.js` | star nets, scrolls, lozenges drawn as cut glass over the library's mirror |
| tomb chamber, the two rooms beside the zarih | `tomb.js`, `tomb-panels.js`, `tomb-vault.js` (the arms' vaults, bl12), `tomb-corner.js` (half-arches beside the zarih), `tomb-shade.js` (light by place) | one side and one arm built and turned; plan checked on the all-round picture pano2014 |
| dome from inside | `inner-dome.js` | sixteen panels, crossing ribs |
| zarih | `zarih.js`, `zarih-lattice.js` (the grilles, bl00), `zarih-sheets.js`, `zarih-words.js` (all its writing), `tomb-env.js` (the room its metal mirrors), `indoors.js` (keeps the evening sky’s colour out of the rooms), `letters/zarih-ovals.js`, `letters/zarih-cloth.js`, `letters/paths-in.js` | beaten gold and silver from painted heights (light and colour), grilles, enamelled doors, sura al-Insan |
| chandeliers | `crystal.js` | bead sheets on turned shapes, candle arms |
| side porticos | `porticos.js`, `porticos-kit.js`, `portico-sheets.js`, `spiral-field.js`, `portico-curtain.js` | low coved ceilings with a sun, wall panels, rope arches under flat-topped walls, gilt tympanum (bl14 west, ls27) |
| way from the porch into them, shoe desks | `porch-mouth.js`, `shoe-desk.js` | tiled bracket, brick arch, star strip; carved desk in the west, boarded store in the east (bl14, mh-04) |
| cut tile of porch and upper galleries | `ring-stars.js` | rosettes, bands, zigzags, suns read off c2018 at 6000 px and bl14 |
| fine scrolls of tiles and carpets | `khatai.js`, `portico-sheets.js` | spirals packed into a field, blossoms stamped along them, mirrored (ls27, bl14) |
| two mirrored halls on square piers, the rooms between them | `pier-hall.js`, `pier-sheets.js`, `pier-ceiling.js`, `pier-things.js`, `speaker.js` (loudspeakers), `nave.js` | dh-pierhall-1 to -10, dh-hall-two, os1972; every cut-glass sheet drawn at its size; NOTES.md, "The two halls of piers" |
| halls' long outer walls | `long-wall.js`, `long-wall-sheets.js` | irantarh-2 |
| pale stone facing | `facing-sheet.js` | bl14, c2017-4, dh-tower-day |
| seminary's long front, lantern on its roof | `seminary-wall.js`, `seminary-front.js`, `seminary-lantern.js` | os2282 |
| side faces' lower bays today | `bay-panels.js` | bl18, west-face-commons-2026 |
| halls' short south faces | `hall-wing.js`, `wing-chains.js` (pilasters, square Kufic), `wing-sheets.js` | c2017-4 (east), os2282 and os2095 (west); the west one's broad bay with suras 114 and 109 (52451501054, os0133, os0127) |
| west long wall beside the middle entrance | `long-west-bays.js`, `long-west-door.js`, `long-west-tiles.js` | hel2022: 52450736187, 52451525574, 52451528619, 52451702445 |
| outer entrances and window bays of the long walls | `long-wall.js`, `long-west-tiles.js` | hel2022: 52450730127, 52451769358, 52451773153, 52450763537 |
| middle entrances of the halls | `hall-portal.js`, `hall-portal-jamb.js`, `hall-portal-vault.js` (the muqarnas, measured), door from `long-west-door.js` | irantarh-3, -4, hel2022: 52451528619, 52450736187, 52451710190, 52451256711, 52451529059 |
| long walls' band | `long-west-band.js` (west, joint to the middle entrance: sura 109), `long-wall-sheets.js` (the others, plain) | hel2022, irantarh-2 |
| side iwans' arch from below | `iwan-jamb.js` | film site-2025-10-20 |
| gold doorway's enamel, framed sheets | `portal-sheets.js` | dh-gold-door, bl11 |
| great hall | `south-hall.js`, `hall-vaults.js`, `hall-capital.js` (capitals and the cut of webs, ribs, domes), `hall-south-wall.js`, `crisp-mirror.js` | vaults, ribs and capitals repeated |
| mirror glass of all rooms | `mirror-glass.js`, `rooms-seen.js`, `rooms-seen/`, `room-probe.js`, `make-rooms-seen.mjs` | every pane looks into a picture of its own room, taken out of this scene; run the maker again after a greater change of a room |
| curtain, furniture, people | `kilim.js`, `furnish.js`, `pilgrims.js` | shared people library |
| mosque | `mosque.js`, `mosque-doors.js`, `mihrab-words.js`, `mosque-sheets.js`, `buildings.js` | mh-05, ap-mosque-1, ap-mosque-2 |
| seminary, library, museum | `seminary.js`, `seminary-cell.js` (the cells' fronts, eitaa-2404-9, eitaa-1474-1), `seminary-corner.js` (both cut corners), `seminary-bay.js`, `seminary-front.js`, `seminary-sheets.js`, `library.js`, `books.js`, `museum.js` | the shrine's own film, mh-16, dh-seminary-corner, dh-seminary-face, v-N71oR-cell |
| seminary's garden, its night light | `garden.js`, `garden-light.js` | ap-seminary-1, ap-seminary-2; real leaves, lamps worked out in the shader |
| dome's base and drum | `octagon-sheet.js`, `drum-sheet.js` | c2015-minaret at 4966 px: square Kufic set tile by tile, star arches, roses and lotus |
| iwan's vault, marble, small tiles of iwan and porch | `iwan-cells.js`, `fine-tiles.js` | mh-04, mhr-48, ts03, bl11; true tiers of folded cells down to the back arch (pass 11) |
| library's stacks and bookcases | `library.js`, `library-cases.js`, `books.js` | ap-library, ap-manuscripts |
| library's lending room | `library-lending.js`, `letters/library/` (its sign) | library-014-00, measured (NOTES.md, "Library, pass 23"); place D |
| library's reading room | `library-reading.js` | film v-jabx1a3; place D |
| small things of court and square | `court-things.js` | bl18, mhr-37, mhr-39, satellite |
| mosque inside | `mosque-inside.js`, `mosque-in-sheets.js`, `mosque-mihrab.js`, `mosque-tiles.js` (the niche's tile), `mosque-things.js` | ms2 (solved), eitaa-3023-1, eitaa-2543-1, dh-mosque-wall, dh-mosque-mihrab; light by place, the day behind pierced wood and coloured glass |
| rooms on no picture | `rooms.js`, `north-hall.js`, `tower-works.js`, `water-coolers.js`, `room-kit.js`, `rooms-plan.js` | shells true to the outside, contents assumed; light by place in the shader, no lamps |
| written bands | `minaret-bands.js`, `sheets.js`, `side-band.js`; `letters/foot-draw.py` (the minarets' lower bands, drawn), `letters/lay.py` (places read on the photos), `letters/bake-bands.py` | the shared thuluth of `src/lib/script/`, words and parts of words where the photos show them |
| star work, iron gates | `zellige.js`, `gate-leaf.js` | twelve-pointed girih by polygons in contact; rods as crossed strips (bl14, bl09) |
| clock tower | `clock-tower.js`, `tower-base.js`, `tower-dial.js`, `letters/tower-strip.js`; beside it `west-annex.js`; `rubble-sheet.js` | open arches with pierced screens, tiles, dials, lettered strip, boarded room; the sign box is gone since January 2026 |
| great hall's end walls: band, name, arches, knots, carved dado | `hall-ends.js`, `letters/ala.draw`, `letters/hall-ala.js` | dh-hall-end, dh-hall-end-whole |
| great hall's south bays: recesses, tile linings, ledges with verses; piers' strapwork | `hall-bays.js`, `hall-south-wall.js` | dh-hall-bays, dh-hall-bays-wide |
| strip under the tower's clock | `letters/tower-strip.js`, `clock-tower.js` | dh-tower-strip, dh-tower-strip-left, dh-tower-day |
| star mosaics of the porch and galleries, star vaults; panels of the column by the minaret | `porch-girih.js`; `column-tiles.js` | dh-porch-tile, dh-porch-night, dh-permission-frame, dh-front-low, dh-girih-vault; scale by the brick courses |
| road signs | `street-signs.js` | v-209IE-112.5, spots by eye |
| framed permission to enter; star tile of the porch's back wall | `written.js`, `letters/frames/`; `porch-stars.js` | dh-permission-frame |
| upper galleries' tiles | `gallery-girih.js` (each surface its own), `gallery-tiles.js` (dots) | dh-front-low, dh-front-low2 |
| entrance cabins, canopy | `cabins.js`, `cabin-sheets.js`, `canopy.js`, `canopy-curtains.js` | grilles, signs, panels, trusses, clear curtains |
| chandelier of the iwans, tubs, night light on the ground | `chandelier.js`, `tubs.js`, `night-pools.js` | bl09; bl07, bl08; nd15, c2018 |
| dome's brickwork | `dome-sheet.js` | drawn brick by brick after c2015-dome |
| paving of court and square | `court-ground.js`, `square-paving.js` | the shared ground, slab by slab; ways, wall feet and gratings from the plan; the square in panels and diamonds (NOTES P29-13 to 15) |
| tubs, their palms and thujas | `tubs.js`, `young-palm.js`, `tub-thuja.js` | bl07, bl08 |
| permission to enter, basmala of the side iwan | `permission-sheet.js`, `iwan-basmala.js` | eitaa 336-1 |
| observatory, what stands on the roofs | `observatory.js`, `observatory-room.js` (its lecture room, eitaa-2986-1), `roof-plant.js` | ap-observatory; satellite, ap-air-052, ap-air-262 |
| court, square, entrance | `court.js` | strips, fence, benches, masts |
| letters, strings of lamps | `roofline.js`, `letters/` | outlines shaped by `letters/bake.py` |
| what stands on the square | `square.js`, `barriers.js`, `flags.js` (shared flags and wind) | bl08, nd15, nd22; photos of different years together |
| street gate, setts | `gate.js`, `gate-plan.js`, `setts-sheet.js` | bl10, bl01; places by the satellite picture |
| what is not worked out or drawn | `light-skip.js`, `cull.js`, `unseen.js`, `make-unseen.mjs` | run `make-unseen.mjs` again after any change of shapes |
| the precinct's plan | `precinct-plan.js` | three satellite pictures under a metre grid |
| east court, stone yard, long building | `east-court.js`, `east-yard.js`, `yard-kit.js`, `ground-sheets.js` | crooked outlines from above; look from night frames and drone frames |
| streets, car parks, old domed building | `streets.js`, `car-parks.js` | kerbs and rows from above, v-209IE from the ground |
| shopping front across the street | `arcade.js` | v-209IE-104..107 |
| shop rows on the far side of Astaneh street | `shops.js`, `shops-plan.js` | v-209IE-112.5..123 for the kind; which shop stands where is ours, boards without names |
| cars, motorcycles | `cars.js`, `traffic.js`, `square.js` | the shared ones (`src/lib/cars.js`), kinds and paints as on v-209IE-*; places by the satellite picture |
| north ground, west strip, lane | `back-grounds.js` | from above only |
| trees outside the front court, in streets and yards | `yard-trees.js` | the forest of `src/scenes/bagh-e-nazar/` (modelled twigs, four grades, real twigs beside the eye); bushes from the grower of `palms.js` |
| planting | `palms.js` | own palms; trees from the grower in `src/scenes/pishkuh/trees.js` (it belongs in `src/lib/`) |
| visitors, pigeons | `visitors.js`, `pigeons.js` | shared libraries |
| quarter, city, mountains | `city.js`, `houses.js`, `quarter-data.js`, `city-far.js`, `mountains.js` (from SRTM by `make-mountains.mjs`) | mapped outlines with parapets, courts, yards, stair heads, tanks and coolers; where nothing is mapped, rows of lots; heights estimated; beyond them rows of roofs, yards and trees after the drone frames |
| site map | `sitemap.js` | shared library |

## Day and night
By night the east and west faces and the halls' wings stand in cool white light with a green lamp in each upper gallery (os1183; since pass 25).
The front's walls are dim, the upper galleries bright green, the great iwan white, the dome orange, the balconies red inside, the
greeting red: the night of c2018. The lines of small lamps round the arches are from bl15, a different night (there the dome is
white); they belong to the building, so they stay. Inside, the lamps burn day and night; only the windows change.

## Eras
`today` only.

## Known gaps

- **The seminary's lantern:** how far behind the wall it stands on the roof is not certain within 3 m; behind the doorway (its place after os2282) the passage, the library and the museum are placed by deduction.
- **The halls of piers:** the eastern one is built after some thirty pictures; the western one is its twin, seen only through two arches; the corners of the rooms between them, and the bowl over their great lamp, are ours. Banners and pictures of single days are left out.
- **Assumed, on no picture (grade D, marked so on the map):** all that stands in the north hall (columns, beams, carpets, lamps) and in the clock tower (stair, works); no photo is known. The Fatimiyya tent's cloth and flags and the steel and taps of the two water coolers are ours; names, sizes and places are told by one who knows the place. Which shop stands where on the far side of Astaneh street is ours too, and the shelves behind the east shoe store. Taps and shoe racks outside: on no picture, not built.
- **Writing:** the words are the originals', read and checked; **the hand is not yet the original's**: a font's letters at the original's places, too small, stiff and far apart. They are to be drawn anew after the photos (NOTES.md, "Best photos of the texts"). What no photo lets one read is a plain band.
- **Outside only, faces guessed (D):** the white house and the stalls of the east court, the long blue-roofed building, the old domed building across the street, every house of the quarter; the city beyond 226 m follows the drone frames in kind and density, not house by house.
- **Halls' north face and cut corner:** outline true (B), what stands on the walls is not on any photo: plain bays (D).
- **Placed by deduction (D):** the two stairs behind the front porch (only their lower doors are on a photo) and the roof hatch; library and museum
  (their look is from photos) in the seminary's east range.
- Not built: the seminary's cells (doors shut), the rest of the observatory's building, and the stone-carving workshop, which stands somewhere behind the shrine (caption of ap-workshop).
- The inside has no published plan: sizes are from photos (grade C); the outlines of the two rooms beside the zarih, the way the zarih faces and
  the side of the south hall that has the doors are deductions (grade D). See PLAN.md, "Inside".
- The band on the halls' south face beside the east side carries 76:1-11 by deduction (NOTES.md): on the photo its words lie in glare.
- Grade D outside: the halls' north and west walls, the mosque's east wall, three outer walls of the seminary, the building east of the mosque.
- Ornament, not letters, because no photo shows them legibly: nine of the 42 names in the front's strips, three of its long panels, the shields of the side faces,
  the halls' long bands and small panels, the jambs of the side iwans, the friezes inside, four of the enamels of the zarih's doors, the third of its gilt verses, its east side.
- Left as plain tile, because not read: the middle of the seminary's corner panel and its eight olive fields, the fourfold name over the window of the dome's base; the short word over the seminary's corner arch is left out.
- Library and museum: the shrine's film puts the museum "on the upper floor beside the library"; here both lie on a floor 1.9 m up, as the stair of mh-16 leads. Unsettled.
- The square mixes the years 2017-2025 (NOTES.md, 67). The street gate's line is by the satellite picture, a metre or two unsure; on a tall phone screen it is left out of the opening view, which is taken from
  outside it, and appears when one walks. The fountain of older photos (January 2008) is gone and not built.
- No plan of the building was found; no source tells of a basement.

## Frame time
Pass 31, 30 Dec 2026, the first minute on a phone. The owner's own (one run each): loading 64.0 s and 14 pictures a second walking (17:14), 76.5 s and 19 (20:06, 4b5ccd8b); the later steps not measured there yet. Slowed phone (the guard's, load 5 to 9): loading 54.8 → 43.0 → 38 to 39 s, 37 → 45 → 45 pictures a second on foot, longest stop 367 → 250 → 217 to 233 ms. Computer: loading 16.8 to 21 s, then 58 pictures a second, 43 to 53 walking (busy machine).
Pass 30, 30 Dec 2026, 05:45 to 05:52, load 2 to 5, 2560x1600, standing, quarter value of 40 pictures, by day / by night, milliseconds (draws by day): opening view 10.8 / 10.4 (331), tomb 9.7 / 9.8 (168), before the zarih 10.3 / 10.7 (161), halls of piers 7.8 / 8.0 (142), great hall 10.8 / 11.5 (179), east court 10.2 / 10.6 (307). The same clock as pass 29. Still over the budget of 6.

Pass 29, 30 Dec 2026, 02:00 to 02:20, load 3 to 12, 2560x1600, standing, quarter value of 40 pictures, by day / by night, milliseconds: opening view 10.7 / 10.4 (294 draws, 848k triangles; the live page in the same half hour 10.4 / 9.5), beside the east iwan 7.5 / 9.2, east court 10.6 / 10.6 (before 16.8 / 13.0), square 14.2 / 13.2, court 14.0 / 14.9, west lane 6.7 by day, mosque 8.1 by night. Another clock than the older rows (whole picture with a reading, not the chip's least), so not to be compared with them. Over the budget of 6 nearly everywhere outdoors.

Pass 26, closed 25 Dec 2026, 20:22 to 20:30, a busy machine (load 12 to 40, so only the chip's least counts), 2560x1600, milliseconds: opening view 5.1 by day, 5.8 by night, phone 2.4 and 2.6, gallery 4.9, roof 5.5, court 6.1. The rooms were taken at a load of 17 to 40 and are not settled (tomb 7.5, great hall 8.5, north hall 9.9, mosque 8.3, library 8.2, seminary 8.7): to be measured again when calm.
On a phone (`tools/phone-weight.mjs`, slowed processor; before the pass's third step and after it): script a frame walking 18.4 to 10.7, standing 28.6 to 22.2; shapes on the card 266.6 to 187.7 MB; programs 390 before the pass, 254 after; textures 838 MB, unchanged. The page still stops once for about 8 s while it opens on that slowed processor.
Pass 25, fourth step, 25 Dec 2026, load 7 to 12, in turn with the live version, the chip's least: opening view 5.3 by day (5.4) and 5.8 by night (5.8), before the west face by night 7.7 (7.8).
Pass 24, fourth step, 25 Dec 2026, 05:46, load 5 to 14, in turn with the live version, the chip's least: opening view 5.3 by day (5.3) and 5.7 by night (5.7), court 8.1 (8.1), great hall 5.1 (5.0), tomb chamber 7.1 (7.0), east side 4.4 (4.4); whole frame 8 to 18 ms in both: no difference.

Pass 22, second step, 23:11, load 4 to 7, in turn with the first step (live): tomb chamber 7.7 and 7.3 against 6.7 and 7.3, halls of piers 6.1 and 5.1 against 5.6 and 5.1, great hall 8.6 and 8.3 against 9.4 and 7.6 (the chip's least).
Pass 22, first step, 24 Dec 2026, 22:44, load 4 to 6, in turn with the live version of pass 21, the chip's least of two rounds: tomb chamber 7.2 and 7.5 against 7.9 and 6.9, halls of piers 5.3 and 5.4 against 5.2 and 5.3, great hall 9.1 and 7.6 against 8.4 and 7.3: no difference beyond the scatter.

Pass 23, 25 Dec 2026, 00:28 to 00:40, busy machine (load 10 to 34: only the chip's least counts): opening view 5.7 by day, 6.2 by night, phone 4.6 and 5.0, halls of piers 6.1, north hall 6.0, mosque 6.8, upper gallery 5.9, roofs 6.2, court 7.7; in turn with pass 22, least of three: tomb chamber 6.7 (6.6), library 6.5 (6.2), seminary 9.6 (9.1); whole frame 11 to 30 ms, start-up 2.0 to 5.5 s.

Pass 21, 24 Dec 2026, 21:29 to 21:54, a very busy machine (load 8 to 56: not settled, to be measured again when calm), the chip's least: opening view 6.1 to 6.3 by day where the version without the paving's wear had 5.6 to 5.8 in turn with it, 6.4 by night, phone 7.2 and 4.9, tomb chamber 6.9, halls of piers 6.0, north hall 5.6, mosque 7.6, library 9.0, seminary 13.1, upper gallery 5.8, roofs 5.8, court 7.1 to 7.5 (the same with and without the wear). The wear's shader was made lighter after that (three of its seven looks into the noise only near by); its gain is not measured.

Pass 20, 24 Dec 2026, 20:14, after its changes, load 7 to 13 (the chip's least): opening view 5.5 by day, 6.1 by night, phone 4.6 and 4.8, tomb chamber 6.5, halls of piers 5.1 to 5.4, great hall 7.1, north hall 6.2, mosque 6.1, library 6.2, seminary 9.4, upper gallery 5.7, roofs 6.0, court 7.3; whole frame of the opening view 9.4 to 13.7 ms, start 2.0 s.

Pass 19, 24 Dec 2026, 18:51, after its changes, busy machine (load 6 to 20: only the chip's least counts): opening view 5.6 by day, 5.9 by night, phone 4.6 and 4.7, tomb chamber 6.3, halls of piers 5.2, north hall 5.4, mosque 5.9, library 6.2, seminary 8.9, upper gallery 5.7, roofs 5.8, court 7.5. In turn with the version of pass 18 (three times each, load 11 to 18) the whole frame of the opening view was 9.0 to 10.2 against 9.1 to 9.9, page start 2.3 s in both: no difference. The aim of 6 ms for the whole frame is still not met.
Pass 19, 24 Dec 2026, 17:26 to 17:33, before its changes, calm machine (load 4 to 6), milliseconds, the chip's least and in brackets the whole frame: opening view 5.7 (9.9 to 13.8) by day, 6.1 (10.1 to 12.5) by night, phone 4.7 and 4.9, tomb chamber 6.2, halls of piers 5.1, north hall 5.3, mosque 5.8, library 5.9, seminary 8.9, upper gallery 5.6, roofs 5.7, court 7.2; page start 2.2 to 2.4 s.
Pass 18, 24 Dec 2026, 15:54 to 16:05, load 5 to 9, milliseconds, the chip's least and in brackets the whole frame: opening view 5.7 (9.7 to 11.6) by day, 6.0 (9.5) by night, phone 4.6 and 4.8, tomb chamber 6.2, halls of piers 5.1, great hall 5.3, mosque 5.9, library 5.9, seminary 8.9, upper gallery 5.6, roofs 5.7, court 7.2; start-up 2.0 to 2.4 s. The whole frame is still not under 6.
Pass 17, 24 Dec 2026, 14:51 to 14:56, busy machine (load 10 to 21, so only the chip's least counts), milliseconds: opening view 5.5 by day, 5.8 by night, phone 4.5 and 5.3, tomb chamber 6.3, halls of piers 5.0, great hall 5.4, mosque 9.3 (6.4 forty minutes earlier), library 5.8, seminary 8.9, roofs 5.5, court 7.0; start-up 2.1 to 3.0 s. The whole frame of the opening view was 9.3 at the calmest moment: not under 6.
Pass 16, 24 Dec 2026, 12:56, busy machine (load 9 to 16, so only the chip's least counts), milliseconds: opening view 5.4 by day, 5.8 by night, phone 4.8 and 4.6, tomb chamber 6.2, great hall 7.0, north hall 4.2, mosque 6.2, library 5.7, seminary 8.8, gallery 5.5, roofs 5.6, court 7.2; start-up 2.2 to 3.0 s. The whole frame of the opening view was 9.6 at the calmest moment: not under 6.
Pass 14, 24 Dec 2026, 08:16, calm machine (load 1.7 to 3.7), 2560x1600, 90 frames, the version of its first step; milliseconds, whole frame / chip's least: opening view 8.1 / 5.4 by day, 8.5 / 5.8 by night, phone 18.7 / 4.4 and 13.9 / 4.6, tomb chamber 9.2 / 5.6, great hall 8.5 / 6.0, north hall 4.7 / 3.4,
mosque 9.7 / 5.7, library 7.1 / 4.7, seminary 11.8 / 8.3, upper gallery 13.0 / 5.4, roofs 11.4 / 5.2, court 16.3 / 7.1; start-up 1.6 to 1.9 s. The chip keeps under 6 ms in the opening view, the tomb chamber, the mosque, the library and the gallery; seminary and court do not, nor does the whole frame anywhere but in the north hall. After the fifth step, 09:46, other work running (load 6 to 9), chip's least only: opening view 6.0 and 5.9, tomb chamber 5.7, great hall 7.0 (its south side is built in depth now), court 7.0, gallery 5.8.

Pass 12, 23 Dec 2026, 22:35 to 22:58, load 6-9, 2560x1600, 60 frames, chip's least milliseconds: opening view by day 5.5, by night 5.9, phone 4.3; square 7.0, before the great iwan 7.4, front from near 6.2, its band at 5 m 5.4, mirrored hall 7.0,
tomb looking up 6.3, east court 5.3; start-up 1.6 to 2.0 s. Over the aim of 6 ms: square, iwan, mirrored hall.

Pass 15, 24 Dec 2026, 11:45, a busy machine (load 9 to 24, so only the chip's least counts), 2560x1600: opening view by day 5.6, by night 6.9, phone 4.9 and 4.7, tomb 6.1, great hall 6.9, north hall 3.9, mosque 6.0, library 5.7, seminary 8.9, roof 5.5. Against pass 14 measured calm: day 5.4, night 5.8, tomb 5.6, great hall 6.0, seminary 8.3. To be measured calm.

Pass 11, 23 Dec 2026, 20:52, load 8-13, 2560x1600, 60 frames, chip's least / middle milliseconds: opening view by day 5.5 / 7.2, by night 5.9 / 7.0; the front from near (its bands) 4.6 / 4.7; porch 5.0 / 5.2; west portico 5.4 / 6.2; upper gallery 5.1 / 6.9; north hall 2.9 / 3.0; mosque 5.7 / 5.9; shops by day 4.5, by night 4.6. The whole frame 7 to 13 ms in the rooms and about 20 ms in the opening view in this run (other work ran on the machine), start-up 1.8 to 2.2 s: both aims are not met.

Pass 10, 23 Dec 2026, 19:24, load 6-10, 2560x1600, chip's least milliseconds (not measured in turn with pass 9): opening view by day 5.3, by night 5.7, phone 4.3 / 4.5, tomb 5.9, mirrored hall 5.4, north hall 2.5, mosque 5.3, library 4.4,
seminary 7.9, upper gallery 5.1, car park 6.2, Sheikh Ruzbehan street by night 6.4, before the water coolers 5.1. The whole frame takes 8 to 12 ms in most views; start-up 1.6 to 2.0 s: both aims (6 ms, 1.5 s) are not met there.

Pass 9, 23 Dec 2026, 13:20, in turn with the live pass 8 (load 6-24; 2560x1600; chip's least milliseconds, pass 8 first): opening view by day 5.2 / 5.2, by night 5.8 / 5.9, before the great iwan 7.8 / 8.1, mirrored hall 5.8 / 6.5,
seminary's garden 8.5 / 6.9. The machine was busy: only the differences count. 212 draw calls and 586,000 triangles in the opening view (207 and 566,000 before).

Pass 8, 23 Dec 2026, 10:50-11:10, measured in turn with pass 7 on the same machine (load 12-24; 2560x1600; milliseconds, chip's least time / whole frame, pass 7 first): opening view by day 5.1 / 7.8 against 5.2 / 8.2, by night 5.5 / 8.1 against 5.4 / 8.1; tomb chamber 5.4 / 8.5 against 5.9 / 9.0;
before the great iwan 6.0 / 10.4 against 6.2 / 11.2; mirrored hall 6.8 / 10.6 against 7.9 / 10.9. Building the scene 1.47 s against 1.41, the least of five in turn. The machine was busy: only the differences count, and the aim of 6 ms for the whole frame is still not met.

Pass 7, 23 Dec 2026, 8:40, measured in turn with pass 6 on the same machine (load 14-18; 2560x1600; milliseconds, chip's least time / whole frame): opening view by day 7.1 / 11.7 against 6.6 / 10.5, by night 6.7 / 10.5 against 6.9 / 10.0; before the last cut, east court 4.4 / 7.4
against 4.0 / 6.7, Sheikh Ruzbehan street 5.1 / 8.3 against 4.2 / 6.7. The machine was busy, so only the differences count: about level in the opening view, up to 1 ms dearer in the street (its trees). Older figures below.

22 Dec 2026, 22:12, a calm machine (load 3-5; from the library on 6-9), 2560x1600, 90 frames, after the inside was built; milliseconds, whole frame / the graphics
chip's least time: day 9.8 / 5.0, night 8.4 / 4.6; phone 5.5 / 2.7 by day, 6.3 / 2.7 by night; tomb chamber 8.5 / 5.1, south hall 7.5 / 4.9, north hall
4.3 / 2.7, mosque 5.6 / 2.8, library 6.0 / 3.4, seminary 7.3 / 3.8, gallery 7.2 / 3.2, roof 7.2 / 3.1, court 10.0 / 4.1. Page start 1.0-1.2 s (aim 1.5: met).
The chip stays under 6 ms in every view; the whole frame does not in the opening view, the court, the tomb and most rooms: the aim of 6 ms is not met there.

Those figures are from pass 3. Pass 4, 23 Dec 2026, 0:00-0:10, load 7-16, chip's least time: day 4.9, night 4.9, phone 2.2 / 2.2, tomb 5.0, south hall 4.8, seminary 6.2, court 4.1, roof 3.6.
Measured in turn with the version before pass 4 on the same machine (load 38-65): day 5.0 against 4.9, night 4.9 against 4.8. The whole frame could not be measured calmly
(12.0-17.6 ms in the opening view at load 8-16), so whether it still stands at 9.8 and 8.4 is not known. Page start 1.2-1.5 s. The opening view draws 570,000 triangles (539,000 before).
The seminary's garden is over 6 ms on the chip alone.

**Pass 5**, 23 Dec 2026, 3:56-4:03, load 8-15, 2560x1600. Pass 4 and pass 5 in turn in one browser, both pages at rest; milliseconds, whole frame / chip, the least of 180 frames (the best round's middle value of the whole frame in brackets):

| View | pass 4 | pass 5 |
|---|---|---|
| opening, day | 8.2 / 4.9 (11.3) | 7.1 / 4.4 (8.6) |
| opening, night | 7.7 / 4.9 (8.3) | 7.2 / 4.8 (8.2) |
| court | 6.8 / 4.0 (7.3) | 6.3 / 3.6 (7.1) |
| tomb chamber | 8.1 / 5.1 (8.6) | 7.4 / 4.5 (7.7) |
| south hall | 6.9 / 4.9 (7.8) | 6.2 / 4.2 (7.0) |
| seminary's garden | 8.2 / 6.2 (9.0) | 7.6 / 5.6 (8.3) |

Draw calls in the opening view 273 to 198 by day, though the square is much fuller. **The aim of 6 ms for the whole frame is still not met** in any of these views; the chip alone is under 6 ms in all of them. The empty sky and page take about
2.8 ms; the rest is spread evenly over the parts. Phone (chip, load 17-30): 2.1 by day, 2.4 by night. Page start 1.3-1.9 s at load 12-41, not measured calm (aim 1.5).

## History of the place
By the verse over its door the building dates from 923 AH (1517), under a Safavid governor of Fars; an inscription inside gives 943 AH for
the end of the work. A traveller of 1816 called it the finest building in Shiraz: a brass-caged tomb hung with silver offerings, blue carpets
of Yazd, dark marble dadoes, spiral columns, painted flowers and many windows of coloured glass, and no word of mirrors. An earthquake in 1280 AH broke the
dome; it was rebuilt (1304 AH by one report). A drawing of about 1896 shows the two-storey front and a pear-shaped dome, but no minarets yet. The first mirror work
is dated 1309 solar (about 1930; caption of ap-hall-2). The dome was taken down again about 1950 and replaced in 1952 by the present one on a light iron frame, with the same pattern.
The great halls behind were begun in 1999. National heritage no. 307 (1937).
Sources and open questions: NOTES.md, "Dates" and "Written descriptions".

## Files here
- `SOURCES.md`, `refs/` (git-ignored), `NOTES.md`, `PARTS.md`, `CHANGELOG.md`, `reviews/`, `briefs/`.

**Pass 6, fourth step**, 23 Dec 2026, 7:00, busy machine (load 17-20), 2560x1600, 90 frames, whole frame / chip's least: opening view 22.5 / 5.6 by day, 16.7 / 5.7 by night (219 and 216 draw calls, 1.0 million triangles, most of the rise the far city); street 7.8 / 4.2; from the air over the court 13.2 / 6.4; east court by night 7.2 / 4.1. Start 1.4-1.6 s.
The whole frame in the opening view has not been measured on a calm machine in this pass.

**Pass 6**, 23 Dec 2026, 6:08-6:20, a busy machine (load 21-50), 2560x1600, 70 frames, chip's least milliseconds: opening view 5.1 by day, 5.6 by night (216 draw calls, 675,000 triangles; pass 5: 198 calls); east court 3.6, street 3.4, car park 3.7, mosque 3.8, mirrored hall 4.7,
reading room 3.7, west of the square 3.5, over the roofs 5.3. The whole frame could not be measured calmly (7.7-13 ms in the new places, more in the opening view); page start 1.5-2.4 s under this load. To be measured again on a calm machine.

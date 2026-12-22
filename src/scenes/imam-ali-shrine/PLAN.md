# The plan of the Imam Ali shrine, Najaf

Every number the parts are built from, with its source and a grade: **A** published measured value, **B** read from a
scaled plan or a reliable secondary source, **C** measured by us from photos or satellite, **D** estimate, to be
checked. The numbers live in `plan.js`; source codes (p01, a08, ...) are rows of `places/imam-ali-shrine/SOURCES.md`.

## The frame
Metres. +x east, +y up, −z north, in the shrine's own axes; the origin is the centre of the tomb chamber on the
courtyard's paving (y = 0). The courtyard runs 1.6° anticlockwise of the compass (C: OpenStreetMap way 1058116519 and
satellite); the scene turns the sky by that angle (heading 268.4°) instead of every wall. The origin is 31.995911 N,
44.314583 E (C: the dome's centre on satellite imagery, zoom 19). Najaf is flat here: no
terrain is modelled, and the map's altitude (53 m) is a D estimate; a later pass should sample SRTM 1 arc-second.

## How the heights were settled
The figures usually quoted (wall 17 m, minarets 35 or 38 m, dome 42 m) do not fit any drawing or photo:
- the CAD section p01, scaled by the courtyard's 83 m, gives the gold iwan 8.2 m wide and 13.65 m high: exactly the
  shrine's own figure of Dec 2026 (8.20 × 13.7 m), so its vertical scale holds. On it the wall is 12.4 m, the minarets
  29.6 m and the finial of the dome 32.7 m;
- photo a08 (level camera, dead on the axis) solves to a camera at x 51, y 23, f 599 px of 1500: minarets 29.4 m, the
  dome's band foot ~14 m, the finial 31–32.7 m;
- the shrine's official tour gives the minarets 29 m and the bulb with its band and finial 18.15 m; p02 puts the
  drum's windows at 11.61–15.1 m and the inner dome's top at 23.5 m, just inside the outer bulb found this way.
So the CAD heights are used, and the 17 / 38 / 42 m are recorded in NOTES.md as published but not used.

## Measurements
| # | Item | Value (m) | Grade | Source |
|---|---|---|---|---|
| 1 | Courtyard inside, N–S | 83.0 | B | TM p.88; p01 (its scale) |
| 2 | Courtyard inside, E–W | 75.7 | B | p01 (TM 77.75; HAYD 72; satellite ~78 at roof level) |
| 3 | Courtyard wall height | 12.3 | B | p01 12.4, a08 |
| 4 | Arcade building depth | 8.4 (7.9 on the north) | B | p01 |
| 5 | Bay width | 5.1–5.4 | B | p01 plan and section (5.25) |
| 6 | Bays per side | N 4 + 1 + 7, E 7 + 7, S 4 + 9, W 4 + 4 | B | p01; TM p.91 (13, 14, 13, 8) |
| 7 | Lower arch: width, springing, apex | 3.8, 3.3, 4.95 | B | p01 section |
| 8 | Upper arch: sill, springing, apex | 5.95, 8.5, 10.15 | B | p01 section |
| 9 | Top band | 10.85–11.75 | C | p01, a07 |
| 10 | Shrine block | x −16.7..17.8, z ±20.7 | B | p01 |
| 11 | Riwaqs inside | 28.5 × 30.7 | B | p01; HAYD 30 × 31 (A) |
| 12 | Tomb chamber outside | 19.88 × 19.72 | A | p02 |
| 13 | Tomb chamber inside | 13.0 across, recesses 1.75 deep | A / B | p02; HAYD 13; IMAMALI 13.30 |
| 14 | Gold iwan opening | 8.20 wide, apex 13.7, springing 10.2 | A; springing C | shrine news, Dec 2026; a13, p01 |
| 15 | Gold iwan depth | 4.6 | B | p01 |
| 16 | Muqarnas tiers | 9 (8 and a half-dome) | A | TM p.91; EN-WP |
| 17 | Gold front | 20 wide, sides 12.2 high, middle 13.6 wide and 15.6 high | B | p01 |
| 18 | Minarets' axes | x 22.4, z ±11.85 | B | p01, a08 (23.7 apart) |
| 19 | Minaret shaft | 2.72 across | A / C | HAYD 2.5; a08 2.75 |
| 20 | Minaret band, gallery, cap, top | 17.0–18.35, 19.75–22.85, 26–28, 29.7 | B / C | p01, b10 (long lens), IMAMALI 29 |
| 21 | Outer dome across | 16.6 | A | ALMERJA-D, IMAMALI |
| 22 | Band's foot to the finial's top | 18.15 | A | IMAMALI (digits corrected) |
| 23 | Blue band | 1.46 high | B | IMAMALI; b10 1.5 |
| 24 | Bulb profile | 25 points | C | traced from b10 at 26.9 px/m |
| 25 | Drum windows | 12, 2.1 wide | A | p02, HAYD |
| 26 | Inner dome: drum from, windows to, top | 11.61, 15.1, 23.5 | A | p02; TM 23.5 |
| 27 | Zarih | 6.35 (E–W) × 5.10 × 4.0 | A; the direction B | TM p.95; p01 |
| 28 | Zarih windows | 17 and a door, 5 + 4 + 5 + 4 bays | A | TM p.95; d09, d11 |
| 29 | Platform | to x 30.5, 1.0 high, 30.4 between the halls | B | p01; HAYD 33 long, "20 wide" not found on p01 |
| 30 | Side halls | 12.7 × 5.5, 4.6 high | B | p01 |
| 31 | Umbrellas | 4 + 4 at 18 spacing, z ±31, 18.6 high | C | b07, a08, satellite |
| 32 | Clock tower | 4.1 square, dome's top 26.2, finial's tip 28.5 | B / C | ALMERJA-C (14 above the 2nd storey); b10 |
| 33 | Doors | Qibla 3.48 × 4.30, Faraj 3.20 × 4.30, Muslim 3.30 × 4.00 | B | IMAMALI |

## The courtyard
Marble in 7.2 m squares parted by dark strips (D: the module), under carpets (a02, a07, a08). The marble walk along
the arcades is 4.2 m (C). The street outside is 0.6 m higher (B, TM p.87).
## The arcades
`arcade.js` is one bay; `arcades.js` lays them out; the four corners are closed blocks (rooms on p01).
## Gates
On p01 the great iwans in the middle of the north and south sides stand on the tomb chamber's axis (x ≈ 0.2). Bab
al-Qibla is the southern one. Bab al-Tusi opens 12 m east of the northern one, on the axis of the street; the northern
iwan leads to a domed hall (closed here). Bab al-Sa'a is at z −0.3, Bab Muslim one bay north of it, Bab al-Faraj at
z 33.3 on the west side. A side gate stands on the axis of the arcade bay it runs through: Bab Muslim at z −6.7, Bab al-Faraj at 33.6.
## The clock tower
Over Bab al-Sa'a: tiled shaft (its arches 1 m apart, its line of writing just under the gallery: e05), gallery at 17.6, faces 17.8–20.7, cornice at 21.7, eight columns, dome to 26.2, finial to 28.5 (b10, scaled by the tower's own
width seen cornerwise, 5.8 m: at least 5 m of shaft between the arcade's roof and the gallery; until pass 4 the gallery stood at 15.4).
## The shrine block
North and south faces: a great iwan 6.6 m wide on the axis, two bays to its east and four to its west (to the
west arcade), the bay on each side of it a doorway (p01: passages at x −6.5 and 6.5), and at the corner a wide niche 3.8 m across at x 12.8 on p01, which a11 shows as the large striped doorway: built as a bay 8.85 m wide with a doorway into the riwaq (settled in pass 5).
Both east corners are cut off at 45°, about 1.2 m wide (a07, a11, n13; width C). East wings: narrow, wide, narrow.
## The platform
The low wall and silver railing on the east edge (B, IMAMALI: 0.90 and 0.75 m; the wall
is drawn 0.55 m over the platform from a08).
## The side halls
One goes up to the platform through them: five steps of 0.2 m, treads 0.45 m (D: their inside is not on any photo we have).
## The gold iwan
Which front is the real one: in a07, a08 and n13 (October 2023) a flat gold block 13.2 m wide with an arch 0.39 of the
minaret spacing hangs 2 m before the minarets. It is a printed cover on a scaffold, put up for the re-gilding: a07 shows
its edge, the scaffold behind it and the ropes, a08 its legs. The section p01 (one plane, middle 13.6 m, arch 8.2 m of
23.7 m = 0.35) and a13 (November 2026, cover gone) agree with each other and with the shrine's figure, and are followed.
Face, band at 6.4–7.35 m, hood from 7.5 m (corners) to the arch (p01, a13). `hood.js` makes the hood: nine tiers of
hanging cups about 0.68 m wide that swell toward the court (C: a13).
## Minarets
See rows 18–20. Foot: an eight-sided marble drum to 2.4 m (a08).
## The dome
See rows 21–25.
## Al-Ra's mosque
x −44.2..−16.7, z ±20, 24 columns in 6 rows of 4 (B, p01): x −40.6, −33.7, −26.8, −20.0; z −17.0, −10.3, −3.1, 3.9,
10.6, 17.6. Inside height 7.2 m, finish and the doorway from the western riwaq (2.5 m, on the axis): D.
## The northern halls
Read off p01 at 11.1 px a metre (B, about ±0.3 m), listed in `plan.js` (`HALLS`): the domed hall x −9.4..9.1, z −62..−44.6 on
four piers; halls of columns x −42.7..−25.6 and 30.7..54; a plain hall between; the passage of Bab al-Tusi x 10.3..14.1 to
the outer wall at z −68.6. Heights, doorways between them and finish: D.
## The roofs
Two ducts at z ±6.2 west of the dome with branches (C, b07); units and skylights placed by eye (D).
## Sahn Fatimah
Read off the aerial b07 at 0.546 m a pixel (C): 142 m wide, front at x −97, terrace court 82 m, sunken court 34 m wide.
Levels from c02, c03 (D); the sunken court's paving stands a hand over the street plane, not below it (D). `plan.js` `SF`. Outside only; west of x −285 not built.
## The riwaqs
Floor at the courtyard's level (D: five steps down from the iwan); marble to 2.2 m (B) with cartouches let into it (e08), vaults from 7.35 m (D).
## The tomb chamber
A square with a recess 5.0 m wide on each side, its arch four-centred, springing 5.5, apex 7.75 (D: d08, d11), squinches from 5.5 m, the ring at 10.9–11.7 m, drum, dome.
## The zarih
See rows 27–28; crown courses proportioned from d13, e23 (C).
## Umbrellas
See row 31.
## Night
Warm floodlight on the gold, white light strips round the arches, lamps along the copings with a green one here and
there, green galleries and clock faces (a08, n01, n03, n13). The red lighting of mourning days is not shown.
## Surroundings
Tents over the streets north and north-east, long metal roofs south and east (b08): outlines C (b07), height 11-14 m D (b10). Behind them a backdrop of generic
old-town blocks with concrete and brick hotels of 8 to 12 storeys, tanks, masts and a crane (a08, b10).

## Areas (for the map)
`sitemap.js` holds every area as a polygon in this frame with its floor and `built` flag: 175 areas, 171 built. Not built:
the north-western offices, the north-eastern yards, the north-western halls and the western part of Sahn Fatimah.

## The viewpoint
The classic raised view, dead on the axis from the clock tower's side: a08's own standpoint and height, (50.8, 23, 0), with a
narrower lens (66°) than the photo's 80°. At 19 m, as in stage 1, the iwan's block hid the drum. On a phone: from the
north-east corner of the roofs, as in a07 and n13.

## Where visitors walk
All three courts, the platform by either side hall, the gold iwan, all four riwaqs, the tomb chamber round the zarih,
the ground-floor rooms, al-Ra's mosque, the northern halls, the passages of the gates and a strip of street 9 m wide outside. Flying up to 60 m over the same bounds.

## Parts
`parts.js` lists them in order. Materials: `context.js`, `arcade-sheet.js`, `interior-sheet.js`; shared: `src/lib/shrine/`.

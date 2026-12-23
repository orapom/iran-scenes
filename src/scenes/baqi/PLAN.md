# Al-Baqi: the measured plan (step 1, 22 Dec 2026)

Grades: **A** published measure or statement; **B** scaled plan or satellite; **C** measured from a photo; **D** estimate.
Status in the old state: **doc** (a photo or text shows it), **inf** (inferred from evidence), **guess**.
Image names are files in `places/baqi/refs/` (rows in `places/baqi/SOURCES.md`). No published measured plan of the old
buildings was found: every old dimension below is ours, C or D.

## 1. Frame
- Metres. +x true east, +y up, -z true north (so z grows to the south).
- **Origin and axes are the same as `src/scenes/prophets-mosque/plan.js`**: 24.4672 N, 39.6111 E. **Offset (0, 0, 0)**:
  its coordinates can be used unchanged. x = (lon - 39.6111) x 101 330; z = -(lat - 24.4672) x 110 770.
- The cemetery outline spans x 242..817, z -154..271; the pin in `src/places.js` (24.467, 39.6142) is x 314, z 22.
- Datum: y 0 = the mosque's courtyard paving. The step from there to the cemetery's west gate is not measured (D: +1 m).
- Satellite positions are read by eye on a 10 m grid: about +/-1 m in the tile, plus an unknown shift of the imagery
  against OSM (they agree to about 1-2 m along the wall).

## 2. today
### 2.1 Outline, wall, gates
OSM way 65541621 (B), clockwise from the south-west notch, [x, z]:

    [349.5,167] [349.3,139.2] [330.6,139.5] [309.2,95.4] [303.4,89] [298.2,80] [268.8,73.5] [257.2,70.5] [241.6,67.1]
    [241.7,3.8] [241.8,-70.6] [326.7,-97.2] [388.8,-117.8] [431,-129.3] [575.9,-139.5] [761.1,-152.7] [794.2,-153.9]
    [800.8,-151.9] [805.6,-149.3] [810.9,-146.1] [813.7,-140] [817.2,-133.6] [816.6,-129.9] [816.7,-100.6]
    [815.6,-79.2] [813.3,-56.2] [809.5,-32.1] [802.3,0.1] [792.9,32.8] [775.7,76.9] [756,115.9] [730.3,153.3]
    [697.6,196.7] [681,215.4] [649.1,248.3] [625.2,270.9] [615.6,264.7] [551.6,212.2] [525.3,191.6] [523.6,190.5]
    [501.2,176.5] [481.7,172] [454.4,168.3]

Perimeter 1677 m, area 166 100 m2 (computed from the way; Arabic Wikipedia gives 180 000 m2, A: the difference is not
explained). The notch at the south-west (x 242..350, z 67..167) holds a separate building and car park.
- Wall: an arcade of pale pinkish stone on a plain plinth. Repeating bays: groups of three rectangular openings with
  dark lattice grilles, then one bay with a pointed arch (`today-commons-2019`, C). Bay 4.3 m (B, autocorrelation along
  the north wall, x 576..761). At 4.3 m the perimeter would hold about 390 bays (computed, not counted). Height about 5 m
  (C, one photo). The wall stands on the slope side as a retaining wall in places.
- Gate: main visitors' gate in the west wall near (242, 4) (OSM entrance node at 241.7, 3.8; B). Service gates near
  (350, 160) and at the north wall near (400, -115): seen as gaps and buildings on the satellite only (inf).

### 2.2 Paths (centre lines, B; about 3.5-5 m wide, grey block paving, pale stone kerb about 0.3 m high, C)
- West forecourt: gate (245, 2) to (268, -3), (280, -12), (281, -23), (292, -25).
- To the Imams' enclosure: (272, 3) to (285, 25) to (290, 37), 8-10 m wide; on to (313, 48), (321, 55), (328, 70),
  (344, 108), (404, 109), (446, 132), (530, 126).
- Main way east: (292, -25) (320, -19) (343, -19) (372, -26) (404, -30) (445, -40) (505, -78) (527, -84) (580, -90).
- Diagonal: (297, -20) (320, 2) (345, 16) (411, 59) (478, 35) (545, -35).
- East part: a grid of straight paths, main verticals near x 580, 640, 715 and 750, cross paths near z -112, -43, 25, 97.
- North: (241, -25) along the wall; (350, -93) (402, -66) (443, -66) (505, -92); link (360, -85) to (372, -27).

> **Corrected on 23 Dec 2026:** paths near the gate, levels, terrace, forecourt and walls are now in `plan.js` (LV, BANKS, RETAIN, PADS) with their evidence in `places/baqi/NOTES.md`, The entrance.

### 2.3 The Imams' enclosure
- Ground trace: a polygonal kerb and rubble-stone wall that still follows an **octagon**. Centre **(290, 27)**, about
  **13.7 m** across the flats (z 20.2..33.8, B). The west side is open to the path. That this is the footprint of the
  old tomb is **inferred**: position, eight-sided shape and size agree with section 3; no source states it.
- Wall: dark basalt rubble in pale mortar, about 1.5-2 m high on the east and south-east, falling to a low kerb
  (`today-wikishia-imams`, `today-commons-ahlulbayt`, C).
- Graves: one shared low bed, edged with rough slabs, with four upright stones in a row at one end; a separate smaller
  bed with one rounded stone (al-Abbas); and one more low grave to the side. The Persian Wikipedia caption of
  `today-commons-imams` (crop) gives, right to left: al-Hasan, Ali ibn al-Husayn, Muhammad al-Baqir, Ja'far al-Sadiq;
  al-Abbas alone to the right; Fatima bint Asad in front. Shared bed about 4 x 3 m (D).
- **Disagreement**: the front grave is called Fatima bint Asad (Persian Wikipedia caption), Fatima al-Zahra (a Commons
  title), and in 1885 the pilgrim Farahani took the grave with a grille in the tomb for Fatima daughter of al-Hasan.
  The scene does not name it beyond "attributed".

### 2.4 Other graves with their own enclosure
| Grave (attribution) | Position (x, z) | Size today | Grade | Basis |
|---|---|---|---|---|
| Daughters of the Prophet | (274, -1) | about 5 x 4 | B, inf | south-west of the wives, north of the Imams (Persian article); fits the old panorama within 4 px |
| Wives of the Prophet | (284, -13) | 5 x 6 | B, inf | 5 m south of Aqil, north of the Imams (Persian article) |
| Aqil and Abdullah ibn Ja'far | (285, -19) | 7 x 5 | B, inf | same; two beds in `duas-jaffar_abdullah` |
| Malik and Nafi | about (300, -34) | unclear | B/C, inf | line of sight of dome 6 in the old panorama |
| Ibrahim | (322, -34) | 3 x 3 | B/C, inf | small enclosure on the satellite; dome 7 within 9 px |
| Martyrs of al-Harra | (402, -42) | 10 x 4 | B, inf | dug-out enclosure; Burton names a "low enclosure" on the way back from the east |
| Halimah | (539, -91) | 5.5 x 5.5 | B, inf | north-east part (Persian article); `today-commons-halimah` |
| Uthman | (546, -39) | 5 x 5, on a paved court | B | matches `today-commons-othman` (paving all round) |
| unnamed enclosure | (617, -127) | 9 x 5 | B | not identified: leave unnamed |
| The Prophet's aunts, Umm al-Banin | north-west corner? | - | none | **gap**: not found on the satellite; photo `duas-safiya` only |

### 2.5 Ground and grave fields
- Soil: pale tan to reddish brown; each grave a low conical earth mound with one or two dark basalt stones 0.2-0.5 m
  high, no text (`today-commons-2019`, `today-commons-2021`, C). Older western part: scattered stones, flatter mounds;
  eastern part: regular rows about 2.5-3 m apart, running nearly east-west (B, satellite; D for the spacing).
- Heights: SRTM-derived samples every 100 x 50 m are 597-606 m inside the west half and up to 617-620 m at single cells
  in the east, and include buildings and noise. **Not usable raw.** What photos show: the western graves stand on ground
  1-2 m above the paths, with steps near the gate and rubble retaining walls (`duas-baqee3`), and the ground rises gently
  east. Use 0 at the gate, +2 m at x 290..330, +4 m at x 550, +5 m at x 750 (all D).
- Surroundings: umbrellas and marble courts of the mosque to the west and north-west; hotels of 10-14 floors south
  (x 300..560, z 205..330); road and cutting north; open cleared land east.

## 3. complete: about 1910 (1907-1916)
> **Corrected on 22 Dec 2026 by `src/scenes/medina/PLAN-1910.md`, section 3:** the Imams' tomb was about 20 m across, not 15.5; multiply the heights of 3.3 by 1.29 (crown 20.0,
> wall 9.8, finial 22.4). The panorama's camera, the extent, the neighbours and the views are treated there too.

**Why this date.** The clearest general view, with every dome in it (`old-commons-before`, 1280 px, ten numbered
buildings), is dated 1910s on Commons. The British Library's album view of the cemetery (about 1907) and the Library of
Congress view (1916) are of the same buildings by their catalogue text; **we saw only search summaries of those two
records, not the pictures** (both sites refuse automated reading). The close view of the Imams' tomb (`old-commons-khalili`)
is "early 20th century, before 1925" in its collection, while a Persian site files the same print under 1308 AH (1890-91):
the dates disagree, the building is the same. The current state of the evidence allows 1907-1916, not one year.

### 3.1 The camera of the old panorama
Free solution from the Imams' tomb, Uthman, Halimah and the tomb's width: camera (247, 22), looking 14 deg north of east,
focal 889 px of 1280 (71.5 deg wide). Four unknowns and four conditions, so it proves nothing by itself. Adding the three
small enclosures: (240, 17), focal 807 px, errors 1-24 px (Imams 24, Aqil 21, Halimah 17, wives 13, daughters 4,
Uthman 1). So the attributions of 2.4 hold together to about 1-2 m near the camera; the viewpoint was a roof or tower on
the west edge, 45-50 m from the Imams' tomb.

### 3.2 The buildings
| # in panorama | Building | Position | Plan and size | Form | Status |
|---|---|---|---|---|---|
| 2 | Tomb of the Imams and al-Abbas | (290, 27) | octagon 13.7 across flats, side 5.7; round turret at each corner (about 1.2 m thick) | see 3.3 | shape doc, size inf (B/C) |
| 3 | Daughters | (274, -1) | square, 5.1 (C) | plain cube, stepped shoulders, pointed dome, small arched window each side, low door | doc; size inf |
| 4 | Wives | (284, -13) | about 7 x 7 (D) | block with one dome, arched windows, buttress arches at the corners | doc; size guess |
| 5 | Aqil | (285, -19) | about 7 x 6 (D) | joined to 4 in one white mass | doc; size guess |
| 6 | Malik and Nafi | about (300, -34) | about 5 (D) | small dome | doc; place inf |
| 7 | Ibrahim | (322, -34) | about 6 (D) | cube, drum with windows, dome | doc; place inf |
| 8 | Halimah | (539, -91) | about 5 (D) | small cube and dome | doc; size guess |
| 9 | Fatima bint Asad (traditional place) | on a line just north of 8, beyond the wall | about 5 (D) | small cube and dome | doc; distance **unknown** |
| 10 | Uthman | (546, -39) | **11 to 18**: 11 from its door taken as 2.1 m, 16-18 from the panorama; use 13 | square block, round corner turrets with small domes, tall arched porch over a low door, pointed merlons, two tiers of windows, dome with finial | shape doc if the caption is right; size open |
| 1 | House of Sorrow (Bayt al-Ahzan) | south of 2 by about 20-30 m, near (310, 48) (D) | about 6 (D) | low cube, drum with windows, dome | doc; place guess |
| - | Aunts of the Prophet | outside the north-west wall, by the road (Burton) | about 5 | one dome | text and `old-commons-wives` foreground (inf) |
| - | Isma'il | west of the Imams' tomb, about 15 m (A, text) | unknown | dome | position doc, form guess |

`old-madain-uthman` is captioned Uthman on one site only. It is not the Imams' tomb (round-capped turrets, pointed
merlons, other porch), and palms close behind fit the east end. Second source still needed.

### 3.3 The Imams' tomb, outside (from `old-commons-khalili`, C)
Camera solved from the octagon's own corners taking 13.7 m across flats: distance 42 m, focal about 1446 px of 1280.
Heights scale with the footprint, so an error there moves them all.
- Wall top (openwork parapet of cut-out crosses and lobes) 7.6 m; the turret shaft tops 10.2 m; turret cones 11.5 m.
- Drum: set back, two storeys of small arched windows in pairs, top at 10.0 m; flying quarter-arches from drum to turrets.
- Dome: slightly pointed, plain white, 8.9 m wide, crown 15.5 m, bulbed metal finial with crescent to 17.4 m.
- One square turret-room rises behind the left side (inf: stair or later addition).
- Main door on a west or north-west face (Farahani: qibla-side mihrab inside; exact face inf): recess with a dark carved
  canopy, round arch, a patterned tympanum, striped (dark and light) voussoirs, door 2.6 m high. A second door, arched and
  plain, on the next face but one (panorama). Medieval writers also give two doors, one kept shut.
- Colour: limewash over rubble, stained grey, warm where thin. Base slightly battered.
- Cross-check: dome width / building width is 0.60 in the panorama and 0.59 here; total height / width 1.12 and 1.05.

### 3.4 Its inside
Documented in text: whitewashed walls and dome (Farahani, 1885); a mihrab (1880); a large box of fine wood holding two
smaller wooden boxes, one for the four Imams, one for al-Abbas; less than half a zar' between box and grille (1875);
the mass of tombs in the middle with only a narrow way round (Burton, 1853); green cloths; a tomb against the south wall
behind a metal grille under an embroidered cover; two chandeliers, candlesticks, mats (1885).
Documented by photo: the steel grille made in Isfahan (`old-commons-zarih`, 1880s): three panels, the middle one a double
door, lattice of round bosses, a cresting of leaf shapes, about 4.4 m wide and 2.6 m high beside the seated and standing men
(C). An Iranian request to install a grille is dated 1902 (17 Jumada I 1320); whether this is that grille is inf.
**Guess**: the vault's inside form, positions of lamps, floor level, window glass. No interior photograph was found.

### 3.5 Wall, gate, ground, town
- Wall: 3 zar' high (Farahani, 1885, A), about **3.1 m** at 1.04 m a zar', stone and lime, **four gates**. Plastered pale
  top, some gaps. Line: only the north side is seen (`old-wikishia-before1`): from the north-west corner past Malik
  and Ibrahim to beyond Halimah, with a lane outside (`old-madain-345` and `today-wikishia-shelters`
  show this place **mirrored**: do not measure left and right from them); the east end closes by Uthman's dome (a white wall on either side of
  it). Old extent therefore about x 250..555 (inf); the south line is unknown (guess: z 60..70).
- Main gate: "a mere doorway in the wall" (Burton), the Imams' tomb on the right hand as one enters: so in the west wall,
  north of z 20; near (250, 0) (inf).
- Ground: dark, stony, uneven, crowded in the west with upright white stones, small arched head-stones, wooden lattice
  cages and sheds over graves (`today-wikishia-shelters` is an old photo in spite of its file name), rougher and emptier east. A
  trodden path runs west to east to Uthman (Burton).
- Beyond: palm gardens north, east and south; low hills on the horizon; the town wall and houses west.

### 3.6 Inscriptions
Farahani copied a text from the embroidered cover (sultan Ahmad son of Muhammad ..., year 1131). It is known here only
through a modern article quoting him: **plain band** until checked in his book. Everything else: **plain band**.

## 4. Measured items, camera, light
| # | Item | Value | Grade |
|---|---|---|---|
| 1 | Perimeter | 1677 m | B |
| 2 | Area | 166 100 m2 | B |
| 3 | Greatest length, west-east | 575 m | B |
| 4 | Greatest depth, north-south | 425 m | B |
| 5 | Arcade bay | 4.3 m | B |
| 6 | Bays in a group | 3 grilles + 1 arch | C |
| 7 | Arcade height | 5 m | C |
| 8 | Path width | 3.5-5 m | B |
| 9 | Kerb height | 0.3 m | C |
| 10 | Octagon across flats | 13.7 m | B |
| 11 | Octagon side | 5.7 m | B (computed) |
| 12 | Imams' tomb wall height | 7.6 m | C |
| 13 | Turret cone tip | 11.5 m | C |
| 14 | Drum top | 10.0 m | C |
| 15 | Dome width | 8.9 m | C |
| 16 | Dome crown | 15.5 m | C |
| 17 | Finial tip | 17.4 m | C |
| 18 | Main door height | 2.6 m | C |
| 19 | Daughters' tomb width | 5.1 m | C |
| 20 | Old wall height | 3.1 m (3 zar') | A |
| 21 | Old gates | 4 | A |
| 22 | Uthman to Imams, centres | 264 m | B |
| 23 | Wives to Aqil | 6 m on the satellite; 5 m in text | B / A |
| 24 | Uthman's tomb width | 11-18 m, open | C |
| 25 | Grave stones | 0.2-0.5 m | C |

**Today's photo solved.** `today-wikishia-cemetery` (1045 x 784): camera (590, -41), looking 7.5 deg north of west, 50.4 deg
wide, by Uthman's grave. Five known points of the mosque's plan (Green Dome and four minarets) fall within 4 px; the
northern minarets, not used in the fit, are 13-16 px off. It ties the two scenes' frames together. From there the old
tombs would be 300 m away and tiny, so it is **not** the opening view.

**Opening camera, both eras** (chosen, not yet tested against a render): on the diagonal path, **pos (346, ground + 1.6, 19)**, looking
**heading 283 deg, pitch +12 deg (so the 104 m minaret's tip just fits), about 62 deg wide** on a 16:10 screen (vertical fov about 41). From it:

| Seen | Heading | Half-width | Top above horizon | Era |
|---|---|---|---|---|
| Imams' tomb | 262 | 7.5 | 13.8 | complete (today: the low enclosure) |
| Main minaret / Green Dome | 278 / 281 | 0.4 / 1.3 | 9.8 / 5.8 | both |
| Daughters | 285.5 | 2 | 4 | complete |
| South-east minaret (104 m) | 305 | 1 | 29.8 | today |
| Wives, Aqil | 297, 301.5 | 3 | 4.4 | complete |

Nothing hides the Green Dome in either era on the plan (town houses of about 1910 may). Malik and Ibrahim (319, 336) are outside
the frame. On a phone the widened view narrows sideways: the tomb and the south-east minaret may not both fit; check.
**Sun**: in frame only in the late afternoon: heading 282-288 at 36-18 deg height in June; at the equinox 261-266 at
18-9 deg, behind the Imams' dome; in December it is left of the frame. Day look: June, about 18 deg above the horizon,
heading 288. The view is against the light, so the tombs' east faces are in soft shade: the summer evening is the best case.
**Moon**: use the same place in the sky (a waxing moon following the sun), with the engine's easing.
**Night**: today, floodlit minarets, lamps along the arcade, dark grave fields (`night-commons-2007`, the only night
photo); complete, moonlight and a few oil lamps at doors (guess, no source).

## 5. Parts, in build order
| File in `src/scenes/baqi/` | What | Tris | Era |
|---|---|---|---|
| `plan.js` | all coordinates above | 0.2k | both |
| `terrain.js` | ground, levels, retaining edges | 40k | both |
| `soil.js` | soil and gravel material | - | both |
| `imams-tomb.js`, `imams-tomb-porch.js` | octagon, turrets, drum, dome; carved porch | 60k + 25k | complete |
| `imams-tomb-inside.js`, `zarih.js` | room, boxes, mihrab, lamps, mats; steel grille | 40k + 50k | complete |
| `imams-enclosure.js` | rubble wall, kerb, beds, stones | 30k | today |
| `tomb-daughters.js`, `tomb-wives-aqil.js` | small tombs, inside and out | 12k + 25k | complete |
| `tomb-malik.js`, `tomb-ibrahim.js`, `house-of-sorrow.js` | small tombs | 10k each | complete |
| `tomb-uthman.js` | second largest tomb | 45k | complete |
| `tomb-halimah.js`, `tomb-fatima-bint-asad.js`, `tomb-aunts.js`, `tomb-ismail.js` | small tombs | 8k each | complete |
| `enclosures.js` | the kerbed graves of 2.4 | 25k | today |
| `graves-today.js` | mounds and stones, instanced, 3 levels | 120k drawn | today |
| `graves-old.js`, `grave-cages.js` | head-stones, lattice cages, sheds, instanced | 90k drawn | complete |
| `wall-today.js`, `gate-today.js` | arcade bay, instanced; gate | 100k drawn + 15k | today |
| `wall-old.js`, `gate-old.js` | rubble wall, doorway | 15k + 5k | complete |
| `paths.js`, `path-old.js` | paving and kerbs; trodden way | 25k + 1k | today / complete |
| `palms.js` | gardens beyond the wall, instanced | 60k drawn | complete |
| `../medina/city-plan.js`, `court-plan.js`, `hotels.js`, `ridge.js` | hotels, umbrellas and the court west, hills: shared with the mosque | 40k | today |
| `town-old.js` | town wall and houses, x 60..240 | 30k | complete |
| `../medina/mosque.js` | the whole mosque, its far parts light or left out | 420k drawn | today |
| `mosque-old.js` | Ottoman mosque only: Green Dome, its minarets, low roofs | 30k | complete |
| `life.js`, `sitemap.js` | far figures and pigeons from the shared libraries; site map | - | both |

**Background needed.** today: the whole mosque silhouette from the east (x 200) and its 10 minarets, the arcade, the hotels
south-west within the frame. complete: only the Ottoman mosque, the town wall and a row of houses; the 104 m and 70 m minarets,
the enlargement and the hotels must all be off. The old mosque's northern half (z -73..-190) and its northern minarets are
not in the mosque scene's plan: they need their own evidence.

## 6. Weakest points, to settle first
1. No published plan or dimension of any old tomb; the Imams' tomb's size rests on the octagon trace being its footprint.
2. Uthman's tomb: 11 to 18 m wide, and one caption only for its close photo.
3. The House of Sorrow, Fatima bint Asad, Isma'il and the aunts have no measured position; the old south wall is a guess.
4. Ground heights: elevation data is too noisy here; levels are estimates from photos.
5. The opening camera is calculated, not tested, and looks into the evening light; no photo from that spot was found.

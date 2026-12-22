# Plan of the whole place (22 Dec 2026, first version)
Frame: metres; origin midway between the domes, 32.616755 N, 44.034499 E; +x true east, **−z true north** (so z = −north).
1° lat = 110,897.7 m, 1° lon = 93,855.2 m. Both shrines are turned about 12.3–12.7° clockwise from north.
SAT = read by eye on the 20 m grid crops `tiles/grid-husayn.png`, `tiles/grid-abbas.png` (zoom 18, 28 Sep 2024), about ±1.5 m. All grade B.
OSM is the base. `plan-check.png` (OSM over the mosaic, opened) shows it fits by eye: both outer outlines, the plaza, canopies, roof domes,
Camp and building sites lie on their images. Only the Husayn dome and minaret feet read 4–6 m further south on SAT than on OSM: explained mostly by lean, see
NOTES.md "The Husayn dome's 4–6 m offset". The Husayn outline read off the grid below differs a few metres from OSM's; prefer OSM's vertices.

| Thing | x | z | Source |
|---|---|---|---|
| Husayn dome | −183.2 (SAT −183) | 44.4 (SAT 48) | OSM; seen width on SAT 13 m, OSM's 17.6 m is too wide |
| Husayn minarets W / E | −199.8 / −175.4 (SAT −202.7 / −177.9) | 60.4 / 66.0 (SAT 66 / 71.8) | OSM; feet on SAT; 25–26 m apart |
| Husayn outer outline | −256 to −100.5 | −28 to about 140 | SAT; 155.5 × 168 m, rounded corners |
| Husayn Qibla gate forecourt (sunken-looking recess) | −203 | 128 | SAT; depth unknown |
| Abbas dome | 183.1 (SAT 183.8) | −44.3 (SAT −43) | OSM; seen width 16 m |
| Abbas minarets W / E | 165.2 / 186.4 | −21.4 / −17.4 | SAT, feet; 21.6 m apart |
| Abbas outer outline | 106.3 to 243.9 | −109.5 to 49.8 | SAT; box 137.6 × 159 m; vertices in plan-osm.json, way 1386064528 |
| Abbas blue corner domes NW, NE, SW, SE | 154.8, 213.9, 138.6, 198.0 | −79, −65, −4.7, 8.2 | SAT; about 12 m across; a rectangle of 61 × 76 m, turned 12.3° |
| Abbas small tan domes | – | – | SAT; 14: 4 north, 5 west, 5 east, about 12 m apart, 6 m across |
| Abbas Qibla gate forecourt | 160 | 45 | SAT |
| Abbas round roof caps, perhaps over gates | 193.6; 125.4 | −95; −53 | SAT; gates not confirmed, but OSM draws boxes there: see the table below |

Husayn gates (OSM centres, x, z): Qibla −196.0, 108.1 · Raja −150.4, 120.2 · Qadi al-Hajat −127.6, 84.0 · Shuhada −121.1, 56.0 · Karama −116.3, 13.6 ·
Salam −170.3, −11.8 · Sidra −200.9, −19.5 · Sultaniya −227.5, 6.7 · Ras al-Sharif −233.4, 36.8 · Zaynabiyya −242.7, 69.6.
Plaza outline, x,z every few vertices (OSM way 1386102821): 136,−109; 119,−104; 107,−82; 79,−46; 65,−34; −36,−17; −93,−6; −110,−2; −105,8; −100,28;
−103,51; −111,85; −117,107; −103,100; −83,90; −19,77; 82,59; 123,52; 146,38; 123,28; 108,8; 106,−13; 112,−33; 119,−64; 124,−97; 136,−109.
Blocks: `plan-osm.json` holds every OSM way in this frame (143 buildings, 524 streets; its second number is NORTH, so z = −it). Old-town buildings are
mostly missing in OSM; the streets bound the blocks, which are not traced as polygons yet.
Check drawing: `plan-check.png` (OSM over the mosaic); opened, fits as said above.

## OSM buildings and parts in the Abbas shrine, 8–60 m (box east × north; grade B, height tags D)
| Way | Name | x, z | Size m | Height |
|---|---|---|---|---|
| 1063142120 | – | 183.1, -44.3 | 18 × 18 | 30 |
| 1386064530 | أروقة مطهرة | 157.1, -80.1 | 11 × 11 | 4 |
| 1386064531 | أروقة مطهرة | 215.9, -67.5 | 10 × 10 | 4 |
| 1386064532 | أروقة مطهرة | 200.6, 5.5 | 10 × 10 | 4 |
| 1386064546 | – | 158.1, -41.8 | 17 × 44 | 2 |
| 1386064547 | – | 176.1, -14.1 | 15 × 19 | 2 |
| 1386064548 | – | 173.9, -5.2 | 9 × 17 | 2 |
| 1386064549 | – | 162.0, -8.1 | 15 × 20 | 2 |
| 1386064550 | – | 186.0, -3.1 | 15 × 20 | 2 |
| 1386064551 | – | 204.3, -31.9 | 15 × 41 | 2 |
| 1386064553 | – | 187.7, -67.0 | 31 × 14 | 2 |
| 1386064555 | Imam Hassan's Gate | 118.9, -3.9 | 28 × 18 | 12 |
| 1386064556 | Gate of the Master of the Age | 129.1, -54.4 | 29 × 19 | 12 |
| 1386064562 | Imam Muhammad al-Jawad Gate | 193.4, -91.9 | 21 × 26 | 12 |
| 1386064563 | Imam Ali al-Hadi Gate | 224.1, -85.2 | 12 × 24 | 12 |
| 1386064564 | Prince's Gate | 227.5, -32.8 | 25 × 23 | 12 |
| 1386064565 | Qibla Gate | 168.8, 21.9 | 20 × 28 | 12 |
| 1386064571 | باب الإمام الحسين | 123.0, -25.6 | 28 × 15 | 12 |
| 1386609971 | Imam Musa al-Kadhim Gate | 136.9, -90.0 | 28 × 22 | 12 |
| 1386609973 | أروقة مطهرة | 140.4, -6.5 | 10 × 10 | 4 |

## Heights to use (above the paving, metres; how: NOTES.md, "Check on ground photos")
| Thing | Height | Grade |
|---|---|---|
| Husayn minarets, bulb top / finial | 30 / 32 (± 2) | C, photo and satellite agree |
| Husayn dome apex | 23–25 (± 3) | B |
| Abbas minarets, bulb top / finial | 35 / 37 (± 3) | C, two photos and satellite |
| Abbas dome apex | 28 (± 2) | C, photo and satellite |
| Shrine roofs / plaza canopies | 10–11.5 / 5.6 (± 1.5 / 1) | B |

Domes against the shrine outlines: Husayn x −182, z 48; Abbas x 182, z −41 (± 2 m); use these, not OSM's.
Plaza rows and canopies: NOTES.md. Blocks: `blocks-osm.json` (today), `blocks-1997.json` (with alleys).


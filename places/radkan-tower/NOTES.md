# Notes: measured facts and proportions

Grades: A published measurement or almanac, B read from a published plan/section or satellite view, C from photos, D estimate.
The code's numbers are in `src/scenes/radkan-tower/frame.js`.

## Which tower
Mil-e Radkan **East** (Chenaran, Razavi Khorasan). Not Radkan **West** (Kordkuy, Golestan, 11th century). Some travel sites
mix the two: photo `a02` (a band of tulip-shaped niches over two rows of Kufic and Pahlavi) is the western tower, and `o13`
(a tower before high rock) is probably another tower too. Neither may be used.

## Size
Published sizes contradict each other: 22 m high, 20 m outer and 14 m inner diameter (archaeological gazetteer); 25 m
(the 2025 paper, Persian encyclopaedia); 35 m, 20 m, 14 m (encyclopaedias); "ninety feet" (a traveller, 1934).

| Fact | Value | Grade, source |
|---|---|---|
| Diameter | about 12.8 m | B: width of the tower's shadow on the satellite view (292 px of 0.0439 m) |
| Same, by a person | 12 to 13.3 m | C: photo `c04`, two people at the door (88 px = 1.7 m), corrected for the 6 m they stand nearer |
| So | the 20 m / 14 m diameters are **wrong by about half**; with 20 m the doors would be 2.3 m wide and 3.2 m high | B/C |
| Total height | 25.0 m (fit: 25.4 ± 0.7) | C: fit of five photos, below; the 2025 paper's 25 m agrees; rules out 35 |
| Plinth | twelve sides, 2.45 m high, 12.3 m across the flats | A (12 sides), C: the fit. The published "3 m" does not fit any photo beside the width |
| Half-columns | 36, 10 degrees each, from 2.45 to about 11.4 m | A (36), C: the fit |
| Eave | 13.1 m up; cone about 11.9 m high | C: the fit |
| Chamber | eight sides, 8.2 m across | A (eight), B: ratio 0.65 of the outer width on the published plan and section |
| Wall | about 2.2 m at the doors | B |
| Doors | two, opposite, 1.3 m wide and 2.0 m high | C: height to width 1.5 to 1.54, width 0.38 to 0.40 of a plinth face (`c26`, `c47`); height beside people in `c04` |
| Double shell | an inner dome, now lost but for its foot; the cone stands alone above | A: gazetteer, Archnet; photos `c24`, `c49` |

## Proportions: fitted on five photographs (22 Dec 2026)
Camera (distance, eye, tilt, roll, focal length) and tower were solved together from the outlines in `c04`, `c12`, `c26`, `c47` and `c48`, with
the half-columns' crowns held at 12.1 m across. Sideways every point then agrees within 0.5 % of the picture's height; upright, apex, eave, arches and plinth within 0.8 %, the plinth's far corners
within 2 %.

| Item | Fit | In the scene |
|---|---|---|
| Plinth across the flats / height | 12.24 / 2.38 m | 12.3 / 2.45 |
| Tips of the small arches | 11.37 m | 11.34 |
| Eave: radius / height | 6.14 / 13.09 m | 6.14 / 13.1 |
| Apex | 25.4 ± 0.7 m | 25.0 |
| Upper windows' slits, middle | 7.76 (`c04`), 7.75 (`c12`) | 7.75 |
| Slits above them | 9.51 (`c04`), 9.47 (`c12`) | 9.5 |
| House-shaped cone openings | 0.52 wide, 0.7 high, sill about 0.5 above the eave (`c12`, `c26`) | 0.55, 0.75, 13.6 up |
| Plinth bond | 23 rows; 11.7 steps to a face (counted on `c48`) | 23 rows of 0.107 m, 12 steps of 0.275 m |

With the paper's section (fig 13) read at the same height of 25 m, its upright and level scales agree (51 and 50 px a metre), which supports 25.

## The stair
Seen: its doorway in the groove at 160 degrees, 1.7 m high, just above the plinth (`c04`); no steps up to it in any photo. Slits at 240 and 250
degrees 5.5 m up, and small blind-looking ones at 230, 240, 260 at the columns' feet (`c48`, `c23`). Not seen in any photo: the course inside. **Grade D**:
the scene lets it turn clockwise from 160, past the slits at 240 and 250, under the window at 210, over the one at 300, up to the ledge at the cone's
foot, 11.6 m up, after about three fifths of a turn: a course that meets everything known.

## Directions
| Fact | Value | Source |
|---|---|---|
| Doors | 120 and 300 degrees from true north | B: plan in the 2025 paper (its figs 6, 7, after a 2019 book) |
| Upper windows | 120, 300, and one at 210 degrees; a fourth is not confirmed | B: section, fig 13; photo `o06` |
| Cone openings | three house-shaped, at 30, 210 and 300 degrees; over the 120-degree door only a small square one, 16.4 m up | C: `c04`, `c26`, `c48`, `c49` |
| Stair doorway | 160 degrees, just above the plinth | B/C: plan fig 7 (its sign stands at 159); photo `c04` (the groove at 160) |
| Plinth faces | centred on 0, 30, 60 ... degrees | B: fig 6 |

The plan gives round numbers and no error margin; nobody seems to have published a survey of the door axis. The photographs of
the solstice morning (`c12`, `paper-fig16`) prove that it is right to within the doors' own opening angle, not better.

## The winter sunrise, checked
Sun's centre with refraction, from JPL Horizons for the tower's position (independent of this site's code), 22 Dec 2026, Iran time:

| Time | Azimuth | Height | This site's `astro.js` |
|---|---|---|---|
| 06:44 | 119.19 | -0.09 | 119.19, -0.08 |
| 06:48 | 119.79 | 0.50 | 119.79, 0.50 |
| 06:52 | 120.39 | 1.10 | 120.39, 1.11 |
| 07:04 | 122.23 | 3.00 | 122.23, 3.01 |

- The skyline toward 120 degrees is at -0.03 degrees (76 km away, down the open valley; SRTM with curvature and refraction): the
  hills do not delay the sunrise. Between 114 and 126 degrees it stays within -0.3 to +0.3. North-east it is 3.6 to 4.3.
- **The claim holds**: the sun comes up at 119.7 degrees and stands on the doors' axis (120.0) about 06:49, 0.7 degrees high.
- **But it is not exact to the day.** The doors are 1.3 m wide and 12.3 m apart, so the sun shows through both within about
  6 degrees either side of the axis (5.3 with the open leaves folded inside): at sunrise, every clear morning from about 17 November to 26 January. (Later in the morning, with the sun higher but still under the
  doors' heads, some light passes both from about 29 October to 13 February.) The solstice is the
  middle of that season and the sun's southern limit; the doors alone cannot pick out the day.
- **Summer sunset** is the mirror case: 21 June, sun's centre at 300.0 degrees at 18:53, 0.3 degrees high; skyline there 0.2.
- **Nowruz**: the paper says the sun passes from the 120-degree window to the 300-degree door. At the equinox the sun stands at
  120 degrees when 33.8 degrees high (computed, mid-morning). From the window's slit, 7.75 m up, that ray comes down 11.6 m
  away, inside the opposite doorway. The geometry allows it; again it does so for several days.

## Date and builder: evidence and tradition
- The date in the inscription is damaged. Readings: 602 AH (van Berchem), 680 AH (Herzfeld), about 690 (Wilber, by style), 660 AH /
  1262 (the 2019 book and the 2025 paper, "the best fit", because it matches the Maragha observatory).
- The band's text is mostly Persian, in square Kufic, once blue-glazed. In the 1968 restoration part of the name "Arghun" was read;
  a builder's name was read too. Most historians take it for the tomb of Amir Arghun Agha (died at Radkan about 1274).
- A dig 2 m deep in the middle (2004 or 2005) found no grave and no crypt.
- **Nasir al-Din al-Tusi**: no inscription names him. The link is a modern proposal, from a remark of Hafez-e Abru (a twelve-window
  tower at "Zadak") and from the date 660. Say "attributed", never "built by".
- The 2025 paper is a comparison with Chogha Zanbil. It made no new measurements of the tower: the plan, the section and the angles are
  taken from the 2019 book. It also says the doors lie along the meridian in one place and at 120/300 degrees in another; the
  drawings show 120/300.

## Inscription
No complete, confirmed reading was found: the band is modelled as damaged Kufic-like relief **without letters** (plain panels and
losses), with small remains of blue glaze. Do not invent text.

## Materials and details (photos)
- Plinth: pairs of stretcher bricks between small upright "bow-tie" bricks, in staggered rows, light mortar (`c25`, `o10`).
- Half-columns: raised herringbone / basket weave brick, warm buff to rusty red; repaired areas paler (`c45`, `l01`, `a04`).
- Column heads: small pointed arches over the grooves, a round rosette on each head, pierced brick lattice above (`a04`, `o07`).
- Band 1.2 m high with a brick moulding; a plain rounded cornice; the cone in flat brick courses, rough, with vertical rows of
  putlog holes and tooth-like ribs, a smooth restored tip (`c04`, `c05`).
- House-shaped openings at the cone's foot, small square holes higher up (`c05`, `c24`).
- Inside: bare pale brick, eight sides, corbelled ring, white plaster remains of the dome's foot, the dark cone above, thin iron tie
  rods (`o06`, `c24`, `c49`, `l04`). Floor of square bricks (`c27`). Doors: two wooden leaves, six panes each (`c27`).
- Round paved apron about 29.6 m across, then raked gravel; a low mud-coloured wall; chain-link fence on the open side (`o03`, `o08`,
  `c05`). Sunrise side: flat dry fields, wire fence, far low hills (`c12`).
- Night: photos show faint greenish or amber light on the walls on event nights only; otherwise dark, with town glow low in the south-east
  (`c36` to `c42`, `c29`, `c50`).

## The enclosure
| Fact | Value | Grade, source |
|---|---|---|
| Outline | twelve corners, 127 x 128 m | B: satellite view, `WALL` in `frame.js` |
| Which side has what | brick wall on the west and south, from the north-west corner to the south; chain-link fence on the south-east, east and along the road | B/C: a wall behind the tower on `c04` (seen from the south-east) and `o08` (from the east), a fence on `c12` and `c05` (south-east, east) and `c16`; on the satellite view the western line throws a shadow, the eastern one hardly any |
| Wall | plain buff brick on a rough stone footing, flat top in steps, about 1.9 m high | C: `c04`, `o03`; height from `o08` 1.85 m, others give up to 2.2 |
| Fence | posts about 3 m apart, top rail, 1.7 m | C: `c05`, `c12` |
| Iron gate | at the north-west corner, in line with the old road | C: `o11`; a pale square there on the satellite view |
| Gap for walkers | in the roadside fence, opposite the gap in the crescent | B: satellite view and an OpenStreetMap footway to the tower. Its exact form is grade D |
| Apron | 29.6 m across; paving bricks inside, paler cobbles outside, a kerb | B: satellite view; C: `o03` |
| Satellite view at 0.957 m a pixel | the tower's axis is at pixel 673, 521.5 (the middle of the apron and of the enclosure), not 661.5 | measured again on 22 Dec: with 661.5 road and wall lie 11 m east of where the sharper view has them |

## The opening view
- Camera 37 m from the axis at bearing 300, eye 1.3 m, looking to 120 degrees and 14.1 up, 47 degrees high (61 on a phone).
- Why not a standing eye: the far door's clear head is 1.94 m up and 43 m away, so at 06:49 (sun's middle 0.65 degrees high) the sun's middle is
  hidden from any eye above about 1.44 m. From 1.3 m, by projection: the sun at x 639, y 620 of 1280 x 800; the far door from y 617 to 661.
- Of the sun's true disc (0.53 degrees) seen through both doors, by ray test: 0 at 06:44, all of it at 06:47 and 06:48, 0.88 at 06:49, 0.35 at 06:51,
  none from 06:52 (its head, not its jambs, ends the sight). The drawn disc is about twice as large, as everywhere on this site.
- Equinox, 08:38: the sun stands at 120.09 degrees, 34.1 high: from here just over the cone's tip (32.6). Its ray enters by the 120-degree window.
- Midsummer: at 18:53 the sun is exactly on the line but 0.23 degrees high, and the 1.9 m west wall's shadow then reaches 1.66 m up the tower:
  only the doors' heads are lit. At 18:51 (299.7 degrees, 0.53 high) the shadow is at 1.3 m. The scene's moment is 18:51. The photograph `paper-fig16` shows no such wall.

## Site map
Scene metres: x east, z south, origin on the axis at 36.77621 N, 59.03128 E; true north is up. OpenStreetMap's outline of the tower (way 999976296) has its middle about
2 m west of it. The fields are named by what they were on the satellite view.

# Notes: measured facts and proportions

Three short research rounds, 22 Dec 2026. Read each area's "Where to go on". Grades: A published, B measured on a scaled plan or satellite image, C from a photo, D estimate.

## Plan and surroundings

Coordinates in one frame: `PLAN.md`. Sources: **OSM** = `osm/query.json` (OpenStreetMap, ODbL, data of
2026-12-22). **SAT** = `tiles/esri-z18.png` (Esri World Imagery, zoom 18, 0.503 m per pixel on the ground, image date
2024-09-28, stated accuracy 5 m). **TH97** = 1997 thesis, `dl/uwtsd/a.pdf` (text layer is a poor scan: check digits on the page).
Grades: A published, B measured on map or satellite, C from a photo, D estimate. OSM sizes are the least-area rectangle round
the mapped outline; OSM **height tags are mappers' values without a source: treated as D**.

### Domes and frame
| Fact | Value | Grade | Source |
|---|---|---|---|
| Husayn dome centre | 32.616355 N, 44.032547 E | B | OSM way 729322253 |
| same, on imagery | 32.616329 N, 44.032549 E | B, read by eye, about ±1.5 m; dome top may lean | SAT pixel (134, 493) |
| Abbas dome centre | 32.617154 N, 44.036450 E | B | OSM way 1063142120 |
| same, on imagery | 32.617147 N, 44.036449 E | B, as above | SAT pixel (861, 312) |
| Dome to dome | 376.8 m, bearing 76.4° (Husayn → Abbas) | B | computed from OSM |
| same, on imagery | 376.8 m, bearing 76.0° | B | SAT |
| Distance between the shrines, published | 378 m; about 350 m | A | web summaries of WikiShia/kojaro (pages not opened); TH97 |
| Metres per degree here | 110,898 (lat), 93,855 (lon) | computed | WGS84 series at 32.6168 N |
| Turn of the shrines | long axes about 12.5° east of true north (Husayn 12.7°, Abbas 12.3°) | B | OSM ways 988121281, 1386064528 |
| Turn of the plaza | long axis about 77° (OSM outline); palm rows 80° | B | OSM ways 1386102821, 456658228, 456658230 |

Trust 376.8 m for the domes: two independent readings agree and 378 m is close. 350 m is a rounded figure.
Frame suggested, not yet checked: origin midway between the domes at 32.616755 N, 44.034499 E, x true east, −z true north, metres.

### Outlines
| Fact | Value | Grade | Source |
|---|---|---|---|
| Husayn shrine, whole present building | north-south-aligned box about 156 × 168 m, rounded corners | B | OSM relation 14117800 |
| Husayn, inner rectangle (looks like the courtyard's inside; meaning not confirmed) | 94.9 × 86.4 m, 8,188 m² | B | OSM way 988121281 |
| Husayn, roof over the courtyard | box about 105 × 111 m; tag 12.5 m high | B; height D | OSM relation 14168692 |
| Husayn, whole shrine before the expansion | 125 × 95 m | A (old state) | TH97 |
| Abbas shrine, whole present building | 148.2 × 122.5 m, 16,762 m² | B | OSM way 1386064528 |
| Abbas, inner outline (meaning not confirmed) | 92.0 × 76.0 m, 6,983 m² | B | OSM way 1386064554 |
| Abbas, whole shrine in the 1990s | 118.5 × 93.6 m | A (old state) | TH97 |
| Plaza, mapped pedestrian area | rectangle 298.7 × 163.4 m, true area 23,207 m² | B | OSM way 1386102821 |
| Plaza, published | 300 × 160 m (the area cleared in 1991); 48,000 m² | A | TH97; web summary, page not opened |
| Clear white paving, face to face on the middle line | about 209 m | B, by eye, ±5 m | SAT, x 295–710 |
| Crypt Sardab al-Hujja (north side, Husayn) | 86.4 × 18.6 m | B | OSM way 1156225861 |
| Crypt Sardab al-Qibla (south side, Husayn) | 86.4 × 21.3 m | B | OSM way 1156225862 |

Contradictions: the shrines' published sizes (125 × 95, 118.5 × 93.6) are neither the present outer nor inner outlines:
both predate the expansions. The plaza's 48,000 m² is 300 × 160 m multiplied out; the paved shape is about half of it.

### Building figures published in 1997 (grade A for that date, NOT the present state)
| Fact | Husayn | Abbas |
|---|---|---|
| Central building (hadra) | 55 × 45 m, outer wall 12 m high | 48 × 39 m |
| Courtyard wall | 10.5 m high, 65 rooms | 10.5 m (built 1980) |
| Gold iwan | 36 × 10 m, ceiling 15 m | 30.90 × 6.90 m |
| Dome | top about 27 m above (reference level cut off in what was read; see the page) | 12 m across, 39 m above the hadra floor |
| Minarets | 4 m across, 25 m above the roof | 44 m above the hadra floor |
| Riwaqs | 5 m wide, 12 m high; N and S 40 m long, E and W 45 m | 5 m wide |
| Zarih | 5 × 4 m, 3.5 m high | not read |
| Tomb room | "4 × 9 m" in the text layer: a scan error or misprint, do not use | about 19 m a side outside |
| Drum piers | four, 3.5 × 2.5 m | not read |

Other Husayn figures, from a search summary of a WikiFeqh page not opened: dome 37 m, minarets about 25 m high and 4 m across,
courtyard 1,500 m², ten gates. Dome 27 against 37 m is unresolved. OSM tags the domes 32 m (Husayn) and 30 m (Abbas), D.

Husayn gate passages in TH97, length × width / door height × width (m): Qibla 15 × 5.5 / 6 × 4; Zaynabiyya 10 × 2.5–3.5 / 4 × 3;
Sultani 15 × 3–6 / 4 × 3; Sidra 13 × 3 / 4 × 3; Shuhada 16 × 3.5 / 4 × 3; Qadi al-Hajat 16 × 3.5 / 4 × 3; Ras al-Husayn 10 × 4.5–6 / 4 × 3,
15 m high; Karama 12 × 3.5 / 4 × 3; Raja 16 × 3.5 / 5 × 3.5; Salihin 10 × 7 / 4 × 3 (opened 1960).
Abbas had eight gates, entrances 11–12 m high; four read: Musa al-Kazim (west) 20 × 6, bent; al-Jawad (north) 10.5 × 4–6;
al-Alqami (east) 10.5 × 4; Imam Ali (east) 9 × 3.5; doors 4 × 3.5. The first four are on the thesis text's lines 7612–7670.

### Husayn shrine gates, minarets, clocks (OSM centres, B; gate height tag 11.3 m, D)
| Thing | Lat, lon | Footprint m |
|---|---|---|
| Qibla (S) | 32.615780, 44.032411 | 28.6 × 16.5 |
| Raja (SE) | 32.615671, 44.032897 | 34.2 × 15.6 |
| Qadi al-Hajat (E) | 32.615998, 44.033140 | 32.5 × 8.5 |
| Shuhada (E, to the plaza) | 32.616250, 44.033209 | 32.2 × 11.7 |
| Karama (NE) | 32.616632, 44.033260 | 28.4 × 9.7 |
| Salam (N) | 32.616861, 44.032684 | 27.2 × 15.3 |
| Sidra (NW) | 32.616931, 44.032358 | 27.2 × 14.4 |
| Sultaniya (W) | 32.616695, 44.032075 | 24.6 × 9.9 |
| Ras al-Sharif (W) | 32.616423, 44.032012 | 22.7 × 11.9 |
| Zaynabiyya (W) | 32.616127, 44.031913 | 26.6 × 9.7 |
| Minarets, west and east | 32.61621, 44.03237 and 32.61616, 44.03263 | about 5 across |
| Clock tower, Qibla gate | 32.615724, 44.032383 | 4.1 × 4.3 |
| Clock tower, Abbas shrine (south edge) | 32.616537, 44.036278 | 4.1 × 4.3 |

The Abbas shrine's OSM parts are listed in `PLAN.md`; its minaret feet there are read from SAT.

### Surroundings (OSM centres, B)
| Thing | Lat, lon | Size m | Note |
|---|---|---|---|
| Tall al-Zaynabiyya | 32.61585, 44.03106 | 37.9 × 36.1 | 1 storey, tag 8 m (D) |
| Sahn al-Aqila | 32.61569, 44.03086 | 213.7 × 291.7, 39,742 m² | west of the Husayn shrine |
| – largest building in it | 32.61576, 44.03057 | 156.6 × 101.5 | unnamed, way 1386106077 |
| al-Mukhayyam (the Camp) | 32.61455, 44.03062 | 65.4 × 54.8 | way 1161247061 |
| Sahn al-Imam al-Hasan | 32.61492, 44.03307 | 243.7 × 115.2, 18,787 m² | south; bare earthworks on SAT |
| Sahn Umm al-Banin | 32.61813, 44.03669 | 94.1 × 100.7, 7,453 m² | north of the Abbas shrine; a building site with a round pit on SAT |
| Manuscripts museum | 32.61357, 44.03627 | 55.8 × 77.1 | tagged under construction, 6 storeys |
| Covered market | 32.61392, 44.03447 | 44.1 × 90.6 | way 850615552 |
| Bus station | 32.61609, 44.02855 | 88 × 91 | |

Streets to the gates: al-Husayn St (Husayn Qibla gate, from the south), al-Abbas St (Abbas Qibla gate, from the south),
al-Sidra St (from the north), Bab al-Salalma market (between them, north), Imam Ali St, Aqd Shir Fidda and al-Alawi market
(south of the plaza), Sahib al-Zaman St (north edge of the plaza), al-Shuhada St (west), al-Hawra St, Bab al-Khan (east), Ibn Hamza St.

### Layout and present state, as seen on SAT (28 Sep 2024)
- Husayn shrine at the west end, Abbas at the east-north-east; both are rounded rectangles with a road round most of each.
- Husayn's courtyard is roofed: pale roof with rows of small white domes round the gold dome; the two gold minarets stand
  just south of the dome. OSM maps 14 small white roof domes, 7–11 m across.
- Abbas's courtyard roof has dark blue-black panels round the gold dome, four large blue domes at the corners and small tan ones between.
- Plaza: white paving, long pale canopies in two groups (north and south) with palm rows between, and an open middle
  strip carrying one dark dotted line (OSM: a 2 m metal fence, way 851556473, about 164 m).
- Four long palm rows: see "Plaza: palm rows" below.
- Dark covering (shade or shadow, not settled) over the road on the plaza's north edge.
- South of the Husayn shrine and the plaza's west end the old fabric is cleared: excavators and bare soil.

### Elevation (Copernicus GLO-30: a surface model, roofs count)
| Fact | Value | Grade | Source |
|---|---|---|---|
| Lowest-tenth height of 600 m squares round the centre | 27.7–30.9 m; centre square 34.8 m (dense roofs) | B | dl/dem/n32e044.tif |
| 3 km box | median 31.4 m, range 22.5–48.4 m | B | same |
| Dome cells / plaza cell | 41.7 (Husayn), 41.6 (Abbas), 35.2 m: include buildings, canopies, palms | B | same |
| Street level to use | about 30–32 m, ground flat | D | judged from these |

### Plans found (round 2)
No measured plan or section of either shrine is in the thesis plates looked at. Usable: g04 (blocks and streets with a scale bar, but a
PROPOSAL never built), g06 (street plan of 1978–1981), g05 (land use by plot, 2007 and 2017), g02 (1918 sketch with scale).

### Not in hand
Floor levels, stairs, night state, materials close up and inscriptions: nothing gathered here.

### Leads for others
- husayn-in, husayn-out, abbas: TH97 pp. 118–151 describe both shrines part by part and carry plates and plans.
- plaza: TH97 chapter 6 (pp. 266–316) studies the area between the shrines, with proposals (never confuse them with what exists).

### Heights measured from satellite pictures (round 3; grade B, errors are my estimates)
Pictures: P24 = Esri, 28 Sep 2024 (WV03); P22 = Wayback release 45441, 24 Mar 2022 (WV02), seen from the other side. A third,
release 64776 (5 Oct 2022, WV02), has almost P24's view and only confirms it.
Method, two ways joined:
1. **Shadow.** Sun azimuth read from the minaret shadows (P24 about 158 ± 4°, P22 about 141 ± 3°); date and latitude then give the elevation:
   53° and 51.6°, so shadow / height = 0.745 and 0.79. A Husayn minaret's shadow on the roof: 16.4 m (P24), 17 m (P22) → 22.0 and 21.4 m.
2. **Parallax.** The same thing shifts between P22 and P24 in proportion to its height; the plaza's paving and dotted middle line give the zero.
   Scale taken from the minarets' lean against their shadow height; the outer walls suggest it may be up to 17 % low, so values are
   raised 8 % and given ± 9 % or more.
Check on the walls: the dark strip west of the Abbas wall gives 12–13 m; published 11–12 m for the gates, 10.5 m for the old court wall.
This check uses the same scale and is not fully independent. The roof catches part of some shadows, so shadow heights are above the roof there.

| Thing | Above the plaza paving | Above the roof at its foot | Read |
|---|---|---|---|
| Husayn dome, apex without finial | 22 ± 3 m | about 14 ± 2 m | parallax |
| Husayn minarets, tip | 29 ± 3 m | 21.5 ± 2 m | parallax; shadow |
| Abbas dome, apex without finial | 27 ± 3 m | about 18 ± 3 m | parallax |
| Abbas minarets, tip | 34 ± 4 m | 25 ± 3 m | parallax; shadow and lean (tips hard to see on P22) |
| Husayn courtyard roof / outer ring roof | 11.4 / 10 ± 1.5 m | – | parallax by image matching |
| Abbas courtyard roof | 10–11 ± 1.5 m | – | same |
| Plaza canopies, top | 5.6 ± 1 m | – | same (match 0.91) |

Safest result, as scale cancels out of the order: minarets stand about 7 m above their own dome's apex; Abbas is about 5 m taller than Husayn.
Which published figures fit: see the table "Use" below.
**Why (D, my inference, no source says so):** the high figures exceed the low ones by 9–12 m each (37−27, 44−33, 39−28, 44−35), about one
roof height: probably a height that already ran from the ground was given as "above the roof" or had the roof added again. Floor level cannot
explain 10 m; for the Abbas minarets the finial (2–3 m) may explain part. TH97's "25 m above the roof" for the Husayn minarets is 3.5 m more than the shadow gives.
The values to use are in the next table.

#### Check on ground photos, and the values to use (grade C; independent of the satellite scale's heights)
In a square-on photo from the south, the distance between the two minarets (measured from above) is a ruler in their own plane; the height counts
from the eye line, found from people's heads or feet. Photos of the other workers: husayn-out ho111, abbas ab92.

| Minarets | Ruler | Bulb top | With finial | Photo |
|---|---|---|---|---|
| Husayn | 25.5 m = 124.5 px | **30 ± 2 m** (y 72.7, eye line y 217.6, camera about 0.2 m up) | 31.5 ± 2 m | ho111 |
| Abbas | 21.6 m = 194.5 px | **38 ± 3 m** (y 911, eye line y 1240, eye 1.65 m) | 40.5 ± 3 m | ab92, at full size; very wide lens, perhaps corrected: less trusted |
| Abbas | 21.6 m = 259.5 px | **35 ± 2 m** (y 78, eye line y 477, eye 1.7 m) | 37 ± 2 m | ab11, reduced to 1000 px wide; long lens from far: most trusted |
| Abbas dome | its 16 m width (from above) = 160 px | **29 ± 2 m** (apex y 205) | not measured | ab11 |

Heights above the paving in front of the Qibla gates. A 1 m error in the ruler changes them 4–5 %; a slope of the street is not known.

| **Use** | Value | Agreement |
|---|---|---|
| Husayn minarets, bulb top / finial | 30 / 32 m | photo 30, parallax 29, roof + shadow 5–11 + 21.5: good. Published 33 fits; 44 is ruled out |
| Husayn dome apex / finial | about 23–25 m / not measured | parallax 22 ± 3, minarets less 7. Published 24, 25, 27 fit; 32, 37, 39 do not |
| Abbas minarets, bulb top / finial | 35 / 37 m | photos 35 and 38, parallax 34 ± 4, roof + shadow 10.5 + 26 = 37. Published 35 fits; 44 does not |
| Abbas dome apex | 28 m | photo 29, parallax 27 ± 3, minarets less 7. Published 28 fits; 39 does not |

Least sure: the Husayn dome (satellite and the 7 m step only, no photo of its own). A square-on photo from far away with people in it would settle it.

### The Husayn dome's 4–6 m offset
Lean, in part. P24 pushes things about 0.43 m east and 0.52 m north per metre of height. Removing it, the dome centre at ground level is
x −186.3, z 53.7 (Husayn) and x 177.4, z −35.6 (Abbas): 374.5 m apart, bearing 76.2°, against 376.8 m and 76.4° in OSM. P22 gives the Husayn point within 1 m.
The outlines on P24, and OSM drawn over them, are at ROOF level: about 4.5 m east and 5.5 m north of the walls' feet, compared with the plaza
paving. Against the roof outline the domes lie 1–2 m west/east and about 4 m further south than OSM draws them (Husayn −182, z 48; Abbas 182, z −41), ± 2 m.
For building: keep OSM's shrine outlines, use these dome places, and expect up to 5 m of error between shrines and plaza.

### Plaza: palm rows, canopies, middle line (round 3; grade B, on P24, opened as `tiles/rows-100.png` and `tiles/rows-10.png`)
Turned axes: u along the plaza (bearing 80°), v across it to the north, both from the frame's origin. x = 0.985u − 0.174v, z = −(0.174u + 0.985v).
Positions are of the crowns as seen: crowns lean north-east on the picture (0.43 m east, 0.52 m north per metre of height), so trunks stand
some 3–5 m further south-west, depending on the palms' height, which is not measured.

| Palm row | v | Clear tall crowns | u of each | First and last, scene (x, z) |
|---|---|---|---|---|
| 1, outer north | 11 | 12 | -72, -62.5, -52.5, -42.5, -32.5, -23, -13, -3.5, 7, 43, 57.5, 67 | (-73, 2) to (64, -22) |
| 2, inner north | -2 | 13 | -73, -63, -44, -33, -25, -14, -4.5, 5.5, 16, 31, 41, 57, 67 | (-72, 15) to (66, -10) |
| 3, inner south | -46 | 11 | -43, -34, -24, -14, -2, 6.5, 16, 31.5, 39, 46.5, 60 | (-34, 53) to (67, 35) |
| 4, outer south | -62 | 13 | -72, -62, -52, -42, -32, -23, -12, -2, 7.5, 17, 32.5, 48, 60 | (-60, 74) to (70, 51) |

- 49 tall crowns are clear; the true number is higher, about 55–60 (D): row 3 west of u −45 and the gaps in row 2 are low, dense green in which
  single trees cannot be told apart. A regular grid would hold 15 a row.
- Spacing: 9.9 m along the rows west of the crossing (nine to ten in a line), 10–16 m and irregular east of it. The tall crowns of rows 1, 2 and 4
  stand nearly opposite each other. Gaps at u 20–28 in rows 2 and 4 (a cross passage) and u 12–40 in row 1 (tents).
- Low planting or young trees fill rows 2 and 3 between the palms.
- **Two long canopies**, each about 152 × 8–9 m (u −82 to 69.5), one between each pair of rows: north at v −1 to 8, south at v −59 to −51.
  Their tops are 5.6 ± 1 m up, so on the ground they stand about 2.4 m further west and 2.9 m further south.
- Outside them, along both road edges, a strip of small pale tents or canopies; on the inner side of row 2 brown and blue shades, different in 2022: movable.
- **Middle line** at v −29, u −91 to 82 (173 m): 7 lozenge patterns at u −91, −63, −33.5, −5, 24, 53, 82, so 28.9 m apart, joined by dark bars.
  In both years; flat or low.
- Open paving between the inner rows: about 33 m wide (v −8 to −41).

### Old-town blocks (round 3; grade B for the lines, D for the widths)
- `blocks-osm.json`: blocks closed from today's OSM streets, numbered from the centre outwards; the street half-widths are assumed by class (listed in the
  file), so block edges may be 1–4 m off. Check drawing `blocks-osm-check.png`. Dead-end lanes do not divide a block. Use this one for the present state.
- `blocks-1997.json`: 104 blocks (308,000 m²) traced by colour from g04 with their dead-end alleys; `blocks-check.png` (opened) shows it follows today's
  streets to about 5–10 m, worse at the edges. Its centre is a proposal; blocks later cleared (west and south of the Husayn shrine) are still in it.
- **g04's scale bar does not fit**: by it the domes would be 309 m apart; they are 375–377 m. Fitted on the domes, 1.164 px per metre at 1700 px width,
  and its "up" is bearing 13.4°. Never measure from its bar.

### Where to go on
Not covered (brief item):
1. Skyline to 1.5 km: the OSM query failed three times (server busy); `osm/query-wide.txt` is ready. `tiles/esriwide-z17.png` is not checked yet.
2. Imagery: zoom 18 is the limit on current Esri. Wayback has zoom 18 only in the releases tried (three older pictures found, 2022–2024); no sharper picture is openly there.
3. Measuring: a square-on photo from far away for the Husayn dome's height; courtyard inside outlines; palm heights and the trees in row 3.
4. Plans: no measured plan or section of either shrine found. In TH97 g01–g04 were opened, 11 more plate pages seen small; the other chapter 6 plates (PDF pp. 300–337)
   were not. Its text cites a 1980 ministry plan of the Husayn shrine.
5. Blocks: true house outlines and heights; most old-town houses are missing in OSM.
6. Levels: floors against the street, the two Qibla forecourts (depth), crypts, stairs. Hotels (storeys) and underpasses.

Pages not used yet:
- https://repository.uwtsd.ac.uk/1030/1/503584.pdf (saved; only the passages above read, some plates seen small)
- https://eprints.whiterose.ac.uk/id/document/3365399 (saved, "The Urban Transformation of Traditional City Centres: Holy Karbala", 16 pp.; seen as thumbnails, text not read)
- https://iasj.rdd.edu.iq/journals/uploads/2024/12/23/673583d429b41494cfc66bf8c598f6af.pdf (plan update of the centre; connection failed)
- https://iasj.rdd.edu.iq/journals/uploads/2025/04/21/a52390b2d248a03a2c675c5ae18844ab.pdf (shrine architecture; connection failed)
- https://iasj.rdd.edu.iq/journals/uploads/2024/12/26/ba95f688d6372c3c26e4e7c3e0575cc1.pdf and
  https://iasj.rdd.edu.iq/journals/uploads/2024/12/21/1f3adb2928259dbfe521b6137f4713d3.pdf (not tried)
- https://publication.imamhussain.org/uploads/pdf/1757765190العتبات4_compressed.pdf (not tried)
- https://cofarts.uobaghdad.edu.iq/wp-content/uploads/sites/5/2021/10/أساليب-التصميم-الزخارف-النباتية-في-الواجهات-للعتبة-الحسينية-صابرين-مهدي-الدكتور-فرات.pdf (facade ornament; not tried)
- https://en.wikishia.net/view/Bayn_al-Haramayn and https://fa.wikifeqh.ir/حرم_امام_حسین (seen only as search summaries)
- https://iieta.org/download/file/fid/189364 and https://iieta.org/download/file/fid/191850 (saved in dl/i3, dl/i4; not read)
- https://archnet.org/sites/1318 "Karbala Redevelopment" (answered 429, too many requests)
- https://iasj.rdd.edu.iq/journals/uploads/2024/12/06/773e145025f1c22c27e3ff0bcc90c563.pdf (connection failed), https://imamhussain.org/english/28696 (not tried)
- Refused or gone: the uokerbala.edu.iq paper (403), alkafeel.net/karbalaheritage PDF e8c5741b… (404)

## Imam Husayn shrine, outside

State of this file: second short round. Images are now looked at (contact sheets, the best at full size); grade C marks what was read from them.
Grade A = published figure (not necessarily right: several clash). "Search summary" =
seen only in a search engine's summary, page not opened: check before use.

Short names:
- **BOOK** the shrine's own book on the dome (PDF, 142 pp., file dated March/July 2025), pp. 8-11, 110-112, 120-122:
  https://publication.imamhussain.org/uploads/pdf/1753003170قبة مرقد الإمام الحسين_compressed.pdf
- **IH-n** = https://imamhussain.org/arabic/n ; **IHE-n** = https://imamhussain.org/english/n (the shrine's own site)
- **ALM-n** = https://www.almerja.com/more.php?idm=n (copies of the shrine's news)
- **MEHR** https://www.mehrnews.com/news/6982517/ (picture path dated 20 Oct 2026)
- **SNN** https://snn.ir/fa/news/1421477/ (date not read) · **YJC** https://www.yjc.ir/fa/news/7000646/ (date not read)
- **KHABAR** https://www.khabaronline.ir/news/1657343/ (visit of 21 July 2022)

### 1. The present gold dome
| Fact | Value | Grade | Source |
|---|---|---|---|
| Ground to top of dome | 37 m | A | BOOK p.9 item 2; p.112 |
| Ground to top with the finial | 39 m | A | BOOK p.11 item 27 |
| Pillars, sanctuary floor to roof | 15 m | A | BOOK p.9 item 3 |
| Roof to top of dome | 22 m (6 m drum + 16 m dome) | A | BOOK pp.9-10 items 4-6 |
| Other heights given | 29.36 m above the sanctuary floor; 27 m; "27 m from the base to the inside" | A | BOOK p.111; p.101; p.10 item 17 |
| Shape | nearer a bulb (onion) than a sphere; "pointed half-sphere" elsewhere | A | BOOK p.10 item 7; p.111 |
| Windows in the drum | 12, pointed arches | A | BOOK p.10 item 10; p.111 |
| Window width / pier, inside | 1.30 / 1.25 m | A | BOOK p.10 items 11-12; p.111 |
| Window width / pier, outside | 1.55 / 1.55 m | A | BOOK p.10 items 14-15 |
| Inside at the base | circumference 30.6 m, diameter 9.73 m | A | BOOK p.10 item 13 |
| Outside at the base | diameter 11.83 m; circumference printed as 34.2 m | A | BOOK p.10 item 16 |
| Drum diameter / widest diameter of dome | 11.39 m / 12.22 m | A | BOOK p.111 |
| Gilded plates | 7527, or 8024 | A | BOOK p.11 item 20; p.112 |
| Courses of plates, drum to top | 50 | A | BOOK p.11 item 21 |
| Gilded area | 301 m² | A | BOOK p.112 |
| Finial (rummana) | 2 m, solid gold as described | A | BOOK p.11 item 22; p.112 |
| Gold pole on the dome | 2.5 m | A | BOOK p.11 item 24 |
| Name of God on the finial | 0.30 m high | A | BOOK p.11 item 26 |
| Inner and outer shell | two shells, 8 m apart at the top | A | BOOK p.11 item 23 |
| Supports | 4 piers, once 3.5 × 2.5 m each, since slimmed | A | BOOK pp.111-112; IH-5310; KHABAR |
| Inscription band | Quran verses, white on dark blue tile, crowning the drum; the only part not gilded | A | BOOK p.111 |

**Which to trust.** 15 + 6 + 16 = 37 m adds up, but the photos contradict it (section 10): do NOT use 37 m. Outside, 12 × (1.55 + 1.55) = 37.2 m
round, which is 11.84 m across: this matches the printed 11.83 m, so "34.2 m" is probably a misprint for 37.2 (my
inference). Inside, 12 × (1.30 + 1.25) = 30.6 m: exact. Do not use:
- "about 9 m" across and "about 28 m" round (BOOK p.10 items 8-9): that is nearer the inside.
- "10 windows" (BOOK p.112), against 12 in three other passages.
- "301 m³" volume and "75 m" inner surface (BOOK pp.10-11 items 18-19): garbled.

**The project's figures clash with 37 m.** The new dome is given as "32 m, 7 m higher than the old, 1 m below the minarets"
(ALM-112822), so the old would be 25 m and the minarets 33 m. Datum not stated; perhaps the roof or another level.
Solved from photos in section 10: 25 m and 33 m fit, 37 m does not.

#### Flag {#flag}
| Fact | Value | Grade | Source |
|---|---|---|---|
| When | red ten months of the year; black in Muharram and Safar | A | BOOK p.11 item 25 |
| Black flag's cloth | 300 × 385 cm | A | IH-46203 (22 June 2025) |
| Lettering | «يا حسين», red, Fatimid Kufic, 105 × 335 cm, on both faces, edges in silk | A | IH-46203 |
| Shrine's emblem | at the flag's edge | A | IH-46203 |
| Changing ceremony, evening before 1 Muharram | reports of 26 June 2025, 15-16 June 2026 | A | IH-46246, IH-51749, IH-51729 |

Red flag's text, read 22 Dec 2026 on enlarged crops: «يا حسين» in white. p02 (day) shows «يـ» and «ـسين» with the fold between them, p04 (night) «يا حـ»; together the whole, in the same angular hand as the
black flag, which ho110 shows entire. In ho110 the line reads from the free end towards the pole, in p02 from the pole towards the free end: so each face reads properly (grade C). Its size: not found, taken as the black one's. By this calendar the flag in December 2026 should be red: red in ho50 (May 2026); no December photo seen.

### 2. The new, larger dome: made, NOT mounted as of October 2026
- Plan: a third shell over the two existing ones, which stay (YJC, KHABAR). Reason: tall buildings hid the dome (BOOK p.120).
- Oct 2026: moved to Karbala, but mounting waits for the plates to be gilded; muqarnas, tile, enamel and the finial also
  unfinished (MEHR). SNN: mounting "before next Muharram" if ready. BOOK (2025) also says it is still to be placed.
- I found no report of an unveiling. **Build the present dome.** Not checked: a November-December 2026 photo.
- BOOK p.121: large concrete supports were built round the present dome to carry it. None is recognisable in the drone photos (ho50, ho86).

| Fact | Value | Source |
|---|---|---|
| Rise over the present dome | 7 m; 7.15 m (printed as "its height"); 7.5 m; planned 6-7 m in 2015 | ALM-112822, IHE-23889; BOOK p.121; SNN, KHABAR; IHE-10161 |
| Height | 32 m; 30 m; own height 21.5 m | ALM-112822, IH-23296; IHE-23941; KHABAR |
| Diameter | 13 m (old "9"); about 17 m; 1.5 times the old | ALM-112822; search summary; KHABAR |
| Size | 47 % larger | IHE-23889 |
| Plates | 15,000; 17,000-20,000 gilded copper | BOOK p.122; KHABAR |
| Gold | 72-80 kg; 270 kg; about 300 kg | IHE-23889; BOOK p.122; KHABAR |

All grade A, none settled. The steel frame was finished in January 2019 (IHE-23889); its hoped-for 2019 opening did not happen.

### 3. Minarets and clock tower
| Fact | Value | Grade | Source |
|---|---|---|---|
| Two minarets, gilded, either side of the dome | height 33 m (implied); 34 m "after raising"; 25 m | A | ALM-112822; IH-23296 (Dec 2018, planned); Arabic WikiShia (search summary) |
| Third minaret, al-Abd: gone | NE part of the courtyard, right as you enter by Bab al-Shuhada; about 40 m high, base about 20 m across; built 767 AH, demolished 1354 AH / 1936 | A | IH-23261 |

25 m may be height above the roof, a guess. WikiFeqh: 25 m high, **4 m across**. Another search summary: dome 33 m, minarets 35 m above the courtyard.
**From photos (C):** from the foot up: gilded shaft of plates set as lozenges; plain rings; band of gold script on dark blue; faceted gold muqarnas in about
4-5 tiers; gallery with small arched openings and a projecting eave; thinner shaft, again lozenges; ribbed onion cap; finial (ho88, ho105-ho108, ho131).
They stand on the south side of the dome, one each side of the axis, on the sanctuary roof's south edge (ho102). Their tops are higher than the dome's.
**Heights: see section 10.** (An earlier estimate here of 44 m, which assumed the published 37 m for the dome, is withdrawn: the photos do not support it.)

**Clock tower**, over Bab al-Qibla (IH-28532, March 2020, grade A): tower 10.5 m high in two parts; the upper part with the clock is 3 × 3 m and 6 m high, mosaic tile
inlaid with gold. Clock given in 1312 AH; electric clock 1382 AH; gilded and tiled 1383 AH; damaged 1991, repaired; moved 12 m forward after 2003.
Look (ho138, ho69): square shaft of dark blue floral tile; white dial, black Roman numerals, gold ring, one on each of the two faces seen; wide projecting cornice of small
muqarnas; round open lantern on gold columns; gold cupola, finial with the word Allah.

### 4. Outer wall {#outer-wall}
| Fact | Value | Grade | Source |
|---|---|---|---|
| Plan | an oblong with four broad rounded corners, not a rectangle; longer north-south | C | ho49, ho50 |
| Storeys | two: open or shop-like bays below, tall blind pointed arches above | C | ho66, ho67, ho70 |
| EAST (plaza) front, left (south) to right (north) | curved corner, then an unsigned portal (Qadi al-Hajat), 5 upper arches, Bab al-Shuhada, about 10 arches (one hidden by the screen), Bab al-Karama, then the curved NE corner | C | ho51 |
| SOUTH front | Bab al-Qibla set back in a shallow bay: 2 arches each side in curved wings; then right (east) 7 arches to Bab al-Raja at the SE corner; left at least 11 arches round the SW curve | C | ho102 |
| WEST front (left = north in ho50) | portal, 4 arches, taller middle portal, 6 arches, portal, then the SW curve | C | ho50; ho35 and the Bab al-Ras photo show 4 panels each side |
| Window in the arches | many upper arches hold a small framed window in blue tile | C | Bab al-Karama, Bab al-Shuhada night photos |
| Materials | pale buff stone or brick frames; blue floral tile strips between bays and in the arches; a white-on-blue inscription band under the parapet | C | ho67, ho70, ho37 |
| Roof edge | flat parapet, cooling units behind it, lamps | C | ho67, ho70 |
| Street side | tile panels with no openings between stone frames; canopy and blue cabinets at the foot; shade nets over the street | C | ho33-ho37 |

Sizes: section 11 (they replace an earlier reading of a 3.5 m pitch, which used the gate's door width as its scale). Lower bays: flat-arched openings, some glazed shops, some pierced gold-coloured
screens. Between bays: narrow vertical strips of dark floral tile. The parapet band lights up white at night.

The plaza front in the opening view: its portal stands LEFT of centre, both minarets show left of the dome because they stand
on the south side (ho64, ho66, ho67). A big blue screen stood right of centre in January 2022 (ho66).

### 5. Gates {#gates}
Ten outer gates (IH-3502, IH-29043, and three other lists agree on names and sides). Doors of teak (IH-3502).
Sizes from **WAHA** https://waha.imamhussain.org/68881 (the shrine's women's magazine): grade A, probably the door opening, not the portal.
| Gate | Persian | Side | Width × height | Opened (AH) | Notes |
|---|---|---|---|---|---|
| باب القبلة al-Qibla | باب‌القبله | south, middle (on the dome's axis, ho55) | 10 × 4.7 m | oldest; widened 412, 1095 | clock tower over it (ho69). Another source: about 15 m high, 8 m wide (WikiFeqh, search summary): that suits the portal, not the door |
| باب الرجاء al-Raja | باب‌الرجا | south, towards the SE corner, between al-Qibla and Qadi al-Hajat | 3.66 × 4.7 m | 1368 | - |
| باب قاضي الحاجات Qadi al-Hajat | باب قاضی‌الحاجات | SE / east side; faced the Arab merchants' market | 3 × 3.66 m | 1286 | side not said outright |
| باب الشهداء al-Shuhada | باب‌الشهدا | east, middle, towards al-Abbas | 5 × 4.72 m | 132 by tradition | WikiFeqh (summary): 3 × 4 m |
| باب الكرامة al-Karama | باب‌الکرامه | far NE, next to al-Shuhada | 5.5 × 3.77 m | 1368 | - |
| باب السلام al-Salam | باب‌السلام | north, middle | 5.6 × 4.3 m | 1380, or older | - |
| باب السدرة al-Sidra | باب‌السدره | far NW, facing Sidra Street | 3 × 3.6 m | 980 | - |
| باب السلطانية al-Sultaniyya | باب‌السلطانیه | west | 3.3 × 4.4 m | 1276 | - |
| باب الرأس الشريف al-Ra's al-Sharif | باب رأس‌الشریف | west, middle | 3.5 × 3.9 m | 1368 | also Bab al-Hurr and Bab al-Sa'a: a clock stood over it |
| باب الزينبية al-Zaynabiyya | باب‌الزینبیه | SW, facing the Zaynabi Hill | 4.4 × 4.8 m | 1276 | - |

Inner doors into the riwaqs: "eight", though the page names seven: al-Qibla, Ali al-Akbar, al-Karama, al-Nasiri, Ibrahim al-Mujab,
Ra's al-Husayn, Habib ibn Muzahir (IH-3502).
#### Signs, numbers and look
Gates carry number plates, counted from al-Qibla in the order of the table: 5 is al-Karama (plate read), 4 al-Shuhada (plate seen), so
2 is al-Raja (plate read, ho164); presumably 1 al-Qibla, 3 Qadi al-Hajat, 6 al-Salam, 7 al-Sidra, 8 al-Sultaniyya (plate read), 9 al-Ra's (inferred); 10 al-Zaynabiyya (plate read, ho140).
Plate: dark green with white border, Arabic, English, Persian («-5- / باب الكرامة / AL-karamah Gate / درب كرامه»).
| Gate | Green letters on a white frame over it (as read) | Seen in |
|---|---|---|
| al-Qibla | «السلام عليك يا ابا عبد الله الحسين» | ho69, ho102 |
| al-Raja (by its place, SE corner) | «السلام عليك يا شفيع المذنبين» (reading not certain) | ho102 |
| al-Shuhada | «السلام عليك يا ابا الشهداء» | ho64, ho67, ho135 |
| al-Karama | «السلام عليك يا ابن زمزم والصفا» | ho115 |
| al-Sultaniyya | «السلام عليك يا أمين الله وابن أمينه» | ho34 (June 2026), Bab al-Sultaniyya photos of 2017 |
| al-Ra's al-Sharif | «السلام عليك يا قتيل العبرات» | ho122 |
| al-Zaynabiyya | «السلام عليك يا ابن فاطمة الزهراء» | ho139 |

Form: each gate is a block higher than the wall, a tall pointed tiled arch in frames of white-on-blue script and yellow-black
chevron tile. Behind it: a tiled vestibule with marble dado, mirror-work ceiling, a round glazed skylight and chandeliers (al-Karama, al-Ra's); the
ground steps DOWN from the street into the courtyard (al-Ra's, al-Shuhada, ho100). Doors: carved brown wood.
al-Qibla: passage with a deep tiled muqarnas ceiling, blue, orange and white (ho71-ho73). Name plate «باب القبلة» on dark blue.
**Newer sizes that replace the magazine's table** (grade A, from the works department): al-Karama was under 3 × 4 m, widened to 7 m wide and up to 9 m high (June 2021, IH-32808);
al-Raja was 2.30 × 3.60 m, widened to 5 × 6 m (ALM-93170, about 2019);
al-Qibla was 3.5 m, its concrete opening now 10 m wide (March 2019, IH-24548); all gates were widened in turn from 2013. So the photos of al-Karama of 2017 (ho115-ho121) show the old inner door; the outside portal is the same in May 2026 (ho51, see GATES.md).
**Al-Qibla**, best photos ho161-ho162: portal block, in each concave wing two bays with gold-lattice windows and a white-and-violet tile panel between them, open bays below.
**Al-Salam** (north, 2017): very wide pointed portal with a muqarnas crown, two arched windows, tile panels on low side walls, steps up from the street, wooden inner door; inside, a star dome and green lamps.
**Al-Sultaniyya** (west; ho32-ho36 of June 2026 show this side): portal narrower than the plaza's, blue script frame, blind tiled arch over a wooden-framed door; tall two-storey tile panels, bare stone piers beside the portal, 4 panels to the next gate.
**Al-Sidra**: only its name panel (round, on turquoise) and probably its vestibule. **Al-Raja**: only its passage during the works (ho164). **Qadi al-Hajat**: no close photo. **North front**: only Bab al-Salam itself and drone views.

### 6. Courtyard and roof over it
| Fact | Value | Grade | Source |
|---|---|---|---|
| Courtyard alone | 6000 m² | A | IH-23296 (Dec 2018) |
| Inner sanctuary | 3000 m² | A | IH-23296 |
| Whole shrine with iwans and service rooms | 15,000 m² | A | IH-23296 |
| Basements under the courtyard | 4000 m² | A | IH-23296 |
| al-Ha'ir | 20,000 m² (boundary not explained; larger than the "whole") | A | IH-23296 |
| Roof's underside | mirror work with ornament, photo report of 15 Feb 2018 | A (title) | IH-15105 |

| Roofed | 1428 AH (about 2007) | A | WikiShia timeline, WikiFeqh |
| Iwans round it | 65, with rooms behind | A | WikiShia (old count; check against photos) |
| Storeys of iwans | two; pointed; upper ones with wooden windows and white lamp strings; upper storey of rooms built 1279 AH | A, C | WikiFeqh; ho04, ho94-ho98 |

**Roof from below** (ho02, ho94-ho99): flat, white steel-borne ceiling in square coffers of mirror and painted glass with round medallions; white-on-blue
script band along the edge; raised lanterns with a latticed clerestory and script band down the middle. Some panels are open or glazed: a single square
of sun falls on the floor (ho14); older photos show large square openings and side windows. Moving parts: not confirmed.
**Roof from above**: see section 9. **Floor**: pale cream-white marble with dark strips lengthwise (ho98, ho101); plain red carpet in Muharram (July 2024), patterned
carpets at other times. **Chandeliers**: crystal, in long rows either side, about 9-10 in one view. White lamp lines round the arches, red in Muharram,
green at the gates. Black banners in Muharram and other mourning days. Clocks and loudspeakers on the walls. Height, column count: not found.
Do not mix this up with the "roofing the courtyard" of **al-Mukhayyam** (IH-39455), another building.

### 7. Gold iwan / tarma {#gold-iwan}
| Fact | Value | Grade | Source |
|---|---|---|---|
| Side | south face of the sanctuary | A | WikiShia (page read) |
| Tarma | 36 × 10 m; ceiling high in the middle, lower at both ends, on fine marble columns; metal screen to the courtyard; entry at both sides | A | WikiShia |
| Walls | gold in the middle, blue floral tile either side, pale marble dado | A, C | WikiShia; ho78, ho79 |
| Columns | clusters of slim dark red ribbed shafts on moulded feet, faceted heads | C | ho01, ho78 |
| Front | taller pointed arch in the middle; row of many-lobed arches at the upper level | C | ho03, ho13 |
| Iwan | twisted gold cable round the arch; vault of rays over a ribbed net; dark inscription band round three sides; star-pattern panels, vases in relief; inner arch with faceted gold muqarnas | C | ho78-ho82 |
| Ceiling before it | star vault in blue and ochre tile | C | ho83 |
| Railing | turned metal balls between dark red marble posts | C | ho15 |

State: finished and in use in every photo of 2024-2026; no scaffold seen.

### 8. Expansions
- Plan of 2018 (IH-23296): west, al-Aqila Zaynab (160,000 m², under way); south, Sayyid al-Shuhada; east, Habib ibn
  Muzahir; north, al-Hujja; 500,000 m² in all.
- Later naming (ALM-245845, search summary): Zaynab first, Imam al-Hasan second, the Prophet's third, Imam al-Mahdi fourth.
- Still under construction in 2026, from report titles, pictures not checked: Imam al-Hasan courtyard (IH-54781, 14 Dec
  2026; IH-54405, 23 Nov), Zaynab courtyard inspected (IH-53172, 10 Sept). Foundation stone of the Prophet's
  courtyard: IH-49904, 18 Feb 2026.
- The nearby Zaynabi Hill shrine and spaces beside it were announced open on 22 Dec 2026 (IH-54939, title only).

Seen: Zaynab courtyard, Oct 2025 (ho112-ho114): open court with tiled arcades done, portal and dome in scaffolding; hall of tiled piers on green onyx
feet, mirror-and-tile vaults with eight star lamps, finished floor. Al-Hasan courtyard, 14 Dec 2026: a deep pit with raw concrete frames and cranes, the
shrine's wall right behind (ho130). In May 2026 the ground south and south-east of the shrine was open works (ho49, ho50).

### 9. The roof from above {#roof}
From ho49, ho50, ho102, ho53-ho57 (grade C):
- A sunken open square in the middle: the old sanctuary's roof, with the dome, two minarets at its south edge, small domes, cooling units
  and a flat skylight over the tarma (ho86). The courtyard roof stands round it as a higher rim with windows facing in.
- The courtyard roof is a grid of pale steel trusses with about 14 shallow white oval domes round the square, the larger on the south and north axes.
- An outer ring of flat roof over the rooms, crowded with cooling units, ducts, solar-like dark panels, small skylights.
- A long pale covered ramp or duct runs from the north-west down to the foot of the dome (ho50, ho53): part of the dome works? Unknown.
- Clock tower over Bab al-Qibla, on the dome's axis. A separate square tiled tower or lift stands just outside the NE corner (ho51).
- No new dome and no scaffold on the dome in any photo to June 2026; red flag up in May 2026 (ho50).

### 10. Heights above the street, solved from five photos {#heights}
Method: `tools/heights.py` solves the cameras of ho68, ho134, ho51 and two more plaza photos (44806/9, 43362/2: see SOURCES) together. Known: plan positions from
OpenStreetMap (dome, minarets, gate corners, ten arches between two gates); eye height 1.4-1.8 m for the ground photos. No published height and no dome width
was put in. Grade C; plan positions B.
| Thing | Height above the plaza | Error | Single photos: ho68 / 44806-9 / ho134 | Four ground photos / all five |
|---|---|---|---|---|
| Dome, foot of the finial | **22 m** | ±1.5 | 19.2 / 21.2 / 21.7 | 21.6 / 22.1 |
| Minaret, top of the cap (foot of its finial) | **30 m** | ±2 | 28.3 / 29.3 / 30.2 | 29.5 / 30.5 |
| Minaret, eave over the gallery | **23 m** | ±1.5 | 20.4 / 22.1 / 22.7 | 22.6 / 23.1 |
| Outer wall, top of the cornice | **10.3 m** | ±1 | 7.7 / 10.0 / 9.9 | 10.6 / 10.3 |
| Gate block, top without the sign | **11.5 m** | ±1 | - / 11.1 / - | 11.8 / 11.5 |

Six runs with the pixels and plan shifted at random gave 21.4-23.5, 29.0-31.7, 22.3-24.6, 9.9-12.1 and 11.1-13.3. ho51 (drone) and 43362/2 cannot be solved
alone, only with the others; ho68 alone is weak (its left side is hidden by a kiosk). ho49 looks straight down and gives no heights; ho105 has no known width beside the dome.
Checks: the same solution makes the visible gold dome in ho134 about 11.5 m wide, against 11.8-12.2 m published: good.
With finials of about 2.5-3 m the tops come to about 25 m (dome) and 33 m (minarets): exactly the project's figures of 2019 (old dome 25, minarets 33, new dome
32 m). **Trust these; 37 and 39 m are not heights above the street.** The courtyard floor lies lower than the street (about ten steps), so from inside add about 1.5-2 m
(grade D): that would explain the "27 m" in BOOK p.101.

### 11. The plaza front, bay by bay {#front}
**For building it: `GATES.md`** (forms from outside inwards, numbers, colours as hex, tile patterns, which photo to open).
Drawing: `front-east.svg` (made by `tools/front-svg.py`; 10 units = 1 m). Distances run from the south corner of Qadi al-Hajat's portal to the north. Portal corners:
OpenStreetMap (B); the number of arches: ho51, checked on ho68; the two pitches come out alike (3.92 and 3.94 m), which supports both. The front bows out slightly; the drawing is flattened.
| From-to m | Part | Width m | Grade | Remark |
|---|---|---|---|---|
| 0-7.9 | portal Qadi al-Hajat | 7.9 | B | unsigned in ho51; tall flat-headed dark recess ~4.6 × 8.3 m, no pointed arch; not seen close |
| 7.9-11.8 | bay q1 | 3.92 | B | standard bay |
| 11.8-15.7 | bay q2 | 3.92 | B | standard bay |
| 15.7-19.7 | bay q3 | 3.92 | B | standard bay |
| 19.7-23.6 | bay q4 | 3.92 | B | standard bay |
| 23.6-27.5 | bay q5 | 3.92 | B | standard bay |
| 27.5-39.3 | portal Bab al-Shuhada | 11.8 (block about 11 on ho135) | B | green sign; name on the lintel; two side strips with blind niches |
| 39.3-43.2 | bay a1 | 3.94 | B | gilt pierced screen below in 2015 |
| 43.2-47.2 | bay a2 | 3.94 | B | gilt pierced screen below in 2015 |
| 47.2-51.1 | bay a3 | 3.94 | B | standard bay |
| 51.1-55.1 | bay a4 | 3.94 | B | standard bay |
| 55.1-59.0 | bay a5 | 3.94 | B | standard bay |
| 59.0-62.9 | bay a6 | 3.94 | B | standard bay |
| 62.9-66.9 | bay a7 | 3.94 | B | standard bay |
| 66.9-70.8 | bay a8 | 3.94 | B | standard bay |
| 70.8-74.8 | bay a9 | 3.94 | B | behind the big blue screen from the plaza axis |
| 74.8-78.7 | bay a10 | 3.94 | B | standard bay |
| 78.7-88.4 | portal Bab al-Karama | 9.7 | B | green sign; outside unchanged in ho51 (2026); the inner wall behind its hall was widened in 2021 |

South and north of this the wall turns into the rounded corners with the same bays.

**The parapet band between Bab al-Shuhada and the big screen, read on p04 (3900 px, enlarged, 22 Dec 2026; grade C):** Surat al-Fajr. Right to left it can be followed from 89:11 «الذين طغوا في البلاد» through «فصب عليهم ربك سوط عذاب»,
«فأما الإنسان إذا ما ابتلاه», «كلا بل لا تكرمون اليتيم», «وجيء يومئذ بجهنم» to 89:30 «وادخلي جنتي», then «صدق الله العلي العظيم» at the corner of the gate. **Not confirmed whole:** the beginning (89:1-10 by inference) is hidden by the screen,
no second source, spelling not compared letter by letter. So the scene keeps the flowering stem. To settle it: a photo of the band north of the screen. The band on the gate block itself is another text, not read.

**The standard bay**, read on ho135, scaled by the 3.94 m pitch (C, ±10 %):
| Part | Size | Colour / material |
|---|---|---|
| Lower opening | 2.8 wide, 0-3.5 m high, flat head with rounded corners | dark; shops, or gilt pierced screens; blue lockers and canopies in front |
| Upper recess | 2.2 wide, from 4.7 to 8.5 m, softly pointed | navy, blue and ochre floral tile; small muqarnas in the head; pale stone frame |
| Window in it | about 1.0 × 1.9 m, pointed | glazed or tiled, varies from bay to bay |
| Strip between bays | 0.35 wide, about 0.7-8.6 m | navy tile with medallions |
| Wall | - | pale buff veined stone |
| Inscription band | 8.9-9.65 m | white script on cobalt |
| Cornice | 9.65-10.3 m | small grey-brown muqarnas |
| Portal: block / arch / sign | top 11.5 m / 5.6 wide, apex 9.2 m / about 10 × 1.8 m on a frame | turquoise and navy tile, yellow-black chevrons; green letters |

**The bay again, on p04 at 128 px a metre (C):** recess 2.3 wide, 4.4 to 8.45 m; stone surround 2.85 wide, 0.5 m lower than the recess, about 0.3 m proud; three-sided inside: slanting cheeks (ochre head, navy field, medallion and vase), window 0.9 wide,
5.3-7.4 m, over a square panel with a rosette; stalactite head from about 7.4 m. Ground opening 2.8 wide, rounded shoulders, a small step, flat head at 3.4 m. By day (p02) the pierced doors of bays a1, a2 are dark red-brown; at night gold light stands behind them.

### Layout, materials, night, inscriptions
Layout: the sanctuary carries the dome with a minaret on each side; the new courtyards lie outside the old enclosure on
the sides above. Materials known from text only: gilded plates; dark blue tile with white script; mirror work under the
courtyard roof. Night: dome and minarets in strong gold light from below, spots at the dome's foot, gallery green, windows of the drum green, a white light string between the minarets, lamp on each finial; outer wall white in ordinary times (2015 photo), red in Muharram and Safar; gate signs green. Inscriptions: only «يا حسين» on the flag; the dome band's verses are **unconfirmed**.

### Images
150 images in `refs/` (ho01-ho165 with gaps); 15 moved to `rejected/`. Seven are from Wikimedia Commons (ho131-ho137), the rest from the shrine's own site, 780-1100 px
wide: below the 1600 px wished for. All were looked at on contact sheets; only about ten at full width, so small details in the descriptions need a second look. `pics-index.txt` here lists the site's photo reports
(id | date | title), to find them again.

### Leads for others
- husayn-in: IH-18251 (dome from inside, June 2018), IH-5310 (slimmed piers), IH-43161 (ornament, Oct 2024), IH-39544 (chandeliers).
- abbas: IH-30708, IH-30481, IH-26810 (tarma, Bab al-Qibla); IH-19252, IH-13688 (roofing of its courtyard).
- plaza/geo: IH-41448 and IH-40818 (crowds, 2024); photo reports list https://imamhussain.org/arabic/inpictures (296 pages).

### Where to go on
**Covered:** dome, gates (names, sides, signs of seven, photos of eight), gold iwan, roof, heights (section 10), plaza front (section 11). **Partly:** minarets, west and south
fronts, courtyard, expansions, night. **Still not found:**
- Close photos of al-Raja (SE corner) and Qadi al-Hajat (first portal of the plaza front); al-Sidra from outside; the north front as a whole.
- Signs over Qadi al-Hajat, al-Salam and al-Sidra; a close photo of al-Karama after 2017.
- Height of the courtyard roof and of its floor below the street, columns, how skylights open; iwans per side (only the total, 65); a measured plan or section.
- Text of the bands on dome, minarets, walls and iwan (all **unconfirmed**); the red flag's size; a photo of the dome after June 2026; what the long ramp on the roof is.
- Larger images from other sources: the bulk is from one site, 780-1100 px wide.

To make section 10 firmer: compare with the satellite worker's shadow lengths; add a level photo from the south street (ho161, ho163) and gate corners as height points.

Pages not used yet:
| For | Page |
|---|---|
| al-Raja side, demolition, 2021 | https://imamhussain.org/arabic/32571 |
| Doors, close | https://imamhussain.org/arabic/31258 · https://jcofarts.uobaghdad.edu.iq/index.php/jcofarts/article/download/659/434 |
| al-Zaynabiyya, older | https://imamhussain.org/arabic/14905 |
| Bab al-Qibla works, basement | https://imamhussain.org/arabic/20917 · https://imamhussain.org/arabic/34524 · https://imamhussain.org/arabic/45787 · https://imamhussain.org/arabic/52334 · https://imamhussain.org/arabic/50911 |
| Courtyard floor and carpets | https://imamhussain.org/arabic/15011 · https://imamhussain.org/arabic/40658 · https://imamhussain.org/arabic/32760 |
| Which gate is for what (map of the crowd routes) | https://imamhussain.org/arabic/41750 |
| Expansions | https://imamhussain.org/arabic/53172 · https://imamhussain.org/arabic/50786 · https://imamhussain.org/arabic/48446 · https://imamhussain.org/arabic/48542 (plans of a courtyard) |
| Persian article with many dimensions | https://fa.wikifeqh.ir/حرم_امام_حسین_(علیه‌السّلام) |
| Measurements and plans | the book «عمارة كربلاء», cited by BOOK |

How: search `https://imamhussain.org/arabic/search?q=<words>`; pictures are `/filestorage/images/<name>`. Commons refuses fast requests.

## Imam Husayn shrine, inside

Round of 22 Dec 2026, stopped by deadline. Almost all of it is a **text round**: the only
images saved are the six faces of one official panorama (hi01-hi06), seen once together at 640 px a face, not studied at full
size. Nothing is measured from a photo or plan yet; what was only seen has no size and is marked C (seen). "A" = a published figure (not checked on a plan). Where a figure was only
seen in a search result's summary and the page itself was not read, the row says "summary only".

**Read sections 12 to 15 first; 15 is the present state**: a second round the same day opened the panoramas and corrects or completes sections 2-7 where they differ
(85 images now saved; the lines above describe the first round only).

Short names:
**ANS** a book chapter on the architecture of Karbala, citing the planning ministry's plans of 1977 and 1980, https://www.holykarbala.net/books/tarikh/karbala-hathara/08.html (windows-1256) ·
**WS** https://ar.wikishia.net/view/حرم_الإمام_الحسين · **KTH** https://www.alkawthartv.ir/news/308632 · **WAR** https://ar.wikipedia.org/wiki/العتبة_الحسينية ·
**MEHR** the zarih committee's spokesman, 26 Nov 2012, https://www.mehrnews.com/news/1751325/ · **TAB** https://www.tabnak.ir/fa/news/285822/ · **AFT** https://aftabnews.ir/fa/news/178054/ · **ENT** https://www.entekhab.ir/fa/amp/news/91537 ·
**ASR** https://www.asriran.com/fa/news/512876/ · **KAF** Oct 2012, https://forums.alkafeel.net/node/46425 ·
**KHO** https://www.khabaronline.ir/news/1657343 · **MSH** https://www.mashreghnews.ir/news/ + 370904, 422620, 571191, 730664 · **SNN** https://snn.ir/fa/news/698302/ ·
**ALM** https://www.almerja.com/more.php?idm= + the number given · **IH** https://imamhussain.org/arabic/ + the number given ·
**HAJ** https://hajj.ir:443/fa/117098 · **AHL** https://wiki.ahlolbait.com/حرم_امام_حسین_علیه_السلام · **BLG** https://montazerinvaliasr.blogfa.com/post/300

### 1. Building and riwaqs
| fact | value | grade | source |
|---|---|---|---|
| Whole precinct | 125 × 95 m; long side north-south | A | ANS; direction from AHL |
| Sanctuary block (hadra) | 55 × 45 m, outer walls 12 m high | A | ANS; AHL also has 12 m |
| Sanctuary area | 3850 m² | A | WS. **Contradicts** 55 × 45 = 2475 m²; AHL's "385 m²" looks like a misprint. Trust 55 × 45 until a plan is seen |
| Riwaqs, width | 5 m each | A | ANS, WS, KTH, WAR (probably one origin) |
| Riwaqs, length | north and south 40 m, east and west 45 m, "about" | A | same |
| Riwaqs, area together | 600 m² | A | WS, WAR. **Contradicts** 5 m × 170 m = 850 m² (less when corners are counted once) |
| Riwaqs, ceiling | 12 m | A | ANS, WS. Equal to the outer wall's height, so probably not a clear inside height: check |
| Marble dado | to 2 m, same white marble as the floor | A | ANS, WS, BLG ("about 2 m"); AHL says 3 m for an older facing. Trust 2 m |
| Above the dado | crystal and small mirror pieces, walls and ceilings | A | ANS, WS |
| Doors from the riwaqs to the courtyard | 8 | A | ANS; WS's lists of names differ (section 6) |
| Gold iwan before the south riwaq | 36 × 10 m, 15 m high (another worker's area) | A | ANS, KTH |
| Floor work, 2010-11 | 1.30 m dug out under riwaqs and round the zarih; 30 cm cobbles; air channel 40 × 40 cm all round the walls, led to the roof; water stood at 1.60 m | A | ASR |

### 2. Tomb chamber, piers and dome
| fact | value | grade | source |
|---|---|---|---|
| Tomb chamber | 14 × 9.73 m (which side is which is not said) | A | ANS |
| Piers under the dome, before the work | four, rectangular, 3.50 × 2.50 m | A | ANS (= 35 m² together); KHO says about 25 m² together |
| Material of the old piers | old square brick and lime | A | ALM 100254 |
| Gap zarih to pier, before | 1.70 m | A | MSH 571191, 730664, KHO; ALM 110255 "under 2 m"; MSH 422620 "1.5 m", but between piers and side walls |
| Gap zarih to pier, now | 4 m or a little more | A | ALM 110255, MSH, KHO. SNN says 1.5 m gained a side, IH 10033 says 3 m |
| Pier reduction | about 2 m off each pier's width (ALM 100254); up to 60 % of their footprint (KHO); 80 m² gained round the zarih (KHO, more than the old piers' whole footprint: doubtful) | A | as named |
| Number of piers now | four thinned piers (ALM 80842, 110255, 121927, KHO); "eight smaller ones instead of four" is the early plan (MSH 370904) | A | **contradiction**: settle on the panoramas. Trust four |
| Other columns | columns 60-80 cm thick between the Ras al-Husayn place and the men's mosque: to be thinned or removed | A | ALM 80842 |
| New structure | reinforced concrete round each pier and under the inner domes, slab 20-30 cm; foundations dug 3 m below the floor | A | ALM 80842, KHO |
| Finish of the new piers | marble facing | A | ALM 110255 |
| Mirror work of the dome, renewed | about 700 m², finished with the four piers | A | ALM 121927 |
| Dome (old), top above the sanctuary floor | 29.36 m | A | ANS. Others: 27 m; 37 m "from the ground"; 25 m (new 32 less 7). Trust ANS, the only detailed one |
| Drum (old) | 6 m high, 11.39 m across, 12 pointed windows 1.30 m wide, 1.25 m between | A | ANS. Check: 12 × 2.55 = 30.6 m, against a circumference of 35.8 m: gaps probably wider |
| Dome (old), widest | 12.22 m | A | ANS; ALM 112822 says 9 m (perhaps inside) |
| Inside of the dome | patterns in crystal and small mirrors | A | ANS |
| New outer dome, planned over the old | top 32 m, 7-7.5 m above the old, 1 m below the minarets (33 m); 13 m across (ALM 112822) or about 17 m (SNN, MSH, KHO); shell 21-21.5 m high | A | ALM 112851, 112822, SNN, KHO |
| New dome from inside | the old dome stays beneath it | A | KHO, ASR, SNN: the inside view should be the old dome with new mirror work |

Not found: clear height under the dome, squinches or pendentives, the chandelier's size (its look: section 3, seen in the panorama).

### 3. The zarih (unveiled 5 March 2013)
| fact | value | grade | source |
|---|---|---|---|
| Size | 7.34 × 5.04 m, 4.49 m high | A | TAB, AFT |
| Plan area | 22.86 m² (TAB; AFT's "86/22" is the same figure turned round); 33.86 m² (KAF); about 34 m² (BLG); ENT gives 22.86 as a length in metres | A | **contradiction**; 7.34 × 5.04 is 37.0 m² for the enclosing rectangle, so 33.86 m² fits a rectangle with two corners cut out; 22.86 m² does not fit well |
| Windows | 20 in all (per side: not found) | A | TAB, AFT, ENT, KAF, BLG |
| Shape | six corners: the extra ones for Ali al-Akbar's tomb at the feet | A | TAB |
| Against the old one | same plan, taller | A | KAF, MEHR; old one 5 × 4 × 3.5 m in ANS |
| Weight | 12 t | A | ENT, KAF |
| Silver | 4.5 t (TAB, ENT), 4600 kg (MEHR), 5100 kg (AFT), "two tonnes" (AFT too) | A | trust MEHR |
| Gold | 118.65 kg (MEHR), about 120 kg | A | 18 carat (AFT, ENT) |
| Copper | 600 kg (TAB); 2 t (ENT) | A | disagree |
| Wood | Burmese teak, 5.5 t (5.35 t in one summary) | A | TAB, AFT |
| Corners | eight posts at each corner, teak, 20 cm square, in steel shoes 20 cm high | A | ASR |
| Gilding | copper gilded 20 microns within reach of hands, 10 elsewhere | A | ASR |
| Silver sheets, balls and tubes | sheets up to 4 mm with raised flowers; balls and tubes solid | A | MEHR |
| Over the grave, inside | wooden box inlaid with ivory, a glass box round it, then the grille | A | WS, KTH; may describe the old state |

Not found in texts: windows per side, crown, corner columns. The old zarih went to the shrine's museum (KAF).

#### Seen in the panorama hi01-hi06 (ordinary days, about spring 2020, by the tour's scene id)
| fact | value | grade | source |
|---|---|---|---|
| Zarih, long side in view | 5 windows of silver grille under lobed pointed arches, gilded medallion over each; the narrower Ali al-Akbar part steps back at its right end | C (seen) | hi01 |
| Zarih, top | relief silver frieze with gilded cartouches between gold bands, gold cornice, stepped gold roof; flower urns on the roof | C (seen) | hi01 |
| Zarih, foot and light | white stone plinth on a green-veined onyx border in the floor; green light behind the grille | C (seen) | hi01 |
| Screen beside the zarih | yellow-green panels with round medallions in dark frames; perhaps divides men and women: open | C (seen) | hi02 (left edge) |
| Piers | green onyx with gold-brown veins, moulded base and corner shafts, a second band of blue-green veined slabs above. **Grey sheeting covers the upper parts and hangs as a canopy**: a work state, not the finished building | C (seen) | hi02, hi04 |
| Slim square column | the same green onyx, carved upper part | C (seen) | hi03 |
| Walls beyond | onyx dado with bookcases let in, navy band of white Thuluth with yellow Kufic over it, mirror work above. ANS's white dado is therefore older or elsewhere | C (seen) | hi02, hi03 |
| Floor | white, faintly green or honey-veined rectangular slabs in staggered rows; no carpet here | C (seen) | hi06 |
| Ceiling beside the dome | rectangular vault of faceted mirror work, stepped mirror frames, navy inscription band round it | C (seen) | hi05 |
| Dome inside | white and silver mirror work with small coloured motifs, a ring of small dark dots at the foot of the drum, arched windows with green-lit lattices in gold frames, inscription band above them | C (seen) | hi05 |
| Chandelier | one very large crystal chandelier under the dome, warm white; others in the neighbouring bays | C (seen) | hi05, hi02 |

The bands' texts were not read: unconfirmed.

### 4. The other tombs
| fact | value | grade | source |
|---|---|---|---|
| Martyrs: position | east of the zarih; one window to the chamber with their names above, one newer to the south riwaq, right of the Qibla door | A | WS, WAR, KTH, ANS |
| Martyrs: old silver window | 2.60 × 1.40 m | A | ANS |
| Martyrs: new grille (2018 reports) | about 4 t; gold 9 kg of 18 carat, silver 804 kg, teak 2 t, copper 200 kg, stainless steel 300 kg; sizes close to the old one | A | ALM 112648 |
| Martyrs: plate above | 5.20 m long, 42 cm high, gilded copper, turquoise enamel in the middle with part of the martyrs' ziyara | A | IH 35233 |
| Habib: position | west end of the south riwaq | A | ANS |
| Habib: new zarih (unveiled Dec 2018) | silver 822 kg, gold 3 kg (3.5 in a summary), copper 500 kg, steel 380 kg, teak 12 m³ | A | IH 4296 |
| Habib: size | 2.70 long × 1.90 wide × 2.70 m high | A, summary only | a holykarbala.net page (URL in the last section); old or new zarih not said |
| Habib: plates above | 4 gilded copper plates of the same kind as the martyrs' | A | IH 35233 |
| Ibrahim al-Mujab: position | north part of the west riwaq | A | ANS |
| Ibrahim al-Mujab: new zarih | 2.50 long × 1.75 wide × 3.25 m high, about 7 t; silver 1150 kg, gold 4 kg, copper 400 kg, wood 5 m³; plants carved in the wooden dome, with Quran texts | A | https://mail.almerja.com/reading.php?idm=18720 |
| Al-madhbah | south-west of the riwaq: a room with a silver door, white marble floor, a cellar with its own silver door, a window to the courtyard | A | WS, KTH |
| Al-madhbah: distance | a few metres from Habib's zarih, at its west corner; Habib about 15 m south-west of the tomb | A | first part summary only; second KTH |

### 5. Layout in words
Chamber in the middle, zarih under the dome between the four piers, a ring of four riwaqs round it:
- **South (qibla)**: riwaq of Habib. Main door ("golden door") in the middle, to the gold iwan. Habib's zarih at the west
  end, the martyrs' newer window to the right of the Qibla door; al-madhbah beyond, to the south-west.
- **West**: riwaq of Ibrahim al-Mujab, his zarih in its northern part; it runs to al-madhbah (HAJ). On the head side of the
  tomb: the Ras al-Husayn place and the men's mosque are near here (exact position open).
- **East**: riwaq of the jurists, at the feet, scholars' graves.
- **North**: riwaq of the kings (al-Shah), Qajar graves, laid out like a mosque; the mosque of Imran ibn Shahin is named beside it.

HAJ: the riwaq of Habib runs from his tomb to the martyrs'. Men's and women's sides, the walking route from each gate and
the riwaq doors' positions: not found. No SVG plan was drawn: without a scaled plan it would be a guess.

### 6. Doors
Inner doors named in WS: Qibla, Ali al-Akbar, al-Karama, al-Nasiri, Ibrahim al-Mujab, Ras al-Husayn, Habib ibn Mazahir. A
second list has Sahib al-Zaman and leaves out al-Nasiri. Positions not given. Eleven gold doors were made in Iran (ASR).

### 7. Materials, night, Muharram
- Floors white marble (ANS; WS calls it Italian); star patterns in inlaid stone at doorways, and an inscription course and
  mosaic tile over the wall stone, from the works before 2011 (ASR). BLG: Quran verses in tile in chamber and riwaqs.
- Carpets, clocks, vents, light by day and night, Muharram dress: no source read yet (bookcases and lamps: only what hi01-hi06 show). The Ashura
  tour (August 2021) and the ordinary tour (2020) should show the difference.

### 8. Present state
- Zarih 2013; floors 2010-11; pier work began 4 May 2015 at the pier beside Habib's tomb (MSH 422620); all four piers
  and the dome's mirror work reported finished (ALM 121927, undated); Habib and the martyrs' grilles 2018.
- Whether the new outer dome is now in place was **not confirmed**.

### 9. Inscriptions
On the zarih, according to MEHR (that they are there is stated; which band carries which is not known):
- whole suras: al-Fajr (89), al-Insan (76), al-Kawthar (108);
- verses, or parts of them: 17:33, 33:33, 2:186, 4:73, 16:32, 13:24, 15:46. Take the text from Tanzil, not from the news page;
- the names of the Fourteen, twice; Ali al-Akbar and Ali al-Asghar; a poem of al-Sharif al-Radi (which lines: unconfirmed);
  20 greetings from the Ziyarat al-Nahiya on the curve of the roof (which ones: unconfirmed).

Habib's zarih: verses of Surat al-Nur (which: unconfirmed) and sayings (IH 4296). Martyrs' plate: part of their ziyara
(text unconfirmed). Drum outside: Quran in white on dark blue (ANS, verses unconfirmed). Western outer window: a
craftsman's signature dated 1296 AH (AHL).

### 10. Rooms not seen
- Museum: a new one planned with four floors and 17,000 m², the old zarih hung between floors (ALM 71564). It has its own
  official 360 tour (URL below).
- Library: right of the entrance at Bab al-Qibla, founded 1979 (WS). Basements: only the cellar of al-madhbah (WS).

### 11. Official 360 tours: the best source, one of 18 saved
Index https://app.imamhussain.org/tours/ ; scene lists are JSON at `/tour/db.php`, `/tours/ashura/db.php`,
`/tours/arbaeen/db.php`. Cube faces of 2560 px as 3 × 3 tiles: `<scene folder>/pc/<f r b l u d>/l3/<row>/l3_<face>_<row>_<col>.jpg`
(the scene folder is the one holding `scene.php`; the first scene's 54 tiles were fetched). Hotspots carry directions to the neighbouring
scenes, which should help place the cameras. `tools/pano.py` fetches, stitches and cuts normal views; the stitched faces join
from front to right to back and the writing is not mirrored; the `equi` and `view` steps are **not tested**.
Titles come from the tour; only "the zarih" of the ordinary tour has been opened (hi01-hi06); all the others are not checked yet. Dates are read from the scene ids and are approximate.

| tour | interior scenes (id) |
|---|---|
| ordinary, about April-May 2020 | the zarih 5ea8474affd0e1b244a5bf89/1590326933 · al-madhbah 5ea82f80ffd0e1232ca5babf · Ibrahim al-Mujab 5ea82f6affd0e1252ca5bab2/1590330353 · Habib 5ea8475fffd0e1b344a5bff7/1590327431 · martyrs' window 5ec9dceaffd0e15970a5c508 · Habib from outside 5ec9dd18ffd0e1bd7fa5bb1c |
| Ashura, about August 2021 | zarih from the Qibla door side 611d53f2b95a3b610b2884c4 · zarih 611d5405e57e5132c9144705 · Ali al-Akbar side 611d5418739e0e04670f6c73 · martyrs 611d542b12fe0679e0664684 · Ras al-Sharif side 611d55537937a059195efff6 |
| Arbaeen, about October 2020 (**mixes both shrines**) | "the Husayni riwaq" 5f7b6478b6b1514381571f88 · al-madhbah window 5f7b648e2642d1431c311915 · near the martyrs 5f7b64a4da5fcc4b08386092 · sanctuary entrance 5f7b64f946e9f252360f12d8 · zarih 5f7b650eda5fcc4b08386093 · Habib 5f7b652204b50d6114686c73 · martyrs 5f7b653a04131b1ec201240f |

Folder bases: `/tour/uploads/vr/5ea19836ffd0e1755ea5ba04/pano/vtour/`, `/tours/ashura/uploads/vr/611d4e6fa8bf4176f97f5c39/pano/vtour/`,
`/tours/arbaeen/uploads/vr/5f7b5ea2f46ef3683d5de6a2/pano/vtour/`.

### Leads for others
- husayn-out, plaza: the same tours have the courtyard, the gates (Qibla, al-Shuhada, al-Salam, al-Sultaniyya, al-Zaynabiyya,
  al-Ras al-Sharif, Qadi al-Hajat) and the plaza by night. abbas: the Arbaeen tour has the tomb of al-Abbas, his courtyard and doors.
- husayn-out: ANS gives each gate's depth and width, the courtyard walls (11.30 m), its floor 2.30 m below the pavement, and
  the minarets (33 m high, 4 m across at the foot, 2.15 m above the gallery).

### 12. Second round, 22 Dec 2026: read from the tour's panoramas (hi07-hi56)
All 18 interior scenes were looked at (at 400 px a face); ten faces were opened at 950 px (hi11, 13, 15, 16, 21, 31, 39, 50,
10, 08). Counts C, from the photo named. **Compass**: worked out from the plan's known order (head to the west), good to about 10 degrees.

#### Position
| fact | value | grade | source |
|---|---|---|---|
| Directions in the pictures | hi01 looks north; in the west riwaq (hi10-hi14) east is yaw -62, south +28, north -152 | C | zarih's head end, screens, al-Mujab's tomb |
| Middle of the west riwaq to the zarih's head end | about 11.9 m (15.6 m to the zarih's middle) | C | hi10: the 5.04 m end fills 24 degrees |
| Camera of hi01 to the zarih's south face | about 3.7 m | C | hi01, by the 4.49 m height |
| Zarih's main body / Akbar part | about 5.6 / 1.7 m of the 7.34 m; the Akbar part about 3.2 m wide | C / D | hi01; the width is what makes the area 33.86 m2, which supports that figure against 22.86 |
| Doorway to the west courtyard | opposite the chamber's wide opening to the west riwaq | C | hi10, hi12 |
| Martyrs' zarih | north side of the south riwaq, east of the main door | C | hi20, hi21, hi44 |
| Habib | south of the head-side pier, seen from the chamber through a low onyx-ceiled passage | C | hi16, hi50 |
| Screens | metal frames with yellow-green panels run from the zarih to the north-west and east, and close the west riwaq's south end; women pray behind them: a crowd in black is seen over the top | C | hi32, hi39, hi11 |

#### Zarih windows (20 in all)
South side 5, plus 1 on the Akbar part (hi31, hi01); head end 4 (hi39, hi10). By symmetry 5 + 1 on the north: 16. The other 4 belong to the
foot end and the steps: **not seen**. Each: lobed pointed arch, silver balls and tubes, diamond gold medallion over it, silver
colonnettes between; above: gold inscription band, silver frieze, gold cornice with a second inscription, stepped gold roof.
Two urns are seen on the main roof and one or more on the Akbar part (hi31).

#### Martyrs' zarih (hi21, hi35, hi54)
5 windows across the front (hi20-hi22); silver pointed arches, green light in the arch heads (red in Muharram), oblong dark-red
inscription cartouches on a gold frieze, two gold cornices, a dark green gilt band, and a small gold plate that reads «السلام على شهداء الطف». Green onyx plinth.
#### Habib's zarih (hi50; Arbaeen dress)
Silver body, bulging gold cornice, narrow violet-blue inscription band, corner urns in gold, a row of round gold and blue medallions along
the top; at least 3 windows on a side. Low ceiling of grey-veined slabs with round spot lamps round it.
#### Ibrahim al-Mujab's zarih
In the tour only far off (hi13): gold roof, at the north end of the west riwaq. While being built: hi66.
#### Al-madhbah, courtyard window (hi09)
One wide silver window of **4 arches**, red light behind, gilded head with violet cartouches, in green onyx
under polychrome tile (over it a turquoise lattice strip); red script on the stone either side. Floor: white slabs with green interlaced lines. The room itself: no picture.

#### West riwaq (hi10-hi14): the clearest
- Dado green onyx with honey veins, to well over twice a standing man's height: 3.4 m (measured in section 14), in two zones parted by a half-round moulding; corner shafts
  turned and twisted. (C, by eye beside people in hi13.) The texts' "2 m of white marble" is out of date.
- Navy tile band with white Thuluth and small gold Kufic; over it a white moulded cornice, then mirror work to the crown.
- Mirror vaults in a row of bays on pointed arches; at least 2 large gilt crystal chandeliers in line; black or red lined oculi between.
- Floor white slabs in staggered rows, green onyx border and thresholds; no carpet in 2020. Bookcases let into the dado, black marble-text plaques, wall clocks, cameras.
- Door: tall gilt leaves; its passage has a flat mirror ceiling with a dark pattern and one round chandelier.
#### South riwaq (hi20-hi24, hi34-hi37, hi42-hi45)
Same dado, but a **violet-blue printed cloth band** is hung over the frieze in some pictures; mirror vaults with blue tile-pattern medallions at the crowns; one main-door
leaf in relief gold with turquoise enamel bosses (hi42); two carved silver-panelled doors in an onyx wall beyond the martyrs (hi36); door passage with a
mirror ceiling patterned in blue and a lobed ring of lamps (hi23, hi53). Marble plaque with engraved text at the east end of the martyrs' grille (hi36). Beyond it the riwaq runs on to a second door, with 4 or more screens along its north side.
#### Chamber
Faceted mirror cells in stepped frames between the piers, long air vents over the frieze (hi19, hi46), clocks on the piers. Piers: green onyx with twisted corner shafts,
blue-green slabs above. **The canopies**: bare grey sheeting in 2020; in August 2021 their undersides are finished in mirror work with a round red-lit recess and a chandelier
(hi30, hi32, hi33), with plain white boards still below them. So the work was still going on in August 2021; the finish in December 2026 is in section 15.
#### East and north riwaqs
**No picture found in the tour.**

#### Light and Muharram dress
Ordinary: cold white light in the mirror work, warm crystal chandeliers, green behind the grilles. Ashura 2021 and Arbaeen 2020: red light behind the grilles and in the
dome, black cloth with gold and red embroidery over both zarih roofs, red patterned carpets (Ashura), bare floor (Arbaeen), black cloth on the courtyard columns.
Cloth in hi39 reads «السلام على الرأس المرفوع»; in hi31 «السلام على الشيب الخضيب» (read at 950 px; check at full size).
#### Wall band texts, partly read
hi10: «إنا نحن نحيي الموتى ونكتب ما قدموا وآثارهم» = Quran 36:12; hi21: «...في أعناقهم أغلالا فهي إلى الأذقان فهم مقمحون» = 36:8. hi11 fits 36:11. So the west riwaq's
chamber side, and the hung cloth by the martyrs, carry **Surat Ya-Sin** (the riwaq's other side: section 14). The gold Kufic line repeats «سبحان الله والحمد لله ولا إله إلا الله والله أكبر».

#### Photo galleries (hi57-hi66, seen at 400 px)
- Habib's zarih (hi57-hi62, about May 2022): from the bottom, silver with round bosses, a swelling gold cornice, a blue band with raised gold script, a gold crown with round
  blue medallions and a green enamel cartouche in the middle of a side, gold urns at the corners, a second smaller crown tier above.
- Martyrs' zarih (hi63, hi64): exactly **5 windows** across the front, lobed openings in pointed silver frames; four dark-red cartouches are seen in hi63.
- Ibrahim al-Mujab's zarih (hi66): teak frame faced with silver; 2 lobed arches on the short side, 3 on the long one (opened, 900 px), so 10 if the other sides match; stands on white stone blocks beside a green onyx wall.
- hi64 is reduced from 5609 to 3200 px.
- Dome (hi65): pale mirror work, arched windows in gold frames, a ring of small round lamps at the foot (the "dark dots" of hi05), inscription ring above.
- Looked at and not saved: https://imamhussain.org/english/21967 shows the **courtyard** being carpeted in red (a lead for husayn-out), and /arabic/4296 shows mostly the ceremony.

#### plan.svg (the first sketch; replaced, see section 13)
A sketch in metres, north up. Zarih and gold iwan have published sizes; the west riwaq's distance is C; the piers, the north-south position of the riwaqs (taken
symmetrical), the doors and the three small tombs are D.

### 13. Third round: the plan from bearings (replaces the layout guesses of section 12)
Frame: metres, origin = middle of the zarih's 7.34 x 5.04 m rectangle, +x east (feet), +y north. Four panoramas were unrolled with a yaw ruler; the scale comes from
the zarih's published size, the camera height from where its plinth meets the floor, other distances from floor contact lines. All grade C.
Check: the south-west pier's outer north corner comes out at (-7.06, -3.48) from hi01-06 and (-6.76, -3.47) from hi15-19, on separate cameras: 0.3 m apart. The published
zarih height comes back as 4.4-4.5 m from two cameras, and the west riwaq's width as 5.1-5.4 m against the published 5 m.

| thing | value | grade | source |
|---|---|---|---|
| Cameras | hi01-06 (-0.95, -5.7), eye 1.1 m, north = yaw 0; hi10-14 (-14.8, 0), eye 1.4 m, east = yaw -62; hi15-19 (-8.55, 0), eye 1.05 m, east = yaw -35; hi20-24 (8, -10.3), eye 1.6 m, north = yaw 20 | C | this section |
| Zarih's parts | main body about 5.9 m, Akbar part about 1.5 m long, set in about 0.9 m a side (assumed; it fits the 33.86 m2 area) | C / D | hi01 |
| South-west pier | a five-sided block, inner corner cut off: (-6.9,-3.5) (-5.0,-4.1) (-4.3,-6.0) (-4.5,-8.5) (-7.0,-6.1) | C | hi01-06, hi15-19 |
| South-east pier | west corner (1.9,-6.4), north end (3.9,-4.8), south end (1.4,-8.0) | C | hi01-06 |
| Middle line of the piers | x = -1.2, near the middle of the main body, not of the whole zarih | C | from the two above |
| North piers | drawn as mirror images. The north-west one is confirmed by bearing: in the Ashura scene of hi38-41 (camera about (-9.8, 0), 6 m from the zarih's head) its inner corner stands 55 degrees north of east, the south-west one's 51 degrees south; the plan's south-west corner gives 50 | C (north-west), D (north-east) | hi38, hi39 |
| Clear way, zarih to pier | about 1.8-2 m at the nearest corners, over 3 m at mid-side; the published "4 m" fits no corner distance | C | |
| Slim square column | about 0.5 m, at (-1, -7.1), on the south riwaq's north edge | C | hi03 |
| South riwaq | its south wall at y = -11.8; the main door near x = -2.4 | C | hi03 |
| Habib's zarih | north face at (-8.4, -8.2), 2.5 m wide in view with 3 windows: fits the 2.70 m length | C | hi16 |
| Martyrs' zarih | front about 5.2 m long at y = -6.8, x 5.5 to 10.7 | C | hi20-22, scaled by the 5.20 m plate |
| West riwaq | x -17.7 to -12.3; opening to the chamber 5.8 m wide through a wall 1.75 m thick | C | hi10 |
| West door | passage 3.4 m wide, about 3 m deep, on the zarih's axis | C | hi12 |
| Screens in the west riwaq | y = -8.2, four panels, wall to wall | C | hi11 |
| Ibrahim al-Mujab's zarih | about 22 m north of the zarih's axis | C, 2 m | hi13, by its 3.25 m height |
| **The zarih is not in the middle, north to south** | 11.8 m to the south wall, over 22 m to the north | C | follows from the above; the north riwaq is then about y = 25-30 if the west riwaq is 45 m long (D) |
| East riwaq | the door at the south riwaq's east end is about x = 18; the riwaq itself not seen | C / D | hi22 |

#### Al-madhbah inside (text only)
A door on the left of the south-west riwaq, a narrow passage, then a room of 9 m2 with mirror work on the walls and some paintings; a door there leads down to a deeper place.
In the cellar a marble block half a metre high, shaped like a grave; usually shut. (A) https://ar.wikishia.net/view/مذبح_الإمام_الحسين (the page warns that it is poorly sourced)
#### South riwaq, dates
Mirror work, moulded plaster, light and cooling between Habib's zarih and Bab Ali al-Akbar were finished and marble was to follow (A, undated) https://www.almerja.com/more.php?idm=85549

### 14. Close looks (opened at 900-2000 px), all grade C unless said
#### Zarih, south side (hi01)
- From the floor up: green onyx border in the floor; moulded white marble plinth; 5 windows between 6 round, scaled silver colonnettes on vase-shaped feet; a silver
  strip of small gold-lettered plates over the capitals; a gold band of verses in panels; a wide concave silver frieze of thick flowers with gold cartouches (one long one in
  the middle, small ones either side); a flat gold cornice inscription; the roof: a bulging gold course with green enamelled leaf cartouches, a leaf course, a flat inscription course.
- Window: a many-lobed head ending in an ogee point with a small flower hanging in it; scrolled silver brackets at a third of its height; a mountain-shaped relief panel in its foot.
  Grille of round knobs and turned bars with eight-sided holes, about 13-14 holes across; a yellowish strip shows behind at mid-height. In each spandrel: a gold diamond with a small
  inner diamond (names); a small gold leaf medallion on each colonnette head.
- Silver is dark in the hollows, not bright. Urns: gold cups with green enamel lettering, artificial flowers in them.
- Read: the long frieze cartouche is **Quran 17:33** (from «ومن قتل مظلوما» on, as the maker's spokesman said). The cornice carries sayings on Husayn, with «مصباح الهدى وسفينة النجاة» legible
  in part: take no text from here without a second source.
#### Martyrs' zarih (hi64)
- 5 pointed silver arches, 6 flat pilasters each in panels; 7-lobed openings; bright, almost white silver; a small gold «الله»-like medallion in each spandrel (2 per arch, not confirmed).
  About 10 holes across and 20 high in a grille. Moulded onyx plinth.
- Gold top: 5 dark-brown/violet enamel cartouches (greetings beginning «السلام عليكم يا أنصار», ends not confirmed); a deep concave gold course; a dark green strip in gold script =
  **Quran 33:22-23** («ولما رأى المؤمنون الأحزاب» to «وما بدلوا تبديلا»). hi63 shows a later extra green cartouche above.
#### Habib's zarih (hi57, hi58, about May 2022)
- Silver frieze with 4 round flower bosses (gold names) on the side in view; a swelling gold course; violet-blue band, gold script = **Quran 24:35** (part read: from the niche and lamp to
  «لا شرقية ولا غربية»); gold tier with 4 oval blue medallions, green cartouche «السلام عليك يا حبيب بن مظاهر الأسدي», 4 more medallions; second blue band = **Surat al-A'la, 87:1-5** at least; top row of
  8 oval medallions. Gold urns at the corners of both tiers. Behind: a mirror arch edged in deep blue glass.
#### Dome from inside (hi05, hi65)
- Silver-white mirror mosaic so fine it reads as grain; about 10 small dark round calligraphic medallions in a ring round a many-pointed central rosette with a gold boss.
- Arched windows in gold-orange frames with script-like lattice, green or white glass; under them a wide grey-on-white inscription band, above them a narrower one. The windows' number is
  hidden by the chandelier (text: 12). At the dome's foot a ring of round mirror-framed lamps with dark centres. Chandelier: warm crystal, many tiers, wide enough to hide a third of the dome from below.
- Before the dome, on the south: a rectangular vault of big fan-shaped mirror facets inside two stepped frames, under a navy band.
#### West riwaq (hi12, hi13)
- Heights from the camera's 1.4 m: onyx lower zone to **2.45 m** (round moulding), a paler carved zone (shallow arabesques, calligraphic roundels) to **3.4 m**, tile band to about **4.4 m**; mirror cornice above.
  This corrects section 12's "3.5-4 m".
- Lower zone: three rows of upright slabs, honey and rust veins; corner shafts with twisted flutes on a ball-and-vase foot. Shallow pilasters mark the bays and the band breaks round them.
- Tile band: navy, white Thuluth, turquoise and ochre leaf scrolls, thin gold Kufic above, chain border in ochre.
- **Texts**: chamber side = Ya-Sin (36:12, hi10); courtyard side = **Surat al-Fath**, 48:16-17 read over the gold door (hi12, hi13). Section 12 gave Ya-Sin for the whole riwaq: wrong.
- Door passage ceiling: large mirror facets, blue glass vine lines, one shallow bowl-shaped crystal lamp, 4 or more round flush lamps. Two carved silver doors: one near the screens, marked for
  religious questions, men's section; more on the right-hand wall towards al-Mujab.
- Vaults: ribs edged in blue, small hanging red and green glass buds round the oculus. Two gilt candle-type chandeliers and one or two crystal ones in line.
- A dark patterned roundel in the floor before al-Mujab's zarih.
#### Al-madhbah inside (hi67)
- The same window as hi09 from the room side: silver, 4 arches, gold head panel with 3 pale blue cartouches; walls and floor of strongly rust-veined onyx; a mirror-work ceiling of diamond facets on a small scale, with a
  flower in dark glass; two small crystal wall lamps, a wall fan; three dark red bird shapes above the window. A shiny strip runs from the window towards the viewer (glass or a ledge: open). Strong red light on one side.
- Its place is known by the caption and by the matching 4-arch window, not independently. An older text gives a silver-gilt chest in the cellar's north-east corner and white marble all round (hi67's page). hi68 and hi69 show older or unconfirmed states: do not build from them.
#### North and east sides
- North of the chamber are the **men's mosque and women's mosque** (A, https://imamhussain.org/english/23784); mirror work there and round the martyrs finished about late 2018 in raised plaster and mirror with hidden lights (hi71, hi72).
  hi71: a pointed panel with raised star bars, eight-pointed and oblong openings for lamps.
- Seen over the screens (hi32, hi48 and hi74): the women's side has the same onyx dado, bookcases, square onyx columns, blue inscription bands and mirror vaults, with the same red carpets in Muharram.
- In hi74 four screens close the aisle north-west of the zarih (Arbaeen 2020). At Ashura 2021 the same aisle was open and full of men (hi38), and the screens stood only between pier and zarih: **the partition moves**; the band above them ends a Ya-Sin passage with «صدق الله العلي العظيم».
- No photo named as the riwaq of the kings or of the jurists was found.
#### Screens (hi11)
Steel posts with ball tops, a dark flower-scroll frame, yellow-green lit-looking panel with a lobed arch, a grey 24-point-like rosette with a small shrine picture near the top and a brown one lower down. Taller than a man, not quite 2.5 m (D).

#### Close ornaments (hi75-hi80)
- **Al-Mujab's zarih** (hi75): a long dark blue enamel cartouche, white script, pink and blue flowers, in a gold lobed frame: «السلام على السيد إبراهيم المجاب بن السيد محمد العابد بن الإمام موسى الكاظم
  (عليه السلام)»; gold cornice of large relief blossoms between two raised inscription courses (texts not read).
- **Habib's silver bosses** (hi76, hi77): an eight-pointed star of double beaded ribbon filled with flowers, a rope-edged ring, a gold disc with a raised name of one of the Fourteen.
- **A door or panel, place unknown** (hi78, hi79; not the main door, see section 15): cast gold rose scrolls standing off a grey-blue or dark green ground; gold-framed lozenge cartouches in navy enamel, white script: Quran 42:23 and 33:33, in part.
- **Another gold leaf** (hi80): all gold, chased palmettes in lozenges, blue 16-lobed medallion with small pink flowers.
- Mislabelled on Commons: "Inside the Imam Husayn Shrine.jpg" (2019) shows a zarih with 3 windows in a gold front; this shrine's has 4 or 5 in silver, so it is probably al-Abbas's (lead for abbas). "Zarih of Husain,Karbala.jpg" is from June 2010, before today's zarih.

### 15. The newest state: December 2026 (hi81-hi85, the shrine's report dated about 20 Dec 2026; opened at 1000 px)
- **Piers and canopies are finished**: in hi82 the pier corners by the zarih's head end carry the navy band with white Thuluth and gold Kufic, with faceted mirror work above and below it, and a
  smooth mirrored underside. No grey sheeting or white boards are in view. Build this, not the 2020-21 state. The onyx part of the piers is out of frame.
- Dome: the same mirror dome as in 2020 (hi05), so the old inner dome is still what one sees. Four windows are in view with the chandelier covering the rest; green light in them; the ring of round
  lamps at its foot. The chandelier is a wide flat-topped bowl of many candle tiers, warm. The new outer dome cannot be judged from here.
- Zarih: 5 windows and the Akbar part's 1 on the side in hi81, 4 at the head end (hi82): the counts of section 12 hold. Bright green light behind all grilles. For this feast (births of Imam Ali and Imam
  al-Jawad) a low hedge of white and red flowers stands on the cornice, orchids in the urns, no cloth on the roof. At least 4 urns: two or more on the main roof, two on the lower Akbar roof.
- Urns (hi84): gold, a pointed panel of raised gold letters over lit green enamel, a turned foot.
- Lighting: warm gold light under the dome and cool white round it; both together in one view.
- Main door (hi83): two leaves, each a chased gold field with 3 large medallions in a column (turquoise enamel oval, silver-white round, turquoise oval) and small drop-shaped plates between, a border of dark blue
  panels with gold script, long gold pull handles. Patterned blue carpet in the passage. So hi78 and hi79 are **not** this door (section 14 is wrong there): their place in the shrine is unknown.
- Screen by the head end is still there: yellow-green panel, brown scroll border, round rosette (hi82, left).

### Where to go on
Not covered, by the brief's checklist (after three rounds):
1. A surveyed plan. plan.svg is now from bearings: good near the zarih, weak in the north and east. Route from each gate; fixed men's and women's limits (the screens move).
2. Zarih: the foot end's windows, the inside, texts of most bands.
3. Dome: number of windows by count, clear height, the squinches; the finished piers below the band; the new outer dome.
4. Al-madhbah: the cellar today, the silver door, the room's exact place.
5. East riwaq (jurists) and north riwaq (kings), men's and women's mosques: only glimpses and two mirror close-ups.
6. Daylight against night light. No picture tells the hour.
7. Exact texts beyond those confirmed in sections 12 and 14.
8. Museum, library.
9. Images: 85 saved (57 cube faces from the official tour, 28 photos from five sites).

Good pages not yet used (the shrine's photo reports, https://imamhussain.org/arabic/inpictures, are the best source for the present state: look for more like /54891):
- https://imamhussain.org/english/21967 (gallery "how the shrine now looks from inside", 15 Sep 2018, 7 full-size images listed) and
  https://imamhussain.org/english/22144 (at least 14 images, subject not checked)
- https://imamhussain.org/arabic/4261 , /4296 , /35233 (Habib and the martyrs), /40214 (description of the sanctuary's history), https://sadda.alkafeel.net/arts/565
- https://www.almerja.com/more.php?idm=112650 (photos of the martyrs' grille), ?idm=121927 (mirror work)
- https://imamhussain.org/arabic/inpictures (all photo reports)
- https://app.imamhussain.org/tours/imam-hussain-museum/ (museum tour)
- https://commons.wikimedia.org/wiki/Category:Imam_Husayn_Shrine
- https://amenin.co/blog/imam-hossein-ghatlagah-location (al-madhbah, old and new photos)
- https://arbaeeni.com/%D8%A2%D8%B4%D9%86%D8%A7%DB%8C%DB%8C-%D8%A8%D8%A7-%D8%AD%D8%B1%D9%85-%D9%85%D8%B7%D9%87%D8%B1-%D8%A7%D9%85%D8%A7%D9%85-%D8%AD%D8%B3%DB%8C%D9%86-%D8%B9/ (guide; gave no text to a simple fetch)
- https://holykarbala.net/v2/index.php/ar/%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8%D8%A9-%D8%A7%D9%84%D8%A7%D8%B3%D9%84%D8%A7%D9%85%D9%8A%D8%A9/%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE/page/925 (Habib's tomb: read the sizes at the source)

### 16. The plan used for the court (build round 7, 22 Dec 2026)
Frame: u to the building's east, v to its south, turned 12.64 degrees from the map, origin under the gold dome; heights over the court's floor. Code: `src/scenes/bayn-al-haramayn/husayn-inside/plan.js`.
| thing | value | grade | from |
|---|---|---|---|
| Court roof's outline | an exact rectangle of 86.3 x 94.8 m in this frame, u -41.2 to 45.1, v -47.4 to 47.4 | B | OSM way 988121281 |
| Faces of the outer arcades | 2 m outside it: 90.3 x 98.8 m | assumed | then court less block and tarma = about 6000 m2, the published figure; the width of ho98 (23-27 m with people for scale, 23.4 built) |
| Aisles' middle lines | u 33 and -33, v -39.5 and 37.5 | B | the 14 white roof domes stand in four straight lines |
| Sanctuary block with tarma | u -21.8 to 19.3, v -29.8 to 26: 41 x 56 m (published 45 x 55) | C | the opening in the roof on ho102, 41 m wide, scaled by the minarets' distance; the aisles' middle lines |
| Axis of iwan, minarets, Bab al-Qibla | u -1.25 | C | middle of the minarets |
| Floor under the plaza | 1.75 m | C | about ten risers on ho143, ho140; the old text's 2.30 m would need thirteen |
| Ceiling / tarma wall / middle block | 11.6 / 8.3 / 10.6 m | C, 10 % | ho13, ho71 (straight on), ho97 with people; the roof's height |
| Column heads / small arches / middle arch | 5.6 / 7.0 / 8.75 m | C, 10 % | same |
| Tarma's rhythm from the axis | middle arch 6.3 m, a pair of columns, 3 arches 2.47 m apart, a pair, 2 arches, one column | C | ho13, ho71; adds up to 17.8 m, half of the published 36 |
| Iwan bays | about 4.7 m; platform 1.0, lower arch to 6.5, ledge 8.0, upper arch 8.2-10.7 | C | ho96, ho97 |
| Terrace over the tarma | open towards the sanctuary's sunken roof, gilt columns, glass | C | ho13, ho71, ho94, ho99 |
Corrects section 13: the north wall of the block is nearer the dome than drawn there (v -30, not -38), if the north aisle is centred on its three domes.

### 17. The plan used for the rooms (build round 7, 22 Dec 2026)
Same frame as section 16; section 13's own frame (origin at the zarih's middle) sits at u +1.2, v 0: then the dome's centre, the piers' middle line (x -1.2) and the main door (x -2.4, the iwan's axis) fall where they belong. Code: `husayn-inside/rooms.js`.
| thing | value | grade | from |
|---|---|---|---|
| Tarma's back wall, corrects section 16 | v 19, not 16: the tarma is 7 m deep, with the gold iwan (3.6 m) about the published 10 m | C | the minarets' feet are half-round piers that stand out of that wall (hi09); between iwan and south riwaq there must be room for the door's passage (hi23), here 2.6 m |
| Al-Madhbah's window | on the tarma's back wall, between the west minaret's pier and the west end | C | hi09 shows wall, window, concave corner, round pier in this order |
| South riwaq / west riwaq | v 6.8-11.8 / u -16.5 to -11.1 | C | section 13 |
| East riwaq | u 13.3-18.3 | D | section 13's door at x 18 falls on the block's east face |
| North riwaq, hall between it and the chamber | v -28.3 to -23.3; v -21.7 to -8.4 | assumed | what is left inside the block; the mosques are only known to lie north |
| Wall courses | moulding 2.45, openings 3.25, band 3.4-4.4, cornice to 4.85 m | C | hi12, hi13 (section 14); the piers' canopies carry the band at the same height (hi17) |
| Vaults' crown | 7.35, small domes 7.9 m | assumed | must stay under the sunken roof (8.3 m); the published 12 m for the riwaqs cannot be an inside height |
| Inner dome | 9.74 m across; ring 8.15, windows 9.0-10.9, apex 16.7 m over the floor | width A, heights D | BOOK pp. 9-10 for the width and the twelve windows; heights fitted between the roof and the outer shell, whose tip is at 25.2 m: 8.5 m apart, the published gap is 8 m |
| Zarih's last four windows | two at the foot, one on each step | assumed | 16 are seen or follow by symmetry, 20 are published |

**Verses written** (text: Tanzil, simple text 1.1, https://tanzil.net, copied unchanged and compared letter by letter; font Amiri Bold, OFL, https://github.com/aliftype/amiri): 17:33 from «ومن قتل» on, on the zarih's south frieze (hi01); 33:22-23 over the martyrs (hi64);
36:12 over the opening from the west riwaq to the chamber (hi10); 48:17 over the west gold door (hi12). In the building the two riwaq bands run on with the verses before and after; here a flowering stem goes on instead. All other bands have the stem only. Not written although read: the greetings to Habib and to Ibrahim al-Mujab (the font's cut lacks their letters).

## al-Abbas shrine

**State: incomplete. 114 images saved (ab01-ab121; missing numbers were rejected or failed).** What exists besides: facts from the shrine's own project pages and an
encyclopaedia, and small contact sheets of 378 photos, looked at only at thumbnail size. Everything marked (T) was seen
only on such a thumbnail: **not checked yet** at full size. Nothing here was measured from a plan.

Short names. PR-n = https://projects.alkafeel.net/project/n (the shrine's own project pages). WS = Arabic WikiShia,
https://ar.wikishia.net/view/%D8%AD%D8%B1%D9%85_%D8%A7%D9%84%D8%B9%D8%A8%D8%A7%D8%B3_(%D8%B9) (mostly citing a 1996
history of both shrines, so older than the rebuilding). WP = https://en.wikipedia.org/wiki/Al-Abbas_Shrine .
AM-n = https://www.almerja.com/more.php?idm=n . (S) = seen only in a search engine's summary, the page not opened.
Grade A here means "published figure"; none was checked against a second independent measurement.

### Facts
| Fact | Value | Grade | Source |
|---|---|---|---|
| Position | about 300 m north-east of the Husayn shrine | A | WS |
| Whole area | about 10,973 m² | A | WS |
| Outer form | a rectangle outside; tomb chamber in the middle, riwaqs round it, then the courtyard | A | WS |
| Dome, height above ground | 39 m (published; **not supported**, build 29: `HEIGHTS.md`) | A | WS |
| Dome, diameter | 12 m | A | WS |
| Dome, shape | half-sphere with a pointed top; windows with pointed arches; two shells | A | WS, WP |
| Dome, date written on it | 1305 AH | A | WS |
| Dome, repair | cracks filled, inside lined with carbon fibre: vertical strips about every 1 m, then two crossed layers | A | PR-215 |
| Dome inside, new mirror work | same designs as before, finished 22 June 2022 | A | PR-214 |
| Minarets, height above the courtyard floor | 44 m (published; **not supported**, build 37: `HEIGHTS.md`) | A | WS |
| Minarets before 2008 | upper half 2016 gold plates, lower half tile, tile dated 1221 AH | A | WS |
| Minarets now | plain bricks replaced by gilded copper plates, glazed pattern bricks by blue enamelled copper plates | A | PR-216 |
| Minarets, gold | 108 kg, 24 carat; 22 months of work | A | PR-216 |
| Courtyard area | 9300 m² (see contradictions) | A | WS |
| Courtyard iwans | four with muqarnas | A | WS |
| Second storey of the courtyard | begun 2009; before that one storey, open to the sky | A | PR-218 |
| Tile of both storeys | 10,000 m², all renewed in one design | A | PR-218 |
| Iwan windows (new, wood) | arched, lattice like the zarih's; frame 10 cm wide, 7 cm thick; in the middle of the iwan's upper part | A | PR-218 |
| Roof, area / capacity | 5000 m² / 20,000 people | A | PR-208 |
| Roof, glass | 40 % of it, as 34 glass tents on a control system so they can move | A | PR-208 |
| Tent glass | five layers with gelatine between, and insulating air | A (S) | https://forums.alkafeel.net/node/916586 |
| Roof, large domes | 9 m across, 5 m high, up to 8 t; four | A; count (S) | PR-208; forum node 916586 |
| Roof, small domes | 6 m across, 3 m high, 3.5 t; fourteen | A; count (S) | PR-208; forum node 916586 |
| Roof domes, build | outer shell in Karbala tile, inner shell in mirror work; steel frame; fibreglass muqarnas faced in mirror | A | PR-208 |
| Roof, mirror pieces | 500 million (as printed) | A | PR-208 |
| Roof, load | 1200 t carried on the walls | A | PR-208 |
| Gold iwan (tarma), gilded wall | about 350 m² | A | PR-212 |
| Gold iwan, plates | 2 mm thick, 10 g gold each, fixed by screws; several sizes | A | PR-212 |
| Gold iwan, inscription band | gold with hot enamel, along the top of the wall | A | PR-212 |
| Gold iwan, second phase | round the main door facing Bab al-Qibla; finished 8 August 2020 | A | PR-213 |
| Gold iwan, floor and dado | "multi onyx" stone | A | PR-211 |
| Tomb hall floor | 1000 m²; "multi onyx" slabs 40 × 60 × 3 cm | A | PR-210 |
| Courtyard carpets | 3 × 4 m and 3 × 8 m; runners 25 m long at the gates | A | AM-215062 |
| Outward expansion | 10,000 m² of ground on three levels (basement, ground, first): 30,000 m² | A | PR-205 |
| Outer gates | nine, all widened with the expansion | A | PR-204 |
| Clock tower | over Bab al-Qibla; square, with a small helmet-shaped dome on a square steel base | A | PR-217 |
| Clock | old one of 1890 replaced; hands gilded at the edges; hands and numerals lit red or green | A | PR-217 |
| Imam al-Hasan hall | 885 m², 5 m high, U-shaped, in a corner of the complex; 300 seats, small hall 68 | A | PR-226 |
| Sardab al-Saqi (under the courtyard) | 66 × 14.2 m, about 1000 m²; dug 5.5 m; floor about 7 m below the courtyard as printed | A | PR-223 |
| Sardab al-Jawad | 1000 m²; dug 7 m; ring of piles 60 cm thick, 12 m deep; mirror ceiling | A | PR-224 |
| Link between the sardabs | opening 4 m wide, 3 m high, at Bab al-Imam al-Husayn | A | PR-225 |
| Zarih, side columns / capitals | 18 / 18, round the whole zarih | A | PR-195 |
| Zarih, column | 19 kg each, metal 15 mm thick (old one: 1 mm) | A | https://almerja.com/more.php?idm=24830 |
| Zarih, frame | Burmese teak; seven or more natural wood colours in the inlay; no nails visible | A | PR-195 |
| Zarih, inauguration | 21 April 2016 (13 Rajab) | A | WP |
| Air conditioning | see contradictions; ducts and heaters run over the roof | A | PR-209, PR-208 |

### Seen on the saved photos (second round, grade C; ab codes are rows of SOURCES.md)
- **Minarets, settled** (ab49 and ab46, published May 2019; ab70, ab63, ab64, ab69): the shaft is gold from the roof up. Up to the balcony it
  has lozenge plates with large lozenges of dark blue square Kufic set in them, then a dark inscription band, muqarnas, and a covered
  balcony with a pierced gold parapet and a dark toothed eave. Above it a thinner plain gold shaft under a ribbed gold cap. So "half gold, half
  brick" is wrong today. Loudspeakers sit under the eave; a string of lamps joins the two minarets (ab70, ab49).
- **Dome** (ab70, ab49, ab14): gold plates in level courses; the drum is NOT gold: blue floral tile, a white-on-blue inscription band just under the
  gold, pointed windows with grilles. Finial of gold balls, red flag beside it (black in ab46 and ab53).
- **South front** (ab10, dated 2017): Bab al-Qibla in the middle with the clock tower above and behind it; 4 arched tile panels on each side of the gate
  on inward-curving wings, then the wall turns and curves away (7 panels visible on the left, about 6 on the right). Open ground-floor
  bays below, one tall tiled storey above, white-on-blue band under a turquoise cornice. The white paving of the plaza is at the left (west).
- **Clock tower** (ab10, ab45, ab56, ab68): square tiled shaft, clock faces, open arched kiosk on top, small gold ribbed dome.
- **Roof** (ab49): a middle row of large glass tents runs from the south to the gold iwan, more tents in blocks beside it and in rows along both
  sides; two large blue-violet domes at the front corners, smaller turquoise domes in rows along the sides.
- **Gate vaults** (ab58, ab60; ab62 has two): round ribbed skylights in tiled muqarnas vaults.
- **Courtyard** (ab76): two storeys of pointed arches, the upper ones narrower, outlined with lamps.
- **Tomb building inside** (ab50, ab55, ab65): green stone dado, blue band with white script, mirror work above, white floor with black inlay.
- **Gold iwan** (ab34, about the time the floor was relaid; ab35, ab36): a high middle opening framed by a blue and gold inscription band; 4 gold
  columns seen on each side of it in the front view (the outer ones may be side rows); gold muqarnas capitals; lower roofs left and right.
  Back wall gold over a veined pale green stone dado; the middle was covered by green cloth in ab34.
- **Outer wall, plain run** (ab17): 8 bays beside a gate that was under cloth: square openings below, one arched tile panel above each.
  Another stretch (ab20, ab21) has tall tile strips between narrow blue glass on a low stone base, no openings. Sides not known.
- **Tomb building's side wall** (ab33): 5 tall tiled niches, a door in each, the middle one larger.
- **Zarih** (ab37-ab39, about 2016): 4 lattice windows on one long side; on the door side the door between 2 windows. The other sides were not
  seen, so the total is not settled. Floor: white broken-pattern stone with a dark red band; grey and white slabs on another side.
- **Dome inside** (ab40): pale blue-white mirror work, a ring of small windows, deep blue inscription bands, one chandelier.
- Gate number: Bab Sahib al-Zaman is number 4 on its sign (ab04).

### Third round: the plan from a text (grade A, state of the 1990s)
TH97 = thesis of 1997, pp. 143-151 (`../geo/dl/uwtsd/a.pdf`, PDF pages 153-161; read from its scanned text layer). It describes the shrine before
the 2009 second storey, the roof and the outward expansion; the tomb building in the middle is the same one.
| Fact | Value | Grade | Source |
|---|---|---|---|
| Whole shrine then | 118.50 × 93.60 m | A old | TH97 p.144 |
| Tomb building (hadhra) | 48 × 39 m, in the middle of the courtyard | A | TH97 p.144 |
| Tomb chamber | nearly square, 19 m a side measured outside, thick walls | A | TH97 p.144 |
| Doors of the tomb chamber | one in the middle of each of the four walls, each into a riwaq | A | TH97 p.145 |
| Riwaqs | four, 5 m wide each, open into one another, with rooms round them | A | TH97 p.145 |
| Doors from the riwaqs to the courtyard | six; the main one is the Qibla door into the gold iwan | A | TH97 p.145 |
| Gold iwan | 30.90 × 6.90 m; gold from the ceiling down to 2 m above its floor | A | TH97 p.145 |
| Dome | 12 m across; 39 m above the floor of the tomb building; pointed windows all round its drum | A | TH97 p.145 |
| Minarets | 44 m above the floor of the tomb building; spiral stair to the covered balcony; two rows of muqarnas under it; smaller shaft and clove-shaped cap above | A | TH97 pp.145-147 |
| Old enclosure wall / gate fronts | 10.50 m / 11-12 m high; 57 rooms, each with a small iwan | A old | TH97 pp.147-149 |
| Old gate passages (length × width, m) | Qibla 22.5 × 3.5; Hasan 7.5 × 3.5; Husayn 12 × 3.5; Sahib al-Zaman 12 × 3.5; Musa al-Kazim 20 × 6, bent; Jawad 10.5 × 4 to 6; Alqami 10.5 × 4; Imam Ali 9 × 3.5; every door leaf opening 4 × 3.5 | A old | TH97 pp.149-151 |
| Dome first gilded | 1955 | A | TH97 p.143 |
| Way to the crypt | a rectangular passage round under the building, entered from a rear riwaq | A | TH97 p.147 |

### Heights (grade C): see `HEIGHTS.md`
**My first photo fit (dome 35.1, minaret 45.2 m) is withdrawn.** It used a wrong distance between dome and minaret on the plan and made the dome 19 m wide instead of 15.5-16.
Build with, above the plaza paving: dome gold top 29 ± 2 m (rod 33.5), drum 5.7 ± 1.5 m above the roof, courtyard roof 10.5 ± 1.5, minaret balcony eave 28.6 ± 2, cap top 37 ± 2
(rod 40), west wall 10.5 ± 0.7, Bab al-Hasan 12.5 ± 0.8, clock tower 23 ± 1.5. The published 39 and 44 m do not fit the photos as heights above the plaza.

### The west front, facing the plaza (grade C; order from south to north, right to left as seen)
Gate names read on the signs in ab79 and ab86; places agree with the map (`../geo/PLAN.md`). Pattern in every plain bay: below, a square opening in pale
veined stone; above, one pointed tile panel in a turquoise cable frame; tall tile strips between bays; a white-on-blue band and a turquoise cornice over all.
| Part | Bays | What is seen | Photo |
|---|---|---|---|
| Wall south of Bab al-Hasan | 5 seen, more hidden | spandrels from the gate outward: violet, yellow, white, violet, yellow; panels white, violet, turquoise, white, violet; openings with green sunshades and name boards | ab79, ab89 |
| Bab al-Imam al-Hasan | gate, about 17-19 m wide | one wide pointed arch, violet spandrels with two gold rosettes, strips of framed square tiles at the sides, taller cornice, sign frame on top; open hall behind with wall lamps | ab79, ab89 |
| Between al-Hasan and al-Husayn | 3 | from the north: yellow, white, violet spandrels; panels violet, turquoise, white | ab79 |
| Bab al-Imam al-Husayn | gate | only its southern edge seen: violet spandrel, lattice window in the arch, band below it | ab79 |
| Between al-Husayn and Sahib al-Zaman | not seen | – | gap |
| Bab Sahib al-Zaman | gate | pointed arch with muqarnas and three lattice windows, blue inscription band under them, side strips with lattice windows one above another | ab86 |
| North of it | 7 | panels turquoise, white and violet in turn; brown carved doors in some openings, name boards over others | ab86 |
| Next gate, to the north | gate | smaller, turquoise-edged arch; by its place Bab al-Imam Musa al-Kazim, its sign not read | ab86 |
Sign over Bab al-Imam al-Hasan, green on a white frame, read at full size on ab79, p01 and p03: «السلام عليك يا ابن أمير المؤمنين» (used in `gate-sign.js`). The signs of Bab al-Husayn and
Bab Sahib al-Zaman are partly hidden or uncertain: left empty.
Bay pitch about 4.5 m (ab79: 143 px against the gate's 557 px, taken as 17-19 m), ±0.5 m.

### Riwaqs inside (grade C)
- Dado: tall green veined onyx-like slabs in raised frames with pointed-octagon tops and a pale lozenge, on a black stone base; to about the height of
  the doors (ab50, ab55, ab65). Above it a wide cobalt band with white Thuluth script that runs round every pier and corner.
- Above the band everything is mirror work: silver with blue star patterns and small round lamps set in it; ribbed star vaults (ab65), wide arches (ab97).
- Floor: white veined slabs with black borders and a black stepped cross pattern down the middle (ab65); in ab55 red carpets with cream borders.
- Lamps: one large candle-type chandelier in the bay before the tomb chamber, a crystal pear-shaped one beyond it, smaller ones in the side bays (ab50, ab103).
- The zarih is seen straight through a wide arch from the riwaq (ab50, ab55, ab103). Fans, clocks and wooden rails on the walls. Which riwaq each photo shows is not known.

### Room plan
`plan.svg` (this folder): sizes A from TH97, outlines, gates and minaret feet B from the map, the rest D. Every shape carries its grade in its title text.
Assumed, not known: the long side of the tomb building runs north-south; the gold iwan's 6.90 m lie outside the 48 m; the riwaq ring sits centred. The dome-to-
minaret distance on it (26 m along the axis) is doubtful: the photos fit better with 14-17 m between them northward (`HEIGHTS.md`).
The inner map outline (92 × 76 m) is taken as the courtyard. Not placed: three of the six courtyard doors, all side rooms, stairs, the crypt door.
Way in: Bab al-Qibla → courtyard → gold iwan → south riwaq → south door of the tomb chamber → zarih. That the southern riwaq has three doors to the gold
iwan was read only in a search summary of WikiShia.

### Zarih, windows (grade C)
ab105 (published date in its row) shows 3 windows on one short side and 4 on a long side; ab39 shows the door between 2 windows on the other short side; ab38 a long
side with 4. So 13 windows and a door, if ab38 and ab105 show different long sides (not proven). Moulded pale stone foot, dark red band in the floor round it.

### Tomb chamber's dome inside (grade C, ab40)
- **12 windows** round the inside of the drum, with pierced coloured lattices; an air unit under or in most of them. They sit between two cobalt inscription bands
  (a wide one below, a narrow one above). The shell is silver-blue mirror mosaic with small dark rosettes in a ring round a many-pointed star.
- Corners of the chamber: large faceted mirror muqarnas; mirror arches on the sides, dotted with small round lamps; one crystal chandelier from the top.
- Zarih's crown on a short side: 13 gold sunflower leaves with blue medallions, vase-shaped finials at the corners; below it a blue band, a bulging gold
  moulding with three green medallions, a gold script band, and 9 blue cartouches over the 3 windows. No text read.

### Gate halls and the gold iwan's vault (grade C)
- ab118, ab119: a gate hall is carpeted, with a pale green stone dado, dark tiled vase niches in gold frames, bracket lamps in rows and a mirror ceiling;
  it opens straight on the roofed courtyard. Same design as the passage in ab24. ab107, ab109: tiled vaults, one with a ribbed skylight.
- ab110: the gold iwan's high middle bay has a gold star vault, a blue enamel inscription band round it, and gold muqarnas over the door.

### The crypt round the grave (published only)
All from PR-222. Passages under the riwaqs, with iwans. A drain runs under the middle of the floor and small pipes
(10 cm) lead the iwans' water into it; each iwan has a vent. Five sumps 50 × 50 × 70 cm: one at the start, the others in
the middle of each passage. Walls nearest the grave rebuilt at the old thickness (24-48 cm); concrete posts every 2 m
there, every 4 m in the outer walls. New ceiling slab 10 cm under the old one. Finish: white onyx on walls, floor and
ceiling, with carving and Quran verses. WS puts the door to it in the northern riwaq. No size of the crypt was found.

### Gates (table incomplete: no form, size, tile, door or inscription per gate yet)
Sides from WS. Persian column is a plain rendering of the Arabic name, not taken from a source.

| Arabic | Persian | Side | Known |
|---|---|---|---|
| باب القبلة | باب القبله | south | clock tower above it (PR-217); rebuilt about 1953; a small gate to its east, about 3 × 2 m (S, a paper, may be the old state) |
| باب الإمام الحسن | باب امام حسن | west, toward the Husayn shrine | opened 1954 (S, same paper) |
| باب الإمام الحسين | باب امام حسین | west, beside Bab al-Imam al-Hasan | the sardabs join here (PR-225) |
| باب صاحب الزمان | باب صاحب‌الزمان | near Bab al-Imam al-Husayn | women's entrance at Arbaeen 2023 (AM-210605) |
| باب الإمام موسى بن جعفر | باب امام موسی بن جعفر | "the western corner" | women's entrance at Arbaeen 2023 (AM-210605) |
| باب الإمام محمد الجواد | باب امام محمد جواد | north | faces the women's section of the tomb hall (AM-284799) |
| باب الإمام علي الهادي | باب امام علی هادی | north-east corner | |
| باب الفرات (العلقمي) | باب الفرات (علقمی) | east | WS's file caption gives both names for one gate |
| باب الأمير | باب الامیر | east | |

### Layout in words
South: Bab al-Qibla with the clock tower, then the courtyard, then the gold iwan on the tomb building's south face, whose
main door leads into the tomb hall (PR-213). The dome stands between the two minarets, which rise at the ends of the gold
iwan (WS). The courtyard runs round the tomb building; the expansion building runs round the courtyard. No plan was found
yet, so no room plan (SVG) was drawn.

### Materials and colours, seen on thumbnails only (T: not checked yet)
Numbers are places on the contact sheets in `leads/` (sheet : picture). Dates of the photos unknown.
- Outer wall of the expansion (205 : 2, 3, 8, 12, 19-21): ground level of square openings in pale veined stone; above, tall
  pointed panels of blue floral tile in turquoise twisted-cable frames; some stretches alternate tile with narrow blue
  glass; one part curves.
- A gate (204 : 47, 69): tall pointed arch, pale-ground tile face, dark mirror-work muqarnas hood, turquoise trim on top.
  Its passage: vase panels in gold-edged niches over a pale green stone dado; elsewhere a turquoise star-net ceiling.
  204 : 14, 20 also show passages mid-repair. Which gate each shows is not known.
- Roof from above (208 : 14, 33, 34, 36, 37, 40, 46): dark blue-green pyramid glass tents with gold-coloured ridges, pale flat roof
  between, low domes in patterned blue tile with small windows round the foot.
- Roof from below (208 : 3, 7, 18-24): mirror-work panels between pale beams with gold and blue ornament, round domes, clear
  tent bays, large pear-shaped crystal chandeliers.
- Courtyard (210 : 1-14, 50-55): two storeys of pointed arches in blue tile, upper ones lit warm; white grey-veined floor
  slabs in staggered rows; pale green-brown stone dado; carved gilt doors in the tomb building's side walls.
- Gold iwan (210 : 31-36; 211 : 1, 4, 18; 212 : 11-20): square slender gold columns with muqarnas capitals on stone bases, gold
  plates in squares and in lozenges, blue enamel band, gold door with blue panels, pierced pale screen between columns.
- Minarets (208 : 14, 33, 34): gold to the foot as seen, dark blue lozenge pattern on the lower shaft, plain gold above.
- Tomb chamber (195 : 16-21, 24-25, 27): zarih with silver lattice windows lit green, gold crown; carved green stone dado,
  wide blue inscription band, white mirror work above, pale blue dome; floor of white stone with dark and red bands.

### Night and seasons (T: not checked yet)
White light strings outline the courtyard arches, green ones the iwans (208 : 4, 11, 20). In some photos (208 : 26, 43, 45;
210 : 16, 20, 21) the light is red; the occasion is not stated. Dome and minarets are floodlit gold (195 : 40).

### Contradictions
| Matter | Values | Which to trust |
|---|---|---|
| Courtyard | 9300 m² (WS) against 5000 m² roofed (PR-208) and 10,973 m² for everything (WS) | not settled. 9300 leaves too little for the tomb building; 5000 is the shrine's own figure for the roof |
| Minarets, lower half | tile (WS) against enamelled and gilded copper (PR-216) | PR-216 for today; WS describes the state before |
| Minaret gilding date | PR-216 prints 1 April 2008 as the "opening"; WS says 1431 AH (2009-2010) | 2008 looks like the start: with 22 months it ends about early 2010 |
| Gold iwan area | 320 m² (WS); 350 m² of wall (PR-212); 500 m² in all (PR-211) | they measure different things; the floor area is not settled |
| Zarih, metals | about 2750 kg silver and 411 kg gold (PR-195); 3500 kg silver and 70 kg gold (S) | PR-195, the maker's own page |
| Zarih, gold | 22 carat (PR-195); 24 carat (S) | not settled |
| Zarih, column thickness | 159 mm (PR-195); 15 mm (AM-24830) | 15 mm; 159 looks like a misprint |
| Zarih, date | 30 October 2020 as "opening" (PR-195); 21 April 2016 (WP) | 2016, which the brief also gives; the later date is unexplained |
| Expansion gain | "250" of the old area, no unit (PR-205) | probably per cent; not stated |
| Cooling plant | 3600 t (PR-209); 5000 t (PR-208) | not settled; no matter for the model |
| Tents | "easily moved" (PR-208) | whether they open today was not confirmed |

### Inscriptions
Nothing is confirmed. Two texts were read on thumbnails and match verses; check them at full size before use:
- Gold iwan band (212 : 17): a part of Quran 6:59. Seen: «…إلا هو ويعلم ما في البر والبحر وما تسقط…».
- Basement wall (205 : 16): the opening of Quran 3:103, «واعتصموا بحبل الله جميعا…».
- The bands of the tomb chamber, zarih, gates and the enamel drop-shaped panels of the gold iwan: unconfirmed.
- WS says the dome has Quran verses inside in white script, without naming them.

### Leads for others
- The same project site covers the plaza's department and streets near the shrine: https://projects.alkafeel.net/project/328 (title only seen).
- https://publication.imamhussain.org/uploads/pdf/1757765190العتبات4_compressed.pdf (a magazine of 156 pages on the shrines, not read).
- https://bibliography.mk.iq/files/26e55f99ae5d204b.pdf covers BOTH shrines in pictures (2018, 198 pages).

### Where to go on
#### Checklist items not covered
1. Dome: date of re-gilding. 2. Minarets: diameter. 3. Outer wall: north and east sides; bays between Bab al-Husayn and Bab Sahib
al-Zaman. 4. Gates: doors, sizes and texts of most; the sign in ab115. 5. Clock tower: size but for its 4.1 × 4.3 m plan. 6. Courtyard: iwans per side, roof height
inside. 7. Gold iwan: exact column count. 9. Plan: side rooms, three doors, stairs. 10. Zarih: sizes, texts. 13. Crypt: text only.
14. Museum: nothing. 16. Inscriptions and poems: none confirmed. Images: 114 saved.

#### Still open after the second round
- Virtual tour: one search found no official al-Abbas panorama tour. Not looked at: https://masajediraq.pages.dev/virtual-tours (tours of Iraqi
  shrines, not official); the "virtual visit" menu of imamhussain.org is the other shrine's.
- ab61 shows a gate, side not known.
- Commons refused four files (too many requests): "2E1A6944.jpg" (Kufic close), "Karbala 56001, Iraq - panoramio (32).jpg" (minarets, date to check),
  "Sg111111.jpg" (whole shrine from a corner), "Karbala City 2017.jpg" (roof). Try later, one at a time.
- Images over about 6.4 MB were saved again at JPEG quality 82, same pixels, to keep the area near 400 MB; the original is at the image URL.
- ab06-ab08: gate names in the file titles and in the pictures disagree (ab07 reads al-Hadi). Settle before use.
- Photo dates on almerja.com are dates of publishing, not of taking.

#### Do first
1. More detail images: `leads/image-leads.md` (picture URLs from the project pages, by sheet and number). Two tested full files were
   only 1000 × 666 and 800 × 534, below the 1600 px wanted: use them for details, and the next source for the main views.
2. Photo pages at 5161-6720 px, dated, with download links: https://almerja.com/ph/view.php?pid=10767 and pid=10760 (June 2026),
   5104 (2022), 203 and 88 (2019). The section lists are https://almerja.com/ph/archive.php?fid=N (this shrine is N = 14, 220 pages, `?page=P&fid=14`; about one page in four was looked at). High file = https://almerja.com/ph/ + `img/large/…` as printed on each page.
3. Contact sheets not made: PR-214 (dome inside), 215 (dome), 216 (minarets), 217 (clock tower), 218 (iwans), 221 (wall), 222-226
   (crypt, sardabs, hall). PR-213 (gold iwan, second phase) was only partly downloaded and not looked at.

#### Good pages not used yet
- Measured plans may be in: the 2018 picture book above (downloaded, hardly any text on measures, pictures not looked at); a University of Baghdad
  thesis on the inner doors, 78 pages (not read):
  https://cofarts.uobaghdad.edu.iq/wp-content/uploads/sites/5/2021/10/الخصائص-الزخرفية-للابواب-الداخلية-في-العتبية-العباسية-المقدسة-كوثر-محمد-دكتور-وسام.pdf
- Three papers whose download failed: https://iasj.rdd.edu.iq/journals/uploads/2025/01/21/6e9116424c574f3c4c90ea77d0031cc8.pdf ,
  https://iasj.rdd.edu.iq/journals/uploads/2024/12/26/ba95f688d6372c3c26e4e7c3e0575cc1.pdf ,
  https://iasj.rdd.edu.iq/journals/uploads/2024/12/14/17e32123a2957560a9d6ce09cdb22b17.pdf (from the search summaries: gates or history, and minarets)
- Zarih: https://forums.alkafeel.net/node/65872 , https://forums.alkafeel.net/node/1049086 , https://www.almerja.com/more.php?idm=284983 ;
  inscription bands: https://forums.alkafeel.net/node/1065505
- Roof: https://forums.alkafeel.net/node/66155 , /node/71461 , /node/33088 , /node/33920 , https://www.almerja.com/reading1.php?idm=24122
- Museum photo store: https://forums.alkafeel.net/node/1074802
- Commons: Category:Al Abbas Mosque, with "at night", "by year", "History of" and "Flag of" subcategories (the API limits fast calls)
- Persian WikiShia: https://fa.wikishia.net/view/حرم حضرت عباس(ع)
- https://main.pictures.alkafeel.net/ answers 404 and https://pictures.alkafeel.net/ 403: skip both.

## The plaza, its life and history

Photo codes p01... are rows of `SOURCES.md`. Opened: p01-p07, p10, p10d, p11, p12, p45. p20-p47 otherwise seen on a contact sheet only (p24, p33, p37, p39 opened). p60-p118 seen on contact sheets, p60, p80, p84-p86, p90, p92, p97, p105 larger. **Not checked yet: p10u, p11d, p11u, p12d, p12u.** "Read" = page text read here. "Search summary" = only a search tool's summary of the page was
seen, the page itself was not opened: confirm before use. Grades: A published, B plan/satellite, C photo, D estimate.
No measurement on a plan, satellite image or photo was made in this round.

### Facts
| Fact | Value | Grade | Source |
|---|---|---|---|
| Distance between the shrines | 378 m (all three WikiShia languages; what points it joins is not said) | A | S1, S2, S3 |
| Paved area | 24,270 m² (S4, S1, S2); "about 25,000 m²" (S5, 2026); 48,000 m² (an English encyclopaedia infobox, search summary). Trust 24,270: it is the works figure; 48,000 may use other limits | A | S4, S1, S2, S5 |
| Paving stone | Italian Carrara marble, very white, 5 cm thick, said to be the same as the Mecca mosque's | A | S4, S2 |
| Works | paving begun 2010; opened evening of 7 Aug 2013 (29 Ramadan 1434); cost 25.393 billion dinars; old asphalt and old canopies removed | A | S4, S2 |
| Canopies (2013) | 2 new ones, old ones repaired; 161 m long, 5 to 9 m wide; one for men, one for women. Text does not say if 161 m is each or in total | A | S4 |
| Palms | 57, in two lines (S6, March 2020), for the age of Imam Husayn; 56 in a later item on spraying (search summary, page not identified). Trust neither for today: count on p02 and p10 | A | S6 |
| Palm species | date palms that fruit: hand-pollinated from mid-March, bunches thinned to 1/2 or 1/3, work until June. Cultivar not given | A | S6 |
| Lamp posts | 58, for the age of Imam Husayn (S4). Signs on masts read 59 (p01), 59 and 60 (p03), 63 to 66 (p02), so the signs are not a plain 1-58 count of these posts | A / C | S4, p01-p03 |
| Drinking fountains | 20 steel ones; first 10 being replaced from Nov 2025 by compact marble ones with 3 outlets; other 10 later | A | S7 |
| Services from 2013 | garden irrigation, drains, filtered cooled water, wudu points, cameras, loudspeakers, alarm, fire system, 2 kiosk transformers (1000 and 1600 kVA in sense; source says kW), new garden and outer fences | A | S4 |
| Shade cloth, summer 2025 | 23,000 m² around the Husayn shrine for Arbaeen, reaching a mosque at mid-plaza; reported 29 July 2025 | A | S8 |
| Red carpet at Ashura | over 14,000 m²; lifted afterwards with temporary barriers (9 Aug 2022) | A | S9 |
| Prayer rugs in Ramadan | over 1,500 a day in the plaza and approaches (24 Feb 2026) | A | S10 |
| Carpets | under the canopies and along both sides of the centre on visit days (12 June 2026) | A | S11 |
| Planting | seasonal flowers, climbers and plant decorations in the plaza's gardens (13 Oct 2025) | A | S12 |

### Layout in words
- The long open marble floor runs between the two shrines. On each side, from the centre outwards, p02 shows: low flat
  canopies on posts, a close row of curved ribs leaning over the walkway, tall floodlight masts, date palms in green beds.
- Towards al-Abbas (p01, p03): a tall tiled gate with a pointed arch, blind tiled arches each side, dome left of
  two minarets, a clock tower at right. A second gate stands at left.
- Towards the Husayn shrine (p02, p04, p06): long two-storey front with arched windows above and openings below; a gate at left;
  two minarets then the dome at right; air-conditioning units on the roof. A large screen on a pedestal stands at right.
- The buildings along the long sides are hidden by palms in the opened photos: nothing recorded.

### Materials and colours
- Floor: white to pale grey polished slabs, strong reflections (p01, p02); dark grey and beige bands with angled
  ends at the left in p02. Module and full pattern: not measured.
- Ribs: gold-coloured, curved to a free tip, rows of LEDs along them (p02, p03). Masts: grey, ring head with floodlights;
  blue number signs in Latin and Arabic digits (p01, p02). Strings of small lights hang between masts.
- Canopies: thin white or pale roofs, white and gold posts (p01, p02). Fence with small globe lamps by the garden (p01).
- Blue hexagonal lattice box on the paving, white patterned panels (p01): use unconfirmed. Dark blue screen on a pedestal (p02).

### Night
- 12 Feb 2022 (p03, p04): domes and minarets orange-gold, a bright lamp on each finial, green light in the minaret galleries;
  al-Abbas front washed green; Husayn front white, with green windows and gate. Ribs green. Masts cold white.
  Garlands red, green and blue. Sky black.
- Mourning dress (p06, p07; file date 19 Apr 2025, no camera date): ribs and palms lit red, black banners in a line, a black
  banner on the Husayn front, white mast lamps with visible beams, dark brownish sky; domes still gold.
- Floor at night: see p12 and p05 in round 2.

### People
- Day, Feb 2022 (p01, p02): men in jackets, jeans, dark suits, some in dishdasha; women mostly in black abaya or chador, two in
  pale flowered chadors; children; a wheelchair; seated groups on carpets by the canopies. Moderate, room to walk.
- Night (p03, p04, p06, p07): packed; mostly black in p06, p07. Nationalities cannot be told from the photos.
- Uniforms of servants, pigeons and other birds: nothing found.

### Views and cameras
| Photo | View | Known about the camera |
|---|---|---|
| p01 | al-Abbas, day | 75 mm on a full-frame body, 13 Feb 2022 08:58 |
| p02 | Husayn shrine, day | 67 mm, same body, 09:04 |
| p03 | al-Abbas, night | 105 mm, 12 Feb 2022 22:42 |
| p04 | Husayn shrine, night | 105 mm, 22:38 |
| p06 | Husayn shrine, night, wide | phone, 25 mm equivalent |
Camera clocks may be off; images may be cropped. Position, height and heading are **not solved**.
Provisional choice, from only six opened photos (D): opening view towards the Husayn shrine down the axis at eye level (day p02,
night p06 for the width or p04 for detail). Alternative: towards al-Abbas (day p01, night p03). The eight most used viewpoints
were not surveyed.

### Inscriptions
Read on the photos, not checked against another source:
- Sign over the al-Abbas gate: «السلام عليك يا ابن أمير المؤمنين» (p01, p03; the sign's joining of «يا ابن» to be copied from the photo).
- Sign over the Husayn gate: «السلام عليك يا أبا الشهداء», small red line «باب الشهداء» (p04).
- Sign over the left al-Abbas gate: only partly readable (p01, p03). All tile bands: unconfirmed.

### Tall al-Zaynabiyya, the Camp, the two palms of al-Abbas
- **Tall**: search summaries only: old building (about 300 m²) demolished; new one 3,000 to 3,300 m² (elsewhere 2,800 built, 4,000 total);
  "four floors", "three and a half floors with a dome", or "two below and two above ground"; about 25 m from the Ha'ir; 2 m above
  the Aqila courtyard. A first floor is reported opened and a reopening for Arbaeen; dates and present state not confirmed.
- **Palms**: search summaries only: right one, bronze window in a house wall in an alley near Bab al-Alqami, mid 13th c. AH, two severed
  arms on a panel; left one built 1327 AH after a dream; north-east and south-west of the al-Abbas shrine; likely symbolic.
- **Camp**: 13 panoramas exist (August 2020, L1), not downloaded. **Alqami river memory**: nothing gathered.

### History of the plaza
| Date | Event | Source |
|---|---|---|
| before the 1980s | houses, shops, schools, mosques and narrow alleys between the shrines | S1, S2 |
| 1393 AH / 1973-4; 1400 AH / 1979-80 | state takes over the shrines; working group for expansion | S1, S2 |
| Muharram 1405 / 1984 | money announced for expansion and one space between the shrines | S2 |
| 3 Jumada II 1407 / 2 Feb 1987 | plaza opened; houses and shops cleared to a width of 40 m | S2 (S1: month only) |
| 1991 | uprising: shrines and side buildings damaged; side buildings then razed, plaza widened (S2 marks this "source needed") | S1, S2 |
| 1415 AH / 1994-5 | trees planted by Shia pilgrims (S2: of Baghdad) | S1, S2 |
| after 2003 | department for the plaza set up | S5 |
| Oct 2010 | expansion plan of about 1.5 million m² begun, due by 2035 | S1, S2 |
| 2010 to 7 Aug 2013 | marble, canopies, lamps, services | S4, S1, S2 |
A two-storey link between the shrines (the "Safinat al-Najat" design) is described as planned (S1, S2); no sign it was built.
**Encyclopaedias**: S1 and S2 agree on nearly everything; S1 says it is taken from the Persian page. S1 calls the area
"completely roofed" as an aim, which p01 and p02 (2022) contradict. The Persian text was fetched but not compared closely.
The history of the two shrines from 680 on was not researched. Old photos: leads only (below), so the evidence for a
second era cannot be graded yet.

### Leads for others
- L1 **Virtual tours with 2560 px cube faces** (scene list at `db.php`, tile layout at each scene's `scene.php`):
  al-Abbas https://alkafeel.net/panorama/ (27 scenes, 2023: gates, courts, tomb, museum, outside of the qibla gate);
  Husayn https://app.imamhussain.org/tour/ (25, 2020); http://app.imamhussain.org/tours/arbaeen/ (23, 2020);
  http://app.imamhussain.org/tours/ashura/ (17, 2021); Camp http://app.imamhussain.org/tours/al-mukhayam/ (13, 2020).
- al-Abbas shrine's engineering projects: https://projects.alkafeel.net/

### Open questions
Palms 56 or 57, and any since replanted; what the mast numbers count; is 161 m each canopy or both; the paving pattern; state of the Tall today.

### Where to go on
Checklist items **not covered**: (1) paving module and joints, palm spacing and heights, benches, mist fans, underground levels, toilets, checkpoints, carts;
(2) the buildings on both sides, all of it; (3) the 8 viewpoints and solved cameras; (4) floor reflections at night; (5) uniforms, birds, Arbaeen density;
(6) photos of the Tall, Camp, palms, Alqami; (7) the older city and streets, all of it; (8) shrine history from 680, old photos and drawings. The 50-image goal was not met.

Do first: open the one panorama saved (p10; p10d is the floor, for the paving pattern); the strip is left, front, right, back, each face 90° wide, so focal length = 1280 px.
Panoramas not fetched (the server is slow, about 10 minutes for one or two; the download was stopped), titles as in L1: the al-Hasan gate looking on the plaza, the outside of the al-Abbas qibla gate and al-Abbas street, the two "central area" scenes of the Ashura tour,
the two plaza scenes of the Arbaeen tour, the night plaza and Shuhada gate scenes of the Husayn tour, outside of the Zaynabiyya gate, all of the Camp.

Pages found, not used yet:
- Plaza photo archive: https://www.almerja.com/ph/archive.php?fid=16 (items as `view.php?pid=...`)
- Tall: https://www.almerja.com/more.php?idm=238127 , 271796 , 254684 , 215312 , 243185 , 237031 , 230737 (same address, other number); https://almerja.com/newsReading.php?idm=322668 ; https://www.mehrnews.com/news/5280898/
- Canopy upkeep 2023: https://forums.alkafeel.net/node/974710 ; plaza cleaning 2026: https://www.almerja.com/more.php?idm=295968
- Plaza after 1991, old photo: https://forums.alkafeel.net/node/65388
- Palms of al-Abbas: https://forums.alkafeel.net/node/1034014 ; https://en.wikishia.net/view/Kaff_al-%27Abbas_(a)
- (The thesis and the first two papers are saved in `pdf/` here, unread.) Thesis on the old centre: https://repository.uwtsd.ac.uk/1030/1/503584.pdf ; papers: https://www.iieta.org/download/file/fid/191850 , https://iieta.org/download/file/fid/179551 , https://eprints.whiterose.ac.uk/id/eprint/220579 , https://iasj.rdd.edu.iq/journals/uploads/2024/12/23/673583d429b41494cfc66bf8c598f6af.pdf , https://iasj.rdd.edu.iq/journals/uploads/2026/03/31/41d97075b26773e9fc6ddf1bce3ae627.pdf
- The lost city rebuilt from memory: https://www.nationalgeographic.com/photography/article/exposure-karbala-rebuilt-in-memory
- Arbaeen photos: https://www.aljazeera.com/gallery/2023/9/7/photos-arbaeen-worlds-largest-annual-pilgrimage-in-iraq ; Ramadan: https://www.thenationalnews.com/mena/iraq/2023/03/30/generous-vibes-of-ramadan-in-karbala-in-pictures
- Commons (https://commons.wikimedia.org/wiki/File:...), wait ~5 s between calls: "العتبة العباسية والحسينية وما بينهما.jpg" (2016, 5067 px), "صورة جوية لمعالم كربلاء.jpg" (2017, 5351 px), "كربلاء المقدسة بين الحرمين.jpg" (2020), "Shrine of Abbas ibn Ali.jpg" (Arbaeen 2025), "Karbala City 2.jpg" (2016), "Khema-gah, Karbala.JPG" (Camp), "Karbala 1944.jpg" (map), "Karbala City 1918.jpg", "Karbala City 1970.jpg", "Karbala-ye-Moalla Square.jpg", "Husayn Mosque, Karbala, Iraq 1765.jpg", "Imam Husayn Shrine 1850.jpg", "No Known Restrictions Karbala, Iraq from Matson Collection, 1932 (LOC) (463177475).jpg".
- One image search engine returned unrelated pictures to scripted queries: do not rely on it.

Sources S1-S12 are listed in `SOURCES.md`, "Other sources".

## Round 2 (13:45-13:56), corrects round 1 where they differ

### Plaza measured on p10 and p10d (panorama; grade C, scale hangs on the camera height)
Camera on the axis, standing high: from five visitors taken as 1.7 m, height 4.0 to 5.1 m, mean 4.4; 4.67 m makes the slabs exactly
30 × 60 cm, so 4.67 m is used below (error about ±10 %). Face focal length 1280 px.
| Fact | Value | Grade | Source |
|---|---|---|---|
| Slabs | 2:1 rectangles, about 0.30 × 0.60 m, laid in turned pairs (basket and herringbone mixed, not regular), white with grey veins, some cream | C | p10d |
| Wide straight joints | cut the floor into panels about 2.5 m along the axis; lines also run along the axis | C | p10d |
| Central ornament | one continuous band on the axis, about 4.4 m wide: dark green marble fields, borders of pink-beige / white / pink-beige, about 0.47 m in all | C | p10d |
| Its fields | long middle field 1.25 m wide, one each side 0.63 m; ends pointed at 45°; the borders cross as interlace round a small green diamond, then hexagons; large square turned 45° with a white middle, green fields round it, repeats along the axis | C | p10, p10d |
| Floor boxes | square, about 0.2 m, two rows about 3.6 m from the axis, one in each 2.5 m panel (lights or drains: not known) | C | p10d |
| Canopy feet from the axis | about 16 m on one side, 16-19 m on the other: open floor about 32 to 35 m wide | D | p10 |
| Mast tops | about 15 m; 4 or 5 flat lamps on a ring; about 23 m apart | D | p10, masts taken 22 m from the axis |
| Palms | about 10 m apart in the front row, crowns to about 11-12 m, a second row behind; in planted beds behind a fence | D | p10, same assumption |

**Two kinds of cover each side** (p10): in front, light flat frames, white tops, posts with orange-yellow lower parts and splayed feet,
green cloth with script along the edge; behind the palms, long low halls with curved white ribbed metal roofs (probably the 2013 canopies).
Between them: grey stone fountain blocks with arched niches, tall ribs, bins. A brown timber stage stands at one side. Far off: brown and beige buildings, a telecom mast.
Wet or polished floor by day mirrors people and sky (p10). Date of p10: uploaded Feb 2023, real date unknown.
**Correction**: p05 is NOT the plaza: it is the qibla gate front of the Husayn shrine (sign «باب القبلة», clock tower between the minarets); its Commons caption is wrong.
Night there: front washed blue-violet, green windows, red lights on the arch, orange-gold minarets, two green light palms, floor mirroring all of them.

### More from the photo archive (uploads Sept 2024 to June 2026; grade C, seen on a contact sheet)
- Side strips now: white arched fountain niches in a row at the garden's edge (p20, p25), iron fence with globe lamps and flower pots (p36), bougainvillea on the gold ribs (p20, p35), low grey barriers (p29, p40).
- Buildings behind both palm rows: flat-roofed blocks of several storeys, lit signs at night (p33, p37, p39, p45). One by one: not done.
- Ribs carry banners in rows: yellow on feast days (p25, p45), black with red or green edges in mourning (p24).
- Floor: the axis ornament and dark cross bands show best from above (p27, p33, p45, p46). Wet floor mirrors domes and gates (p29, p30, p41, p42).
#### Night colours by position
| Place | Ordinary and feast nights | Mourning nights |
|---|---|---|
| ribs and palms | green (p23, p31, p32, p37-p39) | red (p06, p07, p21) |
| masts | cold white (p31, p32, p39) | cold white |
| garlands between masts | blue, red, green (p03, p31, p32) | dark (p06) |
| domes, minarets | orange-gold, green galleries (p03, p04, p39) | gold (p06); reddish in p21, exposure not known |
| al-Abbas front | green-turquoise wash (p03, p39) | not seen |
| Husayn front | white, green windows (p04) | red-pink (p06) |
#### Viewpoints that return (8, my selection, not a count of use)
1 axis to Husayn (p02, p42, p06); 2 axis to al-Abbas (p01, p41, p03); 3 high from the Husayn end to al-Abbas (p45, p46, p33?, p39); 4 high from the al-Abbas end to Husayn (p21, p27?, p37?);
5 along one rib row (p25, p40, p07); 6 from the side garden (p20, p26, p35); 7 wide at blue hour (p32); 8 qibla gate of the Husayn shrine (p05). "?" = which shrine is far off is not confirmed.
**Opening view, recommended**: 3, high on the axis at the Husayn end, looking to al-Abbas: day p45, night p39 (closer lens). Alternative: 1, day p42 or p02, night p06.
#### p45 opened: the recommended opening view, camera estimated
35 mm lens on a full-frame body (EXIF; p39 and p42: 70 mm), so about 54° across; EXIF clock (2018) not trusted, uploaded Feb 2026. On the axis at the Husayn end, high (roof level,
exact spot unknown), looking along the plaza to al-Abbas with a slight downward tilt. Height 12 to 16 m (D: from visitors of 1.7 m and the 4.4 m ornament, horizon guessed). Compass heading not measured.
Seen in p45: left, at least 9 flat canopies across the side strip, white tops, dark blue edge, white posts on blue feet; a barrier line; blue bins. Right: further canopies with green edge,
a timber stage, a line of white marble arched fountains, grey metal cabinets, iron fence, gold ribs each with a large round caged FAN on its stem (p24), a yellow or green banner between each pair.
Mast signs 52, 53, 54, 55 rise towards al-Abbas on the right. Palms two or more deep each side, crowns about level with the rib tops. A line of small potted trees stands on the axis at mid-plaza.
Behind the palms: beige, brown and grey concrete and brick blocks, about 3 to 8 storeys, roof tanks, unfinished frames, a tall lattice telecom mast right of the shrine.
People: mostly black abayas; men in jackets, some in dishdasha and headcloth; two in pale waistcoats (possibly staff: unconfirmed); wheelchairs.
Correction: p45 shows the "light flat frames" have blue edge on the Husayn half and green on the al-Abbas half (also p10).
#### Night on an open floor (p12, 2020 upload; opened)
Marble almost white under cold white masts, soft streaks of each lamp and of the gold domes; ornament dark green-black with grey veins, bands beige / white / beige. Palms and
ribs green; canopies white-lit with blue edge; the Husayn corner building white-lit with green signs at its gates; red hotel-type sign on the side; sky black. The Husayn end opens into a wide forecourt round the corner of the shrine.
#### Arbaeen dusk (p11, 2020 upload; opened)
Ribs and palms red, mast lamps cold white, black cloth hung in a line along both rows, signs green, crowd over the whole floor, mostly black clothes, some barefoot. Camera near the al-Abbas end; large squares of the ornament at the feet.

### Where to go on after round 2 (replaces the list above where covered)
- Open at full size p20-p47 and the unopened faces; count palms, ribs, canopies and masts on p33, p45, p46 (none counted yet).
- Buildings one by one, west to east: NOT done; use p33, p37, p39, p45, p11, p12.
- Tall al-Zaynabiyya and the Camp: NO photo yet. Camp panoramas and the outside of the Zaynabiyya gate were queued, the server was too slow; scene lists at `db.php` of L1.
- Heights and spacings above rest on one assumed camera height: check against a satellite image. Which shrine is far off in p27, p33, p37.
- More plaza photos: https://www.almerja.com/ph/archive.php?fid=16&page=9 and on (pages 1-8 seen; click-through to the full image is in `ph/img/large/`).
- Still untouched: underground levels, toilets, checkpoints, carts, the two palms, Alqami, older streets, shrine history from 680, old photos.

## Round 3 (14:01-14:14)

### Tall al-Zaynabiyya: dated state (corrects the search summaries of round 1)
| Fact | Value | Grade | Source |
|---|---|---|---|
| Old building | 300 m²; to be replaced by one farther off, 25 m from the Ha'ir, 3,000 m² (2 Jan 2018) | A | https://www.almerja.com/more.php?idm=93818 |
| New building | 3,000 m² (18 May 2024) or 3,300 m² (17 Aug 2024); three and a half storeys under a dome. Trust 3,300, the later and more exact | A | idm=230737; idm=238127 (same address) |
| Progress | 29 Oct 2023: 60 % in all, mirror work done, facade 80 %, marble dado 15 %. 13 Oct 2024: first floor 90 %, ground 89 %, cellars 30 %. 16 Feb 2025: 95 % ground and first, cellars 60 % | A | idm=215312; idm=243185; idm=254684 |
| Openings | first floor opened 17 Aug 2024 for Arbaeen; opened to visitors again 6 Aug 2025; 21 Nov 2026: parts at 98-99 %, first phase of the whole court to open "within six months or a little more" | A | idm=238127; idm=271796; https://almerja.com/newsReading.php?idm=322668 |
| So today | built and in use at big visits, not finally opened (Nov 2026) | A | as above |
| Aqila Zaynab court around it | total about 160,000 m² (2026) or over 50,000 m² (2019: probably the court alone); 116,000 m² built (2025); 250 m tunnel under it from the end of Shuhada street to the middle of the qibla-gate street; Imam Husayn cellar 5,300 m², 11 m deep; Ali al-Akbar hall 2,500 m² | A | idm=322668; idm=121112; idm=254684 |

### History: the Husayn shrine (Arabic WikiShia, https://ar.wikishia.net/view/حرم_الإمام_الحسين_(ع) ; AH dates as given, not checked elsewhere)
| AH / CE | Event |
|---|---|
| 61 / 680 | burial after the battle |
| 65 / 684-5 | building by al-Mukhtar: a roofed shelter with a mosque, doors south and east |
| 146, 158 / 763, 774-5 | destroyed by al-Mansur; rebuilt by al-Mahdi |
| 232-247 / 846-861 | destroyed four times by al-Mutawakkil. The page gives 232, 263, 273, 247: 263 and 273 fall after his death, so they are errors |
| 279 / 892 | repairs by al-Mu'tadid |
| 369-372 / 979-983 | Buyid building of both shrines (search summary of https://forums.alkafeel.net/node/104996) |
| 980, 984 / 1572, 1576 | Safavid repairs and gilding |
| 1195 / 1781 | qibla gate rebuilt, tiles on the court walls, mirrors inside |
| 18 Dhu al-Hijja 1216 / April 1802 | Wahhabi sack; rebuilt with money from India. The page says 1801; the AH date gives 1802 |
| 1258 / Jan 1843 | assault on the city by the Ottoman governor |
| 1273 / 1856-7 | traveller: court 90 × 70 cubits, six gates, 14 two-storey rooms on the qibla side |
| 15 Sha'ban 1411 / 1 March 1991 (the page's date for the army's assault; not checked) | tanks and army: both shrines badly damaged, the top of one Husayn minaret broken, the market between the shrines razed |
| after 2003 | court roofed ("recently"), see the Husayn areas |
Figures there: court 15,000 m², building 3,850 m², dome 37 m, 65 iwans, 8,024 gold tiles: for the other areas to judge.
**al-Abbas shrine** (https://ar.wikishia.net/view/حرم_العباس_(ع) ): 10,973 m²; a shelter over the grave known in the 2nd c. AH; Buyid, Safavid and Qajar works; new zarih 2016.
**Contradiction**: this page puts the shrines "about 300 m" apart, the plaza pages 378 m. Edge to edge against centre to centre may explain it: check on the map.

### The Camp (al-Mukhayyam)
| Fact | Value | Grade | Source |
|---|---|---|---|
| Court roofed | 1,200 m², steel and concrete, covered with Karbala tile carrying verses and prayers; first announced done Jan 2019, again near the end Nov 2023, 98 % on 24 Apr 2024 | A | https://www.almerja.com/more.php?idm=112739 ; idm=215843 ; idm=228806 |
| Tents on the new roof | five small, 10 × 5 m, and one large, 10 × 12 m: steel frames covered with tile | A | idm=228806 |
| Domes | two, of Imam Husayn and of al-Abbas; both raised 1.5 m; the al-Abbas one is 17.5 m high (was 16), 11.5 m wide, now concrete and steel with GRP tile (26 Mar 2024) | A | https://www.almerja.com/more.php?idm=226367 ; idm=228806 |
| Front and side faces | new, 3 m high part added | A | idm=228806 |
| Enlargement | still going on, 19 July 2026 | A | idm=307609 |
| Place | south-west of the Husayn shrine; first building 10th c. AH; oldest photo said to be 1909 | A | search summary of https://fa.wikishia.net/view/خیمه‌گاه |

### How the plaza was made (thesis = https://repository.uwtsd.ac.uk/1030/1/503584.pdf, saved as pdf/thesis.pdf; EN-W = https://en.wikipedia.org/wiki/Bayn_al-Haramayn)
| Date | What | Source |
|---|---|---|
| before | quarter called Bab al-Najaf; one main street, Ali al-Akbar Street, and alleys | EN-W |
| 1973, 1975 | ministry takes the shrines over; expansion group formed | EN-W (WikiShia gives 1979-80 for the group) |
| 1979-80 | clearing for a **pedestrian street** between the shrines: a mosque pulled down 1979, two schools 1980; part of the Husayn market 1980, the rest 1991 | thesis text; EN-W |
| 1984-87 | new money; formal opening 2 Feb 1987 | WikiShia |
| 1980 | photos captioned 1980 of the finished pedestrian street with two- to three-storey buildings on both sides | thesis p. (PDF) 117 |
| March 1991 | city centre destroyed, above all between and round the shrines | thesis |
| after 1991 | empty yard **160 m wide × 300 m long** (thesis); 160 × 350 m (EN-W) | thesis; EN-W |
| early 1997 | municipality **paved it with concrete and planted date palms**; owners round it allowed to build hotels, without an overall plan | thesis |
| 2010-13 | asphalt broken up, marble, canopies, 58 lamps | S4 |
**Contradictions**: first clearing 1979-80 (thesis, EN-W) or after 1984 (WikiShia): most likely two steps, street first, opening 1987. Trees: 1994-5 (WikiShia) or 1997 (thesis, written close to the time: trusted more).
Length 300 m (thesis, yard), 350 m (EN-W), 378 m (all encyclopaedias, shrine to shrine).
In 1935 a third minaret (al-Abd) of the Husayn shrine was pulled down (thesis); it is the one at right in p94. In 1948 roads were opened round the shrines and schools cleared (thesis).

### What the Tall and the Camp look like
- **Old Tall** (p65-p70, p102; gone): small one-storey tiled block, wall top with a white-on-blue band, arched wood-framed windows, corner porch on slim columns, two green signs on the roof, one small pointed blue tiled dome. p67 shows an earlier brick block at the head of a flight of steps.
- **New Tall** (p60-p62): wide tiled front in turquoise and blue; tall gate block with pointed arch and vertical script panels, two arched bays or more each side, upper storey set back; six arches on the long side (p62). Sign «السلام عليك يا بنت علي المرتضى» (p60). Inside: mirror work and tiled piers (p63). Dome shape outside after completion: no photo.
- p64: hall with pale blue tiled piers on green onyx feet, white star vaults: may be another hall of the court.
- **Camp outside**: blue and green tiled gate, verse band, two domes: green with blue medallions before (p71-p74, p77), blue patterned tile now (p80, p107). Tile-covered pointed tents in cream and brown on the roof (p103). In 1995 plain brick gate, white walls, blue dome (p101).
- **Camp inside**: roofed court with marble dado, tiled walls, arched windows outlined in light, mirror and tile ceilings, chandeliers (p81-p86, p105); two rows of low marble arches along the carpeted way (p104), which stand for the tents' litters (the last point is my reading, unconfirmed).

### Best old photos for a second era, and how strong the evidence is
Aerial about 1970 (p90): both shrines in ring roads, dense houses between: good for the layout, poor for detail. Street 1980 (p97) and bare yard after 1991 (p99): two views each, clear. Qibla street 1970 and 1995 (p98), 1932 (p92). Map 1918/1944 (p91, p96).
So: "pedestrian street of 1980" and "bare yard of the 1990s" could be built roughly; "old quarter before 1979" only as a plausible fabric, not house by house.

### Buildings behind the palm rows, seen from the Husayn end to al-Abbas (p45, p33; opened)
North = left, south = right (from the bearing of about 77°). Nearest first; storeys counted where visible above the palms, so lower limits.
| Side | From west to east | 
|---|---|
| North | 1 long low building, red-brown pitched roof edge over a white window band, brown walls (p33). 2 two to three storeys, brown arched ground part, corrugated pale roof hut, large white billboards and a green flag on the roof (p45). 3 beige and grey blocks with stacked roof huts, 3-5. 4 tall beige-brown block with red ring sign, about 5-6, masts. 5 white-trimmed low block, 3. 6 mixed brown blocks to the shrine, 4-5 |
| South | 1 long brown brick building with pointed arched windows, 2-3, sheds and a green sign on the roof (p33). 2 low roofs with tanks, laundry, sheds, 3. 3 unfinished grey concrete frame, about 7-8. 4 cream block with square windows, about 5. 5 brown block with roof canopies, 4-5. 6 lattice telecom mast on a stepped beige building. 7 tall narrow beige tower near the shrine, about 7-8 |
| Ends | west: Husayn shrine front, two storeys; east: al-Abbas front, one tall storey, blue screen at the right |
Ground floors and shop fronts are hidden by palms and canopies in every photo seen.

### Camera of p45, solved (replaces round 2's estimate)
Frame of the geo area: metres, x east, y north, origin 32.616755 N, 44.034499 E.
| Value | Result | How |
|---|---|---|
| Lens | 35 mm on a 36 × 24 mm sensor: 54.4° across, 37.8° high; the file has the sensor's full pixel count, so not cropped | EXIF |
| Height | **12.5 m ± 1.5** above the plaza | ornament 4.4 m wide and visitors both put the bottom of the frame 36 m away; ornament again at 54 m |
| Tilt | about 1.3° down (0-3°) | gate foot of al-Abbas, 218 m off, with that height |
| Place | x about -109, y about -41 ± 5: the roof edge of the Husayn shrine's front to the plaza, on the ornament's axis | front line from OSM; five al-Abbas points give y -37 to -49 |
| Heading | about 80° ± 1.5 (to the right of dome-to-dome, 76.4°) | palm rows bear 80° (OSM); same points |
Grade C. Check: al-Abbas dome then measures 15.5 m across (satellite 16, OSM 17). A free least-squares fit over all points did NOT settle (4-8 m misfits in the plan points), so place and heading are from the axis and front line, not from that fit.
**For the al-Abbas area**: from this camera the gold dome's tip stands about 29 m and the minaret caps about 37 m above the PLAZA floor, not 39 and 44 m (OSM tags the dome 30 m). Grade C, ± 3 m.
Scene use (z = -y): camera (-109, 12.5, 41), looking 80° from north, 1.3° down, vertical field 37.8°.

### More on the Tall
New dome reported installed 17 Dec 2024 (https://shiawaves.com/english/news/islam/iraq/115565-new-dome-installed-at-tal-e-zainabiyya-in-holy-karbala/ , search summary). Old Tall: about 5 m above ground, blue dome, rebuilt 1398 AH / 1977-8 (search summary of https://en.wikishia.net/view/Al-Tall_al-Zaynabi ). OSM (geo area): 37.9 × 36.1 m at 32.61585, 44.03106; the Camp 65.4 × 54.8 m.

### Later eras seen in photos (added 14:11)
- **Late 1980s** (p111, p97): open street, tan square slabs in rows, long modern two-storey yellow-brown block with upright ribs on the north side, low shops with awnings on the south, slim lamp posts, no palms.
- **After March 1991** (p112, p99, p118): rubble, collapsed concrete arcades, bare earth with one cleared path. Outer walls then: Husayn shrine tall blue-tiled arches on a curved wall (p112); al-Abbas plain brick with blind arches (p117). Damage: holes in the al-Abbas dome (p113), its clock tower broken (p117).
- **Evidence now**: late-1980s state medium to good (three views, both directions); 1991 ruins good; before 1979 weak in detail, good in plan (p110, p91).
- The new Tall's dome in Dec 2024 was a bare steel frame of ribs (p116), so "installed" meant the frame; its finished look is still unknown.
- **al-Abbas shrine, dated** (Arabic WikiShia): 1032 AH / 1622 dome tiled, attributed to Tahmasp I (he died 1576: name or date wrong); 1216 / 1802 sacked, then rebuilt by Fath-Ali Shah; 1236 AH silver zarih, credited to Muhammad Shah (ruled from 1250: also wrong); 1305 AH date on the dome; 1955 dome gilded, 6,418 gold tiles; 1385 AH / 1965-6 zarih; 1991 shelled; 1431 AH / 2010 minarets gilded; 2016 zarih.

### Lead for husayn-in
Old and recent zarih photos: http://commons.wikishia.net/w/images/e/e5/صورة_قديمة.jpg and http://commons.wikishia.net/w/images/9/96/مرقد_الإمام_الحسين.jpg

### Number plates of the masts {#mast-plates}
Read on enlarged crops, 22 Dec 2026 (C). White frame, left half green with European figures, right half blue with Arabic ones, the same on both faces, on the side of the mast towards the axis, about 6.4 m up (height by eye).
| Row | Read | Not read |
|---|---|---|
| South, from the Husayn end eastwards | 51 (p02 dim, p37), 52-55 (p45), 57 (p32) | 56, 58 |
| North, from the Husayn end eastwards | 66, 65, 64, 63 (p02), 61 (p24, p39), 60 (p32) | 62, 59 |

57 and 60 face each other in p32, 51 and 66 are the first at the Husayn end: so 51-66, **eight masts a side**, about 21.7 m apart on the 152 m of the rows (round 2 measured about 23 m; an earlier build had nine at 19 m).

### Side rows, close (p24, p37, p39 opened, 14:12)
- **Fans**: large round white caged fans, one on each rib's stem, facing the plaza (p24, p45). Whether they spray mist is not seen.
- **Rib**: round gold-brown pole, curved in the upper half, with an LED strip along the top side and one white tube lamp on a short arm (p24). Rows of small warm bulbs along the ribs at night (p37, p39).
- **Long canopy behind the palms**: low barrel roof of white ribbed metal on teal beams and posts with capitals (p24); its west end is an open arch, outlined green, with lace-like light ornament in white and gold (p33, p37).
- **Palms**: trunks bare to about the canopy roof, old leaf bases left on, warm grey-brown; shrubs and bougainvillea under them (p24).
- **South side at the west end** (p37, night): a row of buildings of about 3 storeys behind the palms, ground floor of bright shop fronts, walls in brown and beige with patterned panels, windows lit; a low kiosk with a lit glass front and red-on-green sign stands on the plaza's south-west side.
- **Night signs on the buildings** (p39): red neon ring sign on the north; green and red roof signs near the al-Abbas shrine on the south. Leave them as plain coloured light, no names.
- The far shrine in p33 and p37 is al-Abbas (dome left of two minarets): both are from the Husayn end, like p45 and p39.

### Where to go on after round 3 (this list replaces the earlier ones)
- Tall: photo of the finished outside and dome; no open interior view (p63 is small, p64 not certain to be the Tall).
- Side buildings: ground floors; exact position of each (match p45 to OSM with the solved camera); mid-plaza and east end from the other direction.
- Counts of palms, ribs, masts, canopies: still none; heights and spacings of round 2 hang on one assumed camera height.
- Check of dome and minaret heights above the plaza (see "Camera of p45").
- Not touched: underground levels, toilets, checkpoints, carts; the two palms of al-Abbas; the Alqami; older streets beyond p92, p98; servants' uniforms (p23 shows one khaki kind). History dates rest mainly on one encyclopaedia, with errors noted.
- Unread: thesis chapter 6, pp. 266-316 (the area between the shrines); two papers in pdf/. Unopened: p10u, p11d, p11u, p12d, p12u.

# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).

Scene units are metres. "Build log <date>" means the logs in `briefs/` (and `docs/scenes/tomb-of-ferdowsi.md`
section 4, which collects them). Photo names (r…, c…, s…, cm…, d…, front.jpg, faces.jpg) are files in `refs/`;
r048 and d3 are frontal long-lens views of the tomb, r086 the classic axial view, r149 and r224 aerials.

## Place
| Fact | Value | Source |
|---|---|---|
| Map pin | 36.4861 N, 59.5175 E | `src/places.js` |
| Built | first tomb 1928–1934 for the millenary, rebuilt in the same form 1964–1968; poet died c. 1020 | `src/places.js` (`age`) |
| Building finished | 1313 SH (1934), with the millenary; rebuild finished 1347 SH (1968) because the first building settled | https://fa.wikipedia.org/wiki/آرامگاه_فردوسی |
| Verse panels (published) | four marble panels, one per face, each about 4 × 1.5 m, 12 couplets each (48 in all); the south (pool) panel has the opening couplets | https://fa.wikipedia.org/wiki/آرامگاه_فردوسی |
| Site and building (published) | complex about 6 ha; building footprint 1,043 m² | https://fa.wikipedia.org/wiki/آرامگاه_فردوسی (not checked against the scene) |
| Material | mainly white marble | https://en.wikipedia.org/wiki/Tomb_of_Ferdowsi |

## Site plan
Frame: the scene's metres, x right when facing the tomb from the pool, z toward the pool, origin under the cube's middle
(36.486104 N, 59.517541 E); the -z axis looks 44.9° east of north. Code: `src/scenes/tomb-of-ferdowsi/plan.js`.
Grades: A published, B from a scaled plan or satellite view, C from photos, D estimate. "Sat" is a free world satellite
basemap (zoom 19) turned into this frame; it sits 1 m left and 2 m toward the pool of the OSM outlines, corrected.

| Fact | Value | Grade, source |
|---|---|---|
| Garden inside its fence | 277 × 225 m | B, OSM way 187756493 |
| Long pool | 13.7 × 41.4 m (x ±6.85, z 34.4–75.8). Two travel pages say 10 × 30 m | B, OSM way 187758074, sat |
| Terrace | 29 × 29 m; with its four stairs 35.6 m | B, OSM ways 187758045, 966196557 |
| Stairs | south 11.4 m wide, east, west and north ~6.2 m; 11 steps each | B, OSM ways 966196562–604; 11 steps counted on r074 |
| Lily ponds | 8.8 × 11.2 m, corners cut; x ±29.6–38.4, z 51.2–62.4 | B, OSM ways 353167658, 353167659, aerial r034 |
| Statue | near the outer edge of the eastern pond, middle of its long side, facing the long pool: (36.6, 56.8), yaw −90° | C, aerials r034, r149; r050 |
| Ring of flower beds | x 12.6–16.3, z 25–85.4, 3.6 m wide, three pieces a side, open on the axis | B, sat; pattern from r034 |
| Plaza | x ±24, z −26.5 to 91 | B, sat |
| Small basins | 4.4 m square on the north, west and east axes, 35–38 m from the middle | B, sat, r034 |
| Trees | 522 crowns placed from the sat view (`treeplan.js`); trunks along the plaza set back under their crowns | B |
| Buildings not built yet | museum 20 × 24 m at x −89…−65, z −14.5…5.6; library; treasury; eastern pavilion; shop; service buildings | B, OSM (site map) |

## Terrace
| Fact | Value | Grade, source |
|---|---|---|
| Height | 1.65 m: 11 steps of 15 cm. OSM gives 1.4 m (11 × 12.7 cm) | C, r074 counted, step height D |
| Parapet | 0.85 m over the floor, coped; sloping walls beside the stairs | C, r074, r080, r139 |
| Inner platform | 20 m square, two steps up, its own parapet 0.72 m, open 3.9 m in the middle of each side | B sat, C r080, s8 |
| Floor | hexagonal slabs ~0.62 m across | C, s8 |
| Windows | five low barred openings per wing on the east and west walls (one narrow, four wide) | C, r139, r213 |
| North pools | turquoise, either side of the north stair, x 3.7–14.5, wall 0.95 m | B sat, C r034, r139 |
| Sunken stairs | along the west wall, x −17.2…−14.5, open at the far ends; 25 steps down | B sat, C r213; depth from the hall's |

## The hall under the terrace
| Fact | Value | Grade, source |
|---|---|---|
| Hall | 30 × 30 m, 5 m deep; ~900 m² | A, travel pages in SOURCES.md; https://iranicaonline.org/articles/ferdowsi-iii |
| Entrance | on the west | A, the same |
| Columns | 20 below, 8 above, regular twenty-sided, 0.70 m thick, 4.60 m high, marble (one page says 24 below) | A, the same |
| Column grid | 8 round the well at (±3, ±4) and (±4, ±3); 12 in the outer ring at ±3 and ±10 | C, read off r070, r066, r008: check |
| Well over the grave | ~7.4 m square, with a lattice balustrade | C, r070 |
| Gravestone | marble, 0.90 × 1.54 × 0.5 m, on two low granite steps | A size; C steps, r066 |
| Wall and floor marble | walls 20 × 50 cm; floor 90 × 90 and 40 × 90 cm | A, travel page |
| Ceiling of the shaft | stepped, mosaic tile, 23 m over the hall floor; here 22.4 m | A; pattern C, s34, r070 |
| Reliefs | east wall: two, either side of the verse tablet and the gilt medallion; long ones on the side walls; six plaques on the stair walls | C, r070, r011, r072, s186–s217; which side wall holds which scene is not known |
| Gallery | level with the platform; three tiled panels a side between palm-stem borders, marble above | C, r070 |

## Tomb (`tomb.js`, constant `T`)
First measured on r086 with the cube's width as scale (build log 2026-12-15), re-measured on r048 and d3 in round 7
(build log 2026-12-20). Ratios are of the cube's width over the cornice.

**True size (22 Dec 2026):** the sizes below are the module's own units. They were scaled from a cube taken as 11.8 m;
the satellite view shows the roof 10.7 m wide, OSM draws the cube 9.8 m (10.9 m over the columns), and the published
height is 18 m. So the tomb is set at 0.85 across and 0.83 up: walls 10.0 m, cornice 10.8 m, top 18.5 m over the
garden. The lower tier was remeasured on r080 (tier : plinth : skirt : cube = 40 : 37 : 15 : 135) and is now 3.0 units
high (2.5 m); the skirt is three slopes and two steps (r074); the entablature breaks forward over the middle columns
(r074, r139, r213). The rows Terrace, Stair, Terrace vents and Ledge below are superseded by "Terrace" above.

| Fact | Value | Source |
|---|---|---|
| Terrace | 38 m across, 2.6 m high (15% of the height in view; r086 14.5%) | build log 2026-12-15: measured from photo r086 (first read 3.2 m / 16 steps, lowered) |
| Stair | 15 m wide, 13 steps, 0.20 m rise, 0.34 m tread | build log 2026-12-15 (r086); `docs/scenes/tomb-of-ferdowsi.md` §4 |
| Terrace vents | 6 small dark vents per wing face | build log 2026-12-20: seen on photo r033 |
| Ledge | 18.7 × 0.55 m (first 20 m) | build log 2026-12-15 (r086), narrowed with the cube 2026-12-20 |
| Lower tier | 17.1 × 1.8 m; widest tier 1.42 × the cube | build log 2026-12-20: measured on r048 and d3 |
| Skirt | 1.05 m, chamfered | build log 2026-12-15: measured from r086 |
| Plinth | 15.3 × 2.35 m (1.27 × the cube) + 0.25 m slab | build log 2026-12-20: r048, d3 |
| Cube | 11.8 m square (was 12.7), 10 m high; height 0.77–0.80 of the width | build log 2026-12-20: r048, d3 |
| Columns | 12, 7.0 m, radius 0.36 m; middle pair at ±2.65 m; column (base to bull top) 0.69 of the cube's height | build log 2026-12-20: d3 at 4×, front.jpg |
| Corner columns | run to the entablature, capital top at 0.84 of the cube's height | build log 2026-12-20: r048, d3 |
| Bays | corner bay 0.55–0.57 of the middle bay | build log 2026-12-20: r048, d3 |
| Square panel over the middle capitals | ~1.6 m | build log 2026-12-20: r048, d3 |
| Inscription panel field | 3.22 × 5.17 m, 12 rows × 2 cartouches; frame from the columns' bases (0.3 m) to 5.95 m | build log 2026-12-20; front.jpg, s219, s223, s225, cm1 |
| Winged figure | pool (south) face only, between the middle pilasters, 7.0–8.48 m up, level with the square panels | build log 2026-12-20: front.jpg, big_s141, faces.jpg, r048 |
| Other faces | small pierced quatrefoil over the panel | build log 2026-12-20: faces.jpg, s219, s225 |
| Lower attic | 9 × 2.3 m; width 0.70–0.72, visible height 0.14 | build log 2026-12-20: r048, d3 |
| Upper attic | 5.5 × 1.85 m; width 0.42–0.44, height 0.095–0.098 | build log 2026-12-20: r048, d3 |
| Attic openings | 11 small X crosses per face in 7 columns 0.88 m apart (4 doubled, 3 single) | build log 2026-12-20: r048 at 5× |
| Stone | one pale grey-white veined marble, slight ivory/buff/cool-grey block differences, grey veins and joints; the warmer peach/salmon tones of r048 are its low sun | build log 2026-12-20: faces.jpg, big_s224, big_s141, front.jpg in flat light |
| Plinth band | pool face only: two lines of prose recording the building's making (names people; left plain in the scene) | build log 2026-12-20 (pass 6): photo cm20 |

## Garden and pond
Superseded by "Site plan" above where they differ (the earlier rounds had no scaled plan): the long pool, the fountain
posts' grid, walks and beds, the statue's pond, the placement of the statue.

| Fact | Value | Source |
|---|---|---|
| Fountain heads | three clusters along the pool, eight round one, ring ~3.3 m, first ~9 m from the tomb end | C, aerials r034, r224 |
| Paving | pale marble slabs crossed by zigzag bands of river cobbles, cobble medallions ~1.3 m with twelve spokes | C, s143, s134, r139, r034 |
| Lamp standards | dark pole ~4 m, tapered glass lantern wide at the top | C, r034, r050, r082 |
| Long pool | 28 m wide (first read 28 × 48 m), now z 33.5–76.5, a ~14 m paved forecourt to the stair foot | build log 2026-12-15 (r086); 2026-12-19 (aerial r224) |
| Fountain posts | quincunx, rows every 5.2 m, x = ±2.75, ±8.25 / 0, ±5.5; slim drums ~0.35 m across (later girth × 0.76), 0.47 m out of the water, collar and six-lobed bud cap | build log 2026-12-15 and 2026-12-19: r086, r314 |
| Walks and beds | pool walk to the knot beds at x 18.5, beds 3 m, outer walk to x 27 | build log 2026-12-19: aerial r224 |
| Statue's pond | 12 × 16 m basin at x 36–48, z 22–38: right of the long pool, level with its tomb end, ~42 m off the axis; water 0.13 m | build log 2026-12-20 (pass 4): aerial r149 zoomed; also r050, r048, r082, r092, r079, r153, r094, c1, c2, c6 |
| Pond hedge | 1.0 m clipped hedge across the tomb end, two runs with a gap; stone bench before it | build log 2026-12-20 (pass 5): r082, r094 |

## Statue
| Fact | Value | Source |
|---|---|---|
| Pose | seated (not standing), upright ~5° forward, head ~12° to his right and ~6° down; pen in the right hand, open book on the left thigh, books stacked at the feet, rough rock seat | build log 2026-12-19 (pass 3): c1, c3, c4, c5, c7, c8, c9 |
| Placement | at (46.2, 30), at the outer edge of the lily pond, turned 34° from the axis direction | build log 2026-12-20: r050 (chest and knees at ~45° to the lens) |
| Scale | 1.6 × life; 2.3 m from slab top to turban top (1.44 m at life size) | build log 2026-12-19 (pass 3) |
| Heights above the slab, life size | turban top 1.44, brow 1.27, eyes 1.22, nose tip 1.17, chin 1.13, beard tip 1.08, shoulders 1.03, elbows 0.76, pen hand 0.70, book 0.50–0.65, knees 0.47 | build log 2026-12-19: measured on c1 (1 px = 1.14 mm life) |
| Shoulders | outer width 0.42 m life (first read 0.49) | build log 2026-12-20: c1 |
| Beard | mouth to beard end ~0.06 m life | build log 2026-12-20: c7 |
| Turban | 1.22 × the face's width; crown about the face's height | build log 2026-12-20: c4, c9 |
| Plinth | dark speckled polished granite 1.62 × 2.1 m, 0.36 m above the water; rough-pitched marble slab ~1.19 × 1.7 × 0.12 m | build log 2026-12-19: r094, c1, d1 |

## Inscriptions
The four panels' 48 couplets are in `src/scenes/tomb-of-ferdowsi/texts.js`, each panel read row by row from close
photos and matched against the Shahnameh text on ganjoor.net (build log 2026-12-20, pass 6). The panels' own spellings
are kept. Order round the building: south → west → north → east.

| Panel | Text (first couplet) | Source |
|---|---|---|
| South (pool face) | «بنام خداوند جان و خرد / کزین برتر اندیشه برنگذرد» | photo front.jpg (Commons "Tomb of Ferdowsi - Front facade"); ganjoor.net Shahnameh opening; https://fa.wikipedia.org/wiki/آرامگاه_فردوسی (the south panel holds the opening couplets) |
| West (over the door) | «چو بشنید از ایشان سپهبد سخن / یکی نامور نامه افکند بن» | photos s223, s225 (https://commons.wikimedia.org/wiki/File:Tomb_of_Ferdowsi,_Tus,_Mashhad,_Iran_(150).jpg and the same series (151), (152)); ganjoor.net |
| North | see `texts.js`; rows 6, 7 and 10 are vulgate lines not in the critical text, legible on the photo | photo cm1 (https://commons.wikimedia.org/wiki/File:Ferdosi_Tomb2.jpg); ganjoor.net |
| East | see `texts.js`; rows 1–2 and 4–7 are well-known vulgate closing lines | photo s219 (https://commons.wikimedia.org/wiki/File:Tomb_of_Ferdowsi,_Tus,_Mashhad,_Iran_(146).jpg); ganjoor.net |
| Statue's pedestal | only a small name plate; not reproduced | build log 2026-12-20: c1, c8 |

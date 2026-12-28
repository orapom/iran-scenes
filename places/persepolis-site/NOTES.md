# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).

The master list stays in `src/scenes/persepolis-site/PLAN.md` (every number with its grade); this table copies it
and adds the facts logged in the build logs (`briefs/*progress*`). Grades: **A** measured and published (mostly the
1953 excavation report, see SOURCES.md "Other sources"), **B** measured here from satellite imagery or a scaled plan
(about ±1 m), **C** read from photos (±10-20 %), **D** an estimate standing in. For the complete state: **M** measured,
**T** excavated trace, **A** analogy (low where marked). "The report" below is the 1953 excavation report.

## Frame and datum

| Fact | Value | Source |
|---|---|---|
| Turn of the terrace axes | 21° west of true north | the report (all buildings 19-21° off the cardinal points); satellite 21 ± 1° (B) |
| Report datum | ±0 = the Great Stairway's bottom landing, 11.71 m below the top landing; report height h = site y (h − 11.71) | the report (A) |
| Place (`src/places.js`) | lat 29.9349, lon 52.8899; Fars, Marvdasht county | `src/places.js` |

## Terrace

| Fact | Value | Source |
|---|---|---|
| Sides | W ≈ 455 m, N ≈ 300, E ≈ 430, S ≈ 290; central N-S axis 428 m, E-W 300 m | the report (A) |
| Greatest extent as built | 468.5 m along the terrace (tz −106.5 … 362), 319.6 m across it (tx −23.6 … 296); the sides run in steps, so not to be set side by side with the report's four figures | `OUTLINE` in `src/scenes/persepolis-site/frame.js`, read 28 Dec 2026 |
| Main part of the west facade | ≈ 375 m straight; the ends and the N and S faces run irregularly | the report (A) |
| West front outline (terrace frame, outer wall face) | listed point by point in `PLAN.md` "The terrace" (NW tip (9.4, −106.5) … stair niche at tx −7.6 … bastion west of the Apadana at tx −23.6 … SW corner (−10, 345)) | satellite (B) |
| North, south and east faces | massing lines only; east edge against the mountain at tx ≈ 275-285 | estimate (D) |
| Plain at the stairway | one riser below the bottom landing: y ≈ −11.82 | the report (A) |
| Terrace west of the Apadana, the Tachara, Palace H | 14-15 m above datum (y ≈ +2.3 … +3.3; model +2.6) | the report (A) |
| North-west terrace top | never fully levelled: rock outcrops, unexcavated earth, ≈ 0 … +3 m | the report (A, text), heights D |
| Masonry | grey limestone, polygonal or staggered blocks fitted without mortar; top course once tied by iron dovetail clamps in lead (gone, hourglass sockets remain) | the report (A) |
| Courses and blocks | courses 0.6-1.6 m high, blocks 1-4 m long | photos (C) |
| Foundation-inscription stone (S face) | 7.20 × 2.05 m | the report (A) |
| Old mud-brick fortification | gone; at most low mounds on the N and E | the report (A) |
| Model outline (measured in the model) | W 451.5, N 288, S 285, E 385 m (E 10 % short of 430, still a massing line) | build log 2026-12-20 (`briefs/2026-12-20-progress.md`) |

## Great Stairway

| Fact | Value | Source |
|---|---|---|
| Flights | two divergent lower flights of 63 steps, then two converging upper flights of 48 | the report (A) |
| Flight width | ca 6.90 m | the report (A) |
| Riser | 11.71 / 111 = 0.1055 m | the report (A) |
| Tread | ca 0.38 m (model 0.378 nosing to nosing) | the report (A) |
| Lower flight | run 62 × 0.38 = 23.56 m, rise 6.65 m | derived from the report (A) |
| Upper flight | run 47 × 0.38 = 17.86 m, rise 5.06 m | derived from the report (A) |
| Niche | 73.5 m (N-S) × 15.2 m (E-W) | satellite 73 ± 1 × 15.2 ± 0.5 (B) |
| Bands | lower flights in the outer (west) band, upper flights in the inner band | satellite shadow wedge (B) |
| Bottom landing | 12.6 × 7.6 m at y −11.71 | derived: 73.5 − 2 × 6.9 − 2 × 23.56 (B) |
| Intermediate landings | 6.9 × 15.2 m at y −5.06 | flight width; satellite 6-7 m (B) |
| Top landing | 24.0 × 6.9 m at y 0 | derived: 73.5 − 2 × 6.9 − 2 × 17.86; satellite 26 ± 2 (B) |
| Layout along tz | landing −36.75…−29.85, lower flight −29.85…−6.30, bottom landing −6.30…+6.30, mirror north; upper flights −29.85…−11.99 and +11.99…+29.85, top landing −11.99…+11.99 | the report + satellite (A, B) |
| Layout along tx | outer face −7.60, lower flight −6.90…0.00, inner parapet 0.00…0.70, upper flight 0.70…7.60, niche back wall 7.60 | satellite (B) |
| Outer parapet (lower flights) | 0.70 m thick, top 1.0 m over the nosings where whole; ≈ 0.3 m where the restored merlons sit (the steps show between them); unrestored 0.5-0.9 m | band widths (B); photo `cm-dblstair.jpg` (C) |
| Inner parapet (upper flights) | 0.70 m thick, ≈ 0.9 m high where whole; mostly broken to 0.2-0.5 m | photos (C) |
| Merlons | 0.82 wide × 1.05 high × 0.52 thick, square-shouldered (46 % upright body, then three steps): **contradicted 29 Dec 2026**, four nearly equal tiers with a niche, probably 0.64 m high; see "The stairway's front ... read again" | photos (C) |
| Pivot sockets | three pairs of round depressions on the top landing | the report (A) |
| Today | timber covers over the treads, a timber deck on the bottom landing, steel posts with rope, a steel rail along the niche top | photos (C) |

### The stairway's front, the western wall and its parapets, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, ninth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt").
- **West of the Apadana the parapet was of BRICK** (p. 81): "undoubtedly lined with a parapet built of bricks", for the pebbled strip that lies under stone parapets is missing there; no fortress wall there either. Its form is not known. **Ours, stone merlons on every built edge, is contradicted there.**
- **Stone merlons on the stairway's flights AND landings, as built:** documented (p. 64), "at most points" by the pebbled strips alone; no size given. No six-step perron, no cornice (n. 12).
- **A merlon's form** (photograph of 19 Apr 2010, five on the northern lower flight): four tiers of nearly EQUAL height, each set in on both sides; a narrow niche within a niche through the two lower ones; ONE merlon to a parapet block, whose top is rounded and which stands a step higher than its neighbour. `geo.js` `merlon` has a tall body (46 %) and three short steps, `stair.js` two to a block: **wrong**. The Apadana's stairs have the same kind, a rectangular recess on EITHER face (p. 82, fig. 40 E).
- **Its height, 64 cm:** two Persian guide pages, no source named, so probably one root; middle. Ours 0.98 m (as built) and 1.05 m (today) are probably too big. Before building, count it against the steps (0.105 m) in a picture.
- **All merlons that stand were set up after 1840:** Coste's measured elevation (pl. 68, drawn 1840-41) shows none, broken parapets, earth over the lowest steps. When and by whom: not found.
- **The wall's stone:** near by (29 Apr 2016) blocks of very different size, small filler stones let into corners, stepped and leaning joints, hair-thin; beige-pink with grey blocks between; the brown-violet stains lie INSIDE single blocks. No course runs through on Coste's plate; by its scale the searcher took blocks 1 to 2.8 m high, 1 to 5 m long (an engraving: middle). Ours is too even.
- **The niche's end wall:** grey-brown in shade with dark streaks, three tall courses under a thin one, the wall beside it apricot where the sun falls: not dark brown.
- **Rough rock at the wall's foot** (Mousavi 2012, p. 13). He gives 18 m of height under the Apadana's western portico, the Report 14 to 15 m over the stair's foot (p. 62): the ground may lie lower there, or his figure is round. Open.
- **Horned parapet** (Mousavi 2012, p. 23, after the restorers): its blocks were FOUND by Palace H and at the foot of the south-western corner, and set up again there. Picture of May 2002 from inside: great and small by turns, plain backs, a smooth low barrel between the horns, not flat steps; pale new-looking stone. Its date is open, so leaving it out as built is our choice, not a proof.
- **Top landing:** three pairs of round sockets, "barriers of some sort" (p. 64); the first excavator (1929, p. 21) saw traces of a metal railing, the Report doubts it. Say that two diggers disagree.
- **Today:** the timber treads were laid about three and a half years before Feb 2010; climbers clear plants from the high wall season by season (Dec 2021): small tufts, no bushes.
- **Searched without result, 29 Dec 2026** (by the searcher): the fort's course and height beyond the 1953 estimate; date and measures of the horned parapet; who set up the merlons; year of the glass panes. Not searched: plaster or paint on the wall, drains' mouths in the west.

#### Claims: the Great Stairway, the western wall, the parapets
Table by a searcher, 29 Dec 2026; some rows were checked, picked by weight and not by lot, and held (63 and 48 steps, brick parapet, horned parapet, timber treads). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| Two lower flights of 63 steps part, two upper flights of 48 meet | A, T | documented | Report p. 64 (read) | - | - |
| The top landing lies 11.71 m over the bottom one | A, T | documented | Report pp. 62, 64 (read) | - | - |
| Flights 6.90 m wide, treads about 38 cm, risers about 10 cm (ours 10.55, reckoned from the height) | A, T | documented; riser reckoned by us | Report p. 64 n. 13 (read) | - | - |
| The stair stands in a niche 73.5 x 15.2 m | A, T | measured by us from photos (satellite) | NOTES.md, "Great Stairway" | - | - |
| Built under Xerxes | A | inferred by comparison | Kleiss, in Mousavi 2012 p. 16 (read there; Kleiss not opened by us); clamps and dressing, guide page (read) | - | - |
| Stepped stone merlons on flights and landings | A | documented | Report p. 64 (read): "traces of the originally crenelated parapets" | - | - |
| Merlons 0.98 m high, 0.68 m wide, a tall body and three short steps | A | guess (sizes) | `stair.js`, `geo.js` | guide pages (read): 64 cm; picture of 2010 (seen): four nearly equal tiers, niche within a niche | WRONG in form, probably too big; niche missing |
| Merlons stand again at the foot of the lower flights only | T | measured by us from photos | Commons, 19 Apr 2010 (seen): five on the northern flight | Coste pl. 68 (seen): none in 1840, so all set up later | ours up to eight, two to a block; seen: one to a block |
| Doors or barriers on the top landing: three pairs of round sockets | A | sockets documented, use a guess | Report p. 64 (read) | Herzfeld 1929 p. 21 (read): traces of a metal railing | no railing in our code; say that two diggers disagree |
| A mud-brick wall protected stairway and entrance | A | inferred: no trace | Report p. 64 (read) | a paper of the title "unfortified royal residence" (not opened by us) | - |
| That wall about 10 m high | A | guess of the excavation's architect | Report p. 64 (read) | - | say "estimate" |
| Its course, thickness, ends, merlons, loopholes, forecourt | A | guess | Report p. 64, figs 21, 26: "problematical" | - | say "guess" |
| Western wall: straight main part about 375 m, whole side about 455 m | A, T | documented | Report p. 61 (read) | - | - |
| Its top 14 to 15 m over the stair's foot by the Apadana, the Tachara and Palace H | A, T | documented | Report p. 62 (read) | Mousavi 2012 p. 13 (read): 18 m at the Apadana, from a lower ground or rounded | - |
| Fitted without mortar, polygonal and stepped blocks, once held by iron clamps in lead | A, T | documented | Report pp. 61, 64 (read) | - | - |
| Block sizes and courses: 0.6 to 1.6 m high, 1 to 4 m long | A, T | measured by us from photos | NOTES.md, "Terrace" | Coste pl. 68 (seen), by its scale: 1 to 2.8 m high, up to 5 m long, no course runs through | too even; judges say so too |
| Rough bedrock shows at the wall's foot | T | documented | Mousavi 2012 p. 13 (read) | - | a judge missed it in ours (SCORES.csv, 23 Dec) |
| Stone merlons crown every built edge of the terrace | A | guess | NOTES.md, "Complete state": spacing ours | Report p. 81 (read): west of the Apadana a parapet of BRICKS, no footing for stone | WRONG west of the Apadana |
| No fortress wall west of the Apadana | A | documented by inference of the digger | Report pp. 62, 81 (read): two small buildings too close to the edge | - | - |
| Parapet by the Tachara and Palace H | A | inferred; wall or parapet unknown | Report p. 62 (read): roughened strips, "at some time" | - | say that a wall is possible too |
| Horned parapet in the south-west: great and small stones by turns, a pair of bull's horns on each | T | documented as found and set up again | Mousavi 2012 p. 23 (read), after Tilia 1969 (source named, not opened by us); Commons, 2002 (seen) | - | tops between the horns: a low barrel |
| Its great stones 1.8 m high with horns | T | guess | `horned-parapet.js` | - | not measured |
| It is not shown as built | A | our choice | its date and building not known to us | found at Palace H's edge, where the Report has parapet strips | say that it is open |
| Wooden treads lie on the steps | T | documented | Mehr, 28 Feb 2010 (read): laid about 2006 | - | - |
| Rust and dark runs down the wall | T | measured by us from photos | Commons, 29 Apr 2016 (seen near) | near by: short stains inside single blocks, not over the joints | judges: blotchy |

## Ground and setting

| Fact | Value | Source |
|---|---|---|
| Paved square in front of the stair | tx −46…−7.6, tz −38…33 | satellite, ±3 m (B) |
| Paved entrance walk | tx −175…−46, tz −7…13 (20 m wide) | satellite (B) |
| Gravel | forecourt tz −70…62; band along the front tx −140…−46, tz −220…260 | satellite (B) |
| Paving units | rows 1.1 m deep, slabs 1.8-3.0 m in running bond, joints 1-2 cm | photos (C), build log 2026-12-20 pass 3. **Not so on the avenue** (29 Dec 2026): lanes, see "The avenue, the visitors' buildings and the lamps" |
| Pines | start ~150 m out along the avenue; none on the gravel | satellite, photos (B, C) |
| Kuh-e Rahmat along the stair's axis | rise starts ~400 m east of the top landing; +16 m at 400 m, +103 at 800, +132 at 1.2 km, +176 at 1.6 km, +357 at 2 km, ~+500 on the ridge 2.4-2.8 km out; highest in the grid ~+679 m | SRTM 1 arc-second, ±15 m (`dem.js`, 2255 points on a 100 × 125 m grid) |
| Ridge from the default view | ~10-11° above the eye | derived from the elevation data |
| Marvdasht | 9-13 km to the south-west | maps |
| Night lighting today | warm sodium orange, an even wash with darker bands, no black gaps; lamps at the wall foot and on masts round the plaza | the one night photo `lv-night-10250.jpg` (C), build log 2026-12-20 pass 3-4. **Contradicted** by a picture of the whole front of 21 April 2015: few strong lamps, a dark northern wall (below) |

### The avenue, the visitors' buildings and the lamps (29 Dec 2026)
Read and seen on 29 Dec 2026, seventh join (rows in SOURCES.md, "From the source hunt"). All T; nothing of it stood as built. Heights are by eye against people or a door.
- **Avenue's paving, to change:** in Nov 2009 grey washed concrete in long LANES running toward the terrace, open dark joints with earth and dry grass, only faint uneven lines across; no running bond. Lane width about 1.9 m by the searcher's reckoning from the joints' vanishing point (10 %, not reckoned again). The square before the stairs is still to be compared. The old paving is being renewed since Aug 2026.
- **Along the avenue, 2009:** three kinds of lamp (short posts with one small head behind the kerb; one post with two arms; tall single-arm street lamps further west); bare flag poles in a group; low tube barrier; pale block seats along the kerb; green bins; brown two-legged signs. North side near the terrace: broad-leaved trees in yellow leaf, then one great round-clipped dark evergreen; south side rose beds and hardly a tree. **Not pines there.**
- **Ticket office, WRONG in ours** (`west-today.js`: one house beside the road): in the satellite picture of March 2022 it is a GATE HOUSE ACROSS THE AVENUE, two flat white-roofed blocks with a pale greenish roof between them over the way (blocks about 20 x 20 and 20 x 33 m, searcher's measure, 2 m), a roundabout with a round bed west of it. OpenStreetMap names way 632117040 (621 m2 by our reckoning) as the place to buy tickets: the southern block.
  From the air (students' project of 2024): one low storey, thin flat roof standing far over a dark front, a white tent and a blue-roofed stall beside it. In 2006 and 2009 signs sent people LEFT, to an office north of the avenue. A news page of March 2013 tells of an entrance building with ticket sale, show hall and lockers to be finished soon: that it is this one is inferred.
- **Visitors' court:** long white roofs in stepped strips on two sides of an open court; no white four-peaked cloth to be seen in March 2022. Lawns, straight pink paths, small square kiosks. South of it a low brown house with a wide thin roof; by the car park the toilets, sunk so that hardly more than the roof with eight square lights shows (OpenStreetMap way 304030906).
- **Guest house by day** (hotel's page, after the repair of 2016): one floor, 17 rooms, garden of 8,000 m2 by its text. Half-round front in fine grey-beige plaster with a plain rounded parapet, dark red-brown door between two tall small-paned windows, grey steps, lower wings, globe lamps, roses in grey stone boxes. **To change:** our wing of 7.2 m is too high; toward the terrace the garden has an open iron RAILING on a low plinth under tall bare pines, not a smooth wall of 2.1 m.
- **Car park:** 41,621 m2 (OpenStreetMap way 27923085, reckoned by us), asphalt, fenced, free; beige, rows of short white ticks, long dark joints.
- **Gravel** lay there by 25 March 2006. Toward the wall it ends in a soft line into short green grass with people sitting on it, then boulders and rock up to the wall: a frayed edge, green in spring.
- **Night:** 21 April 2015, whole front from the north-west: one very strong lamp before the wall south of the stairs, a few small ones; light yellow, brightest on stairs and wall near it, the wall north of the stairs nearly dark; the slope behind the Gate lit by itself, amber. **Our 17 equal masts and even wash are a guess and contradicted.** 21 May 2020: the Gate in warm amber and pale yellow, cold blue-white points in the plain beyond. 28 July 2018: Gate in GREEN light: an occasion, not the common night. A news page of Dec 2018 calls the lighting about half a century old and worn out; whether renewed since: not found.
- **Searched without result (29 Dec, by the searcher's list; web in Persian and English, Commons, booking pages, one visitor's album):** gate house and court from the ground; number and height of the lamps; year the gravel was laid; the paving of 2026; plan and architect of the guest house. Offices and works yard were not searched for.

**Words of the site's directors** (news, read; tenth join, 29 Dec 2026): the car park of about four hectares is to be moved away from the terrace; the park of 50 hectares is closed because its trees dried out (6 Dec 2025); both works stood still for want of money in June 2026. On the avenue foot ways are planned 8 m wide on each side; the first 530 m from the Square of Nations were laid with concrete blocks of 1 m x 80 cm (year of the page not read). In a colour film of 1963 (stills seen) the road runs bare to the terrace, no wood beside it.

#### Claims: plaza, avenue, visitors' buildings, guest house, lamps
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (garden wall against railing, gravel by 2006, the avenue's paving; the pines' distance stands in our own notes). "Read" and "seen" mean by the searcher; "by us" is this project.

| Claim | State | Grade | Source | What contradicts it | Wrong or missing in ours |
|---|---|---|---|---|---|
| None of this part stood in Achaemenid times | A | inferred | woods from 1961 (NOTES.md), guest house of the 20th century, entrance complex of about 2013 (rows of 29 Dec in SOURCES.md) | what lay there then: "The plain as built" | - |
| Paved square before the stairs 38 x 71 m | T | measured by us, satellite, +-3 m | NOTES.md "Ground and setting" | - | - |
| Paved avenue 20 m wide on toward the terrace | T | measured by us, satellite | NOTES.md, the same | - | - |
| Its paving: slabs 1.8-3.0 m in rows 1.1 m deep, running bond | T | measured by us from photos | NOTES.md, the same | avenue in 2009: washed concrete in lanes of about 1.9 m running to the terrace, no running bond (row of 29 Dec in SOURCES.md) | pattern wrong on the avenue; the square to be checked |
| Paving is the old one, being laid anew since 16 Aug 2026 | T | documented | kojaro.com 310235 (SOURCES.md) | - | look again after March 2027 |
| Gravel fields beside the plaza | T | documented by picture, traced by us | satellite of 18 March 2022 (SOURCES.md); Commons 24 Nov 2009 (SOURCES.md) | - | hard edge on the far side |
| Gravel older than March 2006, not there in 1975 | T | documented by picture | album of 25 March 2006 (row of 29 Dec in SOURCES.md); picture called 1975 (SOURCES.md) | the date 1975 is the page's | - |
| Between gravel and wall: rock and grass, green in March, edge wavering | T | documented by picture | the same album; satellite (SOURCES.md) | brown in June 2024 (SOURCES.md) | strip and season: to be compared |
| 17 sodium lamps on masts round the plaza | T | guess (number, places) | README.md: "matched to the one real night photo" `lv-night-10250.jpg` | night of 21 April 2015: one very strong lamp and a small one light the stairs, northern wall nearly dark (row of 29 Dec in SOURCES.md) | number, evenness |
| The light on the terrace's front is yellow-orange | T | documented by picture | the 2015 picture; NOTES.md | spots at the Gate pale yellow and amber (2020); green on 28 July 2018 | - |
| Avenue lamps: short white posts, Y posts, tall single arms | T | documented by picture (2009), heights by us | row of 29 Dec in SOURCES.md | cold points of light among the trees in 2020 | to be compared |
| Block seats, rose beds, green bins, signs along the avenue | T | documented by picture | Commons 2009 (row of 29 Dec in SOURCES.md), 2010 (SOURCES.md) | state after 2020 not seen | ours has steel benches with timber slats (`furniture.js`): for the avenue not borne out by 2009 |
| Ticket office is one house beside the road, 3.6 m | T | guess | `west-today.js` ("after their like") | gate house across the avenue, two blocks and a green roof (satellite 2022); low, dark glass, wide flat roof (drone picture); name in OpenStreetMap | shape, extent, face wrong |
| Visitors' court with low beige houses and a white four-peaked cloth | T | guess for faces; outline from OpenStreetMap | `west-today.js` | ribbed white roofs on two sides, no cloth seen in March 2022 (row of 29 Dec in SOURCES.md) | roofs; information house is brown brick; toilets by the car park are sunken |
| Guest house of one storey with a half-round porch | T | documented by picture | safarmarket.com (SOURCES.md); iransafar.co (row of 29 Dec in SOURCES.md) | - | 7.2 m wing too high; plaster grey-beige, wood dark red-brown |
| Guest house garden behind a smooth 2.1 m wall | T | guess | `west-today.js` | iron railing toward the terrace (row of 29 Dec in SOURCES.md) | railing missing |
| Car park | T | measured (41,704 m2, reckoned by us) | OpenStreetMap way 27923085; news: about four hectares (SOURCES.md) | - | ticked rows, joints, coaches: to be compared |
| Offices and yard south-east of the terrace | T | outline documented, rest guess | OpenStreetMap ways in SOURCES.md | - | heights, faces, use unknown |
| Pines begin about 150 m out | T | measured by us | NOTES.md | history of the wood: nearest trees 110 m ("Today: the tent city and the woods") | give both |
| Trees along the avenue are pines | T | inferred | NOTES.md | broad leaves and one great round-clipped evergreen on the north, lawn and roses south (2009, row of 29 Dec in SOURCES.md) | broad-leaved trees: to be compared |
| Woods of about 60 hectares from 1961 | T | documented | history of the wood, by an earlier reading (NOTES.md) | news of 2025: 50 ha, many dried out (SOURCES.md) | dead trees |

### The mountain's rock behind the terrace (29 Dec 2026)
Read and seen on 29 Dec 2026, seventh join (Report = Schmidt, OIP 68, 1953). A and T unless said.
- **Shape of the rock, WRONG in ours:** `ground.js` draws beds of about 17 m with dark cliff bands, dipping gently west, and `mountain-rocks.js` lets rows follow the slope's level lines. A sharp picture shows one pale buff-grey SKIN cut by thin dark cracks into long rounded cushions; long bed joints nearly level and slightly curved, short upright cracks between, dark small bushes IN the cracks, two or three grassy ribbons of soil along the beds. Report fig. 18 D: many thin beds with dark gaps under them right beside massive cushions.
- **From above** (Report pl. 4, 2 April 1936, 7:32): close broken ribs that sweep in big bends, an arch and spoon shapes, across the slope and not along its level lines; bare ribbed rock in patches between smooth dark soil. By the searcher's measure (scale from the Hundred Columns, 10 %) ribs 4 to 8 m apart in plan, 10 to 40 m long. **This plate is the base to draw from.**
- **Dip:** the Geological Survey's text (news page of 2013): on this flank it jumps from under 5 to over 45 degrees within a short way. The ridge's highest point is 2,556 m, in the south-east, the lowest point 1,591 m in the plain; the ridge rises to the south-east. Our "+679 m" is only the highest cell of our own piece. Many springs once, few now.
- **Stone:** seven samples of the terrace's grey stone, one from the quarry east of it, are impure bituminous limestone with clay (OIP 70, p. 34 n. 3). Buff and orange are the weathered skin.
- **Quarries beside the terrace, MISSING in ours:** (1) at a corner of the terrace wall a stepped face, smooth, leaning, split by slanting cracks, a slab standing free like a pillar, orange-stained stumps, a bank of bare earth in front; Report pl. 5 (19 May 1937) shows a rough knob of quarried rock just north of the NORTH-WESTERN corner, about 50 x 65 m by the searcher (15 %). That both are one place is inferred (pls 4, 5; Report p. 62: bedrock "once connected with a hillock ... which shows marks of quarrying").
  (2) Off the NORTH-EASTERN corner a quarry of at least three benches with shallow Greek writing by workmen ("I am of Pytharchos", "Nikon wrote"), about 500 BC, perhaps up to a century later; hardly visible without slanting light.
- **Lying on the slope** (Report pp. 55-57, fig. 18, 1930s): a roughed-out capital with two bulls in the dell north-east of the terrace; a coarse stone basin, tilted, above the terrace near the southern tomb. Missing in ours; whether they lie there today is not known. A channel cut in the rock along the mountain's foot: for water, or perhaps the rest of a road.
- **Winter:** hardly any rain from spring to autumn, torrents December to March, snow for several days at times (Report, on the Treasury's climate); floods off the slope destroyed the Treasury's south-eastern corner: gullies should lead there.
- **Paths and plants, T:** north of the northern tomb a trodden earth track without kerb below a flat shelf of grey chips (panorama of 2010). Two small pines on the slope above the Treasury (Oct 2010). April: globe thistle out of a rock joint, red and violet horned poppies on bare earth; November: straw-gold; March: brown-grey spiny cushions, a little green. Labels of 1842: wild almond on stony slopes, *Dionysia* cushions on north-facing rock walls; 1959: feather grass on the mountain above the terrace. Place plants by habitat, not evenly.
- **Not ours:** the Middle Persian burial writing and square rock holes near Naqsh-e Rajab are Sasanian and in the next valley.
- **Searched without result (29 Dec, by the searcher's list):** free heights finer than 30 m; a way to the crest; true bed thickness and dip above the terrace; a colour picture of capital or basin.

**More on the rock** (tenth join, 29 Dec 2026):
- **Cracks:** 311 joints measured on Kuh-e Rahmat fall into FOUR main sets and some chance ones (Zamani Lenjani, 2012, abstract read; the directions are in the full paper, closed). Blocks should break along a few repeated directions, not at random.
- **Heights, a newer grid:** the Copernicus 30 m model gives 1612.7 at the plaza, 1626.9 on the terrace, 1723.5 and 1714.6 near the northern and southern tomb (read by us from the kept window). Terrace over plaza: 14.2 m, nearer to the wall's real height than SRTM's 18 m (that figure by the searcher). `dem.js` could be sampled again from it; which is truer on the slope is not known.
- **Lichen on the stone, T:** one kind (Bagliettoa) lives inside the stone, makes fine pits and costs it up to 0.5 mm of skin (CSIC, 2024, read). No colour or share of cover is given.
- **Map of the northern valley** (Gondet 2011, plate 21, seen; 5 m contours, scale bar): two stream beds, north and south of the red mound, meeting just west of it; three quarry grounds, at the terrace's north-western corner, on the slope about 280 m north with the two unfinished capitals, and north-east of the terrace; a dug rectangle of a later building; two rock niches and a pit.
- **Two small rock-cut chambers, T only:** 520 m and about 980 m from the terrace, square openings, the second high in a face of about five metres (Ahmadinya and Razmjou 2021, p. 19 seen, text read). After 330 BC: not in the state as built.

#### Claims: Kuh-e Rahmat behind the terrace
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (the low spur, winter floods, "looks alike" a guess, the shape of the rock). "Read" and "seen" mean by the searcher; "by us" is this project.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| The terrace stands on a low spur of Kuh-e Rahmat, partly cut from the living rock | A, T | documented | OIP 68 p. 61 (read) | - | - |
| Large forms and heights of the mountain | A, T | documented (radar, 30 m cells) | SRTM, SOURCES.md row "SRTM 1 arc-second"; NOTES.md "Ground and setting" (read) | nothing; +-15 m | detail under 30 m is made by rule; that the mountain was the same in 330 BC is assumed |
| Highest point about 680 m over the plain | A, T | documented for our grid only | `dem.js` (read) | the ridge's summit is 2,556 m, over 900 m above the plain, farther south-east (Geological Survey in Aftab News 2013, read) | say "in our piece" |
| The beds dip gently west | A, T | contradicted | comment in `ground.js` only | Geological Survey (read): 40 to over 59 degrees, jumping from under 5 to over 45 within a short way; OIP 68 pl. 4 (seen): sweeping bends | WRONG as the one rule |
| Rows of rock follow the slope's level lines | A, T | contradicted | rule in `mountain-rocks.js` | OIP 68 pl. 4 (seen, measured): ribs 4 to 8 m apart in plan, 10 to 40 m long, bending across the slope | WRONG: take the lines from the plate |
| Thick beds of about 17 m with dark cliff bands and pale ledges | A, T | measured by us from older photographs, their basis not checked today | `ground.js`, pass 5 | Commons, "Kouh-e Rahmat ancient quarry" (seen): a pale skin cracked into cushions; OIP 68 fig. 18 D (seen): many thin beds with shadow gaps | to change to shape with thin dark cracks |
| Bare rock and soil lie in patches, about half and half | A, T | measured by us from a photograph, by eye | OIP 68 pl. 4 (seen) | - | check ours against the plate |
| The rock is grey limestone, skin buff to orange-brown | A, T | documented for the stone, from photographs for the skin | OIP 70 p. 34 n. 3 (read): impure bituminous limestone with clay; photographs in SOURCES.md (seen) | - | formation (Sarvak?) not proved here: do not name it |
| Hardly any scree at the mountain's foot | T | documented | Geological Survey (read) | flat shelves of broken chips by the northern tomb (panorama 2010, seen) | `ground.js` draws scree fans at the foot; they should go, the chip shelves come |
| Stone was quarried right beside the terrace | A | documented | OIP 68 pp. 57, 61 f. (read); OIP 70 p. 34 n. 3 (read); Greek graffiti catalogue (read) | - | MISSING: knob of about 50 x 65 m north of the north-western corner (OIP 68 pl. 5, seen), stepped quarry off the north-eastern corner |
| Greek workmen wrote their names in the quarry about 500 BC | A | documented; the date is by letter forms | iranohellenica.eie.gr/node/2260 (read), after Rougemont 2012, nos 55-58 (not opened by us) | one scholar: perhaps as late as the end of the 5th century (told there) | missing; a small thing to walk to |
| An unfinished double-bull capital and a coarse stone basin lie on the slope | A, T | documented for the 1930s; before 330 BC inferred for the capital (date of the basin not told) | OIP 68 pp. 52, 57, fig. 18 C-E (read, seen) | today's state not known | missing |
| Dark cushion shrubs, wild almond, spurges, globe thistle, feather grass on the slope | T | documented | GBIF labels of 1842 and 1959 (read); iNaturalist 2014-2024 (seen) | - | place them in cracks and by habitat, not evenly |
| Pistachio and almond stood there in Achaemenid times | A | guess | none for this slope; NOTES.md grades it "O" | what grew wild then "cannot be said" (Gondet 2011, by NOTES.md; not opened by us today) | say "guess" |
| No forest on the slope | T | documented | all photographs in SOURCES.md (seen) | - | two small pines above the Treasury (2010) are ours to add, T only |
| The mountain looks alike before the fire and today | A, T | guess | none | quarries at work, brick wall standing, fewer springs now (Geological Survey, read) | as built needs fresh quarry faces and springs' wet spots (place unknown) |
| Winter floods came down on the terrace's eastern side | A, T | documented | OIP 68 pp. 158, 194 (read) | - | gullies should lead there |
| A rock-cut channel ran along the mountain's foot | A | documented; use as water channel is an opinion | OIP 68 p. 56 and fig. 18 A (read, seen): or "the remnant of a road" | - | not built |
| Trodden earth path along the slope north of the northern tomb | T | documented for 2010 | panorama, Commons (seen) | - | about two people wide, no kerb |

## Gate of All Nations

| Fact | Value | Source |
|---|---|---|
| Room | 24.75 m square inside, four columns; walls 4.9 m | the report (A) |
| West face | ≈ 13 m east of the niche back wall (west face tx ≈ 20, centre ≈ tx 37) | satellite (B); the report's 1:600 reconstructed plan draws a 35 m forecourt, taken as a schema |
| Jambs on the satellite | tx 20.3-26.3 and 51-56 (model 21.6-26.5 with the bulls to 20.0; 51.25-56.15) | satellite (B) |
| W and E doorways | 3.825 m between the plinths, jamb faces 4.5 m apart | the report (A) |
| S doorway | 5.125 m wide | the report (A) |
| Sill to lintel | 11.77 m; lintel 1.75 m deep; cornice to ~15.4 m | the report (A) |
| Jambs | ~1.75 m wide, 6.5 m deep, projecting ~1.6 m beyond the wall | the report (A) |
| Bull plinths | 1.47 × 1.47 m, centres ±2.64 m from the axis | the report's west doorway elevation 1:100, read at 55.9 px/m (A) |
| Bulls | 5.5 m hoof to horn tip, 5.15 m to the poll, ~1.9-2.0 m wide; horns 2.3 m apart (reconstruction) | the report (A) |
| Bull details | forelegs 0.48-0.50 m wide, 0.84 m apart; knee at 1.2 m; hoof 0.3 m; belly 1.9 m and back 3.38 m above the plinth; chest 1.72 m wide; broken top 5.0-5.4 m; body 0.57 m proud of the passage face, forepart 1.6 m proud of the west face | photos with the plinth as scale (C), build log 2026-12-20 gate pass 2 |
| Man-bulls | crown 1.0 × 0.9 m; beard 0.74 m wide, down to 2.85 m | photos (C) |
| Man-bull crown height | crown tops at 0.82 of the lintel's height in the model, 0.83 in photo `cm-gate-front.jpg` | build log 2026-12-21 (`briefs/2026-12-21-progress-complete.md`, complete west 2) |
| Course joints in the jambs | 1.13, 2.25, 3.38, 4.48, 5.61 m above the plinth | photos (C) |
| Columns | 16.66 m whole; ±4.3 m from the room centre (8.6 m apart); base plinth 1.9 m, bell 0.97 m high (1.88 → 1.58 m across), torus 1.42 m; shaft ~1.30 m with 48 flutes | the report (A) |
| Columns today | SE re-erected whole (16.66 m, double bulls on top); NW to 15.6 m; SW to 14.86 m; NE a base only. The SE one was put together by the restorers of 1964-71 (29 Dec 2026) | the report (A); satellite shadows 175 / 164 / 155 px (B) |
| West jambs today | broken at ~9.5-11.7 m, passage halves higher than the outer halves | satellite, photos (B, C) |
| East doorway today | the lintel stands, a cornice block on its north jamb, a fallen double-bull capital on its south end | several photos from east, south and at night (C), build log 2026-12-20 gate pass 4 |
| Bench | 0.52 × 0.52 m along the inner walls | the report (A) |
| Tank | ~6 × 5.6 m (satellite 5.8 × 5.4), rim 1.94 m, ~24 m E and 21 m S of the room centre | the report, satellite (A, B) |
| Avenue east | low niched walls ~9.4 m apart | satellite (B) |

### The gate, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, ninth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt").
- **Niches outside** (fig. 26, a restored plan at 1:600): large, with slanting sides, five on the closed north, two on either side of the southern doorway, one near each corner on east and west. Taken off it by the searcher: mouth about 3.1 m, pitch 6.4 m, depth 1.25 m. **Ours has 1.6 m bays, 0.45 m deep: wrong after that plan;** the plan itself is a restoration.
- **The stepped stone in the middle of the north wall, "altar(?)"** (p. 68, fig. 28 D, E): off its scale 2.06 m wide with its slab, 0.76 m high, 0.73 m deep, a low step before it (0.74 x 0.42 m, 0.25 m high), about 0.65 m free on either side; the benches too have an overhanging slab. **Ours (1.30 m wide, 0.92 m high, no step) is wrong.**
- **Doors** (p. 68): two leaves; at the southern doorway a ring of rounded petals round the socket; the others "presumably" alike. The report's architect thought that only the LOWER part of the 11.77 m doors opened. The southern one "may have been higher even" than the others: our 8.2 m goes against that and stays a guess.
- **Tank** (p. 68, fig. 28 G): inside 1.20 m deep in the west; at the eastern end two narrow ramps rise to a small platform; moulded outer face; rim 1.94 m above the gate's floor, the ground at its approach higher than that floor. Ours: plain box, rim 1.35 m, no ramps.
- **The third column today:** only two stood when the Report was written and in 1674 (p. 68). A paper of 2016 (Arts 5/1, 2) names the Italian mission, in Persepolis from 1964, as its restorers, hurried by the feast of 1971. It argues from de Bruijn's and later drawings that the double bulls looked EAST and WEST; the restorers followed Krefter, NORTH-SOUTH. Ours as built agrees with the paper. Ours today (`gate.js`, `rotation.y = 0.12`) stands as in the complete state, east-west: turn it by 90 degrees; look at one picture from the south first.
- **Beams** (p. 68): the report's architect doubted Krefter's three beams on a short cross piece and pointed to the rock-cut wall in the harem's room 4.
- **No glazed brick, plaster colour or pigment is named for this gate** in the Report's chapter: our glazed frieze and greenish plaster rest on likeness only.
- **Not checked:** the first excavator's negatives of 1923-34 (curls, feathers, crown of the beasts). The searcher described them, but their server refuses automated clients, so we did not look; what the table says from "GN" numbers is the searcher's word alone. See docs/CLOSED-SOURCES.md.
- **Searched without result, 29 Dec 2026** (by the searcher): glazed brick or colour at this gate; the room's light; the southern doorway's height; the two southern copies of XPa in a photograph.

**Two old pictures** (seen; tenth join, 29 Dec 2026): about 1912 the gate from inside the terrace, only TWO columns up, ground of stones and low bushes (Viollet, HV.895); a group before the eastern man-bulls, dated 1297 (about 1918) by the news site: faces gone and the wing whole, as now.

#### Claims: the Gate of All Nations
Table by a searcher, 29 Dec 2026; some rows were checked, picked by weight and not by lot, and held (bench, third column, doors); **the rows that rest on GN numbers were not checked.** "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| Built, or at least finished, by Xerxes | A, T | documented | XPa, Report p. 65 with n. 5 (read) | - | - |
| One square room of 24.75 m, four columns, three doorways | A, T | documented | Report pp. 65-68, fig. 26 (read, seen) | - | - |
| Mud-brick walls 4.9 m thick | A | documented (stuff); measure from the plan | Report p. 65, fig. 26; NOTES | the plan scales to about 5.2 m at the piers (measured by us) | - |
| Niches on the outside | A | documented that there were; size after the restored plan | Report p. 65, fig. 26 (seen) | - | WRONG after fig. 26: ours 1.6 m bays, 0.45 m deep; drawn about 3.1 m wide, 1.25 m deep, slanting sides, pitch 6.4 m |
| West and east doorways 3.825 m wide, south 5.125 m | A, T | documented | Report p. 68 (read) | - | - |
| 11.77 m from sill to lintel | A | documented (measured; cornice restored from a fragment) | Report p. 68, fig. 27 (text read) | - | - |
| Southern doorway of stone, lintel at 8.2 m | A | stone: inferred by the report; height: guess | Report p. 68 (read) | the report thinks its door may have been HIGHER than the others | 8.2 m goes against that remark |
| Two-leaved wooden doors on pivots | A | documented for the south; inferred for the others | Report p. 68, fig. 28 F (read, seen) | - | petal ring round the socket: check |
| The whole height of the doors opens | A | guess | - | Report p. 68: perhaps only the lower part opened | say so |
| Doors clad with bronze | A | inferred ("probably") | Report p. 68 (read); Herzfeld 1941 p. 225 (read) | - | - |
| Bulls in the west, winged man-bulls in the east | A, T | documented | Report p. 65 (read); GN.1584, 2288, 2289 (seen) | - | - |
| The beasts' bodies: curls, scales, feathers, veins | A | documented by picture, NOT CHECKED by us | GN.1584, 2288, 2289 (seen) | - | judges saw smooth bodies |
| The faces of the man-bulls | A | inferred by comparison | broken in every picture seen (1918?, 1923-28) | - | "doll-like" (score of 25 Dec) |
| Crown: feathers, rosettes, two pairs of horns | A, T | documented by picture, NOT CHECKED by us | GN.2288, 1584 (seen) | - | - |
| Columns 16.66 m high | A | documented for 14.86 m, the rest assumed | Report p. 68 (read) | Coste: 16.58 m (same page) | - |
| Double bulls face east and west, beams run north-south | A | inferred from travellers' drawings | Paper (read in parts) | Krefter and the restorers: north-south | - |
| Three columns stand; the south-eastern put up again 1965-71 | T | documented | Paper (read) | Report: two (before that) | its beasts stand north-south today, ours east-west |
| Stone bench, 0.52 m high and deep, along the walls | A, T | documented | Report p. 68, fig. 28 D-E (read, seen) | Herzfeld: "black marble" | edge slab missing |
| Stepped stone in the middle of the north wall, perhaps an altar | A, T | the stone documented, its use a question | Report p. 68, fig. 28 D-E (read, seen) | - | WRONG shape: should be 2.06 x 0.73 m, 0.76 m high, low step before it |
| Greenish-grey plaster | A | inferred by comparison | NOTES.md; the report's chapter on the gate names no colour | - | no find here |
| Band of glazed rosettes under the parapet | A | guess | after Susa (NOTES.md) | no glazed brick is named from this gate | say it plainly, or take it off |
| Roof at 17.8 m, parapet and merlons | A | guess on the columns' height | NOTES.md | - | - |
| Braziers at night | A | guess | complete-gate.js | - | - |
| Xerxes' text four times in three languages | A, T | documented | Report p. 65, pl. 14 (seen); GN.2293, 2294 (seen) | - | two southern copies rest on engravings of the 1840s |
| Stone tank to the south-east, moulded outside | A, T | documented | Report p. 68, fig. 28 G (read, seen); GN.2299 (seen) | - | two ramps at its eastern end missing; rim 1.94 m above the gate's floor, ours 1.35 m |

## Apadana

| Fact | Value | Source |
|---|---|---|
| Centre (terrace frame) | tx 47.4, tz 123.0 | column shadows fitted to the 8.65 m grid, ±1.5 m (B) |
| Hall | 60.50 m square inside, 6 × 6 columns | the report, Apadana chapter (A) |
| Hall walls | mud brick, 5.32 m thick (gone; low kerbed beds today) | the report (A) |
| Column interval | 8.65 m, hall and porticoes on one grid; hall columns at ±4.325, ±12.975, ±21.625 | the report (A) |
| Porticoes | north, east, west, each 2 rows × 6; rows at ±44.1 and ±52.75 m from the centre | the report (A), satellite (B) |
| South side | storerooms between the two southern towers | the report (A) |
| Corner towers | four, ≈ 20 m square; today mounds of mud-brick debris | plan (A), size (B) |
| Platform | 2.60 m above the north and east courtyards; edge ±55.5 m from the centre (≈ 111 m square without stairs) | the report (A); satellite (B) |
| Levels | floor y +2.6; north and east courtyards y 0 | the report (A) |
| Column heights | hall 19.26, north portico 19.105, east 19.27, west 19.22 m | the report, table of column heights (A) |
| Hall column parts | base 1.555, shaft 9.865, drooping leaves 1.165, rising leaves 1.445, volute block ≈ 3.13, double-bull impost ≈ 2.10 m | the report (A) |
| North portico column | bell base 1.49, shaft 9.665, then drooping 1.225, rising 1.505, volutes 3.12, bulls 2.10 m | the report (A) |
| East / west portico columns | bell base 1.515 / 1.49, plain shaft 15.655 / 15.63 m, impost ≈ 2.1 m (horned lion-griffins east, double bulls west) | the report (A) |
| Shafts | 48 flutes (one eastern column 52); foot ≈ 1.5-1.6 m across | the report (A, flutes); photos (C, diameter) |
| Standing today | 14: the 13 of 1840 and of the 1930s (the short western shaft is one of them; 20 in 1619) and one raised later, by our reading E outer row 1 (corrected 29 Dec 2026, see "The hall and its porticoes, read again") | the report (A) |
| Which stand | north portico outer col 3; hall H(1,1), H(3,2), H(4,4); west portico outer rows 1, 5, 6, inner row 3; east portico outer rows 1, 3, 4, inner rows 2, 3; short shaft at west inner row 6 | the report's footnotes (A), one satellite shadow each (B) |
| Heights solved from photos | N:o:3 17.9, H:1:1 17.3, H:3:2 17.6, H:4:4 15.9, W:i:6 9.2 m | five photos from their solved standpoints (B/C), build log 2026-12-20 Apadana pass 2 |
| Stairways | north and east, each four flights of 31 steps (rise 2.60 / 31 = 0.084 m) | the report (A) |
| Stair front | east 27.24 + 27.155 + 27.31 = 81.705 m; north 27.22 + 27.20 + 27.25 = 81.67 m | the report's stairway table (A) |
| Flights | tread 0.40 m, run 12.0 m, width 6.3 m, parapets 0.7 m | photos, step count, satellite (C) |
| Parapets | four-stepped merlons with a rectangular recess on each face | the report (A) |
| Reliefs | 23 tribute delegations, guards, dignitaries, horses and chariots in three registers framed by twelve-petalled rosette bands; lion-bull combat in the end triangles; three inscription panels (centre blank; Old Persian on the south wing, Elamite and Babylonian on the north wing of the east stair) | the report (A) |
| Central panel | the original audience scene was taken out in antiquity; a panel of guards facing the centre in its place | the report, museum (A) |
| North stairway | same plan, reliefs badly weathered and mutilated, fragments put back | the report (A) |
| Relief figures | 0.92 m tall in 1 m registers | photos (C) |
| Relief depth | body ~2.0 cm proud on a 0.92 m figure (0.021 H): cut straight down half the depth, then rounded over 0.03 H (passes 3-4 had 8.5-12 cm, 4-5× too deep) | 3D scans, measured only (C), build log 2026-12-21 Apadana pass 5 |
| Relief head | head = 0.157 H; eye 0.20 of the head's height long; beard 5 rows of curls; hair bunch 8 rows (7 courses at the nape in the head study); fluted hat 9 flutes | 3D scans and photos (C) |
| Doorways | north portico to hall two, 5.27 m; east and west one each, 5.25 / 5.37 m; south two, 4.55 / 5.20 m; stone jambs only in the north | the report (A) |
| East stair shelter | modern steel space frame ≈ 88 × 16.7 m, underside ≈ 6.6-7 m over the landing | satellite (B), photos (C) |
| Today's surface | gravel; kerbed beds on the walls' lines; fallen drums, capital and impost pieces; boardwalks, rope rails, signs | photos (C) |

### The hall and its porticoes, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, ninth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"), pp. 78-81.
- **Doorways.** STONE jambs only at the two NORTHERN ones, without reliefs: 5.27 m clear, sill 5.75 m deep and wholly polished (p. 79, fig. 38 C; Coste's plan has jambs only there too). East 5.25 m between MUD-BRICK jambs, west 5.37 m by its sill, no sign of stone jambs; polished slabs only in the inner part of the sill, the rest floor plaster over rough stones. South, mud brick, no stone sill: about 4.55 m on the hall's side, 5.20 m behind, the leaves set back about 1.40 m. A lock stone with a slot in the middle of the eastern one; carved rings round the northern sockets.
  **Wrong in ours:** `DOOR_SPEC` (`apadana-plan.js`) has 4.6 m in the north and 2.6 m in the south; `apadana-hall.js` gives all six stone jambs, lintel and sill, and three sides a stone cornice. Heights (10.6 and 6 m) are guesses: the Report gives none.
- **Hall's bases** (fig. 39 A): steps 0.705 and 0.54 m high, 2.43 and 1.98 m wide, torus 0.31 m, together 1.555 m. `baseGeo` has 0.50, 0.46 and a torus of about 0.60 m, 2.46 and 2.12 m wide: **wrong**.
- **Porticoes' bases are carved bells in two patterns** (figs 39 D, 50; Coste). East: long pointed leaves below, slim buds and fan palmettes above; foot 2.345 m wide, plinth 0.145, bell 1.06, torus 0.31 m. West and north: tall strips with raised rims, round ended, small points between them. Ours: plain tongues.
- **Capitals:** hanging leaves ROUND ended with a double border (fig. 40 A). East: horned lions, forelegs stretched forward, no beak and no wing on Coste's plate; west: double bulls.
- **Fourteen columns stand today, not thirteen.** The survey of the 1930s (fig. 29) has 13: hall 3, north 1, west 5 (with the short W:i:6), EAST FOUR (outer rows 3, 4, inner 2, 3), as Coste drew in 1840-41. Our `E:o:1` was then a base with drums beside it, so it was raised later; an encyclopaedia says a fallen column was raised in the 1970s as the fourteenth, without source or place. That it is this one: inferred by the searcher, plans checked by us. It should look mended.
- **Each empty base has a known state:** fig. 29 draws every block, Coste's plan parts standing, base, foundation only. Ours is drawn by chance.
- **Feet of standing columns:** cracked, patched with fitted blocks (fig. 50 C, D), some held by reinforced concrete by the 1930s (p. 80); emergency repair of bases again in Sept 2020.
- **Floor** in hall and porticoes: mud plaster with a greenish-grey coat. **Bench** of sun-dried brick along the eastern portico's southern and western walls (p. 80, fig. 40 D), about 0.40 m high and 0.45 m deep.
- **Roof water:** blocks of baked brick in bitumen fell into the eastern portico's south-western corner, so a drain ran down in the hall's eastern wall there (pp. 78, 80 f.). Missing in ours. Beams lay about 1 m below the columns' top, one level over hall and porticoes.
- **Roof's thickness stays open:** a paper of 2025 (single main beams in the saddles, tied into the walls) holds 0.6 to 0.7 m of cover enough; ours has about 1.0 m of earth, 1.5 m in all; the first excavator 0.9 to 1.8 m. Its beams are ours.
- **Windows:** five, six, six and five niches are only "justifiable"; possible clues, "no proof" (p. 78).
- **Foundation deposits** (p. 79, figs 42, 43): stone boxes 45 x 45 x 15 cm under the north-eastern and south-eastern corners, each with a gold and a silver plaque 33 cm square; below them 4 gold and 2 silver coins, and 4 gold and 3 silver. A rough squared stone lay on the first, a small pale torus on the second. Coins: light Croeseids, Abdera, Aegina; three Cypriot (encyclopaedia). Not shown in ours.
- **Searched without result, 29 Dec 2026** (by the searcher): which column was raised and how; doorways' heights; roof's parapet; pictures of the repair of 2020. Not searched: light, paint, today's floor from near.

#### Claims: the Apadana's hall and porticoes
Table by a searcher, 29 Dec 2026; some rows were checked, picked by weight and not by lot, and held (northern doorways, bases, gutters, deposits, fourteen columns). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Darius I planned and began it, Xerxes finished it; about thirty years | A | documented (tablets; Xerxes' texts); the years inferred | Report p. 70 (read) | - | - |
| Hall 60.50 m square, 36 columns in six rows | A | documented | Report p. 78 (read), fig. 29 (seen) | - | - |
| Hall's walls of mud brick, 5.32 m thick, bricks 33 x 33 x 13 cm | A | documented at the south-eastern corner, taken as standard for the rest | Report p. 78 (read) | - | - |
| 72 columns, axes 8.65 m apart, all about 19.1 to 19.3 m high | A | documented; the beasts' 2.10 m from one mended capital | Report p. 80, table (read) | - | - |
| Hall's base: steps 70.5 and 54 cm high, 2.43 and 1.98 m wide, torus 31 cm | A, T | documented | Report fig. 39 A (seen) | - | WRONG: 50 and 46 cm, 2.46 and 2.12 m, torus about 60 cm (`apadana-column.js`, `baseGeo`) |
| Portico bases are bells carved with leaves; the eastern ones with buds and palmettes, northern and western with rimmed strips | A, T | documented | Report p. 80, figs 39 D, 50 (seen); Coste, two plates (seen) | - | WRONG: plain tongues, 40 and 28 round, no buds, palmettes, rims |
| Hall and northern portico: composite capitals with double bulls | A | documented | Report pp. 79 f. (read), fig. 40 A-B (seen) | - | hanging leaves have round ends (fig. 40 A), ours pointed |
| Eastern portico: horned lions; western: double bulls | A | documented by fallen pieces | Report pp. 80 f. (read); Coste (seen) | - | NOTES.md's "low" can be raised; PLAN.md calls them griffins: no beak, no wings on Coste's |
| Shafts with 48 flutes, one eastern with 52 | A, T | documented | Report p. 80 n. 60 (read); Coste gives 48 west, 52 east on his plates (seen) | - | - |
| Two doorways north, one east, one west, two south | A | documented | Report p. 79 (read), fig. 29 (seen) | - | - |
| Northern doorways 5.27 m clear, polished sill 5.75 m deep, stone jambs without reliefs | A | documented for one, the other taken as alike | Report p. 79 (read), fig. 38 C (seen); Coste's plan 5.20 m (seen) | - | WRONG: 4.6 m |
| Eastern and western doorways 5.25 and 5.37 m, jambs of mud brick, stone only in the inner sill | A | documented in the east; in the west no sign of stone | Report p. 79 (read), fig. 38 A-B (seen) | - | WRONG: stone jambs, lintel, whole stone sill, stone cornice |
| Southern doorways 4.55 m wide on the hall's side, 5.20 m behind, mud brick, no stone sill, leaves set back about 1.40 m | A | documented for the eastern one | Report p. 79 (read) | - | WRONG: 2.6 m, stone frames, leaves at the hall's face |
| Doorways 10.6 m high, southern 6 m | A | guess | PLAN.md, "A, low" (read) | - | say so |
| Every doorway had two leaves on pivots, a lock stone in the middle | A | documented (pivots north, east, south; one in the west; slot in the east) | Report p. 79 (read), fig. 38 (seen) | - | lock stone, carved socket rings missing |
| Leaves sheeted with bronze bands and rosettes | A | inferred from bands and nails found in the hall and eastern portico | Report pp. 79, 81 (read) | Treasury tablets name iron doors (NOTES.md) | pattern ours |
| Floor of mud plaster with a greenish-grey coat, hall and porticoes | A | documented in the south and east | Report pp. 72, 80 (read) | - | - |
| Walls greenish grey | A | documented | Report pp. 72, 79 f. (read) | - | painted bands on them: guess |
| Five windows north, six east, six west, five niches south | A | inferred by comparison; the digger calls it "justifiable" | Report p. 79 (read) | no find proves one | size and stone frames a guess |
| Bench of sun-dried brick, about 40 cm high, 45 cm deep, along the eastern portico's walls | A | documented in its south; elsewhere inferred | Report p. 80 (read), fig. 40 D (seen) | - | not checked by the searcher in ours |
| Flat roof, one level over hall and porticoes | A | inferred from equal columns | Report p. 80 (read) | - | - |
| Cedar beams | A | inferred by comparison | Report p. 79 n. 53, "presumably" (read); cedar charcoal from the Throne Hall, p. 132 | - | - |
| Single main beams in the saddles, let into the walls; roof 1.5 m thick over them | A | beams: a scholar's argument; thickness a guess | Motamedmanesh 2025, pp. 191-199 (read in part) | he argues 0.6-0.7 m of cover, Herzfeld 0.9-1.8 m (NOTES.md) | - |
| Roof water ran in brick channels set in bitumen, through the walls | A | documented by fallen pieces; their course inferred | Report pp. 78, 80 f. (read), fig. 40 C (seen) | - | missing |
| Tablets of gold and silver in stone boxes under two corners, with coins below | A | documented | Report pp. 70, 79, figs 42-43 (read, seen) | - | not shown |
| It burnt | A | documented | Report pp. 78 f. (read) | - | - |
| Seat of state, carpets, hangings, braziers in their places | A | guess | NOTES.md, "Paint, furniture and people" | burnt goods and cloth inferred, Report p. 79 (read) | say so |
| Fourteen columns stand; thirteen in 1840 and in the 1930s; the fourteenth is the eastern portico's outer north one, raised in the 1970s | T | count of thirteen documented; the fourteenth inferred by us from two plans | Report p. 80, fig. 29 (read, seen); Coste's plan (seen); Wikipedia, Apadana (read) | NOTES.md says 13 "the same as in 1840" and a short shaft | the raised column not told as such; its look to check |
| Feet of standing columns are patched with blocks and concrete | T | documented for the 1930s | Report p. 80, figs 49 E-G, 50 C-D (read, seen) | - | bases whole in ours: check |
| State of each empty base | T | guess in ours (drawn by chance) | `apadana-column.js` (read) | fig. 29 and Coste's plan give each one (seen) | to follow the plan |

## Reliefs
- **A guard** (`relief-dress.js`, `relief-people.js`): our own construction, no outline taken off an image. Sole to hat's top 0.92 m, eight heads of 0.115 m; landmarks in heads from the sole: knee 2.1, tunic's hem 2.45,
  hip 3.6, belt 4.55, elbow 4.75, shoulder 6.1. The body is a column of stations (height, back, front), legs, quiver and bow case axes with a half width at each joint, the foot a last 1.24 heads long; the drapery
  comes from rules: seven pleats fan from the back of the arm to a stepped edge, four folds sag before them, nine hang on either side of a bundle of five pleats. What the parts are and how they lie over each other
  (the near arm over the body, the hand over the shaft, a dark cut round each) was learnt by looking at apa/cm-04, cm-03 and cm-relief (CC BY-SA). An earlier draft outlined after cm-04 was thrown away before it was published.
- **Depth:** the 3D scans gave 2.0 cm for the body's flat plane (0.021 of the height); built 2.4 to 3.5 cm, rounder, because the photographs' shading shows fuller bodies than a flat plane gives (a choice, not a measurement).
- **Lion and bull** under each flight (`relief-lionbull.js`): our own construction, a skeleton of joints with a thickness at each, in lengths of the lion's face (ears to chin, taken as 0.585 m), the face built in its
  own frame with one half mirrored. Proportions judged by eye from lion/lb-04 (public domain), lb-01, 02, 03, 06, 11 (CC BY) and apa/cm-02 (CC BY-SA): the pair 7.4 faces long and 3.8 high, the lion's back 2.2 and its
  mane 3.1 faces up, the bull's trunk rising from 1.4 to 2.2; near foreleg folded, the far one thrown up before the breast. No outline is taken off a photograph or a 3D scan.
  The slope over it 0.22, a band of rosettes 0.18 m wide along the slope, broad trees on the parapet over that (cm-02, lv-general-default), slim trees shrinking to the low tip.
- **Other figures:** animals, trees, chariots, winged ring, king, attendants, hero, throne-bearers and mourners are set out by eye in round measures; no outline taken off an image. The arrangement only is from photographs.
- **Middle panel** (lv-central_frieze01, its order only): eight guards in a double frame, four and four facing a blank slab, those on the right with shields; over it, to the merlons, the winged ring between two sphinxes and palms.
- **Colour** (cm-04, cm-03): figure and ground the same blue-grey to warm grey; rust and black in tongues from the wall's top edge, down to 0.15 to 1.6 m; here and there a face or a vessel polished brown-black (cm-03, cm-relief).
- **Merlons:** four steps, in the lower two a narrow niche within a niche (lv-general-default). The northern stair's parapet runs flat, without merlons, in cm-08 and cm-12: so nearly all are left out there.
- **Fallen blocks** (cm-09, cm-21): split along planes with sharp edges, grey weathered faces, brown and orange breaks, some with flutes.

### The Apadana's stair reliefs, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, ninth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"), pp. 82-90. E = eastern stair, N = northern.
- **Where the delegations stand** (fig. 33): 4 to 18 in the three registers of the wing (top 4, 7, 10, 13, 16; middle 5, 8, 11, 14, 17; bottom 6, 9, 12, 15, 18), 1 to 3 at the end, partly behind the outer flight, and **19 to 23 climb the stepped PARAPET over the inner flight**, each step a level of its own with a stepped rosette frame (pl. 46). **Ours has all 23 in the registers and trees on that parapet: wrong.** The row of trees belongs over the lion triangles of the MIDDLE front (p. 83).
- **People, dress and gifts:** the table below; ours has one to four people each, no leader apart from the usher, one text for both stairs.
- **The guards' wing** (pp. 83 f., pls 50-52): every register begins with "Susian" lancers in Persian gown and twisted FILLET: 43, 28 and 21. Above follow a Median usher with 4 grooms (whips, rugs; the last with the king's stool), a Median usher with 3 grooms and 3 riding horses, an usher in fillet with 2 chariots (12 spokes, axle pin a small figure; the first with lozenges and walking lions, the second with rosettes). In the two lower ones 32 nobles each, Persian and Mede by turns, a Persian first, many turning, holding hands. Under the slope trees falling in height, then palmette stalks. Ours: one row of 13 guards and about 23 nobles twice, a horse and chariot pattern repeated.
- **Inner faces of the parapets:** PERSIAN guards only, in fluted crowns, one a step in a stepped frame; by the entrance with lance and shield (pls 26, 50). Ours alternates Persians and Medes.
- **Middle front** (pl. 22): order as in ours; the right-hand four wear an ear-ring; rows of palmette stalks fill the ends beside ring and sphinxes, where ours has one palm each.
- **Which state is "as built"?** The restorers traced the Treasury's two audience reliefs to the middle of these stairs (Achaemenica, second hand). The exchange fits the late state; the first showed the king. The scene must say which it shows.
- **Colour:** black, brownish red, green, blue, white, yellow or golden traces were noted on E (ARTA 2005.002, after Tilia 1978); which on which figure is not told; whether the ground was painted "is unknown" (p. 82 n. 90). **Our blue ground is a guess.** Red ochre proved on N's charioteer slab in London lies on its trimmed right EDGE.
- **The trees:** the Report says cypress; botanists (Plants 12, 2023, 3991) read pines, *Pinus brutia* var. *eldarica*, after earlier scholars. As carved: a broad leaf-shaped crown with overlapping scales on a short stem (pls 42, 50), not a capsule.
- **Two stairs, two skins, today.** E, kept by fallen brick, once waxed: the tone changes SLAB BY SLAB (white, grey, violet-grey), breaks sit on the joints, rust from the top, ground pecked, figures smoother (pictures of 2009, 2016, 2018). N: clinging lichen, black, buff and grey over figures and ground, heads worn off in some groups and whole in others, no merlons (Livius; ARTA 2005). Lichen on the terrace was being cleaned in April 2024, a workshop at N was "soon" to come; whether it came: not found.
- **Missing from N:** a chariot slab of the top register of its eastern wing, 88 x 56 cm in London and 37.7 x 38.1 cm in Japan, "probably" from the rearmost chariot, taken about July 1811. Ours still has it.
- **Shelter:** metal, over E; an air channel was made BEHIND the stair (Tabnak). Year not found.
- **Dated states of N:** 1930s (pl. 53: middle with guards and both lions standing, parapets broken off); July 1945 (whole front from the north, flat top).
- **Searched without result, 29 Dec 2026** (by the searcher): colours of single figures; the shelter's year and maker; what was put back on N; pictures of 2025-26.

#### The delegations, one by one
After the Report, pp. 85-90; made by a searcher, read against the whole text by us on 29 Dec 2026. U usher (P Persian, M Median), L leader, unarmed unless said, a attendants; a bashlyk is a soft hood with flaps. "?" is the Report's.

| No. | Schmidt's name | People | Dress | Gifts | N differs | Ours |
|---|---|---|---|---|---|---|
| 1 | Medes | U P, L, 8 a | L domed hat; a bashlyk with three knobs, belted coat, trousers | pitcher, 2 bowls, sword, 4 rings, overcoat, coat, trousers | 5 a, one leading a HORSE | 4 people |
| 2 | Susians | U M, L, 5 a | Persian gown, fillet, laced boots | 2 bows, 2 daggers, lioness looking back, 2 cubs | same | 3 people, no daggers |
| 3 | Armenians? | U P, L, 2 a | belted coat, bashlyk tied behind | stallion, vessel with two griffin handles | 4 a: overcoat, coat, trousers, 2 bowls, NO horse named | no leader |
| 4 | Arians? | U P, L, 3 a | band wound round head and neck, trousers in boots | 2 bowls, two-humped camel, cat's skin | one a more | no skin |
| 5 | Babylonians | U M, L, 5 a | long pointed cap hanging behind, short-sleeved gown, tasselled scarf | 4 bowls, netted cloth, humped bull | same | 2 people |
| 6 | Syrians (others: Lydians) | U P, L, 5 a | wound conical hat, wavy gown, braid; last two bareheaded | 2 vases with winged bulls, 2 bowls, 2 griffin rings, chariot and 2 stallions | only L and 2 a with hats, plain cloth, deep bowls for vases | 2 people, 1 horse |
| 7 | Arachosians? | U M, L, 3 a | belted coat, banded bashlyk, high boots | 2 bowls, two-humped camel, cat's skin | one a more | no skin |
| 8 | Cilicians? | U P, L, 6 a | FILLET, long short-sleeved gown, sash | 4 bowls, 2 dressed skins, scarf, 2 rams | same | WRONG hat (tasselled cap) |
| 9 | Cappadocians? | U M, L, 4 a | bashlyk, cape held by a fibula | stallion, overcoat, coat, trousers | same | 1 person |
| 10 | Egyptians | U P, L, 5 a | long gown with ribbed hem, BAREFOOT; upper half lost | cloth, bull | same | 1 person |
| 11 | Pointed-hat Scythians | U M, L, 5 a, ALL with swords | tall pointed hat with three ribs | stallion, 2 rings, overcoat, coat, trousers | hat's back flap flares | unarmed |
| 12 | Ionians? | U P, L, 7 a | BAREHEADED, wavy gown, scarf | 2 cups, 4 bowls, 2 folded cloths, 4 layered cones | globes for cones, 4 cups, 2 bowls | WRONG: hoods; 4 people |
| 13 | Parthians? | U M, L, 3 a | hair in a bag under a band, ear pendant, baggy trousers | 2 deep and 2 shallow bowls, camel | one a more, with cat's skin | 1 person |
| 14 | Gandarians? | U P, L, 5 a | fillet, cape, short coat, BARE LEGS, sandals | humped bull, lance and round shield, 4 lances | same | WRONG: long gown |
| 15 | Bactrians? | U M, L, 3 a | FILLET, ear pendant, belted coat, baggy trousers | 2 deep, 2 shallow bowls, camel | 4 a, 4 deep bowls | WRONG: hood and kandys |
| 16 | Sagartians? | U P, L, 4 a | L domed hat; a bashlyk | overcoat, coat, trousers, stallion | 5 a | 1 person |
| 17 | Sogdians? | U M, L, 4 a, armed | hat with ear flaps and rounded point, overcoat with slanting hem | sword, 2 rings, 2 battle-axes, stallion | 5 a, 4 axes, pointed hat | no axes, no sword |
| 18 | Indians | U P, L, 4 a | L fillet, cape and long skirt; a fillet, bare above, short skirt, barefoot | yoke with 2 baskets of jars, donkey, 2 double axes | 5 a, 4 baskets | no axes |
| 19 | Skudrians? | U M, L, 3 a | pointed hat with ear flaps, cape | 2 sets of 2 lances and shield, stallion | same | no leader |
| 20 | Arabians? | U P, L, 2 a | bareheaded, wrapped scarf garment | tasselled cloth, dromedary | 3 a, 2 cloths | WRONG: fillet |
| 21 | Drangianians? | U M, L, 3 a | FILLET, scarf over coat, trousers | lance and round shield, long-horned bull | probably 4 a, 3 lances | WRONG: bare head |
| 22 | Libyans | U P, L, 2 a | bareheaded, cape with toothed edge | lance, twisted-horn antelope, chariot with 2 horses | chariot before antelope | a RAM, 1 horse |
| 23 | Ethiopians | U M, L, 2 a | bareheaded, skirt, shoulder bands | lidded vessel, tusk, okapi-like beast | only the lower half left | no leader |

#### Claims: the Apadana's two relief stairs
Table by a searcher, 29 Dec 2026; some rows were checked, picked by weight and not by lot, and held (places on the parapet, guards 43/28/21, pines, pieces abroad). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Two stairs, four flights of 31 steps each; fronts 81.705 m (E) and 81.67 m (N) in three nearly equal parts | A, T | documented | Report stairway table, p. 82 (lengths read; steps from NOTES.md) | - | tread 0.40 m, width 6.3 m: measured by us from photos |
| Built under Xerxes; N perhaps a little older than E | A | documented by the text XPb; the order inferred | Report pp. 82 f. (read) | Root (through Achaemenica): planned late under Darius | - |
| 23 delegations, each led by an usher, Persians and Medes by turns, parted by trees | A, T | documented | Report pp. 84-90 (read), pls 37, 41, 46, 47, 49 (seen) | - | - |
| Delegations 19-23 stand on the parapet over the inner flight, the others in three registers | A, T | documented | Report fig. 33 (seen), p. 84 (read) | - | WRONG: all in the registers, trees on the parapet |
| Number of people, their dress and gifts | A, T | documented | Report pp. 85-90 (read) | N and E differ in nos. 1, 3, 4, 6, 7, 12, 13, 15-18, 20 | WRONG: 1-4 people, no separate leader; hats or dress wrong in 8, 12, 14, 15, 20, 21; both stairs alike |
| Names of the peoples | A | inferred by comparison with the tombs' labelled throne-bearers | Report p. 84 and notes (read) | 15 of 23 carry his "?"; no. 6 Syrians in the report, Lydians in ours; 8, 13, 15, 21 differ among scholars | say "probably" |
| Guards' wing: 43, 28 and 21 guards in a twisted fillet | A, T | documented | Report p. 83 (read), pls 50-52 (seen) | - | WRONG: 13 a row, repeated |
| Then grooms with whips and rugs, the king's stool, three riding horses, two chariots | A, T | documented | Report pp. 83 f. (read), pl. 52 (seen); chariot photograph 2016 (seen) | - | WRONG: horses and chariots in a repeating row |
| 32 Persian and Median nobles by turns in each lower register, many turning to each other | A, T | documented | Report p. 84 (read), pls 51, 52 (seen) | - | WRONG number; a tree among them |
| Inner faces of the parapets: Persian guards only, one a step | A, T | documented | Report p. 83 (read), pls 26, 50 (seen) | - | WRONG: Persians and Medes by turns on a slope |
| Middle: eight guards facing a blank slab, over them a winged ring and two sphinxes | A (late), T | documented | Report p. 83 (read), pl. 22 (seen) | - | order right; rows of palmette stalks missing |
| First the middle held the king's audience, moved to the Treasury in antiquity | A (first state) | inferred by the restorers, widely held | Livius (read); Achaemenica (read); Tilia 1972: source named, not opened by us; length 6.225 m, Report p. 162 (read) | why and when: open | not shown at the stairs; say which state is shown |
| Lion and bull in every end triangle | A, T | documented | Report p. 83 (read), pls 22, 53 (seen in part) | meaning (new year, stars): one scholar's idea | form our own construction |
| The festival is the new year | A | guess of the excavators ("presumably") | Report p. 82 (read) | - | say "perhaps" |
| The trees are pines | A, T | inferred by botanists | Plants 12, 2023, 3991 (read) | Report p. 83: cypress | WRONG shape: capsules |
| Text of Xerxes: Old Persian on both, Elamite and Babylonian on E only; both middle panels and N's eastern one blank | A, T | documented | Report p. 82 (read) | - | - |
| The figures were painted in several colours | A | documented in general | Report p. 82 n. 90 (read); ARTA 2005, p. 2 (read), after Tilia 1978 (not opened by us) | which colour where: not told | colour of each figure: guess |
| The ground between the figures was blue | A | guess | NOTES.md (analogy) | Report p. 82: unknown; letter of 1932: "perhaps on the polished, black ground" (NOTES.md) | say guess |
| Ground left with fine tool marks, figures smoother | A, T | measured by us from photos | Commons, 29 April 2016 (seen); ARTA 2005, p. 3 (toothed chisel, read) | - | ground soft and cloudy |
| E kept by the mud brick that fell on it, dug by the first excavator in 1932 | T | documented | Report p. 82 (read); ARTA 2005, p. 4 (year, read) | - | - |
| N worn by weather and pilfering, dark with lichen, upper parapets lost | T | documented | Report p. 82 (read), pls 53-55 (seen); Livius (seen); Hamshahri, 21 April 2024 (read) | cleaned since? not known | same stone on both stairs |
| Pieces of N's top register are in London and Japan | T | documented; exact place "probably" | ARTA 2005, p. 6 (read); Miho Museum (read) | - | the slab is still in ours |
| A metal shelter over E | T | documented | Tabnak (read); size measured by us from the satellite picture | year not found | air channel behind the stair missing |

## Complete state (west front, stair, gate)

| Fact | Value | Source |
|---|---|---|
| Terrace wall and stair | today's courses whole; 2 × (63 + 48) sharp steps; parapets whole | M (today's courses), T |
| Terrace parapet | stepped four-tier merlons on every built edge (not against the mountain), ≈ 0.95 m pitch | T (fallen merlons at the wall foot, restored ones by the stair), A (spacing) |
| Gate walls | mud brick to the roof at 17.8 m; outside 1.6 m bays, every other a 0.45 m niche, from the plinth to 15.4 m; no windows | T (footings, niches, plan), A (height) |
| Gate roof | beams in the double bulls' saddles, joists, planks at 16.9 m, earth to 17.8 m; parapet 0.95 m with 1.35 m merlons | M (column height 16.66 m), A |
| Plaster | greenish grey outside and inside since 24 Dec 2026 (before: lime-white outside, red inside, after museum pieces that turned out to be pieces of floor) | A for the gate: "White, grey or green" |
| Batter | outer faces lean in 1.2 % (0.21 m over 17.8 m) | A, low |
| Socle | stone socle 0.62 m, 8 cm proud; plaster thickened 5 cm to 1.3 m | T, A |
| South doorway | lintel at 8.2 m | A, low (height not preserved) |
| Glazed frieze | rosettes on turquoise in 33 cm bricks, 8 courses | A, low: by analogy with the glazed bricks of Susa |
| Avenue walls | to 6.2 m | A, low |
| Night | 8 bronze braziers; 15 torches on 2.5 m poles, light reaching ~16 m | A, low |

## Complete state (Apadana)

| Fact | Value | Source |
|---|---|---|
| Columns | 72 whole: 36 hall, 3 × 12 portico, at the report's heights | M (report table) |
| Impost | 2.1 m; saddle 1.04 m above the impost's foot; bulls on hall, north and west, lion-griffins east | M (height), A, low (griffins' place) |
| Beam top | highest hall saddle + 1.0 m ≈ 21.76 m above the court; roof top + 1.5 m ≈ 23.26 m | A |
| Towers | roof + 3 m; to 55.2 m from the centre | A, low |
| Doorways | N 2 × 4.6 m at ±8.65; E/W 5.3 m; S 2 × 2.6 m; lintel 10.6 m above the floor (S 6 m); jambs 1.1 m, lintel 1.2 m deep | M (widths, report), A, low (heights) |
| Floor | 2.6 m above the courts; the hall's floor red plaster, the rest stone slabs on a 4 m grid | M (level), T/A (finish) |
| Night | 14 braziers, light to ≈ 24 m (1/r²) | A, low |
| Grades and reasoning | `src/scenes/persepolis-site/PLAN.md#complete-apadana` | — |

### The Apadana's southern side, towers and stores (28 Dec 2026)
Read on 29 Dec 2026, sixth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"):
- **A columned porch along the whole south, MISSING in ours** (Report pp. 76 f., figs 30, 48): eleven round seats in one line, 80-85 cm across, found in the rock; two more in the west are the digger's guess, up to the Palace of Darius. Fluted stone shafts, 45 cm at the top, 56 cm at the foot (reckoned from drums found); bell bases, all robbed;
  capitals small versions of the great ones: rising leaves, double volutes, double bulls. One restored bull capital: 1.37 m long, 1.00 m at the base, back 40 cm high and 45 cm between the necks, heads 32 cm above it. Porch floor 73 cm above passage 17.
- **Its place, measured by us on fig. 30** (1:600, NORTH IS DOWN; hall inside = 60.5 m; ±0.3 m): thirteen columns about 3.1 m apart, about 4.2 m south of the stores' southern wall, from about 23 m east to 14 m west of the hall's middle.
- **The stores' roof lay low:** "undoubtedly much lower than the flanking towers and the southern wall of the main hall" (p. 78). **Ours, carried up to the hall's roof (`apadana-hall.js`, `whole(F, HALL.tower, HALL.rt)`), is WRONG.** How low is not told.
- **Half-round shafts, form settled** (p. 73, fig. 36 A, measured drawing): three groups of three on the eastern face of the south-eastern tower; a group 3.03 m wide, three arcs of 59 cm radius, centres 1.05 m apart; crests FLUSH with the wall's face, the hollows between cut 22 to 31 cm into it. **Ours stand out 42 cm on a plinth: WRONG.**
  Northern and southern faces of that tower were plain; the other towers' shafts are the digger's postulate.
- **Glazed bricks** (pp. 77 f., fig. 35): a panel of Xerxes' text in three languages, about fifty bricks each, high in the middle of that tower's WESTERN face, over the stores' roof, patterned bricks beside it, but no sign of a long frieze there; on its SOUTHERN face a frieze "continuous (or intermittent)" from corner to corner. All inferred from where they fell.
  Ten bands drawn with green, yellow and blue: triangles, double lines, rosettes, stacked palmettes, rings; their order is not known. A band along the southern block has no find.
- **The text (XPg):** fourteen lines, one course of bricks to a line, on the drawing at Livius and on the panel in Chicago (whether original or cast is not told). Three bricks of the Babylonian version, mended in 2026: green ground, pearly signs by the report's words; the picture beside it is coloured blue with red signs, without a word why. Colour of the signs stays open.
- **Tower:** at least as high as the eastern portico, four floors, a theory from the stair (p. 74). Window in its northern wall likely, not proved (p. 74).
- **Doors and floors** (pp. 73-76, 285): sills of mud brick 9-20 cm; two-leaved doors at the southern exits, iron sockets in carved limestone rings; greenish grey on walls and floors; floor sample of room 5: 13 mm of fine gypsum mortar on brown clay with chaff.
- **Today** (picture of 19 March 2008, seen): the stores' walls have ROUNDED tops of rough straw mud over a small lip, smooth reddish sides, differing heights, grass between. **Ours, all 0.62 m, are too even.** In the gravel before them a row of five or more flat pale slabs: where the porch's seats should be (our reading, middle).
- **Searched without result (28 Dec, by the searcher's list):** the towers' true height, tops, merlons; who mended the walls and when; contents of the northern and western towers.

#### Claims: the Apadana's towers, stores and southern porch
Table by a searcher, 28 Dec 2026; four rows drawn at random were checked and held (no porch, plain faces, height of the stores, walls today). "Read" and "seen" mean by the searcher; "by us" is this project.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Four corner towers | A | documented for the two eastern (dug); the western rebuilt from them | Report p. 73, fig. 30 (read, seen) | - | say that the western are mirrored |
| Towers 25.5 m square | A | measured by us on the plan | PLAN.md, Part 10; Report fig. 21 (not opened today) | - | - |
| Towers 3 m higher than the roof | A | guess | PLAN.md: "A, low" | Report p. 74: only "at least as high as the adjacent eastern portico" (read) | height open |
| Four floors in the tower | A | the digger's theory, from the stair | Report p. 74 (read) | - | upper floors missing |
| Mud-brick stair 1.40 m wide, steps 16 cm high and 34.5 cm deep on average, up to the roof | A | documented for the lowest ten steps; the rest theory | Report p. 74 (read), fig. 46 D (seen) | - | ends at a closed door; the western stair mirrored |
| Three groups of three half-round shafts on a face | A | documented on the SE tower's eastern face; the other faces postulated | Report p. 73 (read), fig. 36 A (seen) | - | WRONG in form: ours stand out 42 cm on a plinth, radius 42 cm; found: sunk in the wall, radius 59 cm, 1.05 m apart, group 3.03 m wide |
| Northern and southern faces of the SE tower were plain | A | documented | Report p. 73 (read) | - | - |
| Greenish-grey coat on walls and floors | A | documented (passage 17, stair 7, room 6) | Report pp. 74, 76 (read) | - | - |
| Glazed bricks on the SE tower | A | documented as finds; their place inferred from where they fell | Report pp. 77 f. (read), fig. 35 (seen) | order of the bands "problematical" | - |
| One rosette band round all towers and along the southern block | A | guess | PLAN.md: "A, low" | Report p. 78: no trace of a long frieze over the stores' side; none reported for the southern block (read) | the block's band to go; palmettes missing |
| Panels of Xerxes' text (XPg) in three languages high in the middle of the tower's western face, perhaps also of its southern | A | inferred by the digger from the find-spots | Report pp. 77 f. (read); text and lines: Livius, XPg (read, seen) | few Old Persian bricks found there | missing |
| The southern block is as high as the hall | A | guess, against the source | `apadana-hall.js` | Report p. 78: stores "undoubtedly much lower" than towers and hall (read) | WRONG |
| No porch in the south | A | guess, against the source | PLAN.md lists none | Report p. 76, figs 30, 48: eleven column seats found, two more supposed (read, seen) | WRONG: porch with small double-bull capitals missing |
| Fourteen long stores in three groups, two ways through | A | documented in the east and in part in the middle; the western group mirrored | Report pp. 75 f. (read), fig. 30 (seen) | the west "almost entirely obliterated" (p. 75) | PLAN.md says "four groups": the Report three |
| Stores without doors, doors only at the hall and the southern exits | A | documented for the eastern and central stores; the exits by their sockets | Report pp. 75 f. (read) | - | exits' two-leaved doors and steps up to the porch to check |
| Furniture trimmed with gold and bronze lay in the eastern stores and burnt | A | documented as finds; the furniture's form a guess | Report p. 75 (read) | - | - |
| The western stores were furnished alike | A | guess | - | nothing left there, Report p. 75 (read) | say so |
| Two sitting mastiffs in the SE tower's vestibule | A | documented; first at the door, stored inside later | Report p. 73 (read), fig. 46 B (seen) | - | size of ours a guess |
| Two standing ibexes in the NE tower's vestibule | A | documented for one and pieces of a second; thought to flank the entrance | Report p. 73 with n. 28 (read) | - | horns and lower legs ours |
| Building supplies, green pigment, column bases in the tower's rooms | A | documented | Report p. 74 (read) | - | lime a guess |
| The other towers' goods | A | guess | - | - | say so |
| Merlons on towers and roofs | A | guess for the form | PLAN.md, after the stairs; Herzfeld 1941 p. 273 names white crenellations on the Apadana (NOTES.md; not opened by us today) | - | - |
| Low walls of the two eastern towers and the stores stand today; the western are gone | T | documented for the stores by a photograph of 2008, for the rest measured by us from the satellite | Commons, Persepolis-Darafsh 1 (33) (seen); PLAN.md, Part 10 | - | WRONG in look: tops are rounded and rough, heights differ; ours all 0.62 m |
| Nothing marks the porch today | T | guess | - | the same photograph: a row of flat pale slabs in the gravel (our reading) | slabs missing |

## The harem
From the 1953 excavation report, pp. 255-263, figs 105-108 (full text: archive.org, oip68). What is judgement: PLAN.md, "The harem again".

| Fact | Value |
|---|---|
| Column, floor to beams | 6.195 m, of it 5.665 m wood; base top 0.475-0.52 m across for the shaft; base 0.775-0.80 m wide |
| Niche (rock-cut wall, room 4) | 1.90 m high, 1.68-1.70 m wide at the face, 1.00-1.02 m inside, steps 0.17 m, sill 1.27 m (0.93-1.05 m in the other rooms) |
| Sockets between the niches | 13 cm wide, 20 cm deep, 2.30 m above the floor |
| Doorways of main rooms | average 1.35 m, stone sills 4-16 cm over the floor, doors into the room; to side rooms 0.98-1.00 m, no sill, no door |
| Floors | greenish-grey plaster on mud and straw; stamped earth in the northern rooms; no red floor anywhere |
| Walls | mud plaster 3-5 cm, greenish-grey finish 5 mm |
| Finds in the west wing | 28 bronze nails with gold caps, gold rosette, button and globe, two large coarse vessels, traces of burnt furniture and fabrics in the main rooms |

Read on 28 Dec 2026, fifth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"):
- **Shafts:** form of the wooden capitals not known; "no traces of painted plaster" on the west wing's shafts, unlike the Treasury's (p. 260). Painted wood is our guess. M for the words.
- **Room 4:** five polished cornice bands under the roof line on the rock wall, cut at both corners to take cornices of wood; perhaps painted alike (p. 262). **Ours has no cornice there: to add.**
- **Room 6:** white gypsum patches in up to two coats over the greenish grey at the two niches near the north-western corner (p. 262).
- **Outside:** two baked bricks of 36 x 36 x 9.6 cm with raised rings glazed green and yellow by turns, found close to the southern face of corridor 12's outer wall; the report takes them for ornament of that face (p. 263). The only colour found on the outside; how many and how high is unknown.
- **Three small Median guards** cut in the rock beside the landing of the western stair, under half life size, heads cut off by the groove for the harem's roof (pp. 260 f.): hidden behind the roof as built, in the open today. **Not in ours.**
- **Scratched horsemen:** one on the hall's southern wall west of the doorway to the inner court, one on the portico's southern wall under the westernmost window (p. 258, pl. 199).
- **Foundation slab XPf** came from under the south-western corner; that corner was renewed from its foundation in 1931, the old brick stood about 1 m high (SAOC 5, 1932).
- **Contradicted:** a popular page of 22 Dec 2026 (Kojaro) tells of red floors and of cedar shafts under red and blue plaster, without a reference; the report has neither. Not to be built from.

#### Claims: the harem and the museum
Table by a searcher, 28 Dec 2026; rows drawn at random were checked: the name "harem" (Livius), the bays on the street side (two pictures), the doorways' reliefs (Report pp. 256-258) held. Report = Schmidt, OIP 68, 1953. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Xerxes built the main wing | A | documented | foundation slab XPf, found in place under the south-western corner: Herzfeld 1932, p. 1 (read); Report p. 255 (read) | - | the slab is not named in NOTES.md |
| The western part of the Treasury was razed for it | A | documented | Report p. 255 (read); NOTES.md | the first excavator thought of an older harem of Darius (1932): disproved there | - |
| It was a harem, the women's house | A | inferred by comparison, from the plan only | Report pp. 255, 258 (read) | Livius: name "better avoided" (read); paper of 2010: source named, not opened by us | say "so-called" |
| The northern rooms were service rooms, one with tools | A | rooms and finds documented, "superintendent" a guess of the report | Report pp. 255 f. (read) | - | tools of room 8 not in NOTES.md |
| Columns of the west wing 6.195 m from floor to the beams' top edge, on bell bases | A | documented for room 4, others inferred | Report pp. 260 f. (read) | - | - |
| Shafts were of wood | A | inferred: no stone pieces found | Report pp. 257 f. (read) | - | - |
| Shafts were round and painted | A | guess | - | "no traces of painted plaster", Report p. 260 (read) | say so on the page |
| Capitals were double bulls of wood | A | guess | Report p. 257: form "not known" (read) | - | say so on the page |
| Stepped niches in the main rooms, 1.90 m high | A | documented in room 4, others inferred from stumps | Report p. 260, fig. 108 (text read) | - | cornice of five bands above them missing in the records |
| Walls inside greenish grey | A | documented | Report pp. 256, 260 (read) | - | white gypsum patches in room 6 (p. 262) not in the records |
| Floors greenish grey, in the north stamped earth, nowhere red | A | documented | Report pp. 255, 260 (read) | Kojaro, 22 Dec 2026, says red: no reference | - |
| Outer walls greenish grey | A | documented for one wall | Report p. 259 (read) | - | two bricks with green and yellow rings found at that wall (p. 263) not in the records |
| Doors on stone sills, curtains in the side rooms | A | sills and sockets documented; curtains a guess of the report | Report pp. 256, 260, 262 (read) | - | - |
| Torches on the walls at 2.30 m | A | holes documented in room 4, torches a guess of the report | Report p. 261 (read) | "no satisfactory explanation" | elsewhere: guess |
| Openings high in the side walls | A | guess | after the restorers' hall, Report p. 258 (read) | - | - |
| Couches, tables, carpets, chests and their places | A | guess | burnt contents and 28 gold-capped nails only, Report p. 263 (read) | - | - |
| Kings, heroes and guards on the stone doorways of hall and portico | A, T | documented | Report pp. 256-258, pls. 193-196 (text read) | - | right hand with the sceptre: to be checked |
| The front with its red wooden eaves is the building of Xerxes | T | FALSE if said so: frames and antae old and set up again, the rest of 1931-32 | Report p. 258, pls. 191, 192 (seen) | - | page must tell old from new |
| Bell bases in hall and portico | T | documented: most are concrete casts | Report p. 256, note 17 (read) | - | not in the records |
| Shafts in the museum are round | T | FALSE: sixteen sides, measured by us from a photo | Commons, 25 Sept 2015 (seen); Report pl. 192 (seen) | harem-column.js of 23 Dec 2026 | to be put back |
| Twenty open bays with stones on the street side | T | bays documented by photos of 2006 and 2009 (seen); the number is from treasury-museum.js, not counted by us | Commons (seen) | - | pale blue-green inside: to be compared |
| Rooms and cases of the museum as in the base's round pictures | T | documented for the state before 2025; places of pieces a guess | NOTES.md, "The museum today" | extension announced for autumn 2025, Mehr news (read); opening not proved | give the year on the page |
| Two rooms closed the street in the north | A | documented | Report pp. 263 f., by NOTES.md | the booklet of 1939, p. 91 calls their pots post-Achaemenid (read) | - |

## The Tripylon (Council Hall)
Read on 28 Dec 2026, fifth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"):
- **Southern stair, today: WRONG in ours.** The small carved stair is "now in the Tehran museum" (Report p. 121, note 39) and is seen there in pictures of 2015 and 2016; `tripylon-south.js` builds it on the spot in both states. What stands in its place today was not found.
- **Courtyard porches, as built: WRONG in ours.** Their four small columns "seem to have had capitals in the form of horned feline monsters, resembling those of the eastern portico of the Apadana" (Report p. 121, from fragments); ours carry plain bulls.
- **Colour:** the king's shoes blue below red patches on the ankles (p. 116); gold leaf seen in 1932 on the edge of the king's cloak in THIS building; the winged figure's robe with remains of red, on it rings and broad bands of walking lions (Heritage 7, 2024, 1; for the robe it tells what the Tilias saw). M for the words, the Tilias' book not opened.
- **Ground of the reliefs:** the excavator's letter of 1932 says "perhaps on the polished, black ground" (Nagel 2023, excerpt). The thin blue ground of our northern stair has no find of its own: guess.
- **Floors:** passage and, "it seems", the western rooms mud plaster; brick paving (33 x 33 x 5.5 cm) on part of the strip south of the building (p. 122). Hall and porticoes stay unknown.
- **No fire:** no traces of burning on the walls of the western rooms; "possible that the entire structure escaped" (p. 122).
- **Finds:** gold band and gold button (room 19a), iron sword hilt, a bronze band with rosettes "which may have been applied to a wooden door" (p. 122): the nearest evidence for the look of our door leaves.
- **Glazed bricks** of room 19a and passage 14 "must have fallen from the southeast tower of the Apadana" (p. 122); those seen in 1929 behind the building are not proved to be the same.
- **Today:** air trench along the northern stair since 2012; eastern doorway mended and its scaffold taken down (year not read); removable light mortar, 2022-23.
- **Searched without result (28 Dec, by the searcher's list):** floor of hall and porticoes, total height of the columns, what replaces the southern stair and since when, years of the shelters.

#### Claims: the Tripylon
Table by a searcher, 28 Dec 2026; rows drawn at random were checked: robe of the winged figure (Heritage 7), throne-bearers in nine, ten and nine, the guards with shields, 20, 2 and 8 steps (Report pp. 107-118) held. Report = Schmidt, OIP 68, 1953. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Built at the end of Darius I's life or the beginning of Xerxes' | A | inferred by comparison (prince in the eastern doorway, link with the Apadana) | Report pp. 107, 116 (read) | Livius: its place suggests it is later than its neighbours (read) | no foundation text exists: say so |
| A council hall for the nobles | A | guess of the report from the stair's reliefs | Report pp. 107, 111 (read) | Livius: a gate or passage (read) | give both |
| Hall 15.46 m square, four columns, a stone with an incised circle in the middle | A, T | documented | Report p. 116 (read), figs. 51, 52 (named in PLAN.md) | - | - |
| Eastern half's rooms | A | guess | Report p. 116: "postulated"; walls eroded away (read) | - | mirrored from the west: say so |
| Northern stair: 20, 2 and 8 steps on each side, 2.59 m high | A, T | documented | Report p. 107 (read) | - | - |
| Its panels were made ready for an inscription and left blank | A, T | documented | Report p. 107 (read) | - | - |
| Persian and Median nobles climb it at their ease with flowers; guards, lion and bull, sphinxes | A, T | documented | Report pp. 107, 111 (read), pls. 62-74 (named in SOURCES.md); Commons photographs (seen) | - | lion's locks pointed, not engraved lines |
| Eighty guards inside the portico's parapet, the front twenty of each forty with shields | A, T | documented | Report p. 111 (read) | - | - |
| Hall's and porticoes' capitals: double man-bulls | A | documented for fragments, their place a guess of the report | Report p. 111 (read); Chicago capital (seen in a photograph) | - | - |
| Small columns of the courtyard porches bear plain bulls | A | guess, against the source | `tripylon-columns.js`, NOTES.md | Report p. 121: "horned feline monsters", from fragments (read) | WRONG: horned lions |
| Columns 10 m to the beams, 36 flutes; hall roof 12 m, corridors 10.4, low rooms 6.4, towers 1.2 m higher | A | guess | PLAN.md: "A, low" | - | say so on the page |
| King leaves the hall in the northern and southern doorways, staff in the right hand, flower in the left | A, T | documented | Report p. 116 (read) | - | staff's hand on both jambs to be checked |
| King enthroned, the crown prince behind him, in the eastern doorway | A, T | documented; names Darius and Xerxes are the report's inference | Report p. 116 (read) | - | write "taken to be" |
| Twenty-eight throne-bearers in rows of nine, ten and nine | A, T | documented | Report pp. 117 f. (read) | - | of the bearers' nations many uncertain in the report; ours types only |
| King's robe red, blue at the hem, blue shoes, attendants' shoes red | A | documented | Report p. 116 (read) | - | red ankles; gold leaf on the cloak's edge (Heritage 7, 2024, 1, read) not placed here in NOTES.md |
| Winged figure's robe red with rings and lion bands | A | documented | Tilia 1978 as told in Heritage 7, 2024, 1 (read); Tilia: source named, not opened by us | - | not in our records |
| Thin blue ground on the northern stair | A | guess | NOTES.md (analogy) | letter of 1932: "perhaps on the polished, black ground" (Nagel 2023, excerpt, read) | say guess |
| Floors of hall and porticoes greenish grey | A | guess | Report p. 111: "not known to us" (read) | - | `tripylon-platform.js` and PLAN.md still speak of a red coat, NOTES.md of grey: settle |
| Floors of the western rooms mud plaster | A | documented, "it seems" | Report p. 122 (read) | - | not in our records |
| Doors with two leaves in the three doorways | A | documented for the sill rings of two, the third inferred | Report p. 116 (read) | - | PLAN.md calls it "A, low": better than that. Bronze rosette band found, p. 122 |
| Carpet, stools, stands, hangings, painted bands inside | A | guess | `tripylon-inside.js`: "a judgement" | - | say so |
| The carved southern stair stands in the courtyard | A | documented | Report p. 121 (read); photographs in the museum (seen) | - | - |
| The carved southern stair stands in the courtyard | T | known to be wrong | `tripylon-south.js` builds it in both states | Report p. 121, note 39: "now in the Tehran Museum" (read); photographs 2008-2020 (seen) | WRONG |
| Brick floor in hall and porticoes is modern | T | documented, by hearsay | Report p. 111: "we were told" (read) | - | - |
| Lintel in new stone, low clay walls, two shelters | T | measured by us from photos | PLAN.md | - | years unknown |
| Western rooms, perhaps the whole building, escaped the fire | A | documented for the west, "possible" for the rest | Report p. 122 (read) | - | not in our records |

## The Tachara, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, eighth join (Report = Schmidt, OIP 68, 1953, pp. 221-229; rows in SOURCES.md, "From the source hunt").
- **Parasol on the wrong doorway in ours.** The king walks under the parasol on the SOUTHERN doorway, leaving the hall (Report p. 226; Coste's key, pl. 113, b). On the two NORTHERN ones there is none: that attendant's hands are "at ease and crossed". `tachara-atlas.js` draws it over `kingIn`, which `tachara-plan.js` puts on the northern doorways.
- **Western stair, front** (pp. 228 f.; picture of 11 June 2015): not servants in two rows beside the text, as in `tachara-stair.js`, but DELEGATIONS: eight panels framed with twelve-petalled rosettes, three registers each side of the text, an usher leading the first of three men by the hand, the other two with gifts; northern side Median ushers, southern Persian. North, middle: Cilicians? with skins and vessels; north, lowest: Sakas in pointed hats with a coat and rings; south, middle: Arachosians?; south, lowest: bareheaded men with vessels and two spears; the top ones only feet. Four more delegations climb over the triangles (the feet over lion and bull in the picture are theirs). Over the text the tail of a winged disk. The bull is WHOLE, its head turned back; ours is cut off behind the head.
- **Western stair, flights:** servants in four files, perhaps 19 a side on the southern flight; four MORE before the lowest step of the northern; two guards on the southern newel. Only the servants in Median dress are beardless; figures stockier, rosettes smaller, animals' forelegs more bent than in the south. Merlons on the parapet. Today: honey crust on blue-grey stone, open joints between three slabs, timber treads on the steps, pale gravel at the foot.
- **Was there a stair before Artaxerxes III?** The Report thinks so (the hero with the bull in the vestibule faces it); the first excavator dated the whole earlier.
- **Southern stair** (pp. 224 f.): six files of 19, bearded and beardless in strict turn, and whole files in turn too: beardless Persians with bearded Medes on the western flight's front and northern face and the eastern flight's southern face; beardless Medes with bearded Persians on the other three. First and last a Persian. On the corner stone at each flight's foot a guard, on its return a stem of stacked blossoms with a palmette: missing in ours.
- **Doors** (p. 222): four doorways only had a leaf: the hall's southern, its two northern, and the outer western one of the vestibule. The others stood open. **One leaf each:** Coste drew the cutting "for the collar of the post of a door with ONE leaf": a half-round channel up the jamb 22 cm wide, 9 cm deep, at the lintel a recess 40 cm wide with a slot over it. Which doorway: not said on the plate.
- **Windows had shutters, "presumably of wood"; the niches covers too,** by hollows in the inner corners of their floors (p. 222). Add to ours.
- **The kings' metal** (p. 226): tiara left rough with small tack holes, "probably" sheet gold; holes at neck, chest and wrists: necklace, bracelets; on the two northern doorways deep cuts under the chin: the BEARD was set in.
- **Painted robe** (p. 226): scratched sketches on the king's robe in the north-WESTERN doorway: eastern jamb a file of walking lions along the hem between zigzag lines; western jamb encircled palmettes all over, border of two staggered rows of semicircles. "Undoubtedly" for the painter. Colours not told.
- **Red floor** (p. 222): found by sounding only in "north-westerly rooms"; for hall and portico the Report infers it. The pigment study is in "More from the library".
- **Columns** (p. 225): no shaft or capital found anywhere; wood "plausible", with a warning. The one square base with two steps lay loose in the eastern porch and "may have been brought here" from elsewhere; the type is taken from the king's tomb. PLAN.md calls the base "high": lower it to inferred.
- **North** (pp. 227 f.): each side first had one room with four columns; the western was parted later by a mud-brick wall. North-eastern doorways: servants with bottle and towel, with censer and pail; room 15 had no door to 16.
- **Roof edge:** the steps cut in the anta by Coste: from the top 20, 20, 20, 20, 23, 30, 37 cm, together 1.70 m, set back 3, 6, 9, 12, 17, 20 cm. Ours, after the Report's figure, has the same seven steps and 1.59 m: keep it. The square beam ends in the fifth step are his restoration.
- **Coste's plan** (pl. 113): footings found then: eight in the hall, six in the portico; his sixteen for the hall is wrong (twelve, Report p. 226). A drain leads north from the axis.
- **The polish:** the Report has the "exceptionally glossy" surface on the INSIDES of SOME niches and windows; ours spreads it over all dark stone. Pieces said to come from here, in museum light: warm dark brown to near black, satin with soft lights, thin pale and rusty veins, broken faces dull (New York 45.11.17; Copenhagen AEIN 1729); olive-brown and polished (New York 34.158); grey and matt, a man led by the hand, from a procession (39.133). No black mirror. That the two New York reliefs come from this palace is the museum's text as told by the searcher; its pages did not open to us, its open data say only Persepolis.
- **Dated states:** 1840s-60s (western entrance leaning, guards nearly whole, feet broken; hero and monster with their feet in earth); COLOUR plates of 1927 before the digging (slope of earth up to the platform, frames brownish grey, fallen blocks in front); about 1968 (smooth dark front beside rough-picked backs, clean foot block, gravel to the sills). What stands now and not in 1927 was set up later.
- **Searched without result, 29 Dec 2026** (by the searcher, about ten searches): colour of this palace's walls; anything of the wooden columns; furniture; the floor today from near; a list of what was set up again; paving of the southern court.

**The western stair about 1912** (Viollet, HV.897, seen; tenth join, 29 Dec 2026): earth up to the inscribed panel, big fallen blocks beside it, the steps broken open. For an old state only.

#### Claims: the Tachara
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (western stair, builders, shutters, door leaves). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| Begun by Darius I, finished by Xerxes | A | documented | Report pp. 223 f. (read): their texts on door, antae, stair | - | - |
| Called "tachara" in its texts | A, T | documented | Report p. 223 with n. 13 (read) | "hadish" is used of it too; not "winter palace" | say that both words stand on it |
| Plan: portico, hall, side rooms, two northern apartments, 29.0 x 41.7 m | A, T | documented | Report pp. 222-228 (read), figs 90, 92 (PLAN.md) | north rebuilt from footings and marks; Coste pl. 113 (seen) draws it otherwise | - |
| Hall with 12 columns, portico with 8 | A | documented | Report pp. 225 f. (read) | Coste pl. 113 (seen): 16 in the hall | - |
| Wooden columns | A | inferred: no shaft or capital found | Report p. 225 (read): "plausible" | the report itself urges caution | thickness and height are not known |
| Two-stepped square column bases | A, T | inferred by comparison with the king's tomb | Report p. 225, fig. 94 E (text read) | the one measured base "may have been brought here" | PLAN.md grades it "high": lower it |
| Double-bull brackets | A | guess | tomb fronts, by comparison (PLAN.md) | no capital found | - |
| Beams' bed at 5.93 m, stepped roof edge | A | documented (cuts in the antae) | Report p. 225, fig. 94 B; Coste, details (seen): seven steps, 1.70 m | the two differ by 11 cm | - |
| Roof at 8.1 m, parapet with merlons on the roof | A | guess | PLAN.md, "low" | the cut ends at 7.52 m | - |
| Mud-brick walls between stone frames | A | documented | Report p. 222 (read) | - | - |
| Walls' plaster greenish grey | A | inferred by comparison | NOTES.md, walls' table | - | no find here; PLAN.md still says pale |
| Red floor | A | documented for north-western rooms, inferred for the rest | Report p. 222 with n. 10 (read); pigments: study of 2022 (NOTES.md; not opened today) | - | floors "now mostly destroyed" |
| Frames of dark grey stone, highly polished | A, T | documented for the insides of some niches and windows | Report p. 222 (read); museum pieces (seen, Finds): dark brown to black, satin | next row | gloss over ALL dark stone is ours; "like plastic" by the judges |
| A thin whitish coat over the dark stone | A | documented on jambs and western stair (gypsum) | NOTES.md, "Carved stone", after the study of 2017 | whether meant to be seen is open | hard to square with bare black jambs: say so |
| Four doorways had doors, one leaf each | A | documented | Report p. 222 (read); Coste, details (seen): channel for the post of a one-leaf door | which doorway he drew is not said | post, collar; channel in today's jambs |
| Leaves with bronze and gold | A | guess | `hall-doors.js`; no find here | - | - |
| Shutters in windows, covers in niches | A | documented by sockets and hollows; wood presumed | Report p. 222 (read) | - | not in our records: to add |
| King on three doorways, with parasol only on the way out | A, T | documented | Report p. 226 (read) | - | `tachara-atlas.js` draws a parasol over the king of the NORTHERN doorways ("kingIn"): the report has none there |
| The king's gold tiara, necklace, bracelets, inlaid beard | A | inferred from holes and cuts | Report p. 226 (read) | "probably" gold | holes and jewels left out (PLAN.md) |
| Painted robe with lions or palmettes | A | documented as scratched sketches; colours unknown | Report p. 226 (read) | - | not in our records |
| Hero against bull, monster, lion, cub; guards; servants | A, T | documented | Report pp. 225-228 (read) | - | - |
| Southern stair: 2 x 9 guards, six files of 19 servants, winged disk with sphinxes | A, T | documented | Report pp. 224 f. (read) | - | corner guards and flower stems (PLAN.md) |
| Western stair of Artaxerxes III | A, T | documented in part: he made "this ustashanam" | Report pp. 224, 228 (read) | a stair stood there earlier; first excavator dated it all earlier | say "finished or replaced" |
| Western front: servants in two rows by the text | A, T | known to be wrong | - | Report p. 228 (read) and photograph of 2015 (seen): DELEGATIONS in three registers with ushers | to correct, with the bull's head |
| Furniture, carpets, hangings, braziers, paved court | A | guess | `tachara-inside.js`, PLAN.md | - | - |
| Later texts, Middle Persian to Qajar | T | documented | NOTES.md, "The later texts of the Tachara" | - | only one of AH 344 cut |
| Shelter over the southern front, 33 x 3.4 m | T | measured by us from map and satellite | `tachara-shelter.js` | - | height +-0.5 m |

## The Hadish and Palaces G, H and D
Read on 28 Dec 2026, fifth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"):
- **Balcony, settled:** pieces of "the stone parapet of the balcony topped by crenelations" lay in the harem's debris (p. 244, fig. 98 B). The metal railing of Herzfeld 1929, p. 27, names no find: **no railing, ours is right.** Grooves at the balcony's edge led the rain onto the harem's roof, 2.40 m below it.
- **Southern stairs:** landings and lower flights enclosed, upper flights and balcony open, "partly protected by the projecting roof"; a door of two wings at the turn of the south-western stair (p. 244).
- **Hall:** all doorways had doors; every window had shutters turning in sockets in sill and lintel, niches had like covers; niches alternated with windows in the eastern and western walls (pp. 242 f.). King: staff always in the right hand, holes at wrists and neck for jewels, a plain tiara once covered, "presumably with precious metal"; no combats in this palace.
- **Column rings** carried a text: "I, Xerxes ... This tachara I built" (p. 239). "Hadish" and "tachara" stand on this palace and on Darius' alike: neither is a name for one of them. Which columns bore which version is open.
- **Statues:** chipped seats on both sides at the heads of the western and eastern stairs, "may" be for statuary; a bull's torso in the round was found near the northern end of the eastern stair (pp. 240 f.; drawn on Coste pl. 135, standing or lying not certain).
- **Palace D:** under it filled rooms with floors at 9.61-9.63 m, five pieces of bell bases, 1.40 m of a fluted stone shaft 59 cm thick, horns and lions of blue composition, gold-headed rivets (p. 269): debris of an unknown older building, no proof for Palace D. Any plan "could only claim to be a hypothetical sketch". Hill of chips 15 m across, 3.50 m high.
- **Frames' outlines:** broken long ago: Coste pls 133 and 135 (drawn 1840-41) show them measured. **Ours are too whole.**
- **Today:** wooden treads and a red-brown clay wall on the eastern stair (2019); a pipe gate over the worn rock stair (2015); western doorway mended every year since 2018; hollowed stone and lichen, more than elsewhere by the conservator's words.
- **Colour:** no find on this palace; greenish grey floor and walls stay by comparison. The word "red" in `hadish-platform.js` and PLAN.md, Part 6, is out of date.
- **Searched without result (28 Dec, by the searcher's list):** any colour of its own, height of columns, roof and walls, Palace G's building, the older ground under Palace H.

#### Claims: the Hadish, Palaces G, H and D
Table by a searcher, 28 Dec 2026; rows drawn at random were checked: Palace D's sketch and hill (p. 269), nine joints and sixteen seats on Palace G (p. 274) held; the plaster is ours by comparison, as it says. Report = Schmidt, OIP 68, 1953. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Built by Xerxes, who calls it "hadish" on stairs and antae and "tachara" on its column rings | A | documented | Report pp. 238-239 (read) | both words were used of Darius' palace too: "neither term should be used to identify either" (p. 239) | say that "Hadish" is a modern label |
| Finished by Artaxerxes I | A | source named, not opened by us | Livius, page Palace of Xerxes (read), after the text A1Pa | the stone with A1Pa stands by Palace H; which palace it speaks of is open (Report pp. 280 f., read in part) | do not state it as fact |
| Hall 26.5 m square, 6 x 6 columns; portico 6 x 2; an apartment on each side | A, T | documented | Report pp. 238, 242-244 (read), fig. 97 (PLAN.md); Coste pl. 131 (seen) | - | - |
| The rooms beside the portico, stair to the roof in the east | A | inferred from guide lines cut in the rock | Report p. 242 (read): "appears to have been" | no trace of a stair in the west | - |
| Stone, fluted columns under double bulls | A | inferred from pieces found in the harem | Report p. 241 with n. 27 (read) | "perhaps" portico and hall only; none left on the platform | wood is possible in Rooms 9 and 10; 32 flutes and the capital's size are guesses |
| The column rings carried a text | A | documented | Report p. 239, fig. 101 (read) | which columns had which version is open | texts not in our records as cut: to check |
| Beams at 7.66 m, roof 9.9 m | A | beams: inferred from the antae; roof: guess | PLAN.md, Part 6 | - | no source for the roof |
| Walls' plaster greenish grey | A | inferred by comparison | NOTES.md, walls' table | - | no find here |
| Floor greenish grey | A | inferred by comparison | NOTES.md (none reported for the Hadish) | PLAN.md and a comment in `hadish-platform.js` still say red | put the two right |
| Paint on its reliefs | A | inferred by comparison | NOTES.md, paint tables | no colour in the Report's chapters (searched word by word) | say: no trace known to us here |
| Hall's doorways: the king with two attendants; guardrooms: guards; apartments: bottle and towel, censer and pail | A, T | documented | Report pp. 238, 242-244 (read), pls 176-183 (SOURCES.md) | the hall's southern doorway is lost: "presumably" alike | - |
| King's plain tiara under metal, jewels at neck and wrists | A | holes and slots documented, metal inferred | Report p. 242 (read) | - | to check in ours |
| Shutters on windows and niches, door leaves in all the hall's doorways | A | documented by socket holes; the leaves' look is a guess | Report pp. 242-243 (read) | - | to check shutters in ours |
| Windows with servants; the southern ones a Persian with vessels and a Mede leading an ibex | A, T | documented | Report p. 243 (read), pl. 187 | Rooms 3 and 4: assumed alike | - |
| Name and titles of Xerxes on frames, windows and robe (XPe) in three languages | A, T | documented | Report pp. 238 f. (read) | - | plain in ours |
| Western stair: two flights of thirty steps, guards, lion and bull, winged figure between sphinxes, XPd | A, T | documented | Report p. 240 (read); Commons photographs (seen) | - | XPd plain |
| Eastern stair: two double flights of thirty steps; gate with four columns behind it | A, T | documented; the gate's walls inferred | Report pp. 240 f. (read); Coste pl. 131 (seen) | much of it filled in and mended by the first excavator (p. 241) | today: wooden treads, red-brown clay wall (photograph 2019, seen) |
| Pairs of statues at the heads of both stairs | A | inferred from chipped seats and a bull's torso | Report pp. 240 f. (read); Coste pl. 135 (seen) | the bull may belong to Palace D (p. 269) | to check whether ours has them |
| Balcony 9.35 m over the harem, stone parapet with merlons | A | documented | Report p. 244, fig. 98 B (read) | Herzfeld 1929, p. 27 (read): "parapet en métal", no find named | ours agrees with the finds |
| Two southern stairs, upper flight in stone, lower cut in the rock | A, T | documented; number of the lower steps guess | Report p. 244 (read); photograph 2015 (seen) | - | pipe gate at the head today; landings and lower flights were enclosed |
| The place today: hollowed, spalled stone, closed to visitors, mended doorways | T | documented | Kojaro/ISNA 2025, Tehran Times 2020 (read) | - | more decay than on the other palaces |
| Palace G: platform with the front of Artaxerxes III on its south | A | inferred, strongly: nine joints and sixteen seats fit | Report p. 274, fig. 117 (read) | rosettes on one slab differ (p. 275); Livius shows the front as Palace H's stair | the building itself is unknown and left out |
| Palace G's double stair with ten steps back along the front | A | documented for the blocks, inferred for the whole | Yazdani 2012, pp. 169-171 (NOTES.md) | the Report's own stair (fig. 117 C) differs | - |
| Palace D: portico, hall, side rooms | A | guess | Report p. 269 (read): "only ... a hypothetical sketch" | - | say so on the page |
| Palace D: filled rooms below, hill of chips above | T | documented | Report p. 269 (read): hill 15 m across, 3.50 m high | - | to compare the hill's size |
| Palace H left out of the state as built | A | inferred by the Report | Report pp. 43, 279-282 (NOTES.md; read in part) | Livius: palace of Artaxerxes I with a later stair (read) | give both views |
| Palace H's front: guards, servants and tribute-bearers put together from older buildings | T | documented | Report pp. 274, 279-281 (read in part); photographs of 1968 and 2019 (seen) | who the bearers are: Report "Indian nations", Sattagydians likely (p. 281) | A3Pa plain |

## Inscriptions

Until 23 Dec 2026 every panel was plain or filled with unreadable signs. Since then they are cut one by one, each after the stone itself (`src/scenes/persepolis-site/cuneiform/`, its `tools/README.md`).
The editions: **E1** the sign-by-sign edition of all Achaemenid royal inscriptions in their three languages, https://oracc.museum.upenn.edu/ario/ (data CC0, text after the standard edition of 2009; it marks every broken
sign and every sign the carver left out); **E2** transliterations with the stones' lines, https://www.livius.org/sources/content/achaemenid-royal-inscriptions/ ; **R** the excavation report of 1953, with plates.
Short names (DPa, XPa ...) are those of the editions. OP Old Persian, El Elamite, Bab Babylonian. "leaf" = page image of https://archive.org/details/oip68 ; "cm" = refs/script/cm.

| Text | Where | Languages, lines | Photographs, drawings | Here |
|---|---|---|---|---|
| DPd, DPe (OP), DPf (El), DPg (Bab) | one stone 7.20 x 2.05 m at the upper edge of the terrace's southern wall, off centre; from the left DPd, DPe, DPf, DPg (R p. 63) | 24 lines each | leaf 368; cm d118, d119, d120, found | **DPd, DPe and DPf cut, 530 + 555 + 278 signs**; the Babylonian field ruled only |
| XPa | Gate of All Nations: above each of the four colossi on the passage faces, almost the same four times (R p. 65) | OP, El, Bab, 20 each | leaf 375; engravings of the 1840s of all four, sign by sign, cm fcnw, fcne, fcsw, fcse; cm goan1, xerx, p2411 | **the four OP texts cut, 604 signs each, each with its own line ends**; **the four El texts, 355 signs each**; Bab ruled only |
| XPb | Apadana, northern stairs, western panel: OP 30 lines; eastern stairs, southern wing OP, northern wing El 18 and Bab 19 in one panel. All middle panels and the northern stairs' eastern one were left blank in antiquity (R p. 82) | OP, El, Bab | leaf 387, 437; cm pan1, cun1857, cun1934, d41, r24, ins2 | **both OP texts cut: east 456 signs, north the 25 lines that stand, 381** (as built the first five after the eastern copy); **El cut, 272 signs**; Bab ruled only |
| DPa | Tachara, both jambs of the doorway from the portico into the hall, over the king: OP nearest the portico, El, Bab (R p. 223) | 6 each | leaf 533, 534; cm dpa | **both OP texts cut, 100 signs each, and both El, 69 each**; Bab plain |
| DPb, "XPk" | on the folds of the king's robe on the same jambs; mutilated (R pp. 223 f.) | OP 2, El 4, Bab 4 | copies only | left out: nothing to read on today's stone |
| DPc | Tachara, frames of all 18 windows and niches: OP along the lintel, El up the left frame, Bab up the right (R p. 223) | 1 each | leaf 522; Commons "Window with inscription DPc" | plain |
| XPc ("ca") | Tachara, inner faces of both antae: OP on top, El, Bab (R p. 223) | OP 15, El 14, Bab 13 | leaf 522; cm d86, tach | **western OP and El cut, 442 + 312 signs**; Bab and the eastern anta plain |
| XPc ("cb") | Tachara, southern stairs' front: OP in the middle, El on the right, Bab on the left (R p. 223) | OP 15 (other lines) | leaf 521; cm ins1, arch02 | **OP and El cut, 442 + 312 signs, 25 lines each on this stone**; Bab plain |
| **A3Pa** ("Art. III b" in R) | Tachara, western stairs, middle of the front | OP only, **35 lines** on this stone (26 on its copies at Palace H) | leaf 549, 552; cm **tab537, opins, twr**, naq; cast of the 19th century cm insbm | **cut, 577 of 577 signs, both states** |
| A3Pa, copies | front of Palace H, three times (R p. 279) | OP, 26 | not found sharp enough | plain |
| XPd ("db") | Hadish, western and eastern stairs: OP in the middle, El right, Bab left (R p. 238) | OP 19, El 12, Bab 11 | leaf 556, 558, 564; cm whad, hdr | plain |
| XPd ("da") | Hadish, antae of the portico: OP, El, Bab from the top (R p. 238) | the same | leaf 572 | plain |
| XPe | Hadish: door frames, window frames, robes (R p. 238) | OP 4 (or 1-2), El, Bab | leaf 573, 574, 577, 578; cm xpe | plain |
| DPh | gold and silver tablets under the Apadana's corners | OP 10, El 7, Bab 8 | cm corner | under the ground, not shown |
| A2/3Pa | southern tomb, over each of the thirty bearers of the throne | 30 short labels in each language | Commons, tomb photographs | plain: a label is read on few of them |
| Column bases, bricks, vessels, weights (XPg, XPi-q, DPi, WD ...) | loose or on tori | short | - | left out |
| Two Middle Persian texts of the 4th century AD | Tachara, southern face of the eastern jamb of the same doorway (R p. 224 n.) | **12 and 11 lines** | leaf 552; squeeze M_133 | today only; to do, all sources at hand since 29 Dec 2026 (see "The later texts of the Tachara") |
| Two of the FOUR Buyid texts, Kufic, AH 344 and AH 392 | the same jamb beside them, and the western jamb (R p. 224 n.) | 8 lines; 7 lines | leaf 553; cm adud | **AH 344 cut (the longer one; today only)**; AH 392 to do |
| Persian and Arabic texts of the 14th to 19th centuries, about a dozen, mostly thuluth | Tachara | 3 to 11 lines | cm ibr, saadi (rubbings); squeezes A_24, A_25 | today only; to do (see "The later texts of the Tachara") |
| Travellers' names | everywhere | - | - | left out on purpose: names of people |

### A3Pa, the western stairs of the Tachara
| | |
|---|---|
| Text | E1 (Q007281), sign for sign; the stone's own 35 lines read off three photographs and the same as in E2. Where E1 writes x-š-**a**-ç-a in the third line after the king's title (it follows another copy), this stone has x-š-ç-a: both photographs are clear there (line 11), so has ours. The signs the carver forgot (three, marked in E1) are missing here too |
| Field | 0.84 x 1.82 m from the relief's scale (1.82 m the height of the two rows of servants beside it); before 23 Dec 2026 it was 1.00 m broad, and the bands of rosettes up both its sides were missing |
| Signs | every sign placed on the photograph laid flat (2 pixels a millimetre) and its wedges fitted to the cuts; heads about 14 mm, lines 50 mm apart, ruled lines between, two upright lines at each side |
| Photographs | cm tab537 (2252 x 3378, the whole panel), opins (3000 x 4000, lines 2-23 in raking light), twr (whole panel, square on) |
| Checked | against E1 by machine: the order of the signs; a reader who was not told the text wrote down all 35 lines from pictures of ours: 577 of 577 signs the same as the edition, none doubtful |
| Today | the crack with its pale mortar, its branches and the flaked places beside it, drawn along the photograph's; four signs that no photograph shows are left out (line 1: v, z; line 3: h; line 4: a) |
| As built | whole; those four signs as E1 reads them |
| Ours | the depth of the cuts (about 3 mm), how the crust sits, whether the signs were once painted (left as bare stone) |

Added on 28 Dec 2026: this copy has 35 lines and measures 182 x 83.5 cm; it writes the sign DH2 where the three other copies have DH1 (Henríquez Alzola 2022). The copy with a guard on its right (Livius photo, Palace of Artaxerxes, our Palace H): two stones one above the other, ruled lines, foot of the lower stone blank. **To cut it: change that one sign and read the line breaks off the photo.**
The other three copies, on Palace H, have 26 lines each; of the fourth (d) only the last eight are left. The sunk written field of this copy is 158.6 x 60.7 cm (same paper). M.

### The other Old Persian texts
All read by the same tool (`cuneiform/tools/README.md`): the signs in the order of E1, the places and wedges from the picture; `check.py` finds all 13 texts (5 999 signs) equal to E1, but for the one sign of A3Pa named above.
"Lost" are signs whose wedges find nothing in the picture; they are not cut today and are cut as built. The threshold is ours, so single signs may stand on the wrong side of it.
What this proves and what not: the order of the signs was taken from E1, so their being equal to it shows only that nothing went wrong on the way. That the stones say the same rests on the outlines laid over the pictures, looked at
line by line by the builder; where a stone is broken or the picture coarse (XPa north-east lines 2, 3, 12; XPa on the engravings' hatched parts; the lowest lines of DPd and XPb east) single signs were not confirmed. Only A3Pa was read back by somebody else.
On the western anta (XPc) many signs stand about one wedge's breadth too far left within their line: the plate is coarse there and the fit caught the neighbouring stroke. To mend with a sharper picture.

Added on 28 Dec 2026: **that sharper picture exists**, paper squeezes photographed under many lights (SOURCES.md, "Paper squeezes"). Seen by us: XPc Babylonian of the western anta whole and sharp (C_110), DPg in strips (C_076 with its left edge), A3Pa of Palace H (C_091, lower half sharp). **So three fields need not stay plain: XPc Babylonian, DPg, and Palace H's A3Pa as far as the sheets go.** Listed by the museum, not looked at by us: the anta's Old Persian and Elamite, XPc on the stairs (C_104, C_105), XPd (C_089), XPb (C_094-100).

| Text | Read on | Lines | Signs, lost today | Size (from the plate's scale) | Ours |
|---|---|---|---|---|---|
| XPa north-west, north-east | leaf 375 | 20, 20 | 604 (38), 604 (43) | field 1.50 m broad: a third of the jamb on plate and engraving (B) | height over the floor (6.95 and 8.05 m to its foot; engraving, +-0.5 m); cracks after the plate |
| XPa south-west, south-east | engravings cm fcsw, fcse, which hatch what was broken in the 1840s | 20, 20 | 604 (60), 604 (71) | the same | what broke since; no photograph was used |
| XPb east | leaf 387 A | 30; three line ends differ from E1's division | 456 (17) | 1.26 x 2.11 m (1:12) | place at the wing's end: between the last delegation and the lion and bull, as high as the three rows; its frame of rosettes is missing |
| XPb north | leaf 437 | 25 of 30 | 381 (11) | 1.28 x 1.82 m (1:12) | the same; the lost first slab is not shown as a gap |
| XPc south stairs | cm ins1, leaf 521 A | 25 (15 in E1) | 442 (20) | 1.08 x 1.67 m (1:16) | flaked places in kind |
| XPc western anta | leaf 522 B | 15 | 442 (2) | 0.92 x 0.56 m (1:10, made 8 % smaller to fit the frame there) | - |
| DPa both jambs | leaf 533, 534 | 6, 6 | 100 (0), 100 (1) | 0.49 x 0.20 m (1:6) | height: 4.0 m over the floor, between relief and lintel |
| DPd, DPe | leaf 368 | 24, 24 | 530 (13), 555 (11) | 1.72 x 1.83 m each; the stone 7.20 x 2.05 m (R) | place along the bastion: 14.7 m from its western corner, off R fig. 24 (+-2 m) |

What the eastern anta still bears, and the Hadish's texts, wait: on the plates the anta stands broken, and the Hadish's middle panel (leaf 558 B) has lost too much for the tool to be sure of its line ends.
The rows of unreadable signs that stood over the gate's colossi until 23 Dec 2026 are gone.

### The Elamite texts
Ten of them, 2 732 signs, read the same way since 24 Dec 2026 with a sign list of our own (`cuneiform/tools/elamite.txt`: 80 signs, noted wedge by wedge from leaves 533, 522, 387, 368 and 375 enlarged; four second forms where a carver
cut a sign otherwise). The edition (E1) names each sign by its code; a word broken over two lines has its end in the edition only as readings, which are looked up. `check.py`: all ten equal to E1, which proves the order, not the stone.
Fit: how well our wedges lie on the cuts of the picture, 1 the same; under about 0.3 nothing was found there.

| Text | Read on | Lines | Signs, lost today | Fit | Size | Ours |
|---|---|---|---|---|---|---|
| DPa east, west | leaf 533, 534 | 6, 6 | 69 (0), 69 (8) | 0.75, 0.36 | 0.41, 0.40 x 0.20 m | the western plate is coarse and its first two lines partly broken: places there set by hand |
| XPc western anta | leaf 522 B | 14 | 312 (3) | 0.60 | 0.90 x 0.54 m | - |
| XPc southern stairs, eastern end | leaf 521 C | 25 | 312 (94) | 0.46 | 0.95 x 1.50 m (1.08 m on the plate, made to fit the frame there) | the lower half is broken out: line ends below line 17 are the tool's guess |
| XPb east, northern wing | leaf 387 B | 18 | 272 (10) | 0.67 | 1.26 x 1.02 m | line 9, cut through by the joint: places by hand |
| DPf | leaf 368 C | 24 | 278 (1) | 0.70 | 1.79 x 1.87 m | in line 22 the edition reads ša-rak; the stone has two signs' worth of wedges for rak: cut as the stone has it |
| XPa north-west, north-east | leaf 375 | 20, 20 | 355 (93), 355 (29) | 0.43, 0.60 | 1.0 x 1.2 m | cracks after the plate |
| XPa south-west, south-east | engravings cm fcsw, fcse | 20, 20 | 355 (27), 355 (25) | 0.71, 0.72 | 1.0 x 1.0 to 1.2 m | the engraver's own slips are not copied: the edition's signs at his places |

**Checked** by somebody else, outlines beside pictures, before the last mending: about 90 % of the readable signs right on DPf and XPa north-east, 87 % on XPb, 75 % on the anta; the verticals nearly all, the faults in the small lying wedges.
Two faulty forms (`ik`, `ru`) are mended since. Not checked by anybody else: DPa, XPc on the stairs, XPa on the other three colossi. Nobody has read the Elamite back without knowing the text.

As built the cuts on the Tachara's dark polished stone are pale and matt (freshly tooled limestone is paler than polished): a likely guess, ours. On pale stone they are dark.

### Two ways of cutting, compared (24 Dec 2026)
The same 577 signs of A3Pa at the same places, stone and light, by our own way (each wedge a groove of flat faces, thin skins for stains and cracks) and by the shared `inscription()` (`src/lib/script/`, look `carved`); two judges
who built neither, seven pairs with the labels shuffled, three photographs beside them (whole, 0-10):

| | 0.5 m, day | 2 m, day | 20 m, day | 0.5 m, night | 2 m, night | as built 0.5 m | as built 2 m |
|---|---|---|---|---|---|---|---|
| our own | 5, 5 | 5.5, 5 | 5, 4 | 4, 5 | 5, 5 | 6, 6 | 6, 6 |
| shared | 4.5, 4 | 5, 4 | 6, 6 | 5, 4 | 5.5, 4 | 5, 5 | 5.5, 5 |

- Data: our list of signs 14.1 KB (6.0 zipped) and one list for both states; packed by the library's coder 46.7 KB (35.4). So the list is what ships, and `cuneiform/pack.js` packs it in the browser (10 to 30 ms, a few at a time; no corner more
  than 0.09 mm off). Frame time in turn in one browser: no difference beyond the noise of a busy machine. Memory: the shared stack of fixed size against 40,000 triangles a panel.
- Near a draw, so the shared one by the rule, for all fourteen texts. What the judges blamed in it was mostly our ground under it, and was mended after the photograph opins: dashed edges (our grain jumped at the letters' edge), signs too faint,
  the dark polish as a smudge instead of blue grey islands with ragged dark rims between the wedges.
- A third judge afterwards, stricter, over the new state alone: 0.5 m 5.5 (signs 6), 2 m 5, 20 m 4.5 (no photograph from there); the Kufic text 3.5 (letters 5). Then the wedges got slimmer heads, longer tails and sunlit faces; not scored since.
  Still blamed: the panel sharper than the wall round it; signs beside the crack wiped off instead of half worn; the Kufic text's even strokes, its block without broken edges, some joins that differ from the plate.
- The writing lies as a skin over the wall (`cuneiform/worn.js`), so the wall's own stone, paint and polish show through; as built only the cuts are drawn.

### The Kufic text of AH 344 (AD 955-956)
| | |
|---|---|
| Place | Tachara, southern face of the southern doorway's eastern jamb, left of the two Middle Persian texts (R p. 224 n.). How high: ours (1.6 to 1.95 m over the floor) |
| Text | بسم الله حضره الامير / الجليل عضد الدولة / فناخسره بن الحسن سنة اربع / واربعين وثلثماية في منصرفه / مظفرا من فتح اصبهان / واسره / ابن ماكان وكسره جيش / خراسان واحضر من قرا ما / في هذه الاثار من الكتا[بة]: read on leaf 553 A; the sense agrees with the published translation, https://squarekufic.com/2015/01/05/remembering-a-battle-adud-al-dawlas-second-inscription-in-persepolis/ . The last two letters have gone with a break and are not cut |
| Letters | no dots on the stone, none here; 267 cuts drawn by hand over the plate, letter by letter (`cuneiform/tools/kufic-344.draw`); 18 x 34 cm (1:3) |
| Checked | a reader who was not told the text read every word (and knew it for this text while reading) |
| Ours | depth, the swelling of the cuts, some small letters simpler than on the stone (the closed heads of m, w, f) |

### The later texts of the Tachara (29 Dec 2026)
Read and seen on 29 Dec 2026, seventh join (rows in SOURCES.md, "From the source hunt"). All T only.
- **Middle Persian, upper text:** TWELVE lines, year 2 of Shapur II, month Spandarmad: Shapur, king of the Sakas, on his way to Sistan, ate here, at "Sadstun" (hundred columns), and blessed the builder. **Lower text:** ELEVEN lines, month Tir of year 48, Hormizd's day: Seleucus and Kavar the judge had the older text read out. Both printed line by line in Pahlavi letters with gaps marked in Herzfeld, *Paikuli* I, 1924, pp. 121 f.; the first also at Sasanika in transliteration. Places of the letters: leaf 552 (1:3) and squeeze M_133. Herzfeld's translation is old and doubtful in parts.
- **Buyid texts, four, not two:** AH 344 longer (8 lines, cut by us; the same eight lines in Herzfeld 1924, p. 125); AH 344 shorter, four lines, stone broken at its left edge: a scribe and a priest read the ruins' writing to the emir; **AH 392, SEVEN lines**, southern face of the western jamb, photograph and full tracing; AH 438 (24 Oct 1046), Abu Kalijar, in an early round hand, no picture found (another page gives its heading as 437 and counts six lines).
- **AH 392, read by the searcher off the tracing and compared by us with it:** بسم الله نزل ملك الملوك شاهانشاه بها الدوله / و ضيا المله و غياث الامه ابو نصر بن عضد / الدوله و تاج المله حرس الله ايامه و [?] سلطانه / وهذا الموضع متصيدا مع عسكر عظيم / ومعه امير الامرا ابو منصور بن بها الدوله و ضيا / المله و غياث الامه اطال الله بقاهما في سنه / اثنين و تسعين و ثلثمايه. Not certain: the word [?] in line 3 and the first word of line 4; draw the tracing's shapes, do not guess. Later names lie across it, larger, paler and coarser.
- **Timurid prince, Shawwal 826 (Sept 1423), thuluth** (paper of 2009 with words and pictures): (1) portico's western side under the cuneiform, SIX lines, 2.7 m over the floor, five couplets of Sa'di and the signature; (2) portico's second window: «الله الباقی» large, signature small below, the ground cut away round the letters so that they stand raised; (3) portico's fourth window: three lines, each in its own frame of about 5 x 20 cm. A memorial of his companion in five lines, same month, in the first niche. The paper has every word.
- **Aq Qoyunlu prince, nine years old, 881:** squeeze A_24 (pillar inside the hall): heading in two rows and ten framed bands of thuluth; it begins «آنکه پاینده و باقی است خدا خواهد بود / صحبت دنیا که تمنا کند». Squeeze A_25 (a window): square heading «الله الباقی» in four fields, eight framed bands. Sizes by the sheets' rule, searcher's: about 21 x 43 and 18 x 46 cm. Both sheets are sharp enough to draw from.
- **How many:** the web page after Sami lists about fifteen, also a Muzaffarid prince's of 773 and Qajar ones up to 1296. It has slips against the stone and numbers windows and niches otherwise than the paper: take words from sheet, tracing or paper, never from that page alone.
- **Others:** a Hebrew text on a jamb (paint study of 2025, already listed); some 222 foreign travellers' names from the 17th century on (encyclopaedia; its own source is closed to us). Names stay out on purpose.
- **Paint in the cut signs, A:** blue at Darius' tomb at Naqsh-e Rustam (seen on its Old Persian and Elamite text; Egyptian blue on the old squeezes) and in Xerxes' text at Ganjnameh (Nagel 2023, held, PDF pp. 150 f.). For the terrace's own texts none is documented: blue here is inferred by comparison.
- **Searched without result (28-29 Dec, by the searcher's list):** sharp free photograph of XPe or DPc; thirty labels in Elamite and Babylonian as pictures; a picture of the text of AH 438.

#### Claims: the inscriptions
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (Persian verses, Darius' four texts, Xerxes' text on the Gate, the thirty labels; the last three against our own table above). "Read" and "seen" mean by the searcher; "by us" is this project. "Our records" are this file.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| Every royal text is cut after the stone's own lines and a sign-by-sign edition; nothing invented | A, T | documented (words), measured by us from photos (places) | ARIo edition, data CC0 (catalogue read); plates of the Report (NOTES) | some signs placed by hand or by the tool's guess (NOTES: XPc stairs below line 17, XPa) | say that single signs may stand wrong; only A3Pa was read back by somebody else |
| Four texts of Darius on one stone of 7.20 x 2.05 m in the southern terrace wall | A, T | documented | Report pp. 62 f., pl. 7 (NOTES) | - | Babylonian DPg ruled only; place along the wall +-2 m |
| Xerxes' text four times on the Gate, over the colossi, in three languages | A, T | documented | Report p. 65 (NOTES) | - | Babylonian ruled only; two of the four after engravings of the 1840s, not photographs |
| XPb on the Apadana's stairs; the middle panels were left blank in antiquity | A, T | documented | Report p. 82 (NOTES) | - | Babylonian ruled only |
| DPa over the king on both jambs of the Tachara's main doorway | A, T | documented | Report p. 223 (read in part) | - | Babylonian plain |
| DPb and a text of Xerxes on the king's robe, now cut away | A, T | documented | Report pp. 223 f. (read): the stone was hurt mainly by a traveller's taking the text away | - | left out in both states; as built they should be there |
| DPc round all eighteen windows and niches of the Tachara | A, T | documented | Report p. 223 (NOTES); ARIo Q007159 in three languages (catalogue read) | - | plain in ours |
| XPc on antae and southern stairs of the Tachara | A, T | documented | Report p. 223 (NOTES); squeezes (SOURCES.md) | - | Babylonian and the eastern anta plain |
| A3Pa on the Tachara's western stairs, 35 lines | A, T | documented | Report (NOTES); study of 2022 (SOURCES.md) | - | - |
| A3Pa three times on Palace H, 26 lines | T | documented | Report p. 279 (NOTES) | - | plain in ours |
| XPd and XPe on the Hadish | A, T | documented | Report pp. 238 f. (NOTES, "Claims: the Hadish"); ARIo Q007213 | - | plain in ours |
| Thirty labels over the throne-bearers of the southern tomb | A, T | documented | ARIo Q007280, three languages (catalogue read); Livius A2Pa (NOTES.md, "Claims: southern tomb") | which king's tomb it is, is open | plain in ours |
| "I built this tachara" on Xerxes' column rings | A | documented | Report p. 239 (NOTES.md, "The Hadish"); ARIo Q007218, Q007221 | which columns: open | left out |
| The cut signs were painted blue | A | inferred by comparison: Darius' tomb at Naqsh-e Rustam (Egyptian blue, laboratory) and Ganjnameh | Nagel 2023, PDF pp. 150-153, 172 f. (read) | no trace documented in the terrace's own texts; "red (?)" told of the southern tomb, not verified | our records name no colour: to decide, and to be called inferred |
| Two Middle Persian texts of Shapur II's time (years 2 and 48) on the Tachara's eastern jamb | T | documented | Herzfeld 1924, pp. 121 f. (seen, read); Sasanika (read); Report p. 224 n., pl. 157 (read, seen) | parts of the second are still read in different ways | MISSING in ours; all sources for them now at hand |
| "In 311 a king of the Sakas ate here and called the place Hundred Columns" | T | documented; the year reckoned from "year 2" | the same | - | for the About page and the map's text |
| Kufic text of AH 344 (955), eight lines | T | documented | Report pl. 158 A (NOTES); Herzfeld 1924, PDF p. 146 (read): the same eight lines | - | its height on the jamb is our guess |
| A second text of AH 344, one of AH 392, one of AH 438 | T | documented | squarekufic.com after Blair 1992 (read; two photographs, two tracings seen); Report p. 224 n. for 392 (read) | - | MISSING; NOTES.md speaks of two Kufic texts, there are three, and a fourth Buyid text in round hand |
| Persian verses and names of princes, 14th and 15th centuries, raised letters in framed, hollowed bands | T | documented | Soffeh 19/2, 1388 (read, seen); squeezes A_24, A_25 (seen, read); wording after Sami on a web page (read) | windows and niches are numbered in different ways by the two | MISSING; first six-line text stands 2.7 m over the floor under XPc |
| Hebrew, Armenian and scratched texts and pictures | T | documented that they exist | paint study of 2025 (read in part); encyclopaedia page (read) | - | MISSING; place and look not known to us |
| Some 222 foreign travellers' names, from the 17th century on | T | documented (number after an encyclopaedia, its source not opened by us) | en.wikipedia.org, page on the visitors' graffiti (read) | - | left out on purpose: names of people. Say so on the About page |

## Site map

`src/scenes/persepolis-site/sitemap.js` (format: `src/lib/sitemap/README.md`). One map for both
states; since 23 Dec 2026 an area marked `era: 'today'` or `era: 'complete'` shows in that state only (modern things, what is later than the
fire, what is gone), and ground nobody has dug says so in its name ("The complete state, dated").

**The fit to the earth.** The scene's frame against OpenStreetMap: a least-squares turn and shift (no scaling) over
11 corners. Result: scene (0, 0, 0), the Great Stairway's top landing, is at **29.936032 N, 52.888705 E**, and the
scene's -z axis points **1.13° east of north**. The scene turns the terrace 21° west of its -z axis; the real walls,
on OpenStreetMap and on the satellite, lean 19-20° west of north (fit: 19.87°), so -z has to point east of north by the
difference. Height: the plain is 1622 m above sea level in the elevation data and lies 11.8 m below the origin, so the
origin is at 1634 m (B).

| Corner | Terrace frame (tx, tz) | Scene minus OpenStreetMap: east, north (m) | Distance (m) |
|---|---|---|---|
| Gate, NW / SW / SE / NE | (21.6, ∓17.3) … (56.2, ±17.3) | −0.6, −3.4 / −0.7, −3.7 / 1.6, −3.2 / 1.8, −2.9 | 3.5 / 3.8 / 3.5 / 3.4 |
| Stair niche, back wall S / N | (7.6, ±36.75) | 2.0, −2.7 / 0.2, −0.3 | 3.4 / 0.4 |
| West bastion, NW / its step / SW | (−23.6, 56.5) / (−10.6, 56.5) / (−23.6, 187.5) | −2.0, 4.0 / −3.3, 3.8 / 0.1, 4.7 | 4.5 / 5.0 / 4.7 |
| Apadana platform, NE / SE | (102.9, 67.5) / (102.9, 178.5) | −0.4, 3.0 / 1.1, 0.6 | 3.0 / 1.3 |
| *not in the fit:* wall return north of the stair | (−7.6, −66.5) | 0.2, −1.4 | 1.4 |
| *not in the fit:* west front's step in the south | (−19.6, 274.5) | −3.4, 4.6 | 5.7 |
| *not in the fit:* NW tip | (9.4, −106.5) | 8.8, 22.1 | 23.8 |
| *not in the fit:* SW corner as it was before the southern edge was redrawn (24 Dec 2026); not compared again since | (−10, 345) | 2.2, −34.4 | 34.4 |

Signs checked: on the map the Great Stairway is in the north-west of the terrace, the mountain in the east. The last two
rows compare different things as much as they measure an error: the scene's outline is massing at the NW tip and
runs further south at the SW corner than OpenStreetMap's stepped corner. The map draws the real outline; the scene's
wants correcting when those edges are built.

**What is drawn from what.** Built parts: the scene's own plan (`frame.js`, `gate.js`, `apadana-plan.js`), in scene
metres. Everything else: OpenStreetMap's outlines, or traced from the satellite (±2 m) where it has none (SOURCES.md, "Site
map"). Good agreement: the hall's walls, the gate and the stair lie on the satellite's within the residuals above.

**Floors.** Plain −11.8, terrace 0, palace platforms 3.3 (they are 2.6-3.3; the top of the range, so that the rough
north-west ground, up to 2.2, still counts as the terrace), mountain tombs 47 (the south tomb's place in the elevation
data, 59 m above the plain, ±15 m; the north tomb's is ~25 m above it and the unfinished tomb's about at the plain).
The main buildings are listed on every floor so each floor shows the whole place; rooms only on their own.

**Sure and less sure.** Built true: the west front, stair, gate, the first 62 m of Army Road, the courts, the Apadana,
and, as ground only, the whole terrace and the mountain slope (north, east and south walls of the terrace are massing).
Low confidence: which room of the garrison quarters is the Hall of Thirty-two Columns; the extent of Palace D and of the
eastern fortifications; the names and edges of the ruins on the southern plain (only the outlines are certain); the
mountain's edge on the map is a frame, not a boundary.

## The ground's colours

Medians of patches, sRGB as they stand in the pictures (measured 23 December 2026; light and white balance differ from picture to picture, so only what several agree on is used). Scene colours, linear: `ground-grain.js`, GROUND.

| What | Measured | Source |
|---|---|---|
| Gravel of the courts, in sun | 188 183 175 and 188 187 192; darkest tenth 120-129, lightest 234: a neutral grey of strong grain | hundred/cm/60, hundred/cm/14 |
| the same in haze | 115 112 105 (45 to 194) | hundred/cm/39 |
| Red-brown earth, from above | 160 135 126 (north-western quarter), 186 162 147 (behind the garrison); the hall's gravelled floor beside it 174 165 164 | satellite, missing/sat-n.png, sat-g.png |
| Trodden pale earth | 213 200 181 (Treasury), 162 147 121 with dry grass (slope) | treasury/cm/07, hundred/cm/46 |
| Terrace wall, west | 129 110 90 (112 to 143) under a sky of 179 200 216 | lv-persepolis-terrace-western-wall |
| Terrace wall at the north-western corner | 154 144 139 | lv-persepolis-terrace-northwestern-corner |
| Tomb platform | 161 145 121 in sun, 127 113 94 under cloud | treasury/cm/07, hundred/cm/46 |
| Rock beside it | 120 111 95 | hundred/cm/46 |
| Stones of the gravel | about 1 to 4 cm (C, by eye beside the rope posts) | hundred/cm/14, 60 |
| Wall caps | three kinds side by side: round loaves, flat tops with a rounded lip, rain-worn crusts | treasury/cm/25, hundred/cm/24 |

## Tombs: colours of the rock
Median sRGB of a patch in each photograph (refs/tombs/cm/), and the same patch of the rendered front (view Nfront, day, after tone mapping). r/g and b/g are ratios of the linear values.

what | photograph, light | sRGB | r/g | b/g
---|---|---|---|---
front's back wall | 21, sun | 193 164 135 | 1.42 | 0.65
 | 02, sun, over-exposed | 227 202 177 | 1.29 | 0.75
 | 24, shade | 157 137 113 | 1.35 | 0.65
 | 03, cloud | 170 140 115 | 1.53 | 0.65
 | 05, cloud | 145 125 110 | 1.39 | 0.75
grey-blue band at the foot | 21, sun behind glass | 153 148 138 | 1.08 | 0.86
 | 05, cloud | 103 106 106 | 0.94 | 1.00
the masses over the front | 21, sun | 163 135 114 (left), 156 129 110 (right) | 1.51 | 0.69
 | 24, shade | 147 127 103 | 1.38 | 0.63
 | 02, sun | 175 156 137 | 1.29 | 0.75
walls of the cut | 33, sun | 181 154 126 | 1.43 | 0.64
 | 21, shade | 81 65 54 (right), 91 76 63 (left) | 1.55 | 0.67
 | 05, cloud, wet black | 54 46 37 | 1.42 | 0.62
orange run | 33, sun | 178 139 101 | 1.72 | 0.50
raw rock under the ledge | 49 | 161 129 85 | 1.63 | 0.40
rust, southern tomb | 14 | 93 72 48 | 1.76 | 0.41
fresh break | 49 | 181 159 128 | 1.33 | 0.62
carved panel | 21, sun | 183 161 143 | 1.33 | 0.77
 | 25, sun, bright | 196 183 170 | 1.16 | 0.85
court floor | 21, sun | 173 165 161 | 1.11 | 0.95

Rendered now: back wall 191 157 128 (1.54, 0.64); foot 163 158 149 (1.07, 0.88); masses 165 139 112 and 167 142 117 (1.45, 0.64); right wall 89 75 61 and left 77 64 51 (1.48, 0.62); panel 198 166 139 (1.47, 0.68); floor 164 147 130.
Before this pass: back wall 185 168 143 (1.24, 0.70); masses 158 141 120 (1.28, 0.70); right wall 99 87 71 (1.33, 0.64).

## Paint, furniture and people
How the complete state is coloured, furnished and peopled, claim by claim (23 Dec 2026). **T**: attested at Persepolis. **P**: a period parallel from elsewhere. **A**: our judgement. "Report": the 1953 excavation report (SOURCES.md, oip68), read page by page in its text;
"Harvard": the 2024 study of the winged figure from the Hall of a Hundred Columns ([Heritage 7/1](https://www.mdpi.com/2571-9408/7/1/1)); "Athenaeus": the Greek compiler's book 12 in an 1854 translation ([Gutenberg 66508](https://www.gutenberg.org/ebooks/66508)), citing a fourth-century writer on Persia, a hostile and gossiping witness.

### Paint
| Claim | Grade | Source | Here |
|---|---|---|---|
| Traces of pigment "everywhere at the sculptures" of the Apadana's stairs | T | report p. 82 n. 90 | every carved figure painted |
| The ground behind the figures of the Apadana's and the Tachara's stair fronts Egyptian blue, no stone to be seen | **P** (T until 24 Dec 2026) | Harvard, citing the monograph on the site's colour (pp. 109, 206), not read by us (docs/CLOSED-SOURCES.md); the thesis of 2010 (pp. 72 f., 109-115) knows only two weak traces for the Apadana and none for the Tachara | blue grounds there; the Hadish's and Tripylon's stairs alike by analogy (A) |
| The report's authors did not know whether the ground was painted; an earlier excavator held the polished dark stone was meant to show | disagreement | report p. 82; Harvard | we follow the later laboratory study |
| Ground of a doorway relief of the Hundred Columns: a blue powder, Egyptian blue by analysis | T | Blundell 1892, pp. 556 f. | all eight doorways of that hall blue (the other seven P): **contradicted, to change** (29 Dec 2026: no paint on the ground by the study of 2024, see "The Hall of a Hundred Columns, read again"); the Hadish's and the others' doorways stay bare |
| Throne legs: the fringe's rings blue and red, the newel blue, the ridges of the bell-shaped members red and blue by turns; niches of the southern wall red (hematite, one sample with cinnabar) | T | samples of 1975, thesis of 2010, pp. 119-124, 252-255 | so; how deep into the niche the red went, the yellow of foot and collar: A |
| Wing feathers in rows blue, red, green from the top (one wing; the other blue, blue, green), the tips with a circle in another colour | T | the same | as they were already |
| Cornice over the southern tomb's doorway: leaves green and blue by turns | T | thesis pp. 151-154 (seen 2008) | `tomb-door.js`; the northern tomb's stays bare |
| A thin whitish layer (bone white, probably with lime) brushed on the dark stone: capital of the Unfinished Gate, a jamb of the harem's main wing | T, two samples; why: open | Report 2017, pp. 110-117 | shown on that one wing's stone frames only (`treasury-frames.js`), for the owner to judge; its density A |
| The king's robe in the Tripylon's north doorway red, blue along the lower edge; his shoes blue, the attendants' red; holes for gold on tiara, necklace, bracelets | T | report p. 116 | so |
| The throne's legs bright blue and red ochre in a doorway of the Hundred Columns; feathers green, blue, red; robe cinnabar and iron red; triangles and starbursts in borders; hair and beard blue | T | Harvard | the king and winged figures so |
| Royal beards inlaid with blue; gold leaf on the edge of the king's cloak | T | Harvard; report (beard-shaped inlays) | blue beards for kings |
| Guards' robes yellow, brown, white with rosettes and triangles | P | the glazed-brick archers of Susa (Harvard) | the guards' robes, in turn |
| Pigments found: Egyptian blue, azurite, malachite, green earth, cinnabar, red and yellow ochre, realgar | T | Harvard | the palette (`relief-paint.js`), toned down: matt, thin, the stone's grain through it |
| Skin, crown and ring colours | A | none known | brown, ochre-gold |
| The guardian bull of the Hundred Columns' northern portico keeps wide blue paint | T | Harvard | the bulls blue |
| Red on the tongue and nostrils of a capital's beast (Apadana, eastern portico) | T | report p. 80 | too small to show; noted |
| Leaves, scrolls and rings of the capitals; the Tachara's wooden shafts | A | no trace published | thin blue, green, red, ochre |
| The Treasury's court reliefs: no colour found | T (negative) | report pp. 163-166 | left bare stone |
| The Treasury's columns: plaster shells with lozenges and paired scrolls in blue, white, red; hall 41: unit 8.8-9.4 cm, twenty round; hall 38: a third of that, greenish-grey for white; room 33: brown and dark blue triangles, circles, spirals, pattern lost | T | report pp. 160 f., 174 | `treasury-shell.js`; room 33's order of motifs A |
| Rosette frames in blue, white, red round Treasury doorways | T | report p. 159 | the bands round the walls of all halls repeat it: **A** elsewhere |
| Red floors in the Tachara and the Treasury ONLY; the Apadana mud with greenish-grey; the Hundred Columns not red; the Tripylon's unknown; none reported for the Hadish | T | report pp. 32, 72 f., 111, 132, 159 | **corrected**: the Hadish's and Tripylon's floors were red before, now greenish grey (A) |
| Glazed brick friezes on the Apadana, found along its eastern front and at both eastern towers: white-petalled rosettes with a yellow heart, rings of yellow, green and turquoise, rows of small triangles, yellow and green bands, plants with palmettes; writing on the south-eastern tower | T for the motifs; their order not proved (the excavators' panel was laid together at will) | report pp. 77-79; newsletter 7, pp. 22 f.; ISAC P 58470; thesis pp. 125-127 | redrawn after them on 24 Dec 2026 (before: after Susa); the plants and the writing left out. Two real panels hang on the museum's outer wall today (`museum-panels.js`; place and size ours) |
| Treasury: outer walls greyish-green too, niches stepped four times, slots, about 11 m high; the open floor of court 17 coarse white, its porticoes red | T (height O) | 1939 report, pp. 17-20 | was so already (niches three-stepped) |

Added on 28 Dec 2026:
- **Glazed bricks measured** (Samanian 2021, p. 146, table 5): light green 10GY 4/10, dark green 10GY 1/2, "henna yellow" printed as 5Y 8/14 while swatch and piece are orange: take the orange. Two greens, not one turquoise. M.
- **Tripylon:** when dug its reliefs were "purple red and turquoise blue, with application of metal, possibly gold"; **a doorway of the Hundred Columns**, painted by him in 1923 before it was destroyed: turquoise, light scarlet, yellow with orange or gold, "on a deep black background" (Herzfeld 1941, p. 255). T, eye witness. **It speaks against a blue ground in that hall's doors.**
- **Glazed bricks with zigzags, rosettes and squares** lay all over the ground behind the Tripylon too (Herzfeld 1929, p. 26), not only by the Apadana. M for the finds, their wall unknown.
- **Paper squeezes** (Shekofteh 2025): hematite and cinnabar on a stone axe; lazurite and magnetite from a jamb of the Tachara. T; how much of a jamb was painted is not told.

### Doors, cloth, furniture, vessels
| Claim | Grade | Source | Here |
|---|---|---|---|
| Bronze sheets with twelve-petalled rosettes, bronze bands, gold-headed nails, gold tacks near doorways | T | report pp. 72, 74-76, 130 f. | `hall-doors.js`: plank leaves, bronze bands, rosettes, gold nail heads; their pattern A |
| Fabrics fed the Apadana's fire | T | report p. 79 | hangings and carpets; none survives, every place and pattern A |
| Bronze tubes with flanges, "curtain rings" | T | report p. 159 | cloths on rods |
| Bronze ornaments worked in relief: a pair of galloping horses, a crested bird's head with its wing, wings, scales, a winged piece; a band of twelve-petalled rosettes under a row of nails; a sheet with a star pattern. Drawn at half size | T for the finds; "tempting and plausible" for doors is the author's word | OIP 69 pls 39, 42 (seen), p. 74 | our leaves carry rosettes and nails only: a frieze of winged beasts may be added, grade A |
| Nails and tacks of 1935-39: about 150 plain bronze, 64 gold-capped, 6 silver-capped, 27 gold tacks, 3 iron with large heads | T | OIP 69 p. 75, table (read) | mostly plain bronze heads, fewer gilt than ours |
| The Treasury's door leaves had a middle panel standing out a few centimetres, by the notched edges of the stone sills | T for the sills, inferred for the leaf | Report pp. 159 f., fig. 70 (text read) | our leaves are flat: to change |
| Two charred cloths of the Treasury were very fine wool, "probably goat": one with wefts twisted round free warps (court 29), one in plain weave (hall 41) | T | OIP 69 p. 137 (read) | weave and stuff of hangings; no colour is told |
| Cedar: charcoal gathered in 1958 is of the genus Cedrus, no building named; "much of the palace was built of cedar" (a Roman writer); an Assyrian "who handles cedar(?)" at Persepolis, in the king's 24th year | T, second hand / P / T with the translator's question mark | Idaho leaflet p. 1; Curtius 5.7.5; tablet PF 1799 (all read) | roof timbers in cedar's red-brown |
| A bronze lion's leg of a throne, 36.3 cm high, 10 cm wide, said to be from Samaria | P | Israel Museum's record (read, picture not enlarged) | size and metal for the throne's lower legs |
| Hangings on silver rings and marble pillars, couches of gold and silver | P | Esther 1:6 ([Bible Hub](https://biblehub.com/esther/1-6.htm)), a story set at Susa; versions differ on the colours | cloths between portico columns |
| The knotted carpet from Pazyryk, 183 x 200 cm, deep red field, borders; dated 5th to 3rd century BC, Persian origin argued | P | [Citizendium](https://citizendium.org/wiki/Pazyryk_Carpet), [Wikipedia](https://en.wikipedia.org/wiki/Persian_carpet) | field of squares in borders, our own drawing |
| Carpets of Sardis spread for the king's walk through the guards' hall | P | Athenaeus 12 (514) | runners down the middle aisles |
| Throne with turned legs, lion's paws and half rosettes, footstool on bull's feet, probably sheeted with gold | T (carved) | report pp. 133, 164, 166 | `hall-throne.js`, seen empty |
| Canopy on round poles, rosette borders, network and tassels at its edge; lions and bulls on it | T (carved) | report pp. 116 f., 133 | so, without the animals |
| Throne between four gold pillars under embroidered purple | P | Athenaeus 12 (514) | the canopy's four poles |
| Where a throne stood | unknown | - | toward the wall across from the main doors (A) |
| Two censers before the king, towel, flask, pail in servants' hands | T (carved) | report pp. 133, 226 | censers, stands, jars |
| Stone vessels chiefly in halls 38 and 41, green stone mortars, plates and pestles, 656 clay tablets massed in the middle of room 33, weights, stored furniture | T | report pp. 174, 182 and the finds' pages | `treasury-stores.js`; shelves and chests A; the tablets carry no signs |

Added on 28 Dec 2026:
- **Iron:** Treasury tablets of Xerxes' time pay "makers of iron doors" at Parsa, 239 of them on the columned hall, once 501 woodworkers (Cameron 1948, table pp. 14 f., nos. 18, 23, 74); others are "woodworkers, making reliefs". M for the words. **Our leaves with bronze alone are not enough: add iron parts**; which parts, no source says. Carved wood in the palaces is attested, its place not.
- **The Gate's leaves** were wood "about thirty feet high and once covered with bronze", with a small fire-altar at the room's north side between black benches (Herzfeld 1941, p. 225). T.
- **Throne of the Hundred Columns:** "actually stood between those doors" of the back wall (Herzfeld 1941, p. 262): his reasoning from the door reliefs, no trace on the floor. He holds the hall "completely dark" and skylights improbable, and its roof earth 3 to 6 feet thick (ours follows 0.6-0.7 m). O, both stay choices.
- **Metal railing:** he saw "traces d'une balustrade en métal" closing the top landing of the Great Stairway, and names a metal parapet of the Hadish's southern balcony (Herzfeld 1929, pp. 21, 27). T. **Check what ours has at both places.**

### People
| Claim | Grade | Source | Here |
|---|---|---|---|
| Persians in robe and fluted hat, Medes in tunic, trousers and domed hat, alternating, all with lances | T (carved) | report p. 132 f. | guards by turns at doorways |
| Guardrooms beside the Hundred Columns' portico; pots found there | T | report pp. 131 f. | arms and pots inside, a guard at each door |
| Ushers with staffs lead the first man of each delegation by the hand | T (carved) | the Apadana's stairs | one delegation in the eastern court, by day |
| The king's spearmen with golden apples on their lances' butts | P | Athenaeus 12 (514), who has them at the points | a gilt ball at the foot of each lance |
| How many, and where in a hall | unknown | - | few, at doors and in twos and threes; the throne empty (A) |

## The stone block by block
**Two tones (24 Dec 2026):** a block that stood free since antiquity has a pale yellow-pink skin of dust, one that lay in the debris until 1930 is pale grey, with a sharp line between, best seen in the south-western doorway of the Hundred Columns (Report 2017, pp. 108-112: M). Built there (`tachara-stone.js`, uSoil); the line's height, 2.6 m over the floor, is ours. Not yet on the other palaces.
Read by eye off photographs (SOURCES.md; no colour or outline copied into the scene), 23 Dec 2026; the amounts in `TONE` (`tachara-stone.js`) are ours (A).
- **Tachara** (tachara/cm/16): faces mostly washed warm, honey to orange-brown, in tongues down from the top edges; dark grey where the polish lasts; blocks differ, the wash does not run on over a joint.
- **Hall of a Hundred Columns** (hundred/cm/17): pale buff and orange lintels beside grey-white and blue-grey jamb blocks, course by course; pale breaks at the edges.
- **Hadish** (hadish/cm/18): dark blue-grey to greenish grey, narrow orange streaks, dark run-off; the wash strongest at edges and in cracks.

## The courts, Army Road and the Unfinished Gate (29 Dec 2026)
Read and seen on 29 Dec 2026, eighth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt").
- **Court of the Hundred Columns** (Report p. 130): only its walls were traced, its earth never cleared by that expedition. In the middle of the eastern side an open porch of 34.30 x 9.00 m, two rows of eight columns, floor of mud plaster, plain back wall with two stone sills of 1.70 m; north and south of it the wall is NICHED; south of the porch two rooms (2a, 2b) with unusually wide openings to the court, 3.05 m. In `hundred-plan.js` we found the two doors of 1.70 m but not the two of 3.05 m. Western wall straight, niched; the outer wall behind its narrow rooms stands back about 25 cm from the hall's western face. The open court's own surface is not described.
- **No step** between the hall's portico and the court (p. 131).
- **Unfinished Gate** (p. 130): known from stones on the surface and small tests. Two beasts at the SOUTHERN doorway, bulls or man-bulls; a northern doorway is assumed only. A plain piece of shaft on a partly finished base of torus and two steps; columns meant about as tall as the Apadana's; a leaf capital, a double bull. Open passages on BOTH sides of the gate: people went round it. No king is named; "Artaxerxes III, probably" is an encyclopaedia's view.
- **The gate in 1840-41** (Coste, pl. 161, figures read off the plate): passage 4.70 m (ours 5.0); the eastern beast standing, blocks 1.20, 1.46, 1.05 and 1.55 m high over the earth; of the western one only two blocks in a row, 1.50 and 2.50 m; shaft 1.68 m thick; capital 2.68 m long and 40 cm more for the forelegs; drums lying in a row on both sides of the standing one. **In the 1930s the same** (Report pl. 90): so the western beast that stands to its head today was set up again after 1939; who and when: not found. That a longer shaft once stood and fell is our reading of the row of drums.
- **The capital was carved ready** before it was lifted, collar, curls and eye finished, while beasts and shaft were still rough (photograph of 1933; Coste). As built it lies finished beside the gate.
- **Order of work,** second hand (a travel page telling a paper of 2012 that we have not read): blocks set after a first dressing and finished in place, from the top down; marks on some column pieces.
- **The gate today:** five courses; the western head one smooth-necked block leaning out; paler smooth mends as a band over and under its breast block and an L-shaped patch in the eastern jamb; in April 2019 green grass round the feet, gravel only on the way, a thin rope on posts; in October 2016 dry gravel all round. Two bases with torus and square steps north of it; the double bull stood free in March 2009, behind glass in October 2016.
- **Army Road:** between niched walls, dug after 1939 (Report p. 130). 92 m long and 9.70 m wide by a thesis on the Italian restorers, "nearly 10 m" by the travel page; 9.4 m in PLAN.md: 9.4 to 9.7 is right, the satellite's 8.2 m too small.
- **Water:** the Antiquity Service's plan shows an "apparently open" channel from north-north-west to south-south-east below the Gate's tank, joined by a branch across part of the court between Gate and Apadana (Report, on the tank). In the court SOUTH of the Apadana the runnels are cut in the living rock, 10-35 cm wide, up to 18 cm deep, rough: already in "The drains".
- **Before the digging** (pl. 90 A, C): gently rolling earth with short dry grass, two or three pale footpaths, no gravel, no road walls.
- **Gravel** was spread by the site's keepers against mud and for the visitors in winter; rain stands "in the courts, inside the palaces and in the streets" for want of slope (news of 2011). When it was laid: not told; none in the 1930s.
- **Griffin capitals:** two, dug in 1952-55 in two parts of the building north of the road (news page; agrees with the digger). The one by the road is honey-coloured and smooth, one beak open with the tongue, upright ears, short toothed mane, one foot broken, a flaked patch on the flank (22 April 2019): not black.
- **Searched without result, 29 Dec 2026** (by the searcher, Persian and English): floor of the northern and eastern courts and of the road; who raised the western beast; heights of the walls; trees, altars or stands; any dig or survey of the north-western quarter newer than the 1950s; ground pictures later than April 2019.

#### Claims: courts, Army Road, Unfinished Gate, north-western quarter
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (channel, postern, capital beside the gate, niched walls). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| The gate before the Hundred Columns' court was never finished | A, T | documented | Report pp. 43, 130 (read) | - | - |
| It was begun under Artaxerxes III | A | an opinion | livius.org, page on the gate (read): "probably" | Report names no king; a Commons title says Artaxerxes I | say "probably" |
| Two rough guardian beasts face south over the court | A, T | documented | Report p. 130, pl. 90 B (read, seen); pictures 2006-2019 (seen) | bulls or man-bulls: Report leaves it open | - |
| Both beasts stand to their heads today | T | documented by picture | pictures of 2019 (seen) | western one lay in pieces in 1841 and the 1930s (Coste; pl. 90, seen) | say it was set up again after 1939 |
| Passage 5.0 m, jambs 6.7 m long | A, T | measured by us from plan | PLAN.md part 5 | Coste 1841: 4.70 m (seen) | check passage |
| Four bases; one shaft begun, unfluted | A, T | documented for the one base and shaft | Report p. 130, fig. 61 B (read, seen) | row of fallen drums on Coste's plate: perhaps more had been put up | - |
| Columns meant to be about as tall as the Apadana's | A | inferred by the excavator | Report p. 130 (read) | - | - |
| Double-bull capital lies beside the gate | A | documented for the place, inferred for 330 BC | photograph of 1933 (seen) | - | carved ready, not rough |
| Capital stands behind glass | T | documented | picture of 27 Oct 2016 (seen); free in March 2009 (seen) | - | - |
| Brick walls 1 to 2.7 m high, scaffold, sledges | A | guess | - ; rope traces on drums, second hand (travel page, read) | - | say "guess" |
| The gate's western half | A | guess, planned only | PLAN.md part 5 | open passages on both sides of the gate, Report p. 130 (read) | check that both passages are open |
| Army Road between niched walls | A | documented | Report p. 130 and p. 5 n. 27 (read) | - | - |
| Its width 9.4 m | A, T | measured by us from satellite and the Gate's part | PLAN.md part 5 | thesis, Bologna: 9.70 m, 92 m long (read); satellite 8.2 m | 9.4 to 9.7 |
| Its walls 6.2 m high, with merlons | A | guess | - | - | say "guess" |
| Rooms north of it: lodgings, stone-cutters' yard behind | A | rooms documented, use the digger's opinion | Sami 4 pp. 214-216, 230-248 (NOTES) | - | - |
| Two griffin capitals lay there unused | A | documented | Sami 4 (NOTES); news page (read) | some say they were for the gate (Commons title) | - |
| One griffin capital stands by the road | T | documented by picture; modern place | picture of 22 Apr 2019 (seen) | - | colour honey, not black |
| Court of the Hundred Columns: niched walls, eastern porch of 2 x 8 wooden columns, 34.30 x 9.00 m | A | documented | Report p. 130 (read) | - | wall behind the porch is plain; two openings of 3.05 m south of it: check |
| Its floor is trodden mud plaster | A | documented for the porch, inferred for the court | Report p. 130 (read) | - | say so |
| Its walls 5.4 m high | A | guess | - | - | say "guess" |
| A broad walk of slabs from the Gate to the Apadana's northern stair | A | guess | `court-things.js`; no source found | southern court's floor was dressed rock with cut runnels, Report fig. 32 (read) | say "guess" |
| A stone-lined channel crosses the courts | A | documented that there was one | Report, on the Antiquity Service's plan (read): between Gate and Apadana | "apparently open" | ours runs along the eastern court: compare |
| Courtiers, guards, delegations in the courts | A | guess | figures after the reliefs (README.md) | Report p. 130 takes the forecourt for crowds (read) | - |
| Gravel on all courts | T | documented, modern | Mehr by way of Tabnak, 30 Apr 2011 (read); pictures (seen) | grass, not gravel, round the bulls in April 2019 | grass by season |
| North-western quarter never fully levelled, rock standing out | A, T | documented | Report p. 61 (read) | - | heights are ours |
| Postern or gate with a road at the northern edge | A | inferred by two excavators | Report p. 63 n. 4 (read); Tajvidi pp. 31 f. (NOTES) | - | - |

## The Hall of a Hundred Columns, read again (29 Dec 2026)
Read and seen on 29 Dec 2026, eighth join (Report = Schmidt, OIP 68, 1953, pp. 129-137; "Harvard" = Heritage 7/1, 2024; rows in SOURCES.md, "From the source hunt").

**The twenty-eight throne-bearers** (Report pp. 134-136). The two southern doorways are alike; the two jambs of each carry DIFFERENT peoples. Ours repeats one set of fourteen types (`NATIONS`, `hundred-atlas.js`) on every jamb: **wrong, two sets are needed.** Rows from the top 4, 5, 5; in the Report's table the western jamb reads W4 to W1 from left to right, the eastern E1 to E4. "?" is the Report's.

| Row | Western jamb, W1 to W14 | Eastern jamb, E1 to E14 |
|---|---|---|
| top | Mede (domed hat, belted coat); Arian? (hood over the chin, long cape on the back, boots); Babylonian (cone hat with a long tip, robe, scarf); Arachosian? (square-topped hood, scarf, boots) | Susian (Persian robe, dagger in front, boots); Armenian? (hat with knobs, belted coat); Syrian (cone hat, gown to the calves, tasselled scarf); Cilician? (scalloped headdress, gown to the calves, sash) |
| middle | Cappadocian? (round hat, short cape with a brooch); pointed-cap Saka (unarmed); Parthian? (fillet, coat, boots); Bactrian? (fillet, coat, long trousers); Scythian (round cap with cheek flaps, cutaway coat) | Egyptian (bare head, beltless gown to the ankles); Ionian? (gown to the calves, scarf); Gandarian? (fillet, short skirt, cape, BARE legs); Sagartian? (domed hat, coat); Scythian (cutaway coat) |
| bottom | Indian (upper body, legs and feet bare, short skirt); Sattagydian? (scarf over the left shoulder, skirt, sandals, bare legs); Scythian (cap, short-sleeved coat, cape, legs bare from knee to calf); "group III" (fillet, coat, short scarf); Ethiopian (short curls, skirt to the ankles, bare body with a sash, bare feet) | Scythian (cap with raised tip, coat over coat); Sogdian? (cap, tip bent forward, cutaway coat); "group VII", Arabian? (bare head, row of curls, gown to the ankles); Libyan (gown to the ankles, long cape with toothed edges); Scythian (cap pointed in front, cutaway coat) |

- **Northern doorways** (pp. 132-134): cuts beside the king's tiara and holes at neck and wrists: metal cover, necklace, bracelets; in one case an ear ornament. Whisk-bearer beardless; the pail-bearer wears a hood. Five rows of ten guards: the top row Persians only, in each file of five the first two with a lance alone, the other three with lance and shield; the four lower rows Persians and Medes in turn.
- **Southern doorways** (p. 134): no holes or cuts, the king without metal; one attendant only, his face destroyed in all four reliefs; the winged figure holds a **lotus** with two buds, not a ring.
- **The ground behind the reliefs:** no paint found on it, neither on the Harvard piece nor at the site; rough from the claw chisel and greyish against the "deeply saturated taupe" of the polished stone; "some confidence" that the absence means there was none (Harvard). With "a deep black background" (first excavator, 1923) this speaks AGAINST our blue in all eight doorways, which rests on one powder of 1892. Better: bare dark stone, figures painted. Still open: one old sample.
- **Floor and foot** (pp. 131 f.): a white coat suggested by small patches over mud plaster, no red; the walls' stone foot 55 cm high; no step from portico to court; bricks 33.5 x 34 x 13.5 cm. Charcoal and ash lay deepest along the portico's front row; burnt patches on its brick walls. A bronze sheet with rosettes or stars lay before the eastern doorway of the hall, twenty-one gold-capped nails about the portico.
- **No door left a trace** in any doorway (p. 132); the Report finds curtains alone "difficult to believe". Ours has curtains: a guess.
- **North-western doorway, block by block** (repair paper of 2023, fig. 13, p. 31): straight-on picture of the EASTERN jamb beside a line drawing of what is left. Eight blocks, joints level through; the fourth, one row of guards, almost wiped out; the eighth narrower. Lowest two blocks blue-grey and clean, 3 to 6 orange over grey, 7 and 8 dark grey with orange. WESTERN jamb set up and mended 1979-81, one new stone of 100 x 82 cm in course 5, cracks filled with sand and cement; the eastern one not touched before 2018-19.
- **North-eastern doorway** (2 Oct 2015; which doorway: middling sure): large smooth pale-grey NEW slabs make nearly the whole inner edge of one jamb and several courses of the other's, with hard straight joints against dark, orange-stained old stone; backs rough with slanting strokes. The strongest contrast in the ruin, missing in ours.
- **South-eastern doorway, western jamb:** its upper courses had fallen before 1857 and were set up again; a **blank piece of stone** fills the place of the winged figure now at Harvard. A picture of 1991 with a plain gap between the wings is likely this jamb.
- **The two southern jambs differ in their losses too** (2008): on the eastern a long black gap through the middle and lower rows, on the western a hole between the rows. Never a mirrored copy.
- **Guardian bulls today:** the western whole from its side, head set on again, rows of curls along breast and belly, on a high plain plinth; over its shoulder a narrow square pier of about four pale blocks, well above the head (2016). The eastern: forelegs and breast with bands of curls, a shapeless mass above, no head (2009, 2020). The eastern head is in Chicago (Report p. 131, n. 12).
- **Repairs planned** (April 2025, the base through a newspaper): eight approved, among them the eastern jamb of the north-western doorway and the guardian bull on the east of the northern portico; new workshops in this hall from mid-September 2025 (news agency). Whether begun or ended: not known.
- **Before the digging, 1840-41** (Coste, pls 150-151): two sections through the whole hall, every standing frame drawn block by block. The lower one, southern doorway at the left and a bull's trunk without head at the right, is by our reading the WESTERN wall: nine niches, three of them with a whole cornice, two side doorways and the guardroom's with their lintels. Earth stood about to the niches' sills. For losses one by one instead of by kind.
- **After the digging of 1877** (a print of about 1880-95, others of about 1902): the northern doorways stand free to the foot with broken edges and no new stone.
- **Searched without result, 29 Dec 2026** (by the searcher): a daylight study by measurement; how the doorways were closed; heights of base, shaft and capital in words (only the whole, 12.96 m); a coat on the walls; who raised the portico's column; the bull after 2025; a report on 1877. About a hundred more pictures on Commons were not looked through.

**Two more views** (tenth join, 29 Dec 2026): about 1912 (Viollet, HV.894, seen from the hill) earth stood banked against the hall's northern side with one bull of the portico half buried and the hall full of broken stone. Krefter's section of 1971, printed small in a paper of 2009 (p. 88, seen): double walls, one row of small hatches between the columns, 121 of 50 x 50 cm by the text (read). The paper itself says no find proves an opening: the light stays our choice, grade A.

#### Claims: the Hall of a Hundred Columns
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (walls' colour, white coat, light, column parts). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files. "Repair paper" is the paper of 2023, "Coste" the plates of 1851.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| Begun by Xerxes, finished by Artaxerxes I | A | documented | foundation text, Report p. 129 (read) | - | - |
| Hall 68.50 m square, 10 x 10 columns | A, T | documented | Report p. 132 (read); axes 6.227 m: fig. 59 (PLAN.md) | - | place on the terrace to about 1 m |
| Columns 12.96 m high, hall and portico alike | A | documented, computed by the Report | Report p. 132 (read) | earlier writers: 11.41, 11.28, 9.14 m (its note 41) | - |
| Heights of base, shaft and capital; 36 flutes | A, T | inferred by comparison (Apadana, scaled); flutes counted by us from photos | PLAN.md part 5 | - | say so |
| Double bulls on the hall's columns, human-headed bulls on the portico's | A | documented for the hall; inferred for the portico | Report p. 131: "shattered fragments ... suggest" (read) | - | - |
| Portico of two rows of eight, no step to the court | A, T | documented | Report p. 131 (read) | - | step: ours not checked |
| Two guardian bulls | A, T | documented | Report p. 131 (read); photographs (seen) | - | as built one flat blue; today the pier over the western bull was judged too low (SCORES.csv) |
| The bulls painted blue | A | documented on one of them | Harvard 4.1 (read); red in eyes and nostrils: Nagel 2023 (NOTES.md) | - | red not built |
| Doorways: 4.0 x 9.18 m north, 3.12 x 8.35 south, 2.10 x 6.29 sides | A, T | documented | Report fig. 62 (PLAN.md) | Harvard gives the southern ones as 2.5 m wide, 11 m high (read) | measure against the figure once more |
| North: the king in audience over five rows of ten guards | A, T | documented | Report pp. 132-134 (read); repair paper fig. 13 (seen) | - | - |
| South: the king over fourteen throne-bearers a jamb, twenty-eight in all | A, T | documented; peoples' names partly tentative | Report pp. 134-136 (read) | - | WRONG: ours repeats one set of fourteen types on every jamb |
| The southern winged figure holds a lotus | A, T | documented | Report p. 134 (read); Harvard (read) | - | ours not checked |
| Sides: the hero with bull, lion and two monsters | A, T | documented | Report p. 136 f. (read in part) | - | - |
| Blue ground behind the doorways' reliefs | A | guess for seven, one old sample for one | Blundell 1892 (NOTES.md, not opened by us today) | Harvard: no paint found on the ground; Herzfeld 1941 p. 255: "deep black background" (NOTES.md) | probably wrong: bare dark polished stone is better supported |
| Throne legs blue and red | A | documented | Harvard fig. 28 text (read) | - | - |
| Gold on the king's crown, neck and wrists | A | documented by holes and cuts, NORTHERN doorways only | Report pp. 133 f. (read) | - | ours not checked in the south |
| No doors, curtains | A | documented that no pivots exist; curtains a guess | Report p. 132 (read) | the Report itself finds curtains alone "difficult to believe" | - |
| Seven windows to the portico, 27 niches in the other walls, two in the north | A, T | documented | Report p. 132 (read); Coste (seen) | - | today's losses are placed by kind; Coste shows them one by one for 1840 |
| Light through openings above the niches, hall higher than its corridors | A | inferred, the Report's opinion | Report p. 132, "perhaps" (read) | Herzfeld: completely dark; Krefter: 121 roof hatches (NOTES.md, "Paint") | say "choice" |
| Cedar roof under earth | A | documented for cedar; layout and thickness a guess | ash analysed, Report p. 132 after Stolze (read) | roof earth 3-6 feet by Herzfeld (NOTES.md) | - |
| White coat on a mud floor | A | inferred from small patches | Report p. 132 (read) | - | - |
| Greenish-grey walls | A | guess | NOTES.md: no find of their own | - | say "guess"; stone foot 55 cm high is documented (Report p. 132, read) |
| Throne toward the south, carpets, hangings, arms | A | guess for places; bronze sheets, gilt nails documented in the portico | Report p. 131 (read); Herzfeld 1941 p. 262 (NOTES.md) | the Report: a treasure hall "filled" with goods, p. 130 (read) | name both opinions |
| Burnt | T | documented | ash 1 to 3 feet deep, deepest along the portico's front columns: Report pp. 131 f. (read) | - | no burnt marks named in our records of today's stone |
| Dug in 1877 without a record | T | documented | Report pp. 42 (NOTES.md), 131 (read) | - | - |
| Doorways set up and mended, new stone | T | documented for the north-western: 1979-81 and from 2018 | repair paper pp. 25-37 (read, seen) | - | MISSING: large pale new slabs of the north-eastern doorway (photograph 2015, seen; which doorway: middle) |
| One portico column raised whole | T | measured by us from photos | PLAN.md; photographs (seen) | - | who and when: not found |

## The soldiers' quarters, the towers and the stores
What stands in the garrison, the Hall of Thirty-two Columns, the guards' houses by the Treasury's street, the Apadana's towers and its southern storerooms as built (23 Dec 2026). Grades as above: **T** attested at Persepolis, **P** a parallel of the
period, **A** our judgement. "Report": the 1953 excavation report (SOURCES.md, oip68), the pages read in its text.

| Claim | Grade | Source | Here |
|---|---|---|---|
| The Apadana's eastern stores held furniture trimmed with gold bands (rosettes), gold tacks, scalloped bronze plaques; it burnt where it stood | T | report pp. 74 f. | couches, tables and stools stacked, chests, bales, a chair of state; the forms from the reliefs' throne (P), the stacking A |
| No pivot and no trace of a door in any doorway of the eastern and central stores | T | report p. 75 | no leaves there |
| A broken canteen of baked clay at the doorway of one store; one bowl of bronze | T | report p. 75 | a canteen lying in a store |
| The western stores nearly all lost, thought alike | T (the loss), A (the likeness) | report p. 75 | furnished as the eastern ones |
| The central stores nearly without finds | T | report p. 75 | nearly bare |
| South-eastern tower: a broken jar in the vestibule's north-eastern corner, two statues of sitting mastiffs in its north-western corner | T | report p. 73, fig. 46 | so; `tower-mastiff.js`, our own modelling, their size A |
| The guards' passage: pots, many sheep's bones between two floors, one arrowhead, traces of cooking fires considered | T | report p. 73 | pots, bones, a hearth (its form A), mats (A) |
| The stair: mud-brick steps 1.40 m wide, risers 16 cm, treads 34.5 cm on average, eastward from the passage; a landing about 6 m up, then back; wood from about 11 m | T (six steps, four more traced), the rest the report's reasoning | report p. 74, fig. 36 | `apadana-tower-stair.js`, up to a closed door; the south-western one by symmetry (A) |
| The tower's inner rooms: supplies for building, much charcoal of timber, a bowl lined with green pigment, small bell-shaped column bases 33 cm high, 45.5 cm across the top | T | report p. 74 | timber, bases, pigment and lime (the lime A) |
| The other three towers' contents; in the north-eastern vestibule a pair of standing ibexes (`beast-statues.js`) | A; the ibexes M | report p. 73; the 1957 report pp. 69 f., pl. 36 C: one with its head, about 1.1 m high as preserved (off the plate, ±10 %), pale limestone not of the site, a pillar under the belly; remnants of the second. Ours: horns, lower legs, the exact place | arms, mats, jars, by analogy |
| Guards' house by the Treasury's street: a big vessel, perhaps for water, in the main room's corner; tall narrow-mouthed pots; canteens; a pitcher by the only latrine found at Persepolis, two low walls with two steps; a round stone slab nearly 1 m across, for grinding or pounding; iron scale armour; iron and bronze arrowheads; knives, a sickle, a spade; bridle bits; a socket stone for one single leaf turning inward | T | report pp. 207-210 | `garrison-house-inside.js`; our houses follow another, simpler plan, so the rooms are A |
| Spears, shields, bow cases | T (carved), the racks A | the stairs' guards | racks and pegs |
| The garrison's row of rooms, the Hall of Thirty-two Columns and the rooms east of the Unfinished Gate were dug after 1939 by the Iranian Antiquity Service; its finds are not in the report, so their contents are unknown to us; use in dispute, two finds known (28 Dec 2026, below) | unknown | report p. 5 n. 27, fig. 21 | sleeping rooms, kitchen, mill, arms, stores, benches: all A, of the kinds found in the guards' house |
| Clay sealings, tablets without writing | T | report pp. 73, 209 | left out: too small |
| "Not a single receptacle indicating use as a lamp has been found at Persepolis" | T (negative) | report, note 169 | no lamps: torches on brackets (after the harem's wall sockets, P within the site), burning by day too where there is no window (A) |
| Reed mats, wool blankets, sacks, baskets, pegs, plank doors, benches of mud brick in the quarters | A | benches of mud brick and mats laid in roofs are known on the site; nothing of these survives here | so |

Read on 28 Dec 2026, fifth join (Report = Schmidt, OIP 68, 1953; rows in SOURCES.md, "From the source hunt"):
- **Who and when:** hall and portico are in the diggers' plan of 1946 (Godard, CRAI 90/2, p. 266 f.); the portico's line was found before 1939 by the American expedition. By Mousavi 2012 (after Sami's reports): brick rooms east of the Hundred Columns from 1942-43, the hall 1944-47, the rooms by the Hundred Columns 1947-49. The words "only traced, never dug" in `garrison-inside.js` are **wrong**.
- **Use of the row, in dispute:** its digger thought of **stables for chariots and horses** (Sami, *Persepolis*, p. 43, as told by Mousavi 2012, p. 18; Sami's page not opened); the plan of 1950 calls it "The Royal Stables". "Garrison" is our name: the report's garrison quarters are the houses by the Treasury. Beds, mill and kitchen stay guesses; both readings must stand in the text.
- **Finds in the hall:** a prince's head called lapis lazuli, 1946; a square plaque of Egyptian Blue, 12.5 cm, 1948, by the caption in this hall, by the same book's year list in the rooms by the Hundred Columns: place in doubt.
- **Portico:** 34.30 x 9.00 m, floor of mud plaster, one hole of a base found; two doorways of 1.70 m with stone sills into the hall; its back wall plain, the court's walls north and south of it niched (Report p. 130).
- **Bases today:** upright fluted stumps, chipped, with a narrow broken seat (Livius picture). **Ours, flat smooth cushions, are WRONG.** Whether they stood so as built is not told.
- **Walls today:** the hall's stand higher than the row's; the row's piers stand free, each with its own rounded cap (2010); the thin-walled rooms by the Unfinished Gate stand capped, **not under grass** as PLAN.md says (Nov 2009).
- **Roof:** "traces of barrel roofing" on a tour firm's page of 2020, its source unnamed: low; flat timber is our guess too.
- **Building F:** traces of fire, red plaster floor in the main hall (Mousavi 2012, p. 197, after Sami).
- **Searched without result (28 Dec, by the searcher's list):** shafts, capitals and heights of the hall, mangers or tethering stones in the row, near pictures of E and F today.

#### Claims: the row, the Hall of Thirty-two Columns, E and F
Table by a searcher, 28 Dec 2026; rows drawn at random were checked: the stables reading and the years (Mousavi pp. 18, 195 f.; Report p. 130) held, the rest say themselves that they are guesses. Report = Schmidt, OIP 68, 1953. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| A hall of 4 x 8 columns stood east of the court of the Hundred Columns | A, T | documented | Godard p. 267, plan p. 266 (read, seen); Report fig. 21 (PLAN.md) | Sami 4, English p. 18, says 36: a slip (read) | - |
| Before it a portico of two rows of eight columns, 34.30 x 9.00 m | A | documented | Report p. 130 (read); Godard p. 267 (read) | - | - |
| The portico's floor was mud plaster; its bases are gone | A, T | documented: floor, and one hole of a base | Report p. 130 (read) | that ALL are gone: satellite and pictures only | floor to compare |
| Two doorways with stone sills, 1.70 m wide, lead from portico to hall | A | documented | Report p. 130 (read) | - | stone sills: missing in PLAN.md |
| The hall is 20.7 x 34.6 m inside, columns 4.2 x 3.8 m apart | A, T | measured by us from plan and satellite | PLAN.md | - | - |
| Its columns had stone bases | A, T | documented by picture | Livius, interior (seen) | - | today: fluted, broken stumps; ours are flat smooth cushions: WRONG |
| Wooden shafts, plain brackets | A | guess | - (after the Treasury) | no shaft or capital published to us | say so |
| Hall 6.6 m high, light from openings under the eaves | A | guess | - | - | say so |
| Built by Artaxerxes III | A | an opinion | Livius, Hall of 32 Columns (read); no reason given | the Report names no king | - |
| Used as a place to sit and sleep for guards | A | guess | - | ante-room for visitors' servants: unnamed guide (tour firm's page, read); Livius: unclear | benches, mats and spears are ours |
| A small head of a prince of artificial lapis lazuli lay in the hall, found 1946 | A | documented | Sami 4, English p. 18 (read); Mousavi fig. 9.2 (caption read) | - | not told anywhere |
| A square plaque of Egyptian Blue with an eagle, 12.5 cm, found 1948 | A | documented; place in doubt | hall: Mousavi pl. 14, Livius (read) | adjacent rooms: Mousavi pp. 195 f. (read) | not told anywhere |
| Hall and row were dug by the Iranian Archaeological Service in 1942-51, the portico's line found before by the Americans | T | documented | Mousavi pp. 195 f.; Report pp. 5 n. 27, 130 (read) | `garrison-inside.js`: "only traced, never dug": WRONG | correct the comment and the text |
| The row east of the Hundred Columns was a garrison | A | guess (a name of ours; OSM has "garrison quarters") | - ; the Report's "garrison quarters" are the houses by the Treasury | the digger: stables for chariots and horses: Sami, *Persepolis* p. 43, not opened by us, after Mousavi p. 18 (read); plan of 1950: "The Royal Stables" (legend read) | name and furnishing: both opinions must stand |
| 28 x 103 m, seven rooms between two corridors | A, T | measured by us from plan and satellite | PLAN.md; pictures of 2004 and 2010 agree (seen) | - | - |
| Rows of free square piers stood in several rooms | A, T | documented by picture; age of each pier not known | pictures of 1960s, 2004, 2010 (SOURCES.md; seen: 2004, 2010) | - | today each has its own domed cap |
| The row was 5 m high under flat timber roofs | A | guess | height after the Report's guess for the Treasury's houses (PLAN.md) | "traces of barrel roofing": unnamed guide (read) | say so; vaults are the other possibility |
| Beds, kitchen, mill, arms, stores in the row | A | guess | kinds after the house by the Treasury (NOTES.md) | stables, as above | - |
| Rooms east of the Unfinished Gate: two long halls with niched faces, thinner rooms behind | A, T | measured by us from plan; seen | Report fig. 21 (PLAN.md); picture of 24 Nov 2009 (seen) | - | PLAN.md says the rooms behind are under grass today: WRONG, they stand capped |
| Masons and guards used them | A | guess | - | chariot drivers and harness keepers: unnamed guide (read) | - |
| Low walls with rounded mud caps show the plan today, two heights: hall high, row low | T | documented by picture; heights not measured | pictures of 2004, 2009, 2010 (seen) | - | hall's walls too low if one height is used |
| E: a hall of 18 x 18 m with four columns and three porticoes of two | A, T | documented | Mousavi pp. 26 f., 197 f. (read); Sami 4 p. 226, Tajvidi pp. 64-66 (NOTES.md) | Blundell 1892: sixteen columns (NOTES.md) | - |
| E's columns were wholly of stone with double lions | A | documented | Mousavi pp. 26 f., 197 f. (read); Sami 4 p. 226 (NOTES.md) | - | - |
| E was about as high as the Hadish's proportions give, 13.4 m to the beams | A | guess | - | last column 10 m high still standing before 1811: Mousavi pp. 197 f. (read) | - |
| E is the oldest palace of all | A | an opinion | Sami 4 p. 226 (NOTES.md) | - | - |
| F: a square hall of twelve columns, a base with Xerxes' name | A, T | documented | Mousavi p. 197 (read); Tajvidi (claims/southern-houses.md) | - | - |
| F's floor was red plaster; walls and floor showed fire | A | documented | Mousavi p. 197, citing Sami, *Paytakhtha* pp. 335 f. (read there) | - | floor colour of F to be checked in ours |

## The complete state, dated
Checked on 23 Dec 2026 against the 1953 excavation report's own text, plan titles and keys ("p." below; SOURCES.md, oip68), and for the tombs the 1970 survey ("s. p.", oip70). Where another source is meant it is named.

**The date: early 330 BC, the last months before the fire.** Why this one: the walls, rooms and doors we build from are the plans as the fire left them (the report calls its Treasury plan the building "as it was found by Alexander", p. 157), and only at
that date can the works of all the kings stand side by side. An earlier date would need stages nobody has drawn (the Treasury of Darius with its western half, p. 42, is the one exception). What it means, building by building:
- **Unfinished then, so unfinished here:** the Unfinished Gate (pp. 43, 130) and the tomb 500 m south of the terrace (p. 43; s. p. 107). How far the gate's brick walls had risen is not known (A).
- **Altered by then, shown altered:** the Treasury in its third form, its western part razed for the harem, three porticoes and several doors walled up (pp. 42, 129, 200); the western stair of the palace of Darius with the carvings of Artaxerxes III (pp. 43, 224, 228); the
  king's audience scenes in the Treasury and guards in their place on the Apadana's stairs (the 1953 report did not know yet that the scenes had been moved: Livius, page in `about.js`); Palace G with the front of Artaxerxes III (p. 274).
- **Later than the fire, so not shown:** Palace H, the reused wall west of its court and its unfinished eastern stairs (pp. 43, 62, 279, 282), the pavilion below it (pp. 43, 62, 264; key of fig. 21: "U = post-Achaemenid pavilion?"), the hill of chips on Palace D (p. 269; the like one on G by analogy, A), foundations
  of Islamic houses (pp. 55, 211 n. 76; not in today's state either), everything modern.
- **Where the sources disagree.** Palace H's ground: the report calls its building later than the fire and a palace of Artaxerxes I on the spot "possible but undecided"; an older level lies below (p. 281 with n. 19). Livius takes the spot for the palace of
  Artaxerxes I. Both can be true of two levels; no plan of the older one is known to us. So the ground stands open and is called unknown, and the front stands where the report's measurements put it, on Palace G. Hall of Thirty-two Columns and the start of the
  Unfinished Gate: Artaxerxes III after Livius; the report names no king. The northern tomb: the survey gives it to Artaxerxes III and the southern to Artaxerxes II, "absolute proof is lacking" (s. p. 99; report p. 43).

**What was dug, by the report (pp. 3-5, 130, 269, 274, 281).** Dug by the expedition of 1931-39: the main wing and west wing of the harem, most of the Gate of All Nations, the stairs of the Apadana and the Council Hall (Tripylon), the court between Apadana and Hundred Columns, the Treasury whole, the northern part of the harem, the portico of the Hundred
Columns, the Apadana's north front and south, one tower of the eastern fortification with a house of the garrison, one bastion of the northern, the cistern to 24 m, parts of a group of buildings south of the terrace (fig. 14). Trenched before: the Hundred Columns (1877, no record of finds, p. 42). Only sounded: the walls round the court of the Hundred Columns, Palace D in one plot
and some trenches, the southern edge of Palace G. After 1939, by the Iranian Antiquity Service: the garrison's row, the Hall of Thirty-two Columns, the rooms east of the Unfinished Gate, the gate's plan, the Army Road (p. 5 n. 27; the unshaded broken lines in the NORTH of fig. 21 are its survey, as the plan's title says; elsewhere broken lines are reconstruction). **Corrected here:** our notes had called those
buildings "only traced, not dug"; they were dug, but their finds are not in the report we read.
**Unknown ground, so named on the map:** the north-western quarter (never levelled, p. 61; no digging reported), the ground under Palace H, the building of Palace G, the yards between harem and fortification ("courtyards or gardens", p. 255), six of the seven eastern towers (mounds, p. 206), the low mounds 50-100 m west of the terrace (p. 55), two buildings under earth and most of the plain in the south, the town. Not on the map one by one: the bottom of the cistern, the drains' full course (p. 210), the terrace's fill.

Columns: **Then** = built by, page. **Later** = changed or reused. **T / C** = shown today / as built. The names in code letters are the map's entries and the scene's parts; a star stands for a row of like ones.

| Place | Map entries; parts | Then | Later, modern | T / C | Reason |
|---|---|---|---|---|---|
| Terrace wall | `terrace` `west-wall-n` `west-wall-s` `north-wall` `south-wall` `ne-bastion`; `front` | Darius I, his inscriptions on its southern face, pp. 39 f., 62 f. | some stones reused (p. 61); top courses set again | yes / yes | - |
| Great Stairway | `great-stairway` `stair-foot` `stair-mid-n` `stair-mid-s` `stair-top`; `stair` `lamps` | Darius I, p. 40 (Terrace) | timber covers, rails, masts today | yes / yes | as built with torches (A) |
| Fortification round the stairway up to the Gate | `stair-fort-n` `stair-fort-s` `stair-forecourt`; `fort-stair` | with the terrace and its entrance; no date of its own given, p. 64; course suggested on figs 21, 26 | no trace left | no / **yes (since 23 Dec)** | course T, all else A, see "The fortification round the Great Stairway" |
| Gate of All Nations | `gate` `gate-hall` `gate-west` `gate-east` `gate-south` `tank`; `gate` | Xerxes, p. 41; perhaps planned by Darius | boardwalks | yes / yes | - |
| North-western quarter | `nw-quarter`; `front` | rock and earth never levelled, p. 61; perhaps a postern, p. 63 n. 4 | - | yes / yes | unknown ground, named so |
| Rows of walls and stones there | `nw-traces` `nw-found-stones`; `court-things` | undated traces; finds set out by the excavators | modern setting | yes / no | undated: not rebuilt |
| Courts and ways | `court-north` `court-east` `court-hundred` `court-wall` `army-road` `army-road-east` `road-rooms-n` `road-rooms-s` `court-fence` `north-street`; `court-things` `hundred-ground` `hundred-road` | with the buildings beside them, pp. 82, 130; avenue dug after 1939, p. 5 n. 27 | ropes, boards today | yes / yes | paving as built A |
| Griffin capital, huts, seats of the evening show | `griffin-capitals` `guard-hut-e` `north-roof`; `court-griffin` | the capital Achaemenid, never set up here | set up in modern times | yes / no | modern place |
| Apadana | `apadana` `apadana-hall` `apadana-portico-*` `apadana-tower-*` `apadana-stores` `apadana-stair-*` `apadana-forecourt-w`; `apadana-platform` `apadana-north-stair` `apadana-east-stair` `apadana-columns` `apadana-ground` `apadana-hall` `apadana-inside` `apadana-stores-south` `apadana-stores-inside` `apadana-tower-stair` | Darius I to Xerxes, pp. 40 f., 70 | centre panels moved to the Treasury in antiquity (Livius) | yes / yes | the two porches at the edge: foundations only, plan unknown (p. 81), A |
| Shelters | `apadana-shelter` `tripylon-shelter` `tachara-shelter` `plaza-shelter`; `tripylon-shelter` `court-tachara-shelter` `furniture` | - | modern | yes / no | modern |
| Tripylon (Council Hall) | `tripylon` `tripylon-rooms` `tripylon-north-*` `tripylon-hall` `tripylon-south-*` `tripylon-courtyard`; `tripylon-ground` `tripylon-platform` `tripylon-stair` `tripylon-south` `tripylon-frames` `tripylon-columns` `tripylon-hall` `tripylon-inside` | end of Darius I or beginning of Xerxes, p. 40 | crude walls in one room, date unknown (p. 122): not shown | yes / yes | - |
| Tachara (palace of Darius) | `tachara`; `tachara*` | Darius I and Xerxes, pp. 40 f., 223 | western stair: Artaxerxes III replaced or finished it, pp. 43, 228 | yes / yes | with that stair |
| Hadish (palace of Xerxes) | `hadish` `hadish-*`; `hadish-ground` `hadish-platform` `hadish-stair` `hadish-eaststair` `hadish-south` `hadish-frames` `hadish-columns` `hadish-hall` `hadish-inside` | Xerxes, p. 41 | north-western corner cut or fallen when Palace H's stairs were made, p. 282 | yes / yes | as built whole |
| Palace G | `palace-g`; `hadish-g` | front of Artaxerxes III, found again at Palace H, pp. 43, 274; an earlier building perhaps | hill of chips; walls restored by the excavators | yes / part | only platform and front; the building unknown. The small stair in the north-west with its two bulls is built (24 Dec 2026); its parapet is itself a reused piece: its date is open |
| Palace D | `palace-d`; `hadish-d` | no king can be named, p. 269 | hill of chips piled up after the fire, p. 269; footings restored | yes / yes | the plan by the report's suggestion (like the Tachara's), A, very low |
| Palace H, its court wall and eastern stairs | `palace-h`; `hadish-h` | - | after the fire, before Islam, pp. 43, 279, 282 | yes / **no (since 23 Dec)** | stood whole here before |
| Ground of the south-western corner | `sw-ground`; `hadish-h` | unknown; an older level, p. 281 n. 19 | - | no / ground only | unknown; the parapets by p. 62, fig. 21 |
| Pavilion | `south-pavilion`; `south-houses-foot` | - | after the fortification had fallen, pp. 43, 62, 264 | yes / **no (since 23 Dec)** | twelve foundation slabs without bases (p. 264); we had sixteen with bases |
| Southern fortification | `south-fort` `south-fort-sw` `south-inner-wall` `south-ledge`; `fort-south` `south-houses-foot` | with the terrace, from Darius I, pp. 40, 43, 62, 206 n. 1 | a low remnant south of the Treasury | remnant / **yes (since 23 Dec)** | line fig. 21; heights A. The service gate postulated in the south-east (p. 63) not built |
| Yards inside it | `harem-yard-w` `harem-yard-s`; `hadish-south` | "courtyards or gardens", p. 255 | - | no / ground only | unknown |
| Harem | `harem` `harem-north` `harem-west-corridor` `harem-room-*` `harem-main` `harem-main-*` `museum-court`; `treasury-walls` `treasury-hall` `treasury-inside` `treasury-frames` `treasury-ground` | Xerxes, pp. 42, 255 | one door blocked later in antiquity (p. 259) | yes / yes | - |
| Museum | `museum` `museum-portico` `museum-hall`; `treasury-museum` | the harem's main wing | rebuilt 1931-32 as the expedition's house, pp. 3, 255 | yes / as the harem | one part, two states |
| Rooms closing the street by the harem | `street-store` `street-hearth-room`; `court-street-rooms` | after the Hundred Columns was well advanced; Achaemenid by its pots, p. 263, X' on fig. 21 | - | no / yes | built 23 Dec 2026, see below |
| Treasury | `treasury` `treasury-*`; `treasury-columns` `treasury-relief` `treasury-stores` | Darius I, enlarged by him, third form under Xerxes, pp. 40-42, 200 | walls lowered and capped, p. 5 | yes / yes | third form; both audience reliefs here |
| Hall of a Hundred Columns | `hundred-*`; `hundred-*` | Xerxes to Artaxerxes I, pp. 42, 129 | trenched 1877; one column set up again | yes / yes | - |
| Unfinished Gate | `unfinished-gate`; `hundred-gate` | never finished, pp. 43, 130; Livius: begun by Artaxerxes III | - | yes / unfinished | - |
| Garrison's row, Hall of Thirty-two Columns, rooms east of the gate | `garrison` `garrison-*` `hall-32` `hall-32-portico`; `garrison-*` | no king in the report; Livius: the hall Artaxerxes III | dug after 1939, p. 5 n. 27; footings restored | yes / yes | their finds not read |
| Guards' houses by the Treasury | `garrison-house` `east-street`; `fort-east-ground` `fort-east-house-inside` | first ones with the wall, Darius I; the house we follow lies over them, later but Achaemenid, pp. 207-210 | footings restored | yes / yes | - |
| Eastern fortification | `east-fort` `east-tower-*` `east-moat`; `fort-east` | Darius I, pp. 40, 206-211 | one tower dug, six are mounds; western faces set up again | yes / yes | moat not built (p. 211; 6 to 9.5 m wide at the bottom, at least 3.7 m deep; the 1.6 m written here before was the top of its silt, see "The eastern fortification"); the gate toward the tombs is ours (A) |
| Stone wall at the mountain's foot | `east-stone-wall`; `fort-east` | - | modern facing | yes / no | modern |
| Northern fortification | `north-fort` `north-bastion` `north-fort-rooms`; `fort-north` | Darius I; tablets of 509-494 BC stored there later, pp. 40-42 | one bastion dug | yes / yes | - |
| Wall over the mountain, the slope | `mountain-wall` `mountain`; `mount-wall` `tomb-land` `tomb-rocks` `ground` | part of the defences, p. 62; date as the terrace's, not proved | mounds | yes / yes | - |
| Cistern | `cistern`; `court-cistern` | perhaps Darius I, pp. 40, 212 | grating today | yes / yes | - |
| Southern tomb | `tomb-south` `tomb-south-*`; `tomb-face` `tomb-court` `tomb-crypt` `tomb-door` `tomb-fittings` | Artaxerxes II, usually, p. 43; s. p. 99 | - | yes / yes | - |
| Northern tomb, its platform and building | `tomb-north` `tomb-north-*` `tomb-platform`; `tomb-platform` | Artaxerxes III, most probably, p. 43; s. pp. 102, 105 | footings restored | yes / yes | the building uncovered by the Iranian excavators, its use and date by its place only; **our closed box is CONTRADICTED by the digger's plan**, see "The tombs on the mountain" |
| Unfinished tomb | `tomb-unfinished`; `tomb-quarry` | Darius III, p. 43; s. p. 107 | - | yes / unfinished | same in both |
| Hall on the southern plain | `south-3`; `south-houses-hall` | Darius I or early Xerxes by its red floors, p. 55, fig. 14 | footings restored | yes / yes | sixteen columns and three porticoes since 23 Dec (we had twelve and none); its court with the stepped parapets: `south-court.js` since 24 Dec |
| Other buildings there | `south-1` `south-2` `south-4`; `south-houses-stores` `south-houses-house` `south-houses-pavilion` | dug later; no report read: **date unknown**. Kept because the report gives the area to Darius and Xerxes (p. 55) | footings restored | yes / yes | named so on the map |
| Buildings B, D, G | `south-b` `south-d` `south-g` | Xerxes (Tajvidi, O) | dug 1968-73, today melted ridges (25 Dec) | faint / yes since 24 Dec | until then on the map as "buried, not dug, unknown" (`south-5`, `south-6`: they were B and G) |
| Plain west of the terrace | `plaza` `avenue` `forecourt-n` `forecourt-s` `west-road` `photo-spot`; `ground` `town` `trees` `people` | unknown; low mounds, p. 55 | all modern | yes / soil, scrub, fields as a guess ("The plain as built") | the emptiness is not knowledge: a label says so |
| Visitors' and other buildings of today | `visitor-*` `ticket-office` `hotel` `hotel-garden` `show-stand` `west-pavilion` `office-*` `car-shed` `south-yard` `south-old-wall` `south-garden` `south-pool` `south-grove` `south-gateway`; `west-today` `south-today` | - | modern | yes / no | modern |
| Tent city and its woods | `tent-*` `honour-tent` `dining-tent` `pine-wood-*`; `west-tent-city` `west-woods` | - | woods from 1961, tents 1971 | yes / no | modern |
| Thorn scrub on the slopes and the plain | `mount-scrub` | - | - | yes / yes | as built a guess after today's |
| Paths | `osm-*` | the ways of that time are unknown | visitors' paths | yes / no | modern |
| People as built | `asbuilt-people` | dress by the carvings, places ours | - | no / yes | A |

**Open, too large for this round** (in the order that matters):
1. (done 23 Dec 2026: the fortification round the Great Stairway up to the Gate; the owner saw a trial and wanted it)
2. (done 23 Dec 2026: the two rooms at the northern end of the street by the harem)
3. (done 24 Dec 2026: the court with stepped parapets and its four stairs, see "The court on the southern plain"; the porticoed building north of it is Building A). Still open on fig. 14: the rooms east of the court, the building south of it (+1.00), the walls west of building C.
4. The moat; the service gate in the south-east (our slope is too high there).

## The eastern fortification (28-29 Dec 2026)
Read on 29 Dec 2026, sixth join (Report = Schmidt, OIP 68, 1953, pp. 206-212, figs 21, 82, 83, 85, 86; our y = the report's level minus 11.82):
- **The moat was deep, CORRECTED:** 6.00 to 9.50 m wide AT THE BOTTOM; its floor at about 14.7 (section D-D), the retaining wall's surviving top about 18.5: at least 3.7 m deep on the hill side. The "1.6 m" we had from Gondet 2011 is the top of the flood SILT: 60 cm of loose debris, then twenty-eight layers of silt between 0.60 and 1.60 m,
  then almost 1 m of crumbled wall; almost 2.50 m of fill before the tower fell in. Rock was not reached. In ours: floor y about +2.9, brink at least +6.6.
- **Its hill side:** "a slanting buttress of heavy boulders", remnants of a mud-brick facing leaning on it, the upper part apparently mud brick too. Straight for about 53 m north of the dig, there it turns EAST toward the cistern; beyond that the moat's course is unknown. **No bare modern-looking stone wall as built.**
- **Tower:** brick shell 4.50-5.50 m thick round three voids packed with rubble; curtains likewise. **No rooms inside.** Bricks 31-33 cm square, 12 cm thick, joints 1-5 cm; plaster 2-8 cm on the outer faces, greenish-grey wash on the western. It stands on a step of living rock 90 cm high, plastered grey (p. 209).
- **Height:** eastern side at least 11.50 m, western at least 15 m if the top was level: y about +14.4, our 14.5 holds as the LEAST. Curtain: not known, taken as lower; parapets: "no clues"; slits: not named. So 11 m, merlons and slits stay guesses.
- **Seven or five towers:** seven hillocks, one dug (p. 206); Garrison (SAOC 72, 2017, p. 25) writes five, and that the date under Darius I has not been confirmed by digging; after him Roaf 1983 thinks the walls may be later than 480 BC. We keep seven and name five; the date is an opinion. The wall's northern end and its join with the northern bastion are the digger's inference.
- **Today, near** (Livius picture, day not given; picture of 2018): under the top a thin course that juts out with a row of small teeth, over it a thin pale edge; even buff face with few cracks, soft runs, one jagged crack of about 2 m on a curtain; a small mud shelter on a post on the tower's top, a yellow bank behind. A dark rectangle ON the face is not seen.
  Face about 4 m by the report's section (11.2 to 15.2), 4.5 to 5 m by a man in the picture of 2018 (searcher's measure, ±0.6); ours 5.75 m: the ground before it should climb to about y -0.6.
- **The other towers today** are soft, round, grassy mounds with paths round them, no edge; the moat is filled and not to be seen (satellite of 8 Jan 2025, fig. 85 A).
- **New small part:** a rock-cut drain 40 cm wide, once slabbed, from the south-eastern corner of the cistern's platform (2.60 x 6.15 m, rock face behind it 2.95 m high): about 7 m west, then south, perhaps across the retaining wall's eastward arm (p. 212).
- **Searched without result (28-29 Dec, by the searcher's list):** who set the wall up again and when; heights of curtain and merlons; a gate toward the tombs (ours stays a guess). Commons' search was too busy: to be tried again.

#### Claims: the eastern fortification
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (seven towers, their distance, merlons, rock step). "Read" and "seen" mean by the searcher; "by us" is this project.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| A mud-brick wall with towers stood along the terrace's eastern edge | A | documented | Report pp. 62, 206 (read) | - | - |
| It had seven towers | A | documented for one, six inferred from mounds | Report p. 206 (read), fig. 21 (seen) | SAOC 72: five towers (read) | name both |
| The towers stand 39.4 m apart | A | measured by us from the plan and satellite | fig. 21: knolls 38-39 m apart (seen); satellite of 2025 (seen) | - | tower 1 has no closed knoll |
| A tower is about 19 x 19.5 m, the curtain 10 m thick | A | documented | Report p. 206, fig. 82 (read, seen) | - | - |
| It was built under Darius I | A | inferred by comparison | Report pp. 40, 207 (NOTES.md; SAOC 72 n. 98, read) | Roaf 1983: perhaps after 480 BC (named in SAOC 72; not opened by us) | call it an opinion |
| The towers rise to 14.5 m over our zero | A | documented as a least height | Report p. 211: eastern side at least 11.50 m, western at least 15 m (read) = y +14.4 | - | - |
| The curtain rises to 11 m over our zero | A | guess | Report p. 211: height not known, "to be assumed" lower than the tower (read) | - | - |
| Stepped merlons crown it | A | inferred by comparison | Report p. 211: no clue, "no doubt" parapets, "perhaps" as on the stairways (read) | - | - |
| Slits pierce towers and curtain | A | guess | - | Report p. 211 names no slit (read) | - |
| The towers are solid: brick shell, core of rubble in three long voids | A | documented | Report p. 211, figs 82, 83, 86 C (read, seen) | - | the core is not shown; no rooms may be shown |
| Guards stood on a mud floor on top | A | inferred by the digger | Report p. 211 (read) | - | way up unknown |
| The wall was plastered greenish grey | A | documented for the tower's western face | Report pp. 209, 211 (read) | - | plaster 2-8 cm, many coats: ours too even |
| The tower stands on a step of living rock 90 cm high, plastered grey | A | documented | Report p. 209, fig. 83 B-B (read) | - | MISSING |
| Plain faces without niches | A | documented for the dug tower's western face | figs 82, 86 (seen) | - | other towers by analogy |
| A moat ran behind the wall | A | documented by the dig | Report pp. 206, 211, figs 82, 83 (read, seen) | - | NOT BUILT |
| The moat was 1.6 m deep and 6.5-9 m wide | A | WRONG, not to be used | Gondet 2011, part 294865 (read) | Report p. 211: 1.60 m is the top of the silt; 6.00-9.50 m wide at the bottom; floor el. 14.7, bank's top el. 18.46: at least about 3.7 m deep (read, seen) | corrected here on 29 Dec 2026 |
| It led rain water away and served defence too | A | inferred by the digger | Report p. 211: twenty-eight layers of flood silt (read) | Gondet: not for defence (NOTES.md) | - |
| Its hill side was a sloping boulder wall faced with mud brick | A | documented | Report p. 211, fig. 83 (read, seen) | - | MISSING; a "modern-looking" wall stands there |
| The northern end stood on the scarped rock and met the northern bastion | A | inferred by the digger | Report p. 206: "may well", "must have" (read) | - | scarp not built |
| A gate opened toward the tombs | A | guess | - | Herzfeld 1941 p. 225: one gate only, no side entrance (parts/north-fort.md) | say it is ours |
| The western faces of three towers and curtains are set up again in mud brick and plastered | T | measured by us from satellite and photographs | NOTES.md; photographs Livius and 2018 (seen) | - | who and when: not found |
| The top is where the diggers found it | T | documented for the dug tower | fig. 82: el. 15.20 = y +3.4 (seen) | - | - |
| The face is about 6 m high | T | guess | - | Report: 4.0 m at the tower (seen); photograph of 2018: 4.5-5 m (measured by us, ±0.6) | ground before the tower too low |
| The face is dull brown with a pale cap | T | measured by us from photos | photograph of 2018 (seen) | - | toothed course under the edge and the mud shelter missing; streaks too ruled |
| The other towers are earth mounds | T | documented | Report p. 206 (read); photograph of 2018, satellite of 2025 (seen) | - | must be round, grassy, without edges |
| The moat cannot be seen | T | measured by us from satellite | satellite, 8 Jan 2025 (seen): a path there | the bank's top was traceable in the 1930s (Report p. 211) | - |

## The two rooms closing the street by the harem
As built, `street-rooms.js` (23 Dec 2026). "Report": the 1953 excavation report, pp. 263-264, fig. 109, and X' on fig. 21. T attested there, A ours.

| Claim | Grade | Here |
|---|---|---|
| Two rooms blocked the northern end of the street completely; Achaemenid by their pots, built when the Hall of a Hundred Columns was well advanced | T | so |
| Their outline: 4.2 m between the harem's wall and a facing with mud behind it against the Treasury; from 202.7 to 212.6 m south on our plan | T (fig. 21, ±0.7 m) | north room 2.7 m, south room 4.6 m deep |
| Walls of unbaked brick, thin mud plaster inside; doorways in the dividing and the southern wall, socket stones, sills of brick | T | so; no leaves shown |
| A door through the harem's wall, where a gap of more than 2 m is, into the superintendent's room | the report's guess | built (A): it also keeps a way for walkers |
| Hearth in the southern room's east wall: platform of baked bricks 32.5 x 32.5 x 6 cm, cut 35 cm into the wall, once domed, two bricks on edge at its back | T | so, with a fire |
| White plaster floor in the south, mud floor in the north; red powder only from pots | T | so |
| North room: a huge storage jar (it may first have stood in the south), five slender narrow-mouthed jars, a pitcher, a canteen, other pots; "liquids and perhaps grain" | T | so; the sacks A |
| Height, flat roof, merlons, torches, bench, stool, mat | A | 3.9 m |

Walking round: the higher ground at the Treasury's north-eastern corner broke off in a ledge of up to 1 m; a slope of earth there (A) joins the street behind the rooms with the street in the east. Checked on the walk's own grid: both sides of the rooms can be reached from each other.

## The light of torches in the plain rooms
`room-torches.js` (23 Dec 2026): each wall torch lights its own room, in full by night and at six tenths by day, leaves soot above it; a rubbed band at shoulder height and a dirty foot on the plaster. All A, as the torches themselves are. By day the rooms' even share is lowered and daylight comes in by the outer doorways alone.
The north fortification's rooms (`north-fort-inside.js`): their finds are not published to us; arms, mats, jars, grain, timber by analogy with the guards' house (A).

## The plain as built
Rewritten on 24 Dec 2026 after the surveys and trenches of 2003-2014 (SOURCES.md, "Official sources"): before, the plain was bare because we knew of nothing there.

| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Next to the terrace | not houses but **gardens** | O, argued by all four papers (Paleopersepolis 2021 p. 53; ARTA 2018 p. 29; Dariosh II pp. 225-248) | what grew there |
| Ditches and canals (`plain-ditches.js`) | a net at right angles, turned about 20 degrees like the terrace, 400 m to 1.5 km out; a ditch (trench 7, carbon date Achaemenid) and a built canal (trench 8) dug | M | every single line, breadth, banks; that the net went on right to the terrace's foot. **Plots of 60 to 80 m with one ditch between: CONTRADICTED**, see "The net of plots" below |
| Long wall (`plain-houses.js`) | packed mud, 1 to 1.8 m thick, on stones, about 600 m west; stood 0.80 m high when dug | M (trench 3) | 2.3 m high, its length, its straight line; missing: the small earth walls going off eastward |
| Houses | mud brick, loose groups with open ground between, from about 500 m; workshops 1 to 1.5 km off | M: places from the map in ARTA 2018, p. 3 (+-25 m) | each house, all heights, the kilns' shape (the one kiln dug is later: 150 BC to AD 150) |
| Great building in the north-west | about 80 x 120 m, 450 m north of the terrace; court 34 x 25 m with porticoes 5 m wide; a second room 18 x 28 m | M by magnetism; Achaemenid O | walls, height; its place +-25 m |
| Canals and hollow south of the terrace | three or more canals, one 40 m, one 50 to 60 m from the drains' mouth; signs of a place that held water | M canals (dig of 2012); pool O (newsletter 13 p. 6) | their course beyond the dig, the hollow's outline |
| Trees (`garden-trees.js`) | orchards "apparently all in the direct vicinity of Persepolis" in two tablets; PFa 33 counts, summed by us: pomegranate (*karukur*) 3,449, apple 1,298, pear 901, fig(?) 130, olive 129, mulberry 98, quince 96, two unknown kinds 65 (28 Dec 2026) | M for the list (its translators mark the words with "?"), O that it holds for these plots | **CONTRADICTED as "all kinds a guess": to change to more than half pomegranate shrubs, then apple and pear, few of the rest**; places stay a guess. Now: fruit trees, bare because the scene opens in January, low evergreens, cypresses (conifers are carved on the Apadana's stairs) |
| Soil in the south-east | today's yard there is modern fill; the drains' mouth lies 7 m under it | M (outlet 2006) | the ground as built lies lower west of tx 214; east of that still as today: open |

Not built: (the stepped stone wall about 100 m west of the terrace is built since 24 Dec 2026, "More from the library") the footings 62 m before the stair (seen, but no plan open to us: docs/CLOSED-SOURCES.md); streets (none is known).
Beyond the gardens small fields and dry grass as before (a guess, A).

**The sun of the opening view**: the picture looks to bearing 52 degrees; the scene's own light stands at bearing 220, 32 degrees up, that is about 14:30 on a winter's day, behind the viewer's right shoulder. This light was right for the walls; what was wrong was the drawn sun: the shared sky turns a sun behind the viewer round into the picture. The scene now asks for its true place (`exact: 'sun'`). The light keeps its one direction at every hour (all palaces' shadow pictures hang on it): open.

Added on 28 Dec 2026:
- **The ditches were drains** for shallow ground water in slow soil (Gondet, Isimu): wet bottoms, not dry trenches. T.
- **A canal along the mountain's foot** came from Istakhr, mostly cut in rock, falling 2 per thousand; its last known piece lies at 1,619.5 m, about 1 km north of the terrace (Gondet 2011, part 294992). M to there; its end is unknown. Not built.
- **Northern valley:** quarries in several places and a small red mound about 5 m high, on which the first excavator saw columns and glazed brick (Gondet 2011, part 294876). A stone-cutters' valley rather than gardens. His red key of 1936 marks a "brick kiln" near there. Not built.
- **Between the terrace's southern foot and the southern quarter** about 6 ha without any building found; a basin there is a guess of several authors (part 294873). Leave it open.
- **Bearings:** the southern quarter's buildings lie 25 degrees west of north, 5 degrees off the net of plots (part 294917): a check for ours.
- **West of the terrace** the ground radar gave only single spots without a plan (part 294885): no proof for or against our gardens.
- **Western and southern edge of the terrace:** a rampart on the west only from the north to the Apadana, then perhaps a parapet; on the south a modest wall without towers (part 294863, after Tilia 1969 and Mousavi 1992). **A heavy towered wall there would be wrong.**
- **Plane trees and cypresses** were planted in Fars in Achaemenid times (pollen of Lake Maharlou, 2020): cypress rows supported; plane trees are missing with us.
- **The mountain's beds** dip 40 to over 59 degrees on our flank and change within a short way; bare rock meets the plain's fine soil almost without scree (Geological Survey's summary, read 28 Dec 2026). M. Near the Gate the beds look like thick rounded ledges with dark hollows under them and thin platy beds between (picture of 2009): **shape, not painted bands.**
- **Wild plants by name:** wild almonds and cherry (*Prunus elaeagnifolia, microcarpa, eburnea*), *Rhamnus persica*, *Ephedra*, spurges were collected within 6 km (GBIF); wild pistachio, almonds and *Astragalus* are in the basin's list of 2019. M for today. That pistachio and almond stood on the slope in Achaemenid times is O.

Read on 28 Dec 2026, fourth join (rows in SOURCES.md, "From the source hunt"):
- **The net of plots** (Gondet 2011, part 294914, plate 24): the long lines, 20 degrees west of north, are mostly DOUBLE, about 5 m apart, 50 to 70 m from one pair to the next; he reads them, with caution, as two ditches edging a lane. Cross lines are 10 to 50 m apart. Cells from a little over 1,000 to 5,000 m2: plots, not a town. M for the lines, O for the lanes. **To change in `plain-plan.js`: strips of 50 to 70 m, a lane between double ditches, cross ditches closer and less even.** Against the lanes: the one long line that was dug held walls, not ditches (part 294918).
- **What the 13 trenches met** (part 294918): one canal about 80 cm wide, partly built, falling EAST, against the land; another dug in plain earth; square mud bricks of 33 cm, over them the stone footing of a second wall 1.8 m wide, with small earth walls going off east. No house. The ploughed layer holds Islamic pottery, so some lines may be later. M.
- **What was measured** (plate 24, seen): the fields north-west of the car park, a piece by Tol-e Jalyan, small pieces at Persepolis West. Nothing south of the avenue: our net there is ours alone.
- **Roads** (part 295075): no piece of the royal road is proved by digging. The quarries call for broad cart roads; he supposes one along the foot of Kuh-e Rahmat north of the terrace. O. Our way to the stair, 14 m wide, stays a guess.
- **Land and weather** (part 294809): half-dry about as now, near 300 mm of winter rain, perhaps drier; the rivers already deep in their beds; what grew wild cannot be said. Supports dry open ground beyond the gardens.
- **Even rows of trees:** the park at Sardis as Xenophon tells it (Oeconomicus 4.21): equal intervals, straight rows, right angles. O for Persepolis; the spacing stays a guess.
- **Houses by comparison:** Dahan-e Gholaman in Sistan, building 4: 22.20 x 15.60 m; building 6: a central hall with eight rooms round it (Davtalab 2021, pp. 27 f.). The size of ours fits; the plan with a court is ours. 900 km away: O.
- **Bagh-e Firuzi** (parts 294943, 294949, 294958, plate 28): low mounds on flat land; at Firuzi 5 four stone platforms of about 4 m on a line of 25 m, perhaps eight on 55 m, perhaps a square building of 40 m, works enclosing 20 ha that seem empty inside; date not certain. The diggers of Tol-e Ajori take it for a palace in a park (text of 2023): the two do not agree, claim neither.
- **The gate at Tol-e Ajori** (heritage institute's text, 2023): 29.06 x 39.07 m, walls 10.47 m, room 8.00 x 14.33 m; given up while the Achaemenids still reigned, then thrown down by an earthquake. In a scene of the finished terrace it need not stand whole. Today a mound 3 m high with trenches under a light roof.
- **Searched without result, 28 Dec 2026** (by a searcher: Persian and English web, the thesis's parts): planting pits or spacing of an Achaemenid orchard; a dug house of the town; breadth or surface of any road; seeds or charcoal from the plain; an Achaemenid kiln here; date of the north-western building.

#### Claims: the plain, the town, Bagh-e Firuzi
Table by a searcher, 28 Dec 2026; three rows drawn at random were checked against their source and held (long wall; the net up to the terrace; the open way). "Read" and "seen" are the searcher's words, "as above" = this file. Gondet = thesis of 2011, by part number.

| Claim | State | Grade | Source | Against it |
|---|---|---|---|---|
| Next to the terrace lay gardens, not houses | A | inferred by the surveyors | Paleopersepolis 2021 p. 53; ARTA 2018 p. 29; Dariosh II pp. 225-248 (as above) | radar at the terrace's foot found nothing for or against (Gondet 294885, as above); ours: say "inferred" |
| Straight lines at right angles, about 20 degrees west of north, divided the land north-west of the terrace | A | documented by magnetism | Gondet 294914, plate 24 (read, seen) | layers also Islamic: some lines may be later (294918, read) |
| Plots 60 to 80 m, one ditch between | A | guess | plain-plan.js | Gondet 294914: strips 50-70 m, on their long sides TWO ditches 5 m apart, probably a lane; cross ditches 10-50 m apart; cells 1,000-5,000 m2; ours: **wrong: narrow it, add lanes between double ditches** |
| The net ran right up to the terrace and south of the avenue | A | guess | - | plate 24: nothing measured there; ours: say so on the map |
| Canals and ditches held water | A | one dug ditch, one built canal: documented | Gondet 294918 (read); trenches 7, 8 (as above) | built one 80 cm wide, falling EAST; ours: our small ditches 0.84 m: right; larger 2.2 m, banks, depth: guess |
| The ditches drained shallow ground water | A | inferred by the surveyor | Gondet, Isimu, p. 98 (read by an earlier session) | ours: wet bottoms: see the table above |
| A long wall of packed mud stood about 600 m west | A | documented as a dug piece | trench 3 (as above); Gondet 294918 (read): square bricks of 33 cm, on them a stone footing 1.8 m wide, small walls going off east | two building phases, one line of the net; ours: height 2.3 m, length, straight course: guess; the small walls missing |
| Loose groups of houses from about 500 m on | A | places inferred from magnetism | ARTA 2018 p. 3 (as above); Gondet plate 24, pink patches (seen) | no house was met in 13 trenches (294918, read); ours: every single house: guess |
| Houses of one court with rooms on two or three sides, 12-21 x 11-19 m | A | guess by comparison | size fits building 4 at Dahan-e Gholaman, 22.2 x 15.6 m (Davtalab 2021, read in part) | there a hall in the middle, rooms all round; ours: say "by comparison" |
| Workshops and kilns 1 to 1.5 km west | A | area documented, our three kilns a guess | Gondet 294918 (read); Matin 2023 (searched) | the kiln dug is later than the Achaemenids; ours: say so in the label |
| Great building with a porticoed court, 450 m north-west | A | plan measured by magnetism, date inferred | as above | not dug; ours: heights, use: guess |
| Orchards near Persepolis, more than half pomegranate | A | documented for the kinds, inferred for these plots | PFa 33 in Henkelman and others 2023, pp. 234 f. (read by an earlier session) | kinds with "?" by the translators; ours: trees in the live scene may still be the older mixture: see the table above |
| Trees in even, straight rows | A | inferred by comparison | Xenophon, Oeconomicus 4.21 (read in translation), on Sardis | ours: spacing: guess |
| Cypresses along the way | A | inferred | pollen of Lake Maharlou 2020 (read by an earlier session); trees on the Apadana's stairs | ours: places: guess; plane trees missing |
| An open way 14 m wide led to the Great Stairway | A | guess | - | no road near Persepolis is proved by digging (Gondet 295075, read); ours: label "guess" |
| Dry grass and small fields beyond | A | guess, supported | climate about as now or drier: Gondet 294809 (read) | wild plants unknown (same); ours: crops: guess |
| A gate of glazed brick 3 km north-west, 29.06 x 39.07 m | A | documented | Askari Chaverdi, Callieri 2026 (read by an earlier session); heritage institute's text of 2023 at aftabnews.ir/fa/news/866183 (read) | given up still in Achaemenid times (same text); ours: not built: name on the map |
| A palace in a park at Firuzi 5 | A | supposed by the diggers | same text of 2023 (read) | survey: stone platforms, perhaps a square building of 40 m, works enclosing 20 ha; pottery very rare, date not certain (Gondet 294943, 294949, read); ours: not built; do not claim |
| A canal cut in the rock came along the mountain from Istakhr | A | documented to 1 km north of the terrace | Gondet 294992 (as above) | end unknown; ours: not built |
| Fields, tracks and low mounds in the plain | T | documented | Gondet plates 24, 28 (seen); satellite (as above) | ours: mounds of Firuzi, Tol-e Jalyan missing; Tol-e Ajori under a light roof |
| Woods of about 60 hectares west of the terrace, planted from 1961 | T | documented | history of the wood, 2022 (as above) | ours: each tree's place in its 5 m cell: ours |
| Star of fifty tent frames, 1971 | T | measured by us from the satellite and photographs | NOTES.md, "Today: the tent city and the woods" | ours: own searcher: garden-tents |

## The fortification round the Great Stairway
As built only, `stair-fort.js` (part `fort-stair`), 23 Dec 2026. "Report": the 1953 excavation report. T attested or drawn there, A ours. It is the least documented of the fortifications: nothing of it was found.

| Claim | Grade | Here |
|---|---|---|
| A wall of sun-dried bricks "once protected the stairway and the Terrace entrance as far as the adjoining Gate"; "now no trace" of it | T, p. 64 | complete state only; nothing today |
| About 10 m high over the edge of the stone | T, p. 64: the estimate of the report's architect | 10 m to the wall's top; merlons 1.3 m more |
| Its course: the inner faces in two steps on each side, from the gate's northern and southern walls out to 17.4 m behind the front; a passage about 21 m wide from the landing to the gate | T as a suggestion ("its details are problematical"), broken lines of fig. 21, the same on fig. 26 | those lines moved 6 m east and 0.7 m north onto our stair and gate; laid over the plan again they agree within 0.5 m |
| The outer faces on the edge of the stone: over the niche of the stair, over the terrace's front, whose step 5 m south of the niche it follows | A; the thickness (10 to 25 m) follows from it | the stone parapets there would stand inside it, so they are taken in |
| Where it ends, 8 m beyond the niche in the north and south | A: both figures break off there | cut square; the terrace's stone parapet goes on from it |
| How it met the gate | unknown (p. 64) | A: it runs plainly against the gate's walls and hides their niches there |
| The forecourt's size and outline | unknown (p. 64) | A: the passage of fig. 21, bare earth as before |
| Merlons, coping, loopholes (outward faces only, 2.2 to 3.6 m under the top) | A, as on the southern fortification | so |
| White plaster with runs under the coping and splashes at the foot | A, as on all walls outside | the gate's own plaster |
| Towers, rooms, a way up to its top | nothing known | none shown; its top cannot be reached on foot |

What follows: from the forecourt one gets onto the terrace only through the gate. In the opening view the gate's western doorway and both bulls stay free; the southern half of its western front, its southern front and most of the mountain are hidden.

## Today: the tent city and the woods
Read off the satellite at zoom 17 and 18, two aerial photographs of 1971, photographs of 1971, 2007, 2012 and 2017 and two papers (SOURCES.md, "The tent city and the woods"), 23 Dec 2026.

| Fact | Value | From |
|---|---|---|
| The middle of the star | a **fountain**, dry today: round basin of about 14.7 m radius, twelve panels, five round trees about it, a ring of grass to 23.6 m, a ring road to about 34 m. (We had a domed tent there: wrong) | satellite; 1971 from the air; the 2022 paper: "massive central fountain" |
| The tents | fifty, five avenues of ten in pairs; 13 m across, 3 m high at the wall; only their steel stands | 2022 paper; satellite; photographs |
| One frame | grey-white pipe with rust; a cap of eight spokes over two rings (about 4.2 and 3.1 m across, 5.3 and 5 m up); struts from the lower ring to four straight bars at the eaves; under each bar two raking legs; eaves ring 13 m across, about 3.5 m up, on thin posts; an open box frame at the back | proportions in the photographs of 2012 and 2017 against the 13 m |
| Floors | pale cement tiles about 0.4 m, many lost, a bare strip where inner walls stood; dead brush at the rims | 2017 |
| Tent of Honour | 34 m across; its brown steel frame (2007) at (-540, 245), behind a second roundabout with a small pool | 2022 paper; satellite (its spokes show); photograph of 2007; height A |
| Dining tent | 68 x 24 m; only its floor | 2022 paper; satellite |
| Club | 24.5 m across, in the south-west; only its floor here | 2022 paper; satellite |
| The woods | about 60 hectares; pines first, cypresses, ash; planted from autumn 1961, ten years before the tents; the closest wood about 13 hectares | 2022 history of the wood (Persian) |
| Where trees stand | tree cover in cells of 5 m, 100 x 149 (`woods-map.js`); about 5 700 trees, each one's place in its cell ours | satellite, zoom 17 |
| Eastern fortification's plastered wall | dull brown; beside its pale cap 0.64 as bright (ours was orange, 0.95) | treasury/cm/07 |

### The tents, the wood and the yard behind the museum, read again (28 Dec 2026)
Read on 29 Dec 2026, sixth join (rows in SOURCES.md, "From the source hunt"). F = the feast of October 1971, not built by us.
- **Tent of Honour, WRONG in ours:** its frame still stands (satellite of 20 June 2024: about 24 spokes to a small ring); the paper of 2022, p. 572, says only the smaller tents' frames survive: contradicted. A picture of April 2015 shows it: PALE GREY-WHITE, a flat cone cap on a double ring, thick STRAIGHT tubes down to one knee, there a ring of lattice posts and crosses.
  Ours is rust-brown with evenly curved girders. That this frame is the Tent of Honour's is inferred: no other great one is known.
- **A common frame, straight from the front** (students' project of 2024): paired legs crossing under a triangle's head, thin single posts, bundles of raking legs at the sides, four posts of an inner room behind; a raised floor of large broken slabs wider than the ring, a bed of grass let into it, shards about. The searcher's measure on it, about 10 %: eaves 3.7 to 4.1 m, tip 5.8 to 6.4 m
  (ours 3.45 m at the eaves: probably low). The frames are pale cream-white, little rust.
- **Round the star:** a wire fence between wood and tents (2024); shrubs taller than a person and knee-high dry grass (June 2012), green grass in spring; the north-western avenue one long pale slab on one half, cracked paving with grass on the other; the fountain's pale floor inside a DARK UPRIGHT RIM, dark round trees about it. A palm stands by a tent.
- **Trees:** by the terrace PINES (12,000 of two and three years planted along the first 4 km by early 1962), cypress and ash mostly on the 7 km beyond (history of the wood, 2023, pp. 35-44). Nearest trees 110 m from the terrace, 20 to 30 m from the southern ruins. Trunks bare for a third to a half, straight, red-brown inside the wood, bark in thick grey-brown plates, orange-red where broken off (2022);
  at the wood's edge crowns are full and reach low (2011); floor of rust-coloured needles, tall grass and reeds (2010); one broad-leaved tree in autumn yellow (2010). **Needles, not broad leaves.** More than 100 dead trees felled in early 2020, five-year-old pines promised; planting not confirmed.
- **Grey boxes in the wood:** movable toilets of autumn 2024; the heritage base wanted them stopped; whether they stand now is not known. A rusty brown sign "protected area, entry strictly forbidden" on a green iron fence (pictures of Dec 2024).
- **The "walled garden" south of the terrace is the visitors' yard behind the museum:** OpenStreetMap has a kiosk, a prayer room, a bookshop and drinking water there. Two satellite pictures (20 June 2024 and an older one, seen side by side): pale paving, a WHITE-ROOFED BUILDING in the north-west, tall dense trees all round.
  **Our pool of 11.6 x 8.6 m is most likely a tree:** the older picture shows a green crown and its shadow there. Middle, until somebody photographs it from the ground.
- **F:** living tents beige and royal blue, three hairdressers' tents, a heliport of 1,800 square metres in the south, dining tent 13 m high, fountain "with 1211 pumps and 400 projectors" (paper of 2022); lawns between the avenues inside the ring road, long red stands by the road (air picture of 1971).
- **Searched without result (28 Dec, by the searcher's list):** a ground picture of that yard; the fountain from near; an official plan with names; a drawing of a frame; any repair or decided plan.

#### Claims: the garden, the tent city, the woods
Table by a searcher, 28 Dec 2026; four rows drawn at random were checked and held (nothing Achaemenid stood, the wood's size and year, colour of the cloth by the paper, the frame's colour and form). The film of 1971 was not opened again. "Read" and "seen" mean by the searcher; "by us" is this project.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Nothing of this part stood in Achaemenid times | A | inferred | the tents are of 1971, the woods from 1961 (below) | what lay there then: claims/town.md | - |
| Fifty round tents in a star of five avenues, ten to an avenue | T, F | documented | paper of 2022, SAHANZ, pp. 562-572 (read); satellite of 20 June 2024 (seen); OpenStreetMap numbers 1-50 (read) | - | - |
| A tent was 13 m across and 3 m high at the wall | F | documented | the same paper (read) | - | whether 13 m is the ring or the feet is not said |
| Eaves ring 3.45 m up, tip about 6 m | T | measured by us from photos | NOTES.md, "Today: the tent city and the woods" | our find of a straight front picture (2024): eaves 3.7 to 4.1 m, tip 5.8 to 6.4 m, about 10 % | eaves probably too low |
| The frames stand, pale steel pipe with rust | T | documented by picture | Commons 2012 and 2017; student project pictures published 2024 (seen) | - | rust less, colour paler cream |
| Floors of pale tiles or slabs, many broken, grass between | T | documented by picture | Commons 2017; project picture 2024 (seen) | - | grass bed in the floor and shards missing |
| The middle is a dry fountain about 29 m across in twelve panels | T | measured by us from the satellite | NOTES.md, same section; drone picture (seen): pale floor, dark upright rim | - | rim's height, nozzles, pipes: guess; no near picture |
| The fountain had 1,211 pumps and 400 lamps | F | documented, second hand | paper of 2022 (read) | the number of pumps looks high; perhaps nozzles | not shown |
| The Tent of Honour was 34 m across, its ceiling 6 m | F | documented | paper of 2022 (read) | - | - |
| Its steel frame still stands | T | documented by picture | satellite of 20 June 2024 (seen: spokes); travel blog of April 2015 (seen) | paper of 2022, p. 572: only the smaller tents' frames survive | - |
| Its frame is rust-brown with evenly curved girders | T | colour from one picture of 2007; curve a guess | Commons, Persepolistent2007.jpg (by NOTES.md) | picture of 2015: pale grey-white, straight tubes with one knee and a ring of lattice posts | colour and shape to change |
| The dining tent was 68 x 24 m and 13 m high; only its floor is left | F, T | size documented; floor by satellite | paper of 2022 (read); NOTES.md | - | - |
| The club tent was 24.5 m across, beside a heliport of 1,800 square metres | F | documented | paper of 2022 (read) | - | frame and heliport not built |
| The cloth was beige and royal blue | F | documented | paper of 2022 (read); film of 1971 at 12:30 (seen) | - | not shown |
| A wire fence stands between wood and star | T | documented by picture | project picture published 2024 (seen) | its whole course: OpenStreetMap has three fence lines, not compared | missing |
| About 60 hectares of wood, planted from autumn 1961 | T | documented | history of the wood, Ganjine-ye Asnad 129, pp. 35-44 (read) | - | - |
| By the terrace the trees are pines; cypress and ash mostly along the road | T | documented for the planting | the same (read); pictures of 2010, 2011, 2024 (seen) | a broad-leaved tree and palms are seen too | palms and broad-leaved trees missing |
| Pines have bare trunks and high open crowns; at the wood's edge crowns reach lower | T | documented by picture | Commons 2010, 2011; project pictures 2024 (seen) | - | leaf shape wrong by the judges (SCORES.csv, 25 Dec); edge trees too bare |
| About 5,700 trees | T | measured by us: cover from the satellite | NOTES.md | - | each tree's place in its 5 m cell: guess |
| More than 100 dead trees were cut in 2020 and young pines promised | T | documented as announced | alef.ir, 2 March 2020 (read) | planting not confirmed | not shown |
| South of the terrace lies a walled garden | T | measured by us from the satellite | NOTES.md, PLAN.md part 10 | OpenStreetMap (read): kiosk, bookshop, prayer room and water there: the visitors' yard behind the museum | name and use wrong; white-roofed building missing |
| A pool of 11.6 x 8.6 m lies in its middle | T | guess | read off the satellite as a dark patch | an older satellite picture shows a green crown and its shadow at that place: probably a tree | probably wrong; a ground picture is needed |
| The yard's paving is sawn limestone slabs | T | guess | none; the satellite shows only a pale even surface | - | say "guess" |
| Grey box rooms among the pines are movable toilets of autumn 2024 | T | documented | hamshahrionline.ir/news/907900, Dec 2024 (read, seen) | building was to be stopped; whether they still stand is not known | not built |

## In the real place, not here yet
Counted on 23 Dec 2026 on the satellite picture (zoom 18 and 20), OpenStreetMap and the excavation report's plan of the whole terrace (fig. 21) laid over the scene: 82 places were missing or only stood in for. Most were built the same day
(PLAN.md, "Part 10"); each of the rest has its outline in `sitemap.js` with `built: false` or is named here.

Where | What | Why, source
---|---|---
Terrace, east | the moat behind the fortification with its retaining wall; towers 1, 2 and 7; the rock scarp in the north-east (8 m high on the report's contours) | they would cut the published slope of the tombs; the report, figs 21, 82. **Corrected 29 Dec 2026:** the moat was NOT a shallow ditch of 1.6 m (Gondet 2011, part 294865, took the top of the silt for its depth) but at least 3.7 m deep on the hill side, 6 to 9.5 m wide at the bottom: see "The eastern fortification"; so the slope of the tombs must be cut for it
Under the terrace | the drains but for one stretch of ninety metres (24 Dec 2026: about thirty openings, the open channel by the gate, the mouth are there) | the survey's plan is in `drain-plan.js` only as far as it is built
Southern plain | two or three more buildings further west (OpenStreetMap's outlines, marks in the grass) | no walls to trace
Mountain | how the wall came back down in the south: at the crest's southern end it turns sharply down for a short stretch and the drawing stops (excavator's key to the air picture of 1936, seen 28 Dec 2026); in 1929 the first excavator wrote that it came down to the terrace's south-eastern corner | build the turn; the rest down to the corner is O
West | the car park's far side, the ticket gates, the old heli pad, the club tent's frame (its floor is there), the sports and store buildings beyond the woods | not looked at closely
Small things | benches and boards one by one, the audio posts | photographs

Flagged built before and rebuilt since, because a stand-in is not built: the two courts, the north-west quarter, the Apadana's four towers and southern storerooms. Nothing that stood in the versions of 20 and 22 December is lost.

## The sun through the day (24 Dec 2026)
Site: 29.9352° N, 52.8916° E, Iran's time (UTC+3:30). Positions by `src/lib/sky/astro.js`.
- The day and hour nearest to the light the scene was composed in (bearing 220°, 32° up): 31 Jan 2027, 14:30. In late December the sun never comes there: at 32° it stands further south.
- Skyline from the middle of the terrace, from the elevation data (`demH`): 9 to 11° in the east (Kuh-e Rahmat), open in the west.
- Checked: direction of an Apadana column's shadow, measured on a picture from straight above, beside the sun's bearing + 180°:

| hour | shadow | sun + 180° |
|---|---|---|
| 08:30 | 303.9° | 304.0° |
| 10:00 | 321.6° | 321.8° |
| 12:00 | 357.7° | 356.2° |
| 14:30 | 39.4° | 39.7° |
| 16:00 | 57.0° | 57.1° |

## Flag of Iran (checked 23 Dec 2026)
No flag was seen in about 125 photographs of the site, on the satellite picture or in two web searches, so none is shown. A stepped white mast stands south of the great stairway in `lv-persepolis-stairs-of-all-nations-1.jpg` (undated, its top out of the frame; not made out on the satellite picture): it may be a flagpole. If a photograph shows a flag there, use `src/lib/flag.js`, today only.

## From the official sources
Read on 23 and 24 Dec 2026 (SOURCES.md, "Official sources"). M: measured, dug or seen there. O: an author's opinion. "Ours": our own choice or reading.

### Today, seen first
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Seats of the evening show (`show-stand.js`), taken for an empty roof before | a western block of eleven rows, 14.3 m long, an eastern one of nine, 10.4 m; rows 1.02 m apart, chairs about 0.53 m; three aisles; a flight at the western edge and one in the middle; the whole turned 6 degrees against the Army Road | M: satellite, round pictures from the air (06) and the ground | the step (18 cm), the rise of a row (30 cm), the frame below |
| Army Road's walk (`road-walk.js`) | planks across the way, about 4.9 m wide, 3.2 m for the last ten metres, a branch 12 m long toward the south-east; two drums and worked blocks beside it; boxes for lamps along the walls | M: the same; the base's page on the road | the boxes' distance (7 m, as the niches) |
| Horned parapet (`horned-parapet.js`) | great and small stones by turns, a cross-shaped slot with an arrow's barbs on the great, a slit on the small, dentils, a ledge, two horns each; eight along the south from the corner, about six along the west, then five broken ones. Set up again by the Italian restorers (paper of 1969, closed to us) | M: picture 17 from the air, one from the foot of the wall | size: great ones 1.8 m high with their horns. **Not in the complete state:** whose building and what time is not known to us |
| Great Stairway (`stair-today.js`) | planks on all four flights, boards on the landings and to the gate; panes along the top landing's edge in eight lengths and round the niche; two low glass cases and two boards on the bottom landing. Merlons stand again only on the lowest 7 to 8 m of the lower parapets (we had 19 m), and no row of them stands on the plaza (we had one) | M: picture 02 straight down, `entrance-staircase` | heights of panes and cases; the kiosk's place +-1 m |
| Glass house at the foot (`plaza-glass.js`) | 7.6 x 8.1 m, a low gable, four bays; panes on a pale kerb 34 m along the wall and 12 m out, white pillars at a gate in either short side; drums behind panes south of it | M: the same two | heights, what stands inside |
| Bank at the southern wall (`south-bank.js`) | earth thrown out in 1932-39 hid the wall's eastern half; cleared since 2017 | M: newsletters 6 p. 10, 15 p. 5; its present line: satellite | its height |

### Palace G and the southern plain
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Palace G, southern stair (`hadish-g.js`) | each wing at right angles to the front: five steps, a level stretch of 2.00 x 2.00 m, one step in the front's thickness, a landing, ten steps back along the front; 17 risers of 11.76 cm; passage 2.00 m; front 30.38 m, its ends sloping over 2.69 m with six merlons and a half; hall floor 2.3 m over the court | M for the blocks and the front, O for the whole: Yazdani 2012, pp. 169-171, figs 8-11 | two broad low steps that take up the 0.3 m between the court and the first rosettes; the outer parapet |
| Palace G, small stair (`hadish-g-stair.js`) | north-western corner, five steps, 2.00 m wide, to two mud-brick rooms; two free-standing bulls of life size with a pillar under the belly: a torso 3.80 m north of the steps, a piece 1.40 m east of the corner of Darius' palace | M: report p. 274 and figs 21, 47; 1957 report p. 70, pl. 37; Yazdani pp. 159, 171 | that both faced north; the rooms' height; the bulls' modelling (`beast-statues.js`) |
| Building A (`stores`; `south-portico.js`) | dug 1968-73, planned again 2018; porticoes of 2 x 14 and 2 x 8 columns; bases of black limestone 79 x 79 x 16 and 62 x 62 x 13 cm, cushion 6 cm; corridor right through; 30 rooms in seven suites in the east, 13 in the west; engaged half-columns on the eastern street, 20 cm deep, 1 m along the curve | M: newsletter 19, pp. 4-9; state report 2023, pp. 40 f. | shafts of wood (the diggers' opinion), all heights, which foundations still carry a base today. **The published plan's bar makes the building 8 % smaller than the satellite;** the satellite is followed |
| Walls of A, H and C | green plaster inside and outside, about 2 cm of mud with reed fluff; today not mended since 1973, rounded, with weeds | M: state report 2023, pp. 40, 45 | the shade of green |
| Dates | A early Darius I, the porticoes later in his reign; bases with Xerxes' name in F and H; C dug 1934 | O; M | which of our four is which letter: matched by place and size |
| Great hall (`pavilion`) | read as sixteen columns after Blundell 1892 until 24 Dec 2026 | superseded | see "From the library", building E |

## The drains
Read on 24 Dec 2026: the base's own survey (Univ. of Tehran journal 25/3, 2020, pp. 37-49, plan p. 41), the paper on the outlet (2006, pp. 65-72), the 1939 report p. 15, the newsletters 6, 10, 13 and 15. The survey's plan was laid on this model by four halls: the greatest difference 1.6 m; its main lines agree with the 1953 plan (fig. 21) within 1.5 m.

| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Way down (`drain-walk.js`) | twenty stone steps, each 1.75 m wide and 36 cm deep, in the garrison east of the Hundred Columns; open to visitors since March 2024 | M: 2020 p. 43; the base's news of 8 Farvardin 1403 | place after the satellite, 1.3 m north of its opening's southern edge (a landing by the wall); the 1953 plan draws it 4 m further north; depth 4 m (20 steps of about 20 cm) |
| The stretch to walk | tunnel under the garrison 1.15 m wide, 1.75 to 2.10 m high, roofed with slabs; sides with pick marks; strings of lamps today | M: 1939 report p. 15; newsletter 6 p. 11 and the base's gallery | ninety metres of it, closed with earth at both ends; every block; the lamps' distance |
| The net | main line 488 m, falls 7.17 m; eastern edge 184.9 m; Tachara-Hadish-G 242.5 m; inside 50 to 100 cm wide, 1.5 m high on average, up to 6 m deep | M: 2020 pp. 42-45 | not built. It does NOT fall evenly (below): our 1.47 % is wrong |
| Openings (`drain-openings.js`) | a rough slab with a square hole, a second with two lifting holes; places on the plan as red dots | M: newsletter 6 p. 11; 2020 fig. 3 | 34 of 40 shown, two moved by up to 3 m off a column's base; size of the holes (46 cm); the grates |
| Open channel by the gate | 85.3 m and two branches of 8 and 14.5 m, 30 to 100 cm deep, open today | M: 2020 p. 42; its line on the satellite | breadth 0.72 m; the slabs that bridge it as built |
| Mouth (`drain-mouth.js`) | under the last stone of the southern wall, a grating of three upright slits of 17 cm, 0.80 m wide, 0.70 m high; 7 m under today's yard | M: 2006 p. 70 | - |
| Pit there today | stepped, mud-plastered, fence of tubes, manhole | M: satellite, the base's photograph | depths (3 and 7 m). **We had taken its rim for "old stone walls of the yard"** |
| South-eastern corner as built | the terrace's wall juts out there in two steps, 32 m beyond the Treasury's line | M: 1953 plan, fig. 21 | its height that of the southern fortification; that mud brick stood on it all over |

Read on 28 Dec 2026 (rows in SOURCES.md, "From the source hunt"):
- **Mouth, outside** (Asadi 2019, pp. 149-172): the channel goes on south cut in the living rock for about 9 m, 5 m deep at the mouth and about 2 m at its end; then a stone channel 60 to 75 cm wide that bends west 23 m from the mouth; 35 to 40 m out two more, east to west, 45 and 50 cm wide. The digger thinks of a pond west of them (p. 157): his conclusion, not a find. M for the measures. Not built.
- **The Treasury had its own drains and its own mouth** (same, pp. 159-167): both start under the opening in room 82. The southern one runs 39 m, 1 to 1.30 m high, its floor 5.5 m lower at the end (8 degrees; his "10 to 15 degrees" does not agree), roof falling with the floor; it leaves by a SECOND mouth in the southern wall, lower than the main one: roof brought down in two steps to under a third, smooth stones, three upright stones making four slits (40 x 15 cm). Ash and charcoal from about 20 m on, up to 70 cm thick; he ties it to the fire of 330 BC. The eastern one turns south at a right angle after 8 to 10 m, is 1 m wide and 1.20 m high, then only about 60 cm wide with a floor 30 cm higher and a roof 25 cm lower; shut by one big block, never used. M. **The terrace has two mouths in the south, ours one.**
- **Before that second mouth** a later wall 3 m thick and about 18 m long stands against the terrace wall, coarser, blocks half dressed or re-used, its eastern end unfinished (pp. 166 f.). M. Not built.
- **Today** (same): the diggers' spoil south of the terrace is 150 x 100 m and over 5 m high.
- **The drain by the Unfinished Gate** (digger's words, 2017; a picture of 2020): about 6 m high, cut whole in the rock, rough and irregular, no blocks. Our 1.75 to 2.10 m with laid blocks holds for the garrison's stretch only: **do not carry it on to the gate's drain.**

Read on 28 Dec 2026, fourth join (Report = Schmidt, OIP 68, 1953; survey = Univ. of Tehran journal 25/3, 2020):
- **Falls** (survey, table 2): level runs, steps and humps, no even slope; the main line lies level for about 200 m (metres 194 to 397). Under the garrison the floor falls only 10 cm in about 20 m (Report p. 210). **To change: 0.5 % on the stretch we show, not 1.47 %.** By the Tachara two steps of 27 and 43 cm in 11.63 m. M.
- **Three kinds of wall** (survey pp. 43, 45, photographs seen): Darius's lines upright and finely smoothed in the living rock, some with a narrow runnel in the floor; the Hadish's roughly dressed; others laid of blocks, dry. The garrison's: cut in bedrock, "smoothed but not so well finished", roof of large rough slabs (Report p. 210). **Ours has too many laid blocks there;** roof slabs lie at uneven heights; the lamps are bulbs on a loose cable. M.
- **Rain from the roofs** came down inside the walls: stones of about 1 m2, 25 to 40 cm thick, with one or two holes (survey p. 45; "lead between" is quoted there from another author). In the Apadana's southern wall a capstone 2.05 x 1.20 x 0.50 m with two holes of 32 cm square (Report p. 77); brick set in bitumen fallen from the roof in its eastern portico and in harem room 2 (pp. 80 f., 261); at least five channels in the edge of the Hadish's balcony (p. 261). M. Nothing of it built; our hole of 46 cm stays a guess.
- **Court south of the Apadana** (Report pp. 76 f.): one covered drain 67 cm wide, about 1.65 m deep; in the eastern half careless open runnels 10 to 35 cm wide, up to 18 cm deep, to a surface drain along Palace G's northern and eastern walls, which had square cover slabs. M. Not built.
- **One plan or growth: disputed.** Herzfeld and Asadi 2019 (p. 164): the whole net planned before the palaces; Schmidt (p. 210) rejects it. Name both. A western outlet is only thought possible (survey p. 44): do not build it.
- **The dead in the drains** (words of the diggers, not published): about 20 people in six seasons, by the Tachara and the Unfinished Gate. The digger gives dates about 330 BC and some about 180 BC; the anthropologist takes all for the time of Alexander. O.
- **Today:** the drains still carry off the rain (100 mm in two days, March 2025).
- **Searched without result, 28 Dec 2026** (by a searcher: Persian news, Commons, Flickr, Livius, journals): a section of the main line, a plan newer than 2020, the northern end of the drain by the Unfinished Gate, sharp pictures of the visitors' way since 2024, whether the channel by the Gate of All Nations was covered all along.

#### Claims: the drains
Table by a searcher, 28 Dec 2026; three rows drawn at random were checked against their source and held (the cutting outside the mouth; the drain by the Unfinished Gate; the pit today). "Read" and "seen" are the searcher's words. Outlet 2006 = Iranian Journal of Archaeology and History 21/1.

| Claim | State | Grade | Source | Against it |
|---|---|---|---|---|
| A net of drains cut in the rock, in parts built of blocks, runs under the palaces | A, T | documented | Report p. 210 (read); Survey pp. 41-45 (read) | ours: only about 90 m of it can be walked |
| Its main line is 488 m long and falls 7.17 m | A, T | documented | Survey p. 42 (read) | ours: not built |
| It falls evenly, 1.47 % | A, T | guess (7.17 m spread over 488 m, in `drain-plan.js`) | - | Survey table 2 (seen): level runs, steps, humps; Report p. 210 (read): about 10 cm on 20 m under the garrison; ours: WRONG on the stretch we show: about 0.5 % |
| The stretch under the garrison is 1.15 m wide and 1.75 to 2.10 m high | A, T | documented | Report p. 210 (read); NOTES.md names the 1939 report p. 15 | - |
| Its walls are pick-marked rock with laid blocks | A, T | measured by us from photos, blocks a guess | newsletter 6 p. 11 (NOTES.md) | Report p. 210 (read): cut in bedrock, "smoothed but not so well finished"; Survey table 4 (seen): even coarse dents, few joints; ours: walls too soft and too much block; roof slabs should lie at uneven heights |
| Drains of Darius's palace are finely smoothed, with a runnel in the floor | A, T | documented | Survey pp. 43, 45, fig. 7 (read, seen) | ours: not built |
| Twenty stone steps, 1.75 m wide and 36 cm deep, lead down east of the Hundred Columns | A, T | documented | Survey p. 43 after Sami (read); picture in table 4 (seen) | ours: depth of 4 m is ours (20 steps of about 20 cm); big pale blocks at the top not checked in ours |
| The steps served those who cleaned the drains, perhaps water-carriers | A | inferred, the digger's view | Report p. 210 (read) | - |
| The way down has been open to visitors since March 2024 | T | documented | base's news of 8 Farvardin 1403 (NOTES.md); Entekhab, same day (read) | ours: how far one may go is not known to us |
| Lamps hang in a string along the tunnel | T | measured by us from photos | base's gallery (NOTES.md); Survey table 4 (seen): single bulbs on a loose cable, in line EC | ours: their distance of 4.2 m is a guess |
| About forty openings led down from the floors; 34 are shown | A, T | documented for the places | Survey fig. 3 (NOTES.md) | ours: hole of 46 cm a guess; the Report's roof drains have 30 to 32 cm (p. 77, read) |
| Rain from the roofs came down shafts inside the walls | A | documented | Report pp. 77, 80 f., 210, 261 (read); Survey p. 45, fig. 9 (read, seen) | ours: not built: no shaft, no capstone |
| The shafts were of baked brick laid in bitumen above, on pierced stones below | A | inferred from finds | bricks: Report pp. 80 f., 261 (read); stones: p. 77 (read) and Survey p. 45 | Survey p. 45 after Zare 2005: stones all the way up, lead between; source named, not opened by us |
| An open channel of 85.3 m with branches of 8 and 14.5 m runs by the Gate of All Nations, 30 to 100 cm deep | T | documented | Survey p. 42 (read) | ours: breadth of 0.72 m a guess |
| It was bridged with slabs where the way from the gate crosses | A | guess | - ; Survey fig. 5 (seen, small) shows a stone lid at one place | ours: whether it was covered all along is open |
| The main drain leaves under the last stone of the southern wall through three upright slits, 0.80 m wide, 0.70 m high | A, T | documented | Outlet 2006 p. 70 (NOTES.md); picture there | - |
| Outside, the water ran in a cutting in the rock, 9 m long, 0.80 m wide, 5 m deep at first, then in a stone channel turning west at 23 m | A | documented | Asadi 2016, 2019 (read) | ours: WRONG in ours: a short dark strip on a raised apron |
| Then it filled a seasonal pond | A | inferred, the digger's view | Asadi 2019 p. 157 (NOTES.md) | ours: not built; call it an opinion |
| The Treasury had its own drain, 39 m long, falling 5.5 m, with a second, lower mouth of four slits in the southern wall | A, T | documented | Asadi 2019 pp. 159-165 (read) | ours: MISSING: ours has one mouth |
| Ash of the great fire lies in that drain, up to 70 cm thick | T | documented for the ash, inferred for the fire | Asadi 2019 pp. 164 f. (read) | ours: not shown |
| The drain by the Unfinished Gate is about 6 m high, all rough rock, no blocks | A, T | documented | digger's words 2017, picture 2020 (words read again) | ours: not built |
| The whole net was planned before the palaces | A | disputed | for: Herzfeld (in the Survey p. 47, read; his book not opened by us), Asadi 2019 p. 164 (read); against: Report p. 210 (read) | see left; ours: name both views |
| About twenty skeletons lay in the drains; dates about 330 BC and some about 180 BC | T | documented as the digger's words, not published | ILNA 9 Dec 2023 (read) | ours: not shown |
| The pit at the mouth is stepped and mud-plastered, with a fence of tubes | T | measured by us from photos | satellite, base's photograph (NOTES.md) | ours: depths of 3 and 7 m |
| The drains still carry off the rain | T | documented as the director's words | Tehran Times, 9 March 2025 (read) | same page: water ran down the stairs too |

## The court on the southern plain
Read on 24 Dec 2026: the 1953 report p. 55 with figs 14 (plan 1:400, levels) and 15 (elevations 1:100), surveyed by Bergner in 1934 for Herzfeld; the 1957 report pp. 69 f., pls 36 and 37. The plan was laid on this model by building C's columns; the satellite shows the court's southern wall, all four stairs and the eastern edge, which decide where the two differ (by up to 2 m: the plan's own bar makes everything 4 % smaller).

| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Court (`south-court.js`) | about 27 x 36 m and a strip of 14 x 3.7 m before building C's southern side; floor at +0.02 to +0.19, the floors round it +0.54 to +0.66 | M: fig. 14, text ("40-50 cm. below") | one depth, 46 cm, everywhere |
| Southern edge | a course of dressed blocks, on it slabs about 0.42 m high and 0.34 m thick, on them four-stepped merlons with blind slots, 0.54 m apart | M: fig. 15 A, B | how much stands today is drawn at random; known since 28 Dec 2026, see below the table |
| Stairs | A 1.68 m wide, 4 steps; B 3.06 m, 6 steps; C and D about 2.0 and 2.6 m, 5 steps; merlons going down on both cheeks | M: fig. 15 (C, D: views, widths off fig. 14) | treads 36 to 37.5 cm |
| Beasts by stair B | two slabs 0.60 x 1.55 m at its foot with the marks of hoofs, facing the court; a torso, "ibex(?)" | M: fig. 15 B; 1957 p. 70, pl. 37 A | that both were ibexes; heads and horns. The second beast, found by Tajvidi (p. 119, figs 69, 70): white stone like Pasargadae's, once fixed to a thin slab, a pair with the first; smooth trunk without head and legs. He says only "animal" |
| Leopards | two, lying, polished grey stone, at the southern side of building C's eastern portico; block about 0.54 m long as preserved | M: 1957 p. 70, pls 36 D-E; ISAC PS-139a | the exact places, the heads |
| Eastern and northern edge | walls of neighbouring buildings, partly dug | fig. 14 | plain green-plastered walls 3.4 m high |

**The southern parapet today** (28 Dec 2026; M that these pieces stand: pictures of 26 May 2024 and one undated, both opened; places by the searcher off the pictures, 0.3 m, terrace x from west to east, to be laid on the satellite before building). In front of building C: slab 60.8 to 67.9 with worn merlons; stair A open 67.9 to 69.7 (ours lies 0.8 m further west); slab to 73.8.
Before the court: slab 76.2 to 79.6 with three merlons; slab 82.7 to 85.0 with one; stair B open; slab 87.8 to 89.0 with one; slab 89.5 to 91.3 with three; slab 91.9 to 101.2 with a broken one at its western end, then bare, then a row of twelve from 93.5 to 99.5, some worn flat. The slabs' tops are rounded, ochre, cracked at the joints; merlons paler with a sunk double-framed slot; thorn at the foot. A big rough block lies south of it.
The court's northern side is a bare earth bank with A's walls on top, a trodden path leads to stair B, the eastern edge is a low pale line in scrub.

**Building A, more** (28 Dec 2026): which foundations carry a base today, counted on the air picture of 2018 by the shadow (from the west): northern portico, northern row nos. 7, 9, 13, southern row 4, 5; southern portico, northern row 1, 4 to 8, southern row 1; five and seven as the text says (sure in the south, fair in the north). `south-portico.js` puts them elsewhere: **to change.**
Walls: bricks 33 x 33 x 9 to 11 cm in mud joints of 5 to 7 cm, between some courses a layer of rammed mud of about 30 cm; the western part all rammed mud; the eastern wall with the half-columns is bare and crumbling today (Morovatipour and Fadaei 2023, pp. 40 f., fig. 8). The other walls' rounded coat is the repair of 1968-73, since worn.

**The stone pool** (28 Dec 2026): a great reservoir built of stone between the southernmost buildings and the unfinished tomb, very probably part of the drains (Gondet 2011, parts 294869, 294874): M that it was dug, its use O. On the satellite an earth-filled square of about 25 m, turned like the terrace, near x -70, z 775 (+-8 m, searcher's measure). Depth and stones: not found. Not built, not on our map.

#### Claims: building A, the sunk court, the stone pool
Table by a searcher, 28 Dec 2026; rows drawn at random were checked against their source: the benches (Tajvidi p. 94) and the two porticoes (newsletter picture) held; the merlons' form was seen on pl. 37 A, their 0.54 m rests on our own earlier reading of the 1953 report's fig. 15. 1953 = Schmidt, *Persepolis* I; 1957 = *Persepolis* II; NL 19 = newsletter 19 of the site's base. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Building A was dug in 1968-73 and again in 2018 | A, T | documented | Morovatipour and Fadaei 2023, pp. 38 f. (read); NL 19 pp. 4-9 | - | - |
| It has a northern portico of 2 x 14 and a southern of 2 x 8 columns, a corridor right through | A, T | documented | NL 19 p. 6, air picture (seen) | - | - |
| The bases are black limestone in two steps, 79 and 62 cm square, under a 6 cm cushion | A, T | documented | NL 19 pp. 4-9 | Tajvidi p. 95: 80 and 64 cm | - |
| Five bases stand in the north, seven in the south | T | documented; which ones: measured by us from photos | NL 19 text and picture p. 6 (seen) | - | ours stand on other foundations |
| Shafts and capitals were of wood | A | inferred: none found (the diggers' opinion) | NL 19 | - | form of the capitals: guess |
| The building is 4.6 m high with a flat roof | A | guess | - | Tajvidi pp. 150-152: narrow rooms vaulted inside | say so on the page |
| Walls of raw brick, plastered green inside and out, about 2 cm | A | documented | Morovatipour and Fadaei 2023, p. 40 (read) | - | the shade of green is a guess; western part is of rammed mud, not brick |
| Half-columns stand along the wall of the eastern street | A, T | documented | NL 19; 2023 paper fig. 8 (seen) | - | T: the real ones are bare, broken brick; their colours unknown |
| Mud-brick benches run round both porticoes | A | documented | Tajvidi p. 94 | - | height and depth guess |
| Building A is early Darius I | A | an opinion | NL 19 | Tajvidi p. 77: Xerxes | both must stand |
| Today's walls are low, with rounded coated backs, the coat of about 1973, not mended since | T | documented | Tajvidi fig. 75 (seen); 2023 paper p. 40 (read); pictures of 2024 (seen) | - | ours too even; grass on top, falls and bare places missing |
| The court is about 27 x 36 m, its floor 40-50 cm under the floors round it | A, T | documented | 1953 p. 55, fig. 14 | the plan's bar is 4 % off the satellite | one depth everywhere |
| Four small stairs lead down; the southern one, B, is the widest, 3.06 m | A, T | documented | 1953 figs 14, 15; Tajvidi p. 119 (read) | - | T: stair A stands about 0.8 m further east by our measure |
| A stone parapet with four-stepped merlons, 0.54 m apart, edges the court in the south | A | documented | 1953 fig. 15; 1957 pl. 37 A (seen) | - | - |
| Parts of the parapet stand today: long slabs and some two dozen merlons or more | T | measured by us from photos | Mehr 26 May 2024; Faradeed 281490 (both seen) | - | ours draws them at random |
| Two beasts stood as a pair before stair B, facing it | A | documented | 1957 p. 70, pl. 37 A (plate seen); Tajvidi p. 119, figs 69, 70 (read) | - | - |
| They were ibexes with horns | A | inferred by comparison | 1957 pl. 37 A caption "Ibex(?)", pl. 36 C another ibex with its head (seen) | Tajvidi says only "animal" | horns, heads, lower legs are ours |
| They were of white stone like that of Pasargadae | A | documented | Tajvidi p. 119 (read) | - | check our stone's shade |
| Two lying leopards of grey polished stone belong to building C's eastern portico | A | documented; exact places guess | 1957 p. 70, pls 36 D-E, caption "feline (leopard?)" (plate seen) | the kind is doubted by the caption itself | - |
| Plain green walls 3.4 m high close the court in the north and east | A | guess after partly dug walls | 1953 fig. 14 | - | - |
| Hall C and its court were a fire temple or stood for Anahita | A | an opinion | 1953 text on Herzfeld (read in passing); Tajvidi pp. 127-130 | the two disagree | not to be stated as fact |
| A great stone-built pool lies south of the buildings, west of the unfinished tomb | A, T | documented | Gondet 2011, § text and pl. 19 (read, seen); satellite (seen) | - | missing in ours; about 25 x 24 m; depth unknown |
| The pool gathered the rain of the royal quarter | A | an opinion | Gondet 2011 ("tres probablement") (read) | - | - |

## The capitals with human heads
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Northern portico of the Hundred Columns | its sixteen capitals ended in double man-bulls, the hall's hundred in double bulls | the 1939 report p. 93 and the 1953 report p. 131 agree; "shattered fragments ... suggest" is the later one's word: likely, not proven | `manbull-capital.js`; the crown and beard of the Gate's colossi, smaller; the locks as knobs |
| Tripylon | hall's four and the porticoes' four "were alike" | 1953 p. 111 ("we may guess") | the courtyard porches' four small ones carry plain bulls: **wrong**, the report p. 121 names horned lions (see "The Tripylon") |
| Proportion | height over the foot 2.3 times the saddle's | drawing ISAC P 60499, 1:40 (looked at, measured for height only) | - |
| Beams | - | - | two high over the man-bulls, so that the crowns stand clear of the joists; in the Tripylon and the Hadish the beasts now look north and south, across the beams they carry (they stood along them, the beam through their necks: wrong) |

## The Treasury, room by room
After the 1957 report, pp. 5-7, 53-137 (rooms by its numbers; `treasury-stores.js`, `treasury-goods.js`, `treasury-statues.js`). The room of each thing is M; its spot within the room, how it was kept and how many are ours, but where the table says more.

| Room | Found | Page | Shown |
|---|---|---|---|
| 38 | nearly 300 mortars, pestles and plates of green chert; bronze pedestal of three lions, paws let into the red floor near the northern wall, socket about 6 cm | 53-55, 69, 102, pl. 33 | mortars, piles of plates, trays; the lions there |
| 41 | stone tableware; a bench of mud brick along the southern wall and the southern HALF of the eastern, on average 67 cm high and 90 cm wide | 81; 1939 report p. 54; 1953 report p. 178 | shelves of it; the bench, 12 m of it in the east: **too small, ours is 0.42 and 0.55 m in section** (to change) |
| 31 | marble statue of a seated Greek woman, broken in two | 66 | whole, at the corridor's northern end; pose ours |
| 33 | 656 tablets; a weight of 4.93 kg | 5, 105 f. | two heaps, shelves, the weight |
| 34, 39 | stacks of arrows (34: about 800 bronze, 132 iron heads; 39: about 1,000) | 97-99 | tied stacks on low racks |
| 43, 44, 50 | scale armour in 43, arms; bronze mortar in 50 | 97 | coats of scales, spears, arrows |
| 40 | bridle bits, short sword, seven bronze pulley wheels on iron pins, three broad irons for digging, a beam of 18 x 24 cm | 94-103 | a bench with them, the beam |
| 11, 45, 47, 56 | bundles closed with clay labels | 6 f. | corded bundles with a lump of clay, no seal's picture |
| 86; 3 | seven bronze tubes with wood in them; a weight of 9.95 kg | 103, 106 | both |
| all | only six clay pots | 96 | none now (we had jars in ten rooms) |
| harem | pegs of blue composition, heads about 11 cm | 50, 74 | `harem-pegs.js`: a row high on the main rooms' walls; that they adorned walls is a guess of the report (O) |

Not shown: the sinkings for pairs of statues in porticoes 18 and 20 (p. 69), the ivory leaves of room 83, the hoard of inlay in 63, gold rosettes and lions of stair 49 (too small to see on shelves).

### The Treasury, read again (29 Dec 2026)
Read on 29 Dec 2026, eighth join: Report = Schmidt, OIP 68, 1953; Report 2 = OIP 69, 1957; pages by the running heads of the scan's text, so give or take one. Pictures in SOURCES.md, "From the source hunt".
- **Bench of hall 41** (p. 178): 67 cm high, 90 cm wide on average, bricks 33 x 33 x 10 cm, greenish-grey coat; for goods, not for sitting. The niches behind it on the south are filled to their floors, about 35 cm; the piers' slots filled and plastered over. At the door to corridor 31 its end is lowered to 16 cm and 15 cm wider. The red floor runs on under it.
- **Floor of hall 41:** a patched strip of a DARKER red crosses the hall from the doorway of corridor 31 to that of room 56, the way most walked. Four entrances, one in each wall; only that to 31 has a stone sill; the northern one has no door; the southern one's floor falls 12 cm toward room 58.
- **How goods stood** (pp. 178 f.): not told; "no clues" whether furniture, cloth, shelves or boxes. Of 99 bases eight stayed whole, seven of them in one bent line (D1, D2, E2, F2, G2, G3, G4): free of things that burn, which filled much of the hall. That this line was a lane is inferred. Many broken vessels lay in the north-eastern corner and in corridor 31 by the door, thrown there in the sack. No lamp was found anywhere on the terrace: "torches or the like".
- **Marks of posts** (pp. 191, 196): room 89 five round holes 8-17 cm wide, 1-7 cm deep, three at the southern wall, two 1.08 and 0.95 m out; room 87 two of about 15 cm, 12 cm deep, 1.08 m out, one of 10 cm at the wall. Shelves, or props under a sagging roof: open. The only measure there is for our shelves.
- **Show places** (pp. 178, 195): five alcoves in the south of hall 73, 2 m wide and 3.10 m deep, and five niches left open in the southern wall of hall 41, "perhaps" for the best pieces.
- **Over room 33 perhaps an upper room** (p. 158; Report 2 pp. 5 f.): tablets and labels had fallen from high up across room 34 into hall 38; two pieces of wall without marks of fire lay on the burnt floor. High shelves are the other possibility. "Possibly" also hall 73; nowhere else.
- **Lion pedestal of hall 38** (p. 182): near the northern wall, about 4 m east of the doorway to room 46; a bronze paw 6 m south of it: at least one more such thing stood there.
- **Lost pairs of statues** (p. 171): sinkings beside the northern doorway of portico 18, about 1.40 x 0.50 and 1.50 x 0.65 m, 2-3 cm deep, without red (the floor was laid after the statues); beside the western doorway of portico 20 0.95 x 0.65 m, 0.5 cm deep, red like the floor. Leopards or mastiffs, in 18 perhaps ibexes or bulls: opinion only.
- **Light and height** (pp. 158, 186 f.): no window found though walls stood 2-3 m; light under the eaves is "postulated", "dim at best", from the lower roofs of the narrow rooms all round, of corridors 31 and 69, of the row 60 to 88 and of the porticoes; rooms under low roofs perhaps wholly dark. Stair 49 reaches a roof at 7.67 m, ramp 25 one at 7.81 m; 10.06 and 10.56 m only "theoretically possible" with an outer wall of about 11 m, itself an estimate. Our 7.7 m stands; our 10.3 m for the great halls has no find behind it.
- **The two audience reliefs:** no paint was found on them (p. 171). Today (T): the eastern one in its mud-walled housing has lost the towel-bearer's shoulder and side, most of the weapon-bearer and the feet of the last guards; the losses are filled smooth in buff against blue-grey stone; white and black streaks run down behind the prince (2019); the same losses in 2009, when long dark runs of water stained the wall behind. The southern one in the capital's museum is dark brown and polished, with thin pale veins, a step missing at its upper left.
- **Walls today:** rounded caps of uneven width and height, slumped ends, broken corners; the great halls' floors bare, grass along the walls' feet and over the floors of some smaller rooms (two small pictures, year not given).
- **Rain:** in July 2012 the Treasury flooded most of the whole terrace; in October 2014, with the old drains open, no more for two years (two newspapers).
- **Searched without result, 29 Dec 2026** (by the searcher: both Reports by word, a few searches in Persian and English, Commons): the outer wall's top, merlons or paint; a wooden capital; near pictures after 2019; when and why the reliefs were moved from the Apadana; a pattern for the inlays of room 63 (Report 2: could not be determined). Fewer than three searches for some of these.

**More on the Treasury** (Report, text read; tenth join, 29 Dec 2026). A:
- **Roof beams of two sizes** in room 40: 18 x 24 cm and 14 x 18 cm, squared ends, scorched (p. 185). We noted only the first.
- **Roof drains:** large pierced capstones over the ends of the canals under the walls; scorched patches and charcoal above one of them suggest that the shaft was lined with wood (p. 162).
- **Room 83:** a few small bits of painted plaster, red and blue: "may be remnants of a mural, perhaps a frieze", or of an object, a shaft or the doorway (p. 193). The only hint of painted walls away from doorways: **no figures on our walls**, at most a narrow band in this one room, marked as a guess.

#### Claims: the Treasury
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (outer wall's height, eastern relief, goods room by room, outer face). "Read" and "seen" mean by the searcher; "ours" is this project; the running scene was not looked at, only its records and files.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| 133.90 by 77.60 m outside, about 75 rooms, two courts | A, T | documented | Report p. 157, fig. 65 (NOTES.md, PLAN.md; not opened today) | - | its place on the terrace only to ±2 m |
| Shown in its third form, western part razed | A | documented | Report p. 178 (read), pp. 42, 200 (NOTES.md) | - | - |
| Roof of the lower rooms at 7.7 m | A | documented for the stair, inferred for the rooms | Report pp. 186 f.: 7.67 m at stair 49 (read) | - | - |
| Great halls' roofs at 10.3 m | A | guess | - ; Report p. 187 has 10.06 or 10.56 m as "theoretically possible" (read) | column height "unknown", same report p. 161 (read) | say "guess" |
| Light through openings under the eaves | A | inferred | Report p. 158, "postulated" (read) | no window or shutter found | rooms under low roofs perhaps wholly dark: ours not checked |
| Outer wall about 11 m high, with parapet and merlons | A | guess | an estimate, Report pp. 159, 187 (read in part) | no top was found | say "guess" |
| Outer face: piers, recesses, stepped niches, slots | A | documented | Report pp. 158 f., fig. 69 (PLAN.md) | - | - |
| Greenish-grey plaster on all walls | A | documented; tone is ours | Report p. 159; portico walls p. 171 (read) | white floor in court 17 only | - |
| Brown-red floors | A | documented | Report pp. 171, 178, 186 (read) | stair room 48 has none (p. 186, read) | darker patched strip across hall 41 missing |
| Hall 41 with 99 columns, before that 121; hall 73 with 20 | A, T | documented | Report pp. 178, 195 (read) | - | - |
| Wooden shafts in painted plaster shells: lozenges, scrolls in blue, white, red | A | documented for halls 38 and 41 | Report pp. 160 f., 178 (read in part) | in hall 73 only "a possibility" (p. 195, read) | the pattern repeats exactly on every column (SCORES.csv) |
| Two-fan brackets as capitals | A | guess | after the harem's restorers | no wooden capital found | - |
| Bench of mud brick in hall 41 | A | documented | Report p. 178: 0.67 m high, 0.90 m wide, southern wall and southern half of the eastern (read) | - | WRONG in ours: too small in section |
| Goods on shelves and racks in rows | A | guess | Report p. 179: "no clues" whether shelves or boxes (read) | whole bases show one bent free lane through a full hall 41 | post holes in rooms 87, 89 give the only measure |
| 656 tablets in room 33 | A | documented | Report 2 p. 5 (NOTES.md; passage on the finding read) | many fell from an upper room or high shelves (read) | upper room over 33 missing in our records |
| Stone tableware in 41, green chert in 38, arrows in 34 and 39, armour in 43 | A | documented for the room, spot is ours | Report 2 pp. 53-55, 81, 97-99 (NOTES.md); Report pp. 179, 182 (read) | chert perhaps of Artaxerxes I or Darius II, later than Xerxes (Report p. 182, read): no conflict with 330 BC | - |
| Three bronze lions in hall 38 | A | documented | Report p. 182: near the northern wall, 4 m east of the door to 46 (read) | - | check the spot |
| Two audience reliefs on the east wall of portico 18 and the south wall of portico 21, northern court | A | documented | Report p. 171 (read in part), pls 119-123 (PLAN.md); eastern one seen, picture of 2019 | first made for the Apadana's stairs: Livius (read); Tilia 1972: source named, not opened by us | - |
| Reliefs left as bare stone | A | documented as a negative | Report p. 171: no pigment found (read) | "may have been planned in color", same page | - |
| The enthroned king named by no name | A, T | documented dispute | Report p. 169: Darius (about.js); Livius: others say Xerxes (read) | - | - |
| Lost pairs of statues at the doors of 18 and 20 | A | documented for place and size | Report p. 171 (read) | which animals: opinion only | MISSING: sinkings not shown |
| Eastern relief broken behind the throne, in a mud-walled housing | T | measured by us from photos | Commons, Khazane.jpg 2019, Takhtejamshid_1174.jpg 2009 (seen) | - | rain streaks on the housing's wall; losses filled in buff |
| Footings half a metre high with rounded caps | T | documented | Report p. 158, note 26 (about.js); pictures of Livius (seen) | - | caps too smooth and even; ends slump, corners break |
| Treasury's own drain and mouth | A, T | documented | Asadi 2019, pp. 159-165 (NOTES.md; read by the drains' searcher) | - | MISSING in ours |
| Pools between the footings after rain | T | documented until 2012, ended by 2014 | Hamshahri 14 July 2012, Jam-e Jam 9 Oct 2014 (read) | - | - |

## The museum today
**Shafts, 28 Dec 2026:** sixteen flat sides, measured on a picture of 2015 (widest face 0.196 of the width); our round ones (`harem-column.js`) are **wrong for today**. Most bell bases in hall and portico are casts of concrete (Report p. 256, note 17), so all alike. Cases stood on dark red posts in 2007, on dark blocks in 2015; eaves flaking in 2024. An extension of 400 square metres was announced for autumn 2025; not proved open.

Added on 28 Dec 2026: **which walls differ from the dug plan** (thesis, Politecnico di Torino, p. 120, two plans without scale): of the six small four-column halls behind the museum hall only one, next to it on one side, keeps its columns and its narrow back room; in the other five the wall to the back room is gone and there are no columns. Cross walls in the long side corridors are gone, windows were broken through the outer walls. M for the arrangement. The offices have left the building and a new layout is begun (January 2025): ours is the state before.

The base's own round pictures of the museum (`tour-ground/Persepolis-Museum-*`, 59 of them, date not given), read by eye.

| Thing | Seen | Ours |
|---|---|---|
| Side corridors (`museum-show.js`) | show walls of dark blue cloth on a white foot, white wall above, small lit cases let into them, polished red floor, red joists | 0.4 and 2.3 m, a case each 1.55 m; which piece lies where |
| Way round | from the hall through both side doors, along the corridors, out through the southern corridor | the openings cut between the old rooms: 1.75 m wide, place ±1 m |
| Southern corridor | the same blue, white boards of photographs, white ceiling with strips of light | the boards carry grey fields only |
| Hall and portico | red columns on grey bells, red beams, white walls, mirror-like red floor | floor redder than before |
| Pieces (`museum-small-finds.js`) | newsletter 3, p. 19: red bowl 15 x 5 cm; bronze woman 5.9 cm; black bowl on three lion's legs 12 cm; glazed brick 20 x 15 x 9 cm; blue lion's paw 5.6 cm; round pictures: mortars, clay pipes | simple shapes; the brick's signs left out |

## Small things of today
| Thing | Fact | Ours |
|---|---|---|
| Gate's south-eastern column | put together again from 1965; bluish beside the others (the base's older site) | the tone |
| Fence on the mountain (`mountain-fence.js`) | wire on steel posts, 1000 m, since 2017 (newsletter 7, p. 11) | line along the old wall's bank, 440 m |
| Light-show stairs | stand upon a part of the northern fortification; the clay tablets came from near by, "where Kuh-e Rahmat begins"; no sign told so in May 2024 (news, read) | none: to be weighed |
| Red floor, worn | a palace's corner close up (blog after a book of 2009, seen; palace not said): thin dark-red skin with pale patches, coarse bed with pebbles under it | how a floor remnant should look |
| Restorers' scaffold | steel tubes and plank floors before a front of reliefs, orange run-off stains on the stone (press picture, December 2025, seen; which front is not said) | none |
| Washing marks on the eastern stair | gypsum crystals after washing with well water, reacting with old cement mends: activists' words of 2011 (news, read) | white bloom at the mends, sparingly |
| Gate's northern bench | a raised, stepped place in its middle, "for an usher" (older site; O); ours is the stepped block the 1953 report drew there, already built | - |
| Tripylon's northern bench | there already (`tripylon-platform.js`) | - |

Known, not built: the lion capital from the court south of the Tripylon (ISAC P 29534: photographed in a studio; where it is today is not said, whose column it was neither); the covered trench behind the Tripylon's northern stair; the scaffold over one of its doorways and the temporary stair at the Apadana's north (whether they stand today is not known); the new stone in course 5 of the Hundred Columns' north-western doorway; the unfinished capital on the southern slope (place not told); the paved ways beside the avenue; the single stone steps to the southern tomb; roof-water pipes; the bluish-grey plaster of part of the eastern garrison; the lamps for the evening show, Thursdays only.

Added on 28 Dec 2026:
- **Guest house:** one storey, long, a rounded porch higher than the wings, square piers, wooden doors, long pool with a jet, two fan palms, warm lamps (picture at dusk). M. Greyed on our map until now.
- **Pine wood:** tall bare trunks, crowns only high up, see-through; grey box rooms stood in it in October 2024. M.
- **The paved way** to the terrace is being laid anew since 16 August 2026, about 6,000 m2: ours is the old paving. Look again after March 2027.
- **Gravel by the plaza:** a picture called 1975 shows only the avenue and a small square before the Great Stairway, no wide gravel field: it is later. O, the date is the page's.
- **Gravel, its edges** (ground photographs of Nov 2009; satellite, 18 March 2022): flush and dead straight against the slabs, without a kerb by the wall, a low kerb further west; on the far side it frays into earth and weeds. From above the southern field is a long gently bent, tapering band with a pale track along either edge, the western the broader. M. **Ours, hard and one grey all round, is right only on the slab side.** Between band and terrace a green strip in one satellite picture, brown in another: by season.
- **Approach** (picture of 2010): lawn, bushes and lamps behind a kerb with block seats on its right, not gravel.
- **Garrison rooms in the 1960s:** rough high walls, in several rooms close rows of short thick piers (narrow bays or benches for stores, ours); we draw empty rooms.

**Third join, same day, searched without result** (by the searchers' lists; web in Persian and English, the books named above): any height, capital or shaft of building A, its dig report of 2018, where the two beasts are kept; depth of the stone pool; measured height, tops or merlons of the northern and the mountain walls; which ornament the red ochre was; a near picture of the mountain fort after 1971 or of B, D, G and F; a report on the repair of the northern mud walls; an upper storey in the houses.

**Searched on 28 Dec 2026 without result** (Persian and English web, university and journal sites, archive.org; by the searchers' lists): the northern tomb's inside and any newer measured section; heights and tops of the mountain towers; reports on the Hall of 32 Columns, the garrison, Palaces D, G and H; towers 1, 2, 7; the drain seasons of 2017 and 2020; the fortification round the Great Stairway; laboratory colour of an outer palace wall; the Tripylon's floor; the place of any curtain, carpet or lamp. Second join, same day: a near picture of the mountain fort, a scaled plan of the rooms below the southern tomb, a section of either tomb's chambers, colour on the northern tomb's front, elevation data finer than 30 m, the year the gravel was laid.

## From the library
Read 24 Dec 2026 in the books of LIBRARY.md. **M** measured, dug or seen by the author; **T** told or drawn, not measured; **P** a parallel; **O** an author's opinion; **A** ours. Sami = *Gozareshha* 4 (1960); Tajvidi = 1976; page numbers are the printed ones.

### Building E, the great hall on the plain
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Columns | TEN: four in a hall of 18 x 18 m, two in each of the porticoes north, south and west; none in the east | M: Sami p. 226; Tajvidi pp. 64-66, plan fig. 22 | places on the satellite's slabs (6.2 m apart; the pairs 19.2 m from the hall's centre). The plan, scaled by its 18 m hall, gives 18.5 to 18.9 m; Coste (1840) has 15.5 m clear between hall row and pair where the satellite shows 16.2 |
| The older reading | sixteen columns in four groups | Blundell 1892, pp. 548-550 | given up: two diggers against one traveller, and the satellite shows no second row |
| Bases | "a pattern of their own", unlike any on the terrace: bell 1.00 m high on a ring of 0.10 m, 1.95 m across the foot, 1.22 m the seat; long leaves hollowed to a V, points 0.18 m deep over the shoulder, nested Vs between | M: Sami p. 226; Flandin and Coste, pl. 168 | 28 leaves: counted off the plate's half plans (12.9 degrees each); the ring over the bell |
| Capitals | double lions (a broken one lay there: breast, jaw, tongue); in the southern portico a human head on a beast's body like the Tripylon's | M: Sami p. 226 | lions without horns, their modelling; which way they look (across the beam) |
| Doorways | stone, 4.20 m wide; slabs of 4.20 x 3.30 to 3.50 m in place in 1840 | M: Sami p. 226; Coste pl. 168 | frame and cornice after the Hadish's, a fifth larger, 5.7 m clear |
| Rooms | four square corner rooms open to the porticoes; a long room closes the east, reached from the corner rooms and by a narrow door from the hall; two narrow rooms in the south, the south-western entered only from outside (way to the roof: O) | M: Tajvidi pp. 64-66, fig. 22 | walls after the satellite (they agree room for room) |
| Height | "about, or near, the height of the Apadana" | O: Tajvidi p. 65 | 13.4 m to the beams by the Hadish's proportions, one roof at 15.8 m over all; both a guess |
| Date | the oldest palace of all | O: Sami p. 226 | said on the map |
| Walls' colour | the palaces' greenish grey; no find of its own is told | A | ours |
| Today | walls set up again by the Institute to about 40 cm | M: Sami p. 226 | unchanged |

Read on 29 Dec 2026, sixth join (rows in SOURCES.md, "From the source hunt"):
- **One column stood until about 1803.** Seen by Le Brun in Nov 1704: a tall shaft without capital, broken top, its foot in a ring of rubble, nothing else upright (pls 118, 119). Ouseley (1821, p. 236, visit of July 1811): pulled down "but a few years before our visit" for the lead or iron in its joints. Ker Porter (1821, p. 680, visit of 1818): felled "about fifteen years ago" for the iron,
  told by a man who had taken part. That it was E's: Tajvidi p. 65 and Mousavi 2012, p. 197. So shafts were joined with metal, and the drums that lie there are one column felled whole.
- **Its height:** 10 m, Mousavi 2012, p. 197; where he has the figure from we did not find (Schmidt p. 62 and Ouseley give none). Without its capital, so our 13.4 m to the beams with capital is possible. The searcher's reckoning on the engraving, 11 to 13 m, is too rough to use.
- **Shafts of stone:** the only building of the quarter with them; pieces lay in the porticoes (Tajvidi pp. 65 f.). He also weighs the height of its floor against the neighbours' as a sign of rank: higher, no measure given.
- **Today, now a near picture** (Livius, "Lower City, Gate"; placed by the searcher: hall E from its northern side; the bases, the empty north-western slab and the southern doorway agree with the satellite): the bells are WHOLE or nearly, two with crisp hollowed leaves, one worn with a band of small leaves at its foot; pale square slabs flush with the ground; few big rough blocks beside them;
  walls about knee high with a paler overhanging rounded cap; dry grass, a trodden path to the southern door. **Ours cut the bells at 0.55 to 0.65 m: WRONG, they stand near their full 1 m.**
- **Lone stone door frame** (Livius, "unidentified structure"): perhaps the doorway north of the terrace that Ker Porter (p. 680) and Schmidt (p. 55) name; not proved, not part of E.
- **Searched without result (29 Dec, by the searcher's list):** pictures of the capitals; colour, niches, door leaves; use; photographs before the walls were set up; what dates it. Kaempfer's and Niebuhr's plates, which Ouseley says show the column, were not looked at.

#### Claims: Building E
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (south-western room, drums, the flutes' number a guess, the lone column). It stands above the four rows on E in the table of the row and the Hall of Thirty-two Columns. "Read" and "seen" mean by the searcher; "by us" is this project.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| Ten columns: four in the hall, two in each porch north, south and west | A | documented | Tajvidi pp. 65 f. (read), fig. 22 (seen); Sami p. 226 by NOTES.md | Blundell 1892, pp. 548-550, by NOTES.md: sixteen | - |
| The hall is 18 x 18 m | A, T | documented | Sami p. 226 by NOTES.md | - | - |
| Columns stand 6.2 m apart, porch pairs 19.2 m from the hall's centre | A, T | measured by us from the satellite | NOTES.md | Coste 1851, pl. 168 (seen): 6 m apart; plan of 1976: 18.5 to 18.9 m, by NOTES.md | - |
| Corner rooms open to the porches; a long room closes the east | A | documented | Tajvidi p. 66, fig. 22 (read, seen); satellite (seen) | - | - |
| A narrow south-western room, entered from outside only, led to the roof | A | the room documented, its use inferred by the excavator | Tajvidi p. 66 (read) | - | - |
| The shafts were of stone, the only ones in the southern quarter | A | documented | Tajvidi p. 66 (read) | - | - |
| Bell base 1.00 m high, 1.95 m across the foot, 1.22 m the seat, long hollowed leaves | A, T | documented | Coste pl. 168 (seen); Livius photograph (seen) agrees in form | one base today has a band of small leaves at its foot | - |
| Each base has 28 leaves | A | measured by us from the plate | Coste pl. 168, by NOTES.md | not counted again on the photograph | - |
| Shafts are fluted; 40 flutes | A | flutes and their number: guess | none in NOTES.md; comment in south-great-hall.js calls the number ours | Le Brun's plates (seen) are too small to show flutes | say so |
| Double lions on eight columns, man-headed beasts on the southern two | A | documented by broken pieces, places inferred | Sami p. 226 by NOTES.md | no picture known | modelling and direction: guess |
| 13.4 m to the beams, roof at 15.8 m | A | guess, by the Hadish's proportions | NOTES.md | Tajvidi p. 65 (read): about or near the Apadana's height; Mousavi 2012, p. 197: last shaft 10 m high, without capital | open |
| Three stone doorways, slabs of 4.20 m | A, T | documented | Sami p. 226 by NOTES.md; Coste pl. 168 (seen: two slabs, 4.20 by 3.30 to 3.50 m) | - | frame and cornice: after the Hadish, a guess |
| Walls' colour greenish grey, inside and out | A | inferred by comparison | no find of its own told in NOTES.md | - | - |
| Walls are plain, without niches or bands | A | guess | none | - | judges: blank boxes |
| Floor, furniture and light inside | A | guess | none; Tajvidi p. 66 (read) leaves the use open | - | - |
| It is the oldest palace of all | A | an opinion | Sami p. 226 by NOTES.md | the quarter's date is "not fixed with certainty" (Gondet 294871, by southern-houses.md) | - |
| Its floor lay higher than the other buildings of the quarter | A | documented | Tajvidi p. 66 (read) | - | not checked in ours |
| One column stood until about 1803 and was felled for its metal | T (history) | documented | Ouseley 2, 1821, p. 236 n. (read); Porter 1, 1821, pp. 680 f. (read); Le Brun 1718, pls 118, 119 (seen) | that it was E's is Tajvidi's reading, p. 65 | told here since 29 Dec 2026 |
| Walls were set up again to about 40 cm | T | documented | Sami p. 226 by NOTES.md; Livius photograph (seen): about knee high | - | overhanging pale cap and bare brick side missing |
| Three bells in the hall, one in the southern porch; the north-western slab is empty | T | documented by picture | Livius photograph (seen); satellite (seen) | - | WRONG in height: ours 0.55 to 0.65 m, really near the full 1 m |
| Drums and rubble lie about | T | documented by picture | Tajvidi p. 65 (read): shaft pieces in the porches; Livius (seen): few big rough blocks by the bases | - | places in the porches: satellite only |

### The tombs on the mountain
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Stair, northern tomb | there was no way up from the lower to the upper floor; the stair of big stones was built by the Institute in 1955 | M, by its builder: Sami p. 218; lecture p. 19 | taken out of the state as built on 24 Dec 2026, stays today |
| Stair, southern tomb | the floor lies 4 m over the buildings below, no way up either | M: Sami p. 219 | the same |
| Whose tomb | north Artaxerxes III, south Artaxerxes II (survey of 1970; Nagel 2023 with a "?") | O | |
| | north Artaxerxes II, south Artaxerxes III | O: Sami pp. 217-220 | both stand on the map; nothing proves either |

Added on 28 Dec 2026, southern tomb inside (picture of 2024; fig. 50 of 1929, taken 1923-28): recesses under low barrel vaults that run into the walls without a cornice, cream to ochre stone, vault black with damp and flaking; lids long and rounded on top; before the clearing some lay pushed aside over open troughs. M.

**The building below the northern tomb** (Sami 1960, pp. 217 f., and his plan of 1955 over PDF pp. 315-316 of the library's scan; read and looked at 28 Dec 2026; lengths taken off the plan by a searcher, not measured again: ±0.3 m and about 10 % long against the satellite):
- **Shape:** not a closed box but a comb open to the west: a straight thick back wall in the east, a northern hall with 2 x 2 columns, a southern hall with two, before the southern hall an open porch with two, long narrow passages north, between and south. In one room two column bases and the stone floor of its doorway stood in place; some doorways paved with large bricks. M. **To change: `BUILD.N` in `tomb-plan.js`** (closed rooms, no column, no porch), layout from the plan, outer size from the satellite.
- **Porch columns** of mud brick with a thin white gypsum skin (one stump found). M. Which other points of the plan were found and which restored is not said.
- **Court** before the front 19.5 x 25.25 m on p. 217, 19.5 x 20.25 m on p. 219: the book disagrees with itself. Its walls and floor are smoothed living rock; 4 m lower a second level of 21 x 23 m. Today the step between is one rough rock face with two cracks through it.
- **Platform:** four stepped walls of big stones, turning back at both ends (plan; picture of 2013): four, not five. By the plan the treads are unequal, ours are equal.
- **Not known:** height of the walls, roof, finds, date. Rooms for keepers and priests is Sami's opinion.
- **Today:** black wet runs on the rock beside and below the front after rain, metal rail and stair; the one lid seen lies on its cist, rounded, almost the vault's breadth.

**Southern tomb, what Sami found** (pp. 219, 255-257 and drawings, read 28 Dec 2026):
- **Door:** two leaves on pivots, 28 cm thick, broken pieces 1.60 x 1.85 m. Outside bands of three grooves run over the sham door and the leaves alike: four above (one at the seam), three below. Inside four such bands, each ending in a round boss on a raised rounded border at the jamb, and a sunk lock box with a bolt between the second and third. M. **To add to our leaves: bosses, border, lock, thickness.**
- **Rooms below:** more than at the northern tomb, one with column bases and a stone doorway; in it a stone of 1.03 x 1.03 m, 15 cm thick, a raised square of 46 cm in a channel with a spout; before the rooms two troughs of 1.45 x 1.45 m, inside 1.10 x 1.10 x 0.5 m. M, their use O. **Missing in ours**; they could replace the braziers, a guess of ours. Remains of mud walls on the rock north of the rooms.
- **Labels** of the thirty bearers in three languages: the Bactrian's was found broken off (photograph and drawing). The Old Persian of all is on Livius; Elamite and Babylonian not found open. Still plain with us. No row of Sami's names the Skudrian.
- **Chamber today:** one cist lies open with its front broken out in a rounded gap, others have lids; a paler scaled patch in the sooted ceiling, two long stones at the foot of a vault. M. The mud walls outside were repaired about 2023-24.

**Today, before the southern tomb** (visitor's pictures of January 2020, seen; tenth join, 29 Dec 2026): low restored walls with rounded mud-and-straw tops and paler, flat ends at the openings; pale grey gravel between them; a big rough stone tub with a round hole and a broken lip in its side, standing on grass beside the path.

#### Claims: southern tomb
Table by a searcher, 28 Dec 2026; three rows drawn at random were checked against their source and held (rooms below; keepers and priests; front 19.80 m and columns 3.40 m). "Read" and "seen" are the searcher's words. OIP 70 = Schmidt, *Persepolis* III; Sami = *Gozareshha* 4.

| Claim | State | Grade | Source | Against it |
|---|---|---|---|---|
| The tomb is cut in the rock about 250 m east-south-east of the terrace's corner and faces 15 degrees south of west | A, T | documented | OIP 70, Tomb V (read) | ours: placed after the satellite |
| It is the tomb of Artaxerxes II | A, T | an opinion | OIP 70, Tomb V: "absolute proof is lacking" (read) | Sami pp. 218-220: Artaxerxes III (read); ours: both names must stand |
| The palace front is 19.80 m long, columns 3.40 m apart | A, T | documented | OIP 70, Tombs V and VI (read) | - |
| Four engaged columns with double bulls carry an entablature with a frieze of lions | A, T | documented | OIP 70 pl. 63, 64 (SOURCES.md); lions in its text (read) | - |
| Two of the columns are broken, grey new blocks are let into the antae | T | documented by picture | visitor's picture (SOURCES.md); Livius s02 (seen) | - |
| Thirty bearers carry the king's throne | A, T | documented | OIP 70 pl. 66, 67 (SOURCES.md); Livius A2Pa, thirty names (read) | Sami p. 219 speaks of 28 |
| Each bearer has a label in three languages; of the Persepolis tombs only this one has them | A, T | documented | Davis 1932, extract (read); Sami pp. 219 f. (read) | ours: plain: missing in both states |
| The Bactrian's label broke off and was found in the dig before the tomb | T | documented | Sami p. 220 and plate, PDF p. 317 (seen) | he counts the figure as seventh, his list gives sixth; ours: not shown |
| The leaves of the cornice over the doorway were green and blue by turns | A | documented (traces seen 2008) | thesis of 2010 pp. 151-154, by NOTES.md; not opened by us today | - |
| The other colours of the front | A | guess | none known for this tomb | ours: say so in the text |
| The way in is 1.5 m wide and 1.6 m high, with a sham door above | A, T | documented | OIP 70 figs 36, 38, by tomb-door.js; fig. 36 seen | - |
| Two stone leaves on pivots closed it, 28 cm thick, with a lock | A | documented | Sami p. 255 and drawings, PDF pp. 372-374 (seen); OIP 70 n. 120 (read) | ours: leaves with grooves only; bosses, border, lock missing; thickness not checked |
| The leaves stand open | A | guess | none | Sami p. 255: locked after the burial; ours: should be told as our choice, for the visitor |
| An iron grille closes it today | T | documented by picture | tomb-door.js; a dark gate in the doorway on the visitor's picture (seen) | ours: shown open for the visitor |
| Vestibule about 13.05 x 2.65 m, 3 m high; three vaults about 3 m deep, two graves in each | A, T | documented | OIP 70, Tomb V, and fig. 36 (read, seen) | - |
| Graves 2.15 to 2.20 m long, about 1 m wide and deep | A, T | documented | the same | - |
| Lids flat below, round above, 2.30-2.37 m long, up to 44 cm thick | A, T | documented | the same, fig. 36 D | - |
| Four lids and a fragment lay in the vestibule | T | documented for the survey's time | the same | a film's preview shows a lid on a cist; ours: today's places open |
| The graves lie empty under their lids | A | guess | none; the survey only presumes coffins ("presumably sarcophagi") | ours: say so |
| Vaults blackened by soot and damp | T | documented by picture; course and reach ours | NOTES.md, 25 Dec 2026; news picture of 2024 | ours: which streak runs where is ours |
| Upper floor about 8.2 m deep, 4.7 m over the court | A, T | measured by us from satellite and photographs | tomb-plan.js; sat-south.png (seen) | Sami p. 219: "a narrow way 1.5 m wide", 4 m high; ours: tell the disagreement |
| No stair led up | A | documented | Sami p. 219 (read) | - |
| A masonry flight on the right | T | documented by picture | Livius s02 (seen) | ours: builder and year unknown for this tomb |
| Rooms stood below the tomb | A, T | documented; plan measured by us from the satellite | Sami p. 219 (read); sat-south.png (seen) | ours: no scaled plan known |
| One room had columns and a stone doorway; a square stone with a spout in it; two stone tubs before it | A, T | documented | Sami pp. 219, 256 f. (read) | ours: not in tomb-plan.js: missing |
| The rooms housed keepers and priests | A | an opinion | Sami p. 218 (read) | no find proves it |
| Bronze braziers on the floor and in the chamber | A | guess | none (tomb-fittings.js says so) | ours: could give way to the attested stones |

### The unfinished tomb and its quarry (29 Dec 2026)
Read and seen on 29 Dec 2026, seventh join (rows in SOURCES.md, "From the source hunt"; OIP 70 = Schmidt, *Persepolis* III, p. 107).
- **Whose, both views must stand:** Darius III by Herzfeld and Schmidt; the World Heritage base says "attributed to". Kleiss and Calmeyer 1975 and Calmeyer 1990 put it earlier, before the two finished tombs (told by Gondet 2011, part 294874, notes 717-719; they were not opened). He thinks it MAY have been given up because the rock is "fragile and very fissured", as seen on the spot. So "unfinished because of 330 BC" is an opinion; if older, no workmen as built.
- **Blocks, WRONG in ours:** every face carries close, parallel, slanting pick furrows, split by long natural cracks; standing slabs of bedrock with clefts between, warm grey to buff (picture of April 2007; OIP 70 pl. 78). No swirl, no rounded cubes.
- **Slots, WRONG in ours (0.35-0.5 m, over the whole floor):** corridors 50 to 80 cm wide round a block, then wedges; "still to be seen below the unfinished tomb, 500 m south of the terrace" (paper of 2025, pp. 113, 127). On our satellite picture the slots stand in a band along the WESTERN half of the pit; the east is earth and grass; a dark cleft over 20 m long runs along the eastern side. Slot width there 0.6 to 0.75 m by the searcher.
- **Joints:** Flandin and Coste pl. 167 (about 1840) and OIP 70 pl. 78 show which lines are fitted courses (upper part) and which are cracks: draw them, not chance ones. Flandin has a bank of rock slanting over the lower half.
- **Size:** by the workman on pl. 78 the searcher finds the carved field about 9.7 m wide and the bench under it about 2.0 m above the rubble (0.5 m either way); ours 10.9 and 2.5 m, taken from the finished tombs: probably a little too big. Not measured again.
- **Missing in ours, to check:** a rough boss at EACH end of the throne's top (heads of the monsters to be), remains of a mourner on the right frame. Direction by OIP 70 "approximately south-southeast".
- **Tree:** a wild shrub or tree stood in the great rift at the top in 1906 and in the 1930s; none to be seen in April 2007.
- **Today, scaffold open:** tube scaffold with plank floors over the whole front in April 2007 (Livius saw one on its visits of 2005 and 2010). Repairs of the 2000s are told by Gondet (part 294867); a restorer's undated word says the repair is in its last stages. Whether a scaffold stands now is neither proved nor disproved: do not draw one, do not say it is gone.
- **Walls round the tomb,** perhaps of a second town wall: "quite vague", never studied (Gondet, part 294865).
- **Searched without result (29 Dec, by the searcher's list):** picture of the whole front after 2007; report of the repair; workmen, tools, ramps or huts of 330 BC at this place.

#### Claims: the unfinished tomb and its quarry
Table by a searcher, 29 Dec 2026; four rows drawn at random were checked and held (blocks and slots, what was carved). "Read" and "seen" mean by the searcher; "by us" is this project. Two of the drawn rows, the king's height and the fall from the southern tomb, rest on a search engine's extract of a closed paper: they were left out.

| claim | state | grade | source | what contradicts it | wrong or missing in ours |
|---|---|---|---|---|---|
| An unfinished royal tomb lies about 500 m south of the terrace on a low spur of the mountain | A, T | documented | OIP 70 p. 107 (read); the World Heritage base's page (read) | - | - |
| It is the tomb of Darius III | A, T | an opinion | OIP 70 p. 107 (read); the base says "attributed to" (read) | Kleiss and Calmeyer 1975, Calmeyer 1990, told by Gondet 2011 n. 718 (Gondet read, they not opened): begun between Darius II and Artaxerxes II; Gondet: "without foundation" | our texts name Darius III alone: both views must stand |
| The work stopped because the empire fell in 330 BC | A | an opinion | follows from the name (OIP 70) | Gondet 2011 at n. 719, with a stone specialist on the spot: "fragile and much fissured" rock (read); a restorer's page: "veins in the rock" (read) | tell both |
| Tomb and quarry look alike before the fire and today | A, T | guess | none; only that it was never finished (OIP 70) | trees, open rifts, rubble and earth of 23 centuries; repairs of the 2000s (Gondet, read) | as built shows a weathered ruin: fresh stone, chips, blocks fast at the foot are missing |
| It faces south-east | A, T | measured by us from satellite | sat-unf.png (seen); tomb-plan.js | OIP 70: "approximately south-southeast" (read) | small disagreement, to be told |
| The front was meant to copy the two finished tombs | A | an opinion, well founded | OIP 70 p. 107 (read) | - | - |
| Only part of the upper register was carved; palace front, chamber and throne-bearers were never begun | A, T | documented | OIP 70 p. 107, pls. 77, 78 (read, seen) | - | - |
| The front is partly bedrock, partly blocks of many shapes fitted without mortar | A, T | documented | OIP 70 p. 107, pl. 78; Flandin pl. 167 (read, seen) | - | our joints are drawn by chance: the true ones are on pl. 167 and pl. 78 |
| The carved field is 10.9 m wide and 8.5 m high | A, T | inferred by comparison | tomb-plan.js, from the finished tombs | our measure from pl. 78: about 9.7 m between the corners, carved part about 5.8 m high (+-0.5 m) | probably about 1 m too wide |
| The king stands on three steps, almost finished, with earring and bracelet but without his crown; a stone was to be let in for it | A, T | documented | OIP 70 p. 107, pl. 78; Livius picture (read, seen) | - | the crownless king is there; earring and bracelet not checked |
| The altar's fire is a plain cone without flames | A, T | documented | OIP 70 p. 107 (read) | - | code comment says so; not looked at in the scene |
| The winged symbol: right wing in plain straight bands, large ring, left wing and tail destroyed | T | documented | OIP 70 p. 107; Flandin pl. 167 (read, seen) | - | left wing's state as built: guess |
| The moon disc is finished, edges worn, perhaps a crescent | A, T | documented | OIP 70 p. 107; Flandin pl. 167 (read, seen) | - | - |
| The throne's top is carved on the right half only, blank on the left, a rough boss at each end | A, T | documented | OIP 70 p. 107, pl. 78 (read, seen) | - | the two bosses are not named in our code: missing? |
| Traces of the spear-bearer on the left frame and of a mourner on the right | T | documented | OIP 70 p. 107 (read) | - | ours: spear-bearer only; mourner missing |
| Two guards with lances are blocked out on the left side wall | A, T | documented | OIP 70 p. 107 (read), pl. 79 (SOURCES.md, not opened today) | - | - |
| Under the field stands a rough bench of rock 2.5 m high | A, T | measured by us from photos | tomb-quarry.js; pl. 78 (seen) | our new measure about 2.0 m over the rubble | - |
| The place is mostly a quarry, with slots in the rock and masons' chips | A, T | documented | OIP 70 p. 107, pls. 77, 78 (read, seen) | - | chips thin in ours |
| The slots are "two hands wide" (0.35-0.55 m) | A, T | guess | tomb-quarry.js | 0.50-0.80 m: Amanollahi and Alikahi 2025, pp. 125 f. (read); 0.6-0.75 m on the satellite (our measure) | WRONG: too narrow |
| Blocks stand cut free on three sides over the whole floor | A, T | three sides: documented; whole floor: guess | the same paper (read); satellite (seen) | satellite: slots in the western half, earth and grass in the eastern | layout wrong; groove 15-20 cm at the foot and stone wedges missing as built |
| The blocks' faces are tooled | A, T | documented by picture | Commons 2007, OIP 70 pl. 78 (seen): close slanting pick furrows, in fans | - | WRONG in ours after the judges: swirl, rounded cubes |
| A rough wall of undressed blocks stands low at the left of the quarry's mouth | T | documented by picture | OIP 70 pl. 77 (seen) | Gondet 2011: walls near the tomb, perhaps a second town wall, "quite vague" (read) | its use is unknown |
| The front stands free today, without scaffold | T | guess | none | scaffold in 2005 and 2010 (Livius, read), 2007 (Commons, seen); satellite 2023-2026 undecided | say that we leave it out |

### White, grey or green
The pages were read again on 24 Dec 2026 before anything was changed. "Report" = the 1953 report (OIP 68); "2017" = *From Palace to Town*, vol. 1.

**Mud-brick walls**

| Surface | Finish | Grade, from |
|---|---|---|
| Treasury, inside and outside | thin greenish-grey clay coat over 2 to 5 cm of mud plaster, renewed until 1 cm thick; "covers the outer face of this inclosure as well as all the inner divisions" | M: OIC 21 (1939), pp. 17-20; Report p. 159, analysis p. 287, colour fig. 68 B and p. xxix |
| Harem, inside | the same coat, 5 mm, "such as we found on all normal walls of the Treasury" | M: Report p. 256 |
| Harem, outside | the same coat on the southern face of what was an EXTERIOR wall | M: Report p. 260 |
| Apadana | the same coat on the walls and floors | M: Report p. 72 |
| Eastern fortification | "greenish-gray wash" on the tower's western face; plaster on all the wall's outer faces | M: Report pp. 209, 211 |
| Southern quarter, both faces | green | M: state report of 2023, p. 40 |
| Gate, Tachara, Hadish, Tripylon, Hundred Columns, palaces D and G, southern, northern and stair fortification | the same greenish grey | A: no find of their own; every wall that was dug has it |
| White outside, red inside, as we had it | **nowhere attested on a wall.** The two painted museum pieces are floor pieces | analysis of 2016 (Heritage Science 4) |
| Garrison east of the Treasury | WHITE plaster, walls standing up to 1.5 m | M: Sami 1960, pp. 224 f. |
| Mountain fort | WHITE with ornament in red ochre | M: Tajvidi 1976, pp. 189-192 |
| Open Court 17 of the Treasury | coarse white floor | M: OIC 21, pp. 17-20; Court 29 by analogy |
| Floor of the Hundred Columns | white plaster suggested by small patches | M: Report p. 132 |

The shade: fig. 68 B "approximates" the wall. Read off the plate and corrected by its paper it is about sRGB 183/184/162; ours is a step lighter, for a plate on yellowed paper darkens (ours). The quarter's walls a little greener, as their report says "green".
The coat's unevenness, runs and stains: ours. Roof tops are earth, not coat.

**The wall's face.** Piers 2.86 m wide every 5.50 to 5.55 m, a blind slot like an arrow in each ("The slots" below), recesses 35 cm deep and "less than 5 meters high", a niche of three steps in each: M for the Treasury (Report pp. 158 f., fig. 69 A). The report takes it as the
clue to "the facades of other Persepolitan structures". So it now stands on the southern wall, the wall round the Great Stairway and the northern edge's western stretch (T by the report's word; `pier-face.js`). The dug stretches, the northern bastion and the eastern tower, have plain faces and keep them. The upper row of slits is ours.

### The slots
| Where | Fact | Grade, from | Ours |
|---|---|---|---|
| Treasury, middle of every pier | like an arrow, HEAD UP; 10 to 16 cm wide, 1.30 to 1.50 m high, cut 50 to 57 cm deep, blind; the foot slopes, its outer edge level with the niches' sill or a little over | M: report 1953, p. 158 | - |
| The same, drawn | shaft 13 cm, head about 22 cm wide (off the drawing) and 29.5 cm high, 1.33 m of upright shaft, sloping foot 25.5 cm: 1.88 m from lip to point; 53 cm deep | M: fig. 69 A, 1:40; seen in fig. 74 D, E | so built (`pier-slot.js`); the text's 1.30 to 1.50 m fits the upright shaft alone |
| Inside of it | - | nothing told | the wall's own coat, without paint |
| Upper row, high on the walls | - | no page has them | A: plain narrow slits; on the walls nobody has dug only |
| Mountain fort, outside | loopholes in the recesses, many (p. 191: nearly all) stopped with stone and other stuff in antiquity; ochre within, to darken them against sight from outside | M: Tajvidi pp. 189, 191; shape from inside, 28 Dec 2026: narrow, tapering to a blunt top, about 0.7 to 0.9 m high off the man beside it (p. 201, fig. 158); outside, one cut runs through nearly the whole standing height (Mousavi 2012, pl. 9) | **to change:** plain slits 16 cm wide, 1.35 m high, all alike (A), most stopped with rubble, the rest open and ochre |
| Mountain fort, inside | narrow niches shaped like an arrow, about 1 m over the floor, like those on the buildings east of the Treasury; some painted ochre; ornament or for weapons (O) | M: Tajvidi pp. 189, 191 | in the corridor and both rooms, two in three painted; 1.05 m high, 30 cm deep (A) |
| Colour of the fort's rooms | the green plaster is "the same" as on the terrace and in the southern quarter | M: Tajvidi p. 189 | one greenish grey for all three (24 Dec: the fort and southern quarter were greener) |

**Carved stone.** A thin whitish coat on the dark stone, laid by hand (`stone-coat.js`):

| Where it was measured | What | Grade, from |
|---|---|---|
| Treasury audience relief; Tachara (jambs of the northern, western doorways, western stair) | gypsum | M: 2017, pp. 105-107, table 9 |
| Apadana's stairs | gypsum, certain or probable | M: the same |
| Harem's main wing (museum entrance), Gate's eastern porch, capital of the Unfinished Gate | bone white (fluorapatite) with lime, in places barium sulphate | M: 2017, pp. 105-107; first study pp. 50-70 |
| "on several monuments": gypsum under Darius, bone white from Xerxes on | | M in general: Matin 2023, p. 13; Nagel 2023, p. 176 n. 15 |
| Hadish, Tripylon, Hundred Columns, great hall on the plain | the same coat | A |
| Terrace wall, stair blocks, paving, sills | none | nothing tells of it |

How dense it was, and the brush marks: ours. Whether it was meant to be seen or was only a ground for paint: open (O both ways).

### The fort on Kuh-e Rahmat
Tajvidi 1976, pp. 188-213; measures off his plan fig. 136 are ours (10 %, scale from the 1.40 m door and the survey line).

| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Line | about 45 knolls from the terrace's north-eastern corner up, along the crest, down in the south; nine dug | M as a sketch: fig. 135, p. 188 | drawn after the satellite, where the melted wall shows as a pale band 30 to 45 m wide (T, 5 m), with the sketch's course; about 1 040 m, before 420 m. The dug trenches show at (614, 288) |
| Corridor | runs in the middle, 1.40 m at its door, then over a metre wider; bends with the ridge; floor slopes with the hill | M: pp. 189, 192 | 2.2 m wide |
| Section | walls about 2.5 to 3 m on both sides, 7 to 8 m in all | ours off fig. 136 | 7.6 m |
| Outer face | pilasters and recesses "like teeth", 2.3 m wide and apart, 0.6 to 1 m deep; slits in the recesses, seats of masonry between pilasters | M: pp. 189, 191; sizes ours off the plan | 0.8 m deep |
| Slits | filled with stones in antiquity, left as shallow niches, some painted ochre red inside | M: pp. 189, 191; that it was under Xerxes: O | "The slots" above |
| Outside | "plastered with white gypsum, with ornament in ochre colour, so that it would tell of its greatness from afar" | M: p. 191 | WHICH ornament is not told: a band under the merlons is ours |
| Rooms | long vaulted rooms side by side in towers on the outer side; green clay walls; flat roof over the vaults | M: pp. 189-192, 200-204; flat top O | towers 13.5 m broad every 28 m after the dug three; one dug stretch is hollow (after rooms 7 and 8) |
| Vaults | barrel vaults of mud brick, flattened arches over doors, one pointed arch between rooms 7 and 8 | M: pp. 200-204, figs 158-164 | round barrels; the pointed arch and the stepped vault not built |
| Height | the eastern walls higher than the western; nothing else told | M; - | about 6.2 m over the highest ground across the wall, towers 2.6 m more; the tops run with the slope; a breast wall under the merlons |

Added on 28 Dec 2026:
- **Length:** about 1.8 km of wall round 18 ha (Gondet 2011, part 294864); ours is about 1,040 m, the southern arm is missing. The excavator's key to the air picture of 1936 draws towers all along the crest, evenly spaced, and ends just after the turn at the southern end.
- **Height, open:** the first excavator (1941, p. 225 f.) wrote that the walls on the north side and over the mountain "still stand forty-five feet high" (about 14 m) and had casemates and loopholes. We draw about 6.2 m. One man's round figure, foot not told: **weigh it before the next change, do not copy it.**
- **On the slope inside:** many small drains cut in the rock to shield the tombs and lead rain to the cistern (Gondet, same part, after Kleiss 1992). M that they exist, course only sketched. Not built.
- **Foot (28 Dec 2026):** the brick stands straight on uneven rock; hollows were filled with undressed stones, rock in the way cut off, on steep ground the walls are thicker (Tajvidi pp. 189, 191; seen in Mousavi 2012, pl. 9). No plinth, no stepped underside: **ours hangs in steps, to change.**
- **Inside:** steps at the end of the main corridor (fig. 139), a guard's recess in the southern wall of corridors 1 and 2, corridor narrower at its ends (p. 204); the vault from room 4 down to 5 in four steps (p. 202, fig. 162). Outside corridor 1 a yard and a stair of two flights cut in the rock, a doorway blocked later (pp. 204 f., fig. 166). All M, none built.
- **What lay there:** many pieces of large jars, sixty clay sealings by the steps, a bronze pulley, bits, gold leaf, over 150 bronze arrowheads and four large iron ones; traces of fire on the seats; no sign of lasting dwelling (pp. 191, 193, 204, 210).
- **Towers:** twenty-five by Mousavi (p. 40); the three on the plan (fig. 136) are not alike: ours repeat one type every 28 m, **too many and too even.**
- **Southern arm:** Kleiss's plan of 1992 (Mousavi, fig. 1.3) draws it as a band of mounds below the southern tomb to the terrace's south-eastern corner: a third voice for it.
- **The whole course on one plan** (Gondet 2011, plate 18, seen; 20 m contours, scale bar of 300 m): from the north-eastern corner of the terrace up to the crest, south along it, a sharp corner in the south-east, then back north-west to the dug tower by the garrison. A closed ring, so the wall did come down again in the south (tenth join, 29 Dec 2026).
- **Storeys:** Herzfeld 1941, p. 226: where the wall touches the mountain it had two storeys, "the upper one alone continuing up the mountain".
- **Today:** the dug stretch is an open trench with thin parallel walls of rooms at its south-eastern end (satellite, 8 Jan 2025), not a closed bank; after the dig it was coated with mud and edged with brick (fig. 1.28). By the searcher's measure our line lies 7 to 17 m too far north-east in its southern half: measure again, then move `RIDGE`.

#### Claims: the fort on the mountain
Table by a searcher, 28 Dec 2026; rows drawn at random were checked against their source: arrow niches, white coat with red ochre (Tajvidi pp. 189, 191) and the open trench on the satellite held; its 104 m are the searcher's measure. Mousavi = *Persepolis*, 2012. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| A mud-brick wall with towers ran from the terrace's north-eastern corner up Kuh-e Rahmat and along its crest | A | documented | Tajvidi pp. 187-191 (read); Mousavi p. 40 (read); air picture of 1936, *Flights over Ancient Cities*, pl. 2 | - | line 7 to 17 m off in the southern half of the dug stretch |
| It came down again in the south to the terrace's south-eastern corner | A | an opinion, on mounds | Kleiss's plan in Mousavi fig. 1.3 (seen); Herzfeld 1929 p. 30; Gondet 2011 pl. 18 | the key of 1936-40 stops after two dashed towers | southern arm not built |
| Whole length about 1.8 km round 18 ha | A | documented | Gondet 2011, part 294864 | - | ours about 1,040 m |
| Twenty-five towers | A | documented as a count of mounds | Mousavi p. 40 (read); key of 1936-40: 21 sure, 4 dashed | Tajvidi's sketch: about 45 knolls, p. 188 | ours one every 28 m, too many |
| All towers alike, 13.5 m broad | A | guess; contradicted | - | Tajvidi fig. 136: three dug towers, three plans (seen) | one type repeated |
| Inside runs a corridor, 1.40 m wide at its door, wider after | A | documented | Tajvidi pp. 189, 192 (read) | - | ours 2.2 m all along; no steps, recesses or narrowed doors |
| Walls 2.5 to 3 m thick, 7 to 8 m in all | A | measured by us off a plan, 10 % | Tajvidi fig. 136 | - | - |
| Pilasters and recesses "like teeth" on both faces | A | documented | Tajvidi pp. 189, 191 (read); Mousavi fig. 1.28, pl. 9 (seen) | - | - |
| The brick stands straight on the rock, which was cut away or filled up with rubble | A | documented | Tajvidi pp. 189, 191, 202, 204 (read); Mousavi p. 40 (read), pl. 9 (seen) | - | ours hangs in ragged steps |
| The walls stood 6.2 m high, towers 2.6 m more | A | guess | - | Herzfeld 1941 pp. 225 f.: walls "still stand" 45 feet, about 14 m | height open |
| Merlons on wall and towers | A | guess by comparison | "crenellated" in Mousavi p. 40 (read), no find named | Krefter's model has none (Mousavi pl. 15, seen) | - |
| The outside was plastered white with ornament in red ochre | A | documented | Tajvidi p. 191 (read) | - | - |
| The red ornament was a band under the merlons | A | guess | - | - | which ornament is told nowhere |
| Narrow slits in the recesses, most stopped with stones already in antiquity | A | documented | Tajvidi pp. 189, 191 (read); Mousavi p. 41 (read) | - | ours plain rectangles, 1.35 m; seen: tapering, blunt-topped, about 0.7 to 0.9 m from inside (Tajvidi fig. 158) |
| Most entrances were blocked too before 330 BC | A | documented | Mousavi p. 41, citing Tajvidi p. 206 (read) | - | none blocked in ours |
| Arrow-shaped niches inside, about 1 m over the floor, some ochre | A | documented; size and number guess | Tajvidi pp. 189, 191 (read) | - | - |
| Vaulted rooms of mud brick, green clay walls, flat roof above | A | documented; the flat roof his opinion | Tajvidi pp. 189-192, 200-204, figs 158-164 (read, seen) | - | stepped vault and pointed arch not built |
| Jars, arrowheads, horse bits, a pulley and about sixty clay sealings lay inside | A | documented | Tajvidi pp. 191-209 (read); sealings also AJA review 714 (read) | 52 sealings in other counts (not opened) | rooms stand empty in ours |
| Built under Darius, no longer used in earnest from Xerxes on | A | an opinion | Tajvidi pp. 191, 212 f. (read) | - | - |
| A long low bank of melted brick along the crest | T | documented by picture | satellite of 8 Jan 2025 (seen); Herzfeld 1929 fig. 44 | - | bank's height and section are a guess |
| Part of it was dug in 1968-73 and lies open: a trench of about 104 m and three rooms | T | measured by us from the satellite, +-5 m | the same (seen); Mousavi fig. 1.28, pl. 9 (seen) | Tajvidi's plan: 86 m; Gondet: 120 m | ours a closed bank |
| After the dig its walls were coated with mud and edged with brick | T | documented by picture, 1970-71 | Mousavi fig. 1.28 (seen) | "partly not repaired" in 2024, news of 2024 | missing |

### The northern bastion and the clay tablets (28 Dec 2026)
- **Where the tablets lay:** Herzfeld's finished plan (1941, fig. 329) has a small closed box just past the eastern end of the long corridor, about 2.4 x 1.3 m if the bastion is 28 m broad (ours); his text: "walled up in a small room below", the guards' office in the storey above (p. 226). His hand sketch of 1933 (SAOC 72, fig. 2.9) has two chambers there. M for the place; **our wall is solid there, to change;** no tableware or open shelves for them.
- **How they were kept:** jars, shelves or baskets are inferences (Henkelman 2008); in the ground they were small lumps in loose earth (SAOC 72, fig. 2.10).
- **Slits:** at corridor level, each in a niche: three north, two each east and west, two in the long corridor's southern wall with steps up to them (fig. 329). Ours sit high up only.
- **Stair:** one narrow straight flight on the finished plan, as ours; the sketch of 1933 turns back on itself.
- **Height, open:** Herzfeld "forty-five feet", foot not told; the 1953 report 10 to 15 m above the terrace's foundation (p. 62).
- **Entrance in the north-west:** certain for Kleiss and Henkelman, denied by Herzfeld ("not even for service purposes", p. 225). O both ways; not to be built before Kleiss 1992 is read.
- **Stone wall below, today:** an old open crack beside a corner, dovetail clamps once on its face (gone), a block replaced in the north-west in 2003; the site's conservator puts the clamps in Achaemenid times and suspects a fault. One stone skin with pale crust and dark runs, not blocks of many colours. Which corner: not told.

#### Claims: northern fortification
Table by a searcher, 28 Dec 2026; rows drawn at random were checked against their source: the set-backs, the walled-up tablet room and "but one gate" (Herzfeld 1941, pp. 225 f., fig. 329) held. Report = Schmidt, OIP 68, 1953. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| A mud-brick wall stood on the terrace's northern edge | A | documented | Report p. 62 (read); Herzfeld pp. 225 f. (read) | - | - |
| It was begun under Darius I | A | inferred by comparison | Report p. 40: "plausible to assume" (read) | - | name it an opinion |
| It follows the edge in set-backs to the north-western corner | A | documented | Herzfeld p. 226: "followed the projecting and retreating angles" (read); Report fig. 21 (PLAN.md) | - | - |
| It had no regular towers, only large bastions here and there | A | documented | Herzfeld p. 226 (read) | Report p. 62: "rather evenly spaced hillocks" on a part of the northern edge (read) | say both |
| The great bastion is about 28 x 23 m with walls of 5.5 to 7 m | A, T | documented | Report fig. 21 (PLAN.md); form: Herzfeld fig. 329 (seen) | - | - |
| Two corridors of about 2 m lie round one narrow straight stair | A, T | documented | Herzfeld fig. 329 (seen); Report fig. 21 (PLAN.md) | his field sketch of 1933 has a second, broken-line flight (SAOC 72 fig. 2.9, seen) | - |
| The stair leads over the corridors' roofs to a gallery | A | guess | - ; that an upper storey stood there: Herzfeld p. 226 (read) | - | upper storey = "office of the guards", not a bare gallery |
| The wall is 9.5 m high, the bastion 12.5 m, over the shelf | A | inferred | Report p. 62: 10-15 m above the terrace foundation (read) | Herzfeld p. 226: 45 feet (13.7 m) still standing, 60 "no exaggeration" (read) | his foot level is not said |
| Merlons and coping crown it | A | guess for their form | Herzfeld p. 273 names white crenellations on the Apadana, not here | - | - |
| Slits pierce the wall high up, at 8.6 to 10.2 m | A | guess | - | Herzfeld fig. 329: niches with slits at corridor level, three north, two each east and west, two south with steps (seen) | slits and niches of the corridors to be built |
| The walls are plastered greenish grey | A | inferred by comparison | Report pp. 209, 211, eastern tower | - | no find of its own |
| Clay tablets of 509-494 BC were kept in the fortification | A | documented | Report pp. 40 f. (read) | first date uncertain by some years (the same) | shown nowhere |
| They lay walled up in a small room just past the long corridor's eastern end, about 2.4 x 1.3 m | A | documented; metres measured by us from the plan | Herzfeld p. 226, fig. 329; sketch, SAOC 72 fig. 2.9 (seen); Henkelman 2008 pp. 69-72, 168 (read) | the sketch has two chambers, one longer | MISSING: our wall is solid there |
| They had been moved there from another office | A | an opinion | Report p. 41 (read) | Henkelman pp. 167-171: a stored archive, not refuse (read) | both to be named |
| They stood in jars, baskets or on shelves | A | inferred | Henkelman p. 170: potsherds stuck to tablets, layers by size (read) | no wood or shelf seen in the picture of 1933 (SAOC 72 fig. 2.10) | Treasury tableware on our shelves: wrong |
| Soldiers' mats, arms, benches, water jars and grain fill corridors and rooms | A | guess | after the guards' house by the Treasury | - | the guards' office was upstairs |
| Low store rooms stand in three groups along the wall | A, T | documented for the plan | Report fig. 21, broken lines, and the satellite (PLAN.md) | - | use unknown; height 4.2 m a guess |
| Small openings join neighbouring rooms, for clerks | A | documented; use an opinion | Sami 1954 pp. 78 f. after Henkelman pp. 168 f. (read there) | Razmjou doubts that they are the tablets' rooms (the same) | not built |
| No service gate in the northern wall | A | in dispute | Herzfeld p. 225: one gate only (read) | Kleiss 1992, Tilia 1978, Mousavi 1992: an entrance in the north-west (sources named, not opened by us) | say so |
| The bastion was dug in 1933; the tablets came to light in clearing a way for a road | T | documented | Report p. 3 (read); SAOC 72 p. 28 (read) | some report a planned dig there (SAOC 72, note) | - |
| Low repaired footings, about 1 m high, show the plan today | T | measured by us from satellite and photographs | PLAN.md; `north-fort.js` | - | rounded coping, cracks, earth banks missing; who repaired them and when: not found |
| The stone wall below is of large unequal blocks without mortar | A, T | documented | an earlier reading; picture of 2025 (seen) | - | today's blocks too many colours |
| An old crack parts the northern stone wall near a corner; dovetail clamps on its face held it | A, T | documented by picture and the conservator's word | asriran.com 1054558, 26 Apr 2025 (read, seen) | age Achaemenid: the conservator's opinion | MISSING |
| A keepers' hut stands among the stores | T | documented by picture | Livius, northern wall (seen) | - | - |

### The southern quarter
Tajvidi 1976, plan fig. 22 (p. 64), walls fig. 25 (p. 68). The printed plan was laid over the satellite by the four buildings standing on both (A, C, E, H): they fit within 1 to 2 m, its southern half moved 5 m north. H fits room for room.

| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| B | two houses in one wall: 28 rooms round a court with six piers and a second court, halls of six, six, four and four columns; 8 rooms round a hall with ONE column | M: p. 64, fig. 22 | walls to 0.5 m off the plan (5 px a metre); half of the doors guessed; vaulted porticoes (his opinion) built flat |
| D | seven parts round a court or hall of over 10 m without a column; half-columns inside the northern wall and outside the southern | M: fig. 22 | built as an open court |
| G | four houses like H's, one lost | M: fig. 22 | three built, the lost one left empty |
| H | six houses a to f, 48 x 58 m, between lanes; northern street 8 m wide, eastern lane over 2.5 m | M: pp. 141-144 | walls after the satellite; since 24 Dec its courts are open and its halls roofed (four were the wrong way round) |
| Halls e 4 and f 4 | four columns, porticoes of two; bell bases with hanging leaves, in f 4 a chain of lotus flowers and buds; eight niches stepped back three times; a low square hearth in the middle | M: pp. 161-172, figs 116-119 | base 72 cm across and 45 cm high off the staff in fig. 117; 26 leaves; niche sizes |
| Bath f 6 | 2.25 x 1.75 m, two parts with a step, baked brick, a bench, a brick of 55 cm with a hole of 18 cm | M: pp. 173-177 | its place in the western rooms of house f; direction |
| F | hall of twelve columns; Xerxes' inscription calls it a "tachara"; the same words on about 50 broken pieces of column rings scattered in H, which the digger gives to hall f 4 (O) | M: fig. 22; Tajvidi pp. 156-158 with n. 7, citing Sami | closing walls east and west |
| Three steps down | wall 1 from east to west, face to the south, 1.40 m thick, over 2 m high in the west; wall 2 from north to south just east of D; wall 3 toothed, west of B | M: pp. 72-82, fig. 25 | the ground stands 0.8 and 1.7 m over the lowest part (`south-levels.js`); their lines to 3 m; the pool's 4 m deeper ground not built |
| Lanes vaulted | "very probably" | O: p. 144 | not built |
| Date | Xerxes, one plan, work until Darius III | O: pp. 77, 170, 185 f. | A is early Darius I after the dig of 2018: both on the map |

**A second plan of the quarter** (Gondet 2011, plate 19, seen; tenth join, 29 Dec 2026): an OLD CANAL, dashed, comes from the slope by the terrace's south-eastern corner and runs south between building H and the mountain; column pieces are marked on its line east of H; a "southern gate" is written at the terrace's southern wall, without a reason on the plate. The canal is not in ours; the gate stays open.

**Life in the houses, from the finds** (Tajvidi 1976; read 28 Dec 2026). Not built:
- **B:** a wall fireplace with chimney in room 23, steps up beside it, the way to the roof from vestibule 19 (p. 105, fig. 50); seats in 25 and 4 and along the western wall of 21, a square washing slab with hollow and spout in 13, a big water jar sunk in the floor by entrance 14, a jar in 24 (p. 106); 44 baked bricks of 32 x 32 cm in four rows by the eastern wall of court 7 (p. 107). Hall 26's last column ring, 54 cm across, is cut from a tablet of Xerxes (text XPf, Akkadian; pp. 108 f.): that hall as it stands is later than the tablet.
- **H:** halls had timber roofs (charcoal), porticoes and small rooms vaults, by the digger's judgement (p. 150); **ours are flat.** The outer and inner door of each vestibule do not face each other (p. 150): a rule for the doors we guessed. Two iron pivots in stone in the westernmost lane (p. 142); a hollowed stone like a mortar in portico b 3 (p. 156); a bowl-shaped stone pivot in e 4, white plaster in e 3 where the rest is green (p. 164).
- **Levels:** C's floors lie 10 cm above A's (Gondet, part 294868): weigh against `south-levels.js`, which puts C lowest.

#### Claims: southern quarter
Table by a searcher, 28 Dec 2026; rows drawn at random were checked against their source: B's fireplace and washing slab (Tajvidi pp. 105 f.) and f 4's lotus chain and eight niches (p. 168) held; the third row is a guess and says so. One row mended: the white plaster of portico e 3. "Read" and "seen" are the searcher's words.

| Claim | State | Grade | Source | Against it | Wrong or missing in ours |
|---|---|---|---|---|---|
| The quarter had eight buildings, A to H, dug mostly 1968-73 | A, T | documented | Tajvidi fig. 22 (seen); Gondet 294869 (read) | C and E were dug from the 1930s, F by Sami | - |
| They stand turned about 25 degrees west of north, 5 more than the terrace | A, T | documented | Gondet 294869 after OIP 68 p. 55 (read there) | - | check ours |
| Places and walls follow the plan of 1976 laid over the satellite | A, T | measured by us | see the table above | - | walls to 0.5 m, places to 2 m |
| B was two houses in one wall: 28 pieces round two courts, 8 round a hall with one column | A | documented | Tajvidi pp. 104 f., fig. 22 (read) | - | half of the doors guessed |
| B's porticoes and court bays were vaulted | A | inferred by the excavator | Tajvidi pp. 104, 107 (read) | - | ours flat |
| B had a wall fireplace with chimney, steps up, benches, a foot-washing slab, a sunk water jar | A | documented | Tajvidi pp. 105 f., fig. 50 (read) | - | missing |
| B's columns were of wood on stone bases | A | inferred (no shaft found, much burnt wood) | Tajvidi p. 106 (read) | - | - |
| D was one building round an open court with half-columns on two walls | A | plan documented, open court a guess | Tajvidi fig. 22 (seen) | it may have been a hall; may be one complex with A and G (Gondet 294869) | say so |
| G was four houses like those of H, one lost | A | documented | Tajvidi fig. 22 (three seen on the plan); the fourth by an earlier reading | - | three built |
| F had a hall of twelve columns | A | documented | Tajvidi fig. 22 and p. 158 n. 7 (read) | - | eastern and western closing walls: guess |
| Xerxes calls the building "this tachara" on its column bases | A | documented, for F and for H | Tajvidi pp. 156-158, 166, 170, figs 102, 103 (read); F's dig: Sami 2, 1952, named, not opened by us | in H almost all pieces lay loose | ours gives it to F alone; not cut on the bases |
| H was six houses, a to f, between an eight-metre street and lanes | A | documented | Tajvidi pp. 141-144 (read) | - | street's brick paving, pipes and guard room's sill (37 cm up) not checked in ours |
| H's halls had flat timber roofs | A | documented by the charcoal | Tajvidi pp. 150 f. (read) | - | - |
| H's porticoes, narrow rooms and lanes had vaults | A | inferred by the excavator | Tajvidi pp. 141, 150-152 (read) | - | ours flat; lanes open |
| Two halls of H stood on bell bases with leaves, one with a lotus chain, with eight niches | A | documented | Tajvidi pp. 164-170, figs 112, 116-119 (read) | - | 72 cm and 26 leaves: measured by us from a photo |
| f 4 had a low square platform marked by fire | A | documented; its rite a guess | Tajvidi p. 172 (read) | - | - |
| House f had a bath of 2.25 x 1.75 m | A | documented | Tajvidi pp. 173-176, figs 120-127 (read) | - | direction ours; its vessels missing |
| The walls were plastered green | A | documented | Tajvidi pp. 164 f. (read); state report of 2023, by an earlier reading | portico e 3 had white gypsum plaster, preserved to about 25 cm over the floor (p. 164): how high it went is not known | e 3 should be white, not green; no band of 25 cm |
| Heights of 4.6 to 6.6 m | A | guess | none | stairs in B, a 6 and f 18 lead up; Tajvidi p. 155 n. 6 leaves an upper storey open | no stair to a roof seen in our code for H |
| The quarter was built by Xerxes on one plan | A | an opinion | Tajvidi p. 170 (read) | B's hall 26 re-used a tablet of Xerxes (pp. 108-110); A early Darius after the dig of 2018; "not fixed with certainty" (Gondet 294871) | give both |
| The ground went down in steps held by walls | A | documented | Gondet 294868 (read); Tajvidi pp. 72-82, by an earlier reading | C's floors 10 cm above A's (Gondet, after OIP 68 fig. 14) | step heights 0.8 and 1.7 m: guess; C perhaps too low |
| C had a columned hall with three porticoes; a stone block in its axis | A | documented | Gondet 294870 (read); Tajvidi pp. 127-130, by an earlier reading | statue or fire: opinions; OIP 68 doubts a fire temple | - |
| C and H stand as low walls, capped and plastered; C keeps fluted bell bases | T | documented by picture | news pictures of 2024 and undated (SOURCES.md, rows of 28 Dec; seen) | - | - |
| B, D and G are low melted ridges under scrub | T | documented by picture, by an earlier reading (newsletter 19, not opened by us) | the 2024 picture does not show them | - | - |
| Life in the lanes and yards | A | guess | finds only: jars, mortar, scoops, flask, coins (Tajvidi, read) | - | nearly nothing shown |

### The southern quarter today (25 December 2026)
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| B, D, G | low ridges of melted walls still show, B clearest, G under dense scrub | M that they show: newsletter 19 of the site's base, the picture from the south; faint on the satellite | walls after the plan of 1976, sunk here and there, a hand to a knee high |
| Track | about 5 m wide, pale, straight along the terrace's own axis from the road southward, between B and G in the west and A in the east | M: the same picture; satellite, 1 m | its points read off the satellite and moved 3 m south as the houses are |
| Grove, store yard, single trees | a row of dark evergreens at z 505 to 540, a concrete yard with a white-roofed shed and stacks of white panels | M: satellite | heights, kinds (pine), the shed's walls |
| Porticoes of building A as built | the floors lay above the ground outside | follows from the levels (pp. 72-82) | the low steps down |

Added on 28 Dec 2026 (pictures of 2024 and undated): walls are low, smooth buff plaster with a thin projecting course and a rounded pebbly top, plans clear to read; a row of stepped merlons stands on the court's stone slabs; thorn and grass between. M. **Corrected the same day:** these are A, C and H only; B, D and G lie outside those pictures, and nothing seen speaks against the melted ridges built there.
Also (three pictures on Livius, no date): grass and bushes stand in the rooms; one stair of a few broad stone steps; in a columned hall fluted, bell-like bases on slabs flush with the ground. A lone stone door frame stands on the bare plain behind a fence, place not told: to be found.

### More from the library
| Thing | Fact | Grade, from | Ours |
|---|---|---|---|
| Rooms north of the Army Road (`road-rooms-n`) | five rooms of 11.60 x 4.60 m and one of 6.60 x 4.60 m, raw brick; lodgings of the stone-cutters (O) | M: Sami 1960, pp. 214-216 | they are the row on the satellite, already built; the map says so now |
| Stone-cutters' yard (`nw-workshop.js`) | behind them two unfinished griffin capitals, the first 1.20 m from the wall and 9 m from the avenue, the second 13 m from it; 3.20 m from head to head, 1.70 m high; between them a seated dog, 1.05 m; mortars, dishes; never used | M: pp. 230-233, 244-248 | which way they lay; blocks, drums, chips, the shade of mats. The unfinished small woman and the jars let into the rooms' floors are not built |
| Benches of building A | round the inner three sides of both porticoes, mud brick with green plaster | M: Tajvidi p. 94 | height, depth |
| Bench of court C | 65 cm wide, low, along the whole eastern wall | M: pp. 118-127 | height |
| Block in hall C | a great stone in the axis between the middle columns; statue (O) or fire (O) | M: pp. 127-130 | size; left bare |
| Wall in the western plain (`plain-ditches.js`) | good masonry, parallel to the terrace about 100 m west, seen over about 1 km, to hold the plain level | M: pp. 69-71, fig. 25 | 0.5 m high; its bend in the north not drawn |
| Red floors | Tachara iron red with cinnabar, Treasury and hall C iron red; "no evidence whatsoever" elsewhere | M: Oudbashi 2022, pp. 2 f., 8 f. | Tachara a warmer scarlet, Treasury browner; no other floor of ours is red |
| Statues of the sunk court | they seemed to float: the southern plain's sun picture begins a shadow 30 cm off its foot | - | a soft contact shade at their feet (`contact-shade.js`) |

**Found in the books, not built yet**, most visible first: red in the eyes and nostrils of the Hundred Columns' guardian bulls and in the Apadana lions' mouths (Nagel 2023, pp. 95-98, 161-168); the porch of the BUILDING below the northern tomb, mud-brick columns under a thin white gypsum skin (Sami p. 218, read again 28 Dec 2026: not the tomb's own front); the southern tomb's door leaves with bands, bosses and a lock (pp. 255-257);
the straight joint in the terrace's southern wall (Tajvidi pp. 56-63); a two-leaved gate and a road at the terrace's northern end (pp. 31 f.); hatches in the northern fortification's walls (Sami pp. 209-213); the guards' flasks, tub and basin (pp. 250-261); timber beams in pairs under every ceiling (Tajvidi pp. 178-184: only in building E);
vaults inside narrow rooms (pp. 150-152: only in the mountain fort); kilns with blue pellets and bone pits (Matin pp. 10-18); houses under the terrace's northern foot (Nagel p. 178 n. 26).

## Contrast by size
Measured 25 Dec 2026 (spread of the logarithm of brightness in bands of one octave, per cent; `causes-tools/bands.py` of the work folder; the photographs' scale by eye from courses and railings, about 20 % either way).

| Piece | 2 cm | 4 cm | 16 cm | 64 cm | Lab a, b | darker than 0.6 / brighter than 1.4 of the surroundings |
|---|---|---|---|---|---|---|
| Terrace wall in the sun, photograph cm-entrance01 | | 11.0 | 6.1 | 6.0 | 2.5, 13.6 | 7.7 / 5.6 % |
| the same, cm-2009 | | 14.1 | 9.1 | 6.0 | 1.4, 14.3 | 7.0 / 3.7 % |
| in shade beside the stair, cm-dblstair | 8.2 | 7.0 | 6.9 | 6.0 | 2.7, 7.1 | 7.0 / 3.7 % |
| our wall until 25 Dec 2026 | 1.7 | 2.2 | 2.9 | 2.8 | 6.6, 21.1 | 1.2 / 0.0 % |
| Tachara's pier, dressed flat, tachara/cm/24 | 3.2 | 2.2 | 1.1 | | 1.6, 13.7 | |
| our Tachara stone | 1.3 | 1.5 | 2.2 | | 2.3, 12.0 | |

Restorers' mud walls today, linear colour (25 Dec 2026, patches of two photographs): tops treasury/cm/29 0.74 0.62 0.54 (near) and 0.46 0.36 0.29 (long wall), cm/23 0.62 0.52 0.44; upright sides cm/29 0.21 0.13 0.07, cm/23 0.17 0.10 0.04. So blue against red is about 0.7 on top and 0.25 to 0.35 on the sides, and the top is two to four times as bright (light and white balance included).

So a real face is strongest in the small and weaker in the large; ours had it the other way round (clouds). The terrace's stone follows the photographs since then (`stone-skin.js`, `stone.js`): blocks in every step between nearly flat and pitted
all over (cm-entrance01), small ones set in, a few open joints and missing corners (cm-2009), stains and cracks that go over the joints (cm-dblstair, lv2-persepolis_terrace_w1). Which block is which, and where each crack runs, is ours.
Light inside a hall by day without lamps: photograph treasury/oip/p590 (the rebuilt main hall, 1930s): a shaft is L 64 on the side of the light and L 15 on the other, the dark corner L 15, the wall by the door L 73.
Worked out for the Tachara as built, 14:30 on 23 December, as a share of the open sky on level ground (`light-field.js`; plaster 0.6, floor 0.35, ground outside 0.5: ours): hall 0.7 %, its side rooms 0.1 %, portico 17 to 20 %.

**Ours, not from a source (25 Dec 2026):** the trodden ways over the terrace and the Treasury's courts (straight between doors), how worn each floor is, and the colour of the lime floor (after remains at Bishapur, clay/bishapur-lime); the course of each healed crack on the Gate. The Gate's stone follows gate/cm-g02, cm-g03, cm-lamassus, fl-sphinx1, fk-02 and fk-12:
grey skin on the passages and figures, honey to orange on the ends and outer faces, pale cracks in long level cells about 0.4 by 0.8 m.
The same holds for the tombs (25 Dec 2026): which crack runs where, how far the soot reaches and how dim the chambers look to the eye are ours; that the vaults are sooted, light falls off from the door and the beds lie level is seen on the photographs in SOURCES.md.

## Weight on a phone (26 Dec 2026)
Emulated phone (Chrome, processor at a quarter), not a real one. Numbers of the whole run: CHANGELOG, 26 Dec 2026.

Pictures on the card, today, at the end of the same round of jumps, all parts there: 779 MB in 81 before, 151 MB in 70 after. The largest now:

| Picture | Size | MB | Who looks at it |
|---|---|---|---|
| shadow map of the scene | 4096 x 4096, 16 bits | 32 | everything lit |
| sun picture of the place one stands in (palace of Xerxes here) | 4096 x 4096, 16 bits | 32 | its floors and walls |
| sun pictures of the others: Hundred Columns (2), Tripylon, Treasury, garrison | 2048 x 2048, 16 bits | 8 each | the same, from afar |
| letters of the inscriptions near by | 256 x 256 x 48, half floats | 6 | gate, Apadana's stairs |
| grain of the ground, stains of the stone | 1024 x 1024 and 512 x 512 x 4 | 5.3 each | nearly every stone and floor |
| Treasury's rooms, their floors | 1024 x 1024, two | 4 each | treasury-rooms |
| relief sheets seen from afar | 256 x 128 to 256 x 164 | 0.2 each | stairs, door frames |

A relief sheet is 33 to 43 MB when whole; it is whole only while one stands before it. As built the list was not taken; the paint sheets there are not loaded by nearness yet.

Round two (26 Dec 2026, `tools/phone-weight.mjs`, a quarter of the processor), most in the first minute, in which the whole place now gets made: pictures 182 to 215 MB, shapes 266 to 268 MB, 227 to 234 shaders. After 20 minutes of jumps to every kind of place: shapes 587 MB today and 533 as built, where they level off (live after 8 minutes 590 and 543); the page's heap 206 and 179 MB beside 1.2 to 1.5 GB of number arrays, level as well.

Like for like (whole place made, the same twelve jumps, live and new): today pictures 248 and 248 MB, shapes 454 and 443; as built 340 and 359, 510 and 503.

**Numbers read back from a buffer that was gone** (seen once in 20 minutes on 26 Dec 2026, source unknown then; found and mended 27 Dec 2026): `apadana-stair.js` lets go of the middle shape of the east and north reliefs (149,488 and 151,437 corners) once the finer carving has come and puts a new one; the tiles that `tiles.js` had cut from the old shape shared its numbers and stayed in the scene, never drawn; explore mode's check for walls goes over the whole scene, hidden things too, and read them back: zeros. The live build did not show it, because there the parts are cut into tiles later. Now the tiles go when their mesh has another shape. The new middle shape is drawn whole, not in tiles. The walk of 20 minutes in each state was done before the last mend of the tombs' floor; on the final build only walks of 4 to 5 minutes.

**A page that stood still for good** (found and mended 27 Dec 2026; round one had it too): the sheets of two reliefs came from the worker together; the second was known to the card already (sent blank), waited in the line of `feed()` (`ahead.js`), and `sheetTick()` (`sheet-size.js`) let its numbers go as those of a sheet far off; `pour()` then read a null, and one throw ends the picture loop. Now the line keeps the numbers it was given, and a sheet that stands in it is left alone.

Still heavy: the page's own number arrays, 1.2 to 1.45 GB over 20 minutes of walking (up to 1.76 GB as built, still rising slowly). By holder, today, 1,047 MB: relief sheets' numbers about 220, a sheet's working arrays 109, light near by about 150, the walk's grids 135 (shared code), shapes 300. The first three were taken up afterwards; the sum was not measured again.

## From high above
Measured 27 Dec 2026 (phone size, processor at a quarter, whole place made, over the palaces, 22 Dec 12:00; the live build of that day and the new one).

| Height over the plain | State | Pictures a second still / turning / moving: live | new | Triangles still: live | new |
|---|---|---|---|---|---|
| 40 m | today | 58 / 46 / 37 | 43 / 46 / 37 | 1.34 M | 1.38 M |
| 40 m | as built | 32 / 27 / 29 | 35 / 24 / 29 | 2.52 M | 2.05 M |
| 120 m | today | 46 / 49 / 43 | 42 / 45 / 50 | 1.24 M | 1.09 M |
| 120 m | as built | 36 / 34 / 32 | 37 / 34 / 39 | 1.79 M | 1.03 M |
| 300 m (the new ceiling) | today | - | 60 / 52 / 55 | - | 0.97 M |
| 300 m | as built | - | 39 / 33 / 34 | - | 0.83 M |

One run each on a computer shared with other work: the triangles are firm, the pictures a second good to about a quarter. Zooming in to the ground and out: 34 to 55 pictures a second, longest stop 0.1 s.

- **Night (22:00) and after rain**, the new build: as built by night 25 pictures a second at 120 m and 39 at 300 m still, 25 and 36 turning, 36 and 46 moving, longest stop 0.35 s (0.93 s once on the way up). After rain, today, 120 m, live and new in turn: 28 and 21 still, 14 and 16 turning, 31 and 49 moving, longest stop 0.9 and 0.8 s.
- **What the triangles were** (135 m, as built, 1.83 M): columns and beasts of the Hundred Columns 420,000 (nearly all under its closed roof) and of the Apadana 390,000 (half of them); the reliefs of the Tripylon's stair 182,000; its columns 84,000; land 75,000.
- **Single pictures of 3 to 9 million triangles:** whenever the sun's shadows were drawn anew, the picture itself was drawn in full as well. Now only the shadows are; single pictures still reach 2 to 6 million (the site's shadow map and the palaces' sun pictures; not parted by cause).
- **What holds the ceiling at 300 m** (it was 135): looked at from 120, 250, 400 and 700 m, straight down and to every side, both states. Higher up the drawn rock bands of Kuh-e Rahmat read as contour lines, and south of the fields the plain is one bare brown. The palaces, their roofs, the fields and the tombs' hill hold at 700 m too.
- **Slits:** the land's 30 m grid and the 500 m grid beyond it did not meet along the 3 km square; the sky showed through in the mountain's back and at the plain's edge, at the old ceiling already. A curtain between the two edges shut them but stood on the skyline as a striped wall tens of metres high (the two edges differ that much in the mountain), so the first ring of the coarse grid is sewn to the fine one's corners instead, in strips of 30 m.

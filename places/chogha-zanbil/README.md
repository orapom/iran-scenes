# «چغازنبیل» — Chogha Zanbil

- **Persian / English:** «چغازنبیل» / Chogha Zanbil, the ancient Dur-Untash (city «شوش» / Shush, province «خوزستان» / Khuzestan)
- **Scene:** `src/scenes/chogha-zanbil.js`, parts in `src/scenes/chogha-zanbil/`; site map `src/scenes/chogha-zanbil/sitemap.js`
- **Live:** https://orapom.github.io/iran-scenes/chogha-zanbil/
- **State:** built, two eras (`today`, `complete`), walkable and flyable; pass 4 of 23 Dec 2026

## What it is
Chogha Zanbil is the ziggurat and holy city that the Elamite king Untash-Napirisha founded about 1250 BC near Shush. The
square ziggurat is about 105 m a side, of sun-dried brick faced with fired brick, and stood about 52 m high in five
stages; about 25 m are left. Round it lay paved courts, temples, three enclosure walls, palaces with vaulted tombs and a
reservoir. In 1979 it was the first site in Iran on the World Heritage List.

چغازنبیل، شهر باستانی دورانتاش، زیگورات و شهر مقدسی است که اونتاش‌ناپیریشا، شاه ایلام، حدود ۱۲۵۰ پیش از میلاد نزدیک شوش
ساخت. پایهٔ مربع زیگورات حدود ۱۰۵ متر است؛ هستهٔ آن خشت و رویهٔ آن آجر پخته بود و در پنج طبقه حدود ۵۲ متر بلندی داشت که
امروز نزدیک ۲۵ متر آن مانده است. گرداگرد آن حیاط‌های آجرفرش، نیایشگاه‌ها، سه حصار، کاخ‌هایی با آرامگاه‌های طاق‌دار و یک
آب‌انبار بود. این محوطه در سال ۱۹۷۹ نخستین اثر ایران در فهرست میراث جهانی شد.

## The viewpoint and why
The classic photograph (r51): from the south corner looking due north, the south-west face on the left and the south-east
face on the right. The photograph was solved for its camera (NOTES.md#camera); the scene stands a little nearer on the same
line, so that both corners fill the frame. The same camera serves both eras. The phone has the same spot with a wider lens.

| View | Used when | Camera (x, y, z) | Looks at | Vertical fov |
|---|---|---|---|---|
| `wide` | aspect ≥ 0.85 | (157, 3.3, 160) | (0, 13.2, 1.5) | 25.4° |
| `tall` | aspect < 0.85 | (157, 3.3, 160) | (0, 6.5, 0.5) | fits the monument's width |

## The two eras, and what is proven
Frame of the scene: the ziggurat's centre at 0,0; +x south-east, +z south-west; y 0 is the paved court, the plain is ~1.6.

**Today**: heights and set-backs of every face from r51 and the close photographs; the plan of the rest from the excavation's
site plan laid over the map (near the ziggurat good to 1-2 m, by the outer wall 5-15 m).

**Complete, about 1250 BC**

| Thing | Standing of the evidence |
|---|---|
| Base 105.2 m, first stage 8 m, buttress rhythm 7.6 m, a gate with a vaulted stair in each side | measured |
| Five stages, about 52 m, a temple on top faced with glazed brick | the excavator's reconstruction |
| 28 rooms in the outer row of the first stage, an inner row walled up when the stages rose, Temple B of Inshushinak entered from outside on the south-east, the older Temple A opening on the former court | found (excavation plan, encyclopaedia articles); each room's place is read off the plan |
| Which rooms were storerooms, the places of the stairs down into them, doors between short rooms, 4 m ceilings, what lies in them | storerooms reached by stairs from the terrace, with grain, timber, pottery, ornaments and door leaves, are reported; which room had what is **inferred** |
| Benches, mats, jars, ovens and awnings in temples and palaces | **inferred** |
| White bands round doorways, footings of fired brick, eaves round the palace courts, upper rooms and gear on the roofs, looms, querns and stores in the courts | **inferred**; the like is known from towns of this age in the region |
| A row of fire bowls along the foot of every stage | **inferred** |
| How the height is shared among stages 2-5; crenels; gutters' form | **inferred** |
| Only the south-west side leads on above the first terrace | reported; the inner stairs circling SW → SE → NE to the top are **inferred** |
| The plan of the top temple, its colours' arrangement, the god's image (a plain veiled shape) | **inferred**; glazed blue-green brick and plaques were found |
| Glazed humped bull at the north-east gate; griffin pieces at others | found; pairs at all four gates are **inferred** |
| Temples', palaces', walls' and tombs' plans | from the excavation plans (simplified); wall heights, roofs, door heights **inferred** |
| The fourteen platforms, round altars, offering tables, water jars, reservoir with nine slots | found; heights of the finished tables and altars, the north-east altar's place and the altars' second niche **inferred** |
| Royal tombs under Palace I (vaults, stairs) | brick vaults, stairs and low platforms shown; what lay on them is not |
| Who carries what, families at the hearths, worshippers' gesture | **inferred** |
| Tents and reed huts of pilgrims, brick stacks and kiln, palms and gardens, clothing of the people, fire bowls | **inferred**: accounts of the site suppose huts and tents, as few houses were found |
| Inscriptions | every 11th course is only a tone band; no text is drawn |

## How it is built
All geometry and textures are made by code. `mason.js` is the kit: boxes, broken wall tops, steps, vaults, crenels, turned
shapes, which also write where a visitor can stand (`footing.js`), so that walking always agrees with what is seen.

| Part | File |
|---|---|
| scene, camera, light, floors to walk on | `chogha-zanbil.js` |
| the plan: walls, gates, ways, places of buildings | `plan.js` |
| ziggurat today / its mud core / fallen brick | `ziggurat-today.js`, `core-today.js`, `erosion.js` (rain run down the mound), `torn.js`, `loose-bricks.js` |
| ziggurat complete, guardians | `ziggurat-complete.js`, `visitors.js` (posts, lines, grilles today), `guardians.js` (bodies modelled as one skin by `skin.js`) |
| shared measures of both | `ziggurat-measures.js` |
| looms, querns, shelters in the courts; upper rooms and gear on the roofs | `household.js` |
| the rooms inside the first stage; stores and shrines in them; furnishings of temples and palaces | `stage-rooms.js`, `stores.js`, `furnish.js` |
| the Dez river and its woods | `river.js` |
| courts, platforms, reservoir; round altars; jars | `courts.js`, `altar.js`, `vessels.js` |
| three enclosure walls and gates | `enclosures.js` |
| the brick walk of the north-west court; piers, low terraces and a small house outside the ring wall (use inferred) | `remains.js` |
| temples; palaces and tombs; their plans; walls from plans | `temples.js`, `palaces.js`, `temple-plans.js`, `palace-plans.js`, `blocks.js`, `worn.js`, `torn.js` |
| tents, huts, kiln, signs | `camp.js`, `camp-yard.js` (the yards the families share) |
| fallen brick and the tall jar in the courts (today) | `court-rubble.js` |
| the guards' hut with the flag of Iran at the head of the visitors' path (today) | `guard-hut.js`, `src/lib/flag.js` |
| fire bowls, lamp housings; oil lamps indoors | `fires.js`, `lamps.js` |
| people | `folk.js` (shared library) |
| land from elevation data; ground; scrub, stones, palms | `land.js`, `basin.js` (the washed-out hollow of the royal quarter), `gully.js` (the gully in the south-west), `channel.js` (the channel inside the temenos), `ravines.js` (behind the north-east wall, and the bank in the north-west), `court-bank.js` (the earth slope west of the courts), `grass.js` (where the spring grass stands), `dem.js`, `ground-material.js`, `door-paths.js` (inferred paths of the complete city), `scrub.js` |
| brick and all masonry finishes | `brick-texture.js`, `masonry-material.js` |
| noise, textures, haze; a part by itself | `noise.js`, `textures.js`, `shade.js`, `solo.js` |

`?debug=1` exposes `window.__cz`; `__cz.cam = [[x,y,z],[x,y,z],fov]` moves the camera for tests.

## Day and night
- **Day**: opens at 16:20 in early April: afternoon sun from the west-south-west, the south-west face lit, the south-east in shade,
  as in r51. The sky library turns the sun, really behind the camera, into the frame.
- **Night, today**: amber floodlights at the foot of the brick terraces, in pools that fade upwards, with some spill on the mud, the steps and the plinth; the mound and ring wall nearly dark (**inferred**; r18, once taken for lamplight, is probably the low sun).
- **Night, complete**: fire bowls at gates, altars, stair doors, along the ways and along the foot of every stage; the walls are lit from them.

## Known gaps
- Not built yet, greyed on the site map: house walls in the west, the second wall line of the temenos (only its south-east stretch is built), the double-lined way by the palace of the tombs, two blocks on
  the outer wall, the straight embanked road in the north-west, the cut of the stream bed that passes the reservoir (only its bushes are drawn), today's car park, ticket office and guard buildings (but for one hut).
- The small temple before the Royal Gate is 20.5 m a side on the map and 16 m here. Doorways of palaces and of the building by the temenos wall are inferred,
  so are the shallow buttresses on the palaces' outer walls.
- The temenos wall follows the plan with a median difference of 0.2 m where it could be measured; at five places the drawing's edge and the scene's still differ by 0.6 to 1.2 m.
- Two buildings of unknown use in the north corner of the city follow the plan to about ±1 m; their doorways, height and use are **inferred**. The gully through the outer wall in the
  south-west and the three thick pieces of that wall follow the plan, their depth and height are judged by eye.
- Found by the review of pass 17 and not built: a thick dark block on the temenos' south-east wall at about x 200 to 210, z 80 to 90; a comb-shaped mark at about x 83 to 89, z 135 to 143; the two lobes and
  side gullies inside the washed-out hollow of the royal quarter.
- Found by the review of pass 25, to be checked on the plan: a broad dark band inside the temenos' north-east wall at about x -195 to -110, z -165 to -145, and a broken line of dashes at about
  x 103 to 110, z -190 to -130.
- The ravines behind the north-east wall follow the plan; their depth, the bank outside the north-west wall and the earth slope west of the courts are **inferred**, and so is the camp's grouping round shared yards.
- The channel inside the temenos is on the plan as two lines only; that it is a rain gully, and its depth, are **inferred**. So are the use and height of the block in the south-west court, the places of the fields of broken brick, and the bare ground about the complete city's palaces.
- The western temple's plan and court wall follow the excavation plan; its doorways, height and roof, and the use and height of the two piers outside the ring wall, are **inferred**.
- The visitors' path from the temenos to the south doorway, and the paved ways from the Susa gate and the west temple to it, are **inferred**.
- Not built and not on the map: the modern road between the holy quarter and the palaces, the fields, orchard rows and fenced compound south and west; small marks at about
  x 79, z 45 to 60, at x -215 to -178, z 68 to 76 and at x -153, z 130 to 142 (use unknown). The temenos' south corner (x 185 to 205, z 110 to 170) is not on the plan: its bend is **inferred**.
- The ziggurat's outline lies 1.5 to 2 m north-east of the plan's square, within the plan's fit; still to be checked.
- Two doorways of today's ruins cannot be stepped through.
- Dress follows the queen's statue (NOTES.md#dress); the townspeople's is inferred. Where each lamp stood indoors is inferred.
- Also greyed on the map: small remains by the northern temples, wall lines in the north-east, a block at the foot of the ziggurat's north-east face, two pieces of wall by
  Palaces I and III, three blocks outside the Royal Gate, two parallel walls in the south, a block by Palace II. What they are is not known; faint lines on the plan south of
  the temenos' south-west wall, east of Palace I (524 to 535, -265 to -250), west of it (416 to 421, -269 to -262), at 541 to 556, -356 to -342, at 533, -365 and 606 to 628, -335 are not on the map.
- The plaster's patches, damp feet and streaks, the clay spouts, the buttresses of the temples, the goods' order in the stores and the cloth over the gods' images are inferred.
- By the project's rule the sun stays in the frame, though the opening view looks north.

## Frame time
Headless on the shared, loaded machine (23 Dec 2026, three browsers open): 4-10 ms at 1280×800, 12-14 ms at 2560×1600, which is over the
6 ms budget (GPU time alone after pass 9, the machine busy: `complete` least 5.4, median 6.0 ms; `today` least 6.6, median 12 ms, taken under the heavier load and to be measured again); 28-44 draw calls, 1.5-1.9 million triangles; start-up 0.8-1.0 s of building.

## History of the place
Chogha Zanbil was founded about 1250 BC (the conventional date; the king's reign may fall in the 14th or 13th century
BC) by the Elamite king Untash-Napirisha as a new religious centre; bricks name it Dur-Untash, "town of Untash"
([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)). The ziggurat was dedicated to the god Inshushinak; other
temples stood around it, among them one to Napirisha and Inshushinak between the outer and middle walls
([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)). Its base measured 105.2 m a side; it rose about 53 m in five
levels and now stands about 24.75 m high, less than half its original height ([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)).
It was built of mud brick faced with fired brick; every eleventh course of the facing included inscribed bricks, and
5,257 inscribed bricks have been found, most in Elamite and 67 in Akkadian ([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)).
One inscription speaks of "a sanctuary of glazed bricks" ([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)).
The site is believed to have been destroyed by the Assyrian king Ashurbanipal around 645 BC (`src/places.js` says around
640 BC), though some researchers place the end of occupation in the late 12th century BC
([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)). The ruins were found again when an inscribed brick turned up
during oil exploration; surveys and excavation followed in 1935–39, and the main excavation ran in six seasons between
1951 and 1962 ([Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil)). In 1979 Chogha Zanbil became the first
Iranian site on the World Heritage List ([UNESCO](https://whc.unesco.org/en/list/113),
[Persian Wikipedia](https://fa.wikipedia.org/wiki/%DA%86%D8%BA%D8%A7%D8%B2%D9%86%D8%A8%DB%8C%D9%84)).
More photos: the Commons category [Chogha_Zanbil](https://commons.wikimedia.org/wiki/Category:Chogha_Zanbil).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs chogha-zanbil`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

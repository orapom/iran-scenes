# «ماسوله» — Masuleh

- **Persian / English:** «ماسوله» / Masuleh; city and county «فومن» / Fuman (as in `src/places.js`)
- **Province / country:** «گیلان» / Gilan, Iran
- **Scene:** `src/scenes/masuleh.js`, parts in `src/scenes/masuleh/`
- **Live:** https://orapom.github.io/iran-scenes/masuleh/
- **State:** built (`built: true` in `src/places.js`, loader `masuleh` in `src/view.js`)

## What it is
Masuleh is a stepped mountain town in the forested Talesh hills of Fuman county, Gilan, at about 1,050 m above sea
level. Its houses climb the slope in tiers, and the flat earthen roof of one row is the yard and lane of the row above.
Clay-plastered ochre walls, timber windows and balconies, the bazaar in the middle rows and the green-domed Imamzadeh
make it one of the best-known historic villages of Iran; it is on the national heritage list and on Iran's UNESCO
tentative list.

ماسوله شهری کوهستانی و پلکانی در دامنه‌های جنگلی شهرستان فومن در گیلان است، در ارتفاع حدود ۱۰۵۰ متری از سطح دریا.
خانه‌ها ردیف به ردیف از دامنه بالا می‌روند و بام کاه‌گلی هر ردیف، حیاط و گذرِ ردیف بالاتر است. دیوارهای کاه‌گلی
زرد اُخرایی، پنجره‌ها و ایوان‌های چوبی، بازار در ردیف‌های میانی و گنبد سبز امامزاده، ماسوله را از نامدارترین
روستاهای تاریخی ایران کرده است؛ ماسوله در فهرست آثار ملی ایران و در فهرست موقت میراث جهانی یونسکو ثبت شده است.

## The viewpoint and why
The camera stands on the slope across the river, 65 m west and 412 m south of the town-centre node of OpenStreetMap,
1,024 m above sea level, and looks north by east (13°) at the whole town on its hillside: the classic photo. Its place and
lens were solved from two photos with the traced plan and the elevation data: `refs/refs3/flickr042.jpg` (dusk; nine
landmarks within about 10 px of 1,023) and `refs/refs3/page192.jpg` (day, from 70 m nearer; within about 15 px of 790).
The numbers are in NOTES.md, "The set view". On a phone the look moves a little left, so the shrine and the bazaar stand
in the middle. The sun and the moon stand over the ranges on the right.

- Camera (`CAM` in `src/scenes/masuleh.js`): position (-65, 74, 412), field of view 38°. Scene metres: +x east, -z north,
  y = metres above 950 m; the origin is 37.1551 N, 48.99 E.
- Main references: `flickr042` (dusk, the same spot), `page192` (day), `flickr062` (the houses closer), `flickr040` (night),
  `flickr029`, `flickr045`, `flickr068`, `page283`, `r15` (the shrine), `flickr022`, `page188` (the bazaar), `flickr026` (teahouse).

## How it is built
The whole town on its true plan and true heights, all procedural (no image files). Every house stands where the satellite
view shows it; its roof is level with the lane of the house behind wherever the slope allows it.

| Part | File in `src/scenes/masuleh/` | How |
|---|---|---|
| The scene | `../masuleh.js` | Assembles the parts, the camera, light, explore mode with its floors |
| The plan | `plan.js` | 263 houses, 9 bazaar blocks, the shrine, hotel, yards, lanes, stairs, roads, river, open ground, gullies, crags |
| Elevation | `dem.js` (made by `gen/dem.py`) | SRTM 1 arc-second: 30 m near, 160 m for the ranges |
| The ground | `ground.js`, `place.js`, `terrain.js`, `lines.js` | Elevation with the river bed, road benches and cuts; level lanes, pads and terraces; one graded mesh and the far ranges |
| Houses | `houses.js`, `geo.js`, `town.js` | The house kit (13 kinds of front, balconies, loggias, earth roofs) on the plan; awnings, stairs, stone walls, lamps, poles, bridges, grave slabs |
| The shrine | `shrine.js` | The long building, dome, drum, two minarets with glass lanterns, the hall under the dome |
| The talar house | `talar-house.js`, `rooms.js` | A house built inside on two floors: passage, winter room, store, stair, landing, talar, someh, window room, kitchen |
| The teahouse | `teahouse.js` | The timber shed on the roof below the bazaar |
| Trees | `forest.js`, `canopy.js`, `trees3d.js` | Forest, scrub and gardens after the traced land cover; three levels of detail; trees behind the set view are planted on the first walk |
| River | `river.js` | The river and its stones |
| People | `visitors.js` | From the shared people library (village palette) |
| Night | `lamps.js`, `nightlights.js` | Lamp light worked out per vertex; window glow, lamp points, chimney smoke |
| Shared | `context.js`, `textures.js`, `shadow.js`, `mist.js`, `opaque.js` | Textures and materials; one static shadow map; haze; alpha fix |
| Site map | `sitemap.js` | 294 areas from the same plan |

`shrine.js`, `talar-house.js` and `teahouse.js` carry `meta` and `build()` and open alone in the part viewer.
With `?debug=1`, `window.__masuleh` gives build times, counts and the parts.

## Walking
Lanes, stairs, gardens and the slopes form one connected walk; many roofs join it, as in the town. The shrine and the talar
house open (each has its own floor in explore mode). Fly up to 330 m above the datum.

## Day and night
- Day: the real sky; warm sun from the right front, one static shadow map for the town.
- Night (after `flickr040`, `flickr042`, `bingn052`): amber lamps on house corners and posts along the lanes and the lower
  road, white tube light under the bazaar's awnings and in the teahouse, the dome and minarets washed green with their
  lanterns lit, most lit windows cool white, many houses dark.

## Eras
`today` only. No reconstruction.

## Known gaps
- Which storeys, windows and balconies each house really has is not known: fronts are typical ones, not portraits. Heights
  come from 30 m elevation data, so single houses may sit a metre or two off.
- Only one house, the shrine's hall and the teahouse are built inside. The shops, the hotel, the museum and the west part of
  the shrine building are closed (grey on the site map where they are rooms).
- The talar house follows the survey's plans of its type; which house of the town it is, and the teahouse's exact roof, are
  our choice. No photo of the shrine's inside was found: its hall is plain, nothing is invented on its walls.
- Some mapped lanes run over roofs that stand a storey above their neighbours here (65-100 % of each lane is on the walk).
- The river shows too little from above; the ground between houses lacks real paving and terrace walls in places; the
  forest's far crowns are still round; the slope above has no rock faces of its own yet beyond the road cut and crags.
- Tree species (beech, hornbeam, oak, alder, walnut) are general to these hills, not surveyed.

## Frame time
22 Dec 2026, headless at 2560×1600 on a busy machine (load 20-70): day 10.1 ms, night 10.1 ms, phone 6.5 / 6.8 ms; the version
live before it, measured in turn with it, gave the same (9.9 ms day). Walking views 8-11 ms. Building the scene takes 1.1 s.
2.3 M triangles. Still above the site's 6 ms goal; not measured on an idle machine.

## History of the place
The first settlement, Old Masuleh («کهنه ماسوله»), lies about 6 km north-west of the present town and is dated to about
1006 ([Wikipedia](https://en.wikipedia.org/wiki/Masuleh); `src/places.js`). The hills around it were a centre of iron
smelting: multi-stage furnaces are traced to the late Parthian period and expanded in the Islamic periods, and the
Persian article notes Masuleh's four-stage sponge-iron furnaces as unknown elsewhere
([Wikipedia](https://en.wikipedia.org/wiki/Masuleh); [ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)). The present
town on the slope grew after the Ilkhanid period; the Persian article places the move from Old Masuleh around the 8th
century AH (14th century), though its sources disagree on the reason
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)). The town stands at about 1,050 m, with some 100 m between its
lowest and highest houses, and the roof of each lower house serves as the yard of the house above
([Wikipedia](https://en.wikipedia.org/wiki/Masuleh)). Masuleh was entered on Iran's national heritage list in 1354 SH
(1975) as no. 1090 ([ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)), and "The Historical City of Masouleh" was
placed on Iran's UNESCO tentative list in 2007 ([UNESCO](https://whc.unesco.org/en/tentativelists/5204)). A World
Heritage nomination was reviewed at the 45th session of the committee in 2023, which asked for further research; Iran
has been revising the dossier ([Tehran Times](https://www.tehrantimes.com/news/523146/)). The census counted 554 people
in 2006 and 393 in 2016 ([Wikipedia](https://en.wikipedia.org/wiki/Masuleh)). Photos:
[Commons category Masuleh](https://commons.wikimedia.org/wiki/Category:Masuleh).

## Files here
- `SOURCES.md`: every reference image (393 rows; 334 with a recorded URL). `refs/`: the local copies (git-ignored;
  `node tools/fetch-refs.mjs masuleh`). `refs/` holds the 40 Commons photos of passes 1–2 (`r1`–`r40`), `refs/refs3/`
  the photos gathered in pass 3 (none from Commons).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

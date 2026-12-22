# «دریاچه نمک» — Namak Lake

- **Persian / English:** «دریاچه نمک» / Namak Lake (as in `src/places.js`); city «قم» / Qom
- **Province / country:** «قم» / Qom, Iran
- **Scene:** `src/scenes/namak-lake.js`, parts in `src/scenes/namak-lake/`
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/namak-lake/ once built)
- **State:** not built. Only a noise helper is written; the scene file is still the shared placeholder. None of it is
  committed yet.

## What it is
Namak Lake is a dry salt lake at the western edge of the Dasht-e Kavir, east of Qom. For most of the year it is a
blinding white salt crust broken into polygons with raised rims; after rain a few centimetres of water lie on it and
mirror the sky. The low dark island of Sargardan stands on its southern side.

دریاچه نمک دریاچه‌ای شور و بیشتر خشک در لبهٔ غربی دشت کویر، در شرق قم، است. بیشتر سال پوسته‌ای سفید و خیره‌کننده از
نمک است که به چندضلعی‌هایی با لبه‌های برآمده شکسته شده و پس از باران چند سانتی‌متر آب روی آن می‌نشیند و آسمان را
بازمی‌تاباند. جزیرهٔ تیره و کم‌ارتفاع سرگردان در بخش جنوبی آن است.

## The viewpoint and why
Planned, not yet built. The classic low view along the salt polygons to the horizon: eye 1.55 m above the crust,
pitch about −6°, vertical fov 42°, the horizon 35 % down from the top of the frame, measured on the best day photo
`ali-01--Wikipedia.jpg` (a travel magazine's copy) with `commons-22` and `commons-38`. The dome of Sargardan sits on
the horizon about 7° right of centre, faint blue-grey ranges in haze beyond. Sun planned at NDC [−0.42, 0.66].

## How it is built
Nothing has been built. What exists in the tree (untracked):

| Part | File(s) | How |
|---|---|---|
| scene | `src/scenes/namak-lake.js` | still the shared placeholder: flat brown ground, camera (0, 2, 10), fov 42, empty label |
| noise | `src/scenes/namak-lake/noise.js` | `rng` (xorshift), `noise1` (1-D periodic value noise for hill outlines), `noiseTexture` (tileable 256² RGBA fBm DataTexture) |

Planned in the build log (not written): `salt.js` (a polar grid uniform on screen out to 2000 m; warped Voronoi rims
displaced in the shader; the water as a reflection sampled by the ground shader where wet, wet areas lowered 3 cm so
the rims poke through), `far.js` (Sargardan as a dome 1500 m out, 210 m wide, 14 m tall; a range strip at 2300 m) and
the scene file with its own sun light aimed like `lut-kaluts`. The loader is in `src/view.js` (uncommitted);
`src/places.js` has no `built: true`.

## Day and night
Planned: by day white salt under a deep blue sky fading to a pale haze band at the horizon. At night moonlit salt and a
rich starry sky mirrored in the water film. Night references are thin (one dusk photo of the polygons, one Milky Way
reflection, one moonlit desert).

## Eras
`today` only.

## Known gaps
- The scene is not built: sky, salt, water, far hills, light and label are all missing.
- Few night photos of the lake itself; the site plan the brief asked for was not collected.
- No elevation dataset has been chosen yet (the repo standard asks for one for nature scenes).
- Plant, bird and fish species are not yet named or sourced.
- No reference photo has a recorded URL in SOURCES.md (some URLs are known from the work notes; see
  docs/scenes/namak-lake.md §7).

## Frame time
Not measured yet.

## History of the place
Namak Lake lies about 100 km east of Qom at roughly 790 m above sea level; English Wikipedia gives a surface of about
1,800 km², most of it dry, with open water of about 1 km² and a depth of 45 cm to 1 m, and shares it between Isfahan
(Aran va Bidgol), Qom and Semnan provinces ([English Wikipedia](https://en.wikipedia.org/wiki/Namak_Lake)). It fills a
tectonic sag believed to have formed in the Pleistocene, and its floor holds salt layers about 5 to 54 m thick
separated by clay ([Persian Wikipedia](https://fa.wikipedia.org/wiki/دریاچه_نمک)). Its main inflow is the Qom River;
Persian Wikipedia also names the Qarachay and Jajrud, and says dams upstream now stop any permanent inflow, so the lake
loses water only by evaporation. After rain, shallow water a few centimetres deep spreads and quickly evaporates, and
the crystallising salt forms the polygonal crust. Sargardan island, in the south of the lake, is bare porous volcanic
rock rising to about 828 m; its name ("wandering") comes from the way heat haze makes its ends seem to float, so that
people once thought it moved (Persian Wikipedia). Persian Wikipedia says the lake became a major salt-producing centre
under the Safavids, with caravanserais built nearby; Kavir National Park lies to its east. Photos:
[Commons category Namak Lake](https://commons.wikimedia.org/wiki/Category:Namak_Lake).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs <id>`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

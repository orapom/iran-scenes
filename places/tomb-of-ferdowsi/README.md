# «آرامگاه فردوسی» — Tomb of Ferdowsi

- **Persian / English:** «آرامگاه فردوسی» / Tomb of Ferdowsi (city «توس» / Tus, county «مشهد» / Mashhad)
- **Province / country:** «خراسان رضوی» / Razavi Khorasan, Iran (map pin 36.4861 N, 59.5175 E)
- **Scene:** `src/scenes/tomb-of-ferdowsi.js`, parts in `src/scenes/tomb-of-ferdowsi/`
- **Live:** https://orapom.github.io/iran-scenes/tomb-of-ferdowsi/
- **State:** built, walkable outside and in; last round of work 22 Dec 2026

## What it is
The mausoleum of Ferdowsi, the poet of the Shahnameh (the Persian national epic), at Tus near Mashhad. The present
building is a white marble monument in the manner of ancient Persepolis: a cube with bull-capital columns on a stepped
plinth and a wide terrace, crowned by a two-step attic, with four marble panels of Shahnameh verses on its faces. It
stands at the head of a long pool in a formal garden; a seated marble statue of the poet sits in a separate lily pond
beside the pool. It was first built 1928–1934 for the poet's millenary and rebuilt in the same form 1964–1968.

آرامگاه فردوسی، سرایندهٔ شاهنامه، در توس نزدیک مشهد است. بنای کنونی مکعبی از مرمر سپید با ستون‌هایی با سرستون گاو
به شیوهٔ تخت جمشید است که بر سکویی پله‌دار و صفه‌ای پهن ایستاده و بامی دوپله دارد؛ بر چهار نمای آن چهار لوح مرمرین
با بیت‌هایی از شاهنامه کنده شده است. آرامگاه در سر استخری بلند در باغی منظم است و تندیس نشستهٔ شاعر در حوضی جدا با
نیلوفر آبی کنار استخر قرار دارد. بنای نخست در ۱۳۰۷ تا ۱۳۱۳ برای هزارهٔ فردوسی ساخته شد و در ۱۳۴۳ تا ۱۳۴۷ به همان شکل
از نو ساخته شد.

## The viewpoint and why
The camera stands at the south end of the statue's lily pond, eye height 1.6 m: the seated poet across the water on the
right, the whole tomb on its terrace on the left, as in photo r050 and many visitors' pictures. Desktop: (32.4, 1.6,
65.3) looking at (32.0, 5.0, 45.0), fov 58°. Phone (aspect < 0.8): (35.4, 1.6, 72.5) looking at (30.2, 6.4, 45.0), fov
60° (×1.3), a little further back, so both the statue and the whole tomb stand in the narrow frame. Axes: x right when
facing the tomb, y up, z toward the long pool; the -z axis looks 44.9° east of north.

The owner asked for the statue and the tomb together (20 Dec 2026). Until 22 Dec 2026 the pond had been placed too near
the tomb; at its true place the same view now matches r050.

## How it is built
The site's plan is in `plan.js`; everything is placed from it.

| Part | File in `src/scenes/tomb-of-ferdowsi/` | How |
|---|---|---|
| assembly, cameras, light, walking | `../tomb-of-ferdowsi.js` | builds the parts, the two mirrors, the shadow, explore mode with two floors (`g`, `hall`), and hides what cannot be seen from where one is |
| site plan, trees' places | `plan.js`, `treeplan.js` | numbers from OSM and the satellite view |
| terrace | `terrace.js` | four stairs, parapets, inner platform, hexagonal floor, windows, the two green pools, the two sunken stairs |
| mausoleum | `tomb.js`, `stone.js` | lower tier with its west door, skirt, plinth, cube with 12 bull-capital columns, breaking entablature, attic; hollow |
| verses | `texts.js`, `font.js` | the four panels' 48 couplets in nastaliq |
| hall, gallery and shaft | `hall.js`, `interior-tex.js`, `glow.js` | rooms with baked lamp light, a polished floor (a mirrored copy under it) |
| reliefs | `relief.js` | height fields of rounded forms: the court, the hero and the dragon, the labours; plaques on the stairs |
| chandelier | `chandelier.js` | two tiers of arms, chain |
| garden, beds, long pool, basins, wall | `garden.js`, `paving.js`, `hedge.js` | patterned plaza, scalloped beds, walks, lawns, fence |
| fountain heads, lamps | `fountain.js`, `lamps.js` | instanced |
| lily ponds, water | `pond.js`, `water.js` | chamfered basins, lilies; planar mirrors that take turns |
| statue | `statue.js`, `blender/`, `models/` | the seated poet, modelled in Blender from photos (`blender/build.py`), packed by `models/pack.py`; a light version for phones and beyond 14 m |
| trees | `trees.js` | leaf-card crowns, drawn by 45 m squares |
| visitors | `visitors.js` | from `src/lib/people.js` |
| site map | `sitemap.js` | the whole garden and the hall, 45 areas |

## Day and night
Day: a clear Khorasan day, the sun high on the left over the trees beside the tomb (screen position −0.12, 0.76),
light from direction (−0.72, 0.62, 0.3). Night: the tomb floodlit gold from below (lamp colour 1.0 / 0.74 / 0.5, read
from the dusk photo r333), lantern standards lit, warm pools of light on the paving, fountain caps glowing softly, the
statue lit by a small floodlight in the water in front of it (as in night photos c6 and s240), reflections in both waters.

Inside, the lamps, the chandelier and the lit reliefs burn day and night; only the windows change.

## Eras
`today` only. The 1934 building and the 1964–1968 rebuild have the same form; the earlier tombs are not shown.

## Known gaps
- Not built yet (on the site map, grey): the museum, library, treasury, eastern pavilion, shop and service buildings, the
  entrance gate, the graves of the two modern poets and singers in the garden.
- The hall's column grid and the depth of the outer ring are read from three photos (grade C); no plan was found.
- The reliefs follow the photos' subjects, not the real carvings line for line; which scene is on which side wall is
  not known. The verse tablet and the gravestone's inscription are left plain (not legible in the photos).
- The statue: the right hand's fingers are not cleanly parted, the lips are closed and the robe's lower hem is simpler than the real one.
- The plinth band (a prose record naming people) is left as a plain band; the statue's name plate too.
- The marble is one pale stone; the real one shows more warm and grey blocks close by (r074, r139).
- The sky is hung as for a view to the south-south-west (see the comment in the scene) so that the sun and the moon stay
  clear of the trees; the camera really looks north-east.
- Trees are leaf cards; lamps' exact places are estimated.

## Frame time
22 Dec 2026, opening view at 2560×1600, measured in turn with the earlier live version on a very busy machine (load
80–130): day best 10.0 ms against 10.0–11.1 ms, night best 13.6 ms against 10.3–13.3 ms; 376k triangles against 363k. On
quieter days that earlier version measured 7.5–8.4 ms. A clean measurement is still to be made. Hall 2–5 ms at 1280×800.

## History of the place
Ferdowsi died at Tus around 1020 and was buried in the garden of his own house; for centuries the grave had at most a
small dome-shrine ([Wikipedia](https://en.wikipedia.org/wiki/Tomb_of_Ferdowsi)). The Persian Wikipedia article records
that the grave was visited in 510 AH (about 1116), and that the tomb was destroyed and rebuilt several times until by
the 19th century the site lay under fields ([fa.wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_فردوسی)). The
Society for National Heritage (انجمن آثار ملی) took up the project and approved a design in 1307 SH (1928); a revised
design with the stepped roof was approved in 1312 SH (1933), and the building was finished in 1313 SH (1934), in time
for the poet's millenary celebration (its congress met in Tehran on 2–6 October 1934), whose final event was the
tomb's inauguration
([fa.wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_فردوسی),
[Wikipedia: Ferdowsi millenary](https://en.wikipedia.org/wiki/Ferdowsi_millenary)). The style deliberately echoes
Achaemenid Persepolis, with bull capitals and the winged figure, and the building is faced mainly with white marble
([Wikipedia](https://en.wikipedia.org/wiki/Tomb_of_Ferdowsi)). The first building lacked a sound foundation and
gradually settled, so it was repaired and rebuilt in the same form, the work finishing in 1347 SH (1968); a museum
north-west of the tomb was built in the same year ([fa.wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_فردوسی)).
Four marble panels on the faces of the cube carry 12 couplets of the Shahnameh each, the pool (south) face with the
opening couplets ([fa.wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_فردوسی)). A marble statue of the seated poet
stands in the garden beside the pool ([fa.wikipedia](https://fa.wikipedia.org/wiki/آرامگاه_فردوسی)); photos of the
Commons category [Tomb of Ferdowsi](https://commons.wikimedia.org/wiki/Category:Tomb_of_Ferdowsi) show the whole site.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs tomb-of-ferdowsi`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- The earlier full write-up of the scene: `docs/scenes/tomb-of-ferdowsi.md`.

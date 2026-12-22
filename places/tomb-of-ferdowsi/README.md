# «آرامگاه فردوسی» — Tomb of Ferdowsi

- **Persian / English:** «آرامگاه فردوسی» / Tomb of Ferdowsi (city «توس» / Tus, county «مشهد» / Mashhad)
- **Province / country:** «خراسان رضوی» / Razavi Khorasan, Iran (map pin 36.4861 N, 59.5175 E)
- **Scene:** `src/scenes/tomb-of-ferdowsi.js`, parts in `src/scenes/tomb-of-ferdowsi/`
- **Live:** https://orapom.github.io/iran-scenes/tomb-of-ferdowsi/
- **State:** built (`built: true` in `src/places.js`); last round of work 20 Dec 2026 (commit `1dd75db`)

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
The camera stands on the paving at the south coping of the statue's lily pond, eye height 1.6 m, and looks past the
seated statue to the tomb behind it on the left. This is the common visitor photo of the statue with the tomb (refs
r050, r082). Desktop / landscape: position (42.5, 1.6, 39.5), looking at (38.0, 3.2, 20.0), vertical fov 60°: the
statue with its plinth about a quarter of the frame height, seen about 35° from his front (face three-quarter, both
hands, the book), the tomb whole at the far left. Phone / portrait (aspect < 0.8): position (48.5, 1.6, 42), looking
at (39.1, 4.6, 24.3), fov 66° (×1.3 in portrait): the statue three-quarter at the right, the tomb's pool face and east
side at the left edge. Axes: x across (right +), y up, z toward the original pool camera; the tomb's cube is centred at
x = z = 0.

Why: the first rounds used the classic view along the long pool to the tomb (r086, r333). The owner then asked for the
statue to be in the scene; the statue really stands about 44° right of the pool axis, out of that frame, so on
20 Dec 2026 the camera moved to the pond (review 4 in `reviews/`). A portrait frame cannot hold the whole tomb and a
frontal statue from any spot (their bearings differ by 38–70°), so the phone shows only the tomb's edge.

## How it is built
| Part | File(s) | How |
|---|---|---|
| assembly, cameras, light | `src/scenes/tomb-of-ferdowsi.js` | Desktop and phone cameras switched by aspect, sun and a 4096² shadow map drawn once, fog and haze, day/night colours, the two water mirrors, the statue's time-sliced carving in `update()`. `?debug=1` exposes `window.__ferdowsi` (build ms, triangles); `window.__ferdCam` overrides the camera. |
| mausoleum | `src/scenes/tomb-of-ferdowsi/tomb.js` | Terrace with a 13-step flight between cheek walls and 6 vents per wing, ledge, lower tier, chamfered skirt, plinth (framed band on the pool face), cube with 12 fluted bull-capital columns, square sunk panels over the capitals, the winged figure on the pool face and a pierced quatrefoil on the other three, dentils, frieze, cornice, two attic blocks with 11 small X-shaped openings per face. Painted canvas sheets (colour + height → normal map); `paintPanel()` writes the verses after the first frames. |
| verses | `src/scenes/tomb-of-ferdowsi/texts.js`, `font.js` | The 48 couplets of the four panels (12 each), read from close photos and checked against the Shahnameh text; a nastaliq font (Open Font License 1.1) cut down to the 33 letters used, embedded as base64 WOFF2 with its licence. |
| stone, paving, lawn | `src/scenes/tomb-of-ferdowsi/tex.js` | Canvas textures, nothing loaded from files: pale grey-white veined marble ashlar, grey-buff paving slabs in running bond, noise, lawn. |
| garden and long pool | `src/scenes/tomb-of-ferdowsi/garden.js` | The long pool and coping, the quincunx of fountain posts with small jets and ripple rings, walks, knot beds of clipped box with roses, clipped ball trees, hedges, lawns, lamp standards, ground uplights, the paved forecourt, visitors (five kinds), the tree list. |
| water | `src/scenes/tomb-of-ferdowsi/water.js` | Planar mirror (three's `Reflector`, adapted from the Golestan Palace scene) over a pale green floor with darker bands at the walls and fresnel sky; reused for the lily pond in dark olive at 0.32 resolution. |
| lily pond | `src/scenes/tomb-of-ferdowsi/pond.js` | 12 × 16 m basin, pale coping, ~260 notched lily leaves with painted veins and white/pink flowers, a short bubbler, a 1.0 m clipped hedge in two runs, a stone bench, two dark lantern standards, paving with lamp pools at night. |
| statue | `src/scenes/tomb-of-ferdowsi/statue.js`, `carve.js` | Dark speckled granite plinth, rough-pitched marble slab, the seated poet at 1.6 × life carved as one signed-distance surface and meshed (surface nets with cavity shading) in Web Workers in 11 parts; a coarse carving appears first and stays as the stand-in in the mirrors. Marble shader with grey in the hollows; a small floodlight for night. |
| trees | `src/scenes/tomb-of-ferdowsi/trees.js` | Trunks, limbs and crossed leaf-card crowns (adapted from the Golestan Palace and Masuleh scenes): ash and elm, tall Eldar pines, cypresses, clipped ball trees; two instanced draws with wind sway. |

## Day and night
Day: a clear Khorasan day, the sun high on the left over the trees beside the tomb (screen position −0.12, 0.76),
light from direction (−0.72, 0.62, 0.3). Night: the tomb floodlit gold from below (lamp colour 1.0 / 0.74 / 0.5, read
from the dusk photo r333), lantern standards lit, warm pools of light on the paving, fountain caps glowing softly, the
statue lit by a small floodlight in the water in front of it (as in night photos c6 and s240), reflections in both waters.

## Eras
`today` only. The 1934 building and the 1964–1968 rebuild have the same form; the earlier tombs are not shown.

## Known gaps
- The statue's face reads harsher and blockier than the marble (eyes and brows at ~2.5 mm cells); turban wraps more
  regular than the real folds; the robe's lower folds and the book's pages simpler than the carving; the surface
  smoother than the weathered, sugar-grained marble.
- The verses are a painted texture with a carved look (normal map), not carved geometry.
- Night photos show the statue lit by several floods with hard shadows; the scene has one lamp plus soft spill.
- No flower borders by the pond. Paving lacks the real geometric pattern. Trees are card clumps, lighter and more
  regular than the real ashes and Eldar pines.
- The phone frame shows only the tomb's edge (by design, see above). The classic axial view along the pool is no longer
  the scene's view; the long pool and fountain posts are out of frame.
- The plinth band (a prose record naming people) is left as a plain band; the statue's name plate is left plain.
- Frame cost is over the ~6 ms budget (see below); start-up went over 1.5 s under load in round 6.
- Stale code comments: the header of `tomb-of-ferdowsi.js` still describes the classic pool view; the header of
  `tomb.js` still gives the first round's sizes while its constants hold the round-7 values.

## Frame time
Last measured in round 7 (build log 2026-12-20, `briefs/2026-12-20-progress.md`), on the build machine under load
(load average 6–9, noisy): 2560×1600 best day 7.5 ms, night 8.4 ms (other runs 11–20 ms while the load peaked);
1280×800 DPR 1 5.1 ms; 1920×1080 night 10.8 ms under load; 360–390k triangles. Start-up: view ready 1.0–1.1 s, the
coarse statue about 0.7 s later, then the fine one. Round 6 in quieter conditions: 2560×1600 day 5.6–8.4 ms, night
8.2–9.7 ms. Over the repo's ~6 ms budget.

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

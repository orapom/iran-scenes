# «تخت سلیمان» — Takht-e Soleyman

- **Persian / English:** «تخت سلیمان» / Takht-e Soleyman (as in `src/places.js`); county and city «تکاب» / Takab
- **Province / country:** «آذربایجان غربی» / West Azerbaijan, Iran
- **Scene:** `src/scenes/takht-e-soleyman.js`, parts in `src/scenes/takht-e-soleyman/`
- **Live:** https://orapom.github.io/iran-scenes/takht-e-soleyman/
- **State:** built (`today`, passes 1 and 2 on 15 Dec 2026); the refine round of 16 Dec and the `complete` era are briefed but not started

## What it is
Takht-e Soleyman is the sanctuary of Adur Gushnasp, one of the three great Zoroastrian fire temples of the Sasanian
era, on a travertine platform round a deep spring lake near Takab. In the 1270s the Ilkhanid rulers built a summer
palace on its ruins. An oval stone wall with round towers rings the site; the hollow cone of Zendan-e Soleyman stands
to the west. It is a UNESCO World Heritage Site (2003).

تخت سلیمان جایگاه آتشکدهٔ آذرگشنسب، یکی از سه آتشکدهٔ بزرگ زرتشتی دورهٔ ساسانی، است که بر سکویی از سنگ تراورتن
گرد دریاچه‌ای ژرف و چشمه‌سار نزدیک تکاب ساخته شده است. در دههٔ ۱۲۷۰ میلادی ایلخانان کاخی تابستانی بر ویرانه‌های آن
برپا کردند. دیواری بیضی‌شکل از سنگ با برج‌های گرد گرداگرد آن است و مخروط تهی زندان سلیمان در غرب آن دیده می‌شود.
این مجموعه در سال ۲۰۰۳ در فهرست میراث جهانی یونسکو ثبت شد.

## The viewpoint and why
The classic view most photos take: from raised ground on the south-south-east shore, eye 1.65 m above the ground,
across the still, deep blue lake to the north-west. On the far shore: the two broken piers of the Ilkhanid west iwan
with the stepped steel scaffold on the north side, fallen masonry, broken portico wall runs round the lake, the Sasanian
compound to the right; behind them the ring wall's stumps and towers, golden steppe hills, Zendan-e Soleyman on the
left and the far ranges, all mirrored in the lake. Measured on the best day photo `refs/fl/6330882153_e525876e46.jpg`;
night checked on `refs/fl/3395468508_03fc7d1fa8.jpg`. Site point (30, 61) looking at (−60, −38) (site metres, lake
centre at the origin), fov 36°. Phone (aspect < 0.8): 5.5 m west, 6 m north and 0.6 m lower, aimed closer on the iwan,
fov 44°.

## How it is built
| Part | File(s) | How |
|---|---|---|
| views, sun and moon, shadows, colours | `src/scenes/takht-e-soleyman.js` | two cameras; shadow-mapped key light (2048 map, redrawn only when the light moves); day/night colours; the site group turned so the view looks down −z |
| lay of the land | `src/scenes/takht-e-soleyman/geo.js` | from the excavation plans: lake outline, ring wall ellipse, outflow channel, hills with ridges and gullies, the platform, travertine lip and crust ridge |
| terrain, Zendan, foreground | `src/scenes/takht-e-soleyman/land.js` | one mesh in rings round the viewpoint, ground colour by zone, own exponential haze; Zendan as a lathed hollow cone with gullies and scree; grass tufts, reeds, ~1300 stones, shore slabs |
| ruins | `src/scenes/takht-e-soleyman/ruins.js` | one merged geometry: broken piers (`ragPier`), wall runs, arched walls, mounds; the iwan, portico runs, kerb, the Sasanian compound, the fire temple's modern shelter, the Anahita temple walls, ring wall (200 segments with breaches) and 38 towers; instanced steel scaffold |
| masonry | `src/scenes/takht-e-soleyman/stone.js`, `textures.js` | rubble, rubble with Ilkhanid brick facing, fallen heaps, shelter; projected in site space so courses stay level; rain streaks, damp foot, dust; generated data textures (rubble and 24 × 6 cm brick) |
| lake | `src/scenes/takht-e-soleyman/lake.js` | a planar mirror at 0.4 resolution; ruffles and cat's-paws, teal over the shelf, cobalt over the deep shaft; moon glitter and star points at night; the outflow channel's water |
| shared | `src/scenes/takht-e-soleyman/shade.js`, `noise.js` | uniforms, wind, the eight night lamps; seeded noise |

No photo or image file is used. `?debug=1` exposes `window.__ts` (start-up times per part, camera override).

## Day and night
Day: the sun high on the left (south-west), fully in frame; the ruins' left faces lit, shadows falling right and
towards the viewer, as in the photos. Night: the moon at the same screen point with its glitter path in the lake, a
few tiny trembling star reflections, and eight small warm ground uplights at the foot of the iwan and the northern
ruins. Only the uplights on the Anahita temple ruins are confirmed by a night photo (`fl/3395468508`); the other lamp
positions are guessed. Most walls stay dark.

## Eras
`today` only in code. A second state, `complete`, is briefed (`briefs/2026-12-15-takht-e-soleyman-eras-task.md`) but
not started: either the Sasanian fire temple of about the 6th century or the Ilkhanid palace of about 1275, whichever
is better documented for this view, with the iwan whole under its vault, the domed fire temple, arcades round the lake,
the oval wall with towers, and lustre tiles if Ilkhanid. The brief asks for at least 20 plans, reconstructions and
sister buildings; none are collected yet, so no reconstruction evidence is listed in SOURCES.md. The same camera will
be used for both eras.

## Known gaps
From the second outside review (`reviews/2026-12-16-codex-codex.md`, realism 5/10, accuracy 6/10); points 1–4
confirmed by the orchestrator on photos w9, w12 and 4163316895, not yet fixed:
1. central ruins: bulky rounded breaks and a regular block grid; real faces are flatter irregular rubble with a narrow
   high shoulder on the scaffold side and daylight through a breach between the walls;
2. lake rim: the near shore reads as loose dirt and the far edge as laid blocks; real: a pitted rock shelf with
   undercut ledges and a dark waterline; reeds repeat;
3. scaffold: a sparse dark staircase; real: dense pale silver-grey steel with several rows of tubes and bracing;
4. far bank: isolated rubble lumps instead of linked wall runs, and the low rounded vault left of the main ruin;
5. Zendan too close and too deeply fluted (not yet checked);
6. phone at night: the uplight pools swallow the masonry (not yet checked).
From the pass-2 log: pier faces busier with holes than the real ones; stone a touch too orange; short moon glitter;
Zendan's crater cannot be seen from this low view; mid-distance hills softer than the real gullied slopes; ring wall
and towers barely read.

## Frame time
- Pass 2 log, 15 Dec 2026, 2560×1600, 30 frames, machine under heavy load from other jobs: day 6.3 ms, night 7.7 ms;
  phone 3.5 / 3.8 ms; start-up 1.3–1.7 s (ruin geometry ~0.3 s).
- Headless review capture, 16 Dec 2026, 2560×1600: day 5.55 ms, night 10.03 ms; phone 5.5 / 3.92 ms; start-up ~1.0 s.
The refine brief caps it at 10 ms at 2560×1600; the repo budget is ~6 ms.

## History of the place
Takht-e Soleyman, "Throne of Solomon", lies in a volcanic valley in West Azerbaijan; the site holds traces of a 5th
century BC Achaemenid occupation and later Parthian settlement
([Wikipedia](https://en.wikipedia.org/wiki/Takht-e_Soleyman)). The fire of Adur Gushnasp, one of the three highest
grade Zoroastrian fires, was brought here in the late 4th or early 5th century
([Wikipedia: Adur Gushnasp](https://en.wikipedia.org/wiki/Adur_Gushnasp)), and the Sasanian fire temple dates from
the 5th century ([Wikipedia](https://en.wikipedia.org/wiki/Takht-e_Soleyman)). The temple is the only one
of the three great fires whose building has been found; it was identified from a Sasanian bulla reading "High-priest
of the house of the fire of Gushnasp" ([Wikipedia: Adur Gushnasp](https://en.wikipedia.org/wiki/Adur_Gushnasp);
[Encyclopaedia Iranica: Ādur Gušnasp](http://www.iranicaonline.org/articles/adur-gusnasp-an-atas-bahram-see-atas-that-is-a-zoroastrian-sacred-fire-of-the-highest-grade-held-to-be-one-of-)).
The Byzantine emperor Heraclius sacked it in 623/4 during the war of 602–628; the fire was saved and the temple
quickly rebuilt ([Wikipedia: Adur Gushnasp](https://en.wikipedia.org/wiki/Adur_Gushnasp)). The fire probably went
out in the late 10th or early 11th century. Under the Ilkhanate a summer palace was built on the ruins, begun after
Abaqa Khan's accession, possibly in 1271, and completed under his son Arghun
([Wikipedia](https://en.wikipedia.org/wiki/Takht-e_Soleyman)). The names linked with Solomon, such as
Zendan-e Soleyman, the hollow volcanic cone about 100 m deep nearby, are later folk names. UNESCO inscribed the site on the
World Heritage List in 2003 ([UNESCO](https://whc.unesco.org/en/list/1077/)). Photos:
[Commons category Takht-e Soleyman](https://commons.wikimedia.org/wiki/Category:Takht-e_Soleyman).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs takht-e-soleyman`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

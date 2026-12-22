# «طاق بستان» — Taq-e Bostan

- **Persian / English:** «طاق بستان» / Taq-e Bostan (as in `src/places.js`); city «کرمانشاه» / Kermanshah
- **Province / country:** «کرمانشاه» / Kermanshah, Iran
- **Scene:** `src/scenes/taq-e-bostan.js`, parts in `src/scenes/taq-e-bostan/`
- **Live:** https://orapom.github.io/iran-scenes/taq-e-bostan/
- **State:** built (one build pass, commit `0a4224a`, 15 Dec 2026); the refine round after the outside review of
  16 Dec 2026 has not been done yet; the `complete` era is briefed but not started.

## What it is
Taq-e Bostan is a group of Sasanian rock-cut arches (iwans) and reliefs at the foot of a limestone cliff on the
north-east edge of Kermanshah, beside springs that feed a large pond. The oldest relief shows the investiture of
Ardashir II (379–383); the small iwan carries two kings with Pahlavi inscriptions naming Shapur II and Shapur III; the
large iwan, with its winged victories, investiture scene, armoured horseman and royal hunts, is dated to Khosrow II
(590–628). It is one of the finest groups of late Sasanian court sculpture.

طاق بستان مجموعه‌ای از ایوان‌های صخره‌ای و نقش‌برجسته‌های ساسانی در پای صخرهٔ آهکی کوه، در شمال‌شرقی شهر کرمانشاه
است که چشمه‌هایش استخر بزرگی را در برابر آن پر می‌کنند. کهن‌ترین نگاره تاج‌گیری اردشیر دوم است؛ در طاق کوچک دو شاه
با کتیبه‌های پهلوی (شاپور دوم و شاپور سوم) دیده می‌شوند و طاق بزرگ، با فرشته‌های بالدار، صحنهٔ تاج‌گیری، سوار زره‌پوش
و شکارگاه‌ها، به روزگار خسرو پرویز نسبت داده می‌شود.

## The viewpoint and why
The classic photo spot: on the near (south-east) shore of the pond, a little right of the big iwan's axis, about 84 m
from the carved fronts, looking north-west at the cliff (camera (5, 3.1, 84) → (5, 9.8, 0), vertical fov 44°). From
here the big iwan, the small iwan to its right, the open relief panel further right, the two great plane trees on the
left, the hill with pines on the right and the massif behind all fit, doubled in the still pond. Reference photos of
this view: `refs/wm-01.jpg` and `refs/itto-taghe-bustan-kermanshah.jpg` (day), `refs/itto-taqe-bostan-rock-reliefs-2021.jpg`
(night, blue hour). The site plan came from the aerial `refs/wm-07.jpg`. On a phone (aspect < 1) the camera steps
12 m nearer and 2 m right and tilts up a little. The camera was moved in from ~87 m (photo estimate) to 84 m because
the arches looked too small.

## How it is built
| Part | File(s) | How |
|---|---|---|
| camera, rock material, assembly | `src/scenes/taq-e-bostan.js` | camera and phone nudge, sun direction, triplanar limestone material (two scales, perturbed normal) over vertex colours, one-time 4096² shadow map, `FogExp2`, day/night colours, `window.__taq` debug handle with `?debug=1` |
| cliff, ground, massif | `src/scenes/taq-e-bostan/cliff.js` | `SITE` (carved fronts and pond in metres); height-field cliff with Worley flat facets, gullies, joints, the ridge falling right into a grassy hill; recesses for the fronts; walk, garden, pond hollow; hazy stratified massif; a coarse copy for the mirror; hidden triangles culled |
| iwans and relief panel | `src/scenes/taq-e-bostan/iwans.js` | big iwan front slab, arch, five stepped merlons, platform and steps, bead moulding, barrel vault, side and back walls; small iwan (front, surround, vault, back wall); relief panel with frame and ledge; railings and flood fittings |
| carvings and textures | `src/scenes/taq-e-bostan/tex.js` | drawn in code at start-up: limestone detail tile (albedo + normal), water noise, carved faces as height canvases → albedo + normal (tree-of-life pilasters, winged victories, investiture and horseman, boar and deer hunts, the two kings, the panel) |
| night lights | `src/scenes/taq-e-bostan/light.js` | boxed spot lights in the shader (up to 16 per material: floods, washes, park lamps) with feathered edges, scaled by `uNight` |
| pond | `src/scenes/taq-e-bostan/water.js` | planar mirror at 0.28 resolution, breeze patches and glassy streaks, weedy bed close by, long broken light streaks at night |
| park | `src/scenes/taq-e-bostan/park.js` | plane trees, elms, ash, poplars, pines, bushes, stones along the pond edge, lamp posts, visitors, geese and a blue boat, near-bank grass cards, the buildings on the hill |
| trees | `src/scenes/taq-e-bostan/trees.js` | 3D trees (tapered trunk and limbs, leaf-clump crowns, plane-tree bark and leaf textures, wind sway), two instanced draws |
| geometry helper | `src/scenes/taq-e-bostan/geo.js` | quads, boxes and grids in a local frame |

## Day and night
Day: sun high on the right over the hill (`SUN_NDC = [0.6, 0.87]`), raking the cliff facets and the carved fronts.
Night (from the night photos): warm amber/gold floods inside both iwans and on the big front, a cool white flood on
the relief panel, a faint cool wash up the cliff, park lamps along the walk, and the lit arches and lamps lying in the
pond as long broken streaks; the moon stands where the sun does.

## Eras
`today` only. A second state `complete` (about AD 620: reliefs crisp and painted where evidence supports it, the
crenellation over the great arch whole, the unfinished parts completed modestly, the royal garden and pool) has a
brief in `briefs/2026-12-15-taq-e-bostan-eras-task.md` but has not been started; no evidence for it is collected yet.

## Known gaps
From the outside review of 16 Dec 2026 (`reviews/2026-12-16-codex-codex.md`, with the orchestrator's check in
`briefs/2026-12-16-later.md`), not fixed yet:
1. The grottoes read as shallow panels in rectangular frames; the real vaults are deep and cut into continuous rock.
   The small iwan's square surround should go (the big iwan's stepped crenellated top stays: it is real).
2. The big iwan's figures, especially the horseman, read as outlines; they need volume, fractures and mineral streaks.
3. The cliff reads as a broad sheet with vertical grooves; the real one has diagonal bedding, broken shelves and
   angular masses.
4. Thresholds meet the path at grade and a uniform grass strip borders the pond; the real site has a raised rock
   bench with a narrow channel and an irregular stone-lined pond edge.
5. The relief panel reads as a tiled plaque; it lacks projecting bodies, drapery and the prone figure beneath.
6. Night: big grotto peach, small one dim, panel in a hard white circle (real: both vaults warm yellow, a softer cool
   wash on the right).
7. The left trees have straight angular forks and dense clumps.
8. Both phone frames clip the relief panel.

The build log adds: the massif lacks the real cliff bands; visitors are simple figures; the walk reads as a thin band;
the night sky is full night while the reference is blue hour; the code comment on the phone step says 24 m but the
code moves 12 m. Night frame time is above the ~6 ms budget.

## Frame time
Measured headless (M-series GPU, as recorded in the build log of 15 Dec 2026 and `docs/scenes/taq-e-bostan.md`),
ten-frame averages:
- End of the build pass, 2560×1600: day 5.3–5.6 ms, night 7.5–7.9 ms; phone 375×812: day ~4.3 ms, night ~4.4 ms.
  Scene build 0.69 s, page start-up ~1.3–1.8 s.
- Outside-review render batch (16 Dec), 2560×1600: day 6.3 ms, night 9.8 ms; phone 750×1624: day 8.32 ms, night
  5.18 ms; start-up 1.27–1.6 s.

## History of the place
Taq-e Bostan lies about 5 km from the centre of Kermanshah, in the Zagros, where springs at the foot of the rock still
feed a large basin ([Wikipedia](https://en.wikipedia.org/wiki/Taq-e_Bostan)). The oldest monument is the open relief
of the investiture of Ardashir II (379–383), who receives the diadem from Shapur II with Mithra at the left and a fallen enemy
under foot, most likely the Roman emperor Julian ([Wikipedia](https://en.wikipedia.org/wiki/Taq-e_Bostan)). The small
iwan shows two standing kings whose Pahlavi inscriptions name Shapur II and Shapur III; it has been suggested
that it was made under Shapur III ([Wikipedia](https://en.wikipedia.org/wiki/Taq-e_Bostan)). The large iwan is the youngest and
grandest monument, created under Khosrow II (r. 590–628) ([Livius](https://www.livius.org/place/taq-e-bostan/taq-e-bostan-large-cave/)),
though some scholars date it to other reigns. Its front has two winged victories in the spandrels; inside, the back
wall shows an investiture over a mounted armoured king, usually taken as Khosrow II on his horse Shabdiz, and the side
walls show a royal boar hunt from boats and a stag hunt
([Livius](https://www.livius.org/place/taq-e-bostan/taq-e-bostan-large-cave/),
[Wikipedia](https://en.wikipedia.org/wiki/Taq-e_Bostan)). In the 19th century a Qajar relief was added above, showing
the governor Mohammad-Ali Mirza Dowlatshah before Fath-Ali Shah ([Wikipedia](https://en.wikipedia.org/wiki/Taq-e_Bostan)).
The site was entered on Iran's national heritage list in 1932 (Dey 1310) as number 172
([Persian Wikipedia](https://fa.wikipedia.org/wiki/طاق_بستان)). Photos: the Commons category
[Taq-e Bostan](https://commons.wikimedia.org/wiki/Category:Taq-e_Bostan).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs taq-e-bostan`).
  No page or image URLs were recorded when the photos were saved, so fetching them again is not possible yet.
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

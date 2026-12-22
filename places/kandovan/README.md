# «کندوان» — Kandovan

- **Persian / English:** «کندوان» / Kandovan (as in `src/places.js`); county and city «اسکو» / Osku
- **Province / country:** «آذربایجان شرقی» / East Azerbaijan, Iran
- **Scene:** `src/scenes/kandovan.js`, parts in `src/scenes/kandovan/`
- **Live:** https://orapom.github.io/iran-scenes/kandovan/
- **State:** built (pass 1 and pass 2 on 15 Dec 2026, refine round on 20 Dec 2026; a second outside review is not acted on yet)

## What it is
Kandovan is a lived-in cliff village on the slopes of Mount Sahand, south of Tabriz near Osku. Its oldest homes are
dug into tall cones of soft volcanic tuff (locally «کران», karan) left when wind and rain cut into the ash of the
volcano; ordinary flat-roofed houses of rubble, mud and brick climb the slope between and below the cones. Tradition
says people fled here from the Mongol raids. It is one of the few rock villages in the world still lived in.

کندوان روستایی صخره‌ای و هنوز مسکونی در دامنهٔ کوه سهند، نزدیک اسکو و جنوب تبریز است. خانه‌های کهن آن در دل
مخروط‌های بلند توف آتشفشانی (کَران) کنده شده‌اند که باد و باران از خاکستر آتشفشان سهند تراشیده است؛ خانه‌های بام‌صاف
سنگی، گلی و آجری در میان و پایین این مخروط‌ها بر شیب بالا می‌روند. روایت‌ها می‌گویند مردم در زمان یورش مغول به این
صخره‌ها پناه آوردند.

## The viewpoint and why
The classic spot most photos use: across the valley from the village, about 120 m from the stream, with the stream
and its trees at the foot of the frame. Above them the flat-roofed houses climb the slope, then the band of tuff
cones, then pale ash and the dry hill. Camera `pos (0, 46, 178)`, `look (4, 44, -40)`, fov 40°; pass 1 lifted the
camera to y = 46 so the trees fill only the foot of the frame. Matched to the noon view `refs/a-Kandavan-village-22.jpg`
(also a-2 and c42). On a phone (aspect < 0.8) the camera moves 4 m right, 7 m up and 12 m in and looks 16 m further
right, so one whole cone group is centred. Only what falls inside these two views is built (`inView`), so all the
detail goes into this one frame.

## How it is built
| Part | File(s) | How |
|---|---|---|
| ground: stream, house terraces, cone band, ash, hill | `src/scenes/kandovan.js` | a slope coordinate with wandering contours and a stepped height profile; gullies, rock bands, fbm; one grid at 1.6 m near the village, coarser further out; per-vertex colours; steppe shrub dots drawn in the terrain shader |
| tuff cones (karan) | `src/scenes/kandovan/cones.js` | all cones in one geometry: blunt lumpy thumbs fused on wide rock masses, 2–5 deep clefts, notches, overhangs, snapped tops, hollows on the side facing us; `surf` / `inside` helpers; `bakeShadows` ray-marches toward the sun into vertex colours |
| cone openings | `src/scenes/kandovan.js` | doors in niches with rough stone steps and timber lintels, windows (some blue), dark hollows, small balconies |
| houses, lanes, terrace walls | `src/scenes/kandovan.js`, `src/scenes/kandovan/geo.js` | rubble, mud or brick walls, flat roofs with joist ends and roof clutter, balconies, outside stairs; loose broken rows; stepped lanes in short flights; weathering shader |
| textures | `src/scenes/kandovan/textures.js` | canvas-drawn at start-up: tuff (with normal and roughness), wall atlas, window and door atlas with a night glass mask, ground, glow sprite |
| trees | `src/scenes/kandovan/trees3d.js` | poplar, willow, elm, walnut, apricot; trunk plus lobed crowns of leaf cards, two instanced draws, swaying |
| stream, stones, far mountains | `src/scenes/kandovan.js` | a reflective strip; one instanced mesh of up to 700 stones; a displaced plane for the hazy Sahand ranges |
| night light | `src/scenes/kandovan.js` | lamp light baked per vertex (`bakeLamps`, `nightPatch`), glowing window glass, additive glow sprites |

No photo or image file is used; every texture is drawn at start-up. `?debug=1` exposes `window.__kandovan` (build
times per section, counts, `tris()`).

## Day and night
Day: dry, clear highland light, the sun disc high on the right over the hill, the key light from the right and high so
the slope facing us is sunlit as in the day photos; sun shadows of the cones are baked. Night (from the dusk and night
photos mn-2831654/55/57 and night-commons.jpg): the cones are dark rock under a grey-blue moon; pools of sodium and
white light from pole lamps along the road and lanes and lamps by the houses; warm or white floodlights on about 10 %
of the tall cones and one magenta group; about 30 % of house windows lit, 28 % of lit cone windows cool white LED; the
hill is dark.

## Eras
`today` only.

## Known gaps
From the second outside review (`reviews/2026-12-20-codex-codex.md`, realism 5/10, accuracy 5/10), not yet checked
or acted on:
- the cone band still reads as a row of smooth, similarly tapered cones; real rock has overlapping spurs, blunt
  shoulders and deep clefts (ra-Kandov10);
- the lower half reads as a separate estate of houses; real masonry climbs between the cones with shared retaining
  walls (a-11);
- cave openings read as black circles and blue dots, without depth, sills and frames (a-4);
- at night on the phone the upper cones vanish and the village breaks into isolated squares;
- stairs are long straight runs; real ones are short irregular flights with landings (ra-Kandova4);
- house facades repeat; no utility wires; the hill fills too much of the phone frame; trees form one band.
From the refine log: houses keep clean box edges and level roofs; cone surfaces are smoother than real tuff close up;
no people, cars or animals; the stone-lined stream channel with railings (c30) is not built; spring photos show a
greener hill.

## Frame time
Refine round, 20 Dec 2026 (headless, load average about 4, 40 frames, `?debug=1`):

| View | Day | Night |
|---|---|---|
| 2560×1600 | 7.9 ms | 7.2 ms |
| 375×812 phone | 4.9 ms | 4.6 ms |
| 1920×1080 at DPR 1 | 5.5 ms | 7.1 ms |

Start-up 1.51–1.60 s (build 1.10–1.16 s). Above the repo budget of ~6 ms, within the refine brief's limit of 10 ms.

## History of the place
Kandovan lies in the foothills of Mount Sahand in Osku County, East Azerbaijan; its homes are cut into non-welded
ignimbrites (ash-flow tuffs) from Sahand's eruptions, the same kind of rock as the cave homes of Cappadocia
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). The rock cones are called karan locally. When the village
was first dug is not known for certain: it is usually dated to the late 13th or early 14th century, with claims of
older use ([History Hit](https://www.historyhit.com/locations/kandovan-village/)). A local account says its people
came from a nearby ruined village to escape a Mongol attack ([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)).
The village is still lived in: the census counted 601 people in 2006, 586 in 2011 and 450 in 151 households in 2016
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). In recent times it has also become a tourist destination
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). Photos:
[Commons category Kandovan](https://commons.wikimedia.org/wiki/Category:Kandovan).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kandovan`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

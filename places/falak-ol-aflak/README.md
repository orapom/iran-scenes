# «قلعه فلک‌الافلاک» — Falak-ol-Aflak Castle

- **Persian / English:** «قلعه فلک‌الافلاک» / Falak-ol-Aflak Castle (as in `src/places.js`); city «خرم‌آباد» / Khorramabad
- **Province / country:** «لرستان» / Lorestan, Iran
- **Scene:** `src/scenes/falak-ol-aflak.js`, parts in `src/scenes/falak-ol-aflak/`
- **Live:** https://orapom.github.io/iran-scenes/falak-ol-aflak/
- **State:** built (one pass committed, `15d02aa`, 2026-12-15); a refine round and a `complete` era are briefed but not started

## What it is
Falak-ol-Aflak is the fortress of brick and rubble stone on a steep rocky hill in the middle of Khorramabad. Its round
towers, crenellated walls and two courtyards are the landmark of the city and of Lorestan. It is dated to the Sasanian
period and often identified with the Sasanian stronghold of Shapurkhast; much of what stands today comes from later
rebuilding and 20th-century restoration. Today it holds museums.

قلعهٔ فلک‌الافلاک دژی از آجر و لاشه‌سنگ بر تپه‌ای سنگی و پرشیب در میانهٔ شهر خرم‌آباد است. برج‌های گرد، باروهای
کنگره‌دار و دو حیاط آن نماد خرم‌آباد و لرستان است. بنیاد آن را به دورهٔ ساسانی نسبت می‌دهند و بسیاری آن را همان دژ
«شاپورخواست» می‌دانند؛ بخش بزرگی از بنای کنونی حاصل بازسازی‌های دوره‌های بعد و مرمت‌های سدهٔ بیستم است. امروز در آن
موزه برپاست.

## The viewpoint and why
The camera stands in the park below the entrance side, at (22, 5, 108), looking up at (13, 29, 0) with a vertical field
of view of 38° (x along the entrance front, z toward the town, y up, park level y = 0, metres). This is the classic spot
most photos use: the best day reference, `itto-ghaleye-falakolaflak-khoramabad.jpg`, and the Commons photo
`wm-960px-Falakolaflak.jpg` are taken from here. From left to right the frame shows the long receding wall to a small
far tower, the tall slim tower, the great two-tiered corner tower in the middle, the lower curtain, the gate block with
its two tall latticed windows and arched door, and the big round tower on the right. Below: the grey rock slope with
ivy, shrubs and flower beds, the diagonal retaining wall of the ramp to the gate, a pale conglomerate knob with a small
cave, and pines and cypresses at the park's edge. Beyond: two hazy rings of Zagros ridges and the town's blocks at the
sides. The plan of the castle was taken from aerial photos (`refs3/a35-1.jpg`, `itto-falakolaflak-shapurkhast-citadel.jpg`).
The best night reference is `itto-night-view-falakol-aflaak-castle-khoramabad.jpg`. The outside review kept "the uphill
viewpoint" as right.

## How it is built
| Part | File(s) | How |
|---|---|---|
| camera, hill, layout, lights | `src/scenes/falak-ol-aflak.js` | Camera; analytic hill (`hillAt`, `heightAt`): a plateau 32 m above the park, a rounded rectangle falling to the park with fbm roughness; the castle plan (5 towers, 7 walls); the ramp's retaining wall and lanterns; terrain grid with vertex colours by zone; rock, plant and lantern placement; baked sun shadows and night lamp light; materials with a weathering shader; far ridges and town blocks; `applyColors` for day and night. |
| castle | `src/scenes/falak-ol-aflak/castle.js` | `buildCastle(plan)`: tapered drums (the corner tower in two tiers with a step), curtain walls, gate block, corbel course, parapet, walkway, irregular round-headed merlons, floodlight brackets, opening decals from an atlas, the floodlight list and an `inside()` test for the shadow bake. Rubble stone below, brick above. |
| textures | `src/scenes/falak-ol-aflak/textures.js` | Canvas textures drawn at start-up (albedo, normal, roughness): brick with levelling joints and dark bands, rubble stone with brick courses, hill rock, ground, the openings atlas, the ramp's block masonry. `glowSprite()` is exported but unused. |
| plants | `src/scenes/falak-ol-aflak/veg.js` | Every plant as textured cards merged into one mesh, plus a mesh of trunks and stems: ivy mats and curtains, creeping junipers, shrubs (some flowering), grass tufts, Eldar pines, cypresses, broadleaf trees. Wind sway, night lamp light. Cards built only inside the desktop or phone view. |
| rocks | `src/scenes/falak-ol-aflak/rocks.js` | `angularRock()`: lumpy icosahedron cut by planes into flat fractured faces and bedded ledges; optional cave (the conglomerate knob). |
| geometry helper | `src/scenes/falak-ol-aflak/geo.js` | `Geo`: quads, boxes and grids with vertex colour, merged into one geometry per material. |
| site map | `src/scenes/falak-ol-aflak/sitemap.js` | The map of the place for the page's «نقشه» panel (`src/lib/sitemap/`): three levels (park and town, hill top, ramparts); built: the park, the slope, the ramp, the road, the landing, the gate, the five towers and the outer walls (outside); not built yet: the true plan's halls and rooms, both courts, the roofs and rampart walks. Explore mode (walk the park, the slope, the ramp, the landing; fly) comes with it. Fit to the earth in NOTES.md. |
| old trees | `src/scenes/falak-ol-aflak/trees3d.js` | Instanced crossed-card trees from pass 1; not imported any more (replaced by `veg.js`). Dead code. |

## Day and night
By day a hard key light from the left and the viewer's side (key 3.1, hemisphere 0.75), with sun shadows baked into
vertex colours; the sun sits high on the left over the slim tower. By night (from the night reference photo) the castle
is floodlit gold-orange from the foot of its walls with darker crowns, yellow hot spots at the drums' feet and on the
big tower's step, sodium-coloured lanterns along the ramp and the park path, and lit windows in the town. The night lamp
light is baked per vertex from all floods, hot spots and lanterns and added in the shader at night.

## Eras
`today` only. A `complete` state (the double enclosure with its twelve recorded towers, moat and gate, the fortress in
full use with old Khorramabad low around it) has a brief in `briefs/2026-12-15-falak-ol-aflak-eras-task.md` but has
not been started; no reconstruction evidence has been collected yet.

## Known gaps
The refine round of 22 Dec 2026 (`briefs/2026-12-22-progress-refine.md`) handled the seven points of the outside review
(`reviews/2026-12-16-codex-codex.md`) and the four of the orchestrator review
(`reviews/2026-12-19-orchestrator-orchestrator-review-19-dec-fresh-frames-.md`). Still left:
- Site map (22 Dec 2026): the inside is not built (courts, halls, rooms, roofs, rampart walks: on the map, greyed); the scene's castle is broader than the true plan (NOTES.md, "Site map"), so its towers sit 8–39 m from the real ones.
- The brick still shows a faint diagonal hatching at middle distance (the wandering courses alias); no single eroded
  bricks or mortar loss in 3D.
- The landing's retaining wall and the road's parapet read stronger than in itto-ghaleye, where plants hide most of them.
- The slope's ivy is cards over a green ground colour: close up the leaf mats still read as stamps; the beds of red
  barberry are one long band on the upper left.
- The sun is clear, the reference sky overcast; front faces are evenly lit (little sun and shade contrast).
- At night the uplight rings sit behind the shrubs and read as glow, not as lamps; the lower slope is dim (as in the
  night photos, though the orchestrator asked for more there).
- Left over from pass 2: the town barely visible; the park foreground of the photo (gate piers, railings, kiosk) and the
  river not modelled; ridges smooth without rock bands.
- The damage of March 2026 (see History) is not shown, and no decision about it is recorded.

## Frame time
Refine round, 22 Dec 2026, headless preview at 2560×1600 (not the reference laptop), lowest of four runs of 60 frames
while other workers loaded the machine (load average about 25): day 4.6 ms, night 4.7 ms; phone 2.1 ms; start-up about
1.3–1.6 s (scene build about 0.9 s: textures 358 ms, castle bake 200 ms); 83k plant cards, 435k triangles. Pass 2 was
day 6.33 ms, night 4.97 ms. Not yet measured on the M3 Pro the 6 ms budget refers to. `?debug=1` exposes
`window.__falak` with build timings and counts.

## History of the place
The fortress stands on a hill in the centre of Khorramabad and is dated to the Sasanian period (224–651); it is also
called Shapurkhast Castle ([Wikipedia](https://en.wikipedia.org/wiki/Falak-ol-Aflak)). The Sasanians founded a city
named Shapurkhast near present-day Khorramabad, and the fortress is believed to be its stronghold, with government and
military use ([Persian Wikipedia](https://fa.wikipedia.org/wiki/فلک‌الافلاک)). The building covers about 5,300 m², with
eight towers, two courtyards (22.5 × 31 m and 21 × 29 m, each with four towers) and about 300 merlons; its tallest wall
rises 23 m above the hill, and a well cut through the rock, nearly 40 m deep, reaches the Golestan spring
([Persian Wikipedia](https://fa.wikipedia.org/wiki/فلک‌الافلاک)). Archaeological studies found an outer two-layered
rampart with twelve towers, of which only two remain, northwest and southwest of the present fortress
([Wikipedia](https://en.wikipedia.org/wiki/Falak-ol-Aflak)). In later centuries it was the seat of the rulers of Lesser
Lur and of the governors of Lorestan, and under the Qajars an administrative and military centre
([Persian Wikipedia](https://fa.wikipedia.org/wiki/فلک‌الافلاک)). Under the Pahlavis it was an army depot, then a prison
for exiles and political prisoners until 1968, after which it became a museum complex
([Wikipedia](https://en.wikipedia.org/wiki/Falak-ol-Aflak)). It was entered on Iran's National Heritage list as number
883 on 10 Mehr 1348 (October 1969) ([Persian Wikipedia](https://fa.wikipedia.org/wiki/فلک‌الافلاک)). On 8 March 2026
strikes damaged several sections, destroyed the museum and injured five museum workers
([Wikipedia](https://en.wikipedia.org/wiki/Falak-ol-Aflak)). More photos:
[Commons category](https://commons.wikimedia.org/wiki/Category:Falak-ol-Aflak).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs falak-ol-aflak`).
  No per-photo URLs were recorded when the photos were saved (pass 1 and 2, 15 Dec); the pages they came from are under
  "Other sources".
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

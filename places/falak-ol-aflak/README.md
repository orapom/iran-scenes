# «قلعه فلک‌الافلاک» — Falak-ol-Aflak Castle

- **Persian / English:** «قلعه فلک‌الافلاک» / Falak-ol-Aflak Castle (as in `src/places.js`); city «خرم‌آباد» / Khorramabad
- **Province / country:** «لرستان» / Lorestan, Iran
- **Scene:** `src/scenes/falak-ol-aflak.js`, parts in `src/scenes/falak-ol-aflak/`
- **Live:** https://orapom.github.io/iran-scenes/falak-ol-aflak/
- **State:** built at its true plan, outside and inside, walkable (22 Dec 2026); a `complete` era is briefed but not started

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
The camera stands in the park below the entrance side, at (1, 2, 99.3), looking up at (3.2, 18.6, 0) with a vertical
field of view of 30° (phones: 32°, a little higher). The place was solved from the best day reference, `itto-ghaleye`,
against the measured plan: tower edges within 3 px, the eye 17 m below the first court, 93 m from the great tower. The
frame is a little wider than the photo, for the sun and the moon. From left to right: the long receding wall, the tall
slim tower 7, the great two-tiered corner tower 8, the lower curtain, the gate with its two tall latticed windows, and
the round tower 1. Below: planted slopes, the long retaining wall of the road, a pale rock with a small cave, pines, and
the park's fence with its brick piers and lanterns. The best night reference is `itto-night-view`.

## How it is built
Everything is placed from one measured plan (`plan.js`; NOTES.md, "The plan"). x, z in the scene's metres, y up, the park
at 0, the first court at 19 m. The inside is made only when explore mode or the site map first asks for it, and is hidden
while the camera is down in the park, so the opening view does not pay for it.

| Part | File | What |
|---|---|---|
| scene | `src/scenes/falak-ol-aflak.js` | camera, terrain mesh and colours, road, retaining walls, planting, lanterns, floodlights baked per vertex, ridges, town, explore mode |
| plan | `plan.js` | the measured plan: eight towers, walls, outline, road, heights |
| hill | `land.js` | the ground: a smooth surface through measured heights, the road's bed, the yard, zones |
| towers and walls | `shell.js` | battered towers, walls, ~300 round-headed merlons, windows, the gate's opening |
| gate front | `gate.js` | pilasters, pointed hoods, two latticed windows, a plain tile medallion (nothing written: not legible) |
| courts | `courts.js` | paving, two pools, drains, the four fronts of each court, corner gateways, pipes, benches, steps |
| rooms | `rooms-plan.js`, `rooms.js` | 37 halls, rooms and anterooms with brick vaults on arches, pillars, doors, latticed windows; own baked light |
| ways through | `passages.js` | the lobby behind the gate, the ramp with its balustrade, the open passage, the vaulted corridor, the stairs to the west hall and to the roof |
| roofs | `roofs.js` | two roof levels, steps between them, vents over the rooms, the hut over the stair |
| museum cases | `cases.js` | glass cases with plain clay jars and bowls (types, not real pieces) |
| inside | `inside.js` | puts courts, rooms, ways and roofs together with materials and night lamps; the old pine of the second court |
| park fence | `fence.js` | brick piers, iron railings, lanterns |
| rocks, plants | `rocks.js`, `veg.js` | cut and bedded rock; ivy, junipers, shrubs, grass, pines, cypresses, broadleaf trees |
| helpers | `geo.js`, `panel.js`, `part.js`, `textures.js` | geometry store, walls with arched holes, a part shown alone, all textures drawn in code |
| site map | `sitemap.js`, `relief.js` | two floors (park to halls; roofs), every room named, drawn from the same plan |

On foot: the park → the road up → the yard → the gate → the lobby → the ramp → the first court → the portal's stair → the
west hall → the second court and its rooms → the lane → the stair to the roof. A flood-fill test reaches every room.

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
- Not built, on the map in grey: the rooms in towers 1, 4, 6 and 8, the well's shaft (41 m deep); the museum's real pieces.
- Room heights and the vaults' springing are read from interior photos, not from a section (none found).
- The fronts of the courts have fewer brick mouldings than the photos; the doors have no leaves (openings stand clear).
- No people yet, in the courts or the park. The town is plain blocks; the river is not modelled.
- The slope under the great tower is more evenly green than the photo's yellow-green and rust; the pale rock is smooth.
- The damage of March 2026 (see History) is not shown: the scene is the castle as in the photos up to 2025.
- The site map's roof is one flat shape per level.

## Frame time
22 Dec 2026, headless Chrome at 2560×1600 on a busy machine (load 6–70), best tenth of 60 frames, measured in turn with
the version live before it: this one 4.4–6.7 ms (once 11–12 ms in a load peak), the old one 4.6–8.3 ms. So it costs no
more than before, but the 6 ms budget still wants a quiet measurement. Start-up 1.6–1.9 s (scene build 1.2 s), over the
1.5 s aim. The inside builds in about 0.5 s the first time it is asked for. 464k triangles, 42k plant cards in the
opening view. `?debug=1` exposes `window.__falak` with build timings and counts.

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

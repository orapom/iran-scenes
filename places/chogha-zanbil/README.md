# «چغازنبیل» — Chogha Zanbil

- **Persian / English:** «چغازنبیل» / Chogha Zanbil (as in `src/places.js`; city «شوش» / Shush, province «خوزستان» / Khuzestan)
- **Province / country:** Khuzestan, Iran
- **Scene:** `src/scenes/chogha-zanbil.js`, parts in `src/scenes/chogha-zanbil/`
- **Live:** https://orapom.github.io/iran-scenes/chogha-zanbil/
- **State:** built (`built: true` in `src/places.js`); not accepted yet: the refine round after the 16 Dec review has not run

## What it is
Chogha Zanbil is the Elamite ziggurat near Shush in Khuzestan, built about 1250 BC by the Elamite king
Untash-Napirisha as the centre of a new religious city. Its square base is about 105 m a side; it was built of
sun-dried mud brick faced with fired brick, and less than half of its original height still stands. In 1979 it was the
first site in Iran inscribed on the UNESCO World Heritage List. The scene shows it as it stands today, from the plain.

چغازنبیل زیگورات ایلامی در نزدیکی شوش در استان خوزستان است که اونتاش‌ناپیریشا، شاه ایلام، حدود سال ۱۲۵۰ پیش از میلاد
آن را در دل شهری دینی و تازه‌ساز بنا کرد. پایهٔ مربع آن حدود ۱۰۵ متر در ۱۰۵ متر است؛ هستهٔ آن از خشت است و رویهٔ آن از
آجر پخته، و امروز کمتر از نیمی از بلندی آغازینش برجا مانده است. چغازنبیل در سال ۱۹۷۹ نخستین اثر ایران بود که در فهرست
میراث جهانی یونسکو ثبت شد. این صحنه زیگورات را همان‌گونه که امروز هست، از دشت، نشان می‌دهد.

## The viewpoint and why
The classic corner view that most photos take (reference photos r27, r07, f70, f80): standing on the plain inside the
enclosure, off one corner of the ziggurat, seeing two faces at once. The left face carries the round stepped altar in
front of its gate; the restored first stage runs across the frame, the upper stages step back in ragged stretches, and
the tall surviving corner of the upper temple stands at top left with the pale mud-brick core slumped beside it.

| View | Used when | Camera (x, y, z) | Looks at | Vertical fov | Distance from the centre |
|---|---|---|---|---|---|
| `wide` (desktop) | aspect ≥ 0.8 | (155, 1.7, 177) | (−4, 13.5, −2) | 26° | ~235 m |
| `tall` (phone) | aspect < 0.8 | (118, 1.6, 135) | (−8, 14.0, −2) | 38° | ~179 m |

A long lens on purpose: the first pass stood closer with a wide lens (145 m, fov 42), and the near first-stage walls
dwarfed the upper tiers; from ~235 m with fov 26 the stages stack as in r27 (build log 2026-12-15). The phone has its own
nearer, wider view and its own foreground ruins, because in the first pass half the phone frame was empty ground.

The compass direction of the view is not recorded. A Commons photo title puts the real round altar on the
south-western side, which would put the camera off the south corner looking north; this is inferred, not checked.

## How it is built
All geometry and textures are procedural; there are no image files.

| Part | File(s) | How |
|---|---|---|
| scene, enclosure, court, altar, lamps, light, camera | `src/scenes/chogha-zanbil.js` | Shadow map (4096², redrawn only when the light or aspect changes); one builder geometry for the inner enclosure wall (ragged stretches, gateways, breaches), the low restored outer wall at the foot, court kerb and paved ways, five temple/storeroom foundations and 13 foreground ruin walls (`RUINS`); the round altar as three brick cylinders; 72 lamp fixtures in one `InstancedMesh`; `VIEW` holds the two cameras; day/night colours. |
| ziggurat (stages, gates, temple corner, rubble) | `src/scenes/chogha-zanbil/ziggurat.js` | `LV` stage table (base course + four stages), `TEMPLE` box; `makeLayout()` gives the mud-core height field and one erosion field per stage and side; walls built from boxes with ragged tops (columns 0.35–1.6 m wide stopping at different courses), 19 regular buttress panels per side on stage 1, irregular above; arched gate with towers mid-side; stairway up stage 2; instanced brick rubble heaps. |
| brick and mud materials | `src/scenes/chogha-zanbil/ziggurat.js` | `brickMaterial()` patches a standard material: stretcher-bond square bricks fading by distance, original vs repaired patches, per-brick tone, a faint band every 11th course, rounded edges in the normal, rain streaks, ledge dust, damp feet with salt, putlog holes, night lamp light per pixel; `mudMesh()`/`mudMaterial()` a 340 × 340 vertex-coloured height field with gullies, mud-brick courses on cut faces and sherds. |
| ground and plants | `src/scenes/chogha-zanbil/ground.js` | Gently rolling plain in two planes with one shader: cracked compacted clay, damp hollows, pebbles, brick grit, runnels, tyre ruts, footpath, the paved court of ~0.52 m bricks; up to 22 000 instanced dry grass tufts moving in the wind, shrubs, thorn and tamarisk trees, 9 date palms far off; pebbles and fallen bricks handed to the rubble mesh. |
| textures | `src/scenes/chogha-zanbil/textures.js` | A tiling noise sheet and its normal map; a Voronoi crack texture for the clay crust. |
| shared shader bits | `src/scenes/chogha-zanbil/shade.js` | Uniforms (time, night, haze), a hash, the haze that replaces three.js fog in every material, the wind. |
| noise | `src/scenes/chogha-zanbil/noise.js` | Seeded 2D simplex noise, fbm, ridged and billow variants. |

With `?debug=1` the scene exposes `window.__cz` (scene, sun, layout and start-up times per step); setting
`__cz.cam = [[x,y,z],[x,y,z]]` moves the camera for tests.

## Day and night
- **Day:** a bright, hazy late-morning sun high on the left of the frame (light from 128° relative to the view, 46° up);
  the left face in half-shadow, the right one lit; warm haze `#e6dccb`.
- **Night:** the moon at the same screen point. 72 separate lamp fixtures at the foot of the walls (one per stage-1
  panel, two before each gate) throw warm pools up the first-stage faces with quick 1/r² falloff, computed in the
  shaders rather than as real lights; recesses, upper stages and the mud top fall dark; the ground is warm dark brown.
  Matched to the floodlit dusk photos r18 and f71.

## Eras
`today` only. The scene has no `eras` export. A `complete` state (about 1250 BC: five stages, about 52 m by the usual
estimate, the temple on top, glazed brick, bulls at the gates, stairs, court paving, enclosure walls, processional way)
was briefed on 2026-12-15 (`briefs/2026-12-15-chogha-zanbil-eras-task.md`) but not built.

## Known gaps
From the last build log (15 Dec) and the outside review of 16 Dec (`reviews/2026-12-16-codex-codex.md`; none of its
points has been checked against the photos yet):
- Real wall tops are more crumbled and rounded than these stepped boxes; the temple corner steps down too evenly.
- At ~235 m the brick courses read only as tone; the inscribed-brick band is not visible.
- No glazed bull figures or gate guardhouses.
- Review: the lowest tier and upright blocks centre-left read as a stack of walls (r27 shows a shallower lowest tier
  and a broad rubble shelf); night lamps read as evenly spaced cones rather than broad amber bands over several tiers
  (r18, f71); brick joints too fine and white streaks repeated (r38, r03); the exposed core looks like loose pale sand
  (r27, r34); foreground ruins too crisp and disconnected (r28, r36); grass tufts too even on the phone (r16, r25);
  the phone view clips both ends of the monument (r25); the brick plinth reads as a flush strip (f70, r38).
- The size of the inner enclosure (`ENCL` = 190 m half-width) and the court (`COURT` = 66 m) has no recorded source.
- The code comment on `VIEW` says ~180 m for the desktop view; it is ~235 m. `uRot` in `shade.js` is unused.
- Frame cost is over the project budget (below).

## Frame time
All headless at 2560×1600; the machine is not recorded.

| When | Day | Night | Phone | Start-up | Source |
|---|---|---|---|---|---|
| 2026-12-15, pass 1 | 4.0–4.5 ms | 5.8 ms | 2.5–2.9 ms | 1.0–2.9 s | `briefs/2026-12-15-progress-pass1.md` |
| 2026-12-15, pass 2 (committed state) | 7.3–9.7 ms | 8.0–9.5 ms | 4.6 ms | ~0.9 s | `briefs/2026-12-15-progress-before-refine.md` |
| 2026-12-16, review shots (phone at 750×1624) | 11.4 ms | 10.95 ms | 5.5 / 5.27 ms | 840–861 ms | outside review batch log, as recorded in `docs/scenes/chogha-zanbil.md` |

Not yet measured on the reference M3 Pro. The project budget is ~6 ms; the pass-2 brief allowed up to 10 ms headless.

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

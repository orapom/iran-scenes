# «دشت برم» — Dasht-e Barm

- **Persian / English:** «دشت برم» / Dasht-e Barm (as in `src/places.js`)
- **Province / country:** Fars («فارس»), Kazerun county («کازرون»), Iran
- **Scene:** `src/scenes/dasht-e-barm.js`, parts in `src/scenes/dasht-e-barm/`
- **Live:** https://orapom.github.io/iran-scenes/dasht-e-barm/
- **State:** built (pass 1, pass 2, refine round, 16–20 Dec 2026); the latest outside review is not yet acted on

## What it is
The oak plain about 20 km east of Kazerun on the Shiraz road: about 26,000 ha of Persian oak (*Quercus brantii*) on the
southernmost foothills of the Zagros, called the largest oak forest in Iran, and part of the Arjan and Parishan
protected area, a UNESCO biosphere reserve. The scene shows it in April, when the grass is fresh and red poppies flower
between the old domed oaks.

دشت برم، جنگل بلوط ایرانی در حدود ۲۰ کیلومتری شرق کازرون بر سر راه شیراز، با وسعتی نزدیک به ۲۶ هزار هکتار در دامنه‌های
جنوبی‌ترین بخش زاگرس؛ بزرگ‌ترین جنگل بلوط ایران خوانده می‌شود و بخشی از منطقه حفاظت‌شده ارژن و پریشان، ذخیره‌گاه زیست‌کره
یونسکو، است. صحنه آن را در فروردین و اردیبهشت نشان می‌دهد، با علف تازه و شقایق‌های سرخ میان بلوط‌های کهن گنبدی.

## The viewpoint and why
Standing in the poppy meadow of the open plain, as most photographs do (`b/185`, the same photo as `a/043`, and
`a/044`): eye 1.6 m, looking straight ahead (−z), pitched up 1.5°, fov 46°. A big old oak 17 m away on the right, two
more at 26 m and 48 m, a dozen across the plain at 50–140 m, 58 more on the plain and foothills at 150–360 m, about 400
small oaks thinning up the ridge, and the grey limestone ridge behind with a broad pale peak, a saddle and a long
shoulder (shaped after `a/098`). On a portrait phone the camera steps back 8 m and turns 7° right so the whole main
crown fits beside the sun or moon. The exact real spot of `b/185` is not established.

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, camera, oak list, light | `src/scenes/dasht-e-barm.js` | fog, camera with portrait step-back, sun/moon, 3 hand-set near oaks, 12 mid oaks, 58 far plain oaks; bakes soft shadows; day/night colours |
| plain, foothills, ridge, track | `src/scenes/dasht-e-barm/land.js` | height function in metres; ridge crest at 660 m at its real angular size; track polyline; density fields for poppies, mustard, bare and short-grass patches; ground shader; one baked shadow texture for all far oaks |
| oaks | `src/scenes/dasht-e-barm/oak.js` | tube-mesh wood with furrowed plated bark and lichen; instanced leaf sprays lit clump by clump with backlit glow; three levels of detail |
| crowns | `src/scenes/dasht-e-barm/crown.js` | one broad dome of 120–170 leaf clumps; wood grown to them by space colonisation; pipe-model thickness |
| leaf sprays | `src/scenes/dasht-e-barm/spray.js` | code-drawn atlas of 6 sprays, toothed oblong leaves 6–10.5 cm |
| meadow | `src/scenes/dasht-e-barm/meadow.js` | grass tufts with wild barley and brome heads; five poppy forms; mustard; chamomile; limestone stones; one wind |
| hill oaks | `src/scenes/dasht-e-barm/far.js` | ~400 small oaks per variant on foothills and ridge (230–670 m) |
| shared shading | `src/scenes/dasht-e-barm/shade.js` | uniforms, wind, aerial perspective, noise from one texture |
| noise | `src/scenes/dasht-e-barm/noise.js` | seeded simplex, fractal and ridged noise |

Live 2048² shadow map for the three near oaks (drawn for the first frames only); every other tree baked. No image
files: every texture is drawn in code. No elevation dataset: the plain and ridge are shaped by hand from photos.

## Day and night
Day: late-afternoon spring sun ahead-left (in frame), light through the leaves, every shadow falling toward the
camera. Night: a full moon in the same place, cool and readable light, long soft oak shadows, dark wine-red poppies,
the ridge's pale face lit, the engine's stars. No night photo of this plain was found; night references are oaks
elsewhere (`b/055`, `b/135`, `b/137`) and a dusk photo (`b/138`).

## Eras
`today` only (a natural place).

## Known gaps
From the refine round (20 Dec 2026): on the phone the ridge shows only at the edges; the ridge face is in shade,
greyer than the sunlit face in `a/098`; bark at 17 m slightly stepped at DPR 2; a faint smooth patch in the main
crown's core; hill oaks are simple blobs; bare soil patches smooth-edged; near poppies on the phone a little large and
saturated. Left out on purpose: utility wires, livestock, deer, acorns. The ridge is closer than real (within 700 m)
and its skyline higher (9.6° against 5–8° in photos) so it stands in front of the sun and moon.
The outside review of 20 Dec (`reviews/2026-12-20-codex-codex.md`, realism 5.5/10, accuracy 6/10) is not yet checked:
ridge a smooth wall; meadow loses depth behind the near oaks; trunks striped; tracks too smooth; flat repeated poppy
silhouettes; confetti-like sunlit canopy edge; night meadow like blue daylight.

## Frame time
Refine round, 20 Dec 2026 (build log `briefs/2026-12-20-progress.md`, headless at 2560×1600 on the worker's preview
machine, 4 interleaved runs × 200 frames): day 7.83 ms, night 8.22 ms; phone 4.7 / 4.8 ms; DPR 1 at 1280×800
5.8 ms. Start-up 1.0–1.3 s. Not yet measured on the M3 Pro target.

## History of the place
Dasht-e Barm lies on the southernmost foothills of the Zagros about 20 km east of Kazerun; its oak forest covers about
26,000 ha between 1,500 and 2,400 m and is described as the largest oak forest in Iran
([English Wikipedia](https://en.wikipedia.org/wiki/Dasht-e_Barm_Forest),
[Persian Wikipedia](https://fa.wikipedia.org/wiki/دشت_برم)). About 35 km of the Kazerun–Shiraz road runs through it
(same sources). Besides the oak, wild almond, hawthorn, wild fig and other trees grow there
([Persian Wikipedia](https://fa.wikipedia.org/wiki/دشت_برم)). The forest is part of the Arjan and Parishan protected
area, which was designated a UNESCO biosphere reserve in 1976
([BirdLife data zone](https://datazone.birdlife.org/site/factsheet/arjan-protected-area-iba-iran-islamic-republic-of/text);
[Biosphere reserves of Iran](https://en.wikipedia.org/wiki/Biosphere_reserves_of_Iran)). The Mian Kotal protected area
within the forest is a habitat of the Persian fallow deer, and the Asiatic lion once lived in the region
([English Wikipedia](https://en.wikipedia.org/wiki/Dasht-e_Barm_Forest)). In the forest stands the Mian Kotal caravanserai,
described as Iran's only all-stone caravanserai and dated to the reign of Shah Abbas I
([Persian Wikipedia](https://fa.wikipedia.org/wiki/دشت_برم)).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs dasht-e-barm`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Longer write-up of the scene: `docs/scenes/dasht-e-barm.md`.

# «کوه سبلان» — Mount Sabalan

- **Persian / English:** «کوه سبلان» / Mount Sabalan (as in `src/places.js`; label: اردبیل / مشکین‌شهر / کوه سبلان)
- **Province / country:** Ardabil (اردبیل), Iran; Meshginshahr county
- **Scene:** `src/scenes/sabalan.js`, parts in `src/scenes/sabalan/`
- **Live:** https://orapom.github.io/iran-scenes/sabalan/
- **State:** built and live; not accepted yet (a refine round is written into the brief, not run)

## What it is
Mount Sabalan is a broad, many-summited extinct stratovolcano of andesite in Ardabil province, 4811 m high, the third
highest mountain in Iran after Damavand and Alam-Kuh. Its summits keep snow most of the year, a small crater lake lies
at the top, and its high grassy slopes are the summer pastures of the Shahsevan nomads, who camp there in round felt
tents (alachigh). Unlike the single cone of Damavand it reads as a long wall of peaks.

سبلان آتشفشانی خاموش و چندقله از سنگ آندزیت در استان اردبیل است، با ۴۸۱۱ متر بلندی سومین کوه بلند ایران پس از دماوند
و علم‌کوه. قله‌هایش بیشتر سال پوشیده از برف است، دریاچهٔ کوچکی در دهانهٔ قلهٔ آن جای دارد، و دامنه‌های بلند و
پرعلفش ییلاق عشایر شاهسون است که در آلاچیق‌های گرد نمدی در آن چادر می‌زنند. سبلان برخلاف مخروط تنهای دماوند،
دیواری دراز از قله‌ها به چشم می‌آید.

## The viewpoint and why
The classic north-side view most photos take, from the summer pastures on the Meshginshahr side (Shabil), about 9 km
from the summits. The camera stands on a small knoll in the pasture, eye 3.85 m above the ground model, and looks
south, slightly up, at the massif (vertical fov 38°; widened 1.3× on a portrait phone). In frame: the main summit
left of centre, a shoulder and saddle, the twin summits on the right, long ridges to both edges, snowfields with dark
lava ribs; a dark green rounded foothill hiding the base; in front the pasture with grass, flower drifts, cushion
plants, grey andesite boulders, a snow-melt stream, a nomad camp of alachigh and a canvas tent, a flock of 60 sheep,
and on the right the wind-carved rock figures of Shirvan-Darreh. Reference photos of the same view: `cdn_041` (best day
photo; the skyline was measured on it) and `surfiran_183`; night `twanight_187`. Chosen because it shows the wide
multi-summit wall that sets Sabalan apart from Damavand.

## How it is built
Everything is procedural; no image files. Many parts were adapted from the Damavand scene.

| Part | File(s) | How |
|---|---|---|
| entry, camera, lights, sky glare | `src/scenes/sabalan.js` | camera and lens, sun/moon placement, colours by day and night, a toned-down sun glare sprite |
| terrain and massif | `src/scenes/sabalan/terrain.js` | one polar grid round the camera (azimuth ±64°, log-spaced rings); pasture swells, knoll, boulder mounds, stream trough, green spurs, dark foothill, side ridge; massif shaped so each azimuth shows the skyline elevation measured on `cdn_041` (table `SKY`); snow, ribs, flowers in vertex attributes; sun shadows baked by ray-marching; patched standard material with detail textures, fall-line streaks, lava ribs fanned round the summits, snow tongues |
| erosion | `src/scenes/sabalan/erosion.js` | droplet erosion once at start-up (360 × 200 raster, 36 000 drops): gullies and scree fans on the foothills |
| noise | `src/scenes/sabalan/noise.js` | seeded simplex noise and fractal sums |
| shading helpers | `src/scenes/sabalan/shade.js` | shared uniforms, wind, aerial perspective in place of fog |
| textures | `src/scenes/sabalan/textures.js` | canvas detail texture and its normal map |
| grass | `src/scenes/sabalan/grass.js` | instanced grazed alpine turf, blades 0.11-0.33 m, swaying |
| flowers | `src/scenes/sabalan/flowers.js` | instanced poppies, yellow buttercups and purple cornflowers in patches |
| stream | `src/scenes/sabalan/water.js` | ribbon within 235 m of the camera with a planar mirror redrawn on change or every 4 s; ripples near, glassy far |
| boulders, cushions, sheep, rock figures | `src/scenes/sabalan/props.js` | 5 fractured andesite block shapes instanced with lichen and streaks; 520 thorny cushions; 60 grazing sheep; 4 Shirvan-Darreh figures of stacked noise lumps |
| nomad camp | `src/scenes/sabalan/tents.js` | alachigh as lathe domes (~5 m across, ~2.8 m high) with felt panels, woven bands, reed mat, smoke-hole flap, door; a canvas ridge tent, water drums, fire ash; faint glow at night |

## Day and night
Day: a clear morning, the sun high on the left. Night: moonlit; the snow keeps a faint glow, the tent doors and
smoke holes glow faintly, stars from the engine (compared with night photo `twanight_187`).

## Eras
`today` only.

## Known gaps
- Summit faces too evenly textured; the real ones have a few big dark rock walls; snow should trace gullies round
  exposed ribs (`cdn_041`).
- Lower flanks less hazy and blue than in the photos; one smooth green ridge across the middle where the real view
  shows several overlapping foothills (`surfiran_176`).
- The Shirvan-Darreh figures are four dark rounded towers on an open slope; the real pinnacles are pale, vertically
  grooved and stand on a steep basin side below a cut cliff rim (`flickr_052`).
- Camp: identical grey domes; real alachigh show overlapping buff felt, reed skirts, lashings, fabric doors, worn
  ground (`flickr_068`, `flickr_064`, `aftabnews_038`); no people or dogs.
- Pasture beyond ~100 m too even (no stone runs); flowers too even in height; the flock in a thin line instead of
  grazing groups (`aftabnews_035`).
- The creek reads as a flat blue strip, with a detached piece at desktop right (`aftabnews_025`).
- Phone: twin summits partly cut at the right edge; at night foothill, camp and creek merge into one dark band.
- Frame time over the ~6 ms budget.

## Frame time
Measured 15 Dec 2026 (end of pass 1), on the build machine used for previews, headless, 2560 × 1600: day 8.7-10.5 ms,
night 9.0 ms, spikes of 13-15 ms when the stream mirror redraws; phone 4.8-6.9 ms; page start-up ~2.1 s. Not measured
on the reference laptop.

## History of the place
Sabalan is an andesite stratovolcano built mainly in the Pliocene and Pleistocene (rocks about 5.6 to 1.4 million
years old); it is 4811 m high and the third highest mountain in Iran
([Wikipedia](https://en.wikipedia.org/wiki/Sabalan)). A permanent crater lake lies at the summit, frozen except for a
few weeks in late summer, and small glaciers survive above 4000 m
([Wikipedia](https://en.wikipedia.org/wiki/Sabalan);
[Persian Wikipedia](https://fa.wikipedia.org/wiki/%D8%B3%D8%A8%D9%84%D8%A7%D9%86)). Medieval Arab and Persian
geographers such as Istakhri and Ibn Hawqal named it, the latter describing it as a tall mountain over Ardabil, and the
12th-century poet Khaqani called its summit a qibla of holy men
([Persian Wikipedia](https://fa.wikipedia.org/wiki/%D8%B3%D8%A8%D9%84%D8%A7%D9%86)). Local tradition holds the
mountain sacred, and some link it with Zoroaster's revelation; this is a tradition, not established history
([Persian Wikipedia](https://fa.wikipedia.org/wiki/%D8%B3%D8%A8%D9%84%D8%A7%D9%86)). Its slopes are the summer
pastures of the Shahsevan, a confederacy of tribes formed between the 16th and 18th centuries whose name recalls their
loyalty to the Safavid kings ([Encyclopaedia Iranica, "Shahsevan"](https://www.iranicaonline.org/articles/shahsevan)). Hot springs ring the
mountain, at Sarein and Meshginshahr among others, and the Alvares ski resort lies on its south side
([Wikipedia](https://en.wikipedia.org/wiki/Sabalan)). Photos: [Commons category Mount_Sabalan](https://commons.wikimedia.org/wiki/Category:Mount_Sabalan).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs sabalan`).
  No image URLs were recorded at the time; the file names carry the sites they came from (see `docs/scenes/sabalan.md` §7).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Measured on photos" values come from the build logs of 15 Dec 2026 (`briefs/2026-12-15-progress-pass1.md`,
`briefs/2026-12-15-progress.md`); "in code" values from `src/scenes/gonbad-e-qabus.js` and its parts.

## The place (published)

| Fact | Value | Source |
|---|---|---|
| Map pin | 37.2581 N, 55.169 E | `src/places.js` |
| Date | 397 AH and 375 of the solar (Yazdegerdi) era, i.e. 1006–07 | `src/places.js`; [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) (between Sept 1006 and mid-March 1007) |
| Height | 53 m | [UNESCO](https://whc.unesco.org/en/list/1398/); the brief |
| Height (other figures) | 52 m from the base incl. the roof (Persian Wikipedia); about 50 m above ground, about 61 m incl. ~11 m below ground (Wikipedia) | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس); [Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower)) |
| Shaft | about 37 m high; outer diameter 17.06 m at the foot, 14.66 m under the roof | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Conical roof | about 18 m high | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Plan | ten triangular flanges, a ten-pointed star | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Inner diameter | 9.67 m at the foot | [Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower)); [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Walls | about 3 m thick | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Foundation | brick, top diameter 17.08 m, about 9.8 m below ground, about 1.45 m above | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Mound | artificial, about 15 m high | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Bricks | square, about 18.9–20.8 cm a side, about 4.7 cm thick; joints about 2 cm (shaft), 2.8 cm (foot); lime mortar (sarooj) | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Inscription bands | two identical Kufic bands, one near the foot, one under the roof, each in ten panels between the flanges | [Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower)); [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| Jorjan ruins | about 3 km from the tower | [Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) |
| World Heritage | inscribed 2012 | [UNESCO](https://whc.unesco.org/en/list/1398/) |

## The scene as built (measured on photos, estimates)

| Fact | Value | Source |
|---|---|---|
| Model heights | shaft 37.6 m, cornice to 38.15 m, apex 53 m | `tower.js` `T`; build log pass 1 |
| Model plan | flange-tip radius 8.5 m (17 m across), bay radius 7.0 m, 10 flanges, half-angle 14.2°, right-angled in plan | `tower.js` `T`; build log pass 2 |
| Taper | base/top about 1.12 (measured); 10 % over the shaft in code; cove starts at 33.4 m | build log pass 1; `tower.js` `TAPER`, `COVE0` |
| Proportions | shaft height/width ~1.85 (to the cornice); cone height / top diameter ~0.6–0.8; door bay niche ~1/6 of the shaft; lower panels ~24 % up, upper just under the cornice | build log pass 1, measured on photos |
| Mound in the model | ~140 m across, ~13–15 m high, flat top; tower foot 13.2 m above the park | build log pass 1, from aerial photos `refs/it_01.jpg` and a travel-site aerial; `G` in code |
| Ramp wall | a spiral from radius 49 m (3.6 m up) to 31.5 m (10.4 m up), 2.5 m high, walk 4.2 m wide | in code (`RW`); estimated from photos |
| Brick colour | ~#b08a5a..#c49c68 in sun, #8e6e4a in shade (the review then asked for paler buff) | build log pass 1, sampled from photos |
| Night | whole shaft amber, brightest low centre, recesses darker, cone dark brown, small blue-white spots on the platform | build log pass 1, from `refs/itto_18271110034492mbku2osb.jpg` |
| Camera | 118 m south, eye 1.7 m, fov 50; tip about 20 % from the frame's top | build log pass 2, matched to `refs/asr_617263_443.jpg` |
| Plants | 7 fan palms 10.5–14.5 m, 2 date palms 6.5–7.5 m, a weeping tree 7.2 m, pines 9–10.5 m (placed from asr_617263; species by eye) | in code |

## Inscription

The scene's panels carry abstract Kufic, not this text. The reading below is the one given on
[Persian Wikipedia, «برج گنبد قابوس»](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس) (section «کتیبه‌ها», with
photos of each panel on Wikimedia Commons, `GONBAD20.JPG`–`GONBAD27.JPG`); `*` marks the breaks between panels as
printed there:

> بسم الله الرحمن الرحیم * هذا القصر العالی * الامیر شمس‌المعالی * الامیر ابن الامیر * امر ببنائه فی حیاته * سنة سبع و تسعین * و ثلثمائة قمریة * و سنة خمس و سبعین * و ثلثمائة شمسیة

Persian translation, same page:

> به نام خداوند بخشندهٔ مهربان * این است کاخ باشکوه * امیر شمس معالی * امیر پسر امیر * فرمان داد به ساخت آن در دوران زندگی‌اش * سال سیصد و نود * و هفت هجری قمری * و سال سیصد و هفتاد * و پنج خورشیدی

The page shows nine segments for ten panels; which segment sits on which panel (and which face the camera) is not
confirmed. Check against the panel photos before cutting the text into the model.

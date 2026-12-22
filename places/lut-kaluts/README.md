# «کلوت‌های لوت» — Kaluts of the Lut

- **Persian / English:** «کلوت‌های لوت» / Kaluts of the Lut (city «شهداد» / Shahdad, as in `src/places.js`)
- **Province / country:** Kerman («کرمان»), Iran
- **Scene:** `src/scenes/lut-kaluts.js`, parts in `src/scenes/lut-kaluts/`
- **Live:** https://orapom.github.io/iran-scenes/lut-kaluts/
- **State:** built; on its true plan since 22 Dec 2026

## What it is
The Kaluts are the giant wind-carved ridges (yardangs) in the west of the Lut desert (Dasht-e Lut), north-east of
Shahdad in Kerman province. Wind and seasonal runoff cut them out of old lake silts and clays, leaving long parallel
ridges with blunt "castle" heads facing the wind, fluted and layered walls, and flat corridors of sand and cracked clay
between them. They are the best-known landform of the Lut Desert World Heritage site (2016).

کلوت‌ها پشته‌های بزرگ باد‌تراش (یاردانگ) در غرب دشت لوت، در شمال‌شرقی شهداد در استان کرمان‌اند. باد و آب‌های فصلی آن‌ها را
در رسوبات رسی و سیلتی دریاچه‌ای کهن تراشیده‌اند: پشته‌هایی دراز و موازی با سرهای «قلعه‌مانند» رو به باد، دیواره‌های شیار‌دار
و لایه‌لایه، و دالان‌هایی هموار از ماسه و رس ترک‌خورده در میانشان. کلوت‌ها شناخته‌شده‌ترین پدیدهٔ اثر جهانی بیابان لوت (۲۰۱۶) هستند.

## The viewpoint and why
We stand on the sand floor of a real corridor between two rows of kaluts, 30.80661 N 57.77786 E, by the road from Shahdad,
where most photos are taken; eye 1.7 m, looking SSE (157 deg) down the wind, fov 42. Phones turn 13 deg left, to the big castle.

## How it is built
All files in `src/scenes/lut-kaluts/`.

| Part | File | How |
|---|---|---|
| true plan | `plan.js`, `plan-data.js` (made by `gen/plan.py`, `gen/ring.py`) | traced outlines + SRTM |
| land | `ground.js`, `terrain.js` | heights; tiles by distance out to 9 km |
| castles | `castle.js`, `castles.js` | 112 walls that can overhang, finer as you come near |
| ruined caravanserai | `caravanserai/` (`plan.js`, `bricks.js`, `tower.js`, `wall.js`, `vault.js`, `mound.js`, `index.js`) | brick by brick near, mud core far; the vaulted room is explore level `vault` |
| road | `road-line.js`, `road.js` | the Shahdad - Nehbandan road's true line; asphalt with worn paint and sand over its edges |
| parked cars | `car.js` | saloon, four-wheel drive, pickup, without badges or plates |
| fallen silt blocks | `stones.js` | at the castles' feet within 420 m of the viewpoint, pebbles near it, rubble at the caravanserai |
| site map | `sitemap.js`, `relief.js` (made by `tools/sitemap-relief.mjs`) | every castle, the larger salt crusts, the road, the caravanserai room by room |
| material | `material.js`, `textures.js`, `noise.js` | silt beds, sand ripples, salt |
| ranges | `ranges.js` | the real skyline out to 140 km |
| visitors | `visitors.js` | shared people library |

## Day and night
The real sky (`src/lib/sky.js`) with the time bar, in the scene's own look: the scene returns `sky: { keep: true,
heading: 157, light: sun }`. `keep` holds the old palette (deep navy night, dense stars and the Milky Way even under the
moon, the pale wide glow round the sun, the old soft clouds on a clear day); the sun and moon stand where they really
are for the date and hour with the moon's true phase, and the dawn and dusk colours run smoothly between. The view looks
SSE (157°) down the corridor, so the morning sun stands on the left as in the hand-made look, the noon and afternoon sun
on the right. The shadow-casting light is aimed by the sky from the drawn sun or moon (shadows redrawn only when it
moves); it fades as the sun sets, the moonlight follows the phase and height, and with neither up a dim overhead
starlight keeps the land readable. `?sky=0` shows the old fixed two-look sky (warm sun from the left, moon in its place).
Night lighting was not matched to night photos (the local photo set reaches twilight only).

## Eras
`today` only.

## Known gaps
The four tower chambers of the caravanserai cannot be climbed to (hatched on the map); its plan has no survey behind it; ledge
faces on the land show dark specks under a grazing sun; the backs of the castles found from shadows are estimated; no
tamarisks or animals yet; car models, road paint and block sizes are by eye; no Codex review yet.

## Frame time
22 Dec 2026, headless, other workers running (least / average over a run): opening view day 6.3 / 9.2 ms, night 8.8 / 13.7 ms,
phone 2.9 / 6.0 and 3.5 / 6.6 ms; flying 10-16 ms. Start-up 0.5-0.65 s. Not yet measured on an idle machine.

## History of the place
The Lut (Dasht-e Lut, "plain of emptiness") is a basin of about 51,800 km² in south-east Iran, one of the hottest
places on Earth: a satellite instrument (MODIS on Aqua) recorded a land-surface temperature of 70.7 °C there in 2005
([Wikipedia: Lut Desert](https://en.wikipedia.org/wiki/Lut_Desert)). In its west, near Shahdad, lies the field of
yardangs that Iranians call kaluts; the Persian name is usually explained from «کل» (bald) and Lut
([Persian Wikipedia: کلوت](https://fa.wikipedia.org/wiki/کلوت)). During the Pliocene the area held a lake; after it
dried, seasonal rains cut rills and gullies into its silt, clay, salt and gypsum beds (the Lut Formation) and the
strong, steady wind of about 120 days, the Sistan wind, shaped them into yardangs
([IUGS geoheritage: Yardang (Kalut) in the Lut Desert](https://iugs-geoheritage.org/geoheritage_sites/yardang-kalut-in-the-lut-desert/)).
The ridges and corridors run parallel to the prevailing wind ([UNESCO document](https://whc.unesco.org/en/documents/141564)).
The yardang area measures about 120 by 65 km, with yardangs up to 150 m high and several kilometres long
([IUCN World Heritage Outlook](https://worldheritageoutlook.iucn.org/explore-sites/lut-desert)); the IUGS page gives
more than 40 km of length, about 7,185 km², and heights of more than 225 m for the highest. The Lut Desert was
inscribed on the UNESCO World Heritage List on 17 July 2016, under criteria (vii) and (viii)
([UNESCO](https://whc.unesco.org/en/list/1505/); [Wikipedia](https://en.wikipedia.org/wiki/Lut_Desert)), Iran's first
natural World Heritage site (IUGS page above).
The ancient town of Shahdad stood on the desert's western edge ([Wikipedia](https://en.wikipedia.org/wiki/Lut_Desert)).
Commons: https://commons.wikimedia.org/wiki/Category:Dasht-e_Lut

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs lut-kaluts`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

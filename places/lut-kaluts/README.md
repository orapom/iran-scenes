# «کلوت‌های لوت» — Kaluts of the Lut

- **Persian / English:** «کلوت‌های لوت» / Kaluts of the Lut (city «شهداد» / Shahdad, as in `src/places.js`)
- **Province / country:** Kerman («کرمان»), Iran
- **Scene:** `src/scenes/lut-kaluts.js`, parts in `src/scenes/lut-kaluts/`
- **Live:** https://orapom.github.io/iran-scenes/lut-kaluts/
- **State:** built (one pass, 15 Dec 2026; the refine round briefed on 16 Dec has not been carried out)

## What it is
The Kaluts are the giant wind-carved ridges (yardangs) in the west of the Lut desert (Dasht-e Lut), north-east of
Shahdad in Kerman province. Wind and seasonal runoff cut them out of old lake silts and clays, leaving long parallel
ridges with blunt "castle" heads facing the wind, fluted and layered walls, and flat corridors of sand and cracked clay
between them. They are the best-known landform of the Lut Desert World Heritage site (2016).

کلوت‌ها پشته‌های بزرگ باد‌تراش (یاردانگ) در غرب دشت لوت، در شمال‌شرقی شهداد در استان کرمان‌اند. باد و آب‌های فصلی آن‌ها را
در رسوبات رسی و سیلتی دریاچه‌ای کهن تراشیده‌اند: پشته‌هایی دراز و موازی با سرهای «قلعه‌مانند» رو به باد، دیواره‌های شیار‌دار
و لایه‌لایه، و دالان‌هایی هموار از ماسه و رس ترک‌خورده در میانشان. کلوت‌ها شناخته‌شده‌ترین پدیدهٔ اثر جهانی بیابان لوت (۲۰۱۶) هستند.

## The viewpoint and why
The camera stands on the sand floor of a corridor between two rows of kaluts, eye height 1.7 m, looking down-wind
(the kaluts' blunt heads face the camera), pitched up 4.2°, fov 42°. On the left a big castle-headed kalut in its own
shadow; on the right a taller one lit by the low sun, with broken blocks in front of it; a lone stack down the
corridor; more rows of kaluts running to a flat horizon under a faint hazy range. On narrow (portrait, aspect < 0.8)
screens the view turns 17° right so the lit kalut fills the frame rather than empty floor.
This is the classic low view most photos use (the brief asked for it). The low sun stands in frame, upper left
(NDC −0.8, 0.76), for the long shadows seen in nearly every photo. Reference photos: `refs/c1.jpg`–`c28.jpg` (Commons
sets "Shahdad Kalouts 2019", "Kaluts, Kerman Province", "Kalout, Dasht-e-Lut 2015") and `refs/web/w1.jpg`–`w6.jpg`
(a geoheritage page and a travel site); their URLs were not recorded (see SOURCES.md).

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, camera, sun/moon, light colours | `src/scenes/lut-kaluts.js` | Camera and phone pan; one shadow-casting directional light aimed from the sun's screen position (unprojected through a probe camera) so shadows agree with the drawn sun; 4096² PCF-soft shadow map over ±470 m, rendered only when aspect or fov changes; FogExp2; day/night light colours; flock area. |
| kalut layout and heightfield | `src/scenes/lut-kaluts/kaluts.js` | Each kalut a signed-distance plan (blunt head, straight sides, tapering tail) with noise wobble, buttresses, alcoves and vertical flutes; stepped benches, crusted gullied tops, concave silt aprons; noise "scours" break long bodies into blocks. Ten hand-placed near kaluts, then rows across the wind every ~125 m (±35 m) to 7 km, keeping the corridor open. Beyond 380 m the world is miniaturised so far rows keep their angular size inside the far plane. |
| land mesh and material | `src/scenes/lut-kaluts/land.js` | Polar grid, 780 segments over ±50°, dense rings (~1 m) from 60 to 450 m. `MeshStandardMaterial` patched in `onBeforeCompile`: colour and bump from world position (no UVs): layered tan/ochre/pink beds, streaks, crusted tops, aprons, rippled floor, cracked-clay plates, grit, faint tyre tracks, haze to the horizon. |
| detail textures | `src/scenes/lut-kaluts/textures.js` | Canvas/data textures made at start-up: a tiling detail sheet with its normal map, and a cracked-clay sheet. |
| shrubs | `src/scenes/lut-kaluts/shrubs.js` | Five far tamarisk clumps (instanced lumpy blobs). |
| noise | `src/scenes/lut-kaluts/noise.js` | Seeded 2D simplex noise and fractal sums. |

No sculpted meshes, imported models or images.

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
From the pass-1 build log:
- Walls smoother and more regular than the real ones; no overhangs or caves (one heightfield cannot make them); benches
  fade at distance.
- Tops a little too rounded.
- Far mountains very faint, not matched to a real profile.
- With the sun in frame the left kalut stays in its own shadow.
- Shrubs are simple blobs.
- Night costs ~2 ms more than day, not explained.

From the outside review of 16 Dec (`reviews/2026-12-16-codex-codex.md`; not yet checked against the photos, not acted
on): the desktop view reads as one broad canyon rather than parallel receding corridors; cliff faces look moulded,
lacking deep clefts, undercuts and debris; the foreground is one even sheet of ripples; on the night phone frame the
right bluff and its outcrops merge; the day phone view cuts the sequence of landforms short; daylight flattens the
colour difference between warm walls and darker, cooler floors. Keep: the sun and moon fully in frame, the bare
central sightline.

## Frame time
Measured in pass 1 (15 Dec 2026), headless, with the scene's own logging; machine and resolution not recorded:
desktop day 7.2–8.1 ms, desktop night 9.9–10.3 ms, phone 5–6 ms (Damavand day measured 8.1–9.3 ms in the same setup).
Start-up ~0.75 s of scene work (1.1–1.9 s headless page load). Not measured yet on the M3 Pro at 2560×1600.
`?debug=1` prints the start-up breakdown and exposes `window.__lut`.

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

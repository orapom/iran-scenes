# «قله دماوند» — Mount Damavand

- **Persian / English:** «قله دماوند» / Mount Damavand  (as in `src/places.js`; county «آمل» / Amol)
- **Province / country:** «مازندران» / Mazandaran, Iran
- **Scene:** `src/scenes/damavand.js`, parts in `src/scenes/damavand/`
- **Live:** https://orapom.github.io/iran-scenes/damavand/
- **State:** built. The live site shows pass 2 (commit `07b61c1`, 2026-12-15). A pass 3 sits in the working tree, not
  committed, because the sun and moon fall outside the phone frame. A refine round was briefed on 2026-12-16 but has
  no log, so as far as recorded it has not run.

## What it is
Mount Damavand is the lone, nearly symmetrical stratovolcano of the central Alborz, the highest peak in Iran and the
highest volcano in Asia. The scene shows it from the Lar plain in early summer: the snow-streaked cone behind grassed
foothills with grey limestone cliff bands, a meadow of buttercups, poppies and purple and white flowers, the Lar river
winding across the middle distance, brown volcanic boulders, pink-flowering thorn cushions and a flock of sheep.

کوه دماوند آتشفشانی تنها و تقریباً متقارن در البرز مرکزی و بلندترین قلهٔ ایران و بلندترین آتشفشان آسیاست. این صحنه
دماوند را از دشت لار در آغاز تابستان نشان می‌دهد: مخروط برف‌پوش پشت تپه‌های پوشیده از علف با نوارهای صخره‌ای آهکی،
چمنزاری از آلاله‌های زرد، شقایق و گل‌های بنفش و سفید، رود لار که در میانهٔ دشت پیچ می‌خورد، تخته‌سنگ‌های آتشفشانی
قهوه‌ای، بوته‌های خاردار گل‌صورتی و گلهٔ گوسفند.

## The viewpoint and why
The camera stands at eye height (1.65 m) on a 3.6 m knoll on the Lar plain, looking straight along −z, slightly
upward, with a 40° field of view; the code calls this direction east-north-east up the Lar valley. The summit stands
11° right of the view axis. On portrait screens the camera turns up to 6.5° to the right, towards the cone. This is
the classic view from the plain north of the mountain: the cone rises alone over a flowering meadow with the river in
front, as in the Commons photos of the Lar plain (`refs/r1.jpg`, `r2.jpg`) and the pass-3 match photos (day
`refs/refs3/fl_fl1_16.jpg`, night `refs/refs3/ph_twan7_884221.jpg`). The exact real-world camera spot has never been
fixed; the outside review of 2026-12-16 says it "remains unverified".

## How it is built
| Part | File(s) | How |
|---|---|---|
| entry, lights, sun, river mirror, portrait pan | `src/scenes/damavand.js` | sun at `SUN_NDC`, shading light `LIGHT` (az −62°, el 34°), river mirror render every 4 s, own glare sprite on the engine's sun, lights per theme, pan for narrow screens |
| land and foothills | `src/scenes/damavand/terrain.js` (`makeLand`, `landMaterial`, `landMesh`) | one polar grid round the camera (880 × 450, ±62°, 1.5–1,150 m); simplex noise foothills with limestone cliff bands, hummocks, far Alborz with tilted coloured strata; per-pixel detail at three scales |
| erosion | `src/scenes/damavand/erosion.js` | droplet erosion run once at start-up: 30,000 drops on a 354 × 190 raster of 6 m cells carve gullies and lay scree fans |
| the cone | `src/scenes/damavand/terrain.js` (`damavandMesh`, `coneMaterial`) | a second polar grid round the summit (440 × 210); profile `(1 − u)^1.75`; snowfields, tongues, lava ribs and rock colours drawn per pixel; small crater |
| baked shadows | `src/scenes/damavand/terrain.js` (`bakeSun`) | rays marched towards the fixed sun from the grid vertices at start-up |
| noise | `src/scenes/damavand/noise.js` | seeded 2D simplex and fractal sums |
| detail textures | `src/scenes/damavand/textures.js` | a 512² tiling noise sheet and a normal map made at start-up (no photos) |
| haze and wind | `src/scenes/damavand/shade.js` | shared uniforms, aerial-perspective haze, the wind for grass and flowers |
| grass | `src/scenes/damavand/grass.js` | 36,000 instanced tufts of 8 curved blades, 1.6–95 m |
| flowers | `src/scenes/damavand/flowers.js` | 6,000 instanced flowers (red, yellow, purple, white, in drifts) and 30,000 buttercup clumps |
| river | `src/scenes/damavand/water.js` | a ribbon along the river path with a shader: planar reflection, ripples fading with distance, pebbly bed, night glow |
| boulders, cushions, sheep | `src/scenes/damavand/props.js` | fractured-icosahedron boulders (5 shapes), 520 thorn cushions, 34 grazing sheep |

## Day and night
The shared engine's day/night switch. At night the land is desaturated towards blue-grey, the snow keeps a faint
moonlit glow, the river carries the night sky's glow and the flowers stay faintly visible (pass 3, compared with the
night match photo of the cone under the Milky Way). Light intensities day → night: sun 3.6 → 1.35, hemisphere
1.05 → 0.62, back 0.55 → 0.25. There are no artificial lights in this view.

## Eras
`today` only (a natural place).

## Known gaps
- Phone: the sun and the moon fall outside the frame (pass 3; blocks publishing it), and the cone's right shoulder runs
  out of the portrait frame (outside review).
- Outside review of 2026-12-16, seven points not yet checked against the photos: summit and snow too even; foothills
  end in near-vertical faces and the snowy spire on the left is too dominant; river a clean-edged blue ribbon; flowers
  repetitive and flat; night on the phone too blue-black; sheep identical ovals in a line.
- From the pass-3 log: no cumulus round the summit; a fine stipple on the cone's lower flanks; snow layout plausible
  for June but not a copy of the real gullies; foothills hide more of the cone's foot than in the photos; the sun on the
  left is a lighting choice (it would not stand north of an ENE view); foothills rounder than the real cliffed ridge;
  river one channel, not braided, no cut banks; the left Alborz peak is coarse; the Milky Way fainter than in the
  long-exposure photo; near grass blades a little long; no tracks or bare-soil paths.
- Not yet to the repo standard for nature scenes: the terrain is procedural, shaped by eye to the photos, not from
  elevation data; the sky is the engine's, not `src/lib/sky.js`; sheep and birds are not from `src/lib/`; plant
  species are not named with sources.
- None of the 198 reference images has a recorded URL (see `SOURCES.md`).
- Frame cost is over the ~6 ms budget (below).
- Stale comments: `terrain.js` line 3 (cone size and angle), `props.js` line 1 ("grey boulders"), `flowers.js` line 1.

## Frame time
Measured headless at 2560 × 1600, 120 frames (machine not named in the logs):
- Pass 3 (working tree), "machine fairly quiet": day 8.4 ms, night 9.0 ms; phone 4.7–4.8 ms; start-up 1.61–1.63 s.
- Pass 2 (live), interleaved with the committed version under the same load: day 7.7–7.9 ms, night 8.4–9.2 ms;
  phone 6.4–7.9 ms; start-up 1.5–1.6 s.
Not yet measured on the reference M3 Pro.

## History of the place
Damavand is a stratovolcano in the central Alborz, about 5,610 m high by the figure the English Wikipedia uses (the
Persian Wikipedia gives 5,671 m; published heights differ). It is the highest peak in Iran and Western Asia and the
highest volcano in Asia, crowned by a small crater with sulphur deposits and a fumarole near the summit
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand)). Volcanic activity began about 1.8 million years ago, the
present cone grew over the last ~600,000 years, and the last eruption was around 5300 BCE in the Holocene
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand); `src/places.js`). In the Shahnameh the mountain holds
magical powers, and the tyrant Zahhak is chained in a cave in it by Fereydun; in another legend Arash the archer shot
his arrow from its top to fix the border between Iran and Turan
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand),
[ویکی‌پدیا](https://fa.wikipedia.org/wiki/قله_دماوند)). The first recorded ascent is given as 905, by Abu Dolaf
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand)). It was named a national natural monument in 1381 SH
(2002) and was the first natural site registered on Iran's national heritage list; the Persian Wikipedia gives two
different dates for that listing (1386 and 1387 SH)
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/قله_دماوند)). The Lar plain in front of it lies in Lar National Park, "at
the foot of Mount Damavand", a national park since 1976 and protected area since 1982, with the Lar dam and reservoir
inside it ([Wikipedia](https://en.wikipedia.org/wiki/Lar_National_Park)). The mountain is shown on the reverse of the
Iranian 10,000 rial banknote. Photos: [Commons category](https://commons.wikimedia.org/wiki/Category:Mount_Damavand).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs damavand`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

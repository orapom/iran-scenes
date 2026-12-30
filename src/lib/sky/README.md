# The shared real sky

`src/lib/sky.js` gives every scene the sky that really stands over its place at a given date and local time: the sun
and the moon where they are, the moon's true phase, the stars and planets of that night, the Milky Way, and clouds of
the kind that place gets in that season. The light on the land follows the time of day continuously, so any scene
works at any hour without being rewritten: night, blue hour, dawn colours, low warm sun, noon, golden hour, sunset, dusk.

```js
import { forPlace } from '../lib/sky.js';
import { byId } from '../places.js';

const sky = forPlace(byId('damavand'), { date: '2026-03-21', time: '17:40', clouds: 'fair' });
const view = mount(el, sceneModule, { sky });   // the engine's opt-in hook; without `sky` the engine is unchanged

sky.set({ time: '06:10' });          // or { minutes: 370 }, { date: '2026-12-24' }, { clouds: 'cirrus' }, { exact: true }
sky.play(); sky.pause(); sky.toggle();   // the sky runs at `speed` minutes per second (15)
sky.step(15); sky.stepDays(-1);
sky.jump('night');                   // run quickly to 22:00 (or 'day': noon), through dusk on the way
sky.on((s, why) => { ... });         // s: { date, time, minutes, playing, sunAlt, moon, night, phase }
sky.at()                             // pure astronomy for the clock's moment: { sun: { alt, az }, moon: { alt, az, illum, phase, age }, lst }
```

`date` is `YYYY-MM-DD`, `time` is local `HH:MM` (Iran: UTC+3:30 all year; places abroad use their own country's
time, see `utcOffset` in `astro.js`). Both default to now. The scene page (`src/pages/scene.js`) makes one clock per
page and keeps it in the address: `?time=17:40&date=2026-03-21`, plus `?clouds=<preset or weather>`, `?exact=1`, and
`?sky=0` (the old two-look sky, to compare; `?sky=1` forces the real sky). A scene may choose its own moment by exporting `sky: { date, time, clouds,
exact }` beside `build`; the address still wins.
(22 Dec 2026) The same export may name moments: `sky: { moments: [{ id: 'winter', fa: 'طلوع اول زمستان', en: 'Winter solstice sunrise', date:
'2026-12-22', time: '06:49' }, ...] }`: buttons above the date in the time bar's calendar, each setting the clock. Date or time may be left out.

## What a scene gets

Nothing has to change in a scene. The engine:
- sets `col.sky1/2/3`, `hill1/2`, `bird`, `moon` from the sky's colours at that sun height (noon and deep night give the
  old two palettes exactly), and `night` (0 with the sun 3° up → 1 at 9° down) for the scene's own day/night blend;
- tints every lit material (a multiplier before tone mapping: warm low sun, cool blue hour, dimmer on a moonless night
  or under overcast; see `grade.js`), sets the exposure, thickens `scene.fog` for fog, dust and sea haze;
- draws the sun, the moon, the stars and the clouds itself.

Optional, for a scene that wants more:
- `applyColors(col, night, sky)`: the third argument is the sky's state: `sky.t` / `sky.sunAlt` (the sun's height in
  degrees, continuous: use it for lamps that come on as the sun sets, `lampsOn(sky)` from `sky.js` gives 0 → 1 from 4°
  up to 4° down), `sunAz`, `moonAlt`, `moonIllum`, `moonPhase`, `moonlight` (0..1), `sunDir` / `moonDir` (unit vectors
  in scene coordinates, where the bodies are drawn), `realSunDir`, `weather`, `date`, `minutes`.
- For shadows that fall as at the real place use `src/lib/sun-light.js` (24 Dec 2026); the next is the older way.
- `sky: { light }` returned from `build`: a DirectionalLight that the sky aims from the drawn sun (or moon) every
  frame, so shadows follow the time.
- `sky: { light, trueHeight: true }` (22 Dec 2026): the light keeps the drawn body's side but comes from as high as the body
  really stands. The sky draws a high sun lower to keep it in the picture (13° drawn, 45° real in one scene), and a light
  that low leaves a walled court in shade at noon. For scenes with walled courts; without it nothing changes.
- `sky: { rooms: [...] }` returned from `build` (25 Dec 2026, `rooms.js`): **rooms keep their own light.** The hour's colour is the colour of the light under the
  open sky; inside, under lamps, it turned silver brown and white shirts orange before sunset, and blue after it. Name the rooms and where they open to the sky:
  ```js
  sky: { rooms: [
    { box: [x0, y0, z0, x1, y1, z1], open: [[x0, y0, z0, x1, y1, z1], ...] },   // the air inside, wall face to wall face; its doors and windows to the OPEN AIR, flat boxes
    { poly: [[x, z], ...], y: [y0, y1], open: [...], in: 0.3 },                  // any outline (turned, six-sided, a ring of a dome); in: how much of the hour gets to its far end (0.2)
  ] }
  ```
  - It goes by the point drawn, not by the visitor: a court seen from a room and a room seen from the court are both right. Near an opening the outer light takes over, as much as a
    disc of that size gives at that distance (1 / (1 + πd² / area), and less from the side: the wall beside a door hardly sees it). Doors from room to room are not `open`; give the doorway's own depth as a small box if its reveal should count as inside.
  - Leave out what lies open: porticoes, iwans, courts, ruins without a roof. A room lit by daylight alone is right too: its windows let the hour in.
  - Keep to the inner faces. The point is asked for 0.3 m in front of the face, so walls from about 0.4 m keep their two sides apart; under a thin roof or a thin dome end the box 0.4 m below
    the ceiling (nothing is lost, the room reaches 0.3 m further by itself). Look once from the air with the sun low: a pale strip on a roof's edge is a box too high.
  - The rooms are written once (2 to 30 ms) into one small 3D picture, 0.4 m a cell (larger over 6 million cells): one texture read and some ten sums a point, however many rooms. Measured:
    0.02 to 0.07 ms a frame, within the noise, desktop and phone size. One more picture in each lit shader: a material that already holds 16 has no room for it.
  - Rooms that change (ruin and whole): `const R = roomField(list)` from `rooms.js`, `sky: { rooms: R }`, later `R.set(otherList)`.
  - A scene that names none gets the very shaders it had. A scene's own `ShaderMaterial` needs `varying vec3 vViewPosition` to take part, else it keeps the hour's full colour.
  - Examples: `src/scenes/tomb-of-ferdowsi/rooms.js` (three floors, two stairs), `nasir-al-mulk/rooms.js` (windows), `imam-reza-shrine/rooms.js` (worked out from the plan's halls and doors).
- `sky: { keep: true }` returned from `build` (or `keep` in `headings.js`): the scene keeps its own hand-made look in
  the real sky (lut-kaluts, persepolis): the engine's deep navy night on any night (a moonless one a touch darker, the
  land only gently dimmed), the haze hardly greying the sky, the old wide pale glow round the sun and moon instead of
  the aureole, a denser, bolder star field and a brighter Milky Way that the moon hardly washes out, and the engine's
  old soft drifting clouds on a clear day. The sun, the moon and its phase, the hours between and the weather stay real.
- `sky: { heading, exact, bortle, lim, cloudFloor, cap }` returned from `build` (or a line in `headings.js`): which way the
  camera looks (compass bearing; unknown → south), true body places even out of view, the sky's darkness class
  (`bortle`, else `darkness.js`'s table) or a forced faintest star magnitude (`lim`), where the scene's skyline ends (clouds start above it), and where a cap cloud stands over the
  main peak (`[° right of the view's centre, ° up]`).

## The sun and the moon in the frame

The project rule is that the sun by day and the moon by night are seen. When the real place is outside the view, the
body keeps its real height (eased under the top of the frame when it is higher), an azimuth behind the camera is
mirrored to the front (so it still rises on one side and sets on the other), and the azimuth is eased into the view's
width. This holds for the set view only (see "On foot" below). The moon's lit side turns with it, so its phase and the tilt of its horns stay true to the sun. With
`?debug=1` the console says when this happens. `exact` (scene, headings table or `?exact=1`) shows the true places.
`exact: 'sun'` is for a scene that looks north and is lit from behind the eye: in the set view only the drawn sun (its disc,
its glow, the light on the clouds) goes to its true place, so it is not seen there; the moon, `sky.sunDir` and so the
scene's light stay as without it. If the sun does stand in such a view, its glow keeps its size however long the lens.

**On foot** (explore mode) nothing is turned into a frame any more: within 1.2 s the sun and the moon go to their true places,
and back when the visitor returns to the set view. `sky.sunDir` / `sky.moonDir` go with them, so a light that follows them does
too. A scene whose light has a bearing of its own (fixed, or kept to one side) gets the body drawn at that light's bearing, at its real
height, so shadows always fall away from it: the light is read from the scene itself, its strongest `DirectionalLight`, one that
casts shadows first (the sun's by day; the moon's once the sun is 6° down). `sky.sunDrawn` / `sky.moonDrawn` are the
directions as drawn; `?debug=1` → `__view.skyState`. Better still, a scene aims its light from `sky.realSunDir`, or
hands it over with `sky: { light }`: then the sun on foot stands at its true bearing.
A body under the horizon is not drawn: a waning moon is not up in the evening, and a new moon is not seen at all.

## Astronomy (`astro.js`)

Sun to ~0.01°, moon to ~0.3° (with parallax and refraction), the five naked-eye planets from their orbital elements
(good 1800-2050). The moon's phase comes from the real sun-moon geometry: the moon is a sphere lit from the sun's
direction (Lommel-Seeliger, so a full moon is bright to its edge), with earthshine on the dark side of a thin crescent,
a warmer colour and a slightly larger look near the horizon. Stars: the ~150 brightest real stars (`catalog.js`) with
their colours, a random field of faint ones (thicker along the galactic plane) and the Milky Way's glow with its dust
lanes, all on one sphere turned by the local sidereal time. How many show follows the darkness: twilight shows only
the brightest, a full moon washes out the Milky Way, a dark site shows it all, a city only the brightest (see `darkness.js`).

## Clouds (`clouds.js`, `presets.js`)

Two cheap parts, drawn behind every solid thing:
- a layer dome with up to three flat layers seen in perspective: cirrus, cirrostratus with its 22° halo, altocumulus
  "mackerel" rows, stratocumulus, low stratus / overcast and fog, altostratus. Lit by the sun's real direction; a cloud
  at height h stays sunlit after the ground's sunset (pink, then red);
- billboards with a shape: cumulus, towering cumulus, cumulonimbus with its anvil, lenticular cap clouds. Cumulus grow
  in the late morning, tower in the afternoon and melt away in the evening.

Weathers (`WEATHERS`): `clear, cirrus, cirrus-thick, halo, mackerel, altostratus, stratocumulus, overcast, fog,
cumulus, congestus, cumulonimbus, lenticular, stratocumulus-cap, dust, sea-haze, humid-haze, cumulus-haze`.
Presets by region and season (`PRESETS`): `caspian-humid` (Gilan, Mazandaran, Golestan, the Caspian), `gulf-haze`
(Hormozgan, Bushehr, Khuzestan, the Gulf and the Sea of Oman), `desert-clear` (the central plateau and the east),
`zagros-winter` (the Zagros provinces), `alborz-summer` (Tehran, Alborz, the north-west). A preset lists weathers with
their odds for each season; the place and the date pick one, so a day always has the same sky and the next may differ.
`clouds` may name a preset or a weather to force it.

Which weather a page opens with (`clouds`, 22 Dec 2026): the default is `fair`, the place's typical good-day sky for
the season, drawn by date from its preset's fair weathers only (`FAIR` in `presets.js`: clear, cirrus, mackerel,
cumulus, cumulus-haze, congestus, lenticular, sea or humid haze; never overcast, fog, stratus, stratocumulus,
altostratus, dust or the milky halo sky). A scene may set its own fair sky with `sky: { clouds: '<weather>' }` returned
from build (or beside `build`); that then stands for `fair`. `auto` is the real seasonal draw (grey days and fog
included), `cloudy` draws from the region's cloudy kinds, and `clear` / `fog` force those. The time bar's cloud button
picks among fair · real for the date · clear · cloudy · fog, and the address keeps it (`?clouds=auto`; fair is left out).

## How dark each sky is (`darkness.js`, 22 Dec 2026)

Every place has a Bortle class (1 = a truly dark desert or mountain sky, 9 = a city centre) in `DARKNESS`, by place
id; a place not listed gets one from its kinds and region (open sea 2, islands and coasts 3, nature in the desert
provinces 2, other nature 3, shrines 7, other places 5). The deserts and desert gardens (Lut, Kavir, Namak, Shazdeh),
the high mountains (Damavand, Sabalan), the open sea and the small islands are 1-3; villages 4-5; town sites 6-7;
the city sites (Golestan, the Imam Reza Shrine, Si-o-se-pol, Arg-e Karim Khan, Hafezieh, the big shrines abroad) 8-9.
A scene or `headings.js` may set `bortle` (or `dry`) for itself; `lim` there still forces the faintest star the old way.

From the class (`BORTLE`: Bortle's naked-eye limit and zenith sky brightness, mag/arcsec²):
- **the star limit**: the class's limit, less what the moon takes. The moon adds its own sky light (~18.4 mag/arcsec²
  for a high full moon, falling off faster than its lit fraction); the limit drops by ~1.25·log10 of how many times
  brighter the sky became. At a dark site that is a lot (Lut under a gibbous moon: 7.4 → ~5.6), in a city hardly
  anything (the sky is already as bright as the moon makes it). Haze takes a little more.
- **the photo look at dark sites** (`dense`): photos of Iranian deserts and mountains at night show far more stars than
  a visitor's eye in a narrow gap of sky, and those photos are the look people know. Dark sites (Bortle 1-3) reach
  toward them: bolder points, a brighter Milky Way and the faint stars to ~mag 9 (`stars.js` has a layer of them, 7.3-9.3,
  crowded toward the galactic plane). Under a gibbous moon this is about halved, so many stars and a faint Milky Way
  stay; on a moonless night the sky is dense and the Milky Way strong. City sites get none of it.
- **the Milky Way**: full at Bortle 1-2, faint at 4, gone by 5-6, and fading with the moon's brightening (a power of it,
  so a gibbous moon over a dark desert still leaves a faint band).
- **a city's night** (Bortle 5-9): nearly black and hardly coloured, over the roofs a faint glow that is gone a hand's breadth up; only
  the bright stars show, no shooting stars. After 90 night photos of six city shrines and a castle (their skies, zenith / just over the
  roofs, sRGB, middle half of them: 2,2,2 to 15,13,18 / 8,7,7 to 30,29,34; Medina 12,14,22 / 30,32,41). `sky: { cityGlow: { color, k } }`
  from `build` (or in `headings.js`) gives a scene its own glow: `k` 0 none, 1 as here, 3 a hazy metropolis.
- **dry air** (`dry`: the desert provinces and the high mountains): the day's haze settles after dark (×0.3 at night),
  so the night sky stays clear down to the horizon and the moon's glow stays tight.

Small stars (2-3 device pixels) are drawn with a flatter profile, so they keep their light instead of fading to a
quarter of it at the pixel centres (they used to all but vanish). Checked at 22:00 on 22 Dec 2026 (gibbous moon) and
8 Jan 2027 (moonless) for Shazdeh, Lut, Damavand, the Imam Reza Shrine, Hormuz and Si-o-se-pol against night photos
of those places.

## Cost

Measured headless (Chrome, Metal, 2560×1600, median of 60 frames), old sky → real sky: Damavand 8.4 → 8.6 ms by day;
Golestan 5.2-5.7 → 5.6-5.7; Lut 6.3-7.0 → 6.4-6.5 (clear, cirrus, two-layer mackerel), night with the Milky Way 7.1 →
6.8. The difference is within the run-to-run spread (±0.4 ms); the clouds themselves cost ~0.1-0.4 ms.

## Files

- `../sky.js`: the clock (`forPlace`) and the per-mount driver the engine calls.
- `astro.js`: time zones, sun, moon, planets, sidereal time.  `catalog.js`: the bright stars.
- `stars.js`: stars, planets and the Milky Way.  `atmosphere.js`: sky colours by sun height and the sky dome shader.
- `clouds.js`: the layer dome and the shaped clouds.  `puffs.js`: the small heads on a cumulus, a texture made once.  `presets.js`: weathers and regional presets.
- `grade.js`: the light on the land.  `rooms.js`: the rooms it hardly gets into.  `headings.js`: which way each scene looks.
- `darkness.js`: each place's Bortle class and what it means for the stars, the Milky Way, the moon, city glow and haze.
- `behind.js` (22 Dec 2026): everything in the sky is drawn at the back of the depth range, so trees, walls, domes and
  ridges at any distance always hide it. The sun, the moon and their glow had sat at 700 m and so were drawn over farther
  ridges; stars and clouds at 0.9999x of the far plane over mountains past ~10 km. A scene with its own depth-writing sky
  sphere (renderOrder < -9) gets the bodies just in front of that sphere instead. Scenes must not cut gaps toward the sun or moon.
- 22 Dec 2026: the clock also holds the weather (`weather`, `wx`) and each mount's driver runs `../weather.js` from its
  hooks (see `../weather/README.md`); five heavy skies in `presets.js`: `nimbostratus`, `nimbostratus-dark`, `storm`,
  `snow-sky`, `dust-storm`. In fair weather nothing changes.
- 22 Dec 2026: the shaped clouds (cumulus, towering cumulus, cumulonimbus, lenticular) redrawn after photos of fair-weather
  cumulus: they were grey, see-through and covered in fine swirls. Now big domes joined by a soft maximum, small round heads
  on them from `puffs.js` (its mip levels smooth a far cloud), light that wraps round as it does inside a cloud and always falls a little from the open sky above: white
  tops, a flat light-grey base, an opaque middle, wispy edges, a bright rim before the sun. The API is the same, and the
  frame time is within the run-to-run noise. Checked on Chogha Zanbil, Persepolis and Damavand: day, sunset and night, desktop and phone.
- 23 Dec 2026: the sky on the sun's side at sunrise and sunset (`SUNWARD` in `atmosphere.js`). With the sun 5 degrees up to 7 below, the
  blue above and the orange horizon used to blend into salmon and lilac (hue 0-20, then 300-350). In ten photos on Wikimedia
  Commons with a date, time and place, the sun's height worked out for each (the Mesr dunes, Qom 05 and 09, Hamadan's road,
  Taleghan twice, Sorkhe Hesar, Bandar Abbas's sea, Shiraz, the winter sunrise at Radkan), the sky toward the sun has hue
  25-50 and pales upward to straw or grey, then blue. Now it is gold, straw, pale grey, blue there; away from the sun, by day and by
  night nothing changed. Checked at 8, 3, 0.6 and -2 degrees on saffron-fields, si-o-se-pol, narges-plain, lut-kaluts,
  radkan-tower, damavand, persepolis-site and falak-ol-aflak.
- 23 Dec 2026: the moon's face and the engine's four soft clouds are painted when they are first seen, or bit by bit after the
  opening, and kept for the next era (`later` in `src/tex.js`): 0.15 s less at every opening by day.
- 23 Dec 2026: `exact: 'sun'` (Chogha Zanbil, the shrine of Alaeddin Hossein), and on foot the sun and the moon at their true places or at
  the bearing of the scene's own light. Checked in the 37 walkable scenes at 08:30, 12:00, 16:00 and 21:00: the drawn body stood up to
  180° from the light before, 0-1° now; the set views and their light are unchanged; the frame time is within the run-to-run noise.
- 23 Dec 2026: `trueHeight` (above) is on for the shrines of Imam Ali and Imam Reza: their walled courts, in shade at noon before, are in the sun.
- 23 Dec 2026: the city's night sky, which had been brown-violet (up to 90,70,48 over the roofs), is nearly black as in the photos (see
  "a city's night" above), and `cityGlow`. Places of Bortle 4 and darker, and every hour but the night, are unchanged to the pixel.
- 23 Dec 2026: the mackerel sky (altocumulus) had hard, torn edges like cut paper, by night dark shreds that also cut a black hole out of the moon.
  Now it is made of round cloudlets (the heads of `puffs.js`, two turned nets, bent by a smooth noise), soft at every edge, smaller and thinner
  toward a patch's rim. Before the moon every layer is lit from behind: the disc shines through, dimmed, in a soft glow (`moonVis`). Looked at on
  falak-ol-aflak, imam-ali-shrine, naqsh-e-rostam by day, the first two by night too, dusk, and imam-reza-shrine on a phone; cirrus, stratocumulus and
  the halo's veil keep their shapes. Cost: 0.5-0.6 ms more of the graphics card in this weather only (3.6 -> 4.15 ms at falak-ol-aflak, 2560x1600).
- 30 Dec 2026: what a scene adds later gets the hour's colour before it is first drawn (`come.js` tells the sky of each thing hung into the scene), not up to two seconds afterwards: it stood in noon colour first (a shrine's band of letters at 17:00: bright blue,
  then dark) and its shader was made twice. `ctx.grade(object)` does the same for something not yet in the scene. The look round every two seconds stays, for new materials on things that were there.

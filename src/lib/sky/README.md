# The shared real sky

`src/lib/sky.js` gives every scene the sky that really stands over its place at a given date and local time: the sun
and the moon where they are, the moon's true phase, the stars and planets of that night, the Milky Way, and clouds of
the kind that place gets in that season. The light on the land follows the time of day continuously, so any scene
works at any hour without being rewritten: night, blue hour, dawn colours, low warm sun, noon, golden hour, sunset, dusk.

```js
import { forPlace } from '../lib/sky.js';
import { byId } from '../places.js';

const sky = forPlace(byId('damavand'), { date: '2026-03-21', time: '17:40', clouds: 'auto' });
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
`?sky=0` (the old two-look sky, to compare). A scene may choose its own moment by exporting `sky: { date, time, clouds,
exact }` beside `build`; the address still wins.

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
- `sky: { light }` returned from `build`: a DirectionalLight that the sky aims from the drawn sun (or moon) every
  frame, so shadows follow the time.
- `sky: { heading, exact, lim, cloudFloor, cap }` returned from `build` (or a line in `headings.js`): which way the
  camera looks (compass bearing; unknown → south), true body places even out of view, the faintest star magnitude
  (city lights: 3-4), where the scene's skyline ends (clouds start above it), and where a cap cloud stands over the
  main peak (`[° right of the view's centre, ° up]`).

## The sun and the moon in the frame

The project rule is that the sun by day and the moon by night are seen. When the real place is outside the view, the
body keeps its real height (eased under the top of the frame when it is higher), an azimuth behind the camera is
mirrored to the front (so it still rises on one side and sets on the other), and the azimuth is eased into the view's
width. The moon's lit side turns with it, so its phase and the tilt of its horns stay true to the sun. With
`?debug=1` the console says when this happens. `exact` (scene, headings table or `?exact=1`) shows the true places.
A body under the horizon is not drawn: a waning moon is not up in the evening, and a new moon is not seen at all.

## Astronomy (`astro.js`)

Sun to ~0.01°, moon to ~0.3° (with parallax and refraction), the five naked-eye planets from their orbital elements
(good 1800-2050). The moon's phase comes from the real sun-moon geometry: the moon is a sphere lit from the sun's
direction (Lommel-Seeliger, so a full moon is bright to its edge), with earthshine on the dark side of a thin crescent,
a warmer colour and a slightly larger look near the horizon. Stars: the ~150 brightest real stars (`catalog.js`) with
their colours, a random field of faint ones (thicker along the galactic plane) and the Milky Way's glow with its dust
lanes, all on one sphere turned by the local sidereal time. How many show follows the darkness: twilight shows only
the brightest, a full moon washes out the Milky Way, a dark site shows it all.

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

## Cost

Measured headless (Chrome, Metal, 2560×1600, median of 60 frames), old sky → real sky: Damavand 8.4 → 8.6 ms by day;
Golestan 5.2-5.7 → 5.6-5.7; Lut 6.3-7.0 → 6.4-6.5 (clear, cirrus, two-layer mackerel), night with the Milky Way 7.1 →
6.8. The difference is within the run-to-run spread (±0.4 ms); the clouds themselves cost ~0.1-0.4 ms.

## Files

- `../sky.js`: the clock (`forPlace`) and the per-mount driver the engine calls.
- `astro.js`: time zones, sun, moon, planets, sidereal time.  `catalog.js`: the bright stars.
- `stars.js`: stars, planets and the Milky Way.  `atmosphere.js`: sky colours by sun height and the sky dome shader.
- `clouds.js`: the layer dome and the shaped clouds.  `presets.js`: weathers and regional presets.
- `grade.js`: the light on the land.  `headings.js`: which way each scene looks.

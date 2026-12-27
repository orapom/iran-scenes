# The shared weather

`src/lib/weather.js` (+ this folder) gives every scene mist, fog, rain, snow, hail, wind, storm and dust, at levels,
without editing any scene. It runs inside the shared real sky (`src/lib/sky.js`): the sky's clock holds the weather
beside the date and time, and each mount's sky driver runs one weather driver from its hooks (no engine change).
Scenes shown with `?sky=0` (the old two-look sky) have no weather.

## One state

```js
clock.set({ weather: 'heavy-rain' });               // a preset (below)
clock.set({ wx: { snowCover: 0.6, wind: 0.8 } });   // levels over the preset
clock.set({ wx: null });                            // back to the preset's own levels
clock.get().weather   // { name, over, levels, base, sky, real }
```

Levels, each 0..1: `mist`, `fog`, `rain`, `snow`, `hail`, `snowCover` (snow lying on the ground), `wetness`, `wind`
(+ `windDir`, the compass bearing it blows FROM, degrees), `storm` (lightning, darkness), `dust`.
The address keeps it: `?weather=heavy-rain&cover=0.6&wet=1&wind=0.8&wdir=270&mist=..&fog=..&rain=..&snow=..&hail=..&storm=..&dust=..`.
A change eases in over a few seconds (snow cover builds, the ground dries); the first frame and `STILL` snap.

## Presets (`presets.js`)

| name | fa | what | sky |
|---|---|---|---|
| fair | هوای خوش | nothing (the default); the sky's cloud mode decides | picker |
| clear | صاف | nothing, cloudless | clear |
| haze | غبارآلود رقیق | light mist | humid-haze |
| mist | مه رقیق | low mist in banks, damp | altostratus |
| fog / dense-fog | مه / مه غلیظ | fog (visibility ~250 m / ~70 m where the view's subject stands near; stretched to the subject's distance in wide views), mist, damp | fog |
| drizzle | نم‌نم باران | fine rain, wet, misty | overcast |
| light-rain / rain / heavy-rain | باران ملایم / باران / باران شدید | rain 0.3 / 0.6 / 1, wet to soaked, wind | nimbostratus (dark) |
| thunderstorm | توفان تندری | rain, gusts, lightning | storm |
| hail | تگرگ | bouncing hail, rain, lightning, a thin white | storm |
| light-snow / snow / blizzard | برف سبک / برف / کولاک | falling snow and cover building; blizzard: driven snow, low visibility | snow-sky |
| snow-lying | برف نشسته | after the snowfall: cover 0.85 under a clear sky | clear |
| wet-after-rain | خیس پس از باران | wet ground, puddles, a little mist | stratocumulus |
| windy | باد تند | strong wind (plants sway), a little dust | cumulus |
| dust-storm | توفان گرد و خاک | tan air, low visibility, wind | dust-storm |
| real | هوای واقعی روز | drawn from the place's climate for the date (`climate.js`) | its preset's, else the real seasonal draw |

The skies `nimbostratus`, `nimbostratus-dark`, `storm`, `snow-sky`, `dust-storm` are in `src/lib/sky/presets.js`.

## Real for the date (`climate.js`)

Per place and day (same day, same weather): a month mean temperature from the region (the sky's region presets) and
the viewpoint's height (6.5 °C/km), the chance of a wet day by region and season, snow under ~1.5 °C, hail and
thunderstorms on some spring and summer days, lying snow on cold dry days, a wet day after a wet day, dust in the
deserts (the Lut and the Kavir most), fog and mist on the Caspian coast in autumn and winter. Damavand, Sabalan and
Alamut get snow most winter days; Hormuz never. Sources are listed in the file.

The same table decides what the picker offers (`offered(place, region)`): each preset is `usual`, `rare` (shown with a
small «نادر» / "rare" mark) or left out. No snow at Hormuz, the Gulf wrecks, the Lut, Chogha Zanbil, Najaf, Mecca or
Medina; no dust storm on the high mountains or the Caspian side; rain is rare in the Lut. The address and the sliders
obey it too (`clampLevels`). A new place works from its province and typical height; add its height to `HEIGHT`.
Nasir al-Mulk offers no weather: its view is inside the hall, where the scene's own sunbeams would shine on in a storm.

## What it does

- **Falling things** (`precip.js`): GPU particles, one instanced quad each, the whole life a function of time and seed.
  Rain: thin streaks with motion blur (at least ~1 px wide, fainter rather than thinner), slanted by the wind, a near box
  (22 m) and a far box (70 m); a splash ring and crown where each near drop lands. Snow: soft flakes that flutter and
  drift, a near and a far box. Hail: fast pellets that bounce twice and lie a moment. Counts scale with the level;
  phones get half. Each particle lands on the top surface under it (the shelter map), so rain stops at roofs.
- **Shelter map** (`shelter.js`): the highest surface seen from straight above, 512² over 420 m ahead of the camera,
  drawn once (again when meshes are added or the camera moves far in explore mode), packed in 16 bits of an RGBA8
  target. Used for where particles land and for what is under a roof (no snow, no rain, a dry floor).
- **Surfaces** (`surfaces.js`): one shader chunk added to every MeshStandard/Physical/Lambert material through
  `onBeforeCompile` (the scene's own runs first), only once the weather first turns non-clear:
  wetness (darker colour by roughness, lower roughness, runs down walls, puddles with a Fresnel sky mirror on flat open
  hard ground, never on grass, rain rings in puddles and on glossy flat water), snow cover (up-facing by slope, patchy
  then deep, a darker melting rim, smoothed normal, by height over `snowLine`), frost, the weather's air (extinction
  by distance) and mist (height fog in drifting banks). Materials whose shader the scene rewrote (no normal hooks) get
  the "lite" terms: the air, and snow as a tint. A scene's own `ShaderMaterial` with three's fog gets the air and mist
  by distance. Plants sway with the wind: materials or objects named like leaf, tree, grass, plant, reed, palm...
  or tagged `userData.sway = true` (`false` opts out). Many small instances (grass, flowers, pebbles) count as a cover
  that snow settles on; grass and flowers shrink into the snow as it deepens. Tree crowns catch snow in patches; walls
  hold none. People, animals, birds and fish never turn white or hold puddles (found by the shared libraries' names and
  material, or `userData.noSnow = true` on any object). Under a grey sky the sun's glitter on water and the sheen on wet
  ground die down to the sky's own brightness; the warm light of lamps at night stays.
- **Own skies**: a scene that draws its own sky sphere (the shrine, the Lut) gets a grey lid over it, so the weather's
  sky shows without editing the scene.
- **Air** (`weather.js`): the scene's fog thickens and turns the weather's colour (grey-white fog, blue-grey rain, tan
  dust), scaled by the measured distance of what the view shows, so a far village fades but is not lost, and lamps shine
  through at night; a veil over the far land and sky; the sun's direct light fades under cloud, rain, fog or dust (softer shadows),
  the grade darkens in storms; stars fade.
- **Snow under cloud**: the lightest thing in the view by day and by night, measured against the air's colour instead of the
  scene's lamps, with the soft light and shade of a sky brighter on the sun's (or the moon's) side; lamps on it stay warm. In
  falling snow the far mountains stay as pale shapes; a blizzard, fog and dust hide them.
- **Lamps in fog**: points and sprites (a scene's lamp dots and halos) get the air too: they dim with distance, and in fog the
  far ones melt into wider, softer glows and go out; near lit walls and windows stay readable.
- **Lightning**: strikes every few seconds in a storm (more often the stronger it is), each a few flickers over half a
  second: a jagged bolt with branches on the horizon, the sky, the clouds and the land lit by it.

## Scene hints

Returned from `build` (all optional):

```js
weather: { snowLine: 120, snowBlend: 30, noSnow: false, wetFloor: 1, mistBase: -5, mistHeight: 25, waterline: 0 }
```
`snowLine`: height (scene units) above which snow lies (`snowBlend` softens it); `noSnow`: never snow cover (an
interior); `wetFloor`: 0..2, how much standing water flat hard ground holds; `mistBase` / `mistHeight`: where the low
mist lies; `waterline`: for a view half under water: nothing falls, wets or fogs below that height. A scene may also choose its own default weather in the `sky` it exports beside `build`: `sky: { weather: 'snow-lying' }`
(the address still wins).

## Cost

Nothing at all while clear (no material patched, no particles, no shelter map). With weather: the shader chunk (one
texture read for the shelter, a few noise reads; puddle rings only where water lies and it rains), particles up to
~30 k quads in rain at level 1 (half on phones), one 512² map drawn once. Measured figures: see
Changes below.

## Known gaps

- Puddles mirror the sky's colours, not the buildings or the lamps (no screen-space reflections): at night wet stone
  shows no lamp streaks.
- Plants of scenes that do not name their materials or objects do not sway with the weather's wind (their own wind
  still runs); tag them with `userData.sway = true`.
- A scene's own `ShaderMaterial` (custom water, custom terrain) gets the air, the mist and a duller mirror, but no
  wetness or snow. A material whose shader the scene rewrote without the normal hooks takes snow only as a flat tint.
- Shadows baked into a scene's textures (sun dapples on paving) stay under a grey sky.
- Summer leaves stay on the trees in snow: scenes have no winter foliage yet.

## Changes

- 22 Dec 2026: snow and night fog, after a review of the live site. Snow under cloud has light and shade, is the lightest thing in
  the view, and Damavand's peak shows pale through the air, day and night (it was flat grey by day and a dark shape at
  night). In dense fog at night far lamps soften to glows and go out (lamp points never got the weather's air before).
  Fair weather: the same still frames as live on 4 scenes, day and night. Frame time: no difference from live on Masuleh and
  Damavand in snow and Masuleh in dense fog, pages measured in turn on a busy machine.
- 22 Dec 2026: published. Since the first version: people and animals kept clear of snow; grass, flowers, tree crowns and
  scenes' own water handled; no snow on walls; fog by the subject's distance, in the pass's own colour space, with lamps
  through it; a grey lid over scenes' own skies; glitter and wet sheen die under cloud; the picker offers only what the
  place's climate can bring, the rare marked. Fair weather: frames the
  same as before on 8 scenes, day and night, and no extra time. Heaviest weather, 2560×1600, measured on a busy machine
  (all frame times there about 1.3-1.7 times their usual): +1 to +3 ms on most scenes, +3.4 on Damavand (14.2 → 17.6)
  and +3.1 on Masuleh (10.7 → 13.8); to be measured again on an idle machine (aim: about 2 ms).
- 22 Dec 2026: first version (presets, climate, particles, shelter map, surfaces, air, lightning, picker and address).

## No stop when the weather changes (23 Dec 2026)

The first weather that is not clear needs another shader for every lit material. They used to be made all in one drawing: 5 to 28 s
of a still page. Now (`ahead.js`) the scene goes on in the weather it had while they are made beside it, on stand-ins for the
materials; then the materials are changed one or two in a frame, each drawn once into a pixel that is cleared again; then the
weather comes in. Meanwhile the clock says `get().waiting` (event `weather-wait`) and a ring goes round the weather button.
- Changing one's mind while it waits just changes what comes in; back to fair, nothing comes in and the shaders are kept.
- A page that opens in a weather has it from its first picture, and so has reduced motion: there everything is made at once.
- Parts a scene adds later get their weather the same way a moment after they appear; with `ctx.warm(part)` before they are shown.
- A scene's `onBeforeCompile` may run once more than before, for the stand-in; it is handed the uniforms in use, so references kept
  to `shader.uniforms` stay right. Do not count its calls, and keep `customProgramCacheKey` the same as long as the code is.
- Check: `node tools/check-weather-stop.mjs <base url> <ids> [--walk] [--mobile] [--time 22:00] [--era complete]`.

## Lighter on phones, and light again after the rain (27 Dec 2026)
- The heights of the scene for the map of what stops rain: shapes whose box is known are taken as known, those lying between the heights found so far are not measured (6-8 s of stop at the first rain after a long walk, slowed computer).

On a real phone rain ran at 8 to 18 pictures a second and was not there after 20 s (63 to 81 new shaders), and the opening view fell from 28-37 to 13 for the rest of the visit. Three causes, mended:
- Fair again before the rain had come: its remaining shaders (some 60) were made all the same. Now the making pauses (`tick`), and goes on when the weather turns again.
- Once changed, every surface kept the weather's shader, half as dear again for the card, in dry air too. Three seconds after it is dry each gets its own back (`wear()` in surfaces.js), and the weather's when it turns: three.js keeps both, nothing is compiled.
  A page opened in a weather keeps the weather's shaders (their own were never made).
- On a phone only what is in the picture, and not hidden behind other things (`src/who-is-seen.js`), waits for its shaders; the rest follows one at a time while it rains, what one turns to first (`near()`, `look()` in ahead.js).
Emulated phone, old to new: rain there after over 60 s to 23 s (Imam Ali), over 35 to 31 (Bayn al-Haramayn), 30 to 21 (Kazerun); after it no shader is made any more. Computers: the first and third as before, the second as on phones. Not yet measured on a real phone.

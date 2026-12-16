# Writing a scene

A scene module exports one place:

```js
export default {
  id: 'damavand',                       // same as in src/places.js
  label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' },
  build(ctx) { ...; return { camera, flock, update, applyColors }; },
};
```

A place outside Iran has no province: its entry in `src/places.js` has `country` (two letters, e.g. `'IQ'`) instead,
and its label leaves `province` out (`label: { city: 'نجف', place: 'حرم امام علی (ع)' }`). The pages show the city and
country, or the sea for a place in open sea (`sea` in places.js), from `where()` in `src/places.js`.

## Two states: today and complete

A historic place may have two states: `today` (as it stands now) and `complete` (the place whole, in its prime; a
careful reconstruction). Such a scene exports `eras` next to `id` and `label`:

```js
export default {
  id: 'persepolis', eras: ['today', 'complete'], label: { ... },
  build(ctx) { const era = ctx.era || 'today'; ... },   // build only that state
};
```

- `ctx.era` is the state to build: one of `eras`, the first one (`'today'`) when none is asked for. Build only that
  state; keep the camera, sky and landscape the same in both, and share terrain and materials (put each state's
  buildings in its own file).
- The page shows a switch «امروز / Today» · «کامل / Complete» beside the theme button only for scenes with `eras`.
  Switching remounts the scene with the other state (a new WebGL context, cross-faded; the old one is destroyed), keeps
  the theme, and sets `?era=complete` in the address without reloading. Test a state directly with
  `/<id>/?era=complete&debug=1`; `window.__setEra('today')` switches from the console with `?debug=1`.
- When `complete` is shown the page says it is a reconstruction («بازسازی بر پایهٔ شواهد» / "Reconstruction") and,
  if the place's `age` in `src/places.js` has `completeYear` (an astronomical year: 480 BC = -479), which date it shows.
  The site worker adds `completeYear` once the scene's log has the line `COMPLETE YEAR: <year>, <era fa>, <era en>`.
  No text in the scene itself says which state it is.
- Each state has its own budget: start-up under ~1.5 s and a frame under the budget below.
- Scenes without `eras` get `ctx.era === undefined` and work exactly as before; `view.eras` is then `null`.
- Apps: `show(el, id, { era: 'complete' })`; `view.eras`, `view.era`; `erasOf(id)` (from `src/view.js`) tells the
  states without showing the scene.

## The context

`ctx` gives you:

- `scene`, `camera` (PerspectiveCamera), `renderer`: three.js objects. You may replace `scene.fog` and change `camera.near/far`.
- `col`: three.js Colors of the current palette, eased between day and night: `sky1` (top of the sky), `sky2`, `sky3` (horizon), `hill1`, `hill2`, `bird`, `moon`.
- `lights: { hemi, back, key }`: the shared lights; you may re-aim them and set their intensity in `applyColors`.
- `rng(seed)`, `noise2(seed, period)`, `fbm(...)`: seeded noise from `src/tex.js`.
- `STILL`: true for reduced motion (one frame is drawn).
- `era`: the state to build, for a scene that exports `eras` (see above); otherwise undefined.

`build` returns:

- `camera: { pos: Vector3, look: Vector3, fov }`: the one fixed view. The pointer moves it a little.
- `flock: { yMin, yMax, zMin, zMax }`: the box of sky the birds fly in (they cross along x).
- `update(t, dt, camera)`: every frame (wind, water, flicker).
- `applyColors(col, night)`: every frame; `night` goes 0 (day) to 1 (night).

The engine draws the sky dome (blue by day; by night a dark sky from `src/sky.js` with ~30 000 stars, the Milky Way and
a shooting star every 6–25 s), a few clouds, a flock that crosses now and then (every 25–70 s), and the sun by day / the moon
by night: a real body far away in the sky, by default high on the left (`ndc: [-0.4, 0.66]`, a point on screen in
-1..1). Return `sky: { ndc: [x, y] }` from `build` to put it elsewhere, e.g. where the sun really stands for that
view, and aim your own sun/moon light from the same side so shadows agree.

Budget: a frame under ~6 ms on an Apple M3 Pro at 2560×1600 (measure with `?debug=1` and `__view.frame()`); start-up
work under ~1.5 s; no image files unless they are clearly better than procedural ones (then < 1.5 MB per scene,
WebP/JPEG, under `site/textures/<id>/`, and made by you, never copied photos).

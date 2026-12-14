# Writing a scene

A scene module exports one place:

```js
export default {
  id: 'damavand',                       // same as in src/places.js
  label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' },
  build(ctx) { ...; return { camera, flock, update, applyColors }; },
};
```

`ctx` gives you:

- `scene`, `camera` (PerspectiveCamera), `renderer`: three.js objects. You may replace `scene.fog` and change `camera.near/far`.
- `col`: three.js Colors of the current palette, eased between day and night: `sky1` (top of the sky), `sky2`, `sky3` (horizon), `hill1`, `hill2`, `bird`, `moon`.
- `lights: { hemi, back, key }`: the shared lights; you may re-aim them and set their intensity in `applyColors`.
- `rng(seed)`, `noise2(seed, period)`, `fbm(...)`: seeded noise from `src/tex.js`.
- `STILL`: true for reduced motion (one frame is drawn).

`build` returns:

- `camera: { pos: Vector3, look: Vector3, fov }`: the one fixed view. The pointer moves it a little.
- `flock: { yMin, yMax, zMin, zMax }`: the box of sky the birds fly in (they cross along x).
- `update(t, dt, camera)`: every frame (wind, water, flicker).
- `applyColors(col, night)`: every frame; `night` goes 0 (day) to 1 (night).

The engine draws the sky dome, stars, clouds, the flock and the moon (a faint disc by day, bright at night) centred
about a quarter of the way down the screen. Keep the summit, dome or tower you want people to notice clear of it.

Budget: a frame under ~6 ms on an Apple M3 Pro at 2560×1600 (measure with `?debug=1` and `__view.frame()`); start-up
work under ~1.5 s; no image files unless they are clearly better than procedural ones (then < 1.5 MB per scene,
WebP/JPEG, under `site/textures/<id>/`, and made by you, never copied photos).

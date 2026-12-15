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

The engine draws the sky dome (blue by day; by night a dark sky from `src/sky.js` with ~30 000 stars, the Milky Way and
a shooting star every 6–25 s), a few clouds, a flock that crosses now and then (every 25–70 s), and the sun by day / the moon
by night: a real body far away in the sky, by default high on the left (`ndc: [-0.4, 0.66]`, a point on screen in
-1..1). Return `sky: { ndc: [x, y] }` from `build` to put it elsewhere, e.g. where the sun really stands for that
view, and aim your own sun/moon light from the same side so shadows agree.

Budget: a frame under ~6 ms on an Apple M3 Pro at 2560×1600 (measure with `?debug=1` and `__view.frame()`); start-up
work under ~1.5 s; no image files unless they are clearly better than procedural ones (then < 1.5 MB per scene,
WebP/JPEG, under `site/textures/<id>/`, and made by you, never copied photos).

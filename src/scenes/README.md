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
- Files only one state needs: `files: (era) => Promise.all([import('./x/' ...)])` beside `build` (30 Dec 2026): `show()` waits for it before it builds, at the opening and at every change of state, so a page loads only the state shown; keep what it gave in the scene's own module. A failure there is the opening's failure: catch what one can do without.
- The page shows a switch «امروز / Today» · «کامل / Complete» beside the theme button only for scenes with `eras`.
  Switching keeps the visitor where they are, walking or flying (same spot, same look), so build both eras in the same
  coordinates. The other era is made while the one shown goes on, then fades in; the era left sleeps for 90 s, so that going
  back is instant (22 Dec 2026). What a scene does for it:
  - **build in slices**: `*build(ctx)` with a `yield` between its parts (each under ~100 ms; a part that is a `function*` of
    its own: `yield* part()`; a parts registry: `yield* partSteps(PARTS, env)` of `src/parts.js`). A plain `build(ctx)` works
    too, but the view stands still while it runs.
    Where `ctx.soon` is true a build may also `yield` a promise and goes on when it is kept (drawing done by workers: `src/beside.js`, 26 Dec 2026).
    Since 25 Dec 2026 the first opening runs in the same slices, so on a phone a plain `build(ctx)` is one long stop at the door.
  - **parts made only when a visitor comes near**: `nearPart()` of `src/parts.js` (25 Dec 2026), never a part built inside `update()`: that is one long stop after a jump.
  - **`shared: [...]`** in the default export: the objects the scene keeps module-wide and sets for each era (lamp uniforms, a
    "which era" flag), see `src/shared-state.js`; `shared: []` when there are none. Without `shared` the era left is not kept.
  - module-wide lists of meshes must not keep the meshes of a view that is gone: `gone()` in what build() returns is called
    when the view is taken down (`persepolis-site/casters.js`).
  `node tools/check-era-switch.mjs <base url> <id>` checks it; look at both eras by night after going there and back.
  Other names (22 Dec 2026): `eraNames: { complete: { fa: 'حدود ۱۹۲۷', en: 'c. 1927' } }` beside `eras`; keep them as short.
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
- `warm(object)`: a promise for a part made later, see "No stops" below.
- `later(promise, name)`: say that a part is still on its way (a relief made in a worker, a model that is fetched), 22 Dec 2026.
  Pictures and reviews then wait for it: `view.pending()` lists the names still awaited, `await view.ready` comes when there are
  none, and `tools/work/shot.mjs` waits for that and prints `"ready"`. A shared loader imports `later` from `src/lib/ready.js`;
  marks work too: `performance.mark('<name>-start')`, then `'<name>-ready'`. A scene that says nothing counts as ready.

`build` returns:

- `camera: { pos: Vector3, look: Vector3, fov }`: the one fixed view. The pointer moves it a little.
- Land beyond 1.2 km is cut off without a warning: the camera sees from 0.1 to 1200 m. In build() set your own, e.g. `ctx.camera.near = 0.3;
  ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();` (a very small near with a very large far makes distant surfaces flicker).
- `flock: { yMin, yMax, zMin, zMax }`: the box of sky the birds fly in (they cross along x; in a view that looks more than
  45 degrees off -z they cross the view instead, or say how far ahead: `ahead: [60, 140]`, see src/lib/birds/README.md).
- `update(t, dt, camera)`: every frame (wind, water, flicker).
- `applyColors(col, night)`: every frame; `night` goes 0 (day) to 1 (night).
- On the scene pages the sky is real and the time is the visitor's (src/lib/sky/README.md): `night` then follows the
  sun's height continuously, and `applyColors` gets a third argument, the sky's state (`sky.sunAlt`, `sky.sunDir`,
  `sky.moonIllum`, ...), for lamps that come on at sunset or a sun light that follows the time. Both are optional.

The engine draws the sky dome (blue by day; by night a dark sky from `src/sky.js` with ~30 000 stars, the Milky Way and
a shooting star every 6–25 s), a few clouds, a flock that crosses now and then (every 25–70 s), and the sun by day / the moon
by night: a real body far away in the sky, by default high on the left (`ndc: [-0.4, 0.66]`, a point on screen in
-1..1). Return `sky: { ndc: [x, y] }` from `build` to put it elsewhere, e.g. where the sun really stands for that
view, and aim your own sun/moon light from the same side so shadows agree.

Budget: a frame under ~6 ms on an Apple M3 Pro at 2560×1600 (measure with `?debug=1` and `__view.frame()`); start-up
work under ~1.5 s; no image files unless they are clearly better than procedural ones (then < 1.5 MB per scene,
WebP/JPEG, under `site/textures/<id>/`, and made by you, never copied photos).

### No stops (22 Dec 2026)
The page used to stand still for up to 2.5 s when something was first drawn: the first step into explore mode, the first
look inside, the first evening. The engine now makes the shaders of everything that is in the scene but not drawn yet (a
hidden inside, night lamps, what is behind the camera) ahead of need, a little in each frame, from a second after the
opening (`src/warm.js`). A scene need do nothing, but it can help or spoil it:
- **Build the inside early and hide it** (`visible = false`), a few frames after the start, not at the first step in.
- A part that is only built when one comes near: add it hidden and show it when its shaders are ready:
  `part.visible = false; root.add(part); ctx.warm(part).then(() => { part.visible = true; });`
  (whoever asks for shaders without `ctx.warm`, by `compileAsync` on something not yet hung in the scene, calls `ctx.grade?.(part)` first: the hour's colour goes into its materials; else its shader is made twice and it changes colour under one's eyes)
- **Later than the first picture**: `await ctx.shown` before anything a scene starts by its own clock (fetching, drawing or reading back what the opening view does not need); `ctx.opened()` says whether it is there.
- **Never switch a light's `visible` or `castShadow`** once the scene runs: every lit shader is then made anew. Keep the
  light and set its `intensity` to 0.
- A material that gets a texture after it was built needs `material.needsUpdate = true`, hidden or not.
- **The first picture** (23 Dec 2026): just before the first drawing the engine asks for all its shaders together, the shadows' and a
  mirror's too, so the graphics driver makes them side by side (`src/first-shaders.js`); a scene need do nothing and should not
  do it itself. `node tools/check-first-draw.mjs <ids> <base url> [<another build's url>]` prints how long the first drawing
  takes, the shaders missed, and how many pixels differ between two builds.
- On a phone what is hidden behind other things altogether is not asked for before the first picture (27 Dec 2026, `src/who-is-seen.js`; `?seen=0` to compare); a scene need do nothing. Its materials' `onBeforeCompile` may be called once more, with
  texts of its own: it should only write into what it is given.
- **Mirrors** (`Reflector`: water, polished floors) use the screen's own shaders since 26 Dec 2026 (`src/mirror-programs.js`), by itself, the picture the same to the bit;
  `node tools/check-mirrors.mjs <base url> <ids>` counts what is still made twice (run it when three.js is raised).
- `warm: false` in what `build` returns turns both off; `object.userData.noWarm = true` leaves out an object and all in it.
- Check: `node tools/check-freeze.mjs <base url> <ids>` prints the longest frame of each first time, and what it was spent on;
  `__view.warm.info()` (`?debug=1`) tells what was made and what is left.

## Explore mode (walk around)

A scene built as a whole place, not only the one frame, may let visitors walk through it. It opts in by returning
`explore` from `build` (only then does the page show the «گردش» button beside the day/night switch; `?explore=1` opens
the page in it). Persepolis as a whole site (`persepolis-site.js`) is the example.

```js
return { camera, flock, update, applyColors,
  explore: {
    bounds: [[x, z], ...],        // world x, z polygon the walker stays inside (flying: a little beyond)
    ground: [land, terrace, stair],   // what is walked on: read once into a height field (a top-down render)
    solids: () => [gateGroup, ...],   // optional: obstacles, read from the scene graph when exploring starts
    posts: [[x, z, r], ...],      // optional: poles and posts as discs
    turn: 0,                      // optional: turn of the grid about y (lay it along the place's own axes)
    eye: 1.6, step: 0.5, head: 2.0, radius: 0.35, cell: 0.125,   // the defaults
    fly: { maxY: 60, up: 18 },    // the ceiling for flying (world y), and how far up flying starts
  },
};
```

- **Ground**: the `ground` objects are drawn once from straight above into a height texture (cell `cell` m), so steps,
  landings, wall tops and edges are exact to a cell. Walking keeps the eye `eye` m over it and climbs anything that
  rises or falls less than `step` from one place to the next; a higher wall, a parapet or a drop over an edge stops
  the visitor (and they slide along it). Give only things that are walked on or stand on the ground without
  overhanging: anything with a hollow under it (a lintel, a roof) belongs in `solids`.
- **Solids** (22 Dec 2026: judged cell by cell, `src/explore-solids.js`): in each cell, the part of a triangle that lies
  over it is set against the ground of that very cell. Reaching into the body's band, from `step` to `head` m above
  it, blocks the cell (walls, columns, statues, glass screens); low and flat raises the ground there (a boardwalk, a
  plinth step); above the head is ignored. So an arched wall in one piece blocks at its jambs and not under its arch,
  and a slab or skirting running past a stair blocks only where it is in the way. On an upper floor (`levels`) cells
  with no ground of that floor are skipped. Pass a function to read solids as they are when exploring starts; they are
  read again if their geometry changes, or when one that was hidden at the reading is shown within 30 m of a walking visitor (25 Dec
  2026; looked for every 2 s; what was read before stays, also when it is hidden by now: `stale()` takes it out). Set `mesh.userData.noCollide = true` to leave a mesh out. People are not solids.
- **Levels of detail** (22 Dec 2026): of a `THREE.LOD` among the solids or the ground, one level always counts, whichever
  is drawn: the first that has geometry and is not all `noCollide`. No unseen stand-ins are needed for it. Anything
  else that is hidden (`visible = false`) is no obstacle until it is shown; a material with `visible: false` still is. The same goes for
  floors: a floor still hidden when the walk grid is made cannot be walked on, so show it first.
- **Thick walls** (25 Dec 2026): only the faces of a wall block, its middle is free ground on the grid. A jump, a landing or
  an entry that would end there goes to the nearest real place instead (`src/explore-mass.js`: shut in, and to the sides one
  looks out through more faces than in). In doubt it counts as a room, so walls should be closed bodies with their faces
  outward. `node tools/check-jumps.mjs <new url> <old url> <ids>` compares where every map jump ends in two builds.
- **Checks**: `node tools/check-explore-solids.mjs` (walls, arches, slabs, random triangles; run it after any change to
  explore-solids.js) and `node tools/walk-explore.mjs <url> <x0,z0> <x1,z1>`, which walks a scene with real key presses.
- **Floors** (`levels`, 22 Dec 2026): `ground` and `solids` are the first floor (id `levelId`, default `'g'`); give each
  further floor as `levels: [{ id, ground: [...], solids: () => [...], posts, bounds, cell }]` (`ground` may be a
  function; `bounds` and `cell` default to the scene's: give a small floor its own bounds). Use the site map's
  `floors[].id` as the ids. Every floor has its own grid, made when it is first needed. A stair goes into the `ground`
  of BOTH floors it joins, and the upper floor's slab has a hole over it: the walk then carries over by itself, up and
  down. Leave walls that stand on one floor only out of the other's solids. `startLevel` puts visitors on one floor on
  entering (default: the one under the set view's camera). Flying down lands on the floor below the eye;
  `view.explore.level` is the floor underfoot, `goto(pos, yaw, pitch, 'roof')` goes to a floor by id (else the one
  nearest below pos's height; no height: the first).
- **Terrain** (`terrain`, 22 Dec 2026): a land too wide for one grid (a whole island) gives its ground as a function:
  `terrain: { height: (x, z) => y, blocked: (x, z, h) => bool }` in place of `ground` and `solids`, with `bounds`; no grid is
  made. `levels` may still add gridded floors (a fort's rooms). `fly.speed` (m/s, default 11) suits the size of the place.
  `hormuz-island` is the example.
- **Floors that come late or change** (23 Dec 2026, for worlds too large to be there all at once): `ready: false` on a floor in `levels` (or on
  `explore` itself, for the first one; a value you change or a function) and it does not exist: nobody stands on it, nothing of it is
  read. Set its `ground`, `solids`, `posts` or `terrain`, then `ready = true`: its grid is made a few ms a frame when one comes near, and
  it counts from then on. When a floor that is there changes its ground (a rough field becomes the built city, `terrain` becomes a
  grid): change those fields on your own object and call its `stale()` (explore mode puts it there: `explore.levels[i].stale()`,
  `explore.stale()` for the first floor; from outside `view.explore.levels.find((l) => l.id === 'g').stale()`). Its ground, solids, box and
  grid are read again in slices; the old ones serve until then; a visitor whom the new ground closes in is set beside it. Neighbouring
  floors must overlap by a body's width (0.8 m), as a stair does. Only a change of ground or bounds needs it: new solids are found by
  themselves. Make these objects anew in every `build` (two eras can be alive at once).
- **A jump to a place still being fetched** (new on 27 Dec 2026; owner: nobody is to stand idle before a loading screen): give `explore` a hook `arriving: (pos, level, ahead) => promise` (pos
  `[x, y or null, z]`, level a floor's id or null) or `{ ready: promise, fa, en }` with words of your own; return nothing for a place that is there. It is asked by `goto()` (so by the site map's
  click), by coming down from flight, by stepping in (`start()`, `?explore=1`) and by a change of era. **Nothing ever covers the picture while one explores, and no input is refused.** The jump
  begins at once (`src/explore-way.js`): one lifts off, flies there over what stands between, hovers some 20 m before and above the place looking at it, and comes down by oneself when the promise is
  kept, the floor `ready`, its grid made and, on a phone, the picture *there* lacks no shader any more (`ctx.peek`: your `update()` is called now and then with the camera where one will stand, dt 0, and
  drawn small under the real picture; so what you build as one comes near is begun early). Through a roof it is a dip to dark of half a second. Looking round works all the way; steering takes over at once
  (more than 70 m from the place it ends the trip); Esc, the walk button, another jump or a tap on the sign end it. After a second a small sign stands at the lower edge, no more.
  After 20 s the sign says that it takes longer than usual. After `arriveMax` seconds (20) one goes down with what there is: on the place's own floor, or, when that is not `ready`, on the nearest other floor within 40 m, and the sign says so; where there is none one goes on hovering
  until 45 s (or `arriveMax`, if longer) have passed, then the trip ends in the air, free, with a word (30 Dec 2026; three minutes before). A promise that fails (or gives `false`) is said on the
  sign and one stays in the air, free. `ahead` is true when somebody only looks at the place on the map (a finger on it, its card open, the map just opened): begin it, but in short slices.
  **People now see your scene while it builds**: slices of 100 ms are pictures 10 a second; 20 to 30 ms are better. Fetch in the hook itself or in `update()`. `view.explore.waiting` is true
  until one stands there. A scene that waits for a part of its own shows the same sign instead of a veil: `import { sign } from '../explore-wait.js'` (`const S = sign(host); S.show([fa, en]); S.hide()`).
  Checks: `node tools/check-explore-late.mjs`, `node tools/check-jump-flow.mjs <id> <base url>`.
- **The camera in `update(t, dt, camera)`** (22 Dec 2026): while exploring it stands where the visitor is (as last drawn)
  and looks where they look, so level of detail, `near()`, shadows that follow and the like just work; before, it was
  always at the set view. In the set view and on the flight back to it, it is the set view's camera, as ever. A phone's
  own framing done there (moving `camera`) does not move the visitor, but what reads the camera after it would follow a wrong eye:
  skip it while `camera.userData.visitor` is true (25 Dec 2026: someone is out exploring). A scene that reads the eye itself as the frame is drawn
  (`onBeforeRender`) keeps working; one that compares that eye with update()'s camera to tell whether anyone is walking
  asks for the set view with `updateFrom: 'set'` (`masjid-al-haram`, `hormuz-island` and `sabalan` get it without asking).
  Check: `node tools/check-explore-update.mjs <base url> <out dir> <ids> [--night] [--mobile]`: both ways side by side.
- **The near plane in the air** (22 Dec 2026, `src/explore-near.js`): on foot it is your own; flying raises it by 3 cm per metre
  above the ground (at most 4 m, never under your own), so thin layers do not flicker from high up, and holds it to half the
  distance to whatever stands around, so a dome or roof flown past is not cut open. A scene may still set `camera.near`
  itself, even every frame: the larger of the two counts. `near: false` in `explore` turns it off.
- **Down from a roof** (23 Dec 2026): on foot at the edge of a roof or a terrace with a place to stand within 4.5 m beyond it, more than 1.5 m down, a pill
  offers the way down (key C, or a tap). Nothing to set up.
- **Bounds**: cells outside the polygon count as blocked; flying goes through everything (owner, 23 Dec 2026: no wall,
  roof or hill stops it) and is held only a little beyond them, under `fly.maxY` and above the scene's lowest ground.
- **When the grid is made** (Persepolis: 1600 × 1744 cells, 0.15–0.4 s; nothing is added to start-up): a few ms a frame, from 3 s
  after the view opened, so stepping in finds it ready; the same when parts that came later are read (22 Dec 2026). That is
  so for scenes whose `ground` is a plain list. A `ground` given as a function may build or show things, so it is asked only
  when the visitor wants in; if yours may be asked any time while the set view is shown, say `ahead: true` in `explore`
  (`ahead: false`: never). The «گردش» button and the site map call `explore.start()`: the view goes on until the grid and all
  shaders are ready (at most some 6 s, the button says so, a second press cancels), then one is in. `enter()` still goes
  in at once and finishes what is missing in one stop.
- **No stop on new ground** (24 Dec 2026): a floor one walks or flies onto before its grid is there is made then in slices, first of all others, while the one underfoot serves; on foot one
  waits at its edge for that moment. The floors ahead are begun from 12 m away, sooner the faster one goes. The grid's picture is fetched from the graphics card only when its queue is empty (`readBack` in
  `src/explore-near.js`; for a card that is never idle the engine leaves out a picture or two). Longest work of explore mode in one frame, before and after: Persepolis flying 250-390 → 13-46 ms, Bishapur 77-113 → 32-42 ms.
  A jump, `enter()` and a landing still make what they need at once. What `solids()` itself builds when asked counts too: keep it short, or make it before.
  Check: `node tools/check-explore-stops.mjs <ids> <base url> [<base url 2>]`; that the grids are the same: `tools/check-explore-grids.mjs`.
- Controls (from `src/explore.js`): drag to look; W A S D or the arrows to walk, Shift faster; wheel, + and − forward
  and back; F or the «پرواز» button to fly (Q / E, Space, PageUp / PageDown down and up); Esc or «بازگشت» flies back
  to the set view. Phone and tablet: a thumb stick bottom left, drag elsewhere to look, pinch forward and back. While
  exploring, the page's own keys (arrows to the next place, + and − zoom) wait; the day/night switch still works.
- Zoom and speed in the air (28 Dec 2026, `src/explore-zoom.js`, in every scene by itself): wheel, trackpad, pinch and + / − take away a share of the distance to what stands under the pointer or
  between the fingers, W A S D and the stick go by the distance to what is in the middle of the picture; near the ground both are the plain metres they were. From the ceiling to 5 m in 1.6 to 3.5 s of wheel or
  two to four pinches; no zoom goes under the ground, and it rests 3 m before what it aims at until one pauses or presses on. On foot and in the set view nothing changed. Check: `node tools/check-zoom.mjs <base url> <ids> [--phone]`.
- Apps: `view.explore` is the controller (null when the scene does not opt in): `start()`, `enter()`, `exit()`, `toggle()`,
  `setFly(b)`, `active`, `fly`, `onchange`. `show(el, id, { fixed: true })` leaves explore mode out.
- Keep the frame budget for the views a visitor can reach, not only the set one: measure a few with `?debug=1`
  (`__explore.place(x, z)`, `__explore.look(yaw, pitch)`, `__view.frame()`).

## Parts (a scene built from a registry; each part viewable alone)

A scene made of many parts (Persepolis as a whole site is the example) lists them in a registry and builds from it.
`src/parts.js` has the helpers; `src/scenes/persepolis-site/parts.js` is the example registry.

```js
// src/scenes/<id>/parts.js: an array, in the order the parts are built (and added)
export const PARTS = [{
  meta: {
    id: 'gate', fa: 'دروازهٔ ملل', en: 'The Gate of All Nations',
    about: { fa: '…', en: '…' },                      // one line each: what it covers
    place: { centre: [62.5, 8.2, -22.5], size: [133, 16.6, 103] },   // its box in the scene's frame, metres
    frame: { centre: [36.3, 8.2, -13.9], size: [44, 16.6, 44] },     // optional: the box the viewer opens on
    needs: ['front'],                                  // what it cannot stand without (here the terrace top)
    sources: ['src/scenes/persepolis-site/PLAN.md#…', '…'],          // where its facts and references are listed
    cost: { ms: 0.7, how: '…', date: '2026-12-20' },  // frame time it adds, as last measured
  },
  build: (env) => gate(env.M),                         // wraps the existing module; returns an Object3D
}];
```

- Part modules keep their own exports; the registry only wraps them. The scene makes what they share (materials,
  baked lights) once, passes it as `env`, and builds with `buildParts(PARTS, env, ids)`.
- `place` is the part's bounding box as built (measure it, do not guess); its bottom is where it stands, which is
  where the viewer lays its neutral ground. `cost`: the part alone in the viewer, shown minus hidden.
- `?part=gate` (or `?part=gate,stair`) builds only those parts and their `needs` (transitively) on a plain grey
  ground under an even sky light, and orbits their centre, framed to fit: drag to turn round it, wheel or pinch to go
  nearer, right-drag, Shift-drag or two fingers to move the centre, double-click to frame it again. Day and night
  still switch (the scene passes its own night look, e.g. floodlights). `&solo=1` leaves the needs out. A bar names
  the parts shown, with links to the list, to them with or without their needs, and to the whole scene. There is no
  explore mode in the viewer.
- `?parts=1` shows the whole scene with a panel listing every part: names, a line on what it covers, its cost, what
  it needs, and a link that opens it alone. An unknown `?part` shows the same list (and a console warning).
- Without these, the scene is exactly as it was: it builds every part, in the same order, into the same scene.
- `checkParts(PARTS)` (run with `?debug=1`) warns about missing fields, repeated ids and unknown needs;
  `window.__parts` (debug) has the viewer's parts, build times and orbit (`stage.orbit.get()` / `.set(yaw, pitch, d)`).

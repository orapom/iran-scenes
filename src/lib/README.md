# Shared things and parts

`src/lib/` holds what more than one scene uses: people (`people.js`), birds (`birds.js`), fish (`fish.js`), the sky
(`sky.js`), the official flag of Iran (`flag.js`, 23 Dec 2026), flags and hanging cloth that blow in the scene's wind (`flags.js`, `cloth.js`, 23 Dec 2026: `flags/README.md`), the hands for inscriptions (`script/`, 23 Dec 2026) pack animals (`animals.js`), trees (`plants.js`), lamps by night (`lamps.js`), the soft shade at the feet of walls and columns (`contact.js`), old walls laid stone by stone (`walls.js`: `wall(ctx, 'rubble' | 'brick' | 'mud', { line, height })`, 24 Dec 2026: `walls/README.md`), rock, cliffs and cave walls from near (`rock.js`, 24 Dec 2026: `rock/README.md`), carpets drawn after real ones on their knot grid (`carpets/`: `carpets(ctx, { design, rows })`), carved reliefs and tile drawn after the original (`relief/`: `loadRelief`, `loadTile`, 24 Dec 2026), all 23 Dec 2026, and the helpers for parts (`part.js`). Scenes import them; they never copy them.

## One thing per file, each with `meta`

Every distinct thing (a building or a major part of one, a statue, relief, plant or tree type, prop type, person,
animal, material) is its own module that exports `meta` and a `build(ctx)` that works on its own, outside its scene:

```js
export const meta = {
  id: 'imam-reza-shrine/minaret', name: { fa: 'منارهٔ طلا', en: 'Gold minaret' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 7.1, d: 7.1, h: 30.8 },
  sources: ['places/imam-reza-shrine/NOTES.md#minaret-behind-the-gold-iwan'],
  budget: { tris: 60000 },
};
export function build(ctx) { /* returns a THREE.Object3D (a Material for kind 'material') */ }
```

| field | | |
|---|---|---|
| `id` | required | `<place>/<thing>`, lower case with dashes; unique. `?part=<id>` opens it in the part viewer |
| `name` | required | `{ fa, en }`; the Persian name begins with a Persian word |
| `kind` | required | `building`, `building-part`, `statue`, `relief`, `inscription`, `plant`, `tree`, `prop`, `person`, `animal`, `material`, `terrain`, `water`, `sky` |
| `place` | required | the place id from `src/places.js` (the same as the id's prefix), or `shared` for `src/lib/` |
| `made` | required | `code`, `sculta`, `blender` or `materialcraft`; anything but `code` also gives `generator`: the path of the script that makes it |
| `size` | required (not for `material`, `sky`) | `{ w, d, h }` in metres: x, z and y extent of what `build` returns |
| `sources` | required | where its shape and measurements come from: `places/<id>/NOTES.md#section`, reference photos named in SOURCES.md, a library README |
| `budget` | optional | `{ tris }` (and textures, if any): the viewer shows the count against it |

`meta` must be a plain object literal (no variables or calls): `tools/build.mjs` reads it from the source to make the
viewer's index without running the module. `PARTS_WARN=1 node tools/build.mjs` lists what is wrong with any meta.
A module with `meta` but no exported `build` is left out of the index.

## build(ctx)

`ctx` is a scene's own context (`src/scenes/README.md`: `scene`, `camera`, `renderer`, `col`, `lights`, `rng`,
`noise2`, `fbm`, `STILL`) or, in the part viewer, the same made by `partContext()` (with `standalone: true`). A part
must build from that alone. What several parts of one place share (uniforms, environment maps, textures) comes from a
helper keyed on the context, made on first use, e.g. `shared(ctx)` in `src/scenes/imam-reza-shrine/context.js`.

What moves or changes with the light goes on the returned object's `userData`, with the scene hooks' names:

- `userData.update(t, dt, camera)`: every frame (wind, water, wings);
- `userData.applyColors(col, night)`: every frame, `night` 0 (day) to 1 (night): lamps, glows, night fills.

The scene file then only assembles: it builds each part, adds it, and calls the hooks (`partHooks(root)` in
`part.js` collects them). `src/scenes/imam-reza-shrine.js` is the example.

## part.js

- `validateMeta(meta)`: a list of problems (empty when fine).
- `partContext({ renderer, scene?, camera?, night?, still?, place? })`: a standalone context.
- `runPart(module, ctx)`: `{ meta, object | material, tris, size, problems }`.
- `countTris(object)`, `sizeOf(object)` (`{ w, d, h, box }`, sprites and lines left out), `partHooks(root)`,
  `paletteAt(night)`, `metaFromSource(src)`.

## The part viewer

`/parts/` (`site/parts.html`, `src/pages/parts.js`) lists every part by place and kind with both names, and shows any
one alone: orbit camera, day or night light, a ground grid, wireframe, a 1.8 m figure for scale, its measured size
beside its `meta.size`, its triangles beside its budget, its build time and its sources. `?part=<id>` opens one,
`?night=1` starts at night. Build it as any page (`node tools/build.mjs`; the viewer is always built) and open
`http://localhost:<port>/parts/`.

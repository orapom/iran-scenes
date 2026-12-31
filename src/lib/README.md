# Shared things and parts

`src/lib/` holds what more than one scene uses: people (`people.js`), birds (`birds.js`), fish (`fish.js`), the sky
(`sky.js`), the official flag of Iran (`flag.js`, 23 Dec 2026), flags and hanging cloth that blow in the scene's wind (`flags.js`, `cloth.js`, 23 Dec 2026: `flags/README.md`), the hands for inscriptions (`script/`, 23 Dec 2026) pack animals (`animals.js`), trees and low plants (`plants.js`: `makeTrees`, `makeShrubs`), lamps by night (`lamps.js`), the soft shade at the feet of walls and columns (`contact.js`), the light that throws the shadows, going with the real sun and moon (`sun-light.js`: `sunLight(ctx, light, { north, box, dir })`, 24 Dec 2026), old walls laid stone by stone (`walls.js`: `wall(ctx, 'rubble' | 'brick' | 'mud', { line, height })`, 24 Dec 2026: `walls/README.md`), grounds that look used (`ground.js`: `ground(ctx, 'slabs' | 'earth' | 'lime', { area, walls, paths, drains })`, 25 Dec 2026: `ground/README.md`), rock, cliffs and cave walls from near (`rock.js`, 24 Dec 2026: `rock/README.md`), carpets drawn after real ones on their knot grid (`carpets/`: `carpets(ctx, { design, rows })`), carved reliefs and tile drawn after the original (`relief/`: `loadRelief`, `loadTile`, 24 Dec 2026), all 23 Dec 2026, and the helpers for parts (`part.js`). Scenes import them; they never copy them.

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
- `partContext({ renderer, scene?, camera?, night?, still?, place?, era? })`: a standalone context.
- `runPart(module, ctx)`: `{ meta, object | material, tris, size, problems }`.
- `countTris(object)`, `sizeOf(object)` (`{ w, d, h, box }`, sprites and lines left out), `partHooks(root)`,
  `paletteAt(night)`, `metaFromSource(src)`.

## shader.js
`swap(shader, 'fragment' | 'vertex', a, b)` (25 Dec 2026): changes shader text like `replace`, but throws when `a` is not there. For every step of one's own hung on a material, most of all one
that wraps another's `onBeforeCompile`: the shrine's marble, gold, glaze and mirror replace `<roughnessmap_fragment>`, and a step hung there was dead for days without a word. Hang it on `<lights_physical_fragment>`.

## cells.js
26 Dec 2026. A thing set up many times, or one large mesh, cut into cells that three.js leaves out when they stand outside the picture; the picture stays the same.
`scene.add(cut(group, { cells: 32, pad: 0.5 }))` for every finished InstancedMesh in it, `inCells(mesh, o)` and `meshInCells(mesh, o)` for one; `pad`: metres a copy sways or grows beyond its place in the shader. A tile that repeats round the eye: `roamCells()`.
Not for sets that are filled anew while one walks (`count` changes). Each cell is a draw: 16 to 64, no more. Used by Damavand, Sabalan, Masuleh, Susa, Hormuz and Soltaniyeh.

## cull.js
30 Dec 2026. What is outside the picture, or wholly behind something else, is not sent to the graphics card, for a whole scene; the picture stays the same. One entry in `CULL` of `src/view.js`, after `node tools/check-cull.mjs <id> <url> --phone` has shown a gain and no hole. Options, dangers, figures: [cull/README.md](cull/README.md).

## Made ahead (src/shapes-ahead.js)
31 Dec 2026. Figures, birds, cars and blowing cloth are arithmetic, up to 1.8 s of the page on a phone slowed four times. Workers make them before the scene asks: `src/shapes-ahead/<id>.js` says what each scene asks for, `src/view.js` hands it out while the scene's own
files are still on their way, and the library finds the shape lying there (`take()`), or makes it itself as ever (`timed()`). In a scene there is nothing to do and nothing changes: the same numbers to the last bit.
- After giving a scene other people, birds, cars or flags: `OUT=dist-<id> node tools/build.mjs <id>; node tools/shapes-ahead.mjs dist-<id> <id>` writes its list anew (`--check` only says what is missing). An old list harms nothing: what it lacks the page makes.
- Best is `const people = yield* peopleSteps({ ... })` and `yield* birdShapes(...)`: they wait for the workers. `makePeople()` cannot wait: it takes what is there and makes the rest. A scene that asks in the first moment of its build comes too early; `WAIT` in `src/shapes-ahead.js` holds its build back for them (the Prophet's Mosque, Hormuz).
- A dress or pose of the scene's own is not known to a worker: the page makes that figure. A scene that asks for less than some 70 ms in all (on the computer) has no list: bringing the workers in costs the page as much.
- For another library: a job file and a line in `JOBS` and `LOT` of `src/shapes-ahead.js`, `take` and `timed` where it keeps its shapes, a case in `tools/check-shapes-ahead.mjs` (every shape from a worker against the page's own). What it is worth: `node tools/page-thread.mjs <url>,<url> <id> --query "shapes=0|" --net 10`.

## The part viewer

`/parts/` (`site/parts.html`, `src/pages/parts.js`) lists every part by place and kind with both names, and shows any
one alone: orbit camera, day or night light, a ground grid, wireframe, a 1.8 m figure for scale, its measured size
beside its `meta.size`, its triangles beside its budget, its build time and its sources. `?part=<id>` opens one,
`?night=1` starts at night, `?era=complete` builds it as in that state (`ctx.era`; without it `undefined`, as before). Build it as any page (`node tools/build.mjs`; the viewer is always built) and open
`http://localhost:<port>/parts/`.

## The treasury

`/treasury/` («گنجینه», for visitors) shows our good single things one at a time, hall by hall: inscriptions, carpets, statues, reliefs, tiles,
vaults, columns, zarihs, finds, lamps, furniture, flags, cars, people, animals, fish, plants. `/parts/` stays the builders' list of everything.

**What may come in** (rules since 24 Dec 2026, at the owner's wish; for every new thing, and for an old one when it is touched)
1. *One real thing, whole.* It can be named, stands alone without its scene, and has no open backs or cut edges where one can look. Plain walls, floors, cliffs and helpers stay in `/parts/`.
2. *Good from near.* An independent reviewer who did not build it sees it from about 1 m and from all sides, day and night, beside a photo of the real one: at least 6 for realism and 6 for accuracy. Below that it goes to `left-out.js` with what is wrong, and may come back when mended.
3. *True.* Shape, size and colour rest on a source that the card names. What is reconstructed or guessed is said in `inferred`. Nothing invented is shown as real; without a source it stays out.
4. *Texts read right.* Religious texts: `tools/check-texts.mjs` passes and a blind reader reads them without fault. Other old scripts: compared sign by sign with the published edition. Otherwise the thing waits.
5. *No doubles.* The best one of a kind; colours, sizes and variants share one card.
6. *A full card.* Persian and English name and text in plain words, age and place where known, sources, and the way to where it stands in its scene.
7. *Light enough.* It opens on a phone without a stop and leaves no error in the console.
8. *Never:* company names or logos, photos or textures from photos, sources we promised not to pass on.

**Out of sight for now:** `src/treasury/hidden.js` lists things that were in and fell below rule 2, each with its fault. Mended and judged 6/6, its line goes away and it is back.

**Who and when:** the session that builds a thing brings it in at the end of the pass, in the same commit as the scene, with its pictures. Who changes a thing that is already in takes its pictures again and looks at them. A thing that got worse comes out until it is mended.

**How a thing gets in**
1. By a line in its hall, `src/treasury/halls/<hall>.js`: `{ id: '<place>/<thing>', name, about, ... }`. `id` is the part's id; or
   any id with `make: [...]` for what is not a part of its own (one bird, one text, one carved figure: `src/treasury/make.js`; `part` then names the part it belongs to).
2. Or by itself, from its `meta`: a new part whose `kind` a hall takes (`kinds` in the hall's file), or with `show: { group: '<hall>', order }`.
   Its card may stand in the meta as `card: { about, age, ... }` (plain values). `show: false` keeps a part out.
3. It appears once it has its small pictures. Until then the build only names it: `treasury: new in "statues": ...`.

```sh
TREASURY_ALL=1 node tools/build.mjs && node tools/serve.mjs 8102 &
node tools/make-treasury-pictures.mjs http://localhost:8102 <id>    # site/treasury/<id>-day.webp, -night.webp, pictures.json; look at them
node tools/make-treasury-pictures.mjs http://localhost:8102 --halls <hall>    # the halls' opening pictures (`open` in the hall's file)
```
For the review of rule 2: `node tools/look-treasury.mjs http://localhost:8102 .work/looks <id>` puts six looks of a thing on one sheet: whole, side, back, near, nearest, by night.
`node tools/check-treasury.mjs` (no address) checks what a program can: both languages, a source or `inferred`, pictures by day and night, none older than the thing's own files, no id
twice. Every build says the same in one line; it only warns. (`pictures.json` keeps a mark of the files each picture was taken from, `f`; a change deep in a scene's shared files marks all its things:
take the pictures again, those that did not change come out the same.) With an address it opens every thing one after another.

What does not meet the rules above gets a line with the reason in `src/treasury/left-out.js`. After a thing in the treasury has
changed, take its pictures again.

**What a thing may hold** (all texts `{ fa, en }`)

| field | |
|---|---|
| `name`, `about` | what it is, in one to three plain sentences; no file names, no triangle counts |
| `age`, `maker`, `from` | only where our notes or sources know it; `from` when it has no place of ours |
| `text` | `{ words, lang, dir, fa, en }`: the text in clean letters, its reading and translation. Quran: the words of Tanzil, with their signs (`tools/check-texts.mjs` reads these files too) |
| `how`, `inferred` | how it was made, and honestly what is ours or a guess |
| `sources` | `[{ url, fa, en }]`; a thing of a scene gets a link to that scene's sources by itself; `docs: 'src/lib/birds'` links a library's list |
| `area` or `at` | where it stands: an area of the scene's `sitemap.js` with a `goto`, or `[x, y, z, yaw, pitch, fly]`; the card then leads there (`?explore=1&at=...`); `era` |
| `size` | `{ w, d, h }`; left out, it is measured from the picture; `'meta'`: the size in the part's own `meta` |
| `find` | more words for the search |
| `hung`, `lay: 'hang'` | on the wall; a thing made lying is lifted onto it. `front`: it has no back and only sways. `hang`: from the ceiling. `under`: seen from below. `free`: no floor |
| `yaw`, `turn`, `pitch`, `look`, `room`, `gain`, `walk` | from where it is first seen; `walk` goes along a long band |
| `lead` | stands forward in its hall, large, with the first sentence of `about` beside it (one or two in a hall) |
| `slab` | a plain rectangle on the wall: soft shade round it (set by itself for texts, rugs and panels) |
| `cutout: [[x,y,z],[x,y,z]]` | leaves out what lies wholly in that box |
| `lamp: [u, v]` | a lamp the visitor moves across it |
| `mirror: 1` | its metal mirrors the treasury's room instead of the dark room it stands in |
| `only`, `hide`, `box` | one thing out of a file with many: by mesh name, or by a box in metres (`window.__pictures.boxes(id)` on `/treasury/pictures.html`) |
| `panel: { w, h }` | a material, on a panel of its real size |
| `scale: 'person' / 'hand' / 'none'`, `moves` | the figure beside it; it moves by itself (flags, fish) |

`def` in a hall's file holds what all its things share. The page: `site/treasury.html`, `site/treasury.css`, `src/pages/treasury.js`; the room and its light:
`src/treasury/room.js`; the hand on a thing: `orbit.js`; the page is written by `tools/treasury.mjs`.

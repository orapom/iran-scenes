# People

One procedural people library for every scene: real proportions, layered clothes, poses, plausible skin and hair,
lit like everything else by day and by night, instanced so a crowd is cheap. Nothing is loaded from files.

```js
import { makePeople, makePerson } from '../lib/people.js';

const crowd = makePeople({
  count: 120, palette: 'shrine', seed: 7,
  area: { x: [-20, 20], z: [-60, -10] },      // or { center: [x, z], r } or { poly: [[x, z], ...] }
  ground: (x, z) => 0,                        // height of the ground under each person
  camera: cam.pos,                            // for the level of detail (also taken from update's camera)
  qibla: Math.PI * 0.2,                       // praying people face this way (rotation about y)
});
scene.add(crowd.group);
// in the scene's update(t, dt, camera):   crowd.update(t, dt, camera);
// in applyColors(col, night):            crowd.applyColors(col, night);
```

## makePeople(options)

| option | default | |
|---|---|---|
| `count` | 40 | people over an `area` |
| `area` | | `{ x: [x0, x1], z: [z0, z1] }`, `{ center: [x, z], r }` or `{ poly: [[x, z], ...] }` |
| `points` | | instead of an area: `[{ x, y, z, rot?, pose?, outfit?, body?, colors?, scale?, variant? }]` (or `[x, y, z]`, or Vector3s) |
| `palette` | `'city'` | `'shrine'`, `'haram'`, `'city'`, `'beach'`, `'winter'`, `'village'` (`palettes.js`) or your own object of the same shape |
| `mix` | palette's | outfits and their weights, e.g. `{ chador: 0.6, shirt: 0.2, jacket: 0.1, boy: 0.1 }` |
| `poses` | palette's | poses and their weights, e.g. `{ walk: 0.5, stand: 0.3, sitCross: 0.2 }` |
| `groups` | palette's | `{ family: 0.1, pair: 0.2 }`: share of people in families (a parent holding a child's hand) and pairs |
| `seed` | 1 | the same seed gives the same people |
| `lod` | `{ near: 15, far: 40 }` | metres: detailed within `near`, simpler to `far`, simplest beyond; `{ fixed: 'near' \| 'far' \| 'tiny' }` forces one |
| `camera` | | Vector3 or camera for the first level-of-detail choice |
| `ground` | `() => 0` | ground height (walkers follow it) |
| `move` | true | walkers move across the area (turning back at its edge); false: frozen mid-stride |
| `still` | false | no motion at all (pass `ctx.STILL`) |
| `flow` | random | walking direction (rotation about y); half walk the other way |
| `orbit` | | `{ center: [x, z], dir: 1 }`: walkers circle the centre, anticlockwise seen from above (x east, −z north; `dir: -1` clockwise), e.g. tawaf |
| `faceTo` | | Vector3 that standing people roughly face |
| `qibla` | | rotation about y for `prayStand`, `ruku`, `sujud` |
| `minGap` | 0.75 | metres between people |
| `shadow` | true | a soft contact shadow under everyone |
| `variants` | 2 | fold variants per near geometry |
| `skin` | palette's | list of sRGB skin tones |
| `folds` | false | fine folds of the clothes drawn per pixel, for people seen from close |

Returns `{ group, people, update(t, dt, camera), applyColors(col, night), setFill(r, g, b), setLOD(camera), stats(), dispose() }`.
`setFill(r, g, b)` lights everyone a little in their own colours (0 by default): by night, the glow of lamps or lit
paving round them, so dark clothes keep their shape instead of reading as cut-outs (e.g. `0.55, 0.47, 0.38` × the lamps).
`people` are the records (position, rot, pose, outfit, colours); `stats()` gives `{ people, draws, tris, near }`.

`makePerson({ body, outfit, pose, colors, lod, x, y, z, rot, scale, seed })` makes one (same return, plus `person`).
`colors` may set any of `skin, hair, top, bottom, shoe, acc, acc2` (sRGB hex), `beard` (0..1), `hairAmt` (0..1).

## What there is

- **Bodies** (`body.js`): `man` 1.75 m, `woman` 1.62 m, `oldman`, `oldwoman` (shorter, stooped, neck forward), `boy`,
  `girl` (~1.28 m, bigger heads). Torso cross-sections from hips to neck, limb profiles (thigh, kneecap, calf, ankle;
  deltoid, biceps, forearm, wrist), a head shaped from an ellipsoid into skull, jaw and face (brow ridge, eye sockets,
  nose, nostrils, cheekbones, lips, chin), ears, neck, hands with palm, four fingers in three bends and a thumb (a mitt
  far away), shoes with heel, collar, toe and sole. Eyes, brows, lips, nostrils, hairline, beard and stubble are drawn
  in the shader from the head's own coordinates, so they stay sharp at 2 m.
- **Outfits** (`outfits.js`): `chador` (black, held closed under the chin), `chadorWhite` (light prayer chador with a
  small print), `manteau` (+ headscarf, trousers), `coatW`, `shirt`, `tshirt`, `shorts`, `jacket` (open, shirt showing),
  `coat`, `robe` (older man: long robe, open cloak, white skullcap), `boy`, `boyLong`, `girl` (ponytail), `girlScarf`,
  `girlChador`, `ihram` (the pilgrim's white wrap, waist to mid-shin, and a shoulder cloth over the torso; arms bare),
  `thobe` (an ankle-length robe and skullcap). Clothes are separate shells over the body with folds, turned-in hems and baked occlusion in the folds;
  a chador or skirt is draped over the body's points (and over both ends of a stride for walkers).
- **Poses** (`pose.js`): `stand`, `walk`, `phone`, `prayStand` (qiyam), `ruku`, `sujud`, `sitCross`, `sitLedge`
  (y = 0 is the ledge top; points only), `lean` (on a railing 1.0 m high, 0.42 m ahead; points only), `holdChild` /
  `holdParent` and `walkChild` / `walkParent` (the child 0.44 m to the parent's left). A skeleton bends along the spine
  and reaches hands and feet by two-bone IK, so new poses are a few targets.
- **Walking**: legs, arms and cloth swing in the vertex shader (knee flex, body bob), walkers move and steer inside the
  area; no per-frame geometry work.
- **Materials**: one physical material near (cloth sheen, so a black chador keeps its folds, never flat black) and a
  standard one far; colours, roughness and sheen per vertex slot from each person's own colours.

## Cost

Near people (within `lod.near`) are instanced meshes per geometry with the detailed material; everyone further away is
in one `BatchedMesh` (one multi-draw call) with per-person data in a small float texture, at two simpler levels
(~650 and ~250 triangles). Measured with the test bench (`view=plaza`, 200 people 15–70 m away, Apple M3 Pro,
2560×1600): about +0.55 ms a frame (minimum of repeated runs; the machine was shared, so noisy). A crowd seen from
close (`view=crowd`, many people within 15 m) costs more (~1.5–2 ms): keep the near ring small in scenes.
Geometries are built once per body+outfit+pose+level and cached across scenes.

## Test bench

`node tools/people-demo.mjs && node tools/serve.mjs 8131 dist-people`, then
`http://localhost:8131/?view=crowd|plaza|near|face|far|outfits|poses&theme=day|night&pal=shrine|city|beach|winter|village`
(`&n=200`, `&who=<outfit>`, `&pose=<pose>`, `&lod=near|far|tiny`, `&still=1`).

## Known limits (next steps)

- Short hair is a shell with a drawn hairline; no strands or volume beyond that. No women's hair styles except the
  girl's ponytail.
- Shirts have a high round collar, no open collar or buttons.
- Seen from 1-3 m faces, hair and hands still look like a doll's; a walking robe shows a speck of its sleeve through the cloak's back.
- The open jacket's shirt front has a stepped edge up close. Walkers faster than ~1 m/s take quick steps (the stride is capped at 0.4 rad).

## Changes
- 2026-12-22: outfits `ihram` and `thobe`, palette `haram` (Masjid al-Haram), option `orbit` (walkers circle a centre). Additive; no existing caller changes.
- 2026-12-22: `ihram` as worn in tawaf (idtiba: the right shoulder bare) when walking or standing, over both shoulders in
  the other poses; arms and shins now drawn (they were missing). New outfit `ihramCovered` (both shoulders covered: the
  Mas'a, halls, plazas) and palette `haramHalls`. Only Masjid al-Haram uses these; nothing else changes.
- 2026-12-22: pure white (`#ffffff`) was drawn as pure red (a rounding error in unpacking the colour); fixed.
- 2026-12-22: people walk with planted feet (`gait.js`: each foot stays put on the ground while it bears weight, rolls off the
  toes and lands on the heel; stride and pace follow the walking speed, so slow walkers take short steps). Shoes at the
  foot's true length (they were ~5 cm too long), shoulders that slope into the neck, rounded sleeves, skirts and cloaks
  cut closer and moving with the legs, head cloths that lie on the crown (no point), long coats without the step at the hips.
  Applies to every scene; no call changes.
- 2026-12-22: new, asked for by name only: outfits `kameez` and `thobeTurban`; `ihram` / `ihramCovered` with sandals, a
  crossed opening and an overlapping wrap; level `'mid'` (~3,000 triangles) in `geometryFor`; `peopleMaterial(far, shared, { folds: true })`,
  fine folds drawn per pixel for people seen from close. Points on the head carry the swing kind `SW.HEAD`, so a scene can turn heads.
- 2026-12-23: ancient dress, asked for by name only: outfits `gown` (woman), `gownMan`, `kilt`, `kiltBoy`, `gownGirl`; parts `gown`, `kilt`, `sash`,
  `fillet`, `coiffure` (hair rolled round the head), `beard` (long). After the statue of a queen of about 1250 BC (short-sleeved gown, flared fringed
  skirt) and the reliefs of the time. `acc` = the fringe, `acc2` = belt and hair band. Used by Chogha Zanbil; nothing else changes.
- 2026-12-23: `makePeople({ folds: true })`; poses `talk`, `worship` (both forearms raised), `carry` / `walkCarry` (a load in both hands, its middle at 0.6 of the height, 0.3 m ahead),
  `headLoad` / `walkHeadLoad` (one hand steadies a load on the head). The loads themselves are the scene's. Asked for by name only; nothing else changes.

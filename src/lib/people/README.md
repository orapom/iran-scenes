# People

One procedural people library for every scene: real proportions, layered clothes, poses, plausible skin and hair,
lit like everything else by day and by night, instanced so a crowd is cheap. Everything is made in the page, except the near figures
of present-day dress ("Draped figures" below), whose files are made by our own scripts.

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
| `palette` | `'city'` | `'shrine'`, `'haram'`, `'city'`, `'beach'`, `'winter'`, `'village'`, `'sasanian'` (`palettes.js`) or your own object of the same shape |
| `mix` | palette's | outfits and their weights, e.g. `{ chador: 0.6, shirt: 0.2, jacket: 0.1, boy: 0.1 }` |
| `poses` | palette's | poses and their weights, e.g. `{ walk: 0.5, stand: 0.3, sitCross: 0.2 }` |
| `groups` | palette's | `{ family: 0.1, pair: 0.2, knot: 0.15 }`: share of people in families (a parent holding a child's hand), pairs, and knots of three to five who stand in a ring and talk or sit together |
| `seed` | 1 | the same seed gives the same people |
| `lod` | `{ close: 4.5, near: 15, far: 40, dot: 60, max: Infinity }` | metres: in full within `close` (the five nearest, two on a phone, made one at a time as you come near), detailed within `near`, simpler to `far`, simple to `dot`, about 100 triangles beyond, not drawn past `max`; `middle: 380`: whoever is within `near` but less than so many points of the screen high is drawn from the thinned figure (`false`: never; see "Cost"); `{ fixed: 'close' \| 'near' \| 'far' \| 'tiny' \| 'dot' }` forces one |
| `camera` | | Vector3 or camera for the first level-of-detail choice |
| `ground` | `() => 0` | ground height (walkers follow it) |
| `move` | true | walkers move across the area (turning back at its edge); false: frozen mid-stride |
| `still` | false | no motion at all (pass `ctx.STILL`) |
| `flow` | random | walking direction (rotation about y); half walk the other way |
| `orbit` | | `{ center: [x, z], dir: 1 }`: walkers circle the centre, anticlockwise seen from above (x east, −z north; `dir: -1` clockwise), e.g. tawaf |
| `faceTo` | | Vector3 that standing people roughly face |
| `qibla` | | rotation about y for `prayStand`, `ruku`, `sujud` |
| `minGap` | 0.75 | metres between people |
| `keepClear` | none | `{ x, z, r }` or a list of them: nobody stands or walks within `r` of the point (where a walk starts, a view); `points` inside are moved out to its edge |
| `avoid` | true | walkers of an `area` keep out of walls, graves, kerbs, counters and basins and step up where the ground does, wherever explore mode knows the ground (some seconds after the scene opens; where a scene gives its ground as a function, once one explores): nothing to set up; `false` leaves it out |
| `onMove` | none | `(person, index, [x, y, z] before) => {}`: called for whoever the library steps out of a solid, once, a few seconds after the scene opens. A scene that draws its own clothes, spears or loads on people given as `points` moves them along here, or gives those points `fixed: true` (points with a `load` are fixed by themselves without `onMove`), or sets `avoid: false`; else the things stay behind |
| `sunShadow` | off | `true` or `{ strength: 0.42, shade: (x, z) => 0..1, max: 9 }`: each person throws a long flat shadow away from the sun, by height and direction of the sun; pass the sun with `crowd.setSun(direction, strength)` or as `applyColors(col, night, sky)`. Never together with people who cast into the shadow map |
| `shadow` | true | a soft contact shadow under everyone |
| `variants` | 2 | fold variants per near geometry; chadors have eight (four ways of wearing one, each also mirrored): 0-1 held closed under the chin, 2-3 held lower with an arm bent under it, 4-5 both arms folded under it, 6-7 open in front |
| `skin` | palette's | list of sRGB skin tones |
| `skinTone` | by list | `'as given'`: skins look as the hex says; `'softened'`: a quarter of their colour is taken out, as the library's own lists need. By default a list of your own (here or in your palette), or a `colors.skin` of one person, is taken as given, the library's lists are softened. May also stand in a palette |
| `indoors` | off | people under a roof: the sun (and moon) does not reach them, sky light does in part and without its blue, lamps as ever. `true`; `{ sun: 0, sky: 0.75 }` (how much gets in, 0..1; a porch: `{ sun: 0.2, sky: 0.9 }`); or `(x, y, z) => 0..1` in the crowd's own coordinates (also `{ sun, sky, at }`), where some of the crowd's ground is roofed: walkers change light as they go in and out. A point may say `indoors: 0..1` for itself |
| `tablets` | off | `true`: a clay tablet (mohr) before everyone in `prayStand`, `ruku` or `sujud`; `{ lift: 0.011 }` when it lies on a runner that thick. Only for Shia shrines and mosques, never in Mecca or Medina. A point may say `tablet: true` or `false` for itself. See "At prayer" |
| `feet` | shoes | off with the shoes, as on carpets: `'socks'`, `'bare'`, or shares `{ socks: 0.75, bare: 0.25 }`; a point may say its own `feet` (and `colors: { sock: '#...' }`) |
| `stance` | true | everyone stands and walks in their own way (`stance.js`, see "How they stand"); `false`, for the crowd or for one point, leaves everybody straight as the pose has it |
| `folds` | true | fine folds of the clothes drawn per pixel, for people near; `false` leaves them out |

Returns `{ group, people, update(t, dt, camera), applyColors(col, night), setFill(r, g, b), setIndoors(sun, sky), setLOD(camera), stats(), dispose() }`.
`setFill(r, g, b)` lights everyone a little in their own colours (0 by default): by night, the glow of lamps or lit
paving round them, so dark clothes keep their shape instead of reading as cut-outs (e.g. `0.55, 0.47, 0.38` × the lamps).
`people` are the records (position, rot, pose, outfit, colours); `stats()` gives `{ people, draws, tris, near }`.

`makePerson({ body, outfit, pose, colors, lod, x, y, z, rot, scale, seed })` makes one (same return, plus `person`).
`colors` may set any of `skin, hair, top, bottom, shoe, acc, acc2` (sRGB hex), `beard` (0..1), `hairAmt` (0..1).

## What there is

- **Bodies** (`body.js`): `man` 1.75 m, `woman` 1.62 m, `oldman`, `oldwoman` (shorter, stooped, neck forward), `boy`,
  `girl` (~1.28 m, bigger heads). Torso cross-sections from hips to neck, limb profiles; bent joints are arcs, so a closed knee stays round.
- **Heads** (`head.js`): rings laid through a measured profile, with brow, sockets, lids, nose, lips, chin, cheekbones and folds set on it; ears with a
  rim; hair as a layer with a parting and locks. One head per sex and age; each person's own face comes from the shader (`pFace` in `material.js`: nose,
  jaw, cheeks, chin, brow a few millimetres fuller or flatter, a beard's thickness). Eyes, brows, lips, strands at the hairline, beard and stubble are
  drawn per pixel at the same places: change `head.js` and `material.js` together.
- **Hands and feet** (`extremities.js`): a palm with the ball of the thumb, three-boned fingers fuller at the joints, nails from close, a pinching hand
  (`pinch: true` in a pose); shoes and sandals.
- **Clothes** (`figure.js`, `cloth.js`): trunk and sleeves are one skin at the shoulder (`trunkField`); shirts and jackets have a collar, and front, lapels,
  buttons, pockets and yoke drawn from the cloth's own coordinates (sharp at any distance); `scarf`, `chador`, `cloak` and `lap` (the lower half of a coat
  on someone who sits, squats, kneels or bows) are cut on the body's frames, so they fit bent people too.
- **Outfits** (`outfits.js`): `chador` (black), `chadorWhite` (light prayer chador with a small print), `manteau` (+ headscarf, trousers), `coatW`, `shirt`,
  `tshirt`, `shorts`, `jacket` (open, shirt showing), `coat`, `robe` (older man: long robe, open cloak, white skullcap), `boy`, `boyLong`, `girl` (ponytail),
  `girlScarf`, `girlChador`, `ihram` (the pilgrim's white wrap and shoulder cloth), `thobe` (an ankle-length robe and skullcap), and more below.
- **Poses** (`pose.js`, `pose-more.js`): `stand`, `walk`, `phone`, `prayStand` (qiyam), `ruku`, `sujud`, `sitCross`, `sitLedge` (y = 0 is the ledge top;
  points only), `lean` (on a railing 1.0 m high, 0.42 m ahead; points only), `holdChild` / `holdParent` and `walkChild` / `walkParent` (the child 0.44 m to
  the parent's left); `armsFolded`, `holdBag`, `phoneUp` (taking a photo), `leanWall` (a wall 0.27 m behind; points only), `carryTray`, `lead` (a hand forward
  on a halter), these also walking (`walkHoldBag`, `walkCarryTray`, `walkLead`); `talk`, `worship`, `carry` / `walkCarry`, `headLoad` / `walkHeadLoad`; `squatPick`, `squatRim`, `kneelPick`, `bendPick` (working at the ground). A skeleton bends along the spine and reaches hands and feet by
  two-bone IK, so new poses are a few targets. A pose that sits low says `seated: true`: its shade on the ground follows from that, not from its name.
- **Walking**: legs, arms and cloth swing in the vertex shader (knee flex, body bob), walkers move and steer inside the
  area; no per-frame geometry work.
- **Materials**: one physical material near (cloth sheen, so a black chador keeps its folds, never flat black) and a
  standard one far; colours, roughness and sheen per vertex slot from each person's own colours.

## Draped figures

**Off by default since 26 Dec 2026** (the owner: the faces have become very bad): the figures made in the page are drawn. `?draped=1` in the address, or `makePeople({ draped: true })`, shows the draped ones. On again when the faces are mended.

Within `lod.near`, people in `shirt`, `manteau`, `chador` and `chadorWhite` who `stand`, `walk` or have `handsFront` are drawn from figures sculpted
and draped beforehand (`draped/`; made by `tools/people/`: head and hands as volumes, clothes cut as flat patterns, sewn and let fall by a cloth
simulation; no photograph, no likeness, no model from elsewhere). Everybody else, children, and everybody farther stay the figures made in the page.
- Seven postures (`m-hang`, `m-clasp`, `m-walk`, `f-hang`, `f-clasp`, `f-walk`, `f-chador`), each also mirrored, in two levels: close about 30 000 triangles
  and 210 to 280 KB, near about 9 000 and 74 to 97 KB. A file is a module, fetched the first time somebody dressed so comes within `lod.near` + 12 m;
  until it is here, or if it fails, the old figure is drawn. A scene without such people near loads nothing.
- Each person's own: skin, hair, beard and iris, shape of nose, jaw, cheeks and chin, mood, how much hair is left, age's lines, stripes, prints and borders.
  Hair and beard are strands grown in the page when the file is unpacked (`hair.js`), so they cost no download; half as many on a phone.
- Under a chador, and with a (near) black scarf as at shrines, all hair is covered by a headband; with other scarves some shows at the front.
- What each corner sees of the sky is baked (a share and nine numbers), turned with the figure. The walk is the shared gait with soft weights at knee, elbow and hip.
- `makePeople({ draped: false })` keeps the old figures. They also stay with `onMove`, `load`, `fixed` or `feet`, and where a scene alters an outfit's `shape` or `parts`.
- To change them: `tools/people/README.md`. Blind, against the figures made in the page (two judges, ten views from 1.5 to 12 m, day and night): realism 2.65 to 4.42, accuracy 3.17 to 5.40.

## Cost

**What a near figure sends to the card** (30 Dec 2026). A figure of the level `near` has 8,600 to 11,000 triangles, `close` 27,000 to 31,000, `far` 740 to 960. Clothes are drawn twice, outsides then insides (`sides.js`); in most scenes people throw nothing into the shadow map (only where the scene
sets `castShadow` on their meshes), so the second drawing is that of the insides, not of a shadow. Four things keep it small, none of which a scene has to ask for:
- **Out of the picture, not sent.** Each near mesh carries a ball round the people it holds as they stand now, so three.js leaves it out, for the eye, a mirror and the sun each by itself. Before, all near figures were sent, also those behind one: 52 in a court of Imam Reza's shrine, 18 in the picture.
- **Insides only of what is open.** Head, palm and all else that is closed all round never shows its back (`userData.open`, `openOf` in `thin.js`): a third fewer triangles in the second drawing, the same picture.
- **The level `middle`** (`thin.js`): the near figure with about half its triangles (3,000 to 6,000), for whoever is under 380 points of the screen high (on a phone from 5.5 m, at a desk of 2 points a pixel from 7 m). Points are taken out one by one where they are missed least, counting place, normal, place on face and
  cloth, slot and swing together; nothing moves, so eyes, buttons and folds are drawn in the same places. At most 4.5 mm are let go, 1.9 round the head, at the belt and where trousers go under a skirt (more, and skin or cloth came through what lies over it). It is made beside the page (`thin.job.js`), about 0.1 s each;
  until it is there, without workers, for a dress or pose of a scene's own, for a figure a scene has altered, with `onMove`, `load` or `fixed`, the near figure is drawn. `?middle=0` in the address: without it. `rec.lod` can then be `'middle'`: a scene that asks for `'near'` should mean both.
- **A light shadow** where a scene lets near people cast: from the same thinned index.

Check: `node tools/check-people.mjs <base url> <scene>` draws one frozen moment with everything, without what cannot be seen, and as it is, counts triangles and differing points, and saves cut-outs in pairs for a blind reader.


Near people (within `lod.near`) are instanced meshes per geometry with the detailed material; everyone further away is
in one `BatchedMesh` (one multi-draw call) with per-person data in a small float texture, at two simpler levels
(~650 and ~250 triangles). Measured with the test bench (`view=plaza`, 200 people 15–70 m away, Apple M3 Pro,
2560×1600): about +0.55 ms a frame (minimum of repeated runs; the machine was shared, so noisy). A crowd seen from
close (`view=crowd`, many people within 15 m) costs more (~1.5–2 ms): keep the near ring small in scenes.
Geometries are built once per body+outfit+pose+level and cached across scenes.

Draped figures, 24 in view at 1925x1203 x 1.33 on an M3 Pro: at the close level 3.5 ms more than the old ones (0.15 ms each; scenes draw only the few nearest so), at
the near level 0.4 ms less.

## Test bench

`node tools/people-demo.mjs && node tools/serve.mjs 8131 dist-people`, then
`http://localhost:8131/?view=crowd|plaza|near|face|far|outfits|poses&theme=day|night&pal=shrine|city|beach|winter|village`
(`&n=200`, `&who=<outfit>`, `&pose=<pose>`, `&lod=near|far|tiny`, `&still=1`).

## Heads and hands: measures
Means of a public body survey (ANSUR II, 2012: 4,082 men and 1,986 women, mm, from its public tables), beside this library's man and woman:

| | men | here | women | here |
|---|---|---|---|---|
| stature | 1756 | 1750 | 1629 | 1620 |
| head breadth / length | 154 / 200 | 152 / 199 | 148 / 190 | 145 / 189 |
| cheekbone to cheekbone | 143 | 145 | 134 | 138 |
| bridge of the nose to chin | 123 | 120 | 113 | 113 |
| pupil to pupil | 64 | 64 | 62 | 61 |
| ear, height / width | 64 / 36 | 63 / 35 | 59 / 33 | 60 / 33 |
| hand, length / breadth | 193 / 88 | 190 / 86 | 181 / 78 | 175 / 77 |
| foot, length / breadth | 271 / 102 | 265 / 98 | 246 / 93 | 240 / 88 |

Nose width: about 37 mm (men) and 33 mm (women) in a published Iranian sample; here 35 and 31. The other places of the face (mouth, brows, lids) were set by
looking at some 60 photographs (shrine courtyards, bazaars, streets, portraits), which are not kept in the repo; no face is the likeness of a real person.

## Prints, winter, 270 AD
- **Prints**: an outfit's colours in a palette may carry `print: { top: [0, 1, 1, 2], acc: [0, 3] }`, the kinds to choose from (0 plain, 1 checks, 2 stripes, 3 small
  flowers) for the garment and for the headscarf, drawn in the shader in the colour `acc2`; for one person `colors: { print: [1, 0] }`. The palette `village` uses them.
- **Winter**: `coatHat` (wool hat), `coatHood` (the coat's hood up); both in the palette `winter`.
- **Sasanian dress** (about 270 AD; palette `sasanian`): `sasMan` (belted tunic to the knee, loose trousers gathered at the ankle, bushy curled hair, a low rounded felt
  cap), `sasServant` (the same bareheaded), `sasNoble` (tall rounded cap, diadem with two pleated ribbons, cloak), `sasSoldier` (tall cap, no cloak or ribbons; weapons are the
  scene's), `sasWoman` (long tunic girdled below the bust, hair rolled up), `sasNoblewoman` (+ a light veil down the back), `sasBoy`, `sasGirl`. After the reliefs of
  Shapur I at Bishapur (photographs) and what is published about them: the article "Clothing" in the Encyclopaedia Iranica, part on the Sasanian period (men's knee-long
  belted tunic, wide trousers gathered at the ankle; women's long tunic at Bishapur, tunic and veil for noblewomen and court musicians), read in summary only: the
  article itself would not open for us. The dyes (madder, indigo, weld, undyed wool), the soldier's dress and the children's are our own guess, to be checked.

## How they stand
`stance.js`: whoever stands has the weight on one leg, the other knee loose and its foot a little out, shoulders turned against the hips, a head turned to a neighbour within two metres (else somewhere), arms that hang a little differently, and looks about slowly. Walkers turn their shoulders against
their legs and glance to the side. It is a bend of space in the vertex shader, packed into the one number a standing person's stride does not use: no more triangles, draws or geometry, and all layers of cloth go along alike. It holds for `stand`, `talk`, `armsFolded`, `holdBag`, `phone`, `phoneUp`, `walk`, `walkHoldBag` and the four below.
- The pose `stand` is drawn with one of several positions of the arms by person: hanging, `handsFront`, `handsBack`, `pocket` (jackets and coats), `armsFolded`, `onHip` (each can also be asked for by name). The record keeps `pose: 'stand'`; what is drawn is in `rec.shown`. Not for children, chadors, ihram, cloaks and ancient or court dress other than Sasanian; not for a point with a `variant` of its own.
- What a scene hangs on people does not follow the bend. So points with a `load` or `fixed: true` get none of this, and a crowd with `onMove` gets only the arms; `stance: true` insists, `stance: false` switches all off. A scene with things in the hands of `stand` people and none of these three says `stance: false`.

## At work on the ground, and altering a garment
- Poses `squatHammer`, `squatDrill`, `squatQuern`, `kneelHammer`, `kneelDrill`, `kneelQuern`: both hands meet at one point before the body, 0.1 m up, and move a little (the right hand strikes, a stick rolls between the palms, both push the upper stone to and fro), at every level but the
  farthest, never with `still`. `workPoint(BODIES[body], pose)` from `pose.js` says where the point is (the figure's own frame, scale 1), `workMove(pose, side, t, phase)` how far a hand (1 left, -1 right) is from its place at the crowd's time `t` (`phase`: the person's record), for a tool that goes along.
- `gownKnee`: the ancient gown to just below the knee. A kilt, and this gown, go with each thigh on whoever sits, squats or kneels, and hang between the knees.
- `OUTFITS[name].shape = (geometry, { body, outfit, pose, lod, seed }) => {}` alters what an outfit's figures are made of, once for every geometry, at every level (`lod` is `close`, `near`, `mid`, `far`, `tiny` or `dot`) and before anybody sees it: move points, or drop triangles from the
  index. Set it before the crowd is made. `geometry.userData.layers` lists [first point, garment]; call `computeVertexNormals()` after large changes.

## At prayer
- `sujud`: the forehead comes down to 20 mm, the top of a tablet, 0.53 m before the person's own point (children nearer, by their height), for every body; `prostrate` in `pose.js` finds the bend of the back that brings it there. Palms flat
  beside the face, elbows off the ground, knees down with the hips over them, feet upright on their tucked toes, heels up. A pose with `floor: true` has its cloth pressed flat where it would go into the ground.
- Tablet (`tablet.js`): round, buff clay, 65 × 20 mm, a rim and a shallow face without the stamped words. Under the forehead in `sujud`, 0.95 m ahead in `prayStand` and `ruku`, a few centimetres to and fro. `tabletAt(BODIES[body], pose)` from `pose.js` says where
  (times the person's `scale`), for a runner. One draw per crowd, lit like the people (`indoors` too), left out beyond 45 m. A scene that lays its own leaves the option off.
- Feet (`feet.js`): heel, arch, ankle bones; five toes with nails when bare, a knitted sock to mid-shin otherwise. Socks: ten colours for men, six for women, mostly black under a chador.
- Looked at (not kept here): the noon prayer in the Grand Mosque of Nishapur, 27 September 2013 (nos. 22, 23, 38 to 46) and its box of tablets, Wikimedia Commons; the Eid prayer in the great hall of the shrine of Sayyid Ala al-Din Husayn (`dh-hall-prayer`, `places/alaeddin-hossein-shrine/SOURCES.md`).

## Achaemenid dress
About 500 to 330 BC (`achaemenid.js`; outfits by name, or the palette `achaemenid`: courtiers and attendants, no guards):

| outfit | |
|---|---|
| `perNoble`, `perAttendant` | the Persian robe: bloused over a sash, wide sleeves that fall in pleats under a raised forearm, a bundle of pleats down the front of the skirt with folds that sag backward from it; fluted hat and long beard, or a twisted band and none |
| `perGuard`, `perArcher` | the same with lance, quiver and strung bow on the back; fluted hat (Persepolis), twisted band (Susa) |
| `perShield` | lance and the tall shield with a bay in each side |
| `perUsher` | a staff with a knob |
| `medeNoble`, `medeServant`, `medeGuard` | tunic to the knee, trousers, round felt cap with a flap over the hair at the neck; the guard with lance and the bow case at his left hip |

Poses: `lance` (both hands closed round a shaft upright before the body, 0.37 m ahead), `shieldLance` (right hand the lance, left behind the shield), `staff` (left hand), each also walking (`walkLance` ...). Lance, staff and shield are drawn only in a pose that
holds them (`shaft`, `shield` in the pose's entry); quiver and bow case on anyone upright. In a palette: `top` robe, `bottom` the fall of the sleeves (or the trousers), `acc` hat and shield, `acc2` sash and hems, `shoe`; wood, leather and bronze have one colour each. A hand of a pose of
your own closes round a rod with `fist: true` (the rod 0.09 m ahead of the wrist along `dir`, 0.024 m toward `n`).
Looked at: Persepolis, the Apadana's stairs and the Treasury's relief, and the glazed guards of Susa (`places/persepolis-site/SOURCES.md` apa/cm-03, cm-04, cm-relief, the scans; `places/apadana-of-susa` c028, c133); colours of the robes after Susa's bricks and
`places/persepolis-site/NOTES.md`. Our guess: what the reliefs do not show (the robe from behind, how the flap is cut), the Medes' colours, the shield's face. Not there yet: the short sword of the Medes, Susa's woven squares (small flowers stand in), women's dress.

## Known limits (next steps)

- Draped figures: faces still like a doll's from 1.5 m (skin patchy in raking sun, wiry hairs at the forehead, beard like a pad, chin deep in the collar); the shirt's hem
  flares stiffly in a stride and the coat creases at the waist; one cut of each garment; `coatW`, `tshirt`, `jacket`, seated and praying people are not draped yet.
- Hair is a layer with strands drawn on it, not single hairs at the outline; few hair styles, no open women's hair but the girl's ponytail.
- Expressions are slight (a small smile, a frown, by person); one bone structure under all faces; eyelids do not close; the eyes do not go ahead of a turning head.
- Cloth is shaped, not simulated: folds do not change as someone walks, only swing with the legs.
- The lap of a coat on someone who sits cross-legged is a slab without legs in it; the hand on a chador shows its fingers but the cloth is not pinched between them; hands have a boxy back and a visible step of tone at a bare wrist.
- On far people a chador's edge round the face is a few facets.

## Changes
- 2026-12-31 (speed): the shapes a scene asks for while it opens are made by workers beforehand (`src/shapes-ahead.js`, `../README.md`, "Made ahead"); `peopleSteps` waits for them, `makePeople` takes what is there. No call changes, the same numbers.
- 2026-12-26: near people in shirt, manteau and chador who stand or walk are sculpted and draped figures (`draped/`, see "Draped figures"). No call changes; `draped: false` keeps the old ones. New outfit `underRobe` (close-fitting) for scenes that dress people in meshes of their own, as Susa's court robes: a `thobe` came through them.
- 2026-12-25: shoes have roughness 0.62 (0.42 before): they shone like varnish in low sun. A few pixels in the set views.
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
- 2026-12-23: people seen from close. New heads, hair, ears, hands (`head.js`, `extremities.js`); new cloth (`cloth.js`): shoulders without a gap, collars, fronts
  and lapels, scarves cut on head, neck and chest (no torn edge, right when bent or seated), one lap for seated and bowing people, a new cloak, and chadors worn in
  four ways, each mirrored, with folds, an edge round the face and an uneven hem. Per-pixel folds are on for everyone near. Dark cloth has a soft bloom in the light
  from all round, so folds read by night. Two more levels (`close`, `dot`), `lod.max`, `groups.knot`, `keepClear`, `sunShadow`, 13 poses (`pose-more.js`: they
  replace the saffron field's own squat, rim, kneel and bend; that scene's names go on working). `#ddd` colours were read as yellow: mended. No call changes needed.
- 2026-12-23 (second): the same people after two blind reviews (SCORES.csv): softer jaw, single hairs at the hairline, lines on older faces, children's own proportions, knuckles, a seamless
  shoulder, scarves with slanting folds, chadors that lie on a bowed or prostrate back (they had a hole at the top and no head). New by name: outfits `coatHat`, `coatHood` and the
  `sas...` ones, palette `sasanian`, prints on clothes (`headgear.js`, `cloth.js`); `village` has checked shirts, printed scarves and a few printed chadors, `winter` hats and hoods.
- 2026-12-23 (third): the palettes `city`, `winter` and `village` let a few of those who stand talk, fold their arms or carry a bag (never chosen for someone in a chador).
- 2026-12-23 (fourth): nothing worn underneath comes through any more. The cloak (`robe`, `sasNoble`) is laid clear of robe, arms and skirt after its rows are smoothed and swings with the skirt; forearms that
  reach forward come out between its edges, hanging arms are not made at all, on someone who bows it hangs from the back with the head bare, and nobody works at the ground in it. The lap of a coat, tunic or
  manteau follows the splayed knees of someone who sits cross-legged. `tools/check-layers.mjs [outfit] [pose]` measures it without a browser: the robe through the cloak was 130 to 500 cm² in every upright
  pose and 2,500 bowing, now none (raised arms aside). Run it after any change to clothes or poses. No call changes; faces, hair and all other standing figures are the same to the point.
- 2026-12-23 (sixth): what a scene hangs on people no longer stays behind when the library steps them out of a solid (guards at Susa stood undressed): points with a `load` or `fixed: true` stay where they are, and
  `onMove` tells a scene who was moved. Nothing changes for other points.
- 2026-12-23 (fifth): walkers no longer go through things (`avoid.js`): each looks 1.5 m ahead in the ground and solids of explore mode (`scene.userData.walkAt`) and turns in time; whoever was set down in a
  wall steps out of it once. People given as `points` only step aside, 3 m at most (seated 1.3), when they stand or sit inside something; walkers set down at points turn back at the edge of what one can walk (they used to go straight on for ever); those on an `orbit` or whom the scene itself moves are left alone. `tools/check-crowd.mjs <base url> <id>` walks every crowd for an hour and counts who enters
  something solid or leaves the ground: Imam Reza Shrine 352 of 941 before, 8 after (each for a moment), Imam Ali 123 -> 13, Bayn al-Haramayn 65 -> 3, Nasir al-Mulk 5 -> 0.
- 2026-12-23 (sixth): faces, hair and black chadors (the shader only, no call changes): hairlines of single hairs that run back at the temples, more in some, a little grey there; faces that differ in breadth, brow and
  eye sockets, no two skins of one tone, pores in the light; women with a finer jaw, chin, nose and brows; chadors of dull crepe or, now and then, satin (roughness 0.66 to 0.93 by person instead of one). Scored
  blind beside the version before (SCORES.csv): hair 4.5 -> 5.5, chador accuracy 5 -> 5.5, faces 5 -> 5. Next by that review: hands that hold a chador are mittens, sleeves join like tubes, faces are waxy.
- 2026-12-23 (seventh): people at 1 to 2 m. Sleeve and body are one skin at the shoulder (`shoulder.js`: a net over the union of both, in level `close` only; the other levels got smoother shoulders at no cost), the
  short sleeve no longer puffs, the forearm runs into the hand without a step, coats have no ledge at the waist, the hand holds the edges of a chador from inside the cloth, nobody's hair comes through a scarf, ears lie on
  the head. Beards end in single hairs without blotches, skins are lighter and less orange (Haram keeps its own range), faces differ in expression. Skirts, coats and cloaks of walkers stay clear of the lifted knee
  (`gait.js`; trousers showed through). Bench: `&ph=` walk phases. Scored blind beside the version before: better in 13 of 13 views (SCORES.csv; the walkers were mended after it). `close` has about 17% more triangles, the others the same. No call changes.
- 2026-12-23 (eighth): heads and T-shirts from near. Mesh columns lie 2 mm apart over the nose and lips (they were 5.5 mm: a nose of three planks) and 10 mm at the back; the nose has wings, a tip and a root that runs into the forehead; ears have rim, groove,
  inner ridge, bowl and flap; the neck narrows upward, has its two muscles and the larynx, and is painted together with the face (one skin, stubble under the jaw; slot 11.5). By person: length of nose and lower face, eyes' distance and size, breadth of the
  mouth, temples. Children: short nose, small mouth, round cheeks, small chin; a girl's hair goes behind her ears. Age spots are soft. The hand on a chador shows its fingers; hands lie on the lap of a coat. T-shirts have a round ribbed neckline and whole
  sleeve hems (the short sleeve ran past its end and folded back); a walker's shirt no longer tears at the side or lets the trousers through. Scored blind beside the version before: better in 16 of 17 views, the crowd equal (SCORES.csv). `close` (within 5 m) has about 18% more triangles, the others within 4%. No call changes.
- 2026-12-23 (ninth): a crowd from near costs about a third less to draw, with the same picture. The insides of clothes are drawn after everything solid (`sides.js`, `split(mesh)`), so only what can be seen of them is shaded, and a fold's slope comes from the noise itself
  instead of three more samples. Bench, 2560×1600, least of 80 frames, old/new: 60 people 6.9/4.5 ms, 200 at night 13.9/8.4, eight at arm's length 8.5/5.5; the gate of Kazerun's bazaar 15.2/11.0 (median 20.3/12.2). Drawing the nearest first or a depth pass gained nothing. No call changes;
  a scene that draws people with `peopleMaterial` and meshes of its own can call `split(mesh)` on them.
- 2026-12-23 (tenth): option `skinTone`. Since the seventh change a quarter of the colour was taken out of every skin, also of those a scene had chosen from photos, which came out pinkish in the sun. A list or skin of a scene's own now looks as given again (Prophet's Mosque, Naqsh-e Rostam,
  Bishapur, Chogha Zanbil, Susa); the library's own palettes stay as they were. Shahr-e Sukhteh, which had made up for it in its list, says `skinTone: 'softened'` and looks the same. The throat in a shirt's opening has the tone of the face.
- 2026-12-23 (eleventh): option `indoors` (and `setIndoors(sun, sky)`), after the Persepolis palaces' own patch, which also dimmed the lamps. Off by default: the shader of everyone else is the same. Bench: `&roof=1`, `&roof=half`.
- 2026-12-23 (twelfth): Sasanian men (`sasMan`, `sasServant`, `sasNoble`, `sasSoldier`, `sasBoy`): the loose trousers no longer come through the skirt of the tunic when they stand (up to 70 cm² near, 640 from afar; now none), and less when they walk: slimmer where the tunic covers them, and
  the skirt allows for its own corners where it has few. `tools/check-layers.mjs` now also looks for trousers through a skirt on whoever stands or walks, and moves a walker's cloth as the shader does (it left out the clearance round the knee). Other outfits are the same to the point.
- 2026-12-23 (thirteenth): the dress and arms of the Achaemenid court (above): nine outfits, poses `lance`, `shieldLance`, `staff`, palette `achaemenid`, hands that close round a shaft. By name only; older figures are the same to the point, but for thinner legs under the tunic of the five `sas...` men at the farthest level (trousers showed through).
- 2026-12-23 (fourteenth): a kilt no longer lies across spread knees as one roll, and whoever sits or squats in one has shins; outfit `gownKnee`, six poses at work with moving hands, the hook `shape` (all above). Shahr-e Sukhteh and Chogha Zanbil have such men; Shahr-e Sukhteh's own cut of the wrap is no longer needed and is gone.
- 2026-12-24 (fifteenth): prayer (above). `sujud` anew: the crown used to face the ground with the forehead 2 to 8 cm up, the toes went 10 to 14 cm into the floor and the knees 1 to 5; now forehead, palms, knees and toes are on it, the seat is round, a long robe shows the shins, a prostrate chador
  covers head and heels at every level (beyond 60 m too). New, off by default: options `tablets` and `feet`. All other poses are the same to the point (23,048 geometries compared). The tall Sasanian and Achaemenid hats are not cut for prostration.
- 2026-12-25 (sixteenth): no longer dolls: `stance.js` (above), on by default. Hems of shirts, T-shirts and jackets lie lower (no dark gap over the trousers), hanging hands are closed and turned as at rest and keep clear of skirts, a jacket's collar lies on the shoulders, shirt collars are lower, softer shoulders, deeper folds.
  Scored blind beside the version before by two judges over twelve views (2, 5 and 15 m, day and night, today and Sasanian): realism 4.67 -> 5.15, accuracy 4.90 -> 5.48, better or equal in all (SCORES.csv). GPU time the same (bench and six scenes, within the noise of a busy machine). Worst now: ball-shaped shoulders with a step at the sleeve, one face, hands that touch cloth, Sasanian hair as a block, seated laps.
- 2026-12-25 (seventeenth): sleeves hang instead of following the muscles (`sleeveProf` in body.js, one profile for the sleeve and for the net at the shoulder, so the ledge between them is gone); chests as broad as real ones (they were about 8% too wide), shoulders a little lower and closer; shirts hang from the chest.
  Collars with points, a jacket's collar that runs into its front; softer noses, ears nearer to the head, beards that thin toward their edge, shade under brow, nose, lip and jaw. The hand on a chador is closed, folded arms close, a hand on the hip lies round it. Whoever sits cross-legged in a coat, tunic or manteau: the knees no longer come through, the cloth sinks between them.
  Sasanian dress: tunics bloused over a flat belt, a hem round the neck and a slit (our guess), a cloak that lies on the shoulders, hair in strands that stays under the caps. Scored blind beside the version before by two judges over twelve views: realism 4.81 -> 5.17, accuracy 5.17 -> 5.50; beside the version before `stance.js`: 4.71 -> 5.12, 4.75 -> 5.52.
  No call changes; triangles within 2%. Worst now: waxy faces that are too alike, balloon-like upper sleeves, skirts of walkers like boxes, the wide stride, the torn corner of a lap at the shin.
- 2026-12-26: `peopleSteps(opts)`, the same crowd made in steps (`const people = yield* peopleSteps({ ... })`), with a stop after each new figure's shape. `makePeople` runs it through; nothing else changes.
- 2026-12-28: "Dress of Fars" (`fars.js`): people of a bazaar town and its tribes about 1919 to 1927, `farsMan`, `farsTownsman`, `farsTurban`, `farsWorker`, `farsKhan`, `farsPeasant`, `farsDriver`, `farsSoldier`, `farsBoy`, `farsGirl`, `farsRuband` (black chador with the white face veil), `farsVillageWoman`, `farsTribeswoman`, and today `qashqaiElder`, `qashqaiWoman`; palette `fars1927`. New parts `roundHat`, `tallHat`, `earHat`, `ruband`; an outfit may give `hem` (how far down its tunic reaches, 0 to 1); a sash over a tunic is a broad roll. After photographs of Kazerun about 1918 and of Bushehr in 1925; colours are estimates (all photographs are black and white). No Pahlavi hat (from August 1927) and no two-eared hat before 1941. All other outfits as before. Later that day: the round cap lower and rounder, the face veil falls in folds round the body.
- 2026-12-28 (speed, phones): a near figure's shape is made by a worker beside the page (`shapes.js`, `shapes.job.js`, `src/beside.js`), asked for a few metres ahead; until it is there the figure keeps its far level. Behind the loading bar, on computers and for dress or poses a scene added itself, the page makes it at once, as before. The same shapes, number for number (131 compared). `?figures=0`: the old way.
- 2026-12-30: near people lighter, the same to look at ("Cost"): those out of the picture and backs that cannot be seen are not sent, new level `middle` by size on the screen, light shadows. No call changes; option `lod.middle`, `setMiddle(px)` for checks, `rec.lod` may be `'middle'`. Two blind readers, 40 pairs at the size where the level changes, day and night, made to choose: 23 and 21 right (chance: 20), "equal" in all; 52 pairs cut from two scenes: no difference seen in any.

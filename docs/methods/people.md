# People, animals, cars, flags

Libraries: [people](../../src/lib/people/README.md), [animals](../../src/lib/animals/README.md), [cars](../../src/lib/cars/README.md), [flags](../../src/lib/flags/README.md). How this book works: [METHODS.md](../METHODS.md).

## The best way we know now
**1. From the library, and faults go to the library at once.** At Kazerun people stayed the weakest part for 30 passes (4/5 to 5/5.5) because their faults lay in the shared code; they rose only with the new library.

**2. Keep near ones few and useful.** Close people cost more than anything else: 11.7 to 15.8 ms in a bazaar's gate. Let the visitor's usual spot be a little way off; `lod: { near: 6, far: 30 }` took
a court from 1.42 to about 1.0 million triangles (gain in time not confirmed; that scene now has 4.5 and 24). Measure from INSIDE the crowd. Simple figures stay 40 m from the opening camera.

**3. Hands on the tool.** People at work read as dolls as long as the spear stands before folded arms. The scene puts the picking hand on a real clump (`src/scenes/saffron-fields/pickers.js`). Grip
first, then variety. Poses at hand: `perGuard`, `squatDrill`, `kneelQuern`; prayer with `tablets: true` (Shia places only, never Mecca or Medina),
`feet: 'socks'`, rows 0.8 m apart toward the qibla.

**3a. Posture before detail.** What read as dolls at 5 to 15 m was one upright posture for all, not faces or cloth. Bending each person in the vertex shader (weight on one leg, turned head, straight knees: `stance.js`) and five positions of the arms brought realism 4.67 to 5.15 and accuracy 4.90 to 5.48 blind (two judges, 12 views, 25 Dec 2026) at no cost; look at figures in profile: bent knees and a trunk that leans back show only there. Compare GPU times with `&still=1`, else two pages show two moments.

**3b. Two meshes that meet take their shape from one function.** Sleeve and shoulder looked like balls with a step until both read the same profile (`shoulder.js`); measure the body (chest breadth, shoulder height) before softening the cloth: soft cloth over a chest 8 % too wide stays wrong (25 Dec 2026).

**3c. Near figures: sculpt and drape, do not write formulas for cloth** (trial of 26 Dec 2026, now in the library: README, "Draped figures"). Two blind judges, nine views beside photographs at 1.5, 4 and 12 m, day and night, front and back: realism 2.14 to 4.67, accuracy 2.44 to 5.69, better in all nine. How:
- Head and hands as a distance volume from measured proportions (Blender's Python, no downloaded model), meshed, lightened by collapse with the fine normals carried over; hair, beard, brows and lashes as narrow ribbons that never get thinner than a pixel.
- Clothes cut as flat patterns, sewn round a body with its arms 45 degrees out, welded, then the body moves to its posture and the cloth settles (45 frames each). The pattern's coordinates are the texture's coordinates: stripes, pocket and placket fall right by themselves.
- The light every corner can see is baked (nine numbers and a share) and laid even over the neighbours; else shadows' edges show the triangles.
- A forearm that lies on the belly snags its sleeve: hold bent arms 4 to 5 cm clear of the trunk.
- A chador is half a disc, which rolls into a cone of 30 degrees without any stretch: start it so, over the head. Its weight pulls it through the skull whatever the speed: lay a light scarf first, let the chador's head part follow that, hold its edges at chin, fist and the other hand.
- **Light enough to ship:** 770 000 triangles became 30 000 (close) and 9 000 (near), 36 to 96 MB became 210 to 280 KB and 74 to 97 KB, and the marks held (realism 2.65 to 4.42, accuracy 3.17 to 5.40, better in ten views of ten). What did it: collapse with the fine mesh's normals kept, stitching, stripes, brows, lips and pores drawn per pixel from the pattern's or the head's own coordinates, hair grown in the page from the head's mesh, one light record per corner, differences between neighbours zipped.
- A weight that spares the face in the collapse must be mild (half strength): at full strength the rest of the head became spikes.
- A strand must be kept or dropped as a whole: any test on a corner's own distance or width tears it across the picture. It must also move with the face it grows on.
- A two-sided material drawn as two passes turns the varying normal round in the back pass (`FLIP_SIDED`): ribbons came out black.
- Walk: weights by piece (the sleeve turns whole, the body only close to its armhole) and by height, never by the nearest bone: a hanging arm lies on the waist and tears it. Trousers' hems follow the shin, not the foot. Where a sleeve touches the coat, tell them apart by the side they face. Bake a walker's body without its arms, else a black patch stays where the arm was.
- Weak still: faces like a doll's at 1.5 m, wiry hair, hems stiff in a stride.

**4. Paths planned, then walked by program:** lines down the middle of paved ways; `tools/check-crowd.mjs` (Al-Baqi 38 of 63 wrong to 0 in 65 minutes; Imam Reza 352 of 941 to 8). Walkers of an `area`
avoid solids by themselves, `points` are the scene's care.

**5. Things a scene hangs on people** (robes, loads, hair) stay behind when the library steps somebody aside: `onMove`, or `fixed: true`. Name every outfit. Skin tones: `skinTone: 'softened'` or `'as given'`, compared in sun and shade.

**6. Clothes changed?** `node tools/check-layers.mjs [outfit] [pose]` counts cm2 of robe through cloak without a browser.

**7. Who may stand there:** no people where no source shows them, none near named graves, none in the state of 1910; write the refusal in NOTES.md or the next reviewer asks for them.

**8. A crowd of thousands:** ids whose path is one function in the shader, near and far the SAME persons (`src/scenes/masjid-al-haram/crowd/`: 3.66 to 1.26 million triangles among them).

**9. Animals:** choose the real animal and its load from a photo first. A library mule gained realism and lost accuracy (4.5/6.5 to 5.5/5) as the print's mules hold their heads low under blankets; the
library has `head: 'low'` and blankets now, the scene has not taken them yet. Each coat its own palette in the vertices: one tint turned hooves blue.
**Cars:** named real bodies checked over solved photos (4.0/4.4 to 5.2/5.9; 23 of 24 named right blind). Simulate traffic without drawing first. **Cloth and flags:** a solver near, recorded loops of it far (`src/lib/cloth.js`; flag of Iran 4 to 7.5).

## What did not work, and why
- **More people or more detail on them to lift a town:** two passes, whole of Bishapur's town stayed at 5. Walls and houses with openings, wear and rooms probably come first.
- **Each pilgrim's place worked out once on the graphics card:** no gain; fewer triangles helped. **Nearest first, depth pass:** no gain. Front faces first and insides of clothes last did: 60 people 6.9 to 4.5 ms.
- **The prostrate figure posed by hand:** crown on the floor. It is solved now.

## Open: not good enough yet
- Near people: 4.5 to 5 at 2 m, crowds 5 to 5.5, 6 from 15 m in realism; worst: shoulders like balls with a step at the sleeve, hands on cloth, seated laps. One bone structure under all faces; near figures in shirt, manteau and chador are sculpted since 26 Dec (3c); the other outfits and postures are not.
- Loads and birds (many treasury ones "skittles"), animals with tube legs.
- Standing in people's shadow: library `sunShadow` is used by one scene; Medina casts plain hidden figures into a map drawn only when the sun moves (`src/scenes/medina/cast.js`).

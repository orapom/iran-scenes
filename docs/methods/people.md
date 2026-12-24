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
- Near people: 4.5 to 5 at 2 m, crowds 5 to 5.5, 6 from 15 m in realism; worst: shoulders like balls with a step at the sleeve, hands on cloth, seated laps. One bone structure under all faces; nobody has tried a Blender head.
- Loads and birds (many treasury ones "skittles"), animals with tube legs.
- Standing in people's shadow: library `sunShadow` is used by one scene; Medina casts plain hidden figures into a map drawn only when the sun moves (`src/scenes/medina/cast.js`).

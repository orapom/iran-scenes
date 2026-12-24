# Trees, shrubs, flowers, meadows

Library: [src/lib/plants/README.md](../../src/lib/plants/README.md) (cypress, plane, palm, orange, pomegranate, pine, broadleaf, eucalyptus). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. Do not write one more tree: `makeTrees` from `src/lib/plants.js`.** Its way, from Nazar Garden (23 Dec): leaves modelled as whole twigs, drawn at start-up into a texture, set as cards on real
branches, real twig models within 3.5 m; no filling mesh, sky between the branches. 110 minutes for eight species, graphics time about the same. Blind:
orange avenue 5.5 to 6.5 in realism, from the air 4.5 to 6, whole 5/5.5 to 5.5/6. Its forest taken to another scene unchanged: streets 5/5 to 6.5/5.5 (with houses and cars).
- Shade the leaves in the PICTURES of the twigs (each darkens what lies behind and below it): the largest gain of a round, no time per frame (`src/lib/plants/foliage/atlas.js`).
- A new species: one tree on a bare page beside the photo at 3, 8 and 25 m.

**2. Colour as ratios first:** all foliage was far too yellow (blue/green 0.36 to 0.41, photos 0.66 to 0.73) while passes had said "a little yellow". Set near and far leaves apart: raised to the ratio, near ones went chalky and had to go down 22 %.

**3. Far trees:** a picture of the scene's own near model, eight sides level and from above, drawn once at the start: two triangles each (`src/scenes/bishapur/gorge/impostor.js`). Keep the pattern and
mean colour of the near form. From the air let some far sprays lie flat, or one looks through the wood.

**4. Rows and woods as they stand.** Vary height and stems, but keep crowns touching where photos show it. Places from the satellite picture ([land.md](land.md)).

**5. Twigs:** bends of 10 to 25 degrees in three to six pieces, one grey-brown; the finest orders as flat strips from about 5 m on (thicket 5/5.5 to 6/6.5; a view 9.64 to 5.68 ms). All cards of one
bough share one turn value, or pieces hang in the air. Scale a whole tree, never stretch it by more than a fifth.

**6. Broad crowns (oaks):** 120 to 170 clumps over a dome, widest low, branches grown TO them by space colonisation, a dark core, each clump lit by its own normal (`src/scenes/dasht-e-barm/crown.js`).

**7. Flowers and meadows:** true size, clumps from one foot (5 to 15 flowers of unlike age, buds and spent ones), a third not fully open, each clump its own hue (saffron 4/6 to 5/6;
`src/scenes/saffron-fields/flower.js`). Picked, grazed, worn parts make a field real; say which are imagined.

**8. Low growth:** outlines of thickets read off the satellite, clumps, dry litter between, size falling away close to the eye, fading into stains from the air (Susa 5/6 to 6/6.5;
`src/scenes/apadana-of-susa/beds.js`). Slopes as connected masses from three broad noise fields (`src/scenes/falak-ol-aflak/veg.js`). Leaves true to size matter more than their
number. Rings that go with the visitor refill in small steps (`src/scenes/damavand/turf.js`).

**9. Speckled pale crowns at pixel ratio 1** are the page shining through leaf edges, seen only on a page screenshot: a last full-screen triangle that writes alpha 1 (`src/scenes/masuleh/opaque.js`).

**10. By night** cut leaves' and petals' colour by more than half, a pale rim toward the moon, the far field about 30 % darker.

## What did not work, and why
- **Three rounds of tuning on the old trees:** stuck at 5 to 6, then rebuilt.
- **Branches first, leaves at their tips; a filling mesh in the crown:** flat lumps.
- **Thinning a row because a review said "too even":** worse than live (6/6 against 6.5/6.5).
- **Gaps cut into crowns so that sun and moon show:** a fuzzy hole. The bodies are now hidden by what stands before them (`src/lib/sky/behind.js`).
- **Even sprinkles, equal discs, flowers facing the eye, a disc of weeds round the visitor:** named in every review of four meadows and five of Susa.
- **Light painted on crowns:** right for one hour of the day only (still so at Dowlatabad and Golestan).
- **A plant the eye stands in, cut in part:** loose leaves in the sky. Leave it out whole; shrink cards close to the camera. Shining needles go white against the light: matt.

## Open: not good enough yet
- **Shrubs and low plants** ("cut-outs with giant leaves"). A new way is under trial on 25 Dec: no pictures and no cards, every leaf and blade a small body read from a table by the shader, fewer and larger with distance. No score yet.
- Library trees score 5.7/5.8: pine tufts not joined to a twig, plane leaves without teeth, orange crowns dark inside. (Its earlier faults, stiff hanging species and lime-yellow far leaves, are
  mended.) No scene uses it yet; Persepolis, the gardens and Susa keep trees judges call lollipops.

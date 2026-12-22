<!-- pass 12, opus, 2026-12-22 19:01 -->

I compared all four contact sheets with 22 of the reference photos. The labels on rv3 are hard to read, so I name those frames by position.

## SCORE

| Area | Realism | Accuracy |
|---|---|---|
| Hero court | 6.5 | 7.5 |
| Other courts | 5.5 | 6.5 |
| Interiors | 4.5 | 5 |
| Air | 4.5 | 6.5 |
| Night | 5.5 | 6 |

## FINDINGS

1. **Mirror work reads as grey noise** (rv3: tomb chamber, both mirrored halls, Khomeini portico).
   - Photo: cei1 shows ordered rows of small faceted pyramids with crisp glints, lapis medallions and framed fields.
   - Fix: use a regular facet normal map at real scale with low roughness, an interior environment map and sparse glints. Remove the random crackle and dark blotches.
   - Confidence: high.

2. **Tiled vault is flat wallpaper** (rv3, row 3 left; also row 2 right).
   - Photo: cei4 shows a folded star vault. Kites, triangles and shells each have their own ground (lapis, turquoise, yellow, brown) and border.
   - Fix: model one rasmi-bandi bay as real facets, give each facet type its own scroll panel, and instance it.
   - Confidence: high that the surface is wrong; medium on which hall cei4 shows.

3. **Spandrels and frames use repeating rosette grids** (azadi-iwan, abbasi, fountain, razavi-iwan, goharshad).
   - Photo: c7, emam-reza-2020 and holy-shrine show continuous arabesque scrolls, mirrored about the arch axis, inside narrow contrasting borders.
   - Fix: make one mirrored spandrel panel mapped to the arch shape, with separate border strips. Start with Azadi and Abbasi.
   - Confidence: high.

4. **Quds pavilion piers do not carry their arches** (quds-kiosk, day and night). They look like loose slabs standing outside the arcade, under a heavy projecting eave.
   - Photo: qud0 and qud3 show each square pier directly beneath a springing, flush with the tile face, with a slim cornice.
   - Fix: put piers and arches on the same octagon and bay positions, add small imposts, and reduce the eave.
   - Confidence: medium-high.

5. **Goharshad dome is too tall and conical** (goh-air).
   - Photo: air5 shows a broad, full-shouldered dome, its visible height about two thirds of its width, with a short point.
   - Fix: widen the shoulder and confine the point to the top. Check it from the air5 angle.
   - Confidence: medium; the lenses differ.

6. **Night light is flat outside the hero court** (goharshad, quds-kiosk, razavi). Tile looks evenly self-lit, the turquoise domes glow uniformly, and the Razavi minarets are dull.
   - Photo: jom7 and imam-reza-2022 show point floodlights, bright balconies, strong falloff and a near-black sky.
   - Fix: cut the ambient and emissive light, add baked uplight gradients and warm arch pools, and dim the clouds.
   - Confidence: high.

7. **Roofscape is bare beige boxes** (air-day, roofs-day, goh-air), some wrapped in repeated lattice tile.
   - Photo: air5 shows ribbed metal sheets, lanterned domes, vents, plain brick backs and varied levels.
   - Fix: put plain brick on service walls, then add corrugated roofs and clustered plant, densest around the gold dome.
   - Confidence: high.

8. **Khomeini portico lacks colour and hierarchy** (rv3, bottom right).
   - Photo: cei2 shows amber-gold facets, broad lapis bands, plain mirror fields, bright skylights and many-tiered crystal chandeliers.
   - Fix: assign separate materials to ribs, coffers and fields, brighten the skylights, and enlarge the chandeliers.
   - Confidence: high.

9. **Jomhouri details are generic** (jomhouri, fountain).
   - Photo: jom6 shows an angular interlocking pattern on the minaret shaft, not diamonds, and a richly tiled pavilion. jom0 shows fan-shaped slatted flower stands, not gold bowls. jom3 shows finely patterned rugs with one pale medallion each.
   - Fix: replace those four assets.
   - Confidence: high.

10. **Razavi lamps are the wrong type** (razavi-iwan). They are ornate candelabra with globes.
    - Photo: mashhad-2020 shows slim, angular gold posts with upswept arms and flat heads.
    - Fix: remodel one lamp and instance it.
    - Confidence: high.

## FACTS

- No firm error found in PLAN.md against these photos.
- **Caution:** zar3 appears to show an earlier zarih, not the present one, which was installed around 2001. That is from my own knowledge, not a supplied source. Do not use zar3 to correct the current model.

## KEEP

1. The hero composition: gold iwan, dome, flag, minaret and Saqqakhaneh are instantly recognisable.
2. The hero night: the glowing iwan and its reflection on polished paving are close to c5.
3. The distinct court identities, especially the Jomhouri light strings and basin and the Quds paving.

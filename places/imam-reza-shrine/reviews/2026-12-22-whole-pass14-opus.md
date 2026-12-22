<!-- pass 14, opus, 2026-12-22 19:19 -->

**SCORE** (realism / accuracy)

| Area | Realism | Accuracy |
|---|---|---|
| Hero court | 6.5 | 7.5 |
| Other courts | 5 | 6 |
| Interiors | 4.5 | 5 |
| Air | 4.5 | 6 |
| Night | 5.5 | 6 |

**FINDINGS**

1. **Mirror work reads as grey gravel** (all mirror rooms, rv3).
   - Photo: cei1 has bright silver with sharp glints, framed panels, lapis inscription friezes and lapis arabesques in the spandrels.
   - Fix: divide walls into framed panels; vary facet size by zone; raise environment reflection; add sparse sparkles and warm lamp reflections.
   - Confidence: 95%.

2. **The Quds turquoise dome is probably a duplicate** (quds-day, quds-kiosk-day, goh-air-day, roofs-day).
   - Photo: qud3's large dome, with Kufic panels and a zigzag foot, looks like Goharshad's dome seen over the mosque-side iwan. imam-reza-2022 shows only one turquoise dome.
   - Fix: check on satellite. If confirmed, delete `quds-gate` (r 5.6, z −216.5) and let the Goharshad dome (r 10.5, z −148) rise behind the opposite iwan.
   - Confidence: 75%.

3. **Iwan half-domes end in a flat beige slab** (abbasi-day, goharshad-day, razavi-iwan-day). The muqarnas is straight, repeated shelves.
   - Photo: holy-shrine shows curved tiers converging on a small tiled star.
   - Fix: build radial tiers with shrinking cells, close the crown with a tiled star, and tile every surface.
   - Confidence: 95%.

4. **Tile is one small, high-contrast repeat everywhere** (Azadi, Goharshad, Quds, Jomhouri). It reads as wallpaper and shimmers.
   - Photo: jom5 has distinct tall cartouches, broad inscription bands, turquoise borders and large arabesques.
   - Fix: give each pier, frieze and spandrel its own panel, with three pattern scales and calmer distant mips. Keep unsourced inscriptions as plain bands.
   - Confidence: 90%.

5. **Night fronts are dark while alcoves glow like cut-outs** (goharshad-night, razavi-night, azadi-night). Floors are evenly bright without a visible source.
   - Photo: c5 has cool white light grazing the tile from the parapet, and bright floor streaks. imam-reza-2022 has light garlands on the iwans.
   - Fix: add parapet floodlight falloff, put gradients inside alcoves, darken floors away from lamps, and extend the hero court's reflections to the other courts.
   - Confidence: 85%.

6. **Azadi's gold iwan is flat mustard paint** (azadi-iwan-day).
   - Photo: emam-reza-2020 shows a broad gilded arch rim, a deep faceted vault, a dark inscription band and strong light-to-dark variation in the metal.
   - Fix: use metallic gold with per-sheet normal and roughness variation, model the facets, and widen the rim.
   - Confidence: 90%.

7. **Hero alcoves are too dark, and the gold minaret looks short** (hero-day).
   - Photo: c7 and c14 show near-white muqarnas alcoves with dark windows and plants. In c7 the minaret rises about one iwan-width above the parapet; here it is about 0.7, with the gallery almost on the parapet.
   - Fix: lighten the alcove lining and bounce light. Match c7's camera position first, then correct the minaret's height or setback if the gap remains.
   - Confidence: alcoves 85%, minaret 65%.

8. **Roofs are blank beige boxes, and some courts are flat white** (air-day, goh-air-day, roofs-day).
   - Photo: air5 shows ribbed metal sheets, lanterns, ducts, parapets, brick iwan backs and stains.
   - Fix: add three or four roof materials, instanced plant and ridge seams. Give the white areas at left in air-day paving, and fade paving patterns with distance.
   - Confidence: 90%.

9. **Abbasi iwan spandrels are washed-out yellow** (abbasi-day, enghelab-n-day).
   - Photo: holy-shrine shows blue and ochre scrolls on a pale ground, inside a yellow-and-blue border.
   - Fix: restore cobalt in the scrolls, cut yellow by about a third, and check exposure on sunlit tile.
   - Confidence: 80%.

10. **Close figures look like mannequins** (azadi-day, goh-side-day, enghelab-n-day, zarih frame). Chadors shine like plastic.
    - Photo: c2 shows matte cloth, varied folds, patterned pale chadors and dense groups.
    - Fix: set cloth roughness to about 0.9, add fold normals, and keep low-detail figures at least 6 m from set cameras.
    - Confidence: 90%.

**FACTS**
- PLAN.md credits qud3's zigzag-footed dome to Goharshad under "Photo details", but cites Quds photos for a separate dome over the south iwan. Both readings cannot describe the same dome; see finding 2.
- zar3 is dated 1979 in SOURCES.md, which labels that set "earlier ones and from inside". Do not use it for the present zarih's exterior; find a current photo.
- No other errors found; I did not check the published measurements independently.

**KEEP**
- The hero composition: dome, gold iwan and Saqqakhaneh, with wet-marble reflections at night.
- The Quds pavilion's three-arch sides, green lozenges and stepped diamonds.
- Jomhouri's pin paving, light strings and stepped iwan wings.

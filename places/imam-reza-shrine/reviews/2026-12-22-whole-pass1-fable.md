<!-- pass 1, fable, 2026-12-22 05:49 -->

**SCORE (realism / accuracy)**
- Hero court: 5 / 6
- Other courts: 3 / 4
- Interiors: 2 / 2
- Air: 2 / 4
- Night: 4 / 4 (hero-night alone 6 / 6)

I opened 14 references; I did not check PLAN.md, so plan dimensions are unverified.

**FINDINGS**

1. **Zarih and tomb chamber are placeholders** (rv3 frame 1, rv4 zarih-night). The scene shows a flat gold box with white bathroom-tile walls and a circle grille. zar3 shows cusped arches, ball-and-bar lattice, an inscription band, embossed medallions and a heavy vase-crowned cornice; zar5 shows the green-lit inside. Fix: model arched lattice bays, relief normal maps, the cornice and inscription band, with green emissive inside. Night is currently identical to day. Confidence: high.

2. **Mirror work reads as grey noise wallpaper** (rv3, all frames). cei1 shows faceted mirror mosaic on pointed vaults, with sparkle, cobalt floral insets and crystal chandeliers. Fix: a faceted normal map, high specular with an environment map and glints, and vaulted bays instead of flat ceilings with round holes. Confidence: high.

3. **Tiled dome interior uses one stamped tile on walls, floor and dome** (rv3 last frame). cei4 shows star-rib vaulting with turquoise, cobalt and yellow mosaic, each facet different. Fix: rib geometry with three or four panel textures, and a marble floor. Confidence: high.

4. **Air views look like a cardboard model** (air-day, roofs-day, air-night). Roofs are flat tan slabs with dotted boxes, and at night they are peppered with black dots while the courts stay dark. air5 shows brick domes, grey sheet roofs, clutter and tile on every court face. Fix: add roof materials and small domes, and at night floodlight the courts so the shrine is the brightest thing in the city. Confidence: high.

5. **Razavi, Kowsar and the bast are empty and beige** (rv2). Arcades are tiny repeated tan arches and the floor stars are metres wide. mashhad-imam-reza-shrine-2020 shows tall tiled pishtaqs, dark-and-light polished marble strapwork and gold multi-arm lamp standards. Fix: tile the facades, rescale the paving, replace the globe lampposts, and remove the red ramp placeholder (razavi-air). Confidence: medium-high.

6. **All tile is one repeating blue star pattern** (rv1, rv2). c14 and holy-shrine-of-imam-reza-mashad show nested borders, arabesque spandrels, inscription friezes, yellow accents and white muqarnas hoods in the upper bays. Fix: a pishtaq kit with border, spandrel, frieze and dado layers, and muqarnas hoods. Pishtaq sides and backs are bare tan boxes (jomhouri-day, quds-day). Confidence: high.

7. **Azadi gold iwan is a solid gold box** (azadi-day, azadi-night). The other gold iwan (c5) has gold only inside a tiled frame. Fix: add the tile pishtaq frame and keep gold in the recess. Confidence: medium.

8. **Hero silhouette is off** (hero-day). Against c1 and c5:
   - The minaret shaft is too short and its cap too stubby.
   - The dome's band is pale; it should be a dark inscription band plus cartouches.
   - The left dome is glossy copper and too big; c1 shows it low and dull.
   - The saqqakhaneh dome is too tall and bulbous; c1 shows a shallow dome on a deep eave.

   Confidence: high.

9. **Goharshad minarets are thin, detached poles and the iwan interior is cream** (goharshad-day). air5 shows thick tile-clad minarets engaged to the iwan and a large turquoise dome with an inscription (qud3). Confidence: medium-high.

10. **Night lighting outside the hero court is weak** (azadi-night, quds-night). Arches are uniformly emissive, there are no light pools, and people and carpets are black. c5 shows warm floodlighting and wet-look reflections. Also fix the Quds kiosk piers standing detached from the canopy (qud0, qud3), the faces clipping the camera, and the white bib on the man in enghelab-n-day. Confidence: high.

**FACTS**
- Quds floor: qud3 shows a regular grid of small black diamonds between long marble slabs, not random grey squares.
- Jomhouri: jom0 shows a large central fountain pool with jets; the scene's pool is small and off to one side.
- No inscription errors could be judged at this resolution.

**KEEP**
1. The hero-night composition: glowing gold iwan, pink-lit niche and wet reflections match c5.
2. The Quds court massing: gold dome on an octagonal arcade before the iwan matches qud3.
3. Carpet runs and pilgrim crowding in the hero court and Azadi.

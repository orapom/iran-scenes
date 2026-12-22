<!-- pass 8, fable, 2026-12-22 13:24 -->

**Review of pass 8 (looked only; nothing changed or run).** Refs opened: c1, c5, c14, air5, jom2, jom6, qud1, cei1, cei4, zar3, zar5, mashhad-…-2020. I did not open PLAN.md, so plan dimensions are unchecked.

## SCORE

| Area | Realism | Accuracy |
|---|---|---|
| Hero court | 5 | 6.5 |
| Other courts | 4 | 5.5 |
| Interiors | 3.5 | 4.5 |
| Air | 3.5 | 6 |
| Night | 4 | 5 |

## Findings

1. **Mirror work reads as grey TV static** (all rv3 mirror frames). cei1 shows faceted pieces, mostly dark, with a few blown-out glints and chandelier reflections. Fix: faceted normal map with per-facet random tilt, high metalness, dark base, sparkle from an env map of the chandeliers, bloom. Confidence: high.

2. **Interiors are evenly full-bright** (rv3). cei1 and zar5 show pools of chandelier light, dark upper vaults and a green glow inside the zarih. Fix: light falloff per chandelier, darkened vault AO, emissive bulbs with bloom, green spill on nearby faces. High.

3. **Night is day with a dark sky** (rv4 hero, azadi, goharshad, razavi). In c5 the gold iwan and dome are blown-out floodlit, light pools on wet paving, the sky is black, people are lit warm. The scene has even ambient light, uniform white niche "cards", pure-black people and blue clouds. Fix: local floodlights with falloff, bloom on gold, a darker sky, warm bounce on figures, and extend the hero reflection to all courts. High.

4. **Tile is one small geometric repeat everywhere** (rv1 hero, azadi-iwan; rv2 razavi-iwan, abbasi). c14, jom6 and cei4 show large floral arabesque spandrels, gold medallions, and turquoise/yellow panels that differ per bay. Fix: 4–6 spandrel and panel designs per court, a larger motif scale, and a per-court palette (Jomhouri is far more turquoise and yellow). High.

5. **Paving is flat matte white, blown out by day** (rv2 quds, razavi). mashhad-2020 and c5 show polished stone that mirrors the facades, with dark marble bands and visible joints. Fix: a planar or SSR reflection at about 20–30% by day, a lower albedo, and joints. High.

6. **Quds kiosk is wrong** (rv2 quds-kiosk, rv4). qud1 shows round arches on slender white marble columns, a low arcade, a lozenge-tile drum and a glinting gold dome. The scene has loose slab screens in front, a too-tall green dotted wall, and an untextured orange dome at night. Fix: rebuild the arcade as columns with arches, lower the wall, and add a gold-plate grid with specular. High.

7. **Gold has no plate grid or sky reflection** (rv1 hero dome, saqqakhaneh). c14 shows a brick-like gilded tile grid and a hot specular. c1 shows the saqqakhaneh roof as a smaller ribbed cap above a deep muqarnas cornice; the scene's is broad and smooth. Fix: grid normal map, env reflection, and a narrower roof with a deeper cornice. Medium-high.

8. **Air view: roofs are bare beige slabs and the city is uniform boxes** (rv1 air, roofs). air5 shows cluttered grey and brick roofs, skylights, tiled minarets with blue-and-white lozenges, and towers and cranes of varied height. The scene's Goharshad minarets are dull grey. Fix: roof clutter and colour variation, tiled minaret shafts, and varied height and haze in the city. Medium-high.

9. **Jomhouri carpet medallions are metres wide and the light strings too few** (rv2 jomhouri). jom6 shows dozens of parallel catenaries and small-patterned pinkish carpets. Fix: shrink the carpet repeat about 4× and triple the strings. Medium.

10. **The sun is a hard white disc, and arcades lack contact shadow** (rv1, rv2). Fix: a glow without a disc edge, and AO in niches and under eaves. Medium.

## FACTS

None found with a source in hand. Unverified: the Goharshad minaret caps look too bulbous compared with air5.

## KEEP

- Hero composition: the dome, minaret, iwan and saqqakhaneh massing match c1.
- The wet-paving reflection in hero-night.
- The Razavi lamp trees, and the Jomhouri string lights at night.

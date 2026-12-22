# Arg of Karim Khan — visual fidelity review

**Overall assessment: 6/10 for architectural fidelity, 4/10 for photorealism.**

The model is immediately recognizable as the Arg of Karim Khan. Its overall proportions, architectural organization and major decorative features are substantially correct. The biggest problem is that it looks like a newly constructed replica in an empty architectural visualization.

The real citadel has considerably more visual weight, irregularity, material variation and evidence of age.

I checked the architectural documentation, available photographic descriptions and the scene implementation. Full-resolution external reference photographs were inaccessible during this review, so exact ornamental counts, the amount of lean and some restoration details remain estimates. The recommendations below distinguish those from documented architectural features.

## 1. Street view — leaning southeast tower

**Fidelity: 6.5/10**

### What matches reality

- The massive, slightly tapering circular tower projecting beyond both curtain walls.
- The four principal zones of geometric brick ornamentation.
- The transition from a stone foundation to baked brick.
- The relatively plain upper parapet, pointed openings and stepped crenellations.
- The long, largely uninterrupted entrance wall and comparatively small entrance.
- The basic tower-to-wall height relationship. The documented dimensions are approximately 15 m and 12 m respectively. [Encyclopaedia Iranica](https://www.iranicaonline.org/articles/arg-e-karim-khan/)

### Differences, most important first

| Priority | Problem | Concrete correction |
|---|---|---|
| 1 | **The famous lean is barely perceptible.** The tower initially reads as vertical with a tapered profile. | The implementation already applies 5.1° of rotation. First change the camera azimuth to expose more of that displacement. Lower the camera from 3.15 m to approximately 1.65–1.8 m. Preserve the taper and evaluate the silhouette before increasing the actual angle. |
| 2 | **The brickwork looks digitally manufactured.** Every course is remarkably straight, sharp and consistent. | Introduce small variations in brick height, horizontal alignment, joint thickness and face depth. Add chipped corners and occasional replacement bricks. Maintain coherent courses. |
| 3 | **The ornamental bands look like a printed black-and-tan pattern.** The dark recesses are too uniformly black and precisely rectangular. | Give the patterned bricks genuine relief. Use approximately 20–50 mm of depth variation as a starting point, with exposed reveals, contact shadows and ordinary brick-coloured recessed faces. |
| 4 | **The wall colour is too uniformly golden-brown.** The noise produces cloudy stains rather than patches of historic masonry. | Shift toward dusty buff, muted ochre, pale biscuit and occasional reddish fired brick. Introduce localized areas of repointing, replacement brick and washed-out mortar following masonry boundaries. |
| 5 | **The stone plinth looks like modern concrete blockwork.** | Replace the regular rectangular running bond with substantially rougher, more square-cut stone faces, uneven joints, irregular edges and grey-beige mineral variation. |
| 6 | **The parapet is too perfect.** Every tooth has the same silhouette and pristine edges. | Introduce subtle height variation, mortar erosion, rounded corners and occasional repaired teeth. Deepen the small embrasure reveals. |
| 7 | **The plaza feels deserted and disproportionately clean.** | Add pedestrian-scale lamps, benches, people, street furniture, peripheral mature trees and glimpses of surrounding buildings. Use cooler, dustier paving with much less obvious texture repetition. |

The tower should feel like a heavy, settled mass whose brick courses have moved with it. The junction between the leaning tower and the straight wall also needs visible repair work.

[Photographic reference — southeastern tower and brickwork details](https://blog.quintinlake.com/2010/08/08/arg-of-karim-khan-photographs-of-iranian-architecture-part-1/)

## 2. Entrance gate and tile panel

**Fidelity: 5.5/10**

### What matches reality

- The relatively understated entrance within an enormous defensive wall.
- The rectangular glazed tile composition above the doorway.
- The recognizable subject of Rostam fighting the White Div.
- The pale stone surround, pointed arch and heavy wooden entrance.
- The Qajar-era pictorial tilework is correctly distinguished from the surrounding brick architecture. [Architectural description](https://www.iranicaonline.org/articles/arg-e-karim-khan/)

### Differences, most important first

1. **The tile painting is much too cartoon-like.** This is the weakest individual architectural detail in the model. The figures look like a simplified children's illustration. The real panel has the character of traditional Persian figurative tile painting.

   - Reproduce the actual composition from a rectified reference photograph or a careful high-resolution tracing.
   - Rework Rostam's facial features, clothing, weapon, anatomy, the demon, horse and surrounding decorative elements.
   - Increase the complexity of the floral borders and painted outlines.
   - Use a dedicated 2048 × 2560 or larger texture.

2. **The tile surface lacks ceramic character.** It currently resembles a matte printed sign.
   - Model individual tile divisions with narrow, imperfect grout lines.
   - Add glaze reflections, subtle variations in tile orientation and localized discoloration.
   - Start with roughness around 0.20–0.35 instead of the existing 0.53.

3. **The entrance surround looks assembled from generic stone blocks.**
   - Reconstruct the arch profile and depth from the entrance photograph.
   - Give the stone jambs larger, individually shaped pieces, worn edges and differentiated lintel treatment.
   - Add substantial shadow inside the arch recess.

4. **The doorway lacks visual weight.**
   - Add distinct vertical wooden planks, iron straps, rivets, hinges and worn lower edges.
   - Darken the passage and improve bounced light from both ends.
   - Verify the sightline through the entrance vestibule. The direct view into the garden currently feels overly open.

5. **The surrounding wall is too mechanically consistent.** Break up the continuous running bond with localized reconstruction patches, small holes, weathered mortar and slight surface displacement.

**Do not enlarge the gate dramatically.** Its subordinate scale relative to the defensive wall is an important characteristic of this building.

References: [Entrance photograph](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_02.jpg) · [Tile painting detail](https://commons.wikimedia.org/wiki/File:Arg_of_Karim_Khan,_Shiraz_03.jpg)

## 3. Courtyard garden and water channel

**Fidelity: 5/10**

### What matches reality

- The strong axial composition of a Persian residential garden.
- The long water channel leading toward the western iwan.
- The citrus orchard on both sides.
- The flowerpots, low planting borders and paved paths.
- The paired columns, decorated rear elevation and windcatcher.
- The basic garden layout and channel proportions are worth preserving.

[Courtyard reference — citrus trees, channel and windcatcher](https://commons.wikimedia.org/wiki/File:Central_Pool_(9081889424).jpg)

### Differences, most important first

1. **The trees are the biggest realism failure in this view.**

   The foliage reads as intersecting green planes. There are conspicuous vertical seams, circular silhouettes, flat patches and identical branching structures.

   - Replace the large central crossed foliage cards with smaller, independently oriented branch clusters.
   - Create 6–10 distinct citrus tree forms.
   - Use crooked grey-brown trunks, irregular forks and visible secondary branches.
   - Introduce gaps through the canopy and variation in crown density.
   - Add small glossy leaves with dark olive interiors and lighter new growth.
   - Include sparse bitter oranges where seasonally appropriate.

2. **The water looks like painted green plastic.**

   - Implement planar reflections of the trees, architecture and sky.
   - Use Fresnel reflection, slight transparency and a visible basin floor.
   - Replace the horizontal texture streaks with two subtle animated ripple normal maps.
   - Shift toward turquoise, blue-green and reflected sky colours.
   - Add small disturbance rings around operating fountain outlets.
   - Remove the large white synthetic highlight unless justified by the sun direction.

3. **The western iwan is visually lost.** The garden should terminate in a legible architectural focal point.
   - Increase the perceived depth of the shaded portico.
   - Improve the stone column shafts and capitals, painted plaster, recessed niches and coloured window details.
   - Give the windcatcher deeper, darker openings and more convincing internal divisions.

4. **The flowerpots look like identical floating cones.** Several appear to intersect the channel edging.
   - Give them a flat foot, curved terracotta body, rolled lip and visible soil.
   - Snap every pot base to the walkway elevation.
   - Vary diameter, rotation, flowering density and weathering.

5. **The vegetation colour is excessively green.** Desaturate foliage by roughly 15–25% as a first pass. Add more variation between olive, yellow-green, dusty green and deep shadow.

6. **The orchard floor is too uniformly grassy.** Introduce exposed earth around trunks, irrigation boundaries, fallen leaves and irregular grass coverage.

7. **The shadows are unnaturally solid.** Improve alpha-tested foliage shadows and allow scattered sunlight through the canopy. Add indirect illumination beneath the trees.

The courtyard should feel like a shaded, mature Shirazi citrus garden. Currently it resembles a formal park populated with repeated game assets.

## 4. Leaning tower footing pit

**Fidelity: 4.5/10**

### What matches reality

- The localized depression exposing the footing of the southeast tower.
- The asymmetrical relationship between the leaning structure and the horizontal plaza.
- The continuation of the foundation below the surrounding pavement.
- The curved retaining edge.

The exposed foundation and signs of repair are particularly important to the identity of this corner. [Historical photographic account](https://fourmilab.net/images/eclipse99/iranimages.html)

### Differences, most important first

1. **The foundation masonry is much too regular.** This is especially damaging at this viewing distance. The real lower masonry is described as rough-hewn Shirazi stone, whereas the render shows perfectly calibrated rectangular blocks.

   In `surfaces.js`, the current ashlar generation uses nine columns and sixteen rows per texture repeat. Replace this regular lattice with individually shaped stone faces, variable widths, uneven mortar and substantially more surface relief.

2. **The pit resembles a decorative circular planter.** The smooth curve, immaculate coping and regular retaining wall give it a newly manufactured appearance.

   - Preserve the traced general footprint.
   - Break the coping into individual pieces.
   - Introduce irregular outer retaining masonry, eroded joints and chipped edges.
   - Make the transition at the ends of the excavation more structurally convincing.
   - Ensure the access steps are visible from an appropriate viewing angle.

3. **The pit is insufficiently legible from this camera.** Most of the excavated area is hidden behind the tower.

   Move the camera several metres toward the widest part of the crescent and raise the downward viewing angle. Verify the existing 0.83 m depth against references before changing it.

4. **The pavement-to-tower intersection looks geometrically cut.** At the right edge, the foundation appears to emerge directly through the paving.
   - Introduce a proper junction between the paving, coping and footing.
   - Add contact shadows, accumulated dust and narrow dark joints.

5. **The vulnerable lower brick courses are too clean.**
   - Add irregular moisture staining, salt deposits, darker replacement bricks and localized repointing.
   - Concentrate deterioration near the stone-to-brick transition and the excavation.
   - Avoid a continuous procedural brown stripe.

6. **The lighting is too flat.** The exposed trench needs noticeably stronger occlusion and darker corners, with warm light reflected from the adjacent masonry.

This should look like an exposed historic foundation with a complicated repair history.

## 5. Aerial overview

**Fidelity: 5/10 overall, 7/10 for the principal architectural layout**

### What matches reality

- The rectangular enclosure and four projecting corner towers.
- The courtyard's proportions and surrounding residential wings.
- The central water axis and divided orchard beds.
- The three principal iwans.
- The southeast bathhouse roof forms.
- The relatively low roofscape surrounding the garden.

The documented external dimensions of 124.8 × 93.6 m and internal dimensions of 93.6 × 72.8 m support the broad layout. [Encyclopaedia Iranica](https://www.iranicaonline.org/articles/arg-e-karim-khan/)

### Differences, most important first

1. **The surrounding city is completely missing.** This is the single most damaging problem in the aerial view.

   The Arg occupies an urban block in central Shiraz. Here it appears to sit on an infinite tiled desert.

   - Replace the 1,400 m repeating paving plane with an urban environment.
   - Model the actual neighbouring street and plaza footprints.
   - Add simplified surrounding building masses, flat roofs, shops and rooftop equipment.
   - Extend streets beyond the visible intersections.
   - Add vehicles, pavement edges, street trees, lamps and pedestrians.
   - Use distant low-detail city geometry and atmospheric haze.

2. **The roofs look too flat, clean and uniform.**
   - Introduce localized height changes, parapets, drainage details, repaired roof surfaces, roof access openings and weathering.
   - Give the bathhouse cupolas better-defined construction and skylight details.
   - Add subtle dust accumulation and streaking.

3. **The pale blue roof covers are excessively conspicuous.** They read like repeated modern solar panels.
   - Retain covers supported by contemporary photographic evidence.
   - Reduce saturation and reflectivity.
   - Improve framing, supports, corrugation and differences in weathering.

4. **The four towers look too interchangeable.** Differentiate their weathering, repair areas, top surfaces and parapet condition. Preserve the distinctive displacement of the southeast tower.

5. **The orchard resembles a mathematical grid of identical spheres.** Preserve the planting grid while varying canopy size, overlap, density and occasional gaps.

6. **The external flowerbeds look like miniature landscaping assets.** Add realistic edging, mature vegetation, variation in density and the surrounding pedestrian infrastructure.

7. **The atmospheric perspective washes out the building prematurely.** The aerial camera sits sufficiently far away that the current fog settings noticeably desaturate even the citadel itself. Increase the fog start distance for this view and reserve stronger haze for the urban background.

8. **The composition clips the nearest tower.** Pull back approximately 10–15% and centre the enclosure with enough space to read its relationship to the streets.

## 6. Street view at night

**Fidelity: 5.5/10**

### What matches reality

- Warm architectural illumination against a dark sky.
- Ground-level uplighting along the defensive walls.
- The strong contrast between illuminated brick and shadowed surroundings.
- The visibility of the geometric tower decoration after dark.

[Photographic reference — illuminated citadel](https://indico.global/event/6642/contributions/54575/attachments/27687/47880/Kayanikhoo.pdf#page=20)

### Differences, most important first

1. **The lighting looks mathematically generated.** Every beam is identical, equally spaced, equally bright and perfectly symmetrical.

   The existing shader uses a fixed 7.4 m spacing and repeated exponential falloff. Replace it with individually positioned fixtures or a baked illumination texture.

   - Vary intensity by approximately 10–20%.
   - Vary beam width and aiming direction.
   - Introduce occasional overlapping pools of light.
   - Account for occlusion by projecting masonry.
   - Give the tower a separate lighting arrangement.

2. **The entire building is too orange.**
   - Start with warm-white lighting around 2700–3200 K.
   - Retain pale yellow highlights and more neutral stone colours.
   - Introduce cool ambient fill in shadowed areas.
   - Avoid multiplying every material by the same saturated sodium tint.

3. **The sky is inappropriate for central Shiraz.** It resembles an isolated desert observatory.
   - Remove approximately 95% of the visible stars.
   - Add urban skyglow and low-altitude atmospheric haze.
   - Reduce the moon's apparent diameter substantially. At this field of view, a realistic moon should occupy roughly 16 pixels vertically, compared with approximately 80 pixels here.
   - Remove the permanent large halo and screen-fixed placement.

4. **The plaza is far too dark and empty.** Add illumination from surrounding streets, pedestrian lamps and nearby buildings. Include people and soft, grounded shadows.

5. **The tower ornament does not respond sufficiently to grazing light.** Actual recessed and projecting brickwork would create much stronger directional variation. Use geometry or relief mapping that responds to the individual uplights.

6. **The entrance needs its own lighting treatment.** Introduce a restrained, slightly more neutral light on the tilework, with a warmer illuminated passage and darker door leaves.

7. **The light sources have no physical presence.** Add recessed or surface-mounted fixtures corresponding to the visible light pools, with subtle bloom limited to the brightest sources.

## TOP 5 FIXES

Ranked by overall visual improvement across the six views.

| Rank | Fix | Main implementation files | Impact |
|---|---|---|---|
| **1** | Rebuild the masonry materials. Rough-hewn foundation stones, irregular fired bricks, genuine ornamental relief, localized repairs and weathering. | `surfaces.js`, `assembly.js`, `sculta/build.mjs` | Very high |
| **2** | Build the surrounding urban Shiraz environment. Replace the infinite paving, disconnected roads and empty plaza with contextual geometry and human-scale details. | `arg-karim-khan.js`, `sculta/square.mjs`, `garden.js` | Very high |
| **3** | Rework the default camera and southeast tower presentation. Make the existing lean unmistakable, improve the exposed footing and repair the wall junction. | `arg-karim-khan.js`, `footing-layout.js`, `sculta/footing.mjs` | Very high |
| **4** | Replace the courtyard vegetation and water rendering. Natural citrus branching, smaller foliage clusters, convincing reflections and properly grounded flowerpots. | `garden.js`, `surfaces.js`, `sculta/water.mjs` | High |
| **5** | Rebuild daylight and nighttime illumination. World-space sun, realistic sky, softer indirect light, individual architectural uplights and urban ambient illumination. | `arg-karim-khan.js`, `surfaces.js`, shared sky renderer | High |

**Immediate next priority:** Replace the simplified Rostam tile illustration with a faithful reproduction. It deserves dedicated attention because it is the principal identifying feature of the entrance.

The underlying architectural model is worth keeping. Most of the improvement should come from material construction, photographic camera matching, environmental context and lighting.
# Arg-e Karim Khan, realism pass 1: report

Touched only `src/scenes/arg-karim-khan.js` and `src/scenes/arg-karim-khan/**`. Sculta geometry rebuilt with
`node src/scenes/arg-karim-khan/sculta/build.mjs` (pots, footing). Nothing committed. Served on port **8141**
(8131 was already taken by another session's `dist-people` server; I left it alone).

## Per item

1. **Masonry** (`surfaces.js`)
   - Tower ornament: the recessed bricks are now the same buff brick as the rest. They read only through relief: a
     strong normal map (set back about a brick's depth) and a shadow on the upper part of each recess with a lit sill.
     Subtle from afar, crisp up close.
   - Wall and tower brick: dusty buff, pale biscuit and muted ochre, with about 5% reddish and 3% dark over-fired bricks.
     Course heights vary slightly, joint widths vary per brick, and some arrises are worn. Pale lime mortar. The cloudy
     stain noise on brick and tower is gone. Repairs are now drawn brick by brick in the shader (patches of replaced or
     paler bricks that follow the courses). The rising-damp band on the southeast tower also breaks up per brick.
   - Stone plinth (ashlar) and footing (rubble): a new generator with courses of differing height, stones of differing
     length (0.35–0.9 m ashlar, 0.26–0.7 m rubble), thin uneven joints, rounded and chipped arrises, per-stone tilt and
     bulge in the normal map, and grey-beige variation.
2. **Courtyard garden** (`garden.js`, `courtyard-layout.js`, `sculta/water.mjs`, `surfaces.js`)
   - Bitter orange trees 2.2–4.6 m tall, with crowns well below the cornice. Short crooked grey-brown trunks fork low
     into 3–4 limbs. Crowns are 56–80 small crossed sprays (never seen edge-on) round a dark core, with holes. Colours are
     desaturated dark olive with lighter tips. About 12% of grid positions are empty and some trees are young. There are
     oranges on most trees (instanced) and bare-earth basins round the trunks. The orchard floor is patchy dusty grass
     worn to earth.
   - Water: a new material. Dark turquoise, a pale stone bottom showing near the channel rims, sky reflection with a
     Fresnel term (sky colour from the palette, so it darkens at night), slowly scrolling ripple normals. The streak map
     is gone.
   - Pots: a new profile (flat foot, swelling body, rolled lip). They moved from 0.218 m to 0.33 m off the channel rim
     so they no longer cut into the edging. They stand on the walk.
3. **Lean and footing**: I could not open reference photos to measure the lean, so I kept the existing 5.1° (the
   previous pass's estimate from photos) and changed the camera instead. The street view now stands east of the
   southeast tower, eye height 1.7 m, looking west along the entrance front: `[-50,1.7,100] → [-31,7.4,58]`, fov 51.
   The southward lean then shows in profile, and the gate and panel stay in frame. On a phone it aims at the tower.
   Footing pit: the coping is now about 30 separate stones of unequal length with open joints, some broken short or
   sunk and two missing. The inner retaining face bulges and steps stone by stone. The pit bed is darker rubble, and
   the pit darkens with depth and towards its ends. The footing camera is unchanged: an eye-height camera cannot see
   into the 0.83 m trench.
4. **City** (`city.js`, new `city-streets.js`)
   - Real streets from OpenStreetMap, projected into the fort's frame. I fitted the fort's axes to the mapped outline:
     local north at 39.6°, local east at 129.6° true; the README said 142°, now corrected. This puts Hejrat Street on
     the existing west street, Karimkhan Zand Boulevard along the south (beyond the leaning tower), Municipality Square
     at the southwest corner and Vakil Square to the southeast. The citadel's square was trimmed on the south (x from
     −100 to −86) so the boulevard fits.
   - Asphalt ribbons, kerbs on longer runs, and 1–5 storey flat-roofed blocks set back 9.5 m from the streets and
     turned to face them. Some lots are split, many have roof tanks, and blocks south of the boulevard round the bazaar
     stay at 1–2 storeys. Lots are 15 m apart. Facades use a window texture with windows lit at night. About 600 street
     trees and lamps along the streets, all instanced. The buildings are one merged mesh and cast no shadows.
   - The endless beige plane is replaced by a pavement ring round the square. Fog now follows the camera
     (near = distance + 50 m, far = + 640 m), so the fort stays clear in the aerial view while the city hazes. The aerial
     view is pulled back about 12%.
5. **Night** (`surfaces.js` shader): each flood fixture is jittered in position (±1.1 m), power (±18%) and beam width
   (±20%). Towers get their own ring of four lights. The colour is warm white (about 3000 K) instead of sodium orange.
   The gate has its own soft passage light, and the tile panel its own neutral light. Lamp heads and some city windows
   glow.
6. **Tile panel** (`mural.js`, redrawn): Rostam in a tiger-skin coat, mail sleeves, a domed helmet with plume and a
   black beard, kneeling on the fallen spotted White Div (horns, tusks, open mouth). He grips the Div's horn and raises
   a dagger. Rakhsh is tethered behind, with the cave of the Div at the right, a cypress, flowers, clouds, and a cobalt
   border with a yellow scroll of blossoms. Painted over 16 × 20 tiles with grout lines, small firing and glaze
   differences, pinholes, and a normal map that tips each tile. Roughness is 0.3.
   - Limit: this is my own drawing in the panel's manner, not a tracing of the real composition (no rectified photo was
     available to me). It is closer in style than before but still simpler than the real painting.
7. **404 on load**: the failing request is `/favicon.ico`. No page in the site declares an icon, so every scene has
   this 404; it is not specific to this scene. Adding an icon link from the scene module does not help, because the
   browser asks before the module runs (tried, then reverted). **Not fixed**: the fix is one line in the shared page
   template in `tools/build.mjs`, `<link rel="icon" href="data:,">` in `<head>`, which is outside the files I was
   allowed to touch.
8. **Frame time**: see the table. No dedicated optimisation was needed beyond keeping the new work cheap: the city is
   one merged mesh plus four instanced meshes with no shadows, oranges are instanced, and textures are moderate. The
   profiler shows that hidden interior meshes (chalk, gilt, arabesque, water) still cost about 0.5–1.2 ms in the gate
   view through overdraw. Hiding the rooms when the camera is outside them would be the next saving.

## Frame ms at 2560×1600 (headless Chrome, Metal)

The machine was heavily shared during this pass (load average 5–24; other sessions' Chrome GPU processes running), so
single readings swung 2×. "Before" is from `shot.mjs` at the start (one run, 20 frames); the task brief gives about
9 ms. "After" is the lowest of two steady-state runs (30 warm-up frames, then the median of 7 × 10 frames).

| View | Before (shot.mjs, start) | After (steady state, best run) | After (shot.mjs, final shots) |
| --- | --- | --- | --- |
| street | 6.17 | 4.19 | 5.00 |
| gate | 6.99 | 5.05 | 8.10 |
| garden | 5.78 | 5.68 | 7.55 |
| footing | 6.24 | 5.82 | 12.72 (load spike) |
| aerial | 7.11 | 6.47 | 8.47 |
| street, night | n/a | 6.35 | 8.35 |
| street, phone 375×812 | n/a | n/a | 4.33 |

Aerial is slightly over 6 ms with the city in view. These numbers need a re-measure on an idle machine before anyone
relies on them.

## Not done / open

- Favicon 404 (see 7): needs the shared template.
- Lean angle not checked against photos; the existing 5.1° is kept.
- The panel is an interpretation, not a faithful tracing.
- No people, cars or benches in the plaza (beyond the brief).
- A `?debug=1` hook `window.__argScene` was added for profiling meshes.

## Final shots (in this folder)

`street-day.jpg`, `gate-day.jpg`, `garden-day.jpg`, `footing-day.jpg`, `aerial-day.jpg`, `street-night.jpg`,
`street-phone.jpg`, plus `gate-night.jpg` and `garden-night.jpg`.

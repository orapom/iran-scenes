# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:07 pass 2 start: read TASK, REVIEW, brief, pass-1 log
20:09 refs3:       49 photos — itto travel site 22, irandoostan travel 4, pbase photo gallery 15, 35awards photo site 2 (aerial day+night), visitiran tourism 2, Wikimedia Commons 4 (so 45 of 49 not Commons)
20:10 best refs: day = itto-ghaleye-falakolaflak-khoramabad (park below the entrance side, = wm-960px-Falakolaflak), night = itto-night-view-falakol-aflaak-castle-khoramabad; plan from a35-1 (aerial, same side) + itto-falakolaflak-shapurkhast-citadel. Measured: big tower lower tier h/w 0.51, upper tier base = 0.77 x lower tier, upper tier top/base 0.83, whole tower h/w ~1.06; colours day castle lit #886948 shade #7a5b3b, stone base #715d41, ivy #464826, rock #9f8f5a; night walls #823e0a..#974808, hot spots #f2d543, crowns #4b1b06
20:10 baseline p0: day 5.38 ms, night 5.86 ms (2560x1600), phone 2.4/2.6 ms, start-up ~1.4-1.7 s. 10 biggest differences, worst first:
  1. slope plants are round balls on a flat green sheet (REVIEW 1): real = ivy carpet hugging the ground and draping the wall, creeping junipers, shrubs with stems, dry grass, pines with trunks
  2. slope reads as a gentle lawn: real = steep, grey conglomerate outcrops with ledges, earth, a path; boulders are smooth pillows (REVIEW 2)
  3. retaining wall reads as a paved road: real = a vertical wall of coursed rectangular blocks with a coping, ivy over it (REVIEW 2)
  4. castle colour too bright/saturated orange (#b8925a vs #886948), uniform: real is browner, darker bands, greyer stone base
  5. walls too clean: no stains, repairs, erosion, uneven courses; merlons perfect and identical (REVIEW 3)
  6. tower taper too weak: big tower upper tier 7.9->7.3 (real ~7.9->6.6) and too tall; drums read as cylinders
  7. light: front faces flat/in shade, sun on screen disagrees with key light (REVIEW 6): need key from the left, main tower side-lit
  8. night: foreground black, no lamp pools; castle evenly gold (REVIEW 5): real = deep orange-brown with yellow hot spots at the foot and at the tier step, darker crowns
  9. no setting: no city edge, no Zagros ridges (REVIEW 4)
 10. conglomerate knob with the cave at lower right missing in frame; foreground park edge (pines left, lamp posts) thin
20:24 castle: drums tapered to the measured ratios (big tower upper tier 8.1->6.7 over a 10.8->10.05 lower tier, h 25), irregular merlons (size, lean, ~9% worn down, a few gone), floodlight brackets on the crowns, per-pixel weathering shader (rain streaks, damp patches, lime runs, square repair patches), browner brick with dark harder-fired bands, greyer rubble base; NE corner tower + return wall added (the front no longer stops in mid-air)
20:24 slope: new veg.js (one merged card mesh + stems): ivy mats tilted to the viewer below the ramp wall, ivy curtains over the wall, creeping junipers, shrubs on visible stems with flower beds, grass tufts, whorled Eldar pines, cypresses, broadleaf trees with limbs; rocks.js: faceted, bedded rock (plane cuts + ledges), conglomerate knob with its cave at the right; ramp wall now coursed pitched blocks with stains (blockTextures)
20:24 light/setting/night: key from the left, harder (hemi .75, key 3.1); Zagros ridges as two hazy rings with spurs and gullies (rising to the right like Makhmal Kuh), town blocks; night floods shorter reach and varied, deeper orange, hot spots at the drums' feet and on the big tower's step, brighter path lamps, moonlit foreground
20:24 measured (alone, 2560x1600 headless): day 6.48 ms, night 5.28 ms; phone 1.97 / 2.32 ms; start-up ~1.05 s (build 634 ms: textures 260, shadow+lamp bake 134); 94k cards, 448k tris; console: only the favicon 404
20:25 fresh-eyes pass (day/night, desktop/phone vs itto-ghaleye and itto-night-view): fixed the foreground juniper sprays repeating as flat fern shapes (fewer and smaller near the camera, ivy dominates), pale tree limbs (dark bark, double-sided), the tree card stack right in front of the camera (no trees within 35 m), the ridges hidden by fog/far plane and back-facing (fog far 7000, camera far 9000, normals flipped), the bedrock glowing at night (rocks only lit by the path lamps). Sun and moon fully in frame on desktop and phone.
20:25 final (alone, headless 2560x1600): day 6.33 ms, night 4.97 ms; phone 2.66 / 2.40 ms; start-up ~1.0 s (scene build ~0.63 s); console: favicon 404 only
  REVIEW points: 1 plants -> veg.js cards with stems/trunks, rooted; 2 slope -> faceted bedded rock, knob with cave, coursed block retaining wall with ivy spilling over; 3 walls -> weathering shader, dark bands, irregular merlons; 4 setting -> Zagros ridges beyond the right end, town blocks; 5 night -> lamp pools, varied floods, hot spots, darker crowns; 6 sun -> key from the left, harder light, drums side-lit
  still differs: the overcast sky of the reference (the engine's sky is clear); walls still a bit regular in texture up close (no individual eroded bricks or mortar loss in 3D); the ivy curtains on the ramp wall read as rows of blobs; the junipers are lighter and fewer than the real dark mounds; the town is barely visible from this low spot (only lights at night beyond the right end); the park foreground (gate piers, railings, kiosk) of the photo is not modelled; ridges are smooth hazy shapes without rock bands
DONE
```

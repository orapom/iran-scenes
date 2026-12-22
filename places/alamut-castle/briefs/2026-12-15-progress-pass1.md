# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:27 start: read briefs
20:32 refs: 128 images in refs/ — non-Commons 80 (Stanford gallery 25, pbase 24, alibaba.ir 14, digikala mag 7, snapptrip 5, twanight 2 night, + area maps), Commons 48 (+2 maps). Site plan: castle ruins are a narrow strip of walls/cisterns along the crest (c01,c27-29,pbase), shelter roofs + scaffolding over the NE high end.
20:32 classic view chosen: from Gazor Khan village / car park below the SW face (c09, c11, c23, c50, stan_014; night twan_night1). Rock = long tilted slab, blunt near-vertical (slightly overhanging) left end, crest ~level for first 45% then steps down and slopes ~22deg to the right; bedding ribs dip ~45deg down-right, deep vertical cracks, pitted honeycomb surface. Visible length:height ~3:1 (c09 680:230). Colour sunlit grey-mauve/pinkish beige (#a08a80..#b5a294), shade dark red-brown (#5a3f37). Foreground: cherry orchards (dense round green trees), tall poplars, dirt car park/road, pinkish-ochre badland hills left, grey-mauve high ridges behind (snow streaks). Night: dark rock silhouette under stars, warm sparse village lights, bare poplars.
20:40 first build: rock slab (relief grid, baked self-shadow), terrain, orchards, poplars, houses, crest ruins/roof/scaffold lines, night lamps. fixed black rock (colour NaN). frame 8.4 ms (preview), startup 1.7 s
20:43 pass1 built (rock relief rewritten: thick dipping beds, cross-cracks, joints; phone view from village slope with orchards). frame 10.8 ms desktop / 7.8 phone on preview, startup ~2.1 s
20:43 compare vs c23/c11/c09/c50 — 10 biggest differences, worst first:
  1 rock colour: uniform chocolate brown; real is mauve-grey/pinkish-beige in sun, paler rib backs, dark grooves (c23, c09)
  2 rock light: flat, low-contrast; real ribs show strong sun/shade modelling
  3 bed pattern on east half reads as a brick grid (cross-cracks on every bed); real beds are long rounded slabs, few cross-cracks
  4 west hill: smooth brown dome close in; real: bare pink/ochre badland with gullies, further off (c50); east hill bland khaki
  5 no far Alborz ridges visible
  6 crest: ruin walls float over dips on the east slope; railings too prominent
  7 west end: still a fairly straight vertical edge; real is a blunt, overhanging, knobbed cliff
  8 startup 2.1 s > 1.5 s budget (rock self-shadow bake ~0.4 s, terrain)
  9 foreground dirt plain and uniform, no road/car-park edge
 10 orchard: even bright green, near row trunks too regular
20:47 fixes 1-10: rock colour lifted to mauve-grey/pinkish with pale rib backs, darker grooves; key light up, ambient down (ribs modelled); cross-cracks only on ~1/3 of bed segments; west hills lowered, gullied, tiered hills and side-high Alborz ridges (low behind the crag, so sky over it as in photos); crest walls lowered/shortened, railings fainter; west end given an overhanging knobbed silhouette; startup work 1.77 s -> 1.05 s (half-res shadow march, coarser terrain grid, lighter far crowns); foreground dry grass tufts + small pebbles; scree + shrubs at the rock foot; village houses with painted tin roofs among the orchards; trees cleared from house plots
20:47 night: leaf sheen removed (roughness 1, back light off), moonlight raised a little, more and brighter lit windows and lamps in the village below the dark rock
20:47 final check (fresh eyes, day/night, desktop 1280x800 + phone 375x812): sun and moon fully in frame on both; no console errors (only the favicon 404). Frame on preview machine: day 8.6 ms desktop / 5.3 phone, night 8.4 / 5.2 (damavand ~8 there). Build work 1.05 s, page start-up ~1.4-1.6 s headless. Refs matched: c23, c11, c09, stan_014 (day), c50 (wider setting), twan_night1 (night).
20:47 still differs: east-half bed pattern still a little grid-like vs the real long rounded slabs; crest silhouette smoother than the real jagged knobs; right-hand hill is a plain khaki slope (real: terraced fields); houses are simple boxes (no doors, balconies, clutter); foreground car park has no cars/people; sun glare looks big through the 32° lens (engine); night village lights are few points without light pooling on the ground.
DONE
```

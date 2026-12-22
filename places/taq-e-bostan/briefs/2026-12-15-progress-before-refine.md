# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:27 start: read brief, task
20:29 refs1: 74 photos downloaded: itto travel site 54, history blog 12, pbase gallery 8 (0 Commons yet)
20:32 refs2: +8 Commons (incl. aerial wm-07 = site plan, night wm-08/09/10). Total 82: itto travel 54, history blog 12, pbase 8, Commons 8 (74 of 82 not Commons)
20:34 best refs: day = wm-01 (classic across the pond, sky upper right) + itto-taghe-bustan-kermanshah (sunlit, plane trees, reflection); night = itto-taqe-bostan-rock-reliefs-2021 (same view, blue hour) + itto-taq-bostan-kermanshah-2022 + wm-09 (close, lit iwans); plan = wm-07 (aerial: pond SE of the arches, plane trees left, slope + pines right).
  measured (wm-01, 12 px/m at the arches): big opening 7.7 w x 8.8 h (h/w 1.15; frontal pb photo 1.23), big frame 11.6 w x ~12.4 h with stepped merlons ~1.4 m, small opening 6.0 x 5.1, centres 9.8 m apart, small facade ~0.6 m forward of big; relief panel 5 x 4.2 incl. frame, centre 26 m right of big; plane trees 19 and 27 m left, ~24 m tall; foreground cliff ridge peaks above the arches ~40 m up and falls to the right; bg mountain upper right with sky above. Camera ~87 m from the arches.
  colours: cliff lit #d6bea2 / overcast #847162, shade #a59a94, left wall #666159, facade #ac998d, iwan inside #393431..#49494d, bg mountain #848489, grass #8fa55b/#4c5e41, tree #3d4632, water #48504b, dark reflections #142821; night: iwan inside #eb923c, small #fadb78, facade #edcba1, cliff #535480..#7e8ab6, water #1e2c52, arch reflection #dc8a57, panel cool white.
20:46 first build (cliff, iwans, pond mirror, trees, park): day 7.9 ms (2560x1600 headless), start-up 5.7 s. 10 biggest differences vs wm-01 / itto-taghe-bustan, worst first:
  1. massif behind is a flat bright grey wall (real: shaded grey mountain with strata, lower, sky above it on the right)
  2. cliff too brown and scribbly: many small saw-tooth gullies and pocks (real: pale grey-beige, broad smooth slabs, few big diagonal joints)
  3. big front reads as a dark box: face too dark, iwan interior too light, merlons not readable (real: pale carved front, dark interior, stepped merlons against a dark cut)
  4. arches too small in frame (opening 5.8% of width vs 7.2%): camera too far
  5. plane trees yellow-green, pale trunks, small sparse crowns (real: dark green, dense, ~1/3 of frame tall)
  6. huge flat grass clumps right in front of the lens
  7. walk and far bank a thin flat line (real: light paved band, grass strip, white stones)
  8. ridge on the right steps like stairs (real: a smooth falling ridge into a brown-green hill with pines)
  9. sun sits on the massif wall instead of open sky
 10. start-up 5.7 s (budget 1.5 s); frame 7.9 ms (budget ~6-8)
20:53 fixes 1-9: smoother paler cliff (bigger facets, few joints), shaded massif without fog, carved fronts lighter, iwans opened (rock pushed behind back walls), reliefs legible (height blur instead of canvas blur), darker denser plane trees, camera 84 m out, near tufts cleared; night: soft-edged light boxes, brighter moon; perf: coarse cliff in the mirror, mirror at 0.28 res. day ~6.5 ms, night ~8.8 ms
20:54 side-by-side pass 2 (x-day vs wm-01, x-night vs itto-...-2021). 10 biggest differences, worst first:
  1. near cliff fills the whole top: real ridge falls from top-left so the striated massif shows above it from the arches rightwards
  2. right third still rock with shelves: real is a brown-green hill with pines, a white wall and buildings on top
  3. cliff surface too smooth: real limestone is broken into many small blocky flakes and rubbly facets
  4. lamp reflections are round dots: real are long broken vertical streaks
  5. night rock too dark and a hard warm blob round the fronts: real rock reads grey-lavender, the big front bright with crisp merlons
  6. walk a thin line: real a wide pale band with an earth strip and white stones at the pond edge
  7. water by day too mirror-hard and green: real teal-grey, softer, sky-tinted
  8. plane trees' pale forked trunks; crowns sit low (real trunks dark, crowns tall above the arches)
  9. massif too smooth / low (real: strata, gullies, a sharp skyline)
 10. small iwan front plain and slightly too big vs the photo
20:58 pass 3: ridge lowered so the massif shows behind (stepped strata, rock-textured, unfogged), rock sinks under a grassy hill on the right with pines, elms, scrub and small cream buildings, finer second facet layer on the cliff, teal-grey water, night streaks, sun/moon higher (fully in sky on desktop and phone); perf: ground under the water culled, unseen near-bank cards dropped. day ~5.4 ms, night ~7.3-9.9 ms (headless timings noisy, other jobs running)
21:01 fresh-eyes pass (x-day vs itto-taghe-bustan + wm-01, x-night vs itto-...-2021, desktop + phone): fixed rock too grey-brown (cream limestone albedo, light more frontal so the carved fronts read cream like the rock), iwan interiors peach not orange (deeper amber floods), lamp reflections dots (long broken streaks), small iwan vault/back wall misaligned, big-front relief textures smaller for start-up.
21:01 final (headless 2560x1600, three runs each): day 5.3-5.6 ms, night 7.5-7.9 ms; phone 375x812: day ~4.3 ms, night ~4.4 ms; scene build 0.69 s (land 0.24, carved textures 0.37), page start-up ~1.3-1.8 s; console: only the favicon 404. Sun and moon fully in sky on desktop and phone.
  built: src/scenes/taq-e-bostan.js + taq-e-bostan/ (cliff.js land/cliff/pond hollow/massif, iwans.js carved fronts/vaults/reliefs/merlons/railings, tex.js limestone + carved relief height maps, light.js boxed night floods, water.js mirror pond, park.js trees/stones/lamps/visitors/geese/boat/hill buildings, trees.js + geo.js copied helpers)
  refs matched: day wm-01 and itto-taghe-bustan-kermanshah (classic across the pond), itto-taq-e-bostan-rock-relief (front proportions), pb-155456788 (frontal arch ratios), wm-07 aerial (plan); night itto-taqe-bostan-rock-reliefs-2021, itto-taq-bostan-kermanshah-2022, wm-09.
  still differs: the near cliff is broad facets and gullies, not the photos' dense rubble of small broken flakes; the massif is a smooth stratified wall without the real cliff bands; the plane trees are summer crowns of card clumps (blocky in the mirror) and their trunks fork too evenly; visitors are simple capsules; the walk reads as a thin band from this low spot; by night the sky is full night while the reference is blue hour, so the rock is darker than in that photo; the floods' spill on the rock beside the big front is a soft oval rather than the real crisp wash; the relief carvings are simplified figures (legible only up close).
DONE
```

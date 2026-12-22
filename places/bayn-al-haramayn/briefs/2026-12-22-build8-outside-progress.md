# OUTSIDE, second pass
20:39 started; copy of the scene's files as they were: backup-build8 (delete when published)
20:47 gate face and bays built; 20:50 dome, flag, mast plates, palms, ribs, phone; 20:54 walked; 21:00 last build (passes)
Files, in src/scenes/bayn-al-haramayn/: NEW shuhada.js, niche.js, husayn-tiles.js, flag.js, mast-sign.js. CHANGED gate.js, gate-sign.js, husayn-front.js, front-geo.js, front-tiles.js, plan.js, dome.js, plates.js, palm.js,
  plaza-plan.js, plaza-tex.js, rib.js, lamp.js, mats.js, floor-shader.js; ../bayn-al-haramayn.js (phone view only). Docs: NOTES, CHANGELOG, README. src/lib untouched.
1 BAB AL-SHUHADA (ho127, ho135, p04): piers, hollow niches, field 0.45 m back, vault 1.75 m deep, glass, ochre band, name band. «باب الشهداء» on the band and small in red on the sign: both read on photos. Behind the hall a painted
  view while the passage is hidden; the true passage and court from about 40 m. Canopy before it (p02, ho144): size assumed.
2 FRONT (p02, p04, ho37): recess measured again on p04 (NOTES). Parapet still flowers, drawn finer.
3 DOME: 0.29 m courses with whole plates; older dark top on the Husayn dome only. FLAG: «يا حسين», from p02 + p04, form from ho110.
4 PALMS (p24). 5 NIGHT (p32, p37). Mean brightness 0-255, live -> now: front 147 -> 133, tile band 155 -> 144, ribs 60 -> 63 (95th percentile 122 -> 160), palms 57 -> 68, floor 116 -> 115. Front still the brightest of the areas measured.
6 PLATES: 12 of 16 numbers read; 56, 58, 59, 62 left blank. This showed eight masts a side, so their spacing is now 21.7 m.
  PEOPLE: the library offers only the contact shadow, already on. No long shadows, no reflections: not done.
7 PHONE: closer (fov 44 -> 33), looking lower. Sun not touched.
GPU ms at 2560x1600, least / median: last build day 5.27/7.93 and 6.56/14.77, night 5.35/7.13 and 5.46/10.68 (load 52-62). Calmest run (load 23, gate and bays only, before dome, palms and ribs): day 5.0/5.18, night 5.44/5.52.
  Live version against this one in turn, three rounds, least (before the last small trim): day 6.96, 5.13, 5.65 against 5.08, 5.37, 5.62; night 8.46, 5.37, 5.35 against 5.63, 5.77, 5.54. Leaving out the disturbed first round, night is about 0.2-0.4 ms dearer.
  So 6 ms holds by the least times; by the median it is NOT proven for the last build. Measure on an idle machine before publishing.
WALK, keys: on the gate's axis plaza -> hall -> steps -> court -> and back out, no stop, right floor heights. A canopy leg stops a walker who runs straight into it.
CHECKED: day, night, phone day and night, DPR 1, Karama gate by day, part viewer for the new parts, no errors in the scene (one 404 in the part viewer run, not traced).
NOT CHECKED: walking Karama and Qadi al-Hajat again, landing after flight, phone walking, the other gates close up, phone and walk after the last trim (fewer fronds and glow dots). Codex not run on the result. Pedestrians near the front may walk through canopy legs and lockers.
FOR THE ORCHESTRATOR: the parapet can be read on p04 as Surat al-Fajr 89:11-30; the beginning is behind the screen (NOTES, front). Decide whether that is enough to write it.
  People library: long sun shadows and soft floor reflections would help every plaza scene.
Pictures: build/outside8-*.jpg (gate-day is from before the last corrections; phone, flag and gate from before the last trim). Servers stopped. Not committed, not published.
DONE

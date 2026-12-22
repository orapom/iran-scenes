05:25 four-pass chain set up (stage 1 log: 2026-12-22-stage1-progress.md; first build live as 8892f59)
05:48 P1 Codex: unavailable, still owed
05:48 P1 reviews: codex  | fable **SCORE: realism 3/10, accuracy 5/10.** Massing and plan are sound; su
05:49 P1 start: read brief, both guides, all scene code, PLAN, review (Fable; Codex unavailable)
05:50 P1 finding: the forward gold block of a08/a07/n13 (Oct 2023) is a printed cover on scaffolding (its frame, legs and side ropes show in a07, a08); p01 and a13 (Nov 2026, cover off) give the real front in one plane, middle 13.6 m, arch 8.2 m = 0.346 of the minaret spacing. TASK's "0.39, stands forward" is therefore not built. The drum is hidden because our camera stands 4 m lower than a08's: camera goes to y 23
06:07 P1 built and compared: tile sheets repainted at true motif scale (a11, a02, c08, c12), folded iwan vaults, upper rooms, balusters, gold front after a13, hood with 0.57 m cells, minaret gallery after e20, dome band, camera at a08's height; private build script .work/imam-ali-shrine/b.sh (other scenes stubbed). Next: stone, clock, gates in and out, side halls, court, roofs, mosque inside, north halls, Sahn Fatimah, then riwaq/rawda/zarih, night, perf, records
06:17 P1 built: clock tower, gates in and out, north halls, al-Ra's mosque inside, roofs, tents, Sahn Fatimah outside, side halls, carpets; interiors reworked; checking
06:38 P1 walk test: all 30 waypoints ok (streets, north halls, mosque, platform); walls with doors now cut in strips; interiors built after the first frames; night gold with hot spots; site map 175 areas, 171 built
06:50 P1 review shots before/after in .work/imam-ali-shrine/passes/1/; full site build passes; check-places 0 failures; walk test all ok. Frame under heavy load (load 115-130): set 9.3 ms, court 16.9, riwaq 7.8, rawda 18.3, air 7.4; build 2.3-4.1 s: over budget, for pass 4 on a quiet machine
06:50 P1 not committed; to publish: src/lib/shrine/ (ornament.js new; arch.js, gold.js, mirror.js, README.md) before or with the scene; src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/, places/imam-ali-shrine/
P1 complete
06:54 P1 PUBLISHED 644a402 Imam Ali Shrine, Najaf (pass 1): every part improved after two
06:54 P1 finished
07:41 P2 Codex: unavailable, still owed
07:41 P2 reviews: codex  | fable **SCORE: realism 4/10, accuracy 6/10**
08:34 P2 start: read brief, guide, Fable review, orchestrator review (Codex unavailable), code
08:35 P2 looked at the 16 before frames beside d11 d08 d09 e24 a13 e20 e12 a08 d05 d02 c01 e23 a02 c08 n05 n13; next: close crops, then gold, hood, tomb chamber, zarih, riwaq, clock, tile, night, city
08:36 P2 decided from close crops: e15 shows pale dials with black Roman numerals (the dark ones were wrong); d08/d09 show a slender gold vine column between two fluted silver ones at each corner of the zarih; a13 the hood as staggered half-round scoops with a bright faceted rim and a dark hollow; zarih built as in d08/d09 (gold crown uncovered), carpet as in d11
08:40 P2 built: hood as nine staggered tiers of scoops (hood.js + shared scallops.js), gold as polished sheets with own tilt under a bluer sky, onyx minaret feet; next: tomb chamber, zarih, chandeliers, riwaq
08:45 P2 built: tomb chamber (silvered glass that flashes, onyx dado in mouldings, carved doors under mirror muqarnas, cartouches, medallions, casements, wall lamps, grey-blue carpets), zarih after d08/e23/e24, fuller chandeliers, riwaq with mirroring floor and onyx shafts; next: clock tower, tile, shrine faces, gates, court, night, city, visitors
08:49 P2 built: clock tower (pale dials, scoop cornices, fringe, lanterns, loudspeakers), finer aged tile, latticed panels on the shrine's faces, twisted turquoise cables, tiled hoods with depth, side halls' cornice, courtyard furniture, mast lamps lighting the paving; next: visitors, night, city, platform, records
08:56 P2 checked the lesser rooms and gates against c10 c11 c15 b02 b12 a08 d01: plaster rooms flat and sun-struck, passage tile cartoon-like, key pattern wrong (b12 a lozenge net), northern iwan lacks its timber window wall; fixing
08:59 P2 walk test: all waypoints ok; costs trimmed (riwaq's mirror image only when standing in it, outdoor crowds hidden from the tomb chamber); final shots next
11:01 P2 resumed after a break: building and shooting every review view
11:03 P2 looked at all 16 views beside a08 a13 e12 d11 e24 d05 c01 a02 b10 n13; still wrong: checker patches on the gold front, green tint on the dome's crown, flat olive dado of the side halls, heavy blue lines and sun patches in the riwaq; fixing
11:05 P2 fixed: front sheets tilt less (no checkerboard), dome without green tint, veined marble dado on the side halls, thinner grey cames in the riwaqs, their small parts not drawn from across the court; sun leaked into the riwaq through the drum: closing
11:10 P2 built: green chandeliers after d11 (bronze dish, dark arms, lime cups), warmer glass in the tomb chamber, a shadow core in the shrine so no sun crosses its walls, brighter paving at night; walk start checked at noon and 06:28: clear and legible; checking the lesser rooms
11:14 P2 domed hall rebuilt in buff brick with a collar under its dome; all rooms, gates, roofs and Sahn Fatimah looked at; final frames, walk test and costs running
11:24 P2 checks: 16 review views without script errors, 30 of 30 waypoints ok, full site builds on origin/main, imam-reza-shrine and akbarieh-garden unchanged by the library's new options, check-places 0 failures
11:24 P2 still over budget under load 70-110: set 12.4 ms, court 7.9, riwaq 13.2, tomb chamber 9.8, air 7.6; build 2.5-3.0 s; set view back from 0.96 M to 0.65 M triangles
11:24 P2 not committed; to publish: src/lib/shrine/ (scallops.js new; env.js, gold.js, marble.js, mirror.js, README.md) before or with the scene; src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/, places/imam-ali-shrine/
P2 complete

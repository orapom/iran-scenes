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
11:28 P2 PUBLISHED ba2018f Imam Ali Shrine, Najaf (pass 2): every part improved after two
11:28 P2 finished
11:40 PAUSED by the owner after the pass 3 reviews, before its build; to go on: tmux new-session -d -s ali-night 'zsh .work/imam-ali-shrine/run-night.sh'
12:07 RESUMED by the owner: pass 3 from its reviews
12:33 owner: pass 3 starts without Codex, Codex from pass 4; seven passes
12:33 P3 Codex: unavailable, still owed
12:33 P3 reviews: codex  | fable **SCORE: realism 4/10, accuracy 6/10**
12:34 P3 Codex: unavailable, still owed
12:34 P3 reviews: codex  | fable **SCORE: realism 4/10, accuracy 6/10**
12:35 usage service unreadable: went by the stored value (26 % / 38 %)
12:36 P3 start: read brief, guide, Fable review (Codex unavailable), orchestrator review after pass 2, code
12:39 P3 looked at the before frames beside a13 e20 e15 e12 d11 d08 d02 e24 a08 a02 a11 a01 b10 c01 e04 n03. Found: the hood's cups bulge toward the court (ours are hollowed the other way); d08 does show the blue rosette on the corner walls (kept, drawn right); e24's gold posts stand in the foreground, not at the zarih; d11 solves the great chandelier to about 6.4-12.5 m high
12:46 P3 built: library cups.js (hanging cups), sheets of gold and girih strapwork of mirror in the shader, naskh.js (Amiri subset); hood as in a13; next: minaret corbel and band text, clock tower after e05/e15/c01, side halls, carpets, tomb chamber, riwaqs, south face, roofs, night
12:50 P3 built: minaret corbel and verse band, clock tower's tile after e05 with its two lines, dials, eaves, cupola; front's eave strip, thinner cable, crystal chandelier; next: side halls, carpets, tomb chamber, riwaqs, south face, roofs, city
12:51 P3 built: side halls, carpets, tomb chamber (four-centred arches, shield, rosette, fans, chandelier at d11's height), riwaqs (strapwork, cartouches, bases), south face after a11, roofs, masts; looked at 8 views day and night; next: small faults, then gates, halls, mosque, Sahn Fatimah
12:55 P3 looked at all 16 views before/after side by side, desktop and phone; 30 of 30 waypoints ok; fixing night hollows of the hood, brown enamel at night, iwan floor
13:01 P3 all gates, halls, rooms and Sahn Fatimah looked at beside c02 c10 c11 c15: Bab Muslim's street portal stood 1.7 m beside its passage (fixed, narrow as c15), Sahn Fatimah's paving lay under the street plane (fixed); records next
13:03 P3 checks: 30 of 30 waypoints ok, full site builds, check-places 0 failures, no script errors (one 404 in every shot, as before this pass, not traced), the library's earlier options give the same shaders as before
13:03 P3 GPU time at load 9-12: set 4.5 ms, iwan 6.3, court 4.3, tomb chamber 6.1, riwaq 8.4 (over budget); start-up about 3 s (over budget): for pass 4
13:03 P3 not committed; to publish: src/lib/shrine/ (cups.js, naskh.js new; arch.js, gold.js, mirror.js, README.md) before or with the scene; src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/, places/imam-ali-shrine/
P3 complete
13:09 usage service unreadable: went by the stored value (26 % / 38 %)
13:14 P3 PUBLISHED 4d0be01 Imam Ali Shrine, Najaf (pass 3): every part improved after two
13:14 P3 finished
13:18 usage service unreadable: went by the stored value (26 % / 38 %)
13:21 STOPPED for the deadline passed on by the orchestrator. Pass 3 is live (4d0be01, library 95748de). Pass 4: before frames taken, no reviews yet, no build started. To go on, only when the owner says so: tmux new-session -d -s ali-night 'zsh .work/imam-ali-shrine/run-night.sh', then turn the scheduled task imam-ali-shrine-resume on.
13:31 owner gave 20 minutes: a short pass by two builders (gold and minaret; mirrors and riwaq speed), logs in .work/imam-ali-shrine/short/
13:46 short pass PUBLISHED 424a5b2 and seen on the live page. STOPPED again: no runner, server or schedule is on. Pass 4 starts from new before frames when the owner says so (command in the 13:21 line).
13:47 20 more minutes until 14:06 (passed on by the orchestrator): second short pass, builders c (clock tower, city) and d (tomb chamber, chandeliers)
14:02 second short pass PUBLISHED 1a9fb5f and seen on the live page. STOPPED: no runner, server or schedule is on. Pass 4 starts from new before frames when the owner says so (command in the 13:21 line).
14:03 20 more minutes until 14:26 (passed on by the orchestrator): third short pass, builders e (parapet, gold front, tents) and f (riwaq shafts, lunettes)
14:20 third short pass PUBLISHED f6762af (live inside a86189e) and seen on the live page. STOPPED: no runner, server or schedule is on. Pass 4 starts from new before frames when the owner says so (command in the 13:21 line).
15:35 work until 15:55 (passed on by the orchestrator): fourth short pass, builders g (dome, city, corbel) and h (zarih, tomb chamber); Fable review short/rev/fable.md, Codex running
15:49 fourth short pass PUBLISHED baf8fad (live inside 70d8d8c) and seen on the live page. STOPPED: no runner, server or schedule is on. Next: the 'Left' list of that CHANGELOG entry (night values in briefs/2026-12-22-short4-build.md), then pass 4 from new before frames when the owner says so (command in the 13:21 line; ports 8225-8247 may be taken by other sessions, use a free one).
16:05 one hour until 17:04 (passed on by the orchestrator): round one, builders j (gold, night), k (iwan hood, cost), l (zarih, riwaq, cost), jobs and notes in .work/imam-ali-shrine/short/hour/
16:26 round one PUBLISHED a587738, live, walked in explore mode (riwaq, tomb chamber) without errors; round two running: builders m (gold of the iwan), n (cost, night light), o (courtyard arcades), until 16:40
16:45 round two PUBLISHED 11940be, seen on the live page; round three running until 16:51: builders p (minarets' gold), q (zarih rails, riwaq doorway)
16:57 round three PUBLISHED 8407f7c (live inside 5773dad) and seen on the live page. STOPPED: no runner, server or schedule is on. Next: the 'Left' lists of the sixth and seventh short passes in CHANGELOG.md, Codex points of 2026-12-22-short6-codex.md, then pass 4 from new before frames when the owner says so (command in the 13:21 line; use a free port). Tools of this hour: .work/imam-ali-shrine/short/hour/run.sh <job> <minutes>, check.sh <round>.
16:58 20 more minutes until 17:24 (passed on by the orchestrator): round four, builders r (courtyard bays), s (tomb chamber), t (clock tower, minarets)
17:16 round four PUBLISHED 7c8091d (live inside cfd9524), tomb chamber seen on the live page. GPU median, load 10: set 4.53, iwan 4.47, tomb chamber 4.30 ms (line added to CHANGELOG.md after the publish: goes out with the next one). STOPPED: no runner, server or schedule is on. Next: the 'Left' list of the eighth short pass in CHANGELOG.md, then pass 4 (Codex and Fable reviews first) when the owner says so.
19:03 CONTINUED (owner, 18:57, no deadline): passes 4 to 7 with Opus 5.6 reviews, Codex only when it answers at once; builds on origin/main in wt/
19:09 P4 Codex: unavailable
19:09 P4 reviews: codex  | opus **SCORE: realism 5/10, accuracy 6.5/10**
19:10 P4 started: review read (opus only), order: gold, tomb chamber, zarih, riwaq, block, night, clock, tents, visitors, roofs
19:10 P4 port 8391 was taken by another session (its server left alone): the scene's scripts and server now use 8397
19:14 P4 inscriptions read: tomb chamber bands E 76:1-, N 76:15-31, W 24:35-37 (d08, d11, d13), ring 78:8- (d09); S wall unread, stays plain
19:35 P4 written: gold, eaves, hood, tomb verses, mirror stars and ribs, zarih, riwaq ribs, clock tower +2.2 m, umbrellas, block corners and bays, roofs, city, night glints, carpets, crowd; checking views
20:00 P4 views day, night, desktop, phone looked at; now walk, GPU, records
20:13 P4 checks: 30 waypoints ok, no script errors, check-places 0 failures; GPU least at load 60-85: set 4.9, iwan 4.6, tomb chamber 5.2, riwaq 5.6 ms; start-up still over budget
20:13 P4 not committed; to publish: src/lib/shrine/ (naskh.js, README.md) before or with the scene; src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/ (new: verse-bands.js, tomb-texts.js, mirror-ribs.js), places/imam-ali-shrine/
P4 complete
20:38 P4 MERGED: src/lib/shrine/naskh.js was edited from 4d0be01; newer live changes kept. Your own copy is still the old one: take the live file before you go on.
20:38 P4 finished
20:41 P4 PUBLISHED 8693777 Imam Ali Shrine, Najaf (pass 4): evenly gilded dome and minare (first try was refused: README.md of src/lib/shrine had changed on main; merged by hand)
20:43 P5 Codex: unavailable
20:43 P5 reviews: codex  | opus **SCORE: realism 5/10, accuracy 6.5/10.** I opened all 16 frames and 2
20:44 P5 started: brief, guide, Opus review (Codex unavailable), orchestrator's seven points and the check of pass 4 read
20:58 P5 built and seen day and night: hood net, riwaq strapwork, tomb chamber stone/squinches/dome/chandelier/clocks, zarih bands (33:33, 2:124) and vine, two bays east of the side iwans (p01, a11), render on the iwan block, spandrels, frieze 67:28-30, minaret 62:10, sheds, clock cornices, night tile; next: walk, GPU, records
21:08 SHARED: src/lib/people: near figures have smooth mannequin faces and chadors without folds (review 14; view 16,1.7,34 to 13,4,20); medium; folds as a normal map and shading of eyes and brow within 12 m
21:08 SHARED: src/lib/people: pose 'ruku' in a robe seems to read from behind as a trunk without a head (day-south of pass 4; cause inferred from the picture, not traced); small; raise the neck a little, or show the cap
21:08 P5 checks: 32 waypoints ok (two new corner doorways), no script errors, check-places 0 failures; GPU least now / live at load 30-50: set 4.6/4.6, iwan 4.4/4.5, tomb chamber 4.6/4.8, riwaq 5.1/4.8, south 3.9/3.9 ms; triangles down in all; start-up 4.5-5.6 s, still over budget
21:08 P5 not committed; to publish: src/lib/shrine/ (mirror.js, ornament.js, README.md) before or with the scene; src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/, places/imam-ali-shrine/
P5 complete

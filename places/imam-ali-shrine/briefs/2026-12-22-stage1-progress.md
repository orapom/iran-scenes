02:51 start: read TASK.md, GUIDE.md, brief-common.md, CLAUDE.md; no previous progress
02:52 sources: two background helpers started (photo refs → refs/ + SOURCES.md; published measurements → .work/imam-ali-shrine/facts.md)
03:02 facts: published measurements gathered (~90 facts) into .work/imam-ali-shrine/facts.md; shared library src/lib/shrine/ started (textures, env, context, gold, tiles, marble, mirror, muqarnas)
03:17 refs: 103 images saved with SOURCES.md rows (93 not Commons: shrine sites 68, news 15, Commons 10, photo sites 8, plans/papers 2); plans p01 (CAD first floor + east elevation), p02 (tomb chamber plan/section with dims)
03:17 build: plan.js, arcade kit, arcades, court, gates, clock tower, block, mosque, front (gold iwan + muqarnas from lib), minarets, dome, riwaq written
03:17 STOPPED (usage limit), not built or shot yet. Next session continue from here:
  - write src/scenes/imam-ali-shrine/rawda.js (tomb chamber inside; use p02 dims: chamber 19.88 x 19.72 outer, drum r 8.36, 12 windows 2.1 x 4 m), zarih.js (6.35 x 5.10 x 4 m), and the scene file src/scenes/imam-ali-shrine.js (buildParts from parts.js, camera on the E-W axis from the east court, sky { heading: 270, light }, explore with ground = userData.floors, solids, posts)
  - then build, shoot (port 8225), fix, write PLAN.md (facts in .work/imam-ali-shrine/facts.md, satellite in .work/imam-ali-shrine/sat/), NOTES/README/CHANGELOG ("Codex: nothing to review (first build)"), check-places
  - shared library src/lib/shrine/ (textures, env, context, gold, tiles, marble, mirror, arch, muqarnas) needs a README.md and its own commit; Imam Reza parts that could switch to it later: gold.js, tex.js (gold, marble), iwan-kit hood
BLOCKED: usage limit reached mid-build
03:35 resume (new session): reading the code written so far; next rawda, zarih, scene file
03:38 finding: the CAD section (p01) and the level photo a08 agree that the published 17/35/42 m heights are too tall: scaled by the courtyard's 83 m and the official iwan 8.20 x 13.7 m, the wall is ~12 m, minarets ~29 m (= the official tour's 29 m), dome ~32 m (matches p02: windows from 11.61 m, inner dome 23.5 m). plan.js heights are being redone from p01/p02/a08. Zarih long side runs east-west (p01)
03:39 plan re-measured from p01 at 0.2028 m/px and a08 (solved: camera x 51, y 23, f 599 px of 1500): court x -24.7..51, big south gate and north iwan on the shrine's axis x=0, minarets z +-11.8, iwan block 13.6 m wide 15.6 m high, umbrellas 4+4 at 18 m spacing 18.6 m tall; rewriting plan.js, front, minaret, dome, block, gates, umbrellas, court, riwaq to these
03:47 rewritten to the new plan: plan, arcade kit, arcade-sheet, arcades, block, side-halls (new), front, minaret, dome, interior-sheet (new); next gates, clock, court, umbrellas, riwaq, rawda, zarih, scene file
03:56 scene builds and draws (first time); fixing from here by shots
04:09 first frames of the set view, iwan, riwaq, tomb chamber, zarih, courtyard; layout matches a08/a02; to fix: hood cells (a13), mirror too dark, riwaq east wall gap, plates too brick-like
04:11 hood: rebuilding in sculta (gen-hood.mjs: nine staggered tiers with faceted lips and pointed scoops, after a13)
04:27 walk test (flood fill of the explore grid): every waypoint reached on foot: rooms, gates, side halls, platform, iwan, riwaqs, tomb chamber; phone view from the north-east corner; sitemap.js written and checked
04:38 compared with a08, a07, a02, a13, d09, d11, d13, the ten largest differences: fixed: heights of wall, minarets and dome; flat round iwan arch; hood cells (remade in sculta); plates too brick-like; night gold flat orange; mirror work dark blue; sun leaking into rooms and riwaqs. Left: real inscriptions on the bands; each tile panel's own design; carved gold and mirror muqarnas
04:38 refs by source: shrine sites 68, news 15, Commons 10, photo sites 8, plans/papers 2 (103)
04:38 frame 2560x1600 on a busy shared machine: set view 10.4-10.8 ms day, 6.5-11.7 night; inside 6.6-14.7; scene build 1.2-2.0 s; budget not confirmed, measure on a quiet machine
04:38 README, NOTES, SOURCES, CHANGELOG, PLAN, src/lib/shrine/README written; check-places: 0 failures; not committed (orchestrator publishes; src/lib/shrine/ first)
04:38 DONE

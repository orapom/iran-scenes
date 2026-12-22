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

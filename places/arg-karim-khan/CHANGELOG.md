# Arg-e Karim Khan: changelog

## 2026-12-22: build step 04
- Changed: stone columns in the north and south talars and spiral wooden ones in the west, with muqarnas capitals
- Reviewed by: the orchestrator, against the reference photos. Codex: unavailable (usage limit).
- Details and what is left: briefs/step-04.md

## 2026-12-22: build step 03
- Changed: brick parapet with raised lozenges above the eaves, level all round the court
- Reviewed by: the orchestrator, against the reference photos. Codex: unavailable (usage limit).
- Details and what is left: briefs/step-03.md

## 2026-12-22: build step 01r
- Changed: courtyard brick warmed to the honey-buff of the photos, one brick on all four ranges
- Reviewed by: the orchestrator, against the reference photos. Codex: unavailable (usage limit).
- Details and what is left: briefs/step-01r.md

## 2026-12-22: build step 02
- Changed: carved wooden eaves on all four courtyard ranges
- Reviewed by: the orchestrator, against the reference photos. Codex: unavailable (usage limit).
- Details and what is left: briefs/step-02.md

## 2026-12-22: build step 01
- Changed: courtyard walls in buff brick with zigzag spandrels, white lime plaster and cream stone
- Reviewed by: the orchestrator, against the reference photos. Codex: unavailable (usage limit).
- Details and what is left: briefs/step-01.md

## 2026-12-22: new courtyard water (commit 8303f78)
- Changed: the channel water reflects the sky (Fresnel term), with slow scrolling ripples (normal map) and the stone bottom showing near the rims; dark blue with moon glints at night. Files: src/scenes/arg-karim-khan/surfaces.js, src/scenes/arg-karim-khan.js.
- Reviewed by: an outside model review (review of the original, reviews/2026-12-21-astra-review.md) and the orchestrator; the owner compared before/after.
- Rejected: a broad pass (masonry relief, garden, lean, city, night lights, tile panel) was judged worse than the original by the owner; only the water was kept. That version is kept outside the repo for reference.
- Left: tile panel still cartoon-like; SE tower lean hard to read from the default camera; no city around the fort; night lighting uniform; frame time ~7–9 ms vs 6 ms budget (measured on a loaded machine); favicon 404 on every scene.
- Place folder: places/arg-karim-khan/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs). Reviewed by: none.

## 2026-12-21: realism pass 1 (not kept)
- **Changed:** eight items from the review, in work outside the repo, never committed: same-colour relief ornament and dusty buff brick, rougher stone; smaller crooked citrus trees, reflective water, pots on the walk; street eye at 1.7 m to show the 5.1° lean, rougher footing pit; a cheap city from OpenStreetMap streets; varied warm-white floodlights; redrawn tile panel on a 16 × 20 tile grid; favicon 404 traced to `tools/build.mjs`; frame time 4.2–6.5 ms per view on a loaded machine. Brief and logs: `briefs/2026-12-21-task-pass-1.md`, `briefs/2026-12-21-pass-1-brief.md`, `briefs/2026-12-21-pass-1-report.md`, `briefs/2026-12-21-progress.md`.
- **Reviewed by:** orchestrator; the owner compared it with the original and judged it worse. Only the water was taken forward (8303f78, entry above).
- **Left:** everything in the 22 Dec entry's "Left".

## 2026-12-21: courtyard, tower footing and bath finishes (147a9f8)
- **Changed:** courtyard laid out from the survey (`courtyard-layout.js`: 3.90 m channel, basin, side pools, citrus plots); the exposed footing pit at the leaning tower (`footing-layout.js`, `sculta/footing.mjs`); roofs (`sculta/roofs.mjs`), the plaza (`sculta/square.mjs`), water bodies (`sculta/water.mjs`); garden, interiors, hammam and surface finishes refined.
- **Reviewed by:** an outside review of this version, `reviews/2026-12-21-astra-review.md` (street, gate, garden, footing, aerial and night views).
- **Left:** the review's list: masonry too regular, trees too large and regular, lean hard to read, no city, uniform night lighting, cartoon-like tile panel, ~9 ms frame time.

## 2026-12-21: walkable rooms and hammam (88faaa7)
- **Changed:** walkable interiors: residential suites in the west, north and south wings (`sculta/interiors.mjs`) and the hammam with its changing room and hot room (`sculta/hammam.mjs`); interior ornament textures (`ornament.js`); new views `rooms`, `bath`, `warm`.
- **Reviewed by:** none.
- **Left:** stair heights, some door positions and restored ornament outside the photographed areas are estimates (scene README).

## 2026-12-21: first build: exterior and courtyard (6203611)
- **Changed:** the scene added: walls, four towers (southeast tower tilted 5.1°), iwans and courtyard built in Sculta from the published dimensions (`sculta/build.mjs`, `citadel.sculta`, `model.js`), procedural masonry (`surfaces.js`), garden (`garden.js`), tile panel (`mural.js`); registered in `src/view.js` and `src/places.js`.
- **Reviewed by:** none.
- **Left:** interiors, footing pit, survey-based courtyard (done in the next two rounds).

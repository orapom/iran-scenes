# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: first build
- **Changed:** the scene built from the lookout on the upper park road (35.26983 N, 59.18516 E, 1482.5 m): SRTM terrain at
  8/60/600 m, the memorial knoll with its kiosk, terrace and walls, the pavilion, roads, lamps, water stair and rocks
  placed from satellite measurements, ~1,100 planted pines, cypresses, junipers and broadleaves, the city as ~45,500
  buildings from an own classification of satellite imagery, the plain and far ridges; night with dim moonlight, the
  city's orange and white lights, park lamps and the floodlit memorial. 59 reference images (SOURCES.md); NOTES.md
  with the measurements; the true park position logged (the map pin is ~5 km off).
- **Reviewed by:** none yet (Codex and orchestrator reviews next)
- **Left:** the city's individual landmarks and street-tree corridors, trees and houses on the slope behind the knoll,
  rugged far ridges, more night photos; see README "Known gaps".

## 2026-12-22: place folder
- **Changed:** places/pishkuh/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-20: queued
- **Changed:** `docs/next-batch-prompt.md` puts it in the queue after falak-ol-aflak, alamut-castle and persepolis-eras (`5e8af45`, "Kandovan: lumpy tuff cones full of homes, a fuller village, the night floodlights").
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-19: on the map; brief; placeholder (work in progress, not committed yet)
- **Changed:** added to `src/places.js` at the owner's wish, with Persian and English names and county, in `da0d6ec` ("The Imam Reza Shrine: the Enghelab courtyard with the gold iwan, dome and minaret, by day and night"); not `built`. The task brief written (`briefs/2026-12-19-task.md`): the owner's view from the slope over the park to the city, real terrain and city layout, night lights; after the build an outside review, an orchestrator review, one fix round. The shared placeholder `src/scenes/pishkuh.js` (file date 2026-12-19) and its loader in `src/view.js`, untracked or uncommitted. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.

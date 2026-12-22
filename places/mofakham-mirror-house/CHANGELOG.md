# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/mofakham-mirror-house/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews,
  briefs).
- **Reviewed by:** none
- **Left:** everything under 2026-12-15 below.

## 2026-12-15: first build (work in progress, not committed yet)
- **Changed:** from the brief `briefs/2026-12-15-task.md` and the log `briefs/2026-12-15-progress.md`: 96 reference
  photos gathered (travel sites, a map service's user photos, a photo site, a history blog, a news site, Commons),
  including one night photo and a site plan sketch. Confirmed the photos show the Mirror House, not the larger
  Mofakham mansion. Measured the front from toi_10, bl_9 and s4_73e0cc. Wrote `src/scenes/mofakham-mirror-house/`
  `tex.js`, `paint.js`, `trees.js`, `house.js`, `garden.js` (not built or run). The run stopped on a usage limit.
  No git history: the files are untracked; the `src/view.js` loader is uncommitted.
- **Reviewed by:** none (no files in `reviews/`)
- **Left:** fix the recess walls, side walls, loggia ceiling and roof sides in `house.js`; add `thuja` and `willow` to
  `trees.js`; write the scene file (camera, sun, sky environment, shadow map, `applyColors`, label); build, compare
  with toi_10 (day) and s4_73e0cc (night) on desktop and phone; measure the frame cost; then `built: true`, commit
  the loader and add a README row. Record URLs for the reference photos.

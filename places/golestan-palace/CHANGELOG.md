# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/golestan-palace/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** per-file URLs for the reference photos were never recorded (SOURCES.md rows are `unknown`); the refine round below.

## 2026-12-16: outside review; refine round asked for (not done)
- **Changed:** no code change. An outside review scored the scene realism 5/10, accuracy 6/10 with 8 points (pool
  terminus, iwan depth, throne, facade bays, garden edges, backdrop, fountains, phone framing). A refine round was
  briefed (`briefs/2026-12-16-task.md`, "REFINE ROUND"): confirm or reject each point on the photos, then fix the
  confirmed ones worst first. No log and no commit for it exist.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator check confirming points 1–4 on m15, m09,
  m02 (`briefs/2026-12-16-later.md`)
- **Left:** all 8 review points; see README "Known gaps".

## 2026-12-15: pass 2, corrections (49a325a)
- **Changed:** 52 reference photos in `refs3/`, mostly not from Commons. Sun disc in the crown gap with light from the
  east; trees rebuilt (lobed plane crowns, limbs, mottled bark, a tall plane before the office block); office block
  rebuilt; iwan darker with a tile-and-mirror lintel, white curtains, pale columns, blue/pink/yellow tile mix and
  orange-brown sashes; green lantern standards on the walk edges; weathered tan pots on the paving; visitors;
  knobbly fountain heads; pool glint capped; phone tilt 0.075; cool grey walks; west railing; a less even night flood.
  Committed as 49a325a "Golestan Palace: the long pool to the Marble Throne iwan, tiled walls, plane trees, lantern-lit
  night" (scene file, six modules, `built: true`, README row, loader). Frame headless 2560×1600: day 6.1–6.9 ms, night
  6.5–8.1 ms, phone 3.7–4.2 ms (`briefs/2026-12-15-progress-before-refine.md`).
- **Reviewed by:** orchestrator (REVIEW.md, 6 points, between the passes; not copied into `reviews/`)
- **Left:** night inferred (no night photo from the spot); generic tile panels; simplified mirror hall and throne;
  approximate office-block top; fountain jets line up into a white streak; leaf cards up close; the sun stands roughly north.

## 2026-12-15: pass 1, first build (in 49a325a)
- **Changed:** replaced the placeholder: the view from the pool's south end north to the Takht-e Marmar iwan; 50
  Commons photos plus 125 from elsewhere; main file, `garden.js` (pool, walks, posts, pots, lamps, office block, side
  wings) and `water.js` mirror on top of the palace front, paint and trees; rope-column UV merge bug fixed; trees set
  back, reflector at 0.36 resolution, `PCFShadowMap`. Frame headless 2560×1600: day 5.6 ms, night 6.6 ms, phone
  4.3 / 4.6 ms (`briefs/2026-12-15-progress-pass1.md`). Not committed on its own; it went in with pass 2.
- **Reviewed by:** none before pass 2 (the orchestrator's REVIEW.md came after it)
- **Left:** simplified iwan lintel and mirror hall; generic tiles; plain office block; simple side wings; card-like
  leaves; large near kerb on phone.

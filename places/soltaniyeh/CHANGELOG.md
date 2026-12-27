# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: on phones, what is far off in fewer triangles
- **Changed** (shared code only, `src/lib/far.js`): things set up many times are drawn by distance in lighter shapes whose loss is about one point of the screen; computers as before. `?far=0` turns it off, to compare.
- **Measured** (phone emulated), triangles: 1.3 to 0.8 million at the opening, 2.0 to 1.8 where one goes in, 0.9 to 0.45 from 40 m up. The first picture comes as soon as before.
- **Checked:** two independent judges, blind, the order swapped: opening, going in, 40 m and 300 m up, day and night: the same in all eight pairs, both times.
- **Left:** the figures on a real phone.

## 2026-12-27: the first picture sooner on a phone, the picture the same
- **Changed** (shared code, `src/who-is-seen.js`; no file of the scene): the shaders of things hidden behind others altogether come after the first picture. First picture 8.6 to 6.4 s (phone emulated, two runs each by turns), 48 to 31 shaders. Also in the complete state.
- **Checked:** the first pictures old against new, day and night: the same but for what moves. Nothing new was built, so no review.
- **Left:** nothing new.

## 2026-12-26: what stands outside the picture is not drawn
The standing grass, the trees, the land and the citadel wall stand in cells. On a phone view (412 x 915), triangles at the most while walking: 1.6 to under 0.9 million. The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: the build in steps, the picture the same
- **Changed:** the parts are made one after another with a stop between, so that the page goes on while it opens: longest step 2.8 to 0.5 s with the processor slowed twice. The time to the first picture is not shorter for it.
- **Checked:** every shape equal by checksum. Nothing new was built, so no review.
- **Left:** nothing of this; what was left in the pass before.

## 2026-12-22: the site map in three dimensions
- **Changed:** `sitemap.js` only: true heights for the walls (26.8 m), the chapel, the eight minarets and the turquoise dome; the walls cut open round the hall and its bays, four floors that can be pulled apart.
- **Reviewed by:** own check, day and night, desktop and phone, five or more parts clicked. Codex: not asked (the map, not
  the scene).
- **Left:** the stairs inside the walls are ghosts until the scene has them.

## 2026-12-22: place folder
- **Changed:** places/soltaniyeh/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the refine round and the `complete` era below; the photo URLs in SOURCES.md.

## 2026-12-16: refine round asked (not done)
- **Changed:** nothing in the scene. The outside review (realism 5/10, accuracy 6/10, 7 points) and the orchestrator's
  check were added to the brief as a refine round; no log or commit followed.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator (`briefs/2026-12-16-later.md`: points 1, 3
  and 7 confirmed on r17).
- **Left:** all 7 points: central blind arch and slots, deep gallery reveals and sill panels, slimmer ribbed shafts,
  varied night lighting with scaffold shadows, smaller medallion motifs and blue cornice tile, quieter foreground on
  phones, a thin mast in place of the finial. Keep the ladder curve, the scaffold ring and the sun and moon in frame.

## 2026-12-15: second era `complete` asked (not done)
- **Changed:** nothing. A brief (`briefs/2026-12-15-soltaniyeh-eras-task.md`) asks for the place about AD 1313: full
  minarets, complete dome and tile, whole galleries, the citadel walls and the Ilkhanid complex. No log, no code.
- **Reviewed by:** none
- **Left:** the whole era, with its evidence in SOURCES.md.

## 2026-12-15: review round, dome rebuilt and night relit (`172ea2d`)
- **Changed:** after the "not accepted yet" review: dome measured off r17 and rebuilt pointed (63 % of the octagon's
  width); minarets at measured heights, two ruined stubs; two-tier eroded muqarnas cornice and a deep gallery
  corridor; weathered brick; sun moved to the front-left; dressed-stone wall with field stones, wispy grass, flowers,
  shrubs, building sunk 7 m; irregular trees and the town; camera 140 m off at fov 23; night lit from inside the
  gallery arches with lamp pools and a dim blue dome. Committed with pass 1 and 2 as `172ea2d` "Dome of Soltaniyeh:
  turquoise ogival dome, ruined minarets, tiled galleries, dry meadow, lit arches at night". Frame (headless): day
  7.5 ms, night 8.4 ms at 2560×1600; phone 4.1 / 4.8 ms.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-not-accepted-yet-fix-these-log-in.md`, the
  review this round answers; it reached the brief on 2026-12-15). Log: `briefs/2026-12-15-progress-before-refine.md`.
- **Left:** brick a little pink; portal hidden by grass; few stones on the wall top; night dome too cyan.

## 2026-12-15: new place, passes 1 and 2
- **Changed:** first scene: building, dome, minarets, scaffolding, land and trees; 18 reference photos from other
  sources added to the Commons set; pass 2: blind arches on the south annex, thinner grass, the stone wall moved to
  frame the bottom of the view, shrubs, courses in the dome glaze. Frame: day 5.5 ms, night 5.7 ms at 2560×1600.
  Not committed separately (part of `172ea2d`).
- **Reviewed by:** none in this pass. Log: `briefs/2026-12-15-progress-pass1.md`; brief `briefs/2026-12-16-task.md`.
- **Left:** dome too round; grass a flat mat; shallow blind arches and uniform brick; no pollarded trees or walkway;
  even night floodlight.

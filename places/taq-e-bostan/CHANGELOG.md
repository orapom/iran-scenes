# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.7 to 0.43 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/taq-e-bostan/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** page and image URLs for the reference photos (none were recorded when they were saved); the refine round;
  the `complete` era.

## 2026-12-16: outside review and refine brief
- **Changed:** no code. An outside review (realism 5/10, accuracy 6/10, eight points) and the orchestrator's check
  (points 1, 2, 4, 5 right; the big iwan's stepped crenellated top is real and stays, only the small iwan's square
  surround goes). A refine round was added to the task brief (`briefs/2026-12-16-task.md`).
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator (`briefs/2026-12-16-later.md`)
- **Left:** the refine round is not carried out yet: all eight review points (see README "Known gaps"); night frame
  time 9.8 ms at 2560×1600 in the review renders.

## 2026-12-15: brief for the `complete` era
- **Changed:** no code. A brief for a second state, about AD 620 (`briefs/2026-12-15-taq-e-bostan-eras-task.md`).
- **Reviewed by:** none
- **Left:** not started; no evidence collected.

## 2026-12-15: first build (`0a4224a`)
- **Changed:** `0a4224a` "Taq-e Bostan: the two rock-cut arches under the cliff, mirrored in the pond, floodlit at
  night". 82 reference photos collected; proportions and colours measured from the classic view; cliff, iwans with
  carved height-map reliefs, pond mirror, park, trees and boxed night floods built; three comparison passes (paler
  faceted cliff, arches opened, camera to 84 m, massif behind a lowered ridge, grassy hill with pines and buildings on
  the right, amber floods and long lamp streaks). Day 5.3–5.6 ms, night 7.5–7.9 ms at 2560×1600; start-up ~1.3–1.8 s
  (`briefs/2026-12-15-progress-before-refine.md`).
- **Reviewed by:** none in this round (outside review followed on 2026-12-16)
- **Left:** cliff is broad facets rather than small broken flakes; massif lacks the real bands; plane-tree crowns too
  even; simple visitors; thin walk; full night sky where the reference is blue hour; night above the ~6 ms budget.

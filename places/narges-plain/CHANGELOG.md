# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.7 to 0.63 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/narges-plain/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the outside review of 20 Dec (`reviews/2026-12-20-codex-codex.md`) still to be checked against the photos.

## 2026-12-20: refine round (987b32b)
- **Changed:** every point of the outside review checked on the photos (all confirmed, leaf arching only in part: the
  upright-leaf rule stays). Tepals pure white and folded on the midrib, deeper orange-gold cups, compact umbels; konar
  in loose groups at 20–58 m with gaps and single bushes, greyer crowns; scrub in red-brown patches; field split into
  cover and bloom maps so the far white band breaks into patches; outer leaves arch, widths vary, greens ~12% lighter;
  night moon rim on near leaves, far cards dimmed 30%. Commit `987b32b` "white folded narcissus, konar trees in loose
  groups". Log `briefs/2026-12-20-progress.md`. Frame day 8.31 / night 8.72 ms at 2560×1600.
- **Reviewed by:** Codex, before the round (`reviews/2026-12-16-codex-2.md`, realism 5/10, accuracy 6/10) and after it
  (`reviews/2026-12-20-codex-codex.md`, realism 6/10, accuracy 5/10).
- **Left:** the six points of the 20 Dec review (carpet-like field, tree screen, stamped near flowers, smooth
  background, plastic-looking leaves on the phone, flat night phone frame); near flowers too evenly facing the camera;
  far band still bright.

## 2026-12-16: pass 2 (7422d2c)
- **Changed:** konar rebuilt as rounded multi-stem shrubby trees with see-through grey-olive crowns (pass 1 looked like
  umbrella acacias); leaves narrower, upright, lighter, 5% yellow tips; tepals broad-ovate, cup 0.40 of the flower;
  the plastic-looking path removed; ~850 instanced grass and weed patches to 6 m; scrub cards; night moon and petal
  translucency raised; the stony rise added. Commit `7422d2c` "real konar trees, upright leaves, grass, rounder petals
  and moonlight". Log `briefs/2026-12-16-progress-before-refine.md`. Frame day 11.1 → 7.70 ms.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-published.md`);
  Codex (`reviews/2026-12-16-codex.md`, realism 5/10, accuracy 5/10).
- **Left:** crowns too even and round, leaves a bit dark, scrub too even and pink, bright line at the field edge, faint
  square soil cracks (`briefs/2026-12-16-later.md`).

## 2026-12-16: pass 1, new scene (39524ce)
- **Changed:** ~180 candidate photos downloaded, ~70 kept; field identified from the 2018 research article. Built the
  land, the true-size flower geometry, the clumped field with four levels of detail, konar trees, scrub band, ridges,
  night mist. Soil baked into a texture (ground 3 → 0.3 ms). Compared ten differences against `p-004` and fixed them.
  Commit `39524ce` "Narcissus plain near Kazerun: a new scene". Log `briefs/2026-12-16-progress-pass1.md`, brief
  `briefs/2026-12-16-task.md`. Frame day 14.8 → 8.85 ms.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-published.md`):
  published, flowers excellent, konar wrong.
- **Left:** konar shape, leaf form, grass, path, scrub, night petals, frame time (done in pass 2).

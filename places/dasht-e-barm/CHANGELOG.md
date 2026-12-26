# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.9 to 0.18 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/dasht-e-barm/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the seven points of the outside review of 20 Dec (`reviews/2026-12-20-codex-codex.md`) still to be checked
  against the photos.

## 2026-12-20: refine round (cbdee1e)
- **Changed:** ridge raised and reshaped after `a/098`, near oaks nudged so the peak and saddle show between crowns;
  a brighter, readable full-moon night with dark-red poppies; varied trunk forms (single, three-stem cluster, long
  leaning single); bark plates cut short; five poppy forms; grazed bare and short-grass patches; drifts with real gaps;
  rolling plain with a patchwork of colours; spray atlas 4 → 6 variants; moonlit rim on trunks and crowns. Commit
  `cbdee1e` "a readable moonlit night, red poppies, a varied plain under the oaks". Brief `briefs/2026-12-19-task.md`,
  log `briefs/2026-12-20-progress.md`. Frame day 7.83 / night 8.22 ms at 2560×1600.
- **Reviewed by:** Codex before the round (`reviews/2026-12-16-codex-2.md`, realism 5/10, accuracy 6/10); orchestrator
  (`reviews/2026-12-19-orchestrator-orchestrator-review-19-dec-fresh-frames-.md`); Codex after it
  (`reviews/2026-12-20-codex-codex.md`, realism 5.5/10, accuracy 6/10).
- **Left:** ridge only at the phone's edges and in shade; slightly stepped bark; smooth patch in the main crown's core;
  blob-like hill oaks; smooth bare patches; the seven points of the 20 Dec review.

## 2026-12-16: pass 2 (04932ef)
- **Changed:** main oak as one full broad dome: new `crown.js` (space colonisation to packed leaf clumps) and
  `spray.js` (code-drawn toothed sprays); bark lifted to grey-brown and furrowed; the pale patch on the trunk (the
  pixelated shadow map) removed; backlit leaf glow; poppies rebuilt and dark red at night; denser, finer meadow with
  drifts; noise read from one texture per octave (10.6 → 9.15 ms); portrait camera steps back and turns. Commit
  `04932ef` "full domed oaks, furrowed trunks, denser meadow, poppies in drifts". Log
  `briefs/2026-12-16-progress-before-refine.md`. Frame 7.65 / 8.0 ms.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-published.md`);
  Codex (`reviews/2026-12-16-codex.md`, realism 5.5/10, accuracy 6/10).
- **Left:** crowns a bit open, streaky bark, poppies face-on like discs, meadow slightly dark, hill oaks lumped, night
  poppies nearly black, crowns very green (`briefs/2026-12-16-later.md`).

## 2026-12-16: pass 1, new scene (f0e2b59)
- **Changed:** about 400 candidate photos downloaded by image search, ~70 kept. Scene built from scratch: oaks grown as
  skeletons with tube wood and instanced leaf sprigs at three levels of detail, a live shadow map for the near oaks and
  a baked one for the rest, the meadow, the ridge. Frame 15.7 / 16.9 ms at first, 10.0–10.2 ms day and 10.8–11.6 ms
  night after fixes. Commit `f0e2b59` "the oaks and the spring poppies, a new scene". Log
  `briefs/2026-12-16-progress-pass1.md`. Published after this pass.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-published.md`):
  composition, poppies, plain and ridge good; the main oak two flat lumps.
- **Left:** main oak crown, trunk colour, leaf form, meadow density, night poppies, phone crop, frame time (pass 2).

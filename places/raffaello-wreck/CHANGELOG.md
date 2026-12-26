# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.2 to 0.38 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/raffaello-wreck/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** reference photo URLs are not recorded in `SOURCES.md`; the open points of the pass-3 outside review.

## 2026-12-16: notes after publishing
- **Changed:** no code. Notes for later (`briefs/2026-12-16-later.md`): torn plates at the break, pebble-like growth,
  hidden bow, slightly oval moon, textile-like deck planks. An outside review of pass 3 was written (realism 5/10,
  accuracy 5/10).
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`)
- **Left:** not acted on yet: water still too clear far off, repeating black deck openings, evenly spread growth, phone
  crop of the near end, night phone decks merging with the sand, the pale horizon buoy, repeating yellow fish tails.

## 2026-12-16: pass 3, published (cb39888)
- **Changed:** camera search, view at yaw 110 (20° off her axis); meniscus rebuilt edge to edge; triplanar steel; the
  real window pattern; deck fittings, pool, rails, doors, teak; growth seated on the steel; coral shapes; 16 soft light
  shafts; distance haze; sun and moon at ndc (−0.5, 0.78); white open buoys; jacks, sardines and groupers; jellyfish and
  debug hooks removed. Commit `cb39888` "The Raffaello wreck off Bushehr: a new scene" (passes 1–3 together, the README
  row, `places.js`, the loader). Log: `briefs/2026-12-16-progress.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-2-16-dec-after-pass-2-a-big-step-.md`) and
  Codex (`reviews/2026-12-16-codex-2.md`), whose points were each checked and fixed in this pass.
- **Left:** see the notes entry above; frame 7.7–8.0 ms at 2560×1600 under load.

## 2026-12-16: pass 2 (not committed on its own)
- **Changed:** layout rebuilt: the camera moved close to her axis from the port quarter (~10°) because square-on from
  the deck side she shows only her deck plan; new `seabed.js`; the break at x = 150 m, the fallen-in house, the pool,
  white paint patches. Log: `briefs/2026-12-16-progress-pass2.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-not-publi.md`, the
  brief for this pass) and Codex (`reviews/2026-12-16-codex.md`)
- **Left:** meniscus ending at 13%/87% of the width, barge-like ship, stretched textures, all one green, egg-shaped
  moon, black buoys, identical fish (review 2).

## 2026-12-16: pass 1, a new scene (not committed on its own)
- **Changed:** research and 33 reference photos; the assumed lie (65° list, seabed 34 m, top steel 7 m); water, steel,
  ship, buoys and fish modules; the funnel hoods rebuilt as flat plates after the first comparison; sagging houses,
  growth and sea whips. Brief: `briefs/2026-12-16-task.md`; log: `briefs/2026-12-16-progress-pass1.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-1-2026-12-16-not-publi.md`): not
  published, the ship could not be recognised.
- **Left:** a new camera on the side she leans towards, clearer water, the shape first as a grey model.

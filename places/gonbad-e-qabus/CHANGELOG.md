# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/gonbad-e-qabus/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** everything under 2026-12-15 below; the scene is still uncommitted.

## 2026-12-15: second state `complete` briefed, not started
- **Changed:** nothing. A brief for a `complete` state (AD 1006, the tower new, medieval Jorjan beyond, no park) was
  written (`briefs/2026-12-15-gonbad-e-qabus-eras-task.md`); no build log and no code for it exist.
- **Reviewed by:** none
- **Left:** the whole `complete` state.

## 2026-12-15: pass 2 after the review, work in progress, not committed yet
- **Changed:** camera moved to the view of `refs/asr_617263_443.jpg` (118 m south, fov 50, sky above the tip); flanges
  rebuilt as right-angled triangles; paler buff brick with lime joints and repairs, smoother cone; a paved place with
  brick kerbs, beds, 6 white benches and lamp posts; lawn with clover, wear and leaves; palms with rough trunks and
  dead skirts, 2 date palms, a weeping tree with visible limbs, clipped junipers; paler ramp wall with small dim
  windows; night uplights per bay with darker flanks and a dark cone; sun moved clear of the palms. Day 5.73 ms,
  night 5.45 ms (headless 2560×1600). Stopped at the usage limit (`briefs/2026-12-15-progress.md`). Files only in the
  working tree.
- **Reviewed by:** orchestrator review of pass 1
  (`reviews/2026-12-15-orchestrator-review-not-accepted-yet-pass-1-log-progr.md`: "not accepted yet"); pass 2 itself
  not reviewed.
- **Left:** compare with the photos (dark benches, torn-card juniper, umbrella-frame weeping tree, mound too tall in
  frame); check night, phone and the sun and moon against the palms; people and birds from `src/lib/`; then
  `built: true`, the loader in `src/view.js` committed, the README.md row and a commit.

## 2026-12-15: pass 1, work in progress, not committed yet
- **Changed:** `src/scenes/gonbad-e-qabus.js` and `src/scenes/gonbad-e-qabus/` (`tower.js`, `textures.js`, `veg.js`,
  `people.js`, `geo.js`) written; they exist only in the working tree (no commit touches them). 93 reference photos
  collected (none from Commons). Built the ten-flanged tower, mound, spiral ramp wall, plaza, fence, park, town, baked
  night floods and a static shadow map (day 5.55 ms, 379 k triangles); compared with `refs/it_02.jpg` and
  `refs/asr_617263_443.jpg` and fixed the 10 worst differences; matched the composition. Final: day 4.5 / night 4.55 ms
  desktop, 3.8 / 3.45 ms phone (headless). Logged DONE (`briefs/2026-12-15-progress-pass1.md`, brief
  `briefs/2026-12-15-task.md`).
- **Reviewed by:** orchestrator (`reviews/2026-12-15-orchestrator-review-not-accepted-yet-pass-1-log-progr.md`):
  proportions good; not accepted yet.
- **Left:** the review's six points (composition, sharp flanges and paler brick, plants, ramp wall, night, sun and
  moon clear of the palms), taken up in pass 2.

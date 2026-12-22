<!-- Brief from the work folder (persepolis-site/TASK-explore.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Explore mode: walk and look around freely in a scene on the site (owner's request, 20 Dec 2026)

Repo: <repo>. Read CLAUDE.md, src/scenes/README.md (scene contract), src/engine.js, src/view.js,
site/scene.html and site/style.css (the page and its buttons, the sun/moon switch), and
src/scenes/persepolis-site/fly.js (a debug free camera for ?fly=1 that already walks at eye height over steps).
brief-common.md's rules on names, photos, no commits and logging apply. Log: work/persepolis-site/
PROGRESS-explore.log, real `date +%H:%M` on every line as you go, last line DONE. Port 8296,
OUT=dist-explore BUILD_EXTRA=persepolis-site node tools/build.mjs persepolis-site. Shots: shots/explore-*.jpg.

## Goal
Today every scene is one fixed frame. The Persepolis site (scene id persepolis-site) is a full 3D model meant to be
walked through. Build a public explore mode, polished enough for any visitor, that scenes opt into:
- A scene opts in by returning `explore: { start, bounds, eye, colliders }` (or similar; design it, document it in
  src/scenes/README.md) from build(). Only scenes that opt in show the control. Opt in persepolis-site only.
- A button on the page beside the sun/moon switch, in the same style, with a clear icon and a Persian label/tooltip
  (Persian text starts with a Persian word). Pressing it enters explore mode from the current view; pressing again,
  or a "back" control, flies smoothly back to the scene's set view. Also ?explore=1 in the URL.
- Desktop: drag to look, W A S D / arrows to walk, Shift faster, wheel or +/- for forward/back, a short hint overlay
  in Persian that fades. Phone and tablet: a virtual joystick (left thumb) to walk, drag elsewhere to look, pinch for
  forward/back; no page scroll or zoom while exploring; works in portrait and landscape.
- Walking keeps the eye 1.6 m above what is underfoot (plain, plaza, steps, landings, terrace top), climbs stairs
  smoothly, cannot pass through walls, columns, parapets or the bulls, cannot leave `bounds`, cannot fall off the
  terrace edge (or steps down only where there are real steps). A "fly" option (higher eye, free) for an overview,
  limited to a sensible height.
- Smooth motion with gentle damping; no motion sickness (no head bob by default); 60 fps feel. The frame budget of
  the scene still holds while moving; raycasts against simplified colliders, not every triangle.
- Day and night both work; the sun/moon switch still works while exploring.

## Files: work beside other workers
Another worker is building the Gate of All Nations at the same time (src/scenes/persepolis-site/gate.js and
gate-*.js): do not touch those. You may write a new src/explore.js (generalise fly.js's good parts into it; leave
fly.js as it is), make small ADDITIVE edits to src/view.js (it has other uncommitted work in it: keep every existing
line; add only what you need), site/scene.html and site/style.css, and add the `explore` field (and its colliders)
in src/scenes/persepolis-site.js without changing anything else there. Colliders for the gate: read them from the
scene graph at run time (e.g. meshes or groups flagged as solid), so the gate counts as it appears.

## Check
Desktop 1280x800 and phone 375x812 (headless, the shot.mjs tool and your own scripted input), day and night: walk
from the plaza up the Great Stairway to the top landing and on to the gate; try to walk through the wall, off the
terrace edge and out of bounds (must be stopped). Measure frame ms while moving. Shots: the button on the page,
explore mode on desktop and phone (with the joystick), the climb up the stair. Final line DONE. Do NOT commit; stop
your server.

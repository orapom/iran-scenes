# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: on phones, what is far off in fewer triangles
- **Changed** (shared code only, `src/lib/far.js`): things set up many times are drawn by distance in lighter shapes whose loss is about one point of the screen; computers as before. `?far=0` turns it off, to compare.
- **Measured** (phone emulated), triangles: 2.8 to 2.3 million at the opening, 1.7 to 0.8 while walking, 3.5 to 1.6 from 40 m up, 2.8 to 1.0 from the ceiling. The first picture comes as soon as before.
- **Checked:** two independent judges, blind, the order swapped: opening, going in, 40 m and 300 m up, day and night: the same in all eight pairs, both times.
- **Left:** the figures on a real phone.

## 2026-12-26: what stands outside the picture is not drawn
The land in small pieces, grass and stones in cells, the turf that travels with the visitor in squares. On a phone view (412 x 915), triangles at the most while walking: 3.7 to 1.7 million (what is left: the land and stones really in the picture). The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: the build in steps, the picture the same
- **Changed:** the parts are made one after another with a stop between, so that the page goes on while it opens: longest step 3.6 to 2.1 s with the processor slowed twice. The time to the first picture is not shorter for it.
- **Checked:** every shape equal by checksum. Nothing new was built, so no review.
- **Left:** one step of 2.1 s (the land); what was left in the pass before.

## 2026-12-22: the site map in three dimensions
- **Changed:** `sitemap.js` only: the land in 3D with contour lines, sampled once from the scene's own height function (`src/scenes/sabalan/relief.js`), the tents and the ravine wall at their heights; the full map opens looking south to the massif.
- **Reviewed by:** own check, day and night, desktop and phone, five or more parts clicked. Codex: not asked (the map, not
  the scene).
- **Left:** the massif is the scene's miniature, much nearer than in life.

## 2026-12-22: place folder
- **Changed:** places/sabalan/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** no reference image URLs were recorded (SOURCES.md rows say `unknown`); the refine round below.

## 2026-12-16: outside review and a refine round briefed (not run)
- **Changed:** no code. Outside review: realism 5/10, accuracy 4/10, eight points (rock figures, summit and snow,
  camp, single foothill ridge, creek, night phone frame, flower heights, flock). Orchestrator check: points 1 and 3
  fair; point 2 partly wrong, keep the two right-hand crowns and only roughen the summit and snow
  (`briefs/2026-12-16-later.md`). A refine round was added to the brief (`briefs/2026-12-16-task.md`): check each point
  on photos, fix the confirmed ones, frame ≤ 10 ms at 2560 × 1600.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`), orchestrator (`briefs/2026-12-16-later.md`)
- **Left:** the whole refine round; no log of it exists and no later commit touches the scene.

## 2026-12-15: snowy twin massif, nomad tents and flower pasture (96e9708)
- **Changed:** a new scene (commit shared with a Hormuz change). 81 reference photos, none from Commons; skyline
  measured on `cdn_041`; all 11 scene files added. Fixed in order after comparing with the photos: snow "flames" and
  missing ribs, jagged foothills, grey patches on the lower massif, brown boulders (now grey andesite), the stream
  reading as a road (cut at 235 m), tents too small, buttercups too dense, rock figures off frame, ribs like a barcode
  (fanned round the summits), night door glow too strong. Frame 8.7-10.5 ms day, 9.0 ms night at 2560 × 1600.
- **Reviewed by:** none before the commit (log `briefs/2026-12-15-progress-before-refine.md`)
- **Left:** even summit texture, too little haze on the lower flanks, generic rock figures, plain tent felt, even far
  pasture, no people or dogs, twin summits cut on the phone, frame time over budget.

<!-- Brief from the work folder (persepolis-site/TASK-part1-pass5.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis site, part 1, pass 5 (orchestrator's review of pass 4)

Same rules, port (8294), build folder and files as before (read TASK.md, brief-common.md and the pass 4 brief again).
Log under a line "PART 1 PASS 5" in PROGRESS.log, each line with the real `date +%H:%M` when written, as you go.

## Working beside another worker (important)
Another worker is building the Gate of All Nations at the same time. Do NOT edit src/scenes/persepolis-site/gate.js,
any gate-*.js file or folder, or the `gate(M)` line in persepolis-site.js. Do not change the names or signatures of
anything exported from frame.js and stone.js (the gate imports them). You will see the gate appear on the skyline as
it is built; that is expected, leave it alone. Shots: not named gate-*.

## Fix, and show fixed in p5-cmp-day.jpg / p5-cmp-night.jpg (model | photo lv-1 / lv-night-10250)
1. The visitors near the camera are big, blocky figures with odd round heads, worse than none. Either make the near
   ones convincing at that distance (real proportions, clothing folds and silhouettes, hair and scarves, natural
   poses and gait, varied heights, shading) or keep people only at the distances where they hold up (and move the
   near group). The far ones are fine.
2. The mountain has its real shape from the DEM now but its surface is soft. Kuh-e Rahmat in lv-1: hard bare rock in
   ledges and bands, gullies with shadow, scree and boulders, darker rock and pale dust. Give it that, sharp at this
   distance, with the right tone against the sky; no blur, no repeated noise.
3. Foreground ground: compare the paving and gravel at the camera with the photo at full resolution and make it hold
   up (stone grain, joints, dust, small stones, wear).
4. Night: the ground in front of the wall, warm-lit as in lv-night-10250.
Nine-crop from the default view by day and night, then DONE. Do NOT commit; stop your server.

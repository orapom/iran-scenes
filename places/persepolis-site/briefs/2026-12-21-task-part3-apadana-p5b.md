<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana-p5b.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Persepolis part 3, the Apadana, pass 5b: finish pass 5 (orchestrator, 21 Dec 2026)

Pass 5 (TASK-part3-apadana-p5.md: read it whole, it is your brief and its rules apply) stopped at 01:53 when its
account ran out, after measuring the scans (see PROGRESS-apadana.log, 01:35 lines) and changing apadana-figures.js,
apadana-relief.js, apadana-stone.js, apadana-stair.js (uncommitted; `git diff origin/main -- src/scenes/persepolis-site/`
shows them against the live version). Its comparisons apa-p5-cmp-relief*.jpg showed faces with eye, nose, lips,
curled beards and the banded hats, a handled vase. Still wrong there: hands as a block of bars instead of open hands
holding a bowl; smooth bodies (the sleeves' rows of folds missing); pale round holes on the chests; the hair bunch at
the nape and the ear missing.

Log first line "PASS 5B". First make sure the build works and the page loads with no console errors. Then fix those
four, finish pass 5's targets and ALL its checks (apa-p5-cmp-scan, apa-p5-cmp-relief*, mid, far, default view day and
night, desktop and phone, explore walk, frame time, first load), log the three biggest remaining differences, DONE.
Scans stay LOOK ONLY: nothing of them (mesh, texture, sampled depth map) may be used directly as our geometry; our
figures are modelled from the measured numbers. If a tool cannot run (a headless browser, a server),
log exactly what failed and carry on with what you can.

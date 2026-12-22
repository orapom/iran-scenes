<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana-p3.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 3, the Apadana, pass 3: the reliefs and the capitals (orchestrator, 20 Dec 2026)

Same rules and files as TASK-part3-apadana-p2.md. Port 8298; OUT=dist-apadana BUILD_EXTRA=persepolis-site; log to
PROGRESS-apadana.log with real `date +%H:%M` AS YOU GO, first line "PASS 3", last DONE; do NOT commit; stop your
server. No names of people or companies in any repo file. Edit only apadana*.js (and the apadana metas in parts.js).
The Apadana is LIVE: keep it working, and keep the default view near 6 ms. Every comparison from the photo's own
standpoint and lens (pass 2's solver).
Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account while
the second account is full; proceed without asking.

## 1. The reliefs (east stairway first, then north)
Pass 2 left them flat and soft: a 7.5 cm height field with soft outlines. The real carving is up to ~10-15 cm deep with
near-vertical cut edges, so in raking light every figure has a crisp shadow line and the drapery folds are sharp
ridges. Measure from close photos (cm-04 and the others in refs): figure height, relief depth, the gap between figures.
- Carve as geometry close up (displaced mesh or sculpted figures with undercut, sharp edges), with a normal/parallax map
  further out and a flat texture far away (LOD by distance). Edges must stay sharp in raking light.
- Every delegation different, as the photos show them in order (dress, headgear, hair, gifts: animals led by a rope,
  vessels, cloth, weapons, a chariot), each led by a guide who holds the hand of its leader; the cypress trees between
  delegations; the guards with spears and shields on the upper rows; the lion-and-bull panels in the triangles; the
  central panel as it is today.
- Stone and wear as in the photos: dark grey polished faces where the figures are, pale breaks, losses along the
  joints, lichen and staining by panel.
Shots: apa-p3-relief-close (1.5 m away, raking light), -mid (8 m), -far (the default view), beside photos.

## 2. The capitals
Up close the composite tops are noise-eroded lathes. Model them as carved: the bell, the palm crown with its leaves,
the vertical block with the double volutes, the impost of the beasts (double bulls, lions, griffins) broken as each
standing column shows it today (by grid position, from photos, logged): sharp broken planes, not smooth erosion.
LOD: the carved detail near, a simpler version far. Shots: apa-p3-cap-close beside a close photo of the same column.

## Check
apa-p3-cmp-relief, -cap, -sw, -mount by day and night; ?part=apadana-east-stair; the default view day and night,
desktop and phone; cost (load under 6). Log the three biggest remaining differences. Last line DONE.

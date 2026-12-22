<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana-p5.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 3, the Apadana, pass 5: relief figures measured from 3D scans (orchestrator, 21 Dec 2026)

Same rules and files as TASK-part3-apadana-p4.md (port 8298; OUT=dist-apadana BUILD_EXTRA=persepolis-site; log to
PROGRESS-apadana.log AS YOU GO with real `date +%H:%M`, first line "PASS 5", last DONE; do NOT commit; stop your
server; edit only apadana*.js and the apadana metas in parts.js; no names of people, companies, museums or sites'
owners in any repo file). Keep the default view near 6.8 ms and the first load near today's: measure both.
Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account while
the second account is full; proceed without asking.

## New references: 3D scans, LOOK ONLY
These are real scans of Persepolis-type reliefs. Their licences (CC BY, CC BY-NC) do NOT allow shipping them here, so:
never download their mesh or textures into the repo or the build, never trace their geometry vertex by vertex. Open
them in the browser in the site's own 3D viewer (or its embed URL https://sketchfab.com/models/<uid>/embed), turn
them, light them from the side, take screenshots into refs/scans/ (outside the repo), and MEASURE:
- the Immortal guard, whole figure: https://sketchfab.com/3d-models/persepolis-achaemenid-immortal-1089033c7c
- a head fragment (eye, curls, hat): https://sketchfab.com/3d-models/relief-detail-head-b517d6a992
- also look at: https://sketchfab.com/3d-models/relief-of-north-stairs-of-apadana-persepolis-3cbaa2ba12864556b330049e3e2c0a32
  and https://sketchfab.com/3d-models/lion-vs-bull-relief-apadana-staircase-732d6e90be124e1a8ffc209eb3c49da2
Measure in figure-height units: relief depth at face, shoulder, robe, hand, spear; edge profile (how the outline
falls to the ground plane); snail-curl diameter and spacing in hair and beard; eye length and shape; nose and lip
profile; ear; fold count, spacing and fan angle on the robe; the hand closed round the spear; the shoes. Write the
numbers into the log. Then model OUR OWN figures from those numbers and the photos.

## Targets (pass 4's three biggest differences)
1. Faces: a real profile (brow, almond eye with lids, straight nose, lips, ear), curled beard in rows of snail
   curls, curled hair bunched at the nape. Within 2.2 m this must read like the scan screenshots.
2. Hands and gifts: hands with fingers closed round shafts; gifts (bowls, vases with handles, cloth, rings) with real
   shapes, not boxes.
3. Depth and polish: low relief at the measured depth (no statue-like figures), smooth polished planes, no noise,
   no round "bullet holes" (damage is chips along edges and lost faces only where the photos show it).
4. Animals: rounded but carved (rams, camels, horses, the bull and lion) with muscle planes and curls, not smooth
   balloons.

## Check
apa-p5-cmp-scan: our guard and head beside the scan screenshots from the same angle and light; apa-p5-cmp-relief
(the same three photos as pass 4, each from its own standpoint); mid and far; default view day/night, desktop and
phone; explore walk along the east stair (no stalls); frame time and first load. Log the three biggest remaining
differences. Last line DONE.

<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana-p4.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 3, the Apadana, pass 4: sculpt the relief figures (orchestrator, 20 Dec 2026)

Same rules and files as TASK-part3-apadana-p3.md. Port 8298; OUT=dist-apadana BUILD_EXTRA=persepolis-site; log to
PROGRESS-apadana.log with real `date +%H:%M` AS YOU GO, first line "PASS 4", last DONE; do NOT commit; stop your
server. No names of people or companies in any repo file. Edit only apadana*.js (new files apadana-*.js welcome) and
the apadana metas in parts.js. The Apadana is LIVE: keep it working; keep the default view near 6 ms and the first
load near today's (8 s on a first visit to the live page, build ~1.5 s): measure both.
Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account while
the second account is full; proceed without asking.

## Why
Pass 3's reliefs are a drawn height field: beside the photos (apa-p3-cmp-relief.jpg, cm-04) they read as flat
cut-outs with stepped outlines, block hands and post legs. The real figures are modelled bodies in low relief: soft
rounded planes, profile faces with eye, nose, lips, curled beards and hair in rows of snail curls, hands closed round
spear shafts and bow cases, the Persian robe's fanned pleats falling in long sweeping folds, the Median coat and
trousers, the round felt cap and the fluted crown, quivers and bow cases on the shoulder, shoes with straps.

## How
1. Sculpt a small set of figure types as real 3D low-relief shapes, the way gate-sculpt.js made the bulls (signed
   distance shapes meshed with marching cubes in Web Workers), or with the installed sculta tool where it fits: at
   least the Persian guard with spear, the Median guard with spear and bow case, the Persian and Median dignitaries
   (the upper rows), and 4-6 delegation types with their gifts (an animal led by a rope, vessels, cloth). Proportions
   and depth from close photos measured in px against the 1 m register; depth up to 10-15 cm with near-vertical cut
   edges at the outline, the body modelled within.
2. Variety: each placed figure varies its type by a few parameters (beard, headgear, which hand holds what, small
   pose changes, damage: lost faces, broken edges, chips along joints as the photos show by panel).
3. LOD: the sculpted mesh only for figures near the camera (a window that follows it, as pass 3's near window does);
   pass 3's relief atlas stays for mid and far. Build the meshes in workers, off the first frame, so the page is ready
   as fast as today; fade between levels without popping.
4. Stone: the dark grey polished faces, pale breaks, orange staining by panel, as in the photos.

## Check
apa-p4-cmp-relief (cm-04 and two more close photos, each from its own standpoint and light), raking light close,
mid distance, far; the default view day and night, desktop and phone; explore mode walking along the east stair close
to the reliefs (no stalls); frame time near the reliefs and the default view; first-load time (cold and warm). Log the
three biggest remaining differences. Last line DONE.

# Working out a place

Plans, cameras from photos, satellite pictures, rooms nobody drew. Ruins in two states: [eras.md](eras.md). Mountains, woods, gullies: [land.md](land.md). Scores are realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**No plan to be had? The order that works:** (1) origin, north and height datum; (2) the map's outline (`tools/sitemap-from-osm.mjs`) laid on the satellite picture; (3) the numbered list of point 1;
(4) photos sorted by wall and room; (5) cameras solved, best photo first, on corners of that outline (point 4); (6) heights and rooms read off them, each with its
grade (point 7); (7) `sitemap.js` with everything on it, greyed; (8) a rough model, looked at from above (point 6) and from the photos' own spots, before any detail.

**1. Number the real place first** (23 Dec 2026; several scenes). On the satellite picture and OpenStreetMap give every court, building, street and open ground inside the place and
about 100 m round it a number; one row each in the parts list and on the map, "unknown" allowed. `node tools/check-missing.mjs <id>` lists what the map lacks. The satellite picture: the free basemap in [SOURCES.md](../SOURCES.md);
156543 x cos(latitude) / 2^zoom metres a pixel (tiles of 256). A few minutes. Five passes of one shrine missed whole courts because its list came from
articles and photos, and photos show the front; at Persepolis 39 places were missing and 8 "built" marks had to go. Show the numbered picture to the owner with one question (what is
missing?) and go on building.

**2. Get the measured drawings before the first build, not at pass five.** Nomination files of world heritage (one held 584 pages with plans of every building of a palace), excavation
reports, heritage bases, theses: [sources.md](sources.md). Being late cost Bishapur a temple, an iwan and a fortress built twice (temple 5/5.5 to 5.5/6.5 after the rebuild); a garden pavilion built from
one face-on photo looked right and was 17 m wide for 12.6 (accuracy 6 to 7.5 with the plan, different judges).
- A PDF plan often holds its lines as numbers: PyMuPDF, `page.get_drawings()`. Truer and faster than measuring a picture (madrasa of Bishapur 5/5 to 6/7).
- A scan with filled walls: turn it to the scene's axes, check the scale on a written dimension, trace by script. Examples to adapt (one site's numbers are written in): `src/scenes/shahr-e-sukhteh/gen/trace.py`, `gen/whole.py`, `gen/net.py`.
  Keep outlines of the standing wall, not centre lines; both states then rise from the same outlines. Persepolis: about 150 rooms, 10 minutes from plan to clean lists.
- Give the whole plan ONE net of shared lines, each spot one label (wall, room, door, court, outside). Walls, roofs and door heads traced each by itself gave fins, slits and hanging beams; the net ended that
  in 13 buildings at once (`gen/net.py`).

**3. Lay it on the satellite picture.** Three ways, from quick to exact:
- by correlation (walls against light and dark: place, turn, scale; about 90 lines of scipy, results in `src/scenes/bishapur/rooms/plan.js`);
- by least squares over named points. Look at each point's own error: one wrong gateway had turned a whole plan by 7 degrees;
- an old survey that bends: thin-plate spline through 20 to 30 points, 3 to 9 m of error down to under 1.7 m. Prove it with something not used in the fit.

Read the picture's origin from its tile numbers, never by eye (11 m off at Radkan, 7 m at Shahr-e Sukhteh). Read an edge by script, not by eye: average the brightness along strips 2 m wide lying across it, and take the place
halfway between the light and the dark side; by eye a turn of 0.7 to 1.8 degrees
was read as 2.2 to 2.5. Fix the frame (origin, turn, all outlines on one sheet) before the second building, else buildings push each other by metres.

**4. Solve the photo's camera before shaping anything by eye.** At Chogha Zanbil the mound's outline was changed by eye in most passes from 2 to 26 and stayed the first fault; a solve settled it.
There is no shared tool yet; this is enough for one photo (tested on made-up points, 25 Dec; add a lens bend for wide lenses):
```python
import numpy as np
from scipy.optimize import least_squares
def cam(p, X):                                  # x, y, z, yaw, pitch, roll, f (pixels); y up, yaw 0 looks to -z
    (sy, sp, sr), (cy, cp, cr) = np.sin(p[3:6]), np.cos(p[3:6])
    R = np.array([[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, sp], [0, -sp, cp]]) @ np.array([[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]])
    q = (X - p[:3]) @ R.T
    return np.c_[p[6] * q[:, 0] / -q[:, 2], -p[6] * q[:, 1] / -q[:, 2]]      # pixels from the picture's middle, y down
def solve(X, uv, starts):                       # X: n x 3 metres; uv: n x 2; several starts, the best wins
    best = min((least_squares(lambda p: (cam(p, X) - uv).ravel(), s, loss='soft_l1', x_scale=[10, 1, 10, 1, 1, 1, 1000]) for s in starts), key=lambda r: r.cost)
    return best.x, np.hypot(*(cam(best.x, X) - uv).T)     # the camera, and each point's own error
```
Several photos at once, with matched points: `src/scenes/shapur-cave/blender/survey/`.
- Take many marks: corners, tops, long edges as lines, on BOTH faces and at different depths, near ground points too. Eye height and lens fixed only when known (the photo's data on Commons: `imageinfo`,
  `iiprop=metadata`). 10 corners with an assumed eye height stood 90 m too far off; 19 edges gave 2 px.
- Look at the residuals, then prove it with a second view or the satellite roof. An error of 54 px of 600 was taken for "the photo does not agree"; with tops of columns, a parapet traced as a line,
  "hidden behind" as a limit and 90 different first guesses it became
  7.7 px and the camera moved 50 m.
- A model that "does not look like the photo" may be right with a wrong camera (gate of Persepolis, three passes of changed stone; the plan was right within 1.5 px).
- Several photos of one building together with its map outline, all cameras and sizes at once (least squares): 1 to 8 px, openings agree to about 0.1 m. Used for some 20 rooms at Saadabad, the dome of the
  shrine in Shiraz (480 edge points on three photos, 0.3 m corrected; dome 6/6.5 to 6.5/7).
- A column field: try every assignment of columns on the grid, keep the one with the small error (3 px against 47).
- Two photos from one spot at different zooms: four points seen in both give lens and place; a stepped plan in five minutes (Nazar Garden, service building 5/3.5 to 6.5/6.5).
- Time and shadows give the compass bearing (a pool had been a quarter turn wrong through six passes: 5/3.5 to 6/7). The times of a set of photos tell which path they show.
- A mountain ridge (elevation data) places old prints and plates, and landscape photos: compute the skyline for a guessed spot, match named peaks, move the spot (Damavand 12 points within 7 px; the view of Pishkuh moved 90 m onto the real lookout:
  `src/scenes/pishkuh/gen/sky.py`).
- A lost state: solve each old photograph first, then render the model from that very spot beside it (Al-Baqi about 1910: a door's direction, four errors and a tomb that could not have stood there; 6/6 at its first review).
- An unknown thing (a wreck): choose the camera with a grey model and a dozen cheap trial frames before any detail. It was finished twice from a view in which nobody saw what it was.

**5. Rooms without a plan.**
- A 360-degree picture: its corners give the plan, one known length the scale. First find how many degrees the strip covers; the corners must come out near 90 degrees. A preview is enough.
- A fisheye straight up: 16 known points solved for lens, place and the unknown bay (5 minutes).
- One straight photo: vanishing point first, then every size falls out. When the first straight photo of a room turns up, rebuild the room from it in one go (mosque 5/5 to 6/5.5 in 14 minutes, seminary 6/6.5 to 6.5/7 in 8).
- Hold the camera inside the room or in its doorway: a free focal length drifts out and still gives small errors.
- Film: a walk or a pan settles which door leads where, which still photos never do. Cut frames densely round each doorway.
- Prove each placed room a second way: windows inside fall on windows outside, a mirror shows its own place, a published floor area.
- A hall whose place will not settle: write for each picture only what it proves, then look for the one plan in which all are true (20 minutes after three passes without an answer).

**6. Look from above, in metres:** `node tools/plan-view.mjs <base url> <id> <out.jpg> --hide tree --outline` (your build served, `sitemap.js` there, Playwright), beside the satellite picture, once
per review; once more with the near models on (it showed a wrong
material on a river bed). It found an avenue 5.6 m off and a playground 4 degrees off that all slanting views had missed. `--outline` draws the site map over the scene:
a map that misses its scene by metres is a fault to mend, not a remainder. Lay the streets over it too: OpenStreetMap itself can be 12 m off.

Test for a mirror image as soon as the axes are set: stand at one named thing in a photo and in the scene. "x north, -z east" is left-handed; a whole mosque was mirrored through four passes and several reviews.

**7. Mark how sure each number is** (GUIDE 3.3): A published measurement, B off a scaled plan or satellite picture, C off a photo (say whether its camera was solved), D assumed. "Simplified",
"nominal", "slightly" are gaps: Known gaps and report to the owner. A number
without a source says "guess".

**8. Let a program walk it:** `node tools/check-walk.mjs <id> [--reach]` (map jumps and closed doors; for scenes whose ground is a function, on grids `tools/walk-explore.mjs`), and for a town a ray
test of every room for floor, ground and ceiling (`src/scenes/shahr-e-sukhteh/gen/check-rooms.mjs`) and of
walls lying in one plane (`gen/check-planes.mjs`: 1,088 flickering pairs found). They find what no picture shows: ground through floors, stairs into ceilings, sky between wall and roof.

### Parts nobody photographed
- Look three truly different ways first (CLAUDE.md, "Don't give up easily"). Then build it plainly for walking, name it "inferred" on the map and in the README, and spend the time where photos exist: such insides stay
  at 3.5 to 4.5 in accuracy whatever is spent (eight rooms of the bazaar at Kazerun, through all scorings).
- No door, room or stair behind an opening nobody has checked: at two palaces a "hall" and a "central stair" were torn out in the next pass, as held photos showed two windows and an unbroken base.
- A large thing taken from a caption is the worst guess. Look for photos of THAT thing: the "domed tent" was a dry fountain, a "roof" the seats of a show (4.5/5.5 to 5.5/6.5 once settled).
- A town of unknown houses: by rule from a seed, own rooms, doors and stairs, joined and tested by the room walker (`src/scenes/shahr-e-sukhteh/gen/city.mjs`, `join.mjs`), named inferred.
- The lost half of a carving can follow its twin elsewhere; say so.

### A site of many buildings, two scenes that touch
- One small contract file first (frame, floor heights, passages, bounds, who builds which wall), then a worker a section, each with own files, logging `NEEDS <file>` instead of touching another's
  (Masjid al-Haram: halls, gates, the Kaaba's inside in under an hour, 3/5 to 5.5/7.5). Look
  afterwards for things built twice and slabs through a neighbour's gate.
- Touching scenes: one world behind two addresses (`src/scenes/medina/world.js`, `src/scenes/bishapur/world/`), the same metres per degree on both sides.

## What did not work, and why
- **Trusting a scale bar.** Four drawings were wrong: 1.146 times, 2.5 times, half, and a broken side that writes 34.40 m over 26. Take written lengths, look for break lines, check against a second source.
- **Right ratios taken for the right size:** a mansion 1.29 times too large with all ratios right to 1 %. One absolute length from a plan, a person or a door.
- **Satellite roofs taken for feet.** Roofs lean (at Medina 0.60 m east for each metre of height), and OpenStreetMap outlines traced from such a picture are right at the foot on one side and off by
  the lean on the other (6.6 m). Compare both sides of a
  tall building. Take the lean from ONE tower inside the picture whose foot and top both show, never from a second source's foot: a first value of 0.49 came from map feet that were off themselves, and everything placed with it had to move again.
  Several pictures together showed a cut corner of 10.6 m that six passes had missed. The picture is also bent by itself: one spot is no better than 1 to 2 m, a row of equal things is.
- **Published heights that do not fit each other:** at Najaf 17 m wall, 35-38 m minarets and 42 m dome were all too tall (12.3, 29.7, 32.65). Solve several photos together and trust the group that agrees; one photo alone gave Karbala's dome wrong.
- **Taking a scaffold, a feast's cover or another year for the building.** Three photos of one month are one witness. Never move a real thing to fit the frame: move the camera (a statue's pond, four rounds).
- **Trusting captions and prints.** Some "photos" of holy places are generated, with impossible layouts: check against the plan, list the rejected ones in NOTES.md. Photos filed under the wrong
  palace, mirrored (three in one scene) or stretched. Compare with all rooms of the complex, the plan and a second photo.
- **A claim about place from one crop** ("the band is on the west wall"): look for the picture that shows the corner first.
- **Building after a film that shows something else in the same court.** Date the film, tie it to the spot by a second mark.
- **Refining the surface before the shape is right:** nine passes of finer tile on a "pointed vault" that was a flat coved ceiling. A border that runs dead straight in the photo had said so all along.
- **Looking at the plan corner by corner:** new small remains turned up in twelve passes. Number every line of the plan once, sector by sector.
- **A height field for whole buildings:** melted edges. Good for rounded ruins, trenches and walking in one go (Shahr-e Sukhteh, building 1 today 6/7).
- **The published text against the digger:** sixteen columns from a satellite fit and a secondary paper; the excavators' books gave ten.

## Open: not good enough yet
- No shared camera solver, photo overlay, plan tracer or room sounder in `tools/`: each scene wrote its own, most lie in private work folders.
- Photos of different years disagree. Choose the year the scene shows, write both dates down, tell the judge.

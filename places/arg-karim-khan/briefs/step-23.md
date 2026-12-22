# Step 23: frame time, the picture unchanged
**Changed:** new `view-cull.js`, called once in `arg-karim-khan.js`; branches in the shaders of `surfaces.js` and `materials/night-glow.js`.
**Cause found** (objects hidden in turn, frame by frame): the big meshes are merged by material over the whole place, so 1.5 million triangles were worked through in every
view, the bath's included. At full resolution the shared masonry shader also worked out every night flood by day, and the wall-stain noise on every floor.
**What it does now:** corners that are the same in every value are joined; the triangles of big meshes are sorted into 15 m cells and only the cells in the frame are drawn;
instanced parts are split the same way; what the 12 m walls hide is left out (court from the square, town from the court), with the open gate as a window through which both show;
what is inside the rooms is drawn from 16-95 m only (farther when zoomed in); orange crowns nearest first. It is settled for the very camera the frame is drawn with.
Shadow map and explore mode's height field still get everything.
**GPU, 2560x1600, least of 30 frames, three runs each; before and after served side by side, load 55-105** (`gpu.txt`; medians there too, far higher under this load):

| view | before day / night | after day / night |
|---|---|---|
| street | 5.7 / 5.7 | 3.4 / 3.3 |
| gate | 5.4 / 8.1 | 4.1 / 3.7 |
| garden | 10.4 / 7.8 | 5.0 / 5.2 |
| aerial | 8.6 / 8.7 | 5.7 / 5.2 |
| rooms | 7.7 / 6.1 | 4.5 / 4.9 |
| bath | 5.1 / 4.5 | 2.7 / 2.8 |
| warm room | 6.2 / 5.7 | 3.4 / 3.7 |
| footing | 5.8 / 5.8 | 3.5 / 3.6 |

The machine was not quiet (load 40 at best), and the garden, aerial and rooms "before" values were caught in busier minutes: at load 45-90 the old build gave 5.7, 6.0 and 5.6.
Fair reading: about 2.3 ms less outside, 0.7-1 ms less in the court, rooms and aerial. The aerial by day is the tightest: 5.0-5.7 at the least, one of the last three runs 6.9.
**Pixels** (same frame, clocks stopped, published version against this; `pixels.txt`, 18 views, day and night): at most 0.06 % of pixels differ at all (flights over the walls, distant
windows), 0.03 % in the opening views; street, rooms and warm room 0.000 %.
**Checked:** console clean; explore grid the same (blocked cells 5259 and 5259 of 97,227); start-up and longest stop no worse (check-freeze, in turn); phone street and garden.
**Not checked:** a really quiet machine; a phone's own GPU. Draw calls rise in the aerial (187 to 258) and garden (141 to 275).
**Missing:** the court's flags (179,000 triangles) and the parapet lozenges have no lighter far version; that is the next saving if one is needed.

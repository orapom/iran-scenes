# Build log: PROGRESS-pass2.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:49 pass2 start: read TASK review, pass1 log, brief
20:51 refs reused from pass 1 (128: non-Commons 80 = Stanford 25, pbase 24, alibaba 14, digikala mag 7, snapptrip 5, night 2; Commons 48). Best day: c09 (car park, portrait), c23, c11, stan_014; night: twan_night1
20:51 baseline frames (day 9.05 ms desktop / 5.55 phone, start-up 1.4 s) vs c09/c23/c11 — 10 biggest differences, worst first:
  1 rock surface: quilted loaf of rounded pillows + criss-cross seams; real = few long continuous parallel beds dipping ~38deg down-right, sharp broken edges, deep clefts
  2 rock silhouette: rounded smooth crest; real = blunt overhanging left end, jagged knobs on the crest, notch past the middle, long slope down right
  3 scale: camera 640 m off at eye level, rock ~30% of frame; phone a small strip — must tower
  4 castle on crest unreadable: tiny railings; need walls, stair path, scaffolding, shelter roofs
  5 rock colour: uniform chocolate; real mauve-pink-grey to brown, pale lichen, dark stains
  6 night: near black, rock dark red; real moonlit cool grey rock, clear edge, warm village pools
  7 houses: plain toy boxes, no doors/eaves/porches/clutter, scattered not grouped
  8 foreground: round bushes on flat gravel, pasted look
  9 no fine cracks on the rock (only geometry seams)
 10 right hill bare khaki, no terraces
21:02 rock rewritten (rock.js): ~20 long beds of irregular thickness (11-32 m) dipping 38deg down-right, each a sharp overhanging lip with a deep cleft under it and a back sloping to the next; beds wander slowly, fade and swell along their length, broken into long blocks with small steps; thin layers and knobs inside beds; 4 joints from the crest; crest re-measured from c11/c23 (notch at 0.45) plus ridged knobs; blunt west end overhangs ~30 m at the top with bed noses. No cross-seam grid. 520x220 grid, self-shadow baked.
21:02 camera: desktop moved to the village edge 465 m from the face at eye height (rock ~45% of frame height, looking up); phone from 760 m, aimed left so the blunt end and castle fill the width (~25% of height)
21:02 new fore.js: dirt lane with ruts, dry-stone walls of instanced rounded stones (4 courses, gaps, fallen top), 10-blade swaying grass tufts (straw/green), loose stones; round bushes removed; meadow clearing in front of each view; willow, walnuts, poplars moved off the blunt end
21:02 houses rebuilt: stone plinth, mud plaster or rubble walls, framed doors and windows with sills, wide eaves with fascia, ridge cap, stove pipe, verandas on posts, woodpiles, barrels, yard walls; grouped near the lane and on the slope
21:02 crest: rubble walls with mud caps, tower block, three sheet shelters on posts (underside visible from below), scaffolding tubes+planks, stepped visitors' path with railing down the east slope, flag
21:02 night: rock desaturated to cool grey by moonlight (key 1.5 blue-white), lamps on posts, warm pools of light on the ground under lamps and before lit windows
21:02 rock texture: 200 fine cracks along/across the bedding; less painted stain in clefts (shadows from geometry), stronger key/lower ambient
21:05 cost (preview machine, measured at low load): day desktop 6.25-6.8 ms, night 7.0 ms, phone 3.8-4.9 ms (damavand ~8 there); with the machine at load 29 from other agents the same build reads 10-13 ms. Build work 1.04 s (rock 288, terrain 339, trees+houses 207, tex 173 ms), page start-up 1.5-1.8 s headless. 1.5 M triangles. Console: only the favicon 404.
21:05 fresh-eyes check against c09, c23, c11 (day) and twan_night1 (night), desktop 1280x800 and phone 375x812: sun and moon fully in frame on both; rock towers (desktop ~45% of the frame height, phone the full width with the blunt end); silhouette matches c11 (blunt overhanging west end, knobbed high crest, notch at 0.45, long fall east); long parallel diagonal beds with shadowed clefts, no second seam set; night rock moonlit cool grey with a clear edge and warm pools of light in the village.
21:05 still differs: the beds are a little more evenly spaced and straighter than the real ones, and their surfaces are softer (the real lips are sharper and more broken); rock colour is a touch browner than the pink-grey of c09 in full sun; crest ruins and shelter roofs are generic boxes (the real roofs are harder to make out from below anyway); houses are simple and their windows a bit modern; the near wall stones are rounder and more even than a real dry-stone wall; no cars or people; the start-up of 1.5-1.8 s is slightly over the 1.5 s budget.
DONE
```

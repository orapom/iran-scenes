# Carved figures and ornament, drawn after the original
Statues and reliefs made from memory look like dolls. Here every body, fold and hem is drawn as a named line over a photo laid flat, gets its height from the shadows, and a script makes the stone; tile mosaic and painted tile are
drawn the same way, piece by piece. What ships is our own drawing: no photo, no texture from one, no scan. Trial pieces, all three in `/parts/`: 2.2 x 2.4 m of the second relief of Tang-e Chogan (`drawn/trial.relief`), a field
of tile mosaic (`drawn/scroll.js`), a painted net of rosettes (`drawn/star-net.js`).

**Does it work?** Two fresh judges a round, told neither which version is new nor earlier scores, each beside the photo; the last round (24 Dec 2026), accuracy / realism, 0-10:

| | now | first version (23 Dec) | the live relief of that day |
|---|---|---|---|
| relief | 7 / 6.5 and 6.5 / 6 | 6.5 / 6 and 6 / 5.5 | 4 / 4.5 and 4 / 4.5 |
| tile mosaic | 7.5 / 7 and 7.5 / 7 | 6.5 / 5.5 and 6.5 / 5.5 | none of the same design |
| painted net | 7 / 6 and 7 / 6 | none | none |

All eight judges of four rounds put the present way first. **The aim of 7.5 for both numbers was reached only by the mosaic's accuracy.** (The kneeling man's neck was made broader after that round, not judged again.) Still blamed:
- relief: faces as masks with too few worn traces of hair and beard; cloth ribbons as rounded worms where the original is thin, sharp and undercut; sword and hems with a dark outline as if laid on; rubble like plates with holes. A
  height sheet cannot be undercut and 2.5 mm a pixel cannot hold a chipped edge: for heads and hanging cloth seen from closer than about 3 m use a real mesh. No mesh was tried here.
- mosaic: the blue ground's pieces are too alike and too round, their blue cloudy; white outlines too clean.
- painted net: worn places look like speckle, the border repeats without the original's faults.

## A relief, step by step
1. **Photos.** As many of the same piece as can be found, in different light, one of them with side light (it shows how deep things are) and one of 10 megapixels or more. Commons categories held sharper ones than image search did.
2. **Flat.** `photos.py flat best.jpg flat-best.png --corners x,y x,y x,y x,y --size 2200 2400 --others b.jpg c.jpg ...`: the best photo by the panel's four corners, the others matched onto it; 1 pixel = 1 mm. Published sizes give the scale.
3. **Read off.** Enlarge pieces of about 85 cm with a 5 cm grid. Write the drawing in one go, from the back to the front: `form` (a body: outline, height, shoulder), `limb` (middle line with breadth and height: fingers, rolls of
   cloth), under each its `rib` (heights of its face), `fold`, `line`, `cord`, `step` (a layer's edge: the best line for cloth), `comb` (n lines between two guides), `curl`, `knob`. Then `chip`, `crack`, `hole`, `worn`, `rough`, `paint`.
   The head of `bake/relief.py` lists them all. A height at an outline's corner (`x,y,e`) makes an edge found (high) or lost (0): give every body both.
4. **Bake and look.** `relief.py bake a.relief a.npz --mm 2` (seconds), `relief.py look`, `relief.py lines a.relief flat.png over.png` (our lines over the photo).
5. **Fit.** `relief.py fit a.relief b.relief --sweeps 1 --photos flat1.png flat2.png ...`: heights, edges and places are nudged (8 mm at most) until our light and shade agree with the photos'. From 0.31 to 0.37 (correlation) in
   3 minutes; good for limbs and bodies. It cannot tell stain from shade: with free fold depths it flattened the folds and gave a worn face a mouth, so depths may only grow a little and small things are left alone.
6. **Side light.** Set the render under the light of the side-lit photo. It showed at once a tall hat that had been taken for bare rock.
7. **Colours by measure.** `relief.py bodies` gives each body two tones (crest, hollows); draw stains and streaks by hand as `paint` lines; `relief.py colours a.relief b.relief --photo flat.png --render ours.png` measures one colour
   for each line, the light of our own render taken out (as with a colour chart: about 350 colours on 5.3 m²). Agreement of hue with the photo, blurred to 26 mm: 0.15 -> 0.89. Do not lay a grid of measured squares over it: that
   would be a small copy of the photo, and we ship none.
8. **Speckle.** What looked like computer stone was salt and pepper in our own colours. Grain belongs in the slopes (light makes it), not in the colour: with the colour grain taken down to a third the stone calmed at once.
9. **Pieces of 40 cm.** Heads, hands, a sword: enlarge 40 cm to 1500 px with a 2 cm grid and draw them again. Leave out what is worn off: combs for hair and beard made ropes of them; a smooth block with two or three folds was nearer.
   A scratched patch nobody can read: `scratches` (rows of marks, never letters).
10. **Grain by measure.** `photos.py bands photo.png render.png` compares their contrast band by band (blurred at 1, 2, 4 ... 64 px): ours had too much at 2-7 cm and too little at 2 mm. Setting that right did more for the stone than any tuning by eye.
11. **Wear with care.** `worn` melts edges and fills the groove at a body's foot. At 0.4-0.6 the stone looked real and the drawing was lost (accuracy 6.75 to 6); 0.15-0.3 is about right.
12. **Measure.** `relief.py check a.relief out.png --photos ...`: 93 % of the photos' strong edges lie within 1 % of the panel's height (24 mm) of a line of ours, 78 % within 0.5 %. The other way 50 %, against 37 % for the same lines
   laid 23 cm aside: that number says little, as faint folds have no strong edge in a photo.
13. **Pack.** `pack.py a.npz x-near.js` and `pack.py a.npz x-far.js --mm 9 --q 60`. Then two blind judges.

In a scene:
```js
import { loadRelief } from '../../lib/relief/relief.js';
const R = loadRelief({ far: () => import('./x-far.js'), near: () => import('./x-near.js') }, { from: 80, close: 14, place: (x, y, z) => [x, y, z] });   // place bends it onto a hollow wall
scene.add(R);   // each frame: R.userData.update(t, dt, camera)
```

## Flat ornament
`tile.js` lays a text of a few KB pixel by pixel in the browser. The lines are told at the head of `tile-draw.js`; look at `drawn/scroll.js` (mosaic, read off a photo) and `drawn/star-net.js` (painted, all from one measured length).
```js
import { loadTile } from '../../lib/relief/tile.js';
const T = loadTile({ drawing: () => import('./my-field.js'), w: 2.4, h: 1.6 });   // geometry: any with uv 0..1 over the panel, for a curved wall
scene.add(T);   // each frame: T.userData.update(t, dt, camera); a small picture from 60 m, the fine one within 9 m, laid 3 ms a frame
```
1. Lay the photo flat, 1000 units broad. Draw every motif from pieces of about 10 cm enlarged nine times: `stem`, `area`, `flower`, `band` (a frame with its beads). Draw **both** halves of a symmetrical field: the original's differ.
   A motif's body first as one outline, its inner pieces over it: nothing gapes.
2. `node bake/fit-tile.mjs` nudges every line onto the photo.
3. `ground` and `bit`s: the middle and shade of each piece of the ground, read off. The pieces grow from there and meet where motifs come close, where a cutter would cut. Joints change their breadth, pieces of one stem only butt,
   every piece has its own shade, tilt and flow of glaze; some are cracked, edges chipped (`worn=`, `specks=`).
4. Painted tile (`look painted`): `motif`, `net`, `within` for the pattern; `wash=` for the second tone inside a shape; `flake` for places where the paint has gone.
5. Set white, turquoise, orange, blue against the photo by their mean and spread, in one light, not by eye.

## Weight and time
| | download | triangles | |
|---|---|---|---|
| relief, near (2.5 mm a pixel) | 80 KB a m² | 13,900 a m² at 12 mm, 2,200 at 30 mm | the live relief: 15 KB and 7,800 a m² |
| relief, far (9 mm) | 10 KB a m² | 800 a m² at 50 mm | |
| mosaic field / painted net | 17 / 3 KB of text, gzipped, and 12 KB for the engine, once | 2 | 1.6 / 1.2 s of work at 2048 px, spread over about 450 frames by `loadTile`, the longest step 10 ms |

A wall of 50 m² near would be about 4 MB: cut it into panels of about 3 m, each with its own `loadRelief`. Frame time of the trial alone (M3 Pro, a busy machine, least of 24), 1280 x 1396: near 1.7 ms with its shadow pass, 1.2
without; mid 1.3, far 1.2. Mosaic at 1920 x 1901: 0.9 ms.
Work, by the clock, by a model: the relief's first version 100 minutes for 5.3 m² (19 a m²), with the tool-making and all judges; the second round, relief, mosaic and net together with new tools and five rounds of judges, about
2 1/2 hours. A bake takes 15 s on a quiet machine, 60 to 90 on a busy one.

## Sources
- Relief: Wikimedia Commons, `File:Sassanid relief in Tang-e Chogan, Kazerun 1.jpg` (CC0, 12 megapixels, the one drawn from), `File:Bishapur (Iran) Sassanid Period.JPG` (public domain), `File:Shapur I relief in Tange Chogan 5.jpg`
  (CC BY-SA 4.0), `File:پیروزی شاپور بر امپراتوران روم - بیشاپور.JPG` (CC BY-SA 3.0); and b083, b091 (side light), r12, r13 of `places/bishapur/SOURCES.md`. Looked at and measured only.
- Size of the panel: `places/bishapur/NOTES.md`, relief II. Depths: judged by shadows, no published section was found.
- The writing scratched beside the horse is modern and was not read: a rough patch without letters stands there.
- Tile: Wikimedia Commons, a museum photo (public domain) of a portal's fragment, perhaps from the shrine of Zayn al-Mulk in Isfahan, 1480-81: search there for `DSC05295 tile mosaic Isfahan`; lower half.
- Painted net: one straight photo (255 px a metre) of the great iwan's back wall, shrine of Sayyid Ala al-Din Husayn, Shiraz (its place's own SOURCES.md, file 1764); only one length, the breadths and the rosette's shapes were measured.

## Changes
- 24 Dec 2026: published. Second round: heads, hands, sword, ribbons, rubble, hanging cloth drawn again; colours measured by line; calmer stone; `scratches`, `skin`, `run`, `spots`. Tile: a new engine (pieces cut from motif to motif,
  each with its own shade and tilt), painted tile, `flake`, `wash`. Worn by bishapur since 24 Dec.
- 23 Dec 2026: made, as a trial.

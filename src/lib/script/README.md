# Script: religious texts as the originals write them

Fixed outlines of real words in a real hand, for tile paint, cut stone, gilt letters, thread and mirror. The rule is CLAUDE.md,
"Religious texts exactly as the originals". One file per hand, each a part in /parts/ (kind "Inscriptions").

| Hand | State | File | Letters from |
|---|---|---|---|
| Thuluth, one line; two or three levels | ready | `thuluth.js`, `bake/hand.py`, `stack.py` | Layla Thuluth 2.0 (OFL), strokes broadened, tall strokes drawn up |
| Thuluth, every piece where the original has it (layout table), interlaced rows, the last yeh turned back into a long line | ready | `laid.js`, `bake/table.py` | the same |
| Thuluth as dense as the old tile bands (`dense`) | ready | `dense.js`, `bake/table.py`, `near.py`, `share.py` | the same |
| **Thuluth drawn after the original**, stroke by stroke: no font | ready | `drawn.js`, `drawn/*.draw`, `bake/draw.py`, `trace.py`, `ground.py`, `take.py` | the original itself, read off the photo; our own nib |
| Naskh | ready | `naskh.js`, `bake/penline.py` | Amiri Bold (OFL) |
| Nastaliq, one line or word by word | ready | `nastaliq.js`, `bake/penline.py` | Noto Nastaliq Urdu (OFL), with the Persian letters |
| Floriated Kufic, one line | ready | `kufic.js`, `bake/kufic.py` | Qahiri (OFL), its reh and ain drawn anew; uprights, leaves and blooms drawn here |
| **Middle Persian, Parthian, Greek cut in stone**: strokes noted over the photo, no font | the way is ready, the look scores 6 to 6.5 of 10 | `bake/strokes.py`, `kinds/cut-pack.js` | the original itself; how each stroke is cut is ours |
| Square Kufic (banna'i) | ready | `bannai.js`, `bake/cells.py` | the brick grid itself, read off the photo cell by cell |

No muhaqqaq: no openly licensed font of it was found. Say so in the NOTES row rather than calling a naskh muhaqqaq.

## Light: one call for every band (use this for everything new)
```js
import { inscription } from '../../lib/script/inscription.js';
const band = inscription(ctx, { from: () => import('./letters/front.js'), id: 'nur', width: 14, height: 0.68, look: 'tile',   // the written field in metres; the frame comes on top of it
  ink: '#e9e3d3', ground: '#1d1838', edge: ['#120e22', 0.0015], under: { teal: '#4f8a86' }, frame: [[0.05, '#2f6f74'], [0.016, '#d8cba0']], near: 45 });
band.position.set(0, 9.4, 3.02); scene.add(band);                      // it faces +z, its middle at 0, 0. Nothing to update: it sees the camera itself
```
| `look` | What | Its own options |
|---|---|---|
| `tile` | glazed tile with joints, tilt, shine, the glaze proud at the letters' edge | `tile` 0.2 (metres; 0: none), `rough`, `env`, `glaze: {...}` (../shrine/glaze.js) |
| `painted` | matt colour on plaster, wood, cloth, paper; gilt or brass letters: `ink: { color: '#c8983a', metal: 1, rough: 0.3 }` | `material` (what it is painted on), `rough` |
| `carved` | cut in with a V-shaped chisel; the cut shades itself and shifts as one walks by | `depth` 0.006, `bevel`, `material` or `ground`, `ink` (colour laid in the cut), `shade`, `grain` |
| `raised` | standing out of stucco, stone or glaze, with the shadow the sun throws | the same, `depth` 0.012; `edge`: a rim round the letters; `ink: { color, rough }`: glazed letters |

A ground like old glaze (`tile`, `painted`): `deep: { soft: 0.0026, sink: 1, tones: ['#0f0c18', '#1b1338'], share: 0.92 }`: the layers under the letters are soft at their edge (metres) and come and go, the ground itself
wanders between two tones. +0.2 ms for a band at 3 m, +0.6 where one fills a picture of 2560 x 1600 (machine busy, so only the difference counts). `NUR` of `drawn.js` has it (blind judge, ground alone beside the photo: 6, without it 3.5).
On trial (cut 6 to 6.5, raised 6 to 7 of 10 beside the photo, aim 7.5: compare with what your scene has before changing over): `worn` (metres, `carved` and `raised`: 0.0009 a weathered inscription): crumbled edges, a rounded groove, pits and grain in the stone. With a `material` of your own only the edges and the groove; `grain: 1` adds the pits.
Also on trial: `deep.fade` (0 to 1, `painted`: paint rubbed off in streaks).
For all: `radius` (metres; round a shaft; below 0: inside a drum), `part: [from, to]` (a stretch of the text's length), `pad`, `signs` (colour, or null for none). `band.userData.ready` is a promise. The file is fetched when
the eye comes within `near` metres; until then a plain band in the mean colour stands there. Signs of today (shops, roads) need none of this: a canvas text is enough.

**The first seconds.** The letters need 2 to 8 s in a full scene (the file, the worker, the shader). Until then stands a small far picture that ships with the scene, in the band's own colours, frame and light; the sharp band comes under it
and it thins out in 0.35 s. Make it beside the packed file, 8 KB for the 14 m of the Verse of Light, 3 KB for a minaret's round:
```sh
node src/lib/script/bake/far.mjs src/scenes/<id>/letters/front.js        # -> front.far.js
```
```js
import far from './letters/front.far.js';      // a plain import: it must be there with the first frame
inscription(ctx, { from: () => import('./letters/front.js'), far, first: true, ... });      // first: a band of the opening view is fetched at once, not when it is first drawn
```
Without `far` the band's `material` itself, or its mean colour, stands there, and the page's loading screen waits up to 3 s for a `first` band. `NUR_WHOLE`, `ZALZALA_WEST`, `ZALZALA_EAST` of `drawn.js` have both files in them.
Measured at the shrine at Shiraz: mean colour of the band in the first frame and 6 s later 80 79 82 / 81 79 83 by night, 126 120 108 / 127 120 108 by day.

**Over a wall that is there already, or in a field of its own shape** (25 Dec 2026): `ground: null` (`tile`, `painted`) draws the letters alone, for a tile field or a plaster behind them (put the band 1 to 3 mm before it; nothing is seen until
the letters have come). `outline: [[u, v], ...]` cuts the panel along a rim of its own (stepped lobes), corners in shares of the panel with its frame, from the lower left; the pieces of a long band each keep their stretch.

**Light on a band by night**: `lit: { from: 'above' | 'below', color: '#ffdca8', strength: 1, out: 0.5, off: 0.35 }`: a strip of lamps along it, `out` metres before the wall, `off` metres beyond its edge. Strong at the near edge, thin at the far one,
grazing, so joints, cuts and raised letters show; it comes on with the scene's lamps (`uLamp`), nothing changes for a band that does not ask. Over the front at Shiraz (cold floodlights from below, beside c2018):
`lit: { from: 'below', color: '#cfd8ff', strength: 1.2, out: 1.2, off: 0.9 }`.

**Its file** is made once by `bake/pack.py`, one a place or one a wall:
```sh
python3 src/lib/script/bake/pack.py draw  src/scenes/<id>/letters/front.js nur=nur.draw+vine.draw:1310:6110:3.264:0.68     # drawings: from x to x, metres broad and high
python3 src/lib/script/bake/pack.py lines src/scenes/<id>/letters/lines.js src/scenes/<id>/letters/front.js                 # texts baked before (any hand of the table above)
```
It melts the strokes, finds the true corners and lays calm curves between them, never more than about a thousandth of the height beside the drawing, and reads its own file back. Keep `lines.js` / `*.draw` in the repo: `check-texts.mjs` reads
the words there. Scenes import only the packed file. Old calls stay as they are; `lines(pack)` of `light/paint.js` gives a packed file to `draw`, `bandSheet` and `letters`.

**How it draws** (`light/`): a worker opens the file (`core.js`) and makes distance fields, squares of 256 texels, only where the eye is near (750 texels a metre within about 4 m, 1500 within 2 m), into one shared stack of fixed size (`store.js`);
farther off each band has one calm picture, as large as it is seen. One draw call a band (`look.js`).

| Measured 23 Dec 2026, M3 Pro, 2560x1600 | before (`bandSheet`, 1100 px a metre) | light |
|---|---|---|
| script, zipped, a metre (two or three layers) | 14 KB | 4.0 KB, and not in the first load |
| graphics memory, a band of 3.3 m | 15 MB | 0.4 MB and a share of the stack |
| 300 m in 92 bands | 1350 MB (reckoned) | 57 MB, stack included |
| GPU time, two bands at 3 m | +0.1 ms | +0.2 ms |
| GPU time, bands filling the whole picture | +0.3 to 0.5 ms (6 bands) | +0.4 to 0.9 ms (92 bands) |
| the same in a whole scene (the shrine at Shiraz), four pieces of writing 3 m before the eye over half the picture | not measured | +1.4 ms (5.3 to 6.7), glaze included |
| a band appears for the first time | 50 ms to paint its sheet, then a frame of 10 ms, up to 220 with its shader | longest work in a frame 1.4 ms, none missed |
| blind score, two judges, half a metre | 6.0 to 6.4 | 8.8 to 9.1 |
| 3 m | 7.7 to 8.0 | 8.0 to 8.3 |
| 15 m | 6.9 to 7.9 | 7.3 to 8.4 |

The new one won all 14 pairs with both judges (15 m after one mending). Measured on the two stretches as they were in the evening of 23 Dec. The aim of 3 KB a metre is met by bands of one or two layers (1 to 3); the dense vine ground in three blues cost 15
by its outlines and costs 5.2 as strokes (24 Dec 2026: a leaf is its two ends, a bow, a swing and a breadth; `core.js` grows it again). The worker needs up to twice as long to open such a band; no frame waits for it.

**Every kind of writing**, each tried on a real original (`kinds.js`, drawings `kinds/*.draw`, photos `kinds/SOURCES.md`). Five blind readings told nothing: every word and every sign read right. Whole score beside the photo, two judges, only the
writing counted:

| Kind | Original | `look` | Judges | Drawn how | Still blamed |
|---|---|---|---|---|---|
| nastaliq | a leaf of about 1600, two half-lines | painted | 7.8 to 9.1 | `propose.py --as outline`, one line of corrections each | small teeth softened, ends a little round |
| naskh in raised glaze | lustre tile, Kashan, about 1300 | raised, `edge` | 7.4 and 8.6 | outlines read off on the grid | glaze too even, the ornament of the ground is not drawn |
| cuneiform | Pasargadae, 14 signs | carved | 7.0 and 8.6 | each wedge by three points of its head and tail | cut looks shallower than it is; the nibs both judges blamed, and the nick in one nastaliq stroke, were taken away after the scoring |
| Kufic in stucco | roundel, Nishapur, 10th century | raised, `worn` | 7, then 6 (the drawing before it, same judge: 4) | drawn anew: the disc with its holes read off (`stucco-pack.js`) | tops too flat, even walls, one plaster all over (the original: gritty grey above, smooth buff below), the two bosses |
| square Kufic | brick, cell by cell | tile | not scored anew | `bake/cells.py` | |
| thuluth | the two bands of `drawn.js` | tile | see the table above | strokes | |

Plaited Kufic was tried (Damghan, 1026) and is not published: 4 of 10, and no blind reader could confirm its words. What would settle it: a published reading, or a photo of more of the band.
Stucco and cut stone stay under the aim of 7.5 after two rounds with this shader. The next try should be another way, not a third round: relief as a height map of its own (rounded, chipped, uneven in depth) or real geometry.

**Cut in stone, from strokes** (Middle Persian, Parthian, Greek; the way was found for the votive column of Bishapur, 768 strokes in about 25 minutes):
1. `strokes.py column photo.jpg flat.png --focal ... --left ... --right ...` unrolls a shaft; a flat stone is laid flat as usual.
2. Note each stroke by eye on enlarged pictures (sharpened: the photo less its own blur), 2 to 8 points, in a strokes file (its form: head of `strokes.py`).
3. `strokes.py snap` moves each onto the middle of its cut and writes how clearly the photo shows it.
4. `strokes.py pack letters/cut.js column=column-strokes.js:-0.4:-0.05:0.4:1.0 --nib .0092 --worn .45` makes the packed file; faint strokes come out narrower and shallower. An intact state: `--worn 0`, and no `worn` in the call.
```js
inscription(ctx, { from: () => import('./letters/cut.js'), id: 'column', width: 0.8, height: 1.05, radius: 0.33, look: 'carved', depth: 0.0014, bevel: 0.0029, worn: 0.0013, grain: 1, shade: 0.15,
  material: stone, ink: { color: '#c9a076', share: 0.55 } });      // with `worn` the ink is the dust in the cut: it tints the stone, deepest in the middle; radius: round the shaft
```
A cut about 6 mm broad is only some 2 mm deep: 4 to 6 mm looked black and hard beside the photo. A blind reading proves nothing here (our readers cannot read the photo either): compare sign by sign with the published edition, and say what is not checked.
For Bishapur's column the first edition is online and draws every line in both scripts: Revue des arts asiatiques 10 (1936), pp. 123-129, plate XLIV (archive.org, `dli.ministry.22037`). The sample here, compared by us with that drawing: in lines 2, 3 and 4
our signs stand in the edition's order; in line 1 the right part agrees (the p and two signs after it), but at its left end the edition has seven signs in «prwrtyn» where we drew six shapes: unsettled. The scene's own strokes are not compared yet.
Scores beside the photo (24 Dec 2026, one strict judge a round, never told of earlier ones): the scene's strokes 5 for letters, 4 whole; read anew over the photo 6.5 for letters, whole 4.5, then 5. Still blamed: cuts too even and too crisp at the
upper edge, stone too smooth and cloudy (the photo's is chipped and gritty in one direction), a few letters thinner than they are. Then broader, flatter troughs, chips in one slanting direction and no more comb-like teeth on the slopes: 6.5 and 6
(the look before it, same judges, 5); still blamed: strokes too clean and even in breadth, stone between them too smooth.

**Quicker to draw: `bake/propose.py`** lays a photo flat, finds the ink by its colour, takes it apart and names the pieces after the known words, counting their dots; a numbered sheet shows it over the photo, and `name` puts right what is wrong.
What it gave on 23 Dec 2026, honestly:
- **One line, sharp photo** (nastaliq): seconds of machine time; what stays is reading the sheet, one line of corrections and a look at worn spots. Unaided it named every piece of one line right, and most of the other wrong, whose words overlap.
- **Interlaced thuluth** (one metre of the Verse of Light): in 6 seconds the long strokes lie as near to the ink as the hand drawing (99.0 % of the ink within 3 %, by hand 99.1 %), 93 % within 0.5 % (by hand 96.5 %). But rings, drops and small
  signs come out as blobs, heads and barbs are missing, crossings have a nick, and no piece has its right name. Looked at beside the hand drawing it is clearly worse: a start for the long strokes, never a drawing to publish.
- So the 7 minutes a metre stand for interlaced bands until somebody measures a whole one made this way; 2 to 3 are likely only for single lines from sharp photos. Relief, worn stone and glaze stay handwork.

## How a scene does it, step by step
1. **Read the photo.** Find the sharpest photo of the band (Commons keeps the full size behind the 1920 px one). Read every word on it, then find the
   verse or the named edition. What you cannot read is not written: it stays a plain band.
2. **Measure.** Lay the band flat (OpenCV `getPerspectiveTransform` on its four corners, about 400 px for the band's height). Note breadth and height in
   metres, the letters' colour, ground, edge, the tall strokes' height, how many levels.
3. **Write `src/scenes/<id>/letters/texts.mjs`:**
   ```js
   export const TEXTS = {
     iwan: { hand: 'thuluth', w: 14, h: 0.68, levels: 2, gaps: 11,          // metres; gaps: small "v" signs in holes of more than 11 cells
       say: [[24, 35, 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ'], ['said', 'صَدَقَ اللَّهُ الْعَلِيُّ الْعَظِيمُ']] },
   };
   ```
   Cut the Quran's words out of the Tanzil text, never type them. If the original spells otherwise (السموات), write it so and add `spelling: true`: the check
   then compares the letters loosely. Leave signs out where the original has none.
4. **Give the layout** (thuluth and nastaliq), if the photo shows it: `photo: [W, H]` (the flat picture's size), `em` (its pixels for 1000 font units:
   an alif is about 1400 units high), and `lay`: thuluth, per word a list of its joined pieces `[letters, x0, x1, baseline, options]`; nastaliq, per word
   `[word, x0, x1, baseline]`. x from the left, y from the top. Options: `{ low: true }` the tall stroke stays short, `{ up: y }` it ends there,
   `{ short: n }` n font units shorter than the hand's own, `{ through: true }` the piece passes across the row above, `{ fix: true }` it does not give way, `{ back: [y, x] }` the
   last yeh turns back and runs right to x at the height y, `{ bare: true }` a last yeh without dots, `{ at: [[n, x, y]] }` the dots of its n-th letter stand at that place of the photo.
   `{ sign: [[n, 'fatha', x, y]] }` the same for a vowel sign of its n-th letter (counted from 0; the name as the "no room for" lines give it); without x and y the sign is left out. Not with `near` or `cross`.
   The example with all of them: `laid-fajr` in `demo/texts.mjs`. A vowel sign is drawn only where its own letter is the nearest one; else it is left out and named with
   "no room for" (fewer signs than the original is a gap to note, a sign at another letter is a mistake). Gap signs: `gapsize: 0.45` makes them small,
   `field: [[u, v], ...]` keeps them inside a field with pointed ends (shares of breadth and height); give them a quieter colour with `signs` in `bandSheet`. `bold: 4` is a slim pen as on most tile bands, 86 (the default) a broad one.
   **Kufic:** `{ hand: 'kufic', w, h, say }`; options `tall` (font units the uprights are drawn up), `leaf: false`, `blooms: false`, `dots: true`. It has one form a letter: a
   band whose letters are plaited or whose leaves differ is to be drawn after its photo, or stays plain.
   **Square Kufic:** `python3 src/lib/script/bake/cells.py photo.jpg "x,y x,y x,y x,y" 23x23 --sheet check.png` prints the rows for `cells: [...]`; draw it with
   `joint: ['#d9cdb4', 0.006]`. A "?" is never filled in from the text.
   **As dense as the original** (thuluth with `lay`): `dense: true` or `dense: { ink: 0.31 }`, without `bold` and `gaps`. Measure the photo first:
   `python3 src/lib/script/bake/share.py photo.jpg "x,y x,y x,y x,y" --sheet check.png` (corners of the written field from the upper left clockwise; `--field` if it has pointed
   ends) prints the share of the ground under ink; both sharp originals measured so far have 0.31 to 0.32, our bands before had 0.25 to 0.28. The baker then picks the pen that gives
   this share and prints it. `dense` also draws uprights on through the row above, draws fathas and kasras long where there is room, puts a sign only where its own letter is the
   nearest and nothing else is close beyond it, and fills the gaps with small signs, each as big as its gap allows. Settings: `least`, `apart` (font units: smaller = more
   filling; 66 and 34 for a close-set band, 115 and 110 for an open one), `sizes`, `pen: [from, to]`, `kinds: ['v', 'hook', 'leaf', 'ring', 'drop']` (ring and drop are true to
   Shiraz, but blind readers took them for sukuns and dots: off unless asked). Compare with a coarse photo through `share.py ... --like <the band's breadth in its pixels>`.
   A photo that is itself blurred gives too high a share (0.42 for a band that has about 0.31 on a sharp one).
   **Single options** in `opt`, without `dense`: `cross: 40` (uprights drawn on across the strokes above, to 40 font units from the edge; never through a dot, a hamza or the
   name «الله», never along another stroke), `near: true` (comes with `cross`; signs by outlines, not cells), `kaf: true` (the stem of a last kaf grows too), `big: 1.1`, `broad: 1`
   (all letters that much higher, broader). In a piece: `stay: true` (its uprights are not drawn on), `full: true` (with `through`: up to the edge whatever it crosses),
   `flat: 400` (the arm of its kaf pressed down so far, where a word stands close over it). A hamza after a joining letter may have its own place: `[['شي', ...], ['ء', ...]]`.
5. **Bake.** Once, from the repo's root (needs node, a C compiler and HarfBuzz's `hb-shape`: `brew install harfbuzz`, or the package `libharfbuzz-bin`):
   ```sh
   python3 -m venv .work/script-venv
   .work/script-venv/bin/pip install fonttools numpy scipy pillow shapely opencv-python-headless
   sh src/lib/script/bake/fonts.sh .work/script-fonts
   ```
   (tried from nothing on 23 Dec 2026: Python 3.14, fonttools 4.63 and 4.69, numpy 2.4 and 2.5, scipy 1.17 and 1.18, shapely 2.2, opencv 4.13 and 5.1 all give the same outlines). Then
   `nice .work/script-venv/bin/python3 src/lib/script/bake/bake.py src/scenes/<id>/letters/texts.mjs src/scenes/<id>/letters/lines.js --sheet .work/<id>/read`.
   In a worktree without its own `.work/script-fonts` add `--fonts <that folder>`. `--sheet` also writes `<text>+signs.png` with the filling signs: that is what visitors see, have that one read.
   Every line it prints with LOOK (a word touching another, a sign without room) is to be looked at. 20 words on two levels take a minute.
6. **Check the words:** `node tools/check-texts.mjs <id>` must end without SIGNS, WORDS or WRONG VERSE.
7. **Have it read back:** give the pictures of `--sheet` (renamed a.png, b.png ...) to an Opus 5.6 worker that is not told the text; it writes down
   what it sees, letter by letter, with doubts. Compare it with `say`. What fails is not drawn.
8. **Draw it:**
   ```js
   import * as T from './letters/lines.js';
   import { bandSheet, draw } from '../../lib/script/ink.js';           // painted: a canvas
   import { letters } from '../../lib/script/relief.js';                 // cut, gilt, mirror: geometry
   const s = bandSheet(T, 'iwan', { px: 650, ground: '#1d2560', ink: '#f3efe2', frame: [[0.09, '#1f7486'], [0.01, '#efe9da']] });
   draw(g, T, 'iwan', x, y, w, h, { ink: '#f3efe2', edge: ['#101430', 0.004] });          // into a sheet of your own
   const geo = letters(T, 'iwan', { depth: 0.012 });                     // metres
   ```
   A sheet is at most 8192 px long: a band of more than about 12 m is sharper as flat geometry (`depth: 0`) 2 mm before the wall, which has no pixels at all.
9. **Write the NOTES row:** words, hand, layout, size, colours, photo, edition, and what is still ours (always: the strokes, unless they were drawn after the original).

Never: reversed (check the uv and the side the plane is seen from), cut off by an arch or a corner, upside down, on a floor, or in a mirrored copy of a sheet.

## Drawn after the original (first choice wherever a photo shows the letters)
Letters of a font set at the original's places have the right words and the wrong writing: small, stiff, far apart. Where a photo shows a band (about 120 real pixels of height are enough), draw it.
A drawing is a text file (`drawn/nur.draw`), one stroke a line: `letter | x,y[,breadth] x,y ... [/ next part] | options`, under the word it belongs to (`= 24:35 عَلِيمٌ`), in thousandths of the band's height.
The stroke bears its letter's name, so `check-texts.mjs` can prove that the strokes spell the words and the words stand in the verse. The photo guides and measures; what ships are our curves under our nib.
Inscriptions of shrines, mosques and other endowed (waqf) places are drawn after the original whether old or recent (owner's decision, 23 Dec 2026; CLAUDE.md); a signature is left out. Elsewhere a living or
recent writer's work gets strokes of our own. Note the age and its source in NOTES.md where it is known.
0. **A proposal** (`bake/propose.py`, see "Light"): for one line from a sharp photo it is nearly the drawing; for interlaced bands only the long strokes are worth keeping.
1. **Flat.** Lay the best photo flat so that one pixel is one unit: follow the two frame lines along the whole band (a line fitted through them, not four corners), 1000 pixels between them, 60 above and
   below. A shaft is unrolled first. Lay a second photo from another day over the first: one shows the pen, the other the marks (ring or comma?) and the ground.
   **A shaft or a dome on a photo from below** is unrolled with a true camera, not with ellipses drawn by hand: the focal length from the photo's own data (18 mm on a sensor 23.5 mm broad and 6000 pixels:
   18 / 23.5 x 6000), two circles a known height apart, the shaft's two edges; five numbers are fitted, then the two frame lines are followed to take out the lens's own bend. `bake/shaft.py unroll` does it, `shaft.py mean` lays two such pictures over each other.
   Two photos so unrolled lay within 0.3 % of the height on each other, and their mean let us read what neither showed: a mim's head, the end of a verse. Look at **every** photo of the place for a band
   in a corner of it: the night picture taken for the front's Verse of Light held both minarets.
   **Only films and small photos?** `bake/frames.py` fits the lens too, lays every picture flat and then all of them into one frame, patch by patch: six pictures, none with more than a third of the round, gave sura 94 without a gap. A film pans: take a frame
   every 0.2 s where a plant or a logo hides something, the next frame shows it. The letters are then drawn on the joined picture (90 strokes and signs a metre, some 25 minutes for 5.4 m).
2. **Read off.** `trace.py ink flat.png ink.npy`, then `trace.py grid flat.png t.png --box 1300 850` for every 800 units. Note each stroke's middle line from the picture, 5 to 12 points, in the picture's own
   pixels under `@ 1300`; breadths only where it runs thin (tails, tooth tops, hairlines). Every sign, comma, ring and v too. `trace.py raw notes.txt a.draw` turns them into units.
   With `--follow ink.npy` 2 to 5 points a stroke are enough: between them the line follows the ridge of the ink (`st` behind a stroke: as noted). A closed head of mim or waw noted as an
   `area` becomes round with `round` behind it (`meem | 6 to 9 points | area round`).
   Options: `head` (alif's head with its barb), `lam`, `leaf` / `tip` (the pointed head of a tooth, with / without barb), `area`, `whole`, `fix`, `pen=gold`, `barb` (a sharp peak and a long barb: uprights that stand alone). A further stroke of the same letter: `ك~(arm)`.
   A word cut by the picture: `…` before it.
3. **Fit.** `draw.py fit a.draw ink.npy b.draw --m 60 [--level .53]`: each line moves to the middle of the ink (16 units at most) and takes its breadth, thick and thin; it stays a calm curve. A higher level, a slimmer pen.
4. **Measure.** `draw.py check b.draw ink.npy overlay.png --m 60 --box 1300 6090`: share of the photo's ink within 3 % of the height of ours, and the reverse. Ours: 0.99 / 1.00 on both bands, 0.97 / 0.99 within
   0.5 %. It proves the places, not the beauty: a band with 0.99 still got 6 of 10 from a blind judge for lumpy edges and blunt tails. Look at it enlarged (`trace.py grid ... --over b.draw`).
5. **The ground.** Loose leaves are seen at once; what the photo shows is a dense, fine web that half sinks into the ground. Make a map of it: letters taken out, each photo evened out and laid over the
   letters (two photos of different days agree at 0.71 on it, so it is no noise), 1000 rows, a column a unit, 0..1, as .npy. `ground.py grow map.npy letters.draw vine.draw x0 x1 --count 27` lays our own
   stems and leaves where the map has most of them and ties them into one plant behind the letters: 14 m in 2 minutes. It writes three pens, `blue` (stems, faint leaves), `teal`, `pale`. A short piece can
   still be noted by hand and joined with `ground.py notes.draw vine.draw`.
6. **Check, judge, read.** `node tools/check-texts.mjs`; a fresh worker scores photo beside ours, same size and light (8 or more); another one, not told the text, reads it. Judges differ by a point or more on the same picture: take two.
   Last scores here (two judges, 23 Dec 2026): Verse of Light whole 7.5 and 8 (6 the day before the ground was grown), layout 9.5, letters 8.5, ground 5 and 6; west minaret 7 and 7.5; east minaret 6 and 6.5 with
   a wrong crest, since redrawn after its own photo. Still blamed: contours a little angular where the photo is weak (east), dots like cut diamonds.
   Fifth round, on photos averaged: west 9, 9 and 9; east 99:6 to 99:7 8, 8.5 and 8; east 99:7 to 99:8, new, 7, 7 and 7 (half of it is a blurred stretch). What a judge or reader misses is looked up
   on the photo: the original leaves out many signs and some dots (the ya of شرقية), and it stays as it is.
7. **Bake.** `draw.py bake lines.js nur=b.draw+vine.draw:1310:6110:3.264:0.68` (from x to x, metres broad and high); strokes with `pen=teal` become the text `nur-teal`. Draw it: `bandSheet(T, 'nur', { pad: 0, under: [['nur-blue', '#2b4059'], ['nur-teal', '#416377'], ['nur-pale', '#668d99']], ... })`.
Time, measured on 23 Dec 2026: about 4 minutes a metre for reading off and fitting, 7 with ground, mending and blind tests. A letter met before in the same hand may be copied and bent to its new place.
8. **What no photo shows** is taken from letters drawn before in the same hand (`bake/take.py`, below), never from a font, and named in NOTES.md with its place.

### Bands drawn, ready for a scene
```js
const nur = inscription(ctx, { ...NUR, from: () => import('../../lib/script/drawn/nur-whole.js'), width: 13.874, height: 0.68 });                                     // NUR, ZALZALA: colours, from drawn.js
const west = inscription(ctx, { ...ZALZALA, from: () => import('../../lib/script/drawn/zalzala-west.js'), width: 7.9, height: 0.95, radius: 7.9 / 2 / Math.PI });       // round the shaft
```
| Band | File (`drawn/`) | Text, pens under it | Metres | After the photo | Our own arrangement |
|---|---|---|---|---|---|
| Verse of Light, front, Shiraz (with «قال الله تبارك وتعالى» before and «صدق الله العلي العظيم» after it) | `nur-whole.js` | `nur`: blue, teal, pale | 13.874 x 0.68 | every letter and sign; 99 % within 3 % of the height, both ways | the leaves' exact shapes; the signature is left out |
| Sura 99, west minaret | `zalzala-west.js` | `zalzala`: gold | 7.9 x 0.95, the whole round | x 0.338 to 0.738 of the round from the left («ليروا» to «أخرجت», 99:6 back to 99:2), two photos | «أعمالهم» to «ذرة» of 99:8 as on the east minaret; the rest; the gold crest beyond its first quarter |
| Sura 99, east minaret | `zalzala-east.js` | the same | the same | -400 to 2640 (99:8 «ذرة» back to 99:6: a day and a night photo averaged) and 2640 to 5640 (99:6 back to «زلزالها» of 99:1, letters and crest: one photo of 5472 px, os1800, unrolled with its own camera; ours lies within 1 % of the height on its ink) | 5640 to 7916: the beginning of 99:1, the basmala, the last words of 99:8, on no photo; more open than the original |
| Sura 94, west minaret, lower band (dated 1367, 1988/89), then «صدق الله العلي العظيم» | `sharh-west.js` (`SHARH_WEST`) | `sharh`: letters only, on ultramarine | 6.234 x 0.73, 270 degrees of a shaft 2.64 m across, from wall to wall | x 1640 to 9040 («العظيم» back to «صدرك» of 94:1): four frames of two films, two photos; soft between 4000 and 5700 | «ألم نشرح لك» and the ص of «صدرك» (8960 to 9710); the end of «العظيم»'s last stroke, behind a plant |
| The basmala and sura 97, east minaret, lower band | `qadr-east.js` (`QADR_EAST`) | `qadr`: letters and the line between the two rows | 6.234 x 0.73, 270 degrees of a shaft 2.64 m across, from wall to wall | x 1690 to 8420: five photos; sharp below the line right of 5950, soft elsewhere, weak between 3400 and 4100 | «ـلع الفجر» at the end (x 1030 to 1690), behind a poster on every photo; the last 0.8 m (x -62 to 1030) is on no photo at all and stays plain ground with the line: more writing may stand there |

**What the original of sura 99 on the east minaret has:** one dot only between the ذ of «يومئذ» and the خ of «أخبارها» (99:4; os1800 at 375 px a metre shows it beyond doubt; two readers stumbled over it). It stays as the tile has it.
**What the original of sura 94 has and its verse has not, or the reverse** (each seen by two readers apart): a ز with its dot too many between «ووضعنا» and «عنك» (left out here; its strokes stand in the first lines of `sharh-west.draw`); no dot under the last letter of «فارغب» (left as it is); the ع
of «العظيم» ends under the word instead of joining the ظ (as it is). The writer's signature (it begins «كتبه» inside the ى of «العلي») and the small date under «الذي» are left out: x 1200 to 1600 is plain ground. The lower bands are framed fields that end at the walls (seen on os0692, os2213, os0421), not rings; so there is no room for a basmala here. The first version of 24 Dec (691b9397, for half an hour) was a whole ring with one: wrong.
Which way it looks: the middle of the field, x 5470, looks straight out from the building's corner; x 5450 faces the camera of os0122, 6330 that of os0132, 3230 that of the film e73jxx9 at 26.8 s. Score beside the photos (one judge, before the last mending): places 9, letters 6.5 to 7, signs 8, whole 7.5, 7, 6.5, 7.5; his ten points are mended since, not scored again. Sura 97 (one judge, before its mending): 6, 7, 6. Its open mims, the toothless ش of «شهر», the small ى over «فيها» and the surplus dots are the original's; three readers stumbled over them, none misread a word.

A round's left end is its right end: it closes. Which way each minaret looks: the middle of the west drawing's photo (0.53) faces the camera of c2015-minaret, of the east one (0.32) that of c2015-masjed.

### The store
`python3 src/lib/script/bake/take.py list` prints every letter drawn so far, how often in which band, and where; `take.py show ح out.png` puts all drawings of one letter side by side. `take.put()` takes a letter or
a word to a new place, moves, stretches and bends it a little, so that no two are the same (its head explains it). Now in it, all thuluth jali on tile, Shiraz, age not known:
`nur` (two and three levels, 0.68 m, slim even pen) 56 words, 29 letters of the alphabet in their joined forms; `zalzala-west` and `zalzala-east` (two levels, 0.95 m, a broader pen, uprights to the edge) 40 words each.
A new hand or period: draw a band of it, put its `.draw` beside these with place and age in its first line, add a row here.

## Fidelity
Endowed places: see above. Elsewhere: old works (the calligrapher dead for more than 70 years) are drawn after the original itself; a living or recent one's text, layout, size and colour are
kept and the strokes are ours. No photo and no texture from one is shipped. The fonts are not shipped either, only the outlines a text uses.

## Check
**What the machine sees of a drawing, and what it does not** (24 Dec 2026). Until then `check-texts.mjs` compared the names of the strokes only: they spelt the word, so a drawing passed in which the shadda of «تحدث» stood over the ث, the ر of «أخبارها» curled up to the ه above two dots of
the row below (read as بها), and «ذرّة» had a cap for its shadda. Eight readers had told of "doubts" there, but nobody had a sharp photo of that stretch. Now it also fails a shadda that stands beside its letter, and names (`--drawings`) every word with other dots or signs than the Quran's
and every ا د ذ ر ز و that runs into its neighbour. Those are questions: tiles tie letters, leave dots out and add some. It still cannot see a letter of a wrong shape, or a dot between two words: for that a **strict** blind reader is asked for a list of sure faults and doubts, not only for the words,
and each item is looked up on the photo. Run over every other drawing: no fault; the 66 questions are the originals' own ways or stand in our tables above, but for three on the west minaret (copied from the east one: the shaddas of both «ذرّة», the dots of the second «مثقال», one kasra too many), mended.
`node tools/check-texts.mjs [scene]` reads every string of every scene against the Quran text; `--list file` writes all texts and all bands still plain, scene by
scene; `--selftest` shows that it catches a changed sign, a missing word and a wrong word.

## The second trial, 23 Dec 2026: density
Two originals of different hands: a stretch of the Verse of Light over the front at Shiraz and a greeting on a dado panel in Najaf (`dense.js`). Same tables, old setting / `dense`: ink share 0.26 / 0.31
(photos 0.31 and 0.32); blind score beside the photo, density 3.5 / 6.5 and 4.5 / 6, whole from 5 m 4 / 6 and 4.5 / 5.5. Three blind readings by three fresh workers. Still missing: the small copies
of undotted letters (ح س ص ع) under their own letters, doubled vowel strokes, strokes that swell and taper, letters stacked inside one word (المحجلين on two levels), about half of the vowel signs.

## The trial, 23 Dec 2026
The right panel over the great iwan at Shiraz (`laid.js`), read piece by piece off one photo of 750 px for 5.2 m. What it taught: lay our letters over the photo with a grid after each
bake; interlaced rows go wrong in the dots first, so place those by hand (`at`); five blind readings were needed, none found a wrong word, all found a dot or sign beside
another letter. Count on three. Blind score against the photo, old set type / this: script 3 / 7, layout 3.5 / 7.5, whole 3 / 7; said to be missing still: the original's
dense irregular filling marks and its closer comb of uprights.

## Changes
- 2026-12-28: layout tables: `sign` puts a single vowel sign at a place of the photo or leaves it out (Kazerun bazaar, sura 106: signs taken for those of the word below). Texts without it keep their outlines.
- 2026-12-24: `trace.py raw --follow ink.npy` and `area round`, from the letters of the shrine of Sayyid Ala al-Din Husayn (sura 105 from the same notes: common area with the ink 0.71 plain, 0.77 followed, the same as its own tool). Without the options the output is the same as before.
- 2026-12-25, `inscription()`: a painted band with a `material` shows its own `ground` until its letters come (it flashed whitish); options `shadow: false` and `bare: true` (inscription.js). Calls as before.
- 2026-12-25, `bake/hand.py`: the sign of the lam of a lam-alif stands over the two, not beyond the alif (a blind reader gave the fatha of «السَّلَامُ» to nobody). Texts baked before keep their places until they are baked again.
- 2026-12-25, `lines()` draws every stored letter: it walked round the melted outline and lost its way where strokes touch («يا فتاح» 16 % of its ink, sura 94 of the hall 85 %); now it takes the shapes with their holes as they are stored.
  `bake/areas.mjs` compares the ink drawn with the ink stored; `pack.py` runs it on every file and stops with an error. All 95 pens of the 26 packed files pass. Calls as before.
- 2026-12-24, fourteenth version: **sura 99 of the east minaret drawn anew** from «زلزالها» to «الناس» (99:1 to 99:6) with its gold crest, over a photo that shows the whole stretch at once. Between two older photos that did not meet the room had been guessed 450 units (0.43 m) too
  wide, which had pulled «أوحى لها», «بأن ربك» and «أخبارها» apart; that room now lies in the stretch nobody has a photo of. Name, size and turn as before: scenes change nothing. Two strict blind readers: after the first 17 faults, all but the original's one looked up and mended; the second
  found every word right and one fault, the missing dot that the tile itself has. Not scored beside the photo by a judge. The west minaret: three small faults mended. `check-texts.mjs`: see "Check".
- 2026-12-24, thirteenth version: **numbers read from left to right** inside a line from the right (۱۴۰۴, ۱۴۰۴/۱۰/۳, ١٤٤٧, م۲۷), in every hand: `bake.py` had laid them back to front (4041). Proof: `demo/numbers.mjs`, all four hands looked at; all other words
  of all texts shape as before. Baked files stay as they are until they are baked again. Only one live file holds numbers of two or more digits: `src/scenes/alaeddin-hossein-shrine/letters/net/texts.mjs` (sl1, sl5, sr1, bl1, bl5, br1, hl1, hl5), which wrote them
  reversed on purpose. **When that file is baked again, write its numbers the right way round first** (۲۱ محرم، ۵۹ق becomes ۱۲ محرم، ۹۵ق, ۷۵ سال becomes ۵۷ سال, and so on); until then change nothing.
- 2026-12-24, twelfth version: `worn` mended (no teeth on the slopes, raised work rounded, stone chipped in one direction, fewer pits); stucco sample drawn anew, cut sample with a broader nib. Bands without `worn` are untouched.
- 2026-12-24, eleventh version: sura 97 of the east minaret's lower band (`QADR_EAST`); `frames.py` takes pictures that show only one of the two lines (`at`).
- 2026-12-24, tenth version: sura 94 of the west minaret's lower band (`SHARH_WEST`); `bake/frames.py`: a band put together from film frames and small photos whose lens is not known; option `barb`. Older files and calls work as before.
- 2026-12-24, ninth version: writing cut in stone from strokes (`bake/strokes.py`, kind `parsik`); `worn` has a rounded groove and real pits instead of blotches. Older calls work as before.
- 2026-12-24, eighth version: `far` (a first picture that ships with the scene, `bake/far.mjs`), `first` (bands of the opening view), `lit` (lamps along a band by night); the sharp band takes over by a cross-fade. A band with a stone `material` shows that stone
  until its letters come. Older calls work as before. (`../shrine/glaze.js`: walls of different size now share one shader.)
- 2026-12-23, seventh version: both minarets read again on two averaged photos (99:7 and 99:8 of the east are now the original's), every fault of six blind readings mended; `bake/shaft.py`; the ground packed as strokes
  (`pack.py`: a leaf is two ends, a bow, a swing and a breadth): the Verse of Light 72 KB instead of 216; `deep` in `inscription()`: a ground soft at its edges, coming and going, in several tones. Older files and calls work as before.
- 2026-12-23, sixth version: the whole Verse of Light and both minarets' sura 99; ground grown after the photos in three blues (`ground.py grow`; the pens `nur-teal` and `nur-rust` of the stretch became `nur-blue`, `-teal`,
  `-pale`); dots cut like tile and small marks each a little different; the store (`take.py`). `zalzala.draw` is now `zalzala-west.draw`.
- 2026-12-23, fifth version: `inscription()`, `bake/pack.py`, `light/`: letters as corners and curves, drawn from distance fields; carved and raised looks; `bake/propose.py`; `cut` and `round` in drawings (draw.py); every kind tried (`kinds.js`). `drawn.js` uses it. Every older call works as before.
- 2026-12-23, fourth version: letters drawn after the original (`draw.py`, `trace.py`, `drawn.js`), `under` in `bandSheet` (drawings behind the letters), `check-texts.mjs` reads drawings too. Older texts and calls unchanged.
- 2026-12-23, third version: `dense`, `cross`, `near`, `kaf`, `big`, `flat`, `full`, `stay`; `share.py`; `<text>+signs.png`; scaled gap signs no longer fail when a layout comes from the cache.
  Texts without a new option keep their outlines, but for forms that were **wrong**: the dot of za no longer rises with its stem; lam-alef's arms and the head of alif wasla are drawn out without a
  step; **lam and alif are joined (لا) also when the lam bears a sign** (the font then set them side by side, as in every signed الْأَرْض): bake such a text again and look at it.
  `check-texts.mjs`: the Quran's own spellings (السموات, كمشكوة) are no fault, a letter that neither text has is one, also among the long vowels.
- 2026-12-23, second version: layout tables for interlaced bands (`through`, `fix`, `back`, `at`, `short`), signs only beside their own letter, letters cut off by the field reported,
  floriated Kufic, square Kufic, `joint` in `bandSheet`. Same calls as before.
- 2026-12-23: first version: thuluth in one line and on levels, layout tables, naskh, nastaliq; `ink.js`, `relief.js`; `tools/check-texts.mjs`.

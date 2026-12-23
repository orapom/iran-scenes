# Script: religious texts as the originals write them

Fixed outlines of real words in a real hand, for tile paint, cut stone, gilt letters, thread and mirror. The rule is CLAUDE.md,
"Religious texts exactly as the originals". One file per hand, each a part in /parts/ (kind "Inscriptions").

| Hand | State | File | Letters from |
|---|---|---|---|
| Thuluth, one line; two or three levels | ready | `thuluth.js`, `bake/hand.py`, `stack.py` | Layla Thuluth 2.0 (OFL), strokes broadened, tall strokes drawn up |
| Thuluth, every piece where the original has it (layout table), interlaced rows, the last yeh turned back into a long line | ready | `laid.js`, `bake/table.py` | the same |
| Naskh | ready | `naskh.js`, `bake/penline.py` | Amiri Bold (OFL) |
| Nastaliq, one line or word by word | ready | `nastaliq.js`, `bake/penline.py` | Noto Nastaliq Urdu (OFL), with the Persian letters |
| Floriated Kufic, one line | ready | `kufic.js`, `bake/kufic.py` | Qahiri (OFL), its reh and ain drawn anew; uprights, leaves and blooms drawn here |
| Square Kufic (banna'i) | ready | `bannai.js`, `bake/cells.py` | the brick grid itself, read off the photo cell by cell |

No muhaqqaq: no openly licensed font of it was found. Say so in the NOTES row rather than calling a naskh muhaqqaq.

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
   The example with all of them: `laid-fajr` in `demo/texts.mjs`. A vowel sign is drawn only where its own letter is the nearest one; else it is left out and named with
   "no room for" (fewer signs than the original is a gap to note, a sign at another letter is a mistake). Gap signs: `gapsize: 0.45` makes them small,
   `field: [[u, v], ...]` keeps them inside a field with pointed ends (shares of breadth and height); give them a quieter colour with `signs` in `bandSheet`. `bold: 4` is a slim pen as on most tile bands, 86 (the default) a broad one.
   **Kufic:** `{ hand: 'kufic', w, h, say }`; options `tall` (font units the uprights are drawn up), `leaf: false`, `blooms: false`, `dots: true`. It has one form a letter: a
   band whose letters are plaited or whose leaves differ is to be drawn after its photo, or stays plain.
   **Square Kufic:** `python3 src/lib/script/bake/cells.py photo.jpg "x,y x,y x,y x,y" 23x23 --sheet check.png` prints the rows for `cells: [...]`; draw it with
   `joint: ['#d9cdb4', 0.006]`. A "?" is never filled in from the text.
5. **Bake:** `sh src/lib/script/bake/fonts.sh .work/script-fonts` once, then
   `nice python3 src/lib/script/bake/bake.py src/scenes/<id>/letters/texts.mjs src/scenes/<id>/letters/lines.js --sheet .work/<id>/read`.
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

## Fidelity
Old works (the calligrapher dead for more than 70 years) are drawn after the original itself; a living or recent one's text, layout, size and colour are
kept and the strokes are ours. No photo and no texture from one is shipped. The fonts are not shipped either, only the outlines a text uses.

## Check
`node tools/check-texts.mjs [scene]` reads every string of every scene against the Quran text; `--list file` writes all texts and all bands still plain, scene by
scene; `--selftest` shows that it catches a changed sign, a missing word and a wrong word.

## The trial, 23 Dec 2026
The right panel over the great iwan at Shiraz (`laid.js`), read piece by piece off one photo of 750 px for 5.2 m. What it taught: lay our letters over the photo with a grid after each
bake; interlaced rows go wrong in the dots first, so place those by hand (`at`); five blind readings were needed, none found a wrong word, all found a dot or sign beside
another letter. Count on three. Blind score against the photo, old set type / this: script 3 / 7, layout 3.5 / 7.5, whole 3 / 7; said to be missing still: the original's
dense irregular filling marks and its closer comb of uprights.

## Changes
- 2026-12-23, second version: layout tables for interlaced bands (`through`, `fix`, `back`, `at`, `short`), signs only beside their own letter, letters cut off by the field reported,
  floriated Kufic, square Kufic, `joint` in `bandSheet`. Same calls as before.
- 2026-12-23: first version: thuluth in one line and on levels, layout tables, naskh, nastaliq; `ink.js`, `relief.js`; `tools/check-texts.mjs`.

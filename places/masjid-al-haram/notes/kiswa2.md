# The hand of the kiswa (refinement 4, 22 Dec 2026)

What is written, and how each text is known, has not changed: notes/kiswa.md. This page is about how it is written.
Code: `src/scenes/masjid-al-haram/kaaba-inside/writing/`: `hand.py` (a word), `stack.py` (a field), `bake.py` (all fields,
proof, files), `ink.js` (drawing), `check.mjs` (the words against the Quran text); `thicket.js`, `thread.js`, `belt-tex.js`, `sitara-tex.js`.

## The letters
- Layla Thuluth 2.0, SIL Open Font License 1.1 (openfontlicense.org), a thuluth. The last pass had put it aside because it
  seemed to drop "Allah" and to split words: shaped with all vowel signs, word by word, it does neither. All 372 different
  words of the kiswa were looked at one by one on contact sheets. The font itself is not shipped, only the outlines used.
- Nothing is traced: the photos gave proportions and density only.
- The strokes are broadened (86 units of 2048 when drawn; the search keeps 120 clear) as padded thread is, the eyes of waw, fa, mim, ha are kept open.
- Tall strokes (alif, lam, ta) are drawn up between their body and their head, into the free room above them; the head keeps
  its form. Pieces of a word that do not join stand close: a letter may stand over the tail of the one before it.

## The stacking, after kiswa-01, -02, -04, -05, -06
| On the cloth | Here |
|---|---|
| Two levels of words, lower ones first; tall strokes of the lower level pass up between the upper words | the same; the search tries 17 heights and 2-4 breadths and keeps the largest writing that fits |
| Read from the right, in a column from the foot up | each word begins left of the one before it, or stands over it; it goes under it only after 1240 font units (a short word) or 55 % of it have passed; the Name never stands under the first word of a field |
| Strokes of different words sometimes cross | never here: no word touches another, so no crossing can make a letter |
| Small open "v" signs, short leaves in the gaps | the same two, and a three-leaved sprig in the widest gaps: `o` in lines.js, apart from the letters |
| Throne verse: two single lines in each field | the same (`one`) |
| Verse 48:27 in silver: two levels, very tall strokes | the same (the letters drawn narrow, the strokes long) |
| Rings round the basmala | stacked strip bent round |

## Proof
- `check.mjs <quran-simple.txt>`: 73 Quran strings, 0 wrong.
- `bake.py` draws every word of every field apart, as broad as on the cloth, and reports: a word touching another, a dot
  lost in a stroke, a dot nearer to another word than to its own, a word beginning right of the one before it.
  Result: no word touches another, no dot is lost, the order holds everywhere; the few dots it still names stand about as near to a
  neighbour as to their own letter and were looked at one by one: each is plain in its word. A last nun carries its dot in its bowl.
- Every field read back word by word from large pictures against texts.mjs: 16 belt pieces, 6 panels, pendants, corner square,
  all curtain fields: right.

## Ornament
The dedication panel and the two fields at the curtain's foot name people on the cloth: they stay ornament
(`thicket.js`), now three (two) close rows of scrolls with palmettes, as heavy as the writing beside them.

## Thread
`thread.js`: relief from the picture (padding round in section), stitches across it when near. By day sun and sky make the
sheen; at night two glints, from the lamps on the roof's edge at both sides before each face, that move with the eye.

## Pictures (texture pixels)
Belt sheet 2560 x 2084 -> 3160 x 2580 (352 a metre), curtain 1280 x 2459 -> 1440 x 2767: 8.5 -> 12.1 M (+3.7 M). Phones 0.6 of a side.

## Cost (old and new in turn in one browser, 2560 x 1600, busy machine)
Kaaba 63,428 triangles before and after; median frame 15.7-17.0 ms before, 12.4-18.5 after: no measurable change; scene
build 1.85-2.0 s before, 1.92-1.94 after; scripts +45 KB before compression; drawing both sheets 80-110 ms once.

## Left
- The cloth's strokes cross and its letters stretch to fill every corner; ours stand clear, with small signs in the gaps.
- One line of the curtain (2:256, no published source) and the gold door's texts: still ornament (notes/kiswa.md).

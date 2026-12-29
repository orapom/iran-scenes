# Texts and inscriptions

Tools, step by step: [src/lib/script/README.md](../../src/lib/script/README.md). Rules for holy texts: CLAUDE.md. Here "7/8" is realism/accuracy unless said. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**The chain** (all in `src/lib/script/bake/`; set-up of Python and the Quran text: README, "How a scene does it", the `venv` and `fonts.sh` lines): `propose.py flat` (photo laid flat) > `trace.py ink`
> `trace.py grid` (enlarged pieces to note points on) > `trace.py raw --follow` > `draw.py fit` > `draw.py check` (share of ink) > `pack.py draw` > `far.mjs` >
`inscription()`. The README's section ["Drawn after the original"](../../src/lib/script/README.md#drawn-after-the-original-first-choice-wherever-a-photo-shows-the-letters) goes step by step; where it
ends in `draw.py bake` and `bandSheet`, that is the older ending: new bands go through `pack.py` and `inscription()` (its section "Light").

**1. One list of ALL writing first:** each wall, dome, door, grave, cloth; a pair "ours | original" a row, made by somebody who does not build, with the causes on top (set in a font; too large; missing). Mend by cause, not row by row. The builder is
kinder than the list: 16 of 157 right at the first look, 57 of 163 later while the builder counted 73 (shrine in Shiraz). "Read", "partly read", "named by a source" kept apart.

**2. Lay the photo flat.**
- A wall: `propose.py flat`, on the original file. One slanting photo is enough from about 120 real pixels of the band's height: follow the two frame lines with several points each, not four corners.
  Where the far end is squeezed below that, take a second photo or leave the end open; do not guess.
  Two photos of a whole front match by SIFT (`src/scenes/alaeddin-hossein-shrine/letters/front-match.py`). At the shrine in Shiraz 33 names and a whole band became legible this way.
- A shaft or dome from below: `bake/shaft.py` (lens from the photo's data, two circles a known height apart, two edges; `unroll`, `mean`). Film frames and small photos: `bake/frames.py`; one session
  laid 100 to 200 frames of a pan over each other and read 22 verses, far better than from the sharpest frame.
- The band's true length and ends come from WIDE photos: one was published as a full ring with a basmala and runs only 270 degrees. The gap between two photos that do not meet is a guess: find one photo that shows both ends.
- Weak photos: [sources.md](sources.md), point 9.

**3. Draw the letters stroke by stroke after it, no font.**
- First write down each joined piece: from, to, base line, which word stands over which. Then each stroke with its letter's name: 4 to 12 points on the enlarged photo, `bake/trace.py raw ... --follow
  ink.npy` lets the line between them follow the ink (5.3 m in 25 minutes; within 3 % of the photo's ink on 97.5 to 100 %). `bake/draw.py` lays the pen.
- Long woven bands: a machine traces shapes first, a worker then names the strokes word by word with the known text beside it, then two rounds "photo beside drawing" by one who did not draw (18 m, 167 words, about 95 minutes).
- Two calm edges, free ends cut at the nib's slant, joined ends round: redrawing faults from the photo brought minaret bands from 7 to 8 (whole scores of two judges). Overlap was 99 % before and after: it proves places, not beauty.
- Ink share like the original's: set the pen AND the small filling signs to match (`bake/share.py`; blind density 3.5 to 6.5 and 4.5 to 6 of 10; 0.31 to 0.32 on two sharp originals; a blurred photo gives too much, blur both alike).
- The ground of a tile band is a dense web: map it from two photos of different days, `bake/ground.py grow` lays our own stems and leaves (14 m in 2 minutes; ground 4 to 5-6 of 10). With one photo
  the map is less sure: draw the stems you can see (`stem`, `leaf`) and say so.
- **Sharp photo (letters over about 100 pixels high): follow the EDGE of the ink, no pen.** On such a photo the pen along the middle closed the eyes and rounded the points of a tile band. Lay flat, take the
  photo's own blur back, map the ink, take its level line as the outline, close tile joints only along the stroke's own direction, calm the line but not its corners, then mend by hand from a list. One session's
  figures (shrine in Shiraz, 29 Dec 2026, green band 59:22-24 and two smaller texts): about 15 minutes a text with its readers, about 40 before; the final drawings read right word by word by bare readers, eleven
  places mended after a comparison with the photo. Its scripts, written for that one band, to copy and adapt: `src/scenes/alaeddin-hossein-shrine/letters/portal-hashr-ink.py`, `portal-hashr-edge.py`. Not yet
  scored beside a pen drawing of the same text; below 100 pixels the edge is blur, stay with the pen.
- Letters no photo shows: from letters already drawn in the same hand (`bake/take.py`), named in NOTES.md as our own arrangement.

**4. Show the FIRST band beside the photo at the same size before making the others.** Ten bands and 36 names set in a font had the right words and were still refused by the owner: "wrong hand" (about two hours).

**5. Prove it, twice over.**
- `node tools/check-texts.mjs [scene]`, `--drawings` for suspicious dots and ties. It proves words, not letters: it once passed a shadda over the wrong letter.
- Blind readings by fresh readers, neutral folder and file names, two or three rounds: no wrong word was found in the trials, but each round found dots or signs beside another letter. Ask for sure
  faults AND doubts, look each up on the photo. A drawing changed after its reading is unread again: at least its changed words. Stop when a fresh reader
  names no fault that the photo confirms.
- Well-known suras are read by heart: compare photo and drawing stretch by stretch (25 differences in sura 87 after three clean readings).
- What a reader calls missing is often missing on the original: keep the original's way and write it in a table.
- Compare the area DRAWN with the area STORED for every text: a holy name stood in scraps on a live wall for six passes. `pack.py` does it now for each file it writes; older files: `node src/lib/script/bake/areas.mjs <file.js>`.
- Signs under the line need room: a verse had lost every one at its board's lower edge.

**6. Put it up with the one call** `inscription(ctx, { from, id, width, height, look: 'tile'|'painted'|'carved'|'raised', near, ... })`: corners and curves, drawn from distance fields near the eye
(half a metre 6.0-6.4 to 8.8-9.1 of 10; 14 to 4 KB a metre). The same serves any flat pattern of few colours seen from near and afar: tile scrolls, signs, stencils, cut stone. In the opening view give
it `far` (`bake/far.mjs`, 3 to 8 KB) and
`first: true`, or it stays blank for 2 to 8 s. At night `lit: { from, color, strength }`.

Results (one whole score from each of two judges, not realism/accuracy): west minaret's band 7 and 7.5 to 9 and 9; east one 6 and 6.5 to 8 and 8.5 for its best stretch, 7 for the next. Ten bands in 80 minutes.

### Other kinds (skip what you do not need)
- **Square Kufic, brick chains:** straighten by four corners, one point a square (`bake/cells.py`), a second worker compares square by square (nine pieces, 15 minutes). On a poor photo fit ONE tile
  net to the whole panel and average the turned copies (65 x 65 tiles, 16 minutes).
- **Cut writing, few signs:** strokes noted by eye on the enlarged photo, `bake/strokes.py snap` moves them into the middle of the cut (768 strokes, 25 minutes; Bishapur's column 5/2 to 6/6). A cut 6
  mm broad is about 2 mm deep; more looks black. In dim light turn the light a little with the cut's slope.
- **Cuneiform:** do not draw signs, read them: edition data gives the order, a tool finds each wedge on the photo by dynamic programming and learns the signs' look
  (`src/scenes/persepolis-site/cuneiform/tools/`; 577 of 577 signs right in a blind reading; first text 90 minutes, later ones 5 to 10). An outside look
  still found two signs wrong everywhere.
- **One line of nastaliq from a sharp photo:** `bake/propose.py` alone, 7 seconds and one line of corrections.
- **Which wall?** Time and raking light of the photo; panels that read on in order (tomb of Ferdowsi).
- **No photo sharp enough:** a font, named so in NOTES.md, each word looked at on a contact sheet WITH its signs. Every text baked before 23 Dec 19:34 has a broken lam-alef, every number in a line before 24 Dec stands back to front: bake again.

## What did not work, and why
- **Letters from a font at the original's places:** right words, wrong hand (4 to 6 of 10 on the question "same inscription?").
- **Tracing without naming the strokes:** 25 names in 3 minutes, 9 of 28 with a wrong dot, one holy name read as another word; 21 came down.
- **`propose.py` for interlaced thuluth:** small marks become blobs, heads missing.
- **Strokes that look like writing** where nothing was read, and invented signs or scratches: every scene that had them took them out. Unread is a plain band, or a vine nobody can take for letters.
- **Blind reading of a script the reader cannot read either** (Middle Persian, plaited Kufic): proves nothing. The published edition, sign by sign; without it the text is not named.
- **Checking against the edition when the order came from the edition.** Same reason.
- **Stains and cracks of a panel in the palace's whole stone shader:** two to three times slower. A bare material.

## Open: not good enough yet
- Carved, stucco and worn stone stay at 6 to 7 ("lies on the wall like a sheet", edges too crisp). Next: heights of its own or real geometry, not another round of the shader.
- Drawn bands that pass every reading score 6.5: the scrollwork behind the letters is too thin.
- Beginnings and ends, which no near photo shows. Find their photo first, or end at a whole word and say so.
- Unread: the square Kufic of Nasir al-Mulk's hall (its grid stands in that NOTES.md), the hidden beginning of the parapet verses at Karbala (89:11-30 are read), the mosque bands of Kazerun.

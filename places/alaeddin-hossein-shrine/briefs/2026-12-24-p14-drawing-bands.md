# Drawing one band of writing after its photograph (pass 14; for a worker who draws one band and nothing else)

Goal: one inscription of the shrine of Sayyid Ala al-Din Husayn, Shiraz, drawn stroke by stroke after its photo, as the two bands at the minarets' feet were in pass 13: same words, same letters' shapes, same places, dots and signs.
What ships is our curves only; no photo is committed. All paths from the repo's root (your working directory). The person who gave you this wires your drawing into the scene; you write only the files named in your task.

Read first (only these): `src/lib/script/README.md`, chapters "Drawn after the original" and "Its file" (pack.py); `src/scenes/alaeddin-hossein-shrine/letters/foot-draw.py` with `sharh-notes.txt` (first 80 lines: the notes' form) and `trace.py`
(its head); `CLAUDE.md`, section "Religious texts exactly as the originals". Python: `.work/venv/bin/python` (or python3), long jobs with `nice -n 15`. The verse text: `.work/script-fonts/quran-simple.txt` (sura|aya|text).

How:
1. A flat picture as an ink map `<id>.npy`: 1120 rows (60 margin, 1000 for the field's height, 60), columns in the same unit, 0..1 how much letter there is. Work folder: `.work/p14/<id>/`.
2. Look at it with a grid, about 800 to 900 units at a time (`.work/keep13/grid.py f.npy out.png x0 width scale`), beside the photo itself in colour where in doubt. Know the text, but draw what stands there: which word stands on which level, which signs are there.
   Where the photo shows no sign, none is drawn. Where something covers the band (named in your task), complete the letters in the same hand from the same letters elsewhere in the band, and list that stretch.
3. Notes file `letters/<id>-notes.txt` in the form of sharh-notes.txt: every stroke under its word (`= 76:1 هَلْ`) and named with its letter, so that `node tools/check-texts.mjs alaeddin-hossein-shrine` proves the words. Every dot. The small filling signs (v, comma) too: noted, or followed round their edge by the script as foot-draw.py does.
4. Lead along the ink, fit, write `letters/<id>.draw` with your own small `letters/<id>-draw.py` (copy what you need from foot-draw.py). Then lay the drawing beside the ink, stretch by stretch, enlarged, and mend: missing teeth, eyes of m, w, f, q and h, wrong joins, strokes that ran along a neighbour, lumps, doubled dots.
   Do at least two full rounds of looking at every stretch. `draw.py check` gives the shares (aim 0.97 or more within 3 % of the height, both ways, where nothing covers the band).
5. Pack: `pack.py draw letters/<id>.js <id>=letters/<id>.draw:x0:x1:<metres broad>:<metres high>` and `node src/lib/script/bake/far.mjs` on it. `node tools/check-texts.mjs alaeddin-hossein-shrine` must show no SIGNS, WORDS or WRONG for your file.
6. Make pictures of the final drawing, white on dark, about 900 units a picture with a little overlap, in `.work/p14/<id>/read/` named 01.png, 02.png ... from RIGHT to left, nothing in the names or pictures that tells the text: others will read them blind.

Never invent or guess a word. A maker's signature is left out. Do not build the site, start a server, commit, or touch other files. Other workers use this folder at the same time.
Report in at most 15 lines: files, x range and metres, shares measured, what is covered on the photo and completed by you, which signs or dots the original leaves out or has otherwise than the edition, what you doubt.

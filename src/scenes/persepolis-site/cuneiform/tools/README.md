# Reading cuneiform off a stone

How the Old Persian texts of the site were made, and how to add the next. Nothing here ships; what ships are the data modules `../text-*.js` and four small files: `old-persian.js` (every sign as a list of
wedges), `wedges.js` (a wedge as a groove of flat faces; crust, ribbons for cracks, plain cut lines), `cut.js` (their light in any of the palaces' stones, stains), `panel.js` (a whole text in its field).

**The smallest honest form.** A sign is wedges, a wedge is a head and a tail: `v x top foot`, `h y left right`, the angle `< x breadth top foot`, the slanting divider `\`. The text of a stone is per line the
signs' names, where each stands and how broad it is, and per wedge the small shift of the carver's hand. The order of the signs is the edition's, everything else is the stone's.

1. **Edition.** Unpack https://oracc.museum.upenn.edu/json/ario.zip (CC0); `ARIO=<folder>/`. It gives every sign, what is broken, and what the carver left out (those signs are left out here too).
2. **Picture.** The sharpest one, square on if possible: 40 pixels a line are enough, 100 are good. The plates of the 1953 report are the best for most (scale printed under them: it gives the size).
3. `panels/<name>.json`: the four corners of the text's field in the picture, how many lines, breadth in line heights; `"rows": "find"` where no ruled lines are to be seen; a second picture may follow.
   `panels/<name>.txt`: the lines as the stone has them; `read.py <name> auto` finds them itself where the edition divides otherwise.
4. `REFS=<refs/script/> python3 read.py <name>` from a work folder with `w/` and `panels/`: lays the picture flat, finds the lines, tries every sign's wedges at every place in the edition's order (dynamic
   programming over whole lines), learns the signs' look on this very stone from its surest places, tries again, then moves every single wedge a little to its cut. One panel takes about a minute.
5. **Look at `w/<name>-o.png`**, every line: our outlines over the stone. A row that has slipped shows at once: correct the `.txt`, or set a place by hand in `panels/<name>-hand.json`.
6. `export.py <name> <NAME> ../text-<name>.js <metres a line> "<head>" up [least]`: signs whose wedges find nothing in the picture (fit under `least`) are listed as `lost`: not cut today, cut as built.
7. `check.py`: every text against the edition. Then a reader who is not told the text.

**Lines instead of wedges** (Kufic): `kufic-344.draw`, the middle of every cut noted by hand on an enlarged grid, letter by letter; `lines.py` moves each to the groove. The letters' names must spell the word
(`tools/check-texts.mjs` reads the file too).

First stone (`read-a3pa.py`, before `read.py` was made of it): 577 signs, about an hour and a half with the tool still being written. Each of the later twelve: 5 to 10 minutes.
Not done: Elamite and Babylonian. They need their own sign lists (about 100 and 150 signs) in the forms of these stones; the plates for them are there (leaves 368, 375, 387, 521, 522, 533, 534).
Able to move to `src/lib/script/`: nothing here knows Persepolis but `panels/`, `check.py` and the stones a caller passes in.

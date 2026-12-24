# Carpets, kilims, woven curtains

Library: [src/lib/carpets/README.md](../../src/lib/carpets/README.md). How this book works: [METHODS.md](../METHODS.md).

## The best way we know now
**Draw it as its designer does** (23 Dec; hall carpet of Shiraz, a Tabriz, a Qashqai rug; seven blind rounds of two judges): photo laid flat by the pattern's own symmetry
(`src/lib/carpets/bake/flat.py`), each motif once as strokes and areas on the real knot grid, colours as ratios, wool in the shader. Accuracy 7.4, realism 6.8 (aim 7.5);
the hall 6.9 against 3.5 for the live sheet. 7 to 9 KB a design, 7.8 MB for 600 m2, +1 ms, about an hour for three with the tool-making.
1. Look for the floor on the place's own website, full size: the best was behind a picture about something else.
2. Size and DIRECTION: a flat photo gives only the shape (first guess 3 x 4 m). The step of the piers beside it gave 2.5 x 3.5 m; the live ones had also lain across for a dozen passes.
3. Fill the empty ground with small things, break dark motifs into smaller pieces, thin the outlines. That moved the scores; after round 5 nothing more came.
4. Calm joints: edge colour spread over the pixel, a dark sheet under a hall of carpets.
5. `carpets(ctx, { design, rows })` lays them.

`flat.py` serves any symmetrical surface seen at a slant and partly hidden. The knot grid fits only what is a grid itself (carpet, kilim, curtain, brick in squares); glaze and paint need smooth edges ([tile-brick.md](tile-brick.md)).

## What did not work, and why
- **Changing the repeat because a judge said "too large":** counted, it was right (9.8 x 7.9 in both). The brightest motifs were too bright, the smallest missing.
- **A few large medallions on flat red, drawn freely:** a finding in every review of one hall (Nasir al-Mulk); "larger and brighter than the real dense net" in every room of Saadabad.

## Open: not good enough yet
- Realism stands at 6.8. Halls of Nasir al-Mulk and Saadabad still have their own old rugs.

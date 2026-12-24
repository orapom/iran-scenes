# Carpets, drawn after the real one

A carpet is a grid of knots, each of one colour. So it is drawn as its designer draws it: on the knot grid, each motif once, as strokes and areas in millimetres; the browser fills the grid when the carpet is needed. No picture is
fetched and none is taken from a photo. The surface (`surface.js`) then makes wool of it. Trial of 23 Dec 2026, three real carpets; sources and measures: [SOURCES.md](SOURCES.md).

## One call for a scene
```js
import { carpets } from '../../lib/carpets/carpets.js';
const hall = carpets(ctx, { design: 'fish-hall', rows: { x0: -9, x1: 9, z0: -30, z1: -8, y: 0.02 } });      // wall to wall: as many as fit, joint beside joint
const rug = carpets(ctx, { design: 'qashqai', at: [[2.1, 0.02, -4.5, 12]] });                               // x, height of the floor, z, degrees; many places are still one draw call
scene.add(hall, rug);                                                                                       // nothing to update; hall.userData.ready is a promise
```
| `design` | What | Size | Knots | Downloaded, zipped |
|---|---|---|---|---|
| `fish-hall` | the machine-woven carpet of the halls and the tomb chamber at the shrine of Sayyid Ala al-Din Husayn, Shiraz: fish design (herati), beige and salmon round a dark oval, bound in dark tape | 2.5 x 3.5 m | 2100 x 2800 | 9 KB |
| `mahi-tabriz` | a hand-knotted Tabriz, fish design, ivory medallion, two pendants, fringe | 1.45 x 2.05 m | 1036 x 1464 | 7 KB |
| `qashqai` | a rug of the Qashqai of Fars, lozenge medallion, five hooked hexagons, strewn flowers, fringe | 1.55 x 2.57 m | 480 x 800 | 9 KB |

Options: `rows: { turn: 90 }` the carpets' long side along x; `nx`, `nz` how many; `gap`; `fit: false` true size, not stretched by a few hundredths to cover the floor; `skip: (i, j) => bool` where a tomb or column stands. `paths: [[x0, z0, x1, z1], ...]` (up to 8,
the scene's metres): ways worn by feet, `wear` 0.45. `look: { abrash, lay, relief, thick, wave, edge, fringe }` changes one kind. `castShadow`. The body is about 1 cm thick: put it on the floor, not in it.

**A room lit in its shader** (no lamps in the scene, `../shrine/room-light.js`): `carpets(ctx, { ..., unlit: true, dress: (m) => roomLit(m, light) })`: `dress` gets every material, the fringe's and the joints' too. Tried.
**A material of your own:** `material:`; any three.js mesh material that has a map chunk.

## What the surface does
Knots from about 1.5 m on nearer, each a tuft with its own shade and a wavering edge, rows not quite straight; from afar the averaged chart, so nothing sparkles. The pile lies along the carpet: pale when one looks along it, deep against it, stroked this way and
that in patches. Dye from row to row (`abrash`: strong in wool dyed by hand, almost none in a machine's). A gleam at a low angle. Loose fibres: wool is never black. Bound edges (a dark tape on the hall's), whose colour is spread over the pixel, so a joint stays one line at
30 m. Under a hall lies one dark sheet, or the floor would shine through the joints as dots. No two carpets of a hall have the same tone.

## Did it work?
Seven blind rounds, two fresh judges each, photo beside ours beside what is live, day and night, 11 sheets: 0.5 m, 3 m, for the hall also 15 m. Accuracy / realism, mean of both judges:

| | round 1 | round 3 | round 6 | round 7 | live, round 7 |
|---|---|---|---|---|---|
| hall carpet (against the sheet that scene paints today) | 7.2 / 5.5 | 7.1 / 6.2 | 7.5 / 6.5 | 7.4 / 6.4 | 3.0 / 4.0 |
| Tabriz | 6.8 / 6.3 | 7.0 / 6.9 | 7.3 / 7.0 | 7.3 / 7.1 | another design / 3.0 |
| Qashqai | 7.8 / 7.0 | 7.8 / 7.3 | 7.8 / 7.4 | 7.7 / 7.3 | another design / 3.1 |
| all | 7.3 / 6.1 | 7.3 / 6.7 | 7.5 / 6.9 | **7.4 / 6.8** | / 3.5 |

So the hall stands at 6.9 against 3.5 for the live sheet. **The aim of 7.5 is reached for accuracy (7.4 to 7.5), not for realism (6.8 to 6.9), and the last rounds brought nothing more.** Best: the Qashqai at half a metre, realism 7.5 to 8. For the two rugs nothing live has
the same design: the nearest rugs of the prayer hall of Nasir al-Mulk stood beside them, so only realism compares. After round 7 three small things were mended (stray white threads on the tape, weaker blotches in the hall, straighter Qashqai edges), looked at but not judged again.
Still blamed: the hall carpet near by too crisp, like print; from afar its blotches like stains and its dark oval grey; the Tabriz field too much in rows, its border not dense enough; the medallion's blue too clean; the fringe thin; hardly a shadow
at the edge (`../contact.js` could give it).

## Weight
| M3 Pro, 2560 x 1600, a very busy machine (load 50 to 70), 23 Dec 2026 | |
|---|---|
| download | library 7 KB zipped, each design 7 to 9 KB, both only when called |
| graphics memory, a hall of 600 m2 | 7.8 MB (one texture for all its carpets: a quarter, mirrored); a rug 2 MB |
| hall of 626 m2: 64 carpets | 3 draw calls, 58,000 triangles |
| GPU time, carpets filling most of the picture | +1.0 to 1.15 ms (the painted sheet that is live: +0.2) |
| drawing | 60 to 590 ms in all, by design and load, in steps between frames; longest step 12 to 55 ms, once |

Phones get `fish-hall` and `mahi-tabriz` with half the knots each way.

## A new carpet, step by step
1. **Photo.** The place's own website first, and its full-size pictures (a WordPress site: `/wp-json/wp/v2/media`, the file name without `-scaled`): 20 megapixels of the floor lay behind a picture that was about something else. A straight photo of the same
   *kind* of carpet shows how the motifs work where yours is blurred. Museums and Commons have rugs in which every knot is seen.
2. **Flat.** `bake/flat.py`: two corners and the carpet's own symmetry are enough, people may stand on the rest. Then draw parts of it at 1000 to 4000 pixels a metre (`--view`). Check: facing borders equally broad, round flowers round. The live hall had its
   carpets the wrong way round, medallion across; one flat photo settled it.
3. **Skeleton.** Measure from the corner: every stripe, border, field; what mirrors what (a quarter? all of it?); the repeat's breadth and length (count six or more). Knots: count the steps of a slanting line; for a machine's carpet 500 to 1000 a metre.
4. **Draw** `designs/<name>.js` with `draw/chart.js`: grounds as zones, one in the other (`zones()`), the repeat as a small tile whose colours are renamed from ground to ground (`tiles()`), each flower once (`at({ x, y, turn, flip, size }, ...)`), stripes knot by
   knot from a table. `smooth` for calm curves, `scallops` for lobes, `hairs` for stitched contours, `knots` for a motif written in letters. Export `steps` (a generator) and `draw`. Reuse `draw/fish.js`, `mahi.js`, `border.js`, `tribal.js`.
   A weaver of Fars does not mirror exactly: write down a quarter, let each of the four get its own small flowers.
5. **Look:** `node tools/carpet-sheet.mjs <name> out.png [scale] [x,y,w,h]` in under a second, beside the flat photo at the same scale.
   Measure the size where something known stands beside it: the hall's 2.5 x 3.5 m came from the step of its piers; the flat photo alone gave only the shape (3 x 4 was the first guess).
6. **Colours by numbers:** compare field by field as ratios (red to green, blue to green, light to the palest field), from two photos in different light. Lamps make a floor yellow; a scan may be graded: the Tabriz photo's yellow was left out.
7. **Row in `DESIGNS`** (`carpets.js`): size, knots, `quarter`, edge, fringe, thickness, `abrash`, and `mean`, the colour that stands there until it is drawn. Then a part file like `qashqai-rug.js`.
8. **Two blind judges**, a hall at 0.5, 3 and 15 m, then once more. What moved the scores here: filling the empty ground (small things everywhere), dark motifs broken into smaller pieces, thinner outlines, calm joints. What seemed "too large a repeat" was
   counted and right: its brightest parts were too bright.

By the clock, by a model: from the first photo to three drawn carpets 25 minutes; the surface, seven rounds and the mending another 40.

## Does the same way serve tile, ceilings, stucco?
Read and compared, not tried on a fourth surface:
- **Shared by all:** finding the photo, `bake/flat.py` (it knows nothing of carpets), the repeat, each motif once, colours as ratios, blind sheets.
- **Not shared: the grid.** A chart has steps of 1.4 to 3 mm, right for knots and wrong for glaze, paint and plaster, whose edges are smooth at arm's length. It fits what is itself a grid: kilims, woven curtains, cross-stitch, brick in squares.
- **Tile (haft-rang, moarraq):** the tile field being drawn with the relief method (`src/lib/relief/tile.js`, not live yet; 6.3 / 4.5 at its last judging) is the same idea with smooth edges, glaze and joints. It should carry drawn tile, and take `flat.py` and points 6 and 8 from
  here. `../shrine/haft-rang.js` stays for walls of which no sharp photo exists: it lays out by rule, it does not copy. Nothing was built twice.
- **Painted ceilings:** as tile, without glaze: `../script/inscription.js` with `look: 'painted'` already draws flat shapes of a few colours sharp at arm's length; for a whole ceiling untried.
- **Stucco:** flat drawing gives only the outline; its depth is the relief method's (`form`, `rib`), or `look: 'raised'` for one level.

## For the scenes that have carpets now
`alaeddin-hossein-shrine` (`south-hall.js`, `north-hall.js`, `tomb.js`): replace `M.carpet` / `M.carpetT` by `carpets(..., { design: 'fish-hall', rows })`, long side along the pendants; its red porch carpets and the cream ones of the mosque are not drawn yet. Both the hall
and the tomb chamber have this one carpet in 2026; the rosier set in the chamber is of 2014. `alamut-castle` (a stripe pattern in the shader) and `apadana-of-susa` (after the Pazyryk carpet) are other times: draw their own, never use these there.

## Changes
- 2026-12-23: made; since worn by alaeddin-hossein-shrine.

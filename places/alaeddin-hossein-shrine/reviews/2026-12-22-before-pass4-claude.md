# Review: alaeddin-hossein-shrine, before pass 4

I changed nothing. I compared existing frames with about 30 of the reference photos and did not run the scene. The newest frames of the tomb chamber and south hall are from pass 2 (`p2-final.jpg`), so points 5 and 6 may be partly out of date. `shots/` below means `.work/alaeddin-hossein-shrine/shots/`.

## Scores
| | /10 | Why |
|---|---|---|
| Realism | 6 | Good massing and dome pattern; surfaces are clean and flat, and the mirror work reads as noise |
| Accuracy | 7 | Proportions and texts are careful; the clock tower is wrong on at least two faces |
| Completeness | 6.5 | Three bare interiors; the seminary cells, observatory and workshop are missing |

## Ten worst differences
Day and night frames are `.work/codex/alaeddin-hossein-shrine-today-day.jpg` and `-night.jpg`.

1. **Clock tower faces.**
   - Frame: day, the right-hand face has star and hexagon tile frames.
   - Photos: `bl07`, `mh-01`, `mh-16` and `ap-tower` show the east and north faces plain, with only thin brick edges round the arches. The tile frames are on the south face (`c2017-3`).
   - Fix: in `clock-tower.js`, the loop over `s` tiles all four sides. Tile only `s = 0`, and give the north face the rose dentils instead of the turquoise band. The west face is on no photo I opened: grade D.
2. **Clock tower colour.**
   - Frame: day, tan veined stone blocks.
   - Photos: `bl07`, `nd17`: smooth, near-white render.
   - Fix: a paler plain render without joints or veins.
3. **Minaret muqarnas.**
   - Frame: day, almost black holes.
   - Photos: `c2015-minaret`, `c2018`: turquoise-edged cells, each with a gold and ivory flower panel.
   - Fix: paint the cell backs and lighten the shading inside them.
4. **Great iwan by day.**
   - Frame: day, a navy-black void.
   - Photo: `c2017-1`: silvery girih stays readable on the back wall, even in rain.
   - Fix: a paler wall tile and more bounced light.
5. **South hall mirror work.**
   - Frame: `shots/p2-final.jpg`, middle right and bottom: black and white speckle, thin ribs, dark vaults.
   - Photo: `int2015-2`: broad ribs with gilt edges, large faceted capitals, bright vault nets.
   - Fix: wider ribs, larger facets, less fine noise, stronger reflections of the windows.
6. **Zarih and tomb walls.**
   - Frame: `shots/p2-final.jpg`, middle left: orange-yellow gold with flat ornament, and evenly green walls.
   - Photos: `bl17`, `int2015-1`: paler embossed gold, silver posts in relief, clear mirror with green only near the lamps.
   - Fix: normal maps for the relief, duller gold, and a smaller reach for the green light.
7. **Seminary corner.**
   - Frame: `shots/rooms2-r.jpg`, middle left: the arcade as rendered shows no such corner.
   - Photo: `ap-seminary-1`: a chamfered corner with a large square-Kufic panel over a dark lobed arch.
   - Fix: build it. Leave the script as plain ornament until it is read.
8. **Minaret shafts at night.**
   - Frame: night, dark blue and unlit.
   - Photos: `bl02`, `nd15`, `c2018`: floodlit, with amber on the edges and the pattern clear to the top.
   - Fix: a warm graded wash from the eave lamps.
9. **Lamp strings over the court.**
   - Frame: day and night, strings only between the minarets and the dome.
   - Photos: `mh-01`, `mh-05`, `mh-16` (2025): many rows of bulbs cross the whole court.
   - Fix: add instanced strings in `roofline.js`, which has none there.
10. **Museum.**
    - Frame: `shots/rooms2-r.jpg`, middle right: simple bowls and three brass sticks, bare walls, pastel floor tiles.
    - Photo: `ap-museum`: a large two-handled jar, glass candlesticks, labels, framed pieces, air conditioner, amber lattice, irregular veined marble.
    - Fix: model the visible objects and replace the floor.

## Missing rooms and floors
- **Bare envelopes:** north hall, mosque interior, clock tower interior. Leaving them plain is right until evidence turns up.
- **Not built:** seminary cells, library reading room, observatory, tile workshop, the inside of the east building, minaret stairs.
- **Outside:** the square's fountain, portal frames and iron fences (`nd17`, `bl10`). `nd17` may show an earlier layout, so date it first.
- **Basement:** no evidence, so rightly absent.
- **Observatory lead:** `ap-air-066` shows a pale dome at the seminary's north end. `seminary.js` already puts a plain concrete dome near there. Compare it with the steel dome in `ap-observatory`; this is a possibility, not an identification.

## Factual errors
- **Clock tower:** the header of `clock-tower.js` and the tower text in NOTES.md describe the tile frames without limiting them to one face. Correct both along with point 1.
- **Library and museum floor:** the film's caption puts the museum "on the upper floor" beside the library. PARTS.md says "raised ground". State the conflict, or move them up.
- **Tower height:** 24 m published, 23.1 m built. NOTES.md records both; PARTS.md should mention it.
- **Mirror work date:** README says only "20th century". The caption of `ap-hall-2` gives 1309 solar (about 1930) for the first work, so use it.

I found no wrong inscription, but I did not re-read the Quran panels letter by letter.

## Do first
Points 1 to 4: all show in the opening view and look like small changes. Then take fresh frames of the tomb chamber and south hall before starting 5 and 6.

**Orchestrator review 3 (22 Dec 2026), of the pass-2 frames shots/p2-final-{day,night,phone}.jpg against refs r01,
r05, r06, r07, r11, r13, r14, r16.**

SCORE: realism 6/10, accuracy 5/10 (the hall); completeness 1/10 (only the winter prayer hall exists, and it cannot be
explored). The owner's order (22 Dec): build the WHOLE Nasir al-Mulk Mosque, interior and exterior, fully walkable and
explorable. That is now the main job; the findings below are for the hall you already have.

A. The hall, worst first
1. **Vaults too orange.** The whole upper half is one warm orange-brown. r01, r13, r16: in the shade the banna'i
   reads buff and cool blue-black with pink/rose accents; only sunlit patches go warm. Cool the bounce in the vaults,
   let the pink floral domes over the middle aisle show. High.
2. **Vault geometry** at the top right still shows overlapping dome shells and slivers of gap between them. Every
   bay must close cleanly on its arches. High.
3. **Night is flat olive.** No warm pools under the lamps, no falloff, columns and vaults the same dull tone;
   r-night refs (Commons night photos; add some to SOURCES.md): warm lamp light, pale vaults, dark glass with faint
   colour. Add real local lights (few, baked or light-mapped) and lit lamp glass. High.
4. **Lamps** read as flat dishes on strings; r11: brass bowl lamps on long rods with small glass shades. Medium.
5. **Middle domes** lack the stellate ribs and the ring of cells (r13, r16). Medium.
6. **Rugs** have no pile and very regular borders; vary them per rug. Low.
KEEP: the light (bright glass, long parallel streaks, faint beams); the twisted columns and capitals; the camera.

B. The whole mosque (do this, pass by pass, until every line is true)
Research first: plans of the complex (survey drawings, aerial views, Google satellite measurements, published plans,
360 tours) and interior + exterior photos of every part; record each in SOURCES.md and the measurements in NOTES.md.
Then build at the true plan, size, shape and material, inside and out, each part in its own file with `meta` + `build`:
- the street front and the **entrance portal** (muqarnas hood, rose tile panels, inscription band only if sourced),
  the entrance vestibule and the passage into the courtyard;
- the **courtyard**: paving, the long central **pool** with its water and reflections, the garden beds and trees;
- the **north (summer) iwan**: its tall arch, muqarnas, the pink rose tile panels, the small turrets/cupolas above it;
- the **south iwan** and its side arcades;
- the **winter prayer hall (west)**: inside (done, keep improving) AND outside: its courtyard facade with the seven
  orosi bays, the roof and its domes as seen from above;
- the **east side** (hall/museum), the two-storey arcades and rooms around the courtyard, stairs, roofs;
- doors, windows, ceilings, floors, furnishings and lighting in every room you can enter; the outer walls and
  neighbouring street edge as far as the camera or a flyer can see.
- **Explore mode** (src/explore.js; return `explore` from build()): walk at true scale through every door, room,
  courtyard and iwan, climb the stairs that exist, collide with walls and columns, fly over the whole complex and
  back; the opening view stays this prayer-hall morning shot. LOD so it holds the frame budget at the opening view
  and stays smooth while walking.

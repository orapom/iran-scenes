# Orchestrator review of the new rooms, live fe4df85 (20:26), by day

Seen through nine map jumps at 1280x800, beside ap-mosque-1/2, ap-seminary-1/2, ap-library, ap-museum. All jumps land, console clean.
Good and to be kept: the mosque's three arches and steps, the library, the museum's cases, the way up to the roof.

To mend, most visible first:
1. **Mosque spandrels:** ap-mosque-1/2 show a deep blue ground on the outer arches and a small pale blue lattice on the middle one. Ours are white with red flowers on all three.
2. **Mosque doors:** the photos show lighter, honey-coloured walnut; the tympanum is a lattice of large round rosettes, the leaves have framed panels with a solid lower part. Ours are one dark orange grid throughout.
3. **Seminary garden:** one tree has a bare pole through its crown and trunk pieces that do not join; the second has flat black leaves. The pool is an opaque blue slab: give it water. The bed is bare dark earth; the photos show dense shrubs and a trellis.
4. **Seminary spandrels:** white with red flowers here too; ap-seminary-1/2 show turquoise and dark geometric tile. Take pattern and colour from the photos.
5. **Upper galleries by day:** nearly black at eye height at noon; daylight comes in through the open arches. Lift the bounce light inside only, keep the dark recesses of the front view.
6. **Plain white walls** (mosque inside, library, stair): grey cloudy blotches that read as dirt or smoke. Make the plaster even. Still no invented decoration.
7. **Court wall of the seminary:** bricks far too long and flat beside those of the mosque in ap-mosque-1; same brick size everywhere.
8. **Map jump `stair-e`** looks at a blank wall: turn it so that the steps are in view.
9. **Museum glass** has no reflection or edge, vases are faceted; books all stand upright at one height.

Not seen by me: these rooms by night, on the phone, the west stair, the manuscripts. Check them in the same round.

## Added 20:50: the same rooms by night, live e4c1c01
Mosque, library, museum and roof read well by night. To mend besides the nine points:
10. **Seminary garden by night:** trees, beds and trunks are nearly black (trunks bluish), while the arcade behind them glows evenly without any lamp. Put the light where the photos show lamps, let it fall on the leaves.
11. **Upper galleries by night:** at eye height the green is a flat, very strong light on every tile. Keep the front view as it is; inside let it fall off from a lamp.
12. **Coloured fan light and vases** glow or go black without cause: check their materials by night.

**Speed of e4c1c01 against fe4df85, measured in turn:** shot.mjs says 11-19 ms against 8-9, because its four frames fall while the inside is still being built.
Settled (after 9 s) both show the same parts and hold 60 frames a second (median 16.6 ms between frames, headless, load ~27). No slowing. First step inside, live: 126 ms.
Measure frame time only after the inside is built (`--frames 60`, or wait), otherwise the number misleads.

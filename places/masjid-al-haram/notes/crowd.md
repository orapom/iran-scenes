# Notes: the pilgrims

Files: `pilgrims.js` (all the mataf's people; also the still people of the upper floors and plazas), `tawaf-near.js` (the
same people in detail round a visitor), `crowd/`: `paths.js` (where each one is), `places.js` (who stands where),
`wardrobe.js` (dress and colours), `poses.js`, `figures.js` (the low cuts), `material.js` (light, shade), `tiers.js` (levels, culling).

## What the photos show
Estimates by eye on the reference photos (rows in SOURCES.md), not counts by a tool.

| Fact | Value used | Source |
|---|---|---|
| Direction | anticlockwise | NOTES.md, Pilgrims |
| Density | up to ~3-4 people/m² by the Kaaba, thinning to under 1/m² at 40 m, with gaps and knots | f01-327266, f07-362522, f07-489253 |
| Dress | about 42% ihram, the rest light robes, shirts and trousers; a third women, in black, dark or white | f01-327266, f07-889481, f04-070434 |
| Ihram | right shoulder bare on many, both covered on others (62% / 38% here) | f07-162692, f04-070434 |
| At the walls | palms raised on the kiswa in the first row, others packed behind | f07-889481, f07-162692 |
| Hijr | packed: rows toward the wall, many seated behind | f07-889481 (f07-362522 shows it empty: it is closed at times) |
| Outer court | knots standing, sitting, praying toward the Kaaba, open marble between | f01-327266 |
| Night light | white cloth very bright from the masts, darker low in the crowd, a soft spot under each | f01-327266, f04-070434 |

Chosen, not measured: walking pace 0.42 m/s by the Kaaba to 0.92 m/s outside, heights from the people library ±7%.

## How it holds together
- A person is one record (28 numbers in a texture). `paths.js` gives the place at a time, once in GLSL and once in
  JavaScript: change both together. Near and far draw the same record, so the hand-over at 12.5 m changes only the detail.
- Levels: library `near` to 3.1 m, library `far` to 12.5 m, library `tiny` to ~20 m, then cuts of ~190 / ~95 / ~28
  triangles (42 m, 74 m, beyond). An eye low in the crowd changes level sooner: it sees only heads further off.
- Bands of lanes 2.3-3.2 m wide turn as one, so people in a band do not run through each other; the band edges are hidden
  by the lanes' wander. About 420 people cross the lanes and may pass through others far off; near a visitor they step aside.
- Sun shadows are a drawn strip per person, only where the building's shadow map lets the sun through.
- Checks in the console: `__mah.root.getObjectByName('tawaf-near').userData.check()`, `.getObjectByName('pilgrims').userData.set.stats()`.

## Known gaps
- No bags, umbrellas, wheelchairs or children; no hands on shoulders; turbans and head cloths are missing.
- `material.js` patches the shared people material by its text (it warns in the console if that text changes).
- `poses.js` adds two poses to the library's table at run time; they belong in `src/lib/people/pose.js`.

# Masjid al-Haram, refinement: the arcades, the mataf and the Hijr (22 Dec 2026, pass 3)

Read first: places/masjid-al-haram/briefs/2026-12-22-sections-common.md (rules, frame, building, looking, publishing:
all of it applies, except that everything described there as an empty section is now BUILT and live: you refine existing
part files instead of filling a folder), then places/masjid-al-haram/reviews/2026-12-22-codex.md (the review you answer;
score 3/10 for realism: the goal is that this part reads as a photo), README.md and CHANGELOG.md of the place.
The set view (the opening frame, 1280x800, 2560x1600 and phone 375x812, day and night) matters most, then the walking eye.
Put before/after pairs beside reference photos and judge honestly; go on until a photo comparison holds.
Your files, and only these: src/scenes/masjid-al-haram/ring.js, ottoman.js, hijr.js, mataf.js, maqam.js. New files for new things are welcome beside them (one thing per file, `meta` + `build`).
Keep every export other files use. Two other workers are editing the other parts at the same time in this same worktree:
never touch their files, never run git checkout/stash/reset/add.
Your port: 8312. Your build folder: dist-mah-arcades. Notes: places/masjid-al-haram/notes/arcades.md. Log: places/masjid-al-haram/briefs/2026-12-22-arcades-progress.md.

## Build
1. The mataf expansion (ring.js) looks flat: by day its arches read as black holes, by night as evenly lit panels. Seen from the set
   view it needs depth: the real arch profile and mouldings, piers with their panels, the balcony fronts and balustrades of
   each floor, a visible gallery behind (floor, back columns, ceiling, hanging lanterns) with light falling off inward,
   people standing at the railings (a few, src/lib/people.js far level or a cheap instanced figure), the parapet and roof edge.
   The halls behind (halls/) are real geometry on the ground, first and roof floors: use them or a cheap stand-in, but keep every
   explore ground, solid and passage (`PASSAGES`, `parts.slab1` and the like) working: walk through them after each change.
2. The Ottoman arcade (ottoman.js): warm variegated stone (alternating courses), slender columns of differing marble with real
   capitals and bases, pointed arches with their voussoirs, roundels in the spandrels, the crenellated edge, and the small
   domes in their true form and colour as the current photos show them (the review says the grey hemispheres are wrong: check
   photos from after the mataf enlargement, when the arcade was put back).
3. The Hijr's wall (hijr.js): the three large brass lanterns on it (f01-213078), the marble's panels and coping; plain bands for text.
4. The mataf floor (mataf.js): white marble slabs in their radiating pattern, joints, a soft reflection; at night bright under the masts but not
   blown out, with shadow at the arcade's foot. The Maqam: compare with close photos and correct it.
5. Night: the roof floodlights as clusters of small white lamps on their masts with real glow, warm light inside the galleries, variation
   from bay to bay. No light that a photo does not show.
## Cost
The set view must not cost more than now (all your parts together at most 0.6 M triangles and 60 draw calls): instancing, a far and a near detail.
Report ms before and after.

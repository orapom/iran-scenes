# COURT, round 7: from the gates to the gold iwan (22 Dec 2026)
All in `src/scenes/bayn-al-haramayn/husayn-inside/` (one thing per file; `index.js` assembles, `plan.js` holds every measure). The plan's reasoning: NOTES.md, inside, 16.
Key find: the 14 white roof domes stand in four straight lines, the middle lines of the court's four aisles; that fixes the block's faces and puts every lantern exactly under its dome.

| Piece (file) | From | Assumed |
|---|---|---|
| Passages, ten steps down (`ways.js`) | ho100, ho128, ho129, ho165; lines of the gates on the map | where the steps lie, straight plain walls, one form for all three |
| Gates from the court (`portals.js`) | ho97, ho126, ho148 | the vestibules of the seven closed gates; Bab al-Qibla, open and ramped in ho100, stands closed too. Plates: 1, 2, 5, 8, 10 with the English name read; 4 and 6 number only; 3, 7, 9 not seen, no plate |
| Iwans in two storeys (`iwans.js`) | ho04, ho08, ho96, ho97 | depth 1.7 / 1.3 m, which bays have steps or whole wooden fronts; the count follows from the 4.7 m pitch (published: 65) |
| Ceiling, lanterns (`ceiling.js`, `lantern.js`) | ho02, ho95, ho98, ho99, ho148 | panel sizes, order of patterns |
| Chandeliers, floor (`chandelier.js`, `floor.js`) | ho98, ho99, ho101, ho15 | spacing 8.8 m; reflections are computed from the plan, people are not mirrored |
| Block's outside (`block.js`) | ho05, ho149 | east door; doors' place on the sides |
| Tarma, columns, railing (`tarma.js`, `column.js`, `railing.js`) | ho01, ho03, ho13, ho15, ho71, ho78, ho83 | piers round the minarets' feet, end walls, two side doors |
| Red arches (`red-arches.js`) | ho94, ho101, ho132 | number of spans. None on the north side: no photo shows any |
| Gold iwan, door (`gold-iwan.js`, `main-door.js`) | ho78-ho82, hi83 | depth 3.6 m. The door stands closed until SANCTUARY opens it |
| Visitors, carpets, pots, clocks (`visitors.js`, `furnish.js`) | ho01, ho03, ho71, ho97 | single places; rows at prayer follow the building's south (193 degrees), the true qibla is about 200 |
| Sunken roof from above (`roof-well.js`) | ho49, ho86, ho102, ho13 | cooling boxes, small domes |

Inscriptions: none written. All bands carry the flowering stem. The door's medallions, the hadith over the door (ho80) and the vases' small text are left out.
Changed outside the folder: `gate.js` and `shrine-wall.js` (three gates open when the inside is shown, the old closed look from afar), `shrine-shell.js`, `roof-top.js` (roof open over the sanctuary), `ground.js`, `city/streets.js` (a pit in the ground for the court), `plan.js` (`through`), `sitemap.js`, the scene file. Nothing in `src/lib/`.

Checked (headless Chrome, machine load 80-380)
- Walk with keys, day and night: plaza, Bab al-Shuhada, court, tarma, to the gold door, round all four sides, out by Bab al-Karama to the plaza. No stop, right floor heights. The passage of Qadi al-Hajat was only tested as free ground and by a map jump, not walked through.
- Walls, piers, columns, railing block; the railing's gap lets through. Site map: every built room's jump lands there. Landing from the air on the sunken roof and the court roof works.
- GPU at 2560x1600 inside: least 2.6-4.9 ms, medians 2.9-5.8 ms; in the gate hall the median was 8.2 once (least 4.9) under heavy load.
- Opening view: the shrine front looks the same. Old and new measured in turn, once built: day least 5.4 / 5.2, median 9.1 / 7.7; night 5.5 / 5.6, 7.0 / 7.1. Calls 268 -> 276 by day.
- Build after the first frame: longest single piece about 20-150 ms (the first tile sheet), up to 300 ms on the overloaded machine: longer than "short slices" should be. All together 0.2-0.5 s.
- Phone: two night shots good; not walked on a phone. Console clean. `check-places`: 0 failures.

LEFT
1. Split the sheet painting into smaller pieces (one `yield` inside the first sheets).
2. The seven other gates: real passages; Bab al-Qibla's wide open way with its ramp first.
3. Beside the photos the tile is too even and too clean, the gold's vault flatter than ho79, the stalactites under the ceiling only drawn, no patch of sun on the floor (ho14).
4. Dark chadors lose their folds at night.
5. Heights are +-10 %: a measured section would settle them.
6. For SANCTUARY: sunken roof is 8.3 m over the court's floor, higher only over the tarma's middle; the inside of the block is empty. South riwaq wall v = 11.8 in this frame.
DONE

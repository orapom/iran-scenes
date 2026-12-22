19:07 start: brief, common brief, notes, frame, photos read
19:14 measured on photos: slits (c04, c12, c06, c23), cone openings, stair doorway at 160; design settled
19:25 round 1: all parts built (168k triangles, 0.43-0.49 s); first shots; fixing colour, light leaks at the wall foot, arches
19:36 fit of 5 photos (c04 c12 c26 c47 c48; crowns fixed at 12.1 m across): plinth 12.2 across x 2.4 high, eave 13.1, apex 25.4 +-0.7 (paper: 25), door h/w 1.54; frame.js corrected
19:38 counted on c48: 23 rows, 11.7 steps a plinth face: step 0.275 m, row 0.107 m; bricks were a quarter too big; colours to even warm buff
19:48 round 3: niches opened, inside tones, indoor-only shader part; now explore walk, beam against ray casting, part viewer
20:03 checks: the lit air against ray casting on the real walls, 6 sun positions, 2500 points each: no point in a beam that the sun does not reach, 6 of 284 lit points outside a beam (gaps beside the folded leaves). Walked with real keys: in at 300, across, out at 120; up the stair from 160 to the ledge. All 25 modules open in the part viewer.
20:03 numbers: 166k triangles, about 45 draws with shadows in a bare test scene, built in 0.36 to 0.6 s on the loaded machine; the tower alone costs 0.8 to 1.6 ms at 2560x1600 (with it minus without it, headless).
Changed in frame.js and NOTES.md, with reasons there: plinth 12.3 x 2.45 (was 12.7 x 3.0), eave 13.1, apex 25.0 (was 23.5), doors 1.3 wide (was 1.45), upper windows' slits 0.14 wide and 7.75 up, cone openings smaller at 30/210/300, STAIR_AZ 160 (was 155).
For the scene file: keep camera.near at 0.1 or less (the stair is 0.54 m wide); give the floors ids 'stair' and 'ring' in the site map; the sun light needs shadow bias near -0.0002 and normalBias near 0.02. Lights without shadows are already held back inside the tower by its own materials. The renderer's exposure is taken as 1.
For the eye height: at 06:49 (sun's centre 0.65 degrees high) and 38 m from the axis the far door's frame (1.94 m) hides the sun's centre from an eye higher than about 1.44 m; its lower edge shows up to about 1.65 m. Lower the eye or move nearer.
No steps lead from the ground to the stair's doorway (none in any photo): it is reached by the map or by flying, and the walk starts inside it.
Left out or uncertain: the course of the stair inside is worked out, not seen; the small shoulder in the door jambs (c27) is not built; the band shows worn brick relief only, no letters; plinth and column bricks are relief textures, not blocks (arches, rosettes, lattice, mouldings, rough cone bricks and steps are blocks); the putlog holes stand in more regular rows than in c04; the test scene used plain ground and light, so colours need one more look in the finished scene.
DONE

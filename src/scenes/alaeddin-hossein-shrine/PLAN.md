# Plan: the shrine of Sayyid Ala al-Din Husayn, Shiraz

Grades: A published measurement, B from a scaled plan (OpenStreetMap, satellite), C solved from photos, D an estimate a
later pass must check.

## The frame
Metres. Origin under the dome's centre on the court's paving: 29.60527 N, 52.548696 E. +x to the right of a visitor who
faces the front (compass 117.4), +y up, -z into the building (compass 27.4). `plan.js` holds every number used.

## How it was measured
1. OpenStreetMap way 974580100 gives the outline: a front block 28.1 x 20.7 m and halls 50.7 x 80 m behind it, turned
   27.4 degrees from north. The satellite picture, turned by the same angle under a metre grid, agrees: the minarets'
   tops stand 28.1 m apart.
2. Seven photos (court2007, c2015-masjed, bl07, c2017-1, c2017-4, bl18, ts01) were solved together: one set of points
   (minaret bands and balconies, dome, arch tips, corners), seven cameras, scale from the 28.1 m. Median error a few
   pixels; every photo then gives the same heights to about 2 %. Two more (nd17, nd20) were added for the clock tower.
3. Everything else on the walls was read off those photos through the solved cameras, on the wall's own plane.

## The front
Face at z = 12.2, 28 m between the minarets (B). Values C: paving to the eave 11.95; inscription band 10.28-11.13; great iwan
4.7 wide, springing 7.55, tip 9.85, 6.4 deep (its door is 5.8 from the origin); two bays each side centred 4.78 and 8.72,
2.64 wide; upper arches from 6.2 to 9.85 with a rail to 7.07; lower arches to 5.05; pale stone to 1.62. Order from the
middle: violet strip, bay, turquoise strip, bay, narrow turquoise strip, column of panels, edge strip, minaret.
The porch behind the lower arches: 3.5 m deep (D), two bays of tiled vault (ls27, bl14 show it; its length C, height D); at
each end an open arch leads into the side portico (D: bl14 looks along one unbroken passage). The gold doors stand open with
the kilim curtain behind them, as in c2017-1. The iwan's vault has two stages, a kite-ribbed bay and a half-dome (c2018, nd25).

## The side faces
Wall at x = +-13.9, from the minaret to z = -8.5 (B). C: eave 12.3; band 10.67-11.69; blind panels 2.85 wide centred
z = 9.6; bays 3.36 wide at z = 5.42 and -6.28 (tips 10.12 and 5.43); iwan 5.36 wide at z = -0.45, springing 7.5, tip
10.08; its depth 4.6 is D. The west face is the same mirrored: ts01 shows its arches; its lower part is not on a photo.

## Inside
No measured plan was found (searched again in Persian, 22 Dec 2026). The rooms were worked out from the photos' own
perspective: int2015-1 (horizon, eye 2 m from the men standing in it, a 24 mm lens assumed), checked on bl12 and bl03 from the
other side. The two agree within about 10 %; the ring of the great chandelier comes out 1.9 to 3 m wide by different roads, so
all inside sizes are C unless said otherwise. `inner-plan.js` holds every number used.
- **Tomb chamber**: a square of 7.7 m under the dome, an arm 4.0 m wide on each side: north 4.55 m deep with the zarih, south to
  the gold doors, east and west to the side iwans' doors (D). A search result repeats «شاه‌نشین‌هایی از چهار جانب» (alcoves on four
  sides), which fits. Cornice of prisms at 3.55-4.02; arches spring at 5.0, tip 8.0; panels up to 8.6; frieze 10.8-12.3.
- **Dome inside**: the panels and lattice windows seen in bl12 fall at 12.5-13.9 m, on the arched windows of the eight-sided base
  outside (12.7-14.15). Sixteen panels (counted over the part seen, C), a low ribbed dome to 17.4 (D).
- **Which way the zarih lies**: that its doors face south to the entrance, and its three-grille side north to the halls, is
  a deduction: bl12 and bl03 look past it to the dome, bl04 stands on hall carpets behind it. Grade D for the compass side.
- **Checked in pass 4** on an all-round picture (pano2014): square, zarih and south door agree within 5 %; the east and west arms were 0.8 m too long and are corrected; see NOTES.md.
- **Rooms beside the zarih**: two vaulted rooms seen through the low arches (int2015-1, bl04); outlines D. The two southern ones of pass 2 are gone: the walls there are closed.
- **Side porticos**: 3.7 m wide between the core (x 9.3) and the outer wall (x 13.0), through the side iwans, ending at the gilt
  doorway of ls27, behind which a long mirrored hall is seen: so it opens into the south hall. Length C, vault height D.
- **South hall**: x -24.2..24.2, z -9.2..-32.7. Bays 4.35 m by int2015-2: 11 x 5 of 4.4 x 4.7. Five windows at the end wall, as
  counted there. Capitals hang free (no columns stand in the photo); foot 5.75, head 7.0, arches to 9.35, caps to 10.75.
  Marble to 1.9 m (published: «to 2 m»). The row of doors stands in the north wall: a deduction (D), since the hall behind is newer.
- **North hall**: no photo inside; see "The other rooms".

- **Corrected in pass 17:** the great hall stands 24.2 m farther north (x -24.2..24.2, z -33.4..-56.9). Between it and the tomb lie two halls of square piers (|x| 9.3..24.4, z -9.15..-32.7, axis -18.5) and between them the rooms north of the zarih: evidence and sizes in NOTES.md, "The two halls of piers".

## The other rooms
Numbers in `rooms-plan.js`. Searched a third time on 22 Dec 2026, in Persian and English: no plan of anything; photos of the mosque's outside, the
seminary's court, the library and the museum (the shrine's own film, a news report). Nothing of the stairs, the north hall, the mosque or the tower inside.
- **Upper galleries** (C): two bays each side, 2.64 m wide, 2.6 m deep, floor 6.2; an arch from bay to bay and a window at the outer end (c2018).
- **Stairs** (D, but for their lower doors, c2017-1): between the porch (z 7.65) and the masonry south of the square (from z 5.3; its outline is D
  already), two lanes 1.1 m wide, 24 risers of 25.8 cm to the galleries; the east one 24 more of 24.6 cm to a hatch in the roof. Where the real stairs are is not known.
- **Mosque** (C, by ms2): floor 0.85, 4 by 3 bays of 4.4 x 4.5 m, columns 0.5 m thick, necks at 2.3, arches from 3.6 to 5.05, wall arches to 5.2, rings of the domes at 5.55, crowns 6.2 over the floor.
- **North hall** (D): x -25..24.4, z -57.4..-87.4, ceiling 10.9, windows where the outside has them; its 12 columns (x -13.2, -4.4, 4.4, 13.2) are assumed (NOTES.md).
- **Clock tower** (D inside): the base as one room with the court's white door (mh-16), the shaft hollow above it; its stair and works are assumed (NOTES.md).
- **Library and museum** (look C, place and size D): the seminary's east range, x -39.2..-34.45, floor 1.9: library z -4..8.7, museum z -9.3..-4.3.
- **Seminary** (court C, cells unknown): the garden court's outline B; its floor 0.51 over the shrine's court (three steps, direction D); 5 + 3 bays a side (D).

## Minarets
Axes at x = +-14.05, z = 12.2 (B, C; the front wall meets the shaft in its middle, dh-front-night2). Shaft radius 1.32 to 1.24; foot and strips: NOTES.md, "Minaret, lower band"; inscription band 19.55-20.75; three tiers of muqarnas
21.0-22.85; balcony at 23.1, radius 2.08; twelve columns; eave edge 26.05, radius 2.56; cap's tip 29.05; top 30.0 (C).

## The dome
C: eight-sided base 11.8 across, long sides 7.0, short 3.4, top at 15.5; drum radius 4.6, 15.5-17.9; bulb from 18.66,
widest 6.03 at 21.6, then long shoulders, nearly straight from 24 m, point 31.1 (pass 10: three outlines solved together); balls to 34. The pattern, by c2015-dome with its view solved from the outline (28 degrees
from below): counted brick by brick, see NOTES.md, "Dome".

## The halls
Outline B: x -25.8 to 25.2, z -8.5 to -88; the north-east corner is cut off from (25.2, -82.2) to (16.8, -88.9), the north wall leans 1.2 degrees from there to (-25.8, -88.0) (NOTES.md 95; until pass 7 built square). Eave 12.55 (C). Three buttresses 3 m wide on the east wall, at about
z = -18.5, -46.5, -74.5 (C for the first, D for the others); the west wall is taken as its mirror image (D); the north
wall D. Two unfinished brick shafts at the north corners, x 24.6 and -25.9, z -84, about 26 m (C, their feet D).

## Round the court
Mosque: OSM way 974580102 and the solved photo c2015-masjed: x 10.5-29, z 21.8-36.3, eave 6.4 (B, C). West wall four
tiled arches with wooden screens; the other walls D. Clock tower (smooth, nearly white render; dark tile round each pair of windows on the south face only; a blue sign box on the base: bl07): x -30.2 to -25.6, z 27.4-32, body 19.6, roof 22.5
(C, three photos agree within 0.6 m); base x -31 to -19.6, 5.4 high (C, its depth D). Seminary: x -63 to -34, z -20.5
to 24.4, garden court inside (B), height 5.6 (D), wall bays D. East building: outline B, all else D.

## The square
Paving, planting, tubs, benches after bl07, nd22 and the satellite picture (C, D). Cabins at z = 34.2-36.7 as in bl07 (C).


## Over the roof
The greeting: 14.6 m long, 12.9-14.8 high, at z = 11.4 (C). Strings of lamps from the balconies to the dome (c2015-minaret).

## Surroundings
Houses: outlines OpenStreetMap, heights D. Beyond 230 m plain blocks without a source for each. Ridges: shapes D.

## The precinct
Courts, streets, car parks and grounds of pass 6: every line in `precinct-plan.js`, read off three satellite pictures in the scene's frame; the facts and their grades in NOTES.md ("The precinct from above", "The streets").
Nothing there is square: the street bends by 21 degrees along the east court, the long building follows it, the car park's sides differ by 1 m, the north wall runs 4 degrees off the halls.
Heights are D: walls by the length of their shadows (yard wall 2.4 m), roofs by the usual storey. Faces of the white house, the long building, the sheds and the old domed building are on no photo: plain render and brick only.

## The viewpoint
From photo bl07's solved camera: 4 m left of the axis, 65 m from the front, so that the clock tower stands on the left and
the palms in front. The eye is at 3.2 m (bl07: 2 m) so that the entrance cabins hide less. Portrait screens stand 7 m farther
back. The camera
looks to compass 27: the true sun is behind it by day. The sky eases the sun into the frame; the light keeps its side
and height and falls on the front.

## Night
The lighting changes from night to night; the scene keeps one, that of c2018 and nd19: green light in all four upper
galleries, white in the great iwan, the dome washed orange (seven of nine night photos), the balconies lit red from inside, the tiled walls themselves dim, the red
letters lit, a green lamp on the dome's tip. The lines of small lamps round the arches are bl15's, a night of its own
(there the dome is white).

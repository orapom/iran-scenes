15:29 started; read briefs, code, notes; p02, ho135, ho105 opened. ho51, p16 and the gates' own photos were NOT opened: GATES.md was used for the gates
15:30 camera of p02 solved from the dome, both minarets and seven arches
15:33 new front, tiles, dome, minarets, heights written; 15:36 HEIGHTS.md and GATES.md read and used; 15:43 last shots; 15:43 server on 8262 stopped, building stopped

SHOTS (final build, no console errors): front-day4.jpg (08:30), front-night4.jpg (22:00), front-abbas4.jpg (from (-40, 8), a debug camera).

1 HEIGHTS: one place, H in plan.js: dome 23.5 + finial 3, cap 30, eave 23, wall 10.3, gate 11.5, court roof 10.9 (measured 11.4 +-1.5; lowered by choice).
  wallH in plan-data.js is now only the map's raw value, overridden in plan.js. Dome AND both minarets moved 4 m south: p02 fits to 0.6 px of 1300 with both moved,
  2.6 with none, 2.9 with the dome alone. That fit gives cap 31.4-32.6 and dome 22.4-23.6 m, by horizon; the agreed 30 and 23.5 were kept.
  Abbas from HEIGHTS.md: dome 29, cap 37, eave 28.6, wall 10.4-10.5, gate 12.5, roof 10.5. Abbas minaret places NOT corrected (HEIGHTS.md doubts the map distances).
2 FRONT: husayn-front.js: Qadi al-Hajat, 5 bays, al-Shuhada, 10 bays, al-Karama, and the bays round both corners. Recesses, stalactite tiers, lattice windows, rooms 3 m deep,
  two gilt screens, open gate halls. The wall mass behind steps back 4.2 m to make room. ASSUMED: which bays are rooms, the shelves in them, the halls' depth
  and back wall, the al-Karama columns' size. Qadi al-Hajat is seen only from the air. Signs are empty frames, all bands ornament.
3 TILES: front-tiles.js, drawn in code, colours from GATES.md toned towards p02.
4 DOME, MINARETS: dome curve measured on p02 (upper part) and by eye on ho105 (below the widest); 0.20 m plates (plates.js); real stalactite tiers, parapet
  with bosses, gallery, eave, ribbed cap, finial, cloth flag. Shaft radius 1.7 m is measured on p02; the published 4 m across would be 2.0. Roof units: roof-units.js, by eye.
5 CAMERA: (22, 1.65, -2.4), fov 25.7. Distance and lens are solved; z is NOT the solution (-13.7, inside the garden) but the plaza builder's reading of p02.
  SUN: the scene now opens at 08:30 with sky exact: true, so the front is sunlit as in p02. DECISION FOR THE OWNER: exact drops the project's rule that sun and moon are kept
  in the frame; without it the sun stands behind the shrine and the front is in shade.
FRAME: 6-36 ms at 2560x1600, machine load 80-170: the 6 ms budget is NOT confirmed. About 633k triangles by day.

FIVE BIGGEST DIFFERENCES LEFT
1 Night: gold is flat orange, roof units are black boxes, the front lacks the bright white wash and the glow of ho135/p04.
2 No lettering (bands, signs, flag), so the bands read as scrollwork; the green sign is what one sees first in the photos.
3 Tiles repeat visibly close up and are cleaner than the real ones; only slight ageing; cornice is a texture on steps, not carved cells.
4 The gate half-vault is concentric steps, not true muqarnas; the hall behind is plain. The big screen (p02) and the people are missing.
5 The Abbas front: its gate is still a black hole, ground floor black boxes, tiles the older pattern; nothing done there but heights.
NOT CHECKED: explore mode. Its solids are only the stepped-back wall, so one can walk through the new front's piers and glass into the rooms: P.husaynFront should
join solids. Phone view opened once, day only: fine. Bab al-Karama and Qadi al-Hajat not seen close in any shot. Not committed, not published.
DONE

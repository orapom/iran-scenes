# Step 15: the towers inside, and the remaining roof stairs (#6, #45, #3)

## Files
- New `tower-layout.js`: the plan's offsets of rooms, ways in and corner halls; storeys and flights. New `parts/tower-inside.js`: rooms, winding
  stairs, floors, lookout curb, a bare bulb per storey.
- `sculta/build.mjs`: the north-west, south-west and south-east towers are hollowed; curtain walls and breastwork end inside the towers'
  masonry; stretches of the north and south walls keep only their outer leaf where a stair runs in them.
- `sculta/interiors.mjs`: `roofStairs()` (both sides of the west talar), `wallStair()` (north and south), `mass()` (the ways into the towers); corner
  halls end where the plan ends them, the slanted walls of step 12a are gone. `parts/room-walls.js`: doors at the back of five more passages.
- `sculta/water.mjs`, `courtyard-layout.js`: the service court's basin is 60 cm shorter, so one can walk to the tower.
- `arg-karim-khan.js`: six more levels of explore mode. `sitemap.js`: 111 built areas on five floors. README, NOTES, SOURCES of the place.

## Evidence and measurements
Conservation study Figure 4 and the 1:500 plan; the table with every measure is in `places/arg-karim-khan/NOTES.md`. Round room 5 m across, ways in
1.24 m wide, stairs of 28 risers of 27.7 cm on 1 m lanes, storeys at 1.1, 5.1 and 9.1 m, lookout at 13.1 m.
- Neither plan draws a way into the north-east tower: it stays shut and grey on the map.
- The three storeys and winding stairs come from one paragraph of Persian Wikipedia that cites nothing. It also gives two rooms a storey; the plans
  show one round room, so one is built. Storey heights and the stair's turn are inferred.
- The north and south ranges are 1.3 m shallower in the model than on the plan, so their stairs stand wholly inside the outer wall, about
  0.9 m further out than drawn.

## Colours
No photo of these rooms was found: the plain lime plaster (r0105, r0263), paving and brick already in the scene, darker because the rooms have no
window. Walls 106/97/80, floor 78/62/41 in the shots. The towers and walls outside are unchanged: before and after differ in at most
0.07 % of the pixels (street), 0.05 % (aerial) and none (footing).

## Checks
- Console clean. Flood fill over the levels: from the court through all six stairs to the roof; in all three towers from the hall or court
  through each storey to the lookout; all rooms of earlier steps still reached.
- Map, desktop: all 111 built areas land right (89 inside; 6 upper storeys on their own level; 16 water, walls and towers beside them, as in step 14).
  Phone: the same 111.
- GPU minimum 4.0-5.3 ms per view. The machine was heavily loaded by other work, so medians are not usable; the street view measured in turn
  with the state before: 4.5-4.7 against 4.3-5.5 ms.

## Still missing
- The north-east tower, windows if any, the finish and use of the rooms; the small stairs to the rooms over the entrances; the stair in the north-east
  corner of the gate range.

# Step 12b: stair to the roof, the roofs and the wall-walk (#45, #3)

## Files
- `sculta/interiors.mjs` (`roofStair()`): a stair of two flights (28 risers of 27.7 cm) behind the west talar, entered by a low door
  at the back of the first passage north of it, coming out through a walled hatch; short steps from the roof to the walk behind the
  breastwork on all four sides. `parts/room-walls.js`: the passage's back wall makes room for the door.
- `sculta/build.mjs`: the curtain wall is cut into blocks at those steps. `sculta/roofs.mjs`: low edge walls one can step over, sheet
  covers about 2.3 m above the roof (they were 1.6 m) so one can walk under them.
- `arg-karim-khan.js`: explore mode gets a second level `roof` (`explore.levels`), joined to the ground floor by the stair.

## Evidence
Fig. 4 and the 1:500 plan show stairs in the thickness on both sides of each shahneshin; one of the west pair is built. The hatch, the steps
to the wall-walk and the exact risers are inferred.

## Checks
- `explore.levels` came to origin/main after this worktree was made, so the roofs were tested on origin/main (port 8152) with this scene
  copied in. A flood fill of standing places reaches the top of the stair from the court, and from the top of the stair the roofs
  of all four ranges and the wall-walk on all four sides. On the older engine the extra level is ignored.
- Console clean; GPU minimum 3.4-4.8 ms (`gpu.json`).

## Still missing
- The other five stairs of the plan. The tower tops are not reachable.

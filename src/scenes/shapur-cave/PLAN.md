# Plan of the Shapur cave scene

Measures and grades: places/shapur-cave/NOTES.md. Numbers in code: `plan.js`, `gen/floors.py`.

**Frame (corrected 23 Dec 2026).** Metres, y 0 = the first terrace (1320 m above sea level). The axes are the statue's: +x to his left, +z the way he
looks, which is about bearing 200, not due south; so -z points to bearing 20. The origin is 11 m W and 6 m S of 29.80784 N, 51.61180 E;
`toTrue` / `toScene` in plan.js turn between the two. Everything stands in one group; nothing reads world coordinates (light.js takes the
group's own matrix), so the group can be set, turned by 20 degrees, into Bishapur's world. Land has one height function, `heightAt` in land.js.

| Part | File | Where (x, y, z) and size | Era |
|---|---|---|---|
| Land: valley, river, villages, opposite range, footpath | land.js, dem.js, osm.js | 7.2 km; 30 m elevation data as it is | both; path and villages today |
| Cliff over the mouth, slope to the stair's foot | cliff.js (gen/floors.py) | mouth's edge outwards 50-60 m, up to y 79 | both |
| Stair, 230 steps with pipe rails; landings | stair.js | OSM line; foot y -34.5 at (28.6, 48.2), head y -2.5 at (15.6, 9.4) | today |
| From the stair's head to the terrace, 8 m of ground and 17 low steps | stair.js | (15.6, 9.4) to (13.2, 1.7): no source draws it, assumed | today |
| Outer retaining wall, flag mast, cabin, floodlights | mouth.js | wall 6.4 m outside the mouth's line; mast (15.4, -0.6); cabin (-8, -1.6) | today |
| Mouth and front vault, passage | shell.js (gen/shell.py, dress.py) | mouth x -10.6..27.6, top y 11.5, line z = -5 - 0.16 (x - 9); passage ends z -58 | both |
| Terraces 1-4, rubble walls, steps 10 / 8 / 7, then 12 | floor.js, terraces.js | y 0, -1.25, -2.65, -4.25; rims z -3.1, -12, -22.2, -44.4 | today |
| Older sloping floor | floor.js | even slope, y -0.4 to -5.3 at the statue: assumed | complete |
| Pedestal; cut stump on the vault | pedestal.js, gen/floors.py | 3.06 x 5.4 x 1.3 m round (0, -3.9, -31.3); stump over the crown, y 3.9-4.9 | pedestal free: complete; its worn top in the 4th floor: today; stump: both |
| Statue, feet, fragments, plinths | statue.js, fragments.js | (0, -3.9, -32) | as named |
| Posts and chain | ring.js | 25 posts read from cave-pan-gh | today |
| Smoothed west wall; framed panels, crown | gen/dress.py; panels.js | x -13.7; first panel z -26 | smoothing both, panels today |
| Great dome hall | hall.js (gen/shell.py) | middle (-1, -73), 36 m across, floor y -12, top y +18: shape assumed | both |
| Two cisterns with a channel; dry tank | cisterns.js | (-14.2, -83.5) and (-9.6, -83); tank (9.2, -7.4, -85.5) | both |
| Flowstone, stalagmites | flowstone.js | (9.5, -72), with columns under a low roof: place assumed | both |
| Shrubs, boulders, tufts | plants.js | slope; west wall | both |
| Visitors, pigeons | visitors.js | | visitors today by day; pigeons both |
| **Not built** | - | north passage, stalactite hall, horseshoe pool, pit hall and the flat place in it, the long cliff band W and E, second outcrop, sign board, lower path's surroundings, village houses in detail | on the map in grey |

**The hall's middle.** NOTES gave z -64 (hall beginning 46 m in, 36 m across), the first plan -70. The photos show the passage's west wall unbroken to z -57, some
50 m from the mouth's line, so the hall cannot begin before that: -73, begin at about -55. The cisterns, 81 m in, then lie at its far north-west edge.

**Order of a rebuild:** `gen/textures.py`, then `gen/all.sh <work dir>` (shell, floors, two Blender bakes, packing; 10-15 minutes).

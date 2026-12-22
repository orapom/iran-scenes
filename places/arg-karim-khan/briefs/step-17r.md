# Step 17r: plain paving on the tower lookouts, no flicker in the aerial views

## Files
- `assembly.js`: the upward faces of the drums' tops, and the edges of their hatches, go to the roofs' batch (`roof` finish, planar
  coordinates). They had taken the drum's patterned map laid flat. The merlons and the breastwork were already plain brick.
- `parts/tower-inside.js`: an upright face without its own coordinates is now measured along its foot and up, so the stairwell curb is no longer streaked.
- `arg-karim-khan.js`: the near plane is 1.6 m above 60 m of height, 0.6 m above 19 m, and 0.12 m below as before (set views and flying alike).
  `surfaces.js`: a polygon offset on the asphalt.

## Colours
The lookout floor, sunlit: 164/136/102 before (pattern averaged), 152/127/93 after, the roofs' own finish. No photo shows a lookout's floor.
Aerial view, ground and asphalt: unchanged (188/175/155 before and after at the same spot).

## Checks
- Street view before and after, 2 % tolerance: 13 pixels differ by day, 1 by night. In the footing view the whole frame shifts by less than a pixel
  (the set camera's slow sway); no surface changed.
- Five aerial views, day and night: asphalt whole in all ten.
- Console clean. GPU minimum 3.6-6.8 ms, on a machine busy with other work (medians 6-14); the scene draws the same triangles and calls as before, so
  the difference from step 17 (4.1-5.2) is the load.

## Still missing
- The compare sheet's right column shows the court flags and the plaza for the kind of stone only; there is no photo of a lookout.

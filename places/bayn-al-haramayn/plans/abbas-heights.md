# al-Abbas shrine: heights above the plaza paving (22 Dec 2026)

**Answer: my earlier fit was wrong (35.1 and 45.2 m are withdrawn).** The satellite worker and p45 are right within their errors. Build with dome 29 m, minaret cap 37 m.

## Values to build with (grade C; metres above the paving at the west gate; ± is my estimate)
| Thing | Build with | Error | Reason |
|---|---|---|---|
| Dome, top of the gold | **29.0** | ± 2 | corrected fit 28.4-30.3; p45 alone 30.3-31.5; satellite 27 ± 3; geo's ab11 reading 29. Published 28 fits, 39 does not |
| Dome finial, tip of the thin rod | **33.5** (gold balls end at 32) | ± 2 | p45: rod 4.5 m, balls 2.9 m above the gold; ab11: 4.9 and 3.5 |
| Gold shell, height alone | 12.8 (from 16.2 to 29.0) | ± 0.7 | p45, 157 px at 12.3 px/m; width there 15.5 |
| Tiled drum above the roof | **5.7** (10.5 to 16.2) | ± 1.5 | difference of the two lines; ab49 (fisheye) gives drum / shell 0.49 = 6.2 m; the foot is hidden in p45 |
| Courtyard roof, flat part | **10.5** | ± 1.5 | satellite 10-11; close to the outer wall's top. Not measured by me; tents and domes stand higher |
| Minaret, eave of the balcony | **28.6** | ± 2 | 8.4 m below the cap's top on p45, ab11 and 8.5 on ab57 |
| Minaret, foot of the balcony's parapet | 26.0 | ± 2 | 11 m below the cap's top (p45, ab11); muqarnas ends about 23.5 (p45) |
| Minaret, top of the ribbed cap | **37.0** | ± 2 | ab11 35.3, corrected fit 37.1-39.5, p45 37.8 and 38.1, satellite 34 ± 4. The table leans to the low side of the photos because of ab11 and the satellite |
| Minaret finial, tip of the rod | **40.0** (balls end at 39) | ± 2 | rod 3.0 m on p45 and ab11 |
| West wall, top of the cornice | **10.5** | ± 0.7 | p45 11.0, corrected fit 9.3-11.3, old wall published 10.50 |
| Bab al-Hasan, top of the cornice | 12.5 | ± 0.8 | p45 12.8, corrected fit 11.2-13.2 |
| Clock tower, top of its dome | 23 | ± 1.5 | p45 23.2, corrected fit 22.9-24.4 |

Steps between parts are safer than the absolute heights: cap 8 m over the dome's gold, eave 8.4 m below the cap, rod 3 m, all ± 0.7.

## What was wrong in my fit
1. **Plan points, mainly.** I held the dome 23 m north of the west minaret's foot (map dome, satellite feet, ± 1.5-2.5 m). On the west photos that distance is the
   ruler, because the two minarets stand almost behind each other. Left free, it comes out at 14-17 m. The two points come from different pictures; the lean of
   tall things on the satellite picture, which geo describes, is a likely cause (not proven).
2. **The proof inside my own fit:** it made the dome 19.2-19.7 m wide on ab79, ab89 and ab90. It is 15.5 (p45) to 16 m (satellite). I had not used that check.
3. **Is it one factor of 1.25?** Nearly for the tall parts: dome 35.1 / 29 = 1.21, minaret 45.2 / 37 = 1.22. **Not for the wall** (11.1 / 10.5 = 1.06). The gate fixed the
   scale near the ground; the false ruler acted on what stands farther back.
4. **Eye height and wall height are not the cause.** On p45 a man beside the wall measures 1.74 m at the scale used (17.2 px/m), and the wall 11.0 m. A camera 1.5 m higher
   or lower moves the minaret on p45 by only 0.4 m.
5. My error of ± 1 m was only the spread of the solution; single photos differed by 6 m, which should have warned me.

## The measurements
- **ab11** (from the south, nearly square-on, long view; 1700 px wide copy): minarets 439 px apart = 21.6 m, so 20.3 px/m. Cap top y 134 (mean of 142 and 127), eye line
  y 817 from the heads of standing men at several distances, eye 1.65 m: **35.3 m**. Dome apex y 355 at 16.9-17.5 px/m: 28-29 m. A 1 m error in the 21.6 m changes the minaret by 1.6 m.
- **ab92** (south, square-on, very wide lens, perhaps straightened): 195 px = 21.6 m, eye line y 1242, cap y 914: **38 m**. Stretching near the edges is possible: least trusted.
- **p45** (camera 12.5 ± 1.5 m high, 35 mm lens from its file, place as solved by the plaza worker): wall foot y 1432, gate top 1212, wall top 1243, cap tops 881 and 900, dome 998 in the
  full picture. West minaret 37.8, east 38.1 (equal, as they should be), dome 30.3, wall 11.0, gate 12.8. The plaza worker read 37 and 29.
- **Corrected fit** (`heights-fit.py`, a copy of the script; dome width 15.5 or 16.5 m added, dome and minaret places set free, spacing held at 21.6 ± 0.8): four old photos
  **28.4 / 37.1** and 30.3 / 39.5; with p45 added 28.9 / 37.3 and 30.3 / 38.8. A dome 1 m wider makes everything about 4-7 % taller. It leaves misfits of several pixels, so it
  supports the values and does not prove them.

## Not settled
- Everything rests on two rulers from the satellite pictures: 21.6 m between the minarets and about 16 m for the dome. The published 12 m for the dome may be its inside (a guess).
- The published 39 and 44 m: no photo supports them above the plaza. Why they are higher is not known; TH97 counts from the tomb building's floor.
- Whether the street at Bab al-Qibla lies level with the plaza is not known; ab11 and ab92 count from there.

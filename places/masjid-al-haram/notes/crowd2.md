# Notes: the pilgrims, second pass (22 Dec 2026)

Replaces notes/crowd.md where they differ (the Hijr, walking, levels, poses, cost). No new reference photos this round: all from
the rows already in SOURCES.md.

| Fact | Value used | Source |
|---|---|---|
| The Hijr | almost empty: about twenty people, praying in twos and threes, sitting by the curved wall, a few at the kiswa; the marble bare between them; walkers only outside its wall | f01-213078, f07-489253 (f07-889481 shows it packed at another time) |
| Dress | caps on many heads (white, knitted, coloured), wound head cloths, knee-long shirts over trousers, robes in sand and grey beside the white | f07-162692 |
| Ihram | the shoulder cloth in deep soft folds, its hem uneven, the lower cloth wrapped over in front to mid-shin | f07-162692 |
| Gestures | palms up in prayer, a hand holding the cloth, a raised hand, heads bent or turned aside | f07-162692 |
| At the rails | people stand close along the rail, leaning on it, others behind them | arcades-22, arcades-23 |

Chosen, not measured: 55% barefoot; about a quarter to a third of the men in ihram with a gesture; a third of the walkers looking left, to the Kaaba.

## Walking
Pace 0.42 to 0.92 m/s as before. The stride now follows it (src/lib/people/gait.js): 0.33 m a step at 0.42 m/s, 0.41 m at 0.6, 0.52 m
at 0.92 (before: 0.5 to 0.7 m of leg swing whatever the pace). A planted foot moves back exactly at the walking pace, so it does not
slide on a straight way; people who step aside, or turn round at the end of their way, still slip a little.

## How it is drawn
- `standing.js`: where each person is, is worked out once a person a frame on the graphics card (a picture of 146 x ~110 pixels), no
  longer at every corner of every figure. Phones without float targets get it from JavaScript every fourth frame.
- Levels near a visitor: library `near` to 2.7 m, `mid` to 7.5 m, `far` to 12.5 m; then as before (`tiny`, cuts 2, 1, 0).
- Arms and heads are posed in the shader (material.js, GESTURE), so gestures cost no more geometry or draws.
- Groups wholly behind the Kaaba are not drawn (tiers.js, `wall`).
- Rail people: pose `haramRail`, never less than cut 1.

## Known gaps
- Faces and hair at arm's length look modelled; no bags, wheelchairs, children, shawls on the head.
- `poses.js` still adds its poses to the library at run time.

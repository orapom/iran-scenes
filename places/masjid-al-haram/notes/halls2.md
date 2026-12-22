# Notes: the prayer halls inside, second pass (22 Dec 2026)

Adds to [halls.md](halls.md) (plan, outlines, storeys). Grades: B counted or compared inside one photo, C read off photos
against people (1.7 m), D estimated. Photos: SOURCES.md, `halls-NN`.

## Modules
The halls have three different orders; before this pass all shared one.

| Order | What the photos show | Drawn as | Grade, source |
|---|---|---|---|
| King Fahd column | round polished marble shaft, grey-veined, on a white octagonal foot pierced by dark triangles | shaft 1.1-1.15 m, foot 1.96 m across and 0.33 m high | C: halls-09, -61, -73 |
| its capital | square, scalloped under, a band of pierced lozenges, a row of 4-5 pierced pointed niches, a thin gilt line | 1.44 m square, 4.36 to 5.8 m; real holes near the eye | C: halls-09, -11, -21, -54 |
| over the capital | two stepped brackets cut in zigzags on each side with a hollow between; twisted colonnettes in the corners | the same | halls-09, -11, -54 |
| square pier | every third bay each way (B in halls.md), plain slabs, the same capital | 1.5 m | halls-11, -21, -54 |
| King Fahd arch | nearly round with a slight point on straight legs, opening about 0.7 of the bay; scrolls on faces and underside | opening 5.2 of 7.2 m, thick 1.1 m | B: halls-23, -09; -54 for the underside |
| older halls' column | buff, granular stone, a ring at 1.5 m, moulded foot on a black block | the same | C: halls-03, -36, -56 |
| older halls' pier | dark grey-green marble with strong white veins, black foot | every fourth node | halls-03, -52, -78, -79 |
| older halls' arch | sharply pointed, double dark lines round the spandrel, bold leaves on a grey ground | opening 5.2 of 7.2 m, thinner wall | halls-03, -60, -78 |
| third expansion's column | slender white marble shaft on a black flared foot, gilt ring, petalled capital, a gilt block of star grilles between pairs of small lamps | shaft 0.93 m at the foot, foot 0.8 m high, block at 5.7-6.3 m | C: halls-64, -65, -67, h02-362518 |
| its bays | naves flanked by arcades; wide flat lintels on stepped haunches across them | a column every 5.1 m along the naves (**D**), lintels 9-16 m | B (kind), D (spacing): halls-64, -65 |
| its great piers | square, white slabs, black foot, a gilt pierced strip up each face, wall lanterns | 2.0 m | h02-362518, halls-64, -70 |

## Carving
Scrollwork is generated (circles packed into the panel, each a curling stem with leaves), not copied line by line.
**The gilt roundels carry one word, «الله»**, in square-cut letters inside a ring: read on the close-up halls-81, the same on
halls-03 and halls-23; its outline is drawn after halls-81. No other writing is drawn: the third expansion's Quran bands
(halls-65, h02-362518) stay plain.

## Ceilings
King Fahd: a stepped cornice of niches, four coffers to a bay round an eight-pointed star, in each a shell in a blue-grey
octagon (halls-11, -21, -23; four to a bay: C). Older halls: a carved frame, two tubes on each side, sixteen panels lit from
behind, cream and rose bays in turn, a square rosette in the middle (halls-75, -76, -03; the turn of colours: B on halls-75).
Third expansion: gilt-lined stepped cornice, sunk medallions with flowers among star lines, gilt bosses (halls-64, -69, -70, -74).

## Fittings
| Thing | Source |
|---|---|
| ring chandelier: opal ring in brass, fluted drum, tall flaring lantern, twelve cups with green feet | halls-18, -23, -72 |
| octagonal chandelier with sixteen small lanterns, single octagonal lanterns between | halls-64, -65, -66, -69 |
| gilt cube clock on a rod with a red figure strip, on the King Fahd axis between chandeliers (hands at a fixed time, no figures) | halls-11, -17, -23, -61 |
| cream wall fans on the columns; ceiling fans in the older halls | halls-11, -61, -03 |
| glass wall lanterns on the piers | halls-21, -23; h02-362518 |
| brass Quran cases with a crest of points, books lying in stacks (no titles) | halls-11, -21, -61 |
| white marble cases of pigeonholes in the third expansion | halls-58, -65 |
| direction plates, white over green, left without words | halls-23, -25 |
| carpets: green on both storeys, red on the older halls' first floor | halls-01, h02-362518; -56 (older photo: today's colour there not confirmed) |
| floor: long dark inlaid lines and a tan border (King Fahd), buff and grey squares (older halls), dark interlace borders (third expansion) | halls-61, -73; -04, -51; -65 |

## Light
Halls are lit at all hours. Under a chandelier the marble is about twice as bright as half-way to the next; the vaults above
the lamps are clearly darker than the arches below them (halls-23, -61). The third expansion is warmer and its ceiling bright
(halls-64). How it is drawn: `halls/plan-map.js` holds, for every half metre of the plan, the distance to the nearest column and
lamp, the lamplight and its direction; the materials light themselves from it and follow a reflected ray through it, so floors
and shafts mirror the real columns and lamps without a second render. People, carpets and furniture are not mirrored.

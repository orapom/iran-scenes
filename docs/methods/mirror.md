# Mirror work

Library: [src/lib/shrine/README.md](../../src/lib/shrine/README.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. The drawing comes first, from two photos.** A near and a whole one laid flat on the same millimetres. Look for the rule: a panel of many thousand pieces came down to half a leaf of each kind, a
corner, a star and five nets. A net that must be regular corrects the height. Then
`drawnMirror(ctx, S, { pattern, room })` for a wall one walks up to (`mirror-drawn.js`, `mirror-scroll.js`; panel in Shiraz 4.3/5.2 to 5.0/6.4 in about 35 minutes; aim 7.5 not reached), `mirrorNet`
for vaults and far halls. The drawing was right after 15 minutes; all later faults were about the glass.

**2. Mirror glass is mostly the room.** Take each room ONCE out of the scene itself (a cube from inside, lamps and windows at true strength), keep it as an octahedral picture in four steps of blur,
day and night, 26 KB a room, and let every pane look into it along its own ray, corrected for the room's box.
Largest gain after seven passes: great hall 5.5/6.5 to 6.5/7.5, two halls of piers 5.5/6.5 to 6/7.5, tomb chamber 6/7 to 6.5/7, 35 minutes for five rooms, no slower; a stricter scoring next pass took part of it back (24 Dec, one shrine:
`src/scenes/alaeddin-hossein-shrine/make-rooms-seen.mjs`). In the library: `mirrorRoom(ctx, { scene, box, lamps, at })`.
- Leave the lamps' blooms out of the picture, or walls burn white by night; darken what is dim (power 0.8), or an even room gives grey. Take it again after the room changes, and look at the night.
- From afar the blurred step for the wall as a whole.

**3. Single panes only from about two metres.** Further off show the drawing and broad pools of light by the place of lamps and windows: with no room picture at hand this alone gave tomb 5.5/6.5 to
6/7 and two halls the same (25 minutes; in the next scoring two of the three fell back).

**4. Bring out the drawing:** `pieces: 1` (each piece leans and flashes as one pane) with `contrast` 1.7 to 2.1, mean light kept: 4.5/5 to 5/5.5. Only for sheets whose pieces have flat tones. Never a
power of your own on top: a hall went nearly black.

**5. Depth from the light's place:** full near the chandelier, down to 0.4 to 0.5 at the floor, less in corners (`room-light.js`: `roomLit()`, `ROOM_SIDE`).

**6. Vaults as real folded triangles** (about 9,000 panes) end the streaks a drawn sheet shows at a flat angle, at no more cost; score unchanged.

Look at one piece alone, enlarged, before judging the wall: a sign error had cut every piece askew and nobody saw it in the glitter.

- **When the glass is right and a room still scores low, look at the parts, not at the glass** (Shrine of Sayyid Ala al-Din Husayn, pass 27): enlarge the best photo, name every part one sees (rim, columns, net of squares, starred ribs) and build those;
  the drawing of the cut must outweigh the single pane (mix the pane's light with that of its surroundings, about half, then multiply by the drawing). Blind: 6 of 8 spots better, 2 equal. Light in a dome seen from below: even it out, or it turns black.

## What did not work, and why
- **Small tilted pyramids in dark and light pieces** (the older advice; `src/scenes/imam-reza-shrine/kit/aine.js`): better than a flat glittering texture, but without a real room in the glass judges
  wrote "wallpaper", "crumpled foil", "noise" through several rewrites. Beaten by point 2.
- **Random tone or tilt a pane at every distance:** gravel, salt, grey noise. Six passes of finer facets did not lift the score.
- **Sparks as points one or two pixels wide:** no gain by themselves (two rooms unchanged), "confetti" from 8 m in a blind trial. Few, of uneven size and strength, if at all.
- **`abs(dot(normal, toLamp))`:** lights a column from both sides.
- **Glass that meets a box of the true room in the shader:** brown gravel to silver, 5.5/6 to 6/7, cheaper than lit glass; beaten by the room picture.

## Open: not good enough yet
- Day and night look too much alike; judges still write "random glitter".
- Mirror halls of Saadabad come out grey where photos are warm gold (own old code; the library not tried there). Contact shade at columns' feet is missed more than anything in the glass.
- A mirror wall that fills the picture costs 2.4 to 4.6 ms.

# Light and night

Sun, sky, lamps in the engine: [GUIDE.md](../GUIDE.md), chapter 9; [sky](../../src/lib/sky/README.md), [lamps](../../src/lib/lamps/README.md). Scores realism/accuracy. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. Numbers before touching the light:** mean and percentiles, L, a, b, contrast and chroma of the same field in photo and frame: `python3 tools/work/compare-colour.py photo.jpg:x,y,w,h
ours.jpg:x,y,w,h`. Two rounds did a whole tomb chamber (5.5/6.5 to 6/7, 25 minutes). Several photos in different light: one rainy photo had greyed a tile to half its chroma. Take the
frame at the photo's hour.

**2. The real sun:** `sunLight(ctx, light, { north, box, dir })` of `src/lib/sun-light.js`, `S.follow(sky, night)` first in `applyColors`. Check a whole day beside the live scene: `node
tools/day-sheet.mjs <id> <out.jpg> <url> [<url 2>]`; a column's shadow against the sun's bearing. Light composed for beauty: find the date and hour at which the real sun stands there
and open the scene then (`sky: { date, time }`); a front that looks north has sun only on summer mornings and evenings. True light costs points at first (6/6.5 to 5.5/6.5 at Persepolis): score each
part at its photo's hour and mend the stone for raking light. Work out what neighbours hide before lowering a sun.

**3. Shade side:** light thrown back by bright ground ([rock-walls.md](rock-walls.md), point 5). A shade at noon that does not show may be washed out by sky and reflection: let the shadow take part of those too.

**4. Insides.** Even light is what judges name first. Daylight per room from the plan's own doors and windows on a coarse grid kept from six sides, dimmed behind columns, no sky blue under a roof
(`src/scenes/persepolis-site/hall-cube.js`, `door-light.js`; Apadana's hall 5/5.5 to 6/6.5; other halls barely moved). Worked out once a point it costs nothing while drawing.
Better since 25 Dec: the light worked out from the palace's own meshes in a worker (0.2 m cubes, 128 rays a point, five bounces, 6 to 10 s once; one 3D texture; `src/scenes/persepolis-site/light-field.js`): Tachara rebuilt 4.0/3.8 to 5.0/5.7,
ruin 5.3/5.8 to 5.8/6.2 (three blind judges). A hall gets 0.7 % of the open sky, a side room 0.1: so the gain follows the light round the visitor's head and before their eyes. Give each point its own turn of the rays and smooth neighbours: one set for all draws a far door as a bright square on the wall.
What that grid (0.4 m) cannot show is the shade at the feet of things: a second map, 8 cm fine, from the same meshes cut at six heights over the floor (distance to the nearest outline plus a soft blur) costs one texture read. Test pictures must wait until the field is there: on a busy machine 6 s became 40, and old light was judged as new.
The same light for materials that have no shader of yours: one wrapper over a group (`src/scenes/persepolis-site/room-light.js`): the Gate's hall 3.0/3.5 to 5.5/6.0 in 15 minutes. Let the field's roof lie above the ceiling's boards, or sky leaks in under it. Once there is light, look for what the even light had hidden: there, benches inside the walls.
Many small buildings: one field a building (garrison and fort, 3.8/4.5 to 5.3/6.0). Walls higher than the field's box let sky in as a white band under the ceiling: tell the field what stands on top of its box (`top`). In a cave hold the field to the chamber only: the mountain's mesh over the portico makes it black.
Look at every portico from the court as well as from inside: an eye in the open had nothing to get used to, and a white portico of the museum came out nearly black at 14 m. Now three short rays from the visitor through the same grid, stopped by walls and columns, say how dark the place is they look into (`before()` in `light-field.js`): 4.0/4.5 to 5.5/6.0 (two blind judges, six pairs).
A lift for shade seen by day must go out at night, or a recess lit by one torch turns flat; ask the night from a uniform of your own (`nightS9` in `stone.js`): some materials keep their lamp value at 0 on purpose. Look at the night of every wall whose day you changed.
A cave: baked in Blender plus a grid of probes for statues and people (`src/scenes/shapur-cave/light.js`). Vaulted lanes: falling off from the mouth, webs dark between openings, each shop's lamp a
patch on the paving. Light first, then furniture: furnishing alone gave 0.5 at most.

**The hour's colour stays out of doors (25 Dec):** the sky tints every lit material by the hour, so before sunset silver was brown and shirts orange under lamps, in the blue hour violet, beside mirrors that light themselves and stayed white.
Name the rooms once: `sky: { rooms: [{ box, open }] }` ([sky](../../src/lib/sky/README.md)). By the point drawn, so doors work from both sides. Two blind judges, eleven pairs in four scenes: 4.3 to 5.8, and once more after the last change, eight pairs: 3.9 to 5.6; the new one better in all 38 answers, a court the same in both;
Persepolis' gate by firelight 5 to 6. Do this BEFORE mending a room's colours by hand: any correction made at 17:00 or at dusk is wrong at noon. Not by where the visitor stands: the court seen through a door would change as one walks in.

**5. Night, lamp by lamp.** Look through ALL held photos for dusk and lamps; name each real lamp, delete those no photo shows. Then:
- a lamp is the pool of light on the paving, not its halo (`src/lib/lamps.js` paints all lamps once into two small pictures; 5 to 6, no scene uses it yet);
- light falls off by height from each bay's foot, bay by bay its own strength (0.7 to 1.15), ambient light cut by half, only gold is warm, tile stays blue and cream; measure the brightest thing on the frame (Imam Reza's night 5.5/6 to 6.1/7.3);
- floodlights as narrow upward shafts, spaced wide, dark wall between, baked at the start (`bakeWash` in `src/scenes/persepolis-site/stone.js`); near a lamp do not let it fall off at 1/r: it burns the stone;
- a faint neutral light of moon and sky for sides no lamp reaches; a moonless night from above, or a date with a moon;
- glowing signs: halo to a fifth, thinner strokes, the wall BEHIND them dimmed.
- Any number of lamps for the price of ten: nearest into the shader's slots, the last faded out before it is dropped (`src/scenes/persepolis-site/lamp-pool.js`). Point lights on every material cost about 1.2 ms for five.

**6. Fires:** check each glow's distance to the nearest solid (site metres inside a turned group put them metres off, in six palaces).

**7. Skies from many dated photos, never from one:** city nights (`cityGlow`) from 90 to 101 photos, low sun colours from ten with the sun's height worked out.

**8. A moment tied to the sun** (light through two doors at the winter solstice) by geometry alone: ray test of the sun's disc (`src/scenes/radkan-tower/land/glare.js`).

## What did not work, and why
- **Night by eye without a photo:** Chogha Zanbil's fell from 7 to 4.5-5.5 in accuracy over passes 17 to 34; a photo already in the folder gave the answer. No photo at all: say so, build from moon, stars and dark ground, add no lamps.
- **A flat tint for the night, one orange:** 25 % toward a 3000 K white is enough near by.
- **"Under a roof" taken for "lit by fires":** at Persepolis every point counted as indoors got the torches' warm glow by night, so a hall without a fire, door mouths, a fort's outer walls and even today's roofless footings shone
  orange. Keep the two apart: how much sky a point sees, and whether a fire burns in that room. A hall without one gets moonlight through its doorways.
- **Lamps with halos and dark ground below:** rejected twice at Saadabad, once at Shazdeh.
- **A mirror pool drawn by the clock:** black in every night picture. Count frames.
- **Black smoke in separate puffs** (carrier wreck, ten reviews).

## Open: not good enough yet
- Halls: a grey or brown veil at noon, no sun patch, no contact shade under furniture, in Persepolis and Susa alike. Worth a shared hall light in `src/lib`.
- Smoke as one mass. Night colours of shaded ground swing with the tone curve: look at the frame, not at the numbers put in.

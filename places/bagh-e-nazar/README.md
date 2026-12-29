# «باغ نظر کازرون» — Nazar Garden, Kazerun

- **Persian / English:** «باغ نظر کازرون» / Nazar Garden, Kazerun
- **Province:** Fars, Kazerun. Not the garden of the same name in Shiraz.
- **Scene:** `src/scenes/bagh-e-nazar.js`, parts in `src/scenes/bagh-e-nazar/`
- **Live:** https://orapom.github.io/iran-scenes/bagh-e-nazar/
- **State:** eighteenth round of work (29 December 2026): the front's upper windows closed by finely textured leaves as in the print (plaited mat: a guess), a ragged edge of the wings' white plaster, lighter coats; the round before (28 December): the pack animals loaded and standing as in the print, old arching shrubs and an uneven thicket, the print's view from its true height (2.4 m), ribs of the hall down to the floor; before that (23 December): before the mansion of 1891 the trodden track and the bare thicket of the print, its front closer to life (boards, hinges, weathered plaster), three mules, fields behind it, a roof of mud and straw; before that the mansion's whole upper floor to walk through (left room with the wind-catcher, closet, right room) and its roof to stand on, all after a related house; before it the mansion of 1891 anew at its place in the aerial view of 1956, the house by the entrance, the old garden's own walls

## What it is
A garden of bitter oranges in the town of Kazerun, by most accounts laid out in 1150 AH (1737-38) by the town's Afsharid governor along two crossing
avenues, 208 and 135 m long (other dates and names are in NOTES.md). Travellers of the Qajar time praised its old oranges, whose crowns met over the walks. The
mansion and the cistern are gone; the avenues of oranges, a star-shaped pool, tall cypresses and pines, and a statue of Shapur I in a pool of
its own make up today's town park.

باغ نظر نارنجستانی است در شهر کازرون که بنا بر بیشتر روایت‌ها حاکم افشاری شهر در سال ۱۱۵۰ قمری ساخت، با دو خیابان ۲۰۸ و ۱۳۵ متری که یکدیگر را می‌برند.
مسافران روزگار قاجار نارنج‌های کهن آن را که سر به هم آورده بودند ستوده‌اند. کوشک و آب‌انبار باغ دیگر نیست؛ خیابان‌های نارنج، حوض
ستاره‌ای، سروها و کاج‌های بلند و تندیس شاپور یکم در استخری جداگانه بوستان امروز شهر را می‌سازند.

## The viewpoint and why
On the long avenue north-east of the star pool (x 0, z -18.5, eye 1.55 m), looking south-west and a little up, as in commons-28 and
commons-30: a big orange tree on each side, the pool, the two old cypresses behind it, the avenue running on between them and the bare ridge low
in the gap. The photo's own camera was held lower (about 0.8 m); from 1.55 m the water shows. Both eras share the view. A phone
steps 6 m back up the avenue so that the oranges stay in the frame.

## How it is built
Frame: metres, origin in the pool, x south-east, z south-west; the plan is `layout.js` (NOTES.md, "Plan").

| Part | File(s) | How |
|---|---|---|
| plan | `layout.js`, `plan-trees.js`, `today-trees.js`, `streets.js` | paths, pools, buildings; some 900 trees read from the crowns in the aerial, those by the building and the statue's pool from photos; the pool's corner has a frame of its own (`CORNER`); OpenStreetMap streets |
| trees | `orange.js`, `bakraei.js`, `cypress.js`, `pine.js`, `eucalyptus.js`, `broadleaf.js`, `palm.js`, `bough.js`, `pomegranate.js` | each species' own shape: where its boughs stand, how its twigs point, its stems, its tones; 2-5 forms a species (oranges: usual, taller, lower, and a dense dark one at the left of the opening view, and a thin one that stands only away from the avenues; long single shoots), 4 levels of detail; drawn by `forest.js` (nearest first; from the ground a tree wholly behind five nearer crowns is left out; where two levels meet each gives a share of its twigs), placed by `planting.js`; plot crowns widened until they nearly touch, as in the aerial |
| leaves and wood of the trees | `foliage/` | `twigs.js`, `blade.js`: sixteen twigs and small boughs modelled leaf by leaf; `atlas.js`: these drawn by the graphics card at the opening, from the side and from the tip, into two pictures of 2048 x 1024 (colour and outline; facing, openness, light let through), no photo; `card.js`: twigs as cards that turn about their axis to the eye and give way to an end-on card, soft-edged by coverage; `crown.js`: twigs set over the boughs' masses, sky between them; `near.js`: within about 3.5 m the real twigs in the cards' place; `limbs.js`: branches grown from the stems to the boughs, with relief near by; barks in `barks.js`: drawn by the graphics card at the opening, colour and relief for each kind (pine plates, lengthwise cracks, smooth lichened orange stems, old orange, cypress, eucalyptus); `shade.js`: sun, light from behind, sky's shine, moon, lamps, wind |
| season | `forest.js` | from the sky's date: orange fruit November to mid-March, green August to October, blossom from 18 March to the end of April |
| ground, grass, litter | `ground.js`, `turf.js`, `grass.js`, `contact.js` | orange-brown earth and dry grass in the west and a pale strip inside the north-west wall (`DRY`, `STRIP` in `layout.js`); bare earth in the south corner, in the yard on the south-east and round the ring beds; in 1891 short thin grass, clumps of broad-leaved weeds, trodden earth and leaves; a sward drawn once blade by blade, worn earth under some trees from a map (`context.js`, `bareMap`) that the blades follow too; long blades in three rings (to 8, 17 and 26 m, only on the side you look to), fallen leaves; today's lawns 0.26 m, the beds before the building 0.36 m under the paths; soft contact shade under the animals of 1891 |
| paving | `paving.js` | three slab patterns: fans of 0.4 m slabs, a quarter circle on each, pink edge rows; strapwork and moulded squares of 0.5 m; wet and green patches and dirty joints by the pool; standing water first in joints and grooves |
| star pool, statue pool | `pool.js`, `statue-pool.js`, `water.js`, `rock.js`, `floating.js` | true mirror over murky water (off from the air); rocks as heaps of black lumps cut by planes and cracked into pieces of 0.1 to 0.25 m; petals and leaves in drifts; both made in the first moments after the opening |
| statue of Shapur | `statue.js`, `sculpt/statue.py` | sculpted by script from distance fields after shapur-2 at full size (crown, globe, waved locks on the shoulders, paint peeled at the photo's own spots, curled beard, belts, strap, sword), thinned in Blender, two levels; the concrete frame and blocks measured on shapur-1 to -3 |
| painted wall | `mural.js`, `mural/paint.js`, `mural/stones.js`, `mural/house.js`, `mural/king.js` | the wall laid flat with the solved camera of shapur-4, its picture drawn anew at 290 px to the metre in the first seconds after the opening; the bank of fitted flat stones, each the ground nearest its seed; frame of rough render |
| relief on the black panel | `relief.js`, `sculpt/relief.py` | outlines traced from the flat picture, rounded bodies and drawn folds 2-8 cm deep on a height field, turned into a mesh, two levels, with its own light and shade computed as a picture that also stains the stone |
| loading of the sculpted meshes | `sculpted.js`, `sculpt/pack.py`, `sculpt/look.py` | int16 positions in a module, fetched on their own; `look.py` draws a quick picture of one |
| beds, lamps, benches, bins | `beds.js`, `flowers.js`, `rose.js`, `lamps.js`, `lamps-plan.js`, `furniture.js` | thickets of lantana and zinnias on stems of uneven height, planted to the kerb (four levels of detail), roses on tall canes and dark shrubs; globes, lanterns, the lamp with two arms at the crossing, the mast |
| service building | `building.js`, `service/`: `blocks.js`, `walling.js` (walls with openings, barred windows), `wash.js`, `entry.js`, `room.js`, `fittings.js`, `materials.js` | its four blocks on the plan solved from two photos and the aerial (NOTES.md, "Service building"); one door leads into a room, **which is a guess** |
| openings to the street, path's edge | `street-fronts.js`, `bank.js`, `cat.js` | kerbs and posts; the cut bank with its litter; a cat, one smooth body made when someone comes near |
| kerbs, coping | `kerbstone.js`, `weeds.js` | blocks with rounded, chipped arrises, open joints with earth and tufts, not quite in line, paint gone in flakes down to older coats and concrete; used by the pool, the beds and the tree beds |
| tree beds | `planter.js` | ring kerbs round three old trees, weeds, seats, two families' rugs |
| playground | `playground.js`, `play/tower.js`, `play/small.js` | rubber tiles; two towers with slides and a bridge, placed and coloured by the aerial; swings, seesaw, spring animals |
| walls, what lies behind them | `walls.js`, `neighbours.js` | yards, huts, shed, tank, houses (two of them inside the garden's straight line on the south-east), cars, wheel marks within 40 m, piece by piece from the aerial |
| town, mountains | `town.js`, `poles.js` (poles and wires of the side street), `blocks-behind.js`, `mountains.js`, `dem.js` | low houses along the real streets; three blocks of flats behind the painted wall after shapur-1, -2 and -4; SRTM land, 240 m cells |
| 1891, the garden | `old-garden.js`, `earth-wall.js`, `old-gate.js` (gate at the street end), `town-side.js` (stones and tufts before it), `house-track.js` (painted into the ground), `furrow.js`, `beasts.js` (the library's mules), `old-land.js`, `old-fields.js`, `lantern.js` | see Eras; the old garden's own outline (`OUTLINE_1891` in `layout.js`); three pack animals with their loads from `src/lib/animals` |
| 1891, the mansion outside | `mansion.js`, `mansion-front.js` (numbers read on the print), `mansion/wall.js`, `plaster.js`, `shell.js`, `joinery.js`, `roof.js`, `wings.js`, `porch.js` | every wall is one sheet that follows its openings, sunk fields and pointed heads, arrises rounded; a plain form from afar, the full one within 42 m |
| 1891, the mansion inside, **after a related house, not documented** | `mansion/plan.js`, `rooms.js`, `hall.js`, `stair.js`, `great.js`, `left-room.js`, `closet.js`, `right-room.js`, `ceiling.js`, `doorway.js`, `goods.js`, `strip-rug.js`, `furnish.js`, `side-things.js`, `roof-top.js`, `mud-roof.js` | lower hall, stairs with landing, room of three windows, left room, closet, right room, things on the roof; built when somebody comes within 21 m, one room to a picture; light worked out from the windows for each point |
| 1891, the house by the entrance | `entrance-house.js`, `entrance-room.js` | town front after a photograph published in 1917; passage, stair and the upper room of 1808 |
| people, birds | `life.js` | the shared libraries |
| site map | `sitemap.js` | |
| shared | `context.js`, `tex.js`, `geom.js`, `states.js` | |

## Day and night
By day the sun is where the sky puts it and casts leaf shadows over the paving. At night the globes and lanterns light warm patches (some lamps are out),
the mast lights the pool round, windows of the town glow. No night photo of the garden was found: the night is inferred from the lamps that stand there.
In 1891 there is only the moon, two oil lamps on the mansion's door step, oil lamps in the rooms and two small lanterns (invented, see Eras); by moonlight alone colours are paler.

## Eras
**Today**, from photos of 3 September 2024 and the aerial view. Inferred or simplified:
- how high the two houses in the south-east side are, their blind backs, and which tree stands in the bare south corner;
- which species each plot tree is (a guess from how dark its crown looks); trees near the pool follow the photos;
- the secondary paths, joined up from pale spots in the aerial; the exact places of lamps, benches and bins;
- the roses: that they stand in the beds by the pool is seen (commons-14); their sorts, number and exact places are guesses; the playground's make is a guess (its place, the rubber field, a yellow winding slide, blue posts and a red and blue slide are seen);
- **the inside of the service building is a guess (grade D)**: no picture of it was found. One door stands open on a plain office of the usual kind; the other doors are shut. Its north block's front, its back and three of its windows are guesses too; the blue board on its wall is left plain, for what it says cannot be read;
- which trees have ring beds, the bank's length, the posts at the openings to the street, heights and uses of what lies outside the wall;
- the painted wall follows the photos laid flat; its left end (beyond the bridge) and what the statue hides are guesses. On the black panel outlines and dress are traced; faces, the depth of the layers and the finest folds are guesses;
- **how the path before the building joins the walk by the statue's pool**, the low kerb wall to the side street, and where along the cross avenue the hanging eucalyptus stands (NOTES.md, "The statue's pool, solved");
- the houses outside are invented simple ones along the true streets, but for the three blocks behind the painted wall, whose fronts follow the photos; the gate on the street is a plain one without its writing.

**What stands in which state, and why:** a table in NOTES.md gives for each thing the source, its date, and whether it is of 1891 or carried over from another year.

**Unknown ground of 1891:** nobody describes the plots away from the two prints, the strip in the north-west that was later cut off, the ground behind the mansion, or its unbuilt rooms. The trees set there are a guess; bare ground there means "not known", not "known to be empty".
**The wall is contradictory:** high walls (1866), a pale strip, likely a wall, in a print (published 1891), no wall (1896), a low broken one (published 1917). Built whole and of earth: a guess.
**Left out:** the four-arched pavilion with its tank (whole in 1850-51, a ruin by 1866, no picture); the cistern (built 1892-93, after the prints).

**Complete**, about 1891, from two prints published that year (when they were taken is not known; kitlv-81838, -81839) and the travellers' words in NOTES.md. Seen in the prints: the
thick old oranges, the cobbled walk, the platform with white stones, a broken piece of a great jar in the grass, a dark furrow beside the cobbles, the three pack animals (loads and heads after the print; hues guessed), a chest and a sack, the open gate at the avenue's street end with its rope and benches, date palms, pomegranates, the
mansion's front. Invented: the two oil lanterns on the ground, by the man at the crossing and by those sitting before the mansion (the prints show daylight only). Inferred: that the prints show this garden (likely, not certain); the mansion's place (at the far end of the main avenue, from the aerial view of 1956 and the print's direction; NOTES.md, "The mansion's place"; about 5 m either way), its sides, back and left wing; bakraei set in rows in the
plots; how far the furrow runs (built as a dry earth ditch along the avenue: the print shows neither stones nor water); the earthen wall's make and height; the gate's town side, the road and worn ways before it; the land outside with the fields behind the mansion, and the old town far off. **The inside of the
mansion is not documented:** no picture, plan or description of its rooms was found. Hall, stairs, the room of three windows, the rooms left and right of it, the closet between and the things on the roof are made after a related house of the same town; names on the map say so; behind the other openings it stays dark.
Of the house by the entrance the town front follows a photograph of 1917; of its inside one sentence of 1808 is known (an upper room matted, stuccoed, with painted glass): these three things are told, the room's size, stair, niches and the pattern of the panes are guesses. The cistern (1892-93) came later and is left out. Whether the animals are mules or ponies, and their colours, the print does not tell.

## Known gaps
- From the air the wood is dark and closed, a little lighter and more even than the aerial view; the relief's figures are smoother than real carving.
- What the pale strip inside the north-west wall is, and the poles beyond the three seen in shapur-1, are guesses. At the farthest level leaves are drawn about twice their size.
- Cards turn towards the eye: walking close past a crown, twigs about 4 m away can be seen to swing a little. The cypresses are still more even than the old pair in commons-30 (no long bare side tops); eucalyptus strands are stiff.
- The aerial picture at hand ends 100 m south-east of the pool's axis and 140 m south-west: what lies beyond is only OpenStreetMap's streets with invented houses.
- Roses, palms' crowns and grass are still made the older way (`leaf.js`).
- Plot trees are widened by 1.2 to 1.4 to close the crowns: their true widths are not known one by one.
- **Mansion:** the rooms left and right on the ground floor and the wings' inside cannot be entered; the roof is reached by the map only (the ladder on the landing cannot be climbed and its trap stays shut); its sides, back and left wing have no picture. The house by the entrance stands within about 10 m of its true place; its garden side is after another garden's gate house.
- The mansion's turn (8 degrees) is good to about 3; the depths of its bays, the low opening at the left and the right half of the arched bay are guesses. The sixteen palms before it stand where the print's trunks fall; their distances come from the trunks' widths (about 15 % either way), their stubs are laid by rule, and the tops of most lie outside the print, so their heights are guesses within 9-15 m.
- The statue's depth (front to back) is judged from shading only. The statue's pool is good to about 1 m; seen from the path, the way on to the street bends more than commons-04 shows.
- Beyond 26 m the grass is only the drawn sward. Which trees have worn earth under them is a guess. Above the path before the building the trees' places are partly guesses (two are read from commons-05).
- The pool jets are off, as in the photos. Bulbuls and doves are not in the bird library: its city set is used.
- No night photo; no measured plan.

## Frame time
**Round 15 (23 December 2026), 2560×1600, GPU ms, least of the frames, turn about with round 14 as published (before → now), on a very busy machine (the pairs are good to about a third of a millisecond).**

| View of 1891, day | before → now |
|---|---|
| opening view | 5.41 → 5.38 |
| print's view (two runs) | 4.80 → 5.62, 5.13 → 5.76 |
| before the house | 4.61 → 5.09 |
| room of three windows | 5.06 → 5.28 |
| on the roof, towards the garden (one run, the machine busiest; before the last mending 5.51 → 6.21) | 6.71 → 5.87 |
| on the roof, towards the fields | 2.05 → 2.56 |

The 1891 state's own work at opening: 598 → 579 ms (least of seven). Not measured in this round: the views by night, the side rooms, today's garden on the last build (its files are the same but for shared code that only the state of 1891 uses). The thicket's nearest level and the fields behind the house are made when somebody first comes near them.

**Round 14 (23 December 2026), 2560×1600, GPU ms, least of the frames, turn about with round 13 as published (before → now), on a busy machine.**

| View of 1891, day | before → now |
|---|---|
| opening view | 5.33 → 5.27 |
| print's view | 4.88 → 4.83 |
| before the house | 4.20 → 4.35 |
| room of three windows | 4.15 → 4.31 |
| left room / right room (new) | 4.39 / 4.31 |
| on the roof (before: flying at the same spot) | 5.33 → 5.71 |
| night: opening view / left room (new) | 5.62 → 5.67 / 4.47 |
| today: opening view / service building | 5.12 → 5.09 / 3.97 → 4.14 |

The 1891 state opens in 933 → 947 ms, its own work in 586 → 567 ms (least of seven): no difference that can be told.

**After the mending of round 13 (23 December 2026), 2560×1600, GPU ms, least of the frames, turn about with round 13 as reviewed (reviewed → mended), on a busy machine.**

| View of 1891 | reviewed → mended |
|---|---|
| opening view, day / night | 5.29 → 5.36 / 5.49 → 5.60 |
| print's view, day | 4.97 → 4.91 |
| before the house, day (two runs) / night | 4.39 → 4.31, 4.70 → 5.11 / 4.35 → 4.39 |
| room of three windows (two runs) | 3.89 → 4.21, 5.03 → 5.00 |
| lower hall (two runs) | 2.57 → 2.69, 2.61 → 2.94 |
| upper room of 1808 | 3.98 → 4.23 |
| town side / gate from the avenue | 4.34 → 4.52 / 3.88 → 3.97 |

Today's views were not measured again: nothing of today's state was changed.

**Round 13 (23 December 2026), 2560×1600, GPU ms, least of the frames, turn about with the version of round 11 (before → now), on a busy machine.**

| View | before → now |
|---|---|
| opening view, day | 5.32 → 5.37 |
| avenue, day | 5.09 → 5.50 |
| beds, day | 5.52 → 5.63 |
| path before the building, day | 5.45 → 5.41 |
| statue, day | 3.81 → 3.81 |
| 1891, day / night | 5.06 → 5.21 / 5.41 → 5.67 |
| print's view, day | 4.85 → 5.00 |
| before the house, day / night | 4.46 → 4.22 / 4.30 → 4.67 |
| new: lower hall / room of three windows / upper room of 1808 | 2.55 / 3.71 / 3.82 |

Opening: today 963 → 1002 ms (another run 1173 → 1138), 1891 552 → 641 ms.

**After the last mending (slide, spouts), before publishing (23 December 2026), 2560×1600, GPU ms, least of the frames, turn about with the live version (live → now).** Other programs were using the graphics card; each view was run two to three times, the quietest run of each side is given. Two runs of the same side agree within 0.5 only for opening view, avenue, beds (now), statue and 1891; the others are the least seen.

| View | live → now |
|---|---|
| opening view, day | 5.16 → 5.20 |
| avenue, day | 5.29 → 5.28 |
| beds, day | 5.93 → 6.70 (in one and the same run 6.87 → 6.70) |
| statue, day | 4.13 → 4.51 |
| path before the building, day | 5.74 → 5.63 |
| 1891, day | 5.22 → 5.37 |
| print's view, day | 4.67 → 4.90 |
| opening view, night | 6.22 → 5.38 |
| 1891, night | 5.20 → 5.23 |

**Round of bark, kerbs and king (23 December 2026), 2560×1600, GPU ms, the least of the frames, turn about with the version before (before → now).** Several other programs were using the graphics card, so single runs differ by a factor of two and the pairs prove no small difference; each run is given.

| View | Before → now, each run | Triangles before → now |
|---|---|---|
| Set view, day | 6.83 → 12.57, 9.97 → 5.36 | 1.19 → 1.28 M |
| Set view, night | 11.12 → 8.65, 20.08 → 8.78, 5.29 → 7.38 | 1.17 → 1.27 M |
| Set view, 1891, day | 6.22 → 6.60, 10.59 → 9.39, 6.31 → 6.16 | 0.95 → 0.95 M |
| Set view, 1891, night | 6.34 → 6.87, 10.88 → 7.50, 6.20 → 8.42 | 0.94 → 0.95 M |
| Where the print was taken, 1891 | 6.41 → 6.10, 9.80 → 7.88 | 1.17 → 1.14 M |
| Inside the street gate | 14.15 → 8.34, 14.02 → 8.27, 24.62 → 13.79 | 1.06 → 1.10 M |
| Statue's pool | 8.30 → 15.32, 6.44 → 7.36, 6.25 → 11.47 | 0.79 → 0.82 M |
| North-western path | 6.59 → 15.28, 6.87 → 6.25, 11.40 → 2.90 | 0.90 → 0.96 M |

Opening the page (least of seven, before → now): today 1.97 → 2.11 s, 1891 0.99 → 0.98 s; the scene's own work 1.17 → 1.28 s and 0.62 → 0.64 s, on the same busy machine. To be measured again when it is quiet.

**The round before, on a less busy machine:**
2560×1600, 23 December 2026, GPU ms, the least of some hundred frames, measured turn about with the version before this round (before → now). The machine was busy: each pair is good to about half a millisecond. After the last mending, against the live version (live → now): opening view 4.88 → 4.97, avenue 4.76 → 5.02, statue 3.47 → 3.86, 1891 5.65 → 5.74.

| View | Before | Now |
|---|---|---|
| Set view, day | 4.82, 4.87, 4.88 | 4.99, 5.04, 4.97 |
| Set view, night | 5.18, 5.14 | 5.24, 5.19 |
| Set view, 1891, day | 5.39 | 5.20 |
| Set view, 1891, night | 5.49, 5.14 | 5.31, 5.30 |
| Where the print was taken, 1891 | 4.65 | 4.56 |
| Inside the street gate | 4.95, 4.90 | 5.20, 4.83 |
| Cross avenue | 4.93 | 5.02 |
| Statue's pool | 3.55, 3.59, 3.40 (disturbed 5.52) | 3.76, 3.81, 3.64 (disturbed 6.49) |
| From the air | 7.07 | 6.93 |

The set views are under 6 in the undisturbed runs. Leaving out trees that stand wholly behind five nearer crowns gave 0.3 to 0.4 at the gate.
Making leaf edges soft by blending instead of coverage doubled the time: not to be tried again. Leaf pictures: two of 2048 x 1024 with their smaller copies, 22 MB, drawn once for each opening from models kept for both states.
Opening the page (turn about, least of seven, before → now): today 1.03 → 0.95 s, 1891 0.58 → 0.60 s; the scene's own work 0.76 → 0.76 s and 0.38 → 0.40 s. The painting is drawn in small steps after the opening. The sculpted meshes (statue 0.9 MB, relief 0.6, animals 0.5, as text) are fetched beside it.

## History of the place
- 1150 AH (1737-38): founded, by most accounts; the word Nazar counts to 1150 (fa.wikipedia; news report of 2018).
- 1306 and 1314 AH: travellers describe citrus everywhere, bakraei in the plots, palms and pomegranates, fine buildings (quoted in fa.wikipedia).
- 1808: a visitor tells of a house at the entrance with an upper room matted, stuccoed and with painted glass (SOURCES.md).
- 1891: two photographs published, very likely of this garden (Leiden University Libraries).
- 1310 AH (1892-93): the cistern built by the entrance; pulled down in 1354 SH (1975).
- 1360s SH (1980s): the mansion pulled down (fa.wikipedia). Today a town park of about 3.5 ha.
Links and doubts: `SOURCES.md`, `NOTES.md`.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs bagh-e-nazar`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.

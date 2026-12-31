# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-31 03:54: pass 32, the porticos' tile has joints and a glaze
- **Why:** side porticos 5.5/6.5 after pass 31, "the tile is flat and oversized" beside ls27, and after pass 30 "add joints, glaze and tone variation per tile". Written in pass 31 and kept back because it would have cost shaders; pass 32 has saved 59, this takes one
- **Changed:** `inside.js`: wall panels, ceilings and the blue, grey, yellow and white fields of both porticos get the shared glaze (`src/lib/shrine/glaze.js`): tiles of 0.2 m, joints of 1.8 mm, a hair's tilt from tile to tile, a wet shine; roughness 0.2. The lamps' light goes through the same glaze. 134 → 135 shaders behind the loading page. About and NOTES (P32-2) say that the tiles' size is ours.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new, not searched: bl14 and ls27 looked at again, and eitaa-1530-2, which shows the front's piers, not the porticos
- **Checked:** two spots by day and night and one straight before a panel, new and live side by side. The medallion's words stand in both: missing on the first pictures only because their letters had not arrived. Put right here: the 64 pictures of the entries of 03:17 and 03:36 are made without the page's own step that fills the trees for a new spot, so they say nothing about trees; the seminary's garden, the east court and Sheikh Ruzbehan street were looked at in the page itself afterwards, their trees are there
- **Checked again after the publish:** its guard read 39.1 s of loading against 35.5 live, one run each; measured by turns afterwards, slowed phone, load 4 to 13, ready-made sheets off in both: 37.6, 36.6, 36.0 s without the glaze, 37.9, 36.4, 35.7 with it: no difference
- **Reviewed by:** two bare judges, sides shuffled, not told which was new: 4.1 → 5.5, the new one chosen in all four pairs by both (`reviews/2026-12-31-pass32-portico-glaze.md`)
- **Left:** the drawing itself, still too large and sparse for both judges; the sheen greys the medallion's words a little; shelves of bare boards in the east portico.

## 2026-12-31 03:41: pass 32, one shader for the plain outdoor materials, one for the rooms
- **Why:** 156 shaders were still made behind the loading page, some 28 s on the owner's phone by its own pace (33.7 s for 190, 31 Dec, 01:49). Laid side by side, their texts showed families: twelve mixtures of the same seven pieces laid over three.js' standard material, four kinds of one room material, two of the mirrored rooms' light
- **Changed:** 156 → 134 behind the loading page, 182 → 157 in all (pass 32 began with 193 and 223):
  - new `one-shader.js`, called by `lean.js`: a finished text that is three.js' own plus the known pieces (weathered walls, worn grounds, shade in a recess, the paving's light in it, floodlight from below, the lamps' pools in the court and farther out) becomes one text that holds them all, each behind a switch, its numbers as uniforms. A text with anything else in it stays as it is. `light-skip.js` hands over its own piece.
  - `room-kit.js`: plain, glossy, glowing and blown-glass surfaces of the rooms are one shader. `tomb-shade.js`: beaten metal and all else likewise. Plain lamps and panes without a picture get one of a single white point.
- **Tried and dropped:** joining sheets with holes and those without (some ten more): the card would have to work out points that are hidden behind others.
- **Sources:** none new, not searched (speed only)
- **Checked:** 64 pictures, the first spot of every part by day and night, over those of the four versions before: middle difference 0.12 of 255, inside the rooms 0.00; the large ones are people and cars. Time of the card for one picture, by turns, four spots by day and night, 1.8 by 2 thousand points, load 38: 3.0 to 7.2 ms for the new, 3.1 to 7.8 for the old, no difference above the noise. Opening on desktop and phone, day and night, side by side with the version of 01:30, no error of the scene
- **Reviewed by:** none (speed only, the same picture)
- **Left:** six more with the shared room light (patch told), five depth shaders made twice (shared, told); the mirror walls' five kinds; a run on the owner's phone, whose card is slower at switches in a shader than this computer's.

## 2026-12-31 03:17: pass 32, twenty-three shaders fewer again; the trees round the shrine from the shared plant library
- **Why:** the owner's phone with 2473edf9 (31 Dec, 01:49 and 02:07): walking 41 and 39 pictures a second, but still 70.5 and 74.5 s of loading, 34 and 32 of them shaders, 190 and 180 of these at the first picture. So every shader counts there, some 0.18 s each
- **Changed:** behind the loading page 179 → 156 shaders, in all 205 → 182 (179 is live after the publish of 03:00, reckoned: 173 with a shared change that is not in it, which spares 6):
  - `lean.js` (`joined`, `asItIs`): solid and see-through materials share a shader as well; the solid ones are known by an opacity of 1.0005, and the card is set as before for the length of each drawing. The greeting's red letters and the tent's netting, both one layer thin, are drawn in one pass, not back and front.
  - `yard-trees.js`, `palms.js`, `grown.js`: the trees round the shrine come from `src/lib/plants`, as the square's orange tree already did, and not from the Nazar Garden's own older copy: the same broadleaf trees and pines, one set of shaders and one sheet of twigs for all instead of two, and they now carry snow and wind with the weather. By night the orange tree's glow is a number in the shared shader.
  - `lean-table.js`, `warm-table.js` made anew.
- **Tried and dropped:** solid materials without that opacity: the great iwan's chandelier went flat grey (seen on the pictures of the great iwan and the court, mended before anything was published). The orange tree's night glow times its own colour: black instead of dark olive, mended likewise.
- **Sources:** none new, not searched (speed only)
- **Checked:** 64 pictures, the first spot of every part by day and night, over the two versions before: middle difference 0.36 of 255; after the chandelier was mended nine spots by day and night again; the opening on desktop and phone, day and night, side by side with the version before, no error of the scene. What each of the 327 drawings of the phone's opening leaves in the picture was measured one by one: by day 11 leave nothing, 3 fewer than 5 points of 1.1 million, 310 more than 100, so the lists of hidden things have nothing more to give there (by night not measured)
- **Reviewed by:** none (speed only, the same picture)
- **Left:** the opening's 330 drawings need fewer, joined materials or a cheaper way to draw them (the shared painter in work); a run on the owner's phone.

## 2026-12-31 02:22: pass 32, fourteen shaders fewer behind the loading page; trees and side iwans made beside the page
- **Why:** on the owner's phone 31.2 of 76.5 s of loading are shaders, made one after another (30 Dec, 20:16). Reckoned from the texts of all of them, one line of three.js' own was the largest cause left: a material seen from both sides turns the normal round on its back, so the same material one-sided is a second shader. And of the script the garden's trees were the dearest part left that is only arithmetic (256 ms of forms, not slowed)
- **Changed:**
  - `lean.js` (`oneSide`, `cullBacks`), `alaeddin-hossein-shrine.js`: a one-sided material asks for the two-sided shader, and the renderer goes on throwing its backs away, in the picture and in the shadow. No back is drawn, so the line never does anything. 187 → 173 shaders behind the loading page in one and the same build; 193 → 173 against live together with the shared change below, which is not in this publish.
  - new `grown.js`, `yard-trees.js`, `shape-list.js`: the forms of broadleaf, pine, orange and cypress come from the workers (page time of the part 340 → 197 ms).
  - `side-iwan.js`: walls and vaults of both side iwans from the workers (109 → 37 ms); greeting, prayer, medallion and the framed permission are drawn sheets and stay on the page (`drawn`).
- **Tried and dropped:** joining what has a cut-out edge with what has none (12 more): it would make the card work out points that are hidden. In `src/lib/shrine/room-light.js` the numbers of each room as uniforms: 6 fewer, the same picture; the file is shared, so the patch went to the coordinator.
- **Sources:** none new, not searched (speed only)
- **Checked:** the still meshes of the whole scene by checksum, the same as live but one car that drives; the trees' forms number by number, the same. 64 pictures, the first spot of every part by day and night, over the version live before pass 32's second step: middle difference 0.33 of 255; the large ones are people, cars, clouds and the sun's edge, which differ as much between two runs of the live version (first band by day 11.9 live against live, 0.3 live against new). Slowed phone by turns on a busy computer (load 15 to 35), before the shaders were joined: loading 26.8 and 24.5 s live, 26.0 and 24.9 new: no gain that stands above the noise, and none is claimed for the workers of this step
- **Reviewed by:** none (speed only, the same picture)
- **Left:** a run on the owner's phone; great hall's vaults, rooms and library are still built on the page, each under 2 % of our script; people, birds, cars and flags belong to the shared libraries.

## 2026-12-31 01:36: pass 32, the walls of nine parts made beside the page
- **Why:** the owner's phone loads this scene for 76.5 s (30 Dec, 20:16, live 4b5ccd8b), 38.7 of them our script. Pass 31 had moved only the plants and one mirror panel into workers and left the walls, because their files bring all of the scene's materials with them. On this computer, not slowed, building the parts took 3.24 s and merging them 0.30 s
- **Changed:**
  - new `shapes.js`, `shape-list.js`, `shape.job.js`: great halls outside, front, sides, dome, court buildings, porticos, nave, halls of piers and the quarter's houses keep their arithmetic in a function `shape(M, N, L)` of their own. A worker calls it with names in place of materials and hands back bare numbers; the page puts them into meshes with the real materials. Up to three workers (`src/beside.js`); without workers, or when one fails, the page makes the part itself as before.
  - `early.js`, `arrive.js`, `alaeddin-hossein-shrine.js`: whose walls are still being made comes later, another part goes first; after 30 s the page no longer waits. The parts of the opening are put back in their own order.
  - `front.js`: the framed permission to enter (a drawn sheet) is added on the page. `city.js`: the houses' trees come with the houses.
  - Page time of these parts, one run each: halls 149 → 32 ms, halls of piers 126 → 8, houses 264 → 36.
- **Tried and dropped:** a separate small file for each part without the scene's materials (what pass 31 had proposed): not needed, no drawn sheet is made by loading them. Two names a builder only asks after (`rib`, `cream2`) had come back as materials that do not exist: they are listed now, and one forgotten later is found and the part made on the page.
- **Sources:** none new, not searched (speed only)
- **Checked:** all 1534 still meshes of the whole scene by checksum (points, normals, colours, boxes, shadow marks, place, material), live against new: the same to the last bit but one car that drives. Ready-made sheets: difference 0.01 of 255; walking floors: the same. Slowed phone, by turns, load 7 to 10: loading 22.8 and 22.2 s live, 20.2 and 19.5 new; walking 26 to 30 and 27 to 29 pictures a second, no stop over 133 ms in either. The slowing does not slow the workers, so a real phone may gain less. Opening view on desktop and phone, day and night, looked at; no error of the scene
- **Reviewed by:** none (speed only, the same picture)
- **Left:** rooms, library, seminary, great hall inside, side iwans and lanes are still built on the page; people, birds, cars, trees and flags belong to the shared libraries (told on 30 Dec); a run on the owner's phone.

## 2026-12-31 00:10: pass 31, what is done once when all is built happens behind the loading page
- **Why:** since 6d34fd31 the halls' and the library's shaders come late on phones, and with the last of them came the work that is done once when everything stands (hooks gathered, all lights and shadows set, lists of what is seen read again): in the middle of a walk, 0.24 s and 0.38 s in one picture each on a slowed phone (measured at the first jumps, `.work/p31/jump.mjs`)
- **Changed:** `alaeddin-hossein-shrine.js`: that work is done as soon as all but the held-back halls are there, which is while the loading page still stands; when the last hall comes later nothing is left to do but, from the roofs, one new shadow picture.
- **Tried and dropped:** looked for more of ours in the stop at a landing (0.22 to 0.3 s): our own share is 0.05 s; the rest belongs to explore mode and to the letters' library and is told there.
- **Sources:** none new, not searched (speed only)
- **Checked:** slowed phone, load 9 to 11: the picture of 0.38 s some 4.7 s after the first jump gone in one run, there again in a second (it has another cause as well); opening by day and night, thirteen places and all 97 jumps at a phone's size, beside pictures of the evening before: the same but for other clouds (the date had changed) and people who moved, no error
- **Reviewed by:** none (speed only, the same picture)
- **Left:** the landing's own stop; a run on the owner's phone.

## 2026-12-30 22:27: pass 31, plants and the drawn mirror panel made beside the page, dull and shining materials joined
- **Why:** half of the loading on the owner's phone is our script (38.7 of 76.5 s, 30 Dec 20:16), a quarter to a third shaders. A profile of the whole opening (phone's size, not slowed) showed what is plain arithmetic in it: the plants of the square 200 ms, the tomb's mirror panel drawn coarse and then fine 0.4 to 1.6 s. And the tea house (entry below) had been refused by the guard for six more shaders
- **Changed:**
  - new `early.js`, `early-list.js`, `early.job.js`: fourteen grown plants (young palms, thujas, the bed's and the yards' date palms) and the mirror panel are begun in up to three workers (`src/beside.js`) at the first step of the build and fetched just before the square's planting, which is now built last of the front's parts; on a second visit they lie on the device already. Without workers the page does it as before.
  - `src/lib/shrine/mirror-bake.js` new, `mirror-draw.js`, `mirror-drawn.js` (shared; the shared log's entry): the drawing's arithmetic apart from three.js.
  - `lean.js`: a dull material whose twin shines gets the sky's picture at strength 0, and one line in the shader leaves it unread there: seven kinds of patch, twelve programs. Behind the loading page 202 → 189 with the tea house (live before: 193 without it), in all 232 → 219.
- **Tried and dropped:** palms and mirror panel left where they stood and only cut finer: the same work for the page.
- **Sources:** none new, not searched (speed only)
- **Checked:** checksums: the mirror panel at 384, 1024 and 2048 points, old code, new code and the worker's list the same, byte by byte. 64 pictures, the first spot of every part by day and night, over the version before: middle difference 0.37 of 255, the large ones people, birds and clouds. The ready-made sheets drawn anew: difference 0.00. Slowed phone, two runs each by turns, load 9 to 25: loading 24.2 and 24.4 live, 25.6 and 22.8 new with the tea house on top: no gain that stands above the noise of this computer, and none is claimed; a real phone has to say
- **Reviewed by:** none (speed only, the same picture)
- **Left:** the front's and the halls' walls (merging by material, 0.35 s) are still built on the page; people, cars, birds and flags belong to the shared libraries (told).

## 2026-12-30 21:56: pass 31, the shrine's tea house
- **Why:** the owner, 30 Dec: "don't forget, if you can, to build the shrine's tea house too", and, on a screenshot of the live scene, that it is the six-sided kiosk right of the way in: "you have already built it, only you have not worked on it much". That kiosk had plain grey panels and a brown rail, which none of the seven pictures of the tea house shows, and stood 0.5 m off and a fifth too small.
- **Changed:**
  - new `tea-house.js` (tent, frame, light, people), `tea-house-things.js` (urns, trays, tables, chairs, baskets, wash stand), `tea-house-sheets.js` (roof cloth, printed valance, fringe, counter cloth), `tea-house-plan.js` (place and size), `letters/tea-house.*`: the name «چایخانهٔ حضرت رضا (علیه السلام)» drawn over os2214 laid flat, put up through inscription(). The kiosk is gone from `court-things.js`.
  - outline measured anew on the satellite picture of 2026: side 2.75 m (was 2.15), middle (18.55, 50.9), turned by 12 degrees; peak 4.3 m (was 3.6).
  - by night lit and served: three men in beige, a boy, four pilgrims, trays of tea; by day none of them, and the front hung with clear plastic. `night-pools.js`: its light on the paving.
  - `court.js`, `visitors.js`: a bench and three seated women, their places ours, moved 5 m south, out of the tent.
  - `sitemap.js`: area `tea-house` in place of `kiosk-6`; `parts.js`, `arrive.js`; About text of its own; `score-spots.json`: two spots at the end; NOTES "The tea house", T1 to T11.
- **Tried and dropped:** steel urns lit by the shared picture of the sky: ribbed grey bins to both judges; they now show the tent round them, reckoned in the shader. The tiny line علیه السلام traced from its 45 points: a blind reader could not read it; its letters are ours now, only place and size the cloth's.
- **Sources:** 6 new rows (and one address noted without a picture): os2214 (its page found on the shrine's site), eitaa-2899-1 to -4, eitaa-2708-1, and the only other picture of that evening that may touch the place (IMG_6826, not kept). The other 21 pictures of the evening were looked through: the mourning tent, not the tea house. Three satellite pictures fetched again, only the one of 2026 shows it
- **Checked:** four views by day and night, new and live, beside the photos; one at a phone's size; the map's jump; two chance eyes in every cell of the lists of hidden things; the great words read back by one who was not told them, all right (`reviews/2026-12-30-pass31-tea-house-read-back.md`); console clean; time in milliseconds before it, new and live by turns, busy machine: day 11.7 and 11.4, night 17.5 and 11.9 with all figures at the finest grade; that grade kept to 2 m since, which halves what the people cost (3.4 → 1.7 ms; the tent itself costs nothing one could measure), the square 15.6 and 15.9. Joined with the speed work of the evening it was looked at again from four spots by day and night, and by the map's jump: on phones 202 instead of 193 programs behind the loading page
- **Reviewed by:** two bare judges, sides shuffled: 2 to 3/1 to 1.5 → 4 to 5.5/5.5 to 6.5 (`reviews/2026-12-30-pass31-tea-house.md`); urns, tea, ceiling and folds were made better after it and not judged again
- **Left:** a photo by day, announced by the owner, will outrank the outside; which side is open is inferred; servants wear jackets, not waistcoats (asked for in the shared library); one looks in, but cannot walk in; pennants, paper signs, banners of guests and firms' marks left out on purpose.

## 2026-12-30 21:22: pass 31, a held-back hall that is wanted at once is let go; the ready-made floors named again
- **Why:** 6d34fd31 (21:15) holds the shaders of the halls and the library back on phones. Where such a part was needed at once, without a jump, it was shown, but its waiting never ended: the scene went on reckoning with something still to come, and `tools/cook/floors.mjs` stopped at "still changing after 3 minutes: the halls". With that publish the mark of the ready-made walking floors (3e1df7b6) had also run out, so phones read the floors themselves again
- **Changed:** `alaeddin-hossein-shrine.js`: a part shown at once ends its waiting. `src/cooked/floors.json`: checked and named again by the publish.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new, not searched (speed only)
- **Checked:** the scene opened at a phone's size in explore mode: nothing left waiting; the floors compared cell by cell by the publish
- **Reviewed by:** none (no picture changed)
- **Left:** nothing of this.

## 2026-12-30 21:07: pass 31, on phones fewer shaders behind the loading page
- **Why:** the owner's own phone with 4b5ccd8b (30 Dec, 20:16): 76.5 s of loading, 31.2 of them shaders, one stop of 7.9 s for 149 of them. That card makes one after another, some 0.13 s each, and nothing beside it: only fewer of them make it shorter. All 243 were read out of the running scene (`programs.csv`, NOTES "Shaders on a phone")
- **Changed:**
  - `alaeddin-hossein-shrine.js`: the shaders of the south hall, the halls of piers, the passage behind the zarih, the pilgrims, the library, the observatory and the plant on the roof wait on phones until one comes within 26 m, goes there by the map or stands still for 8 s; these parts are built but hidden till then. Shaders asked for behind the loading page come without the pauses that leave the card to the pictures.
  - `lean.js`: a material without a picture gets one of a single white point where the same material with a picture stands too (five kinds of patch): the same picture, one program for the two. Clear sheets, beads and glows (seen through, both sides, writing no depth) are drawn once instead of back and front apart.
  - Behind the loading page 243 → 193 programs, in all 243 → 223.
- **Tried and dropped:** joining materials with and without reflections (12 programs): the dull ones would pay for reflections at every point, unless the shared text is changed. Making one-sided walls two-sided (24): their backs would show.
- **Sources:** none new, not searched (speed only)
- **Checked:** 62 pictures, the first spot of every part of the scores by day and night, old and new laid over each other: middle difference 0.22 of 255, the large ones people, cars and flags that move. At a phone's size opening and thirteen places by day the same, the dome's tiles there a moment sooner; all 97 jumps without an error. Slowed phone, a card that cannot be asked, one run each: loading 59.5 (load 17) → 51.3 s (load 8), and all of it done (before: cut off at 45 s of waiting); walking 28 and 26 → 28 and 27 pictures a second; jump 10 → 11, its stop 683 → 650 ms. Not checked: the owner's phone
- **Reviewed by:** none (speed only, the same picture)
- **Left:** the stop at the first jump (four to seven shaders are first needed there: the letters of the minarets and the long wall, the cars); the script's half of the loading: parts in workers.

## 2026-12-30 19:47: pass 31, the parts are built at full pace while the loading page stands
- **Why:** the owner, 30 Dec about 12:00: "i just checked the site, imamzade was really laggy and slow from start to end!" Since 838ed1b8 (17:14) the loading page waits up to 30 s for floors, parts and shaders, but the scene went on building only 6 ms every second picture, as if somebody were walking. On the owner's own phone (18:06) the floors took 25.8 of the 30 s and the parts were cut off after 4.3: everything still came while one walked, 14 pictures a second after 64 s of loading
- **Changed:** `alaeddin-hossein-shrine.js`: while the loading page still stands, `work()` gets 120 ms a picture instead of 6 every second one. `src/view.js` (shared, this scene's row only): parts first, then floor, then shaders, at most 45 s instead of 30.
- **Tried and dropped:** all late parts built inside `build()`, before the first picture. On a slowed phone whose card can be asked for a ready shader it was better (loading 23 and 26 s against 27 and 29, walking 32 to 33 against 31 to 33); on one like the owner's, which cannot be asked, worse (loading 79 s against 68, floor not done, entering explore mode 11 against 19 pictures a second): built in `update()` the parts and their shaders are made at the same time, by page and card; inside `build()` one after the other. On a computer 16.8 against 19.4 s.
- **Sources:** none new, not searched (speed only)
- **Checked:** the owner's own phone, one run (18:26, a trial of the orchestrator with the same lines, and the floors besides read in larger bites, which is not in this publish), live before / with it: loading 64.0 / 64.6 s, waiting at "explore" 4.6 / 2.6 s, opening 8 / 23 pictures a second, walking 14 / 22, turning 22 / 33, standing 26 / 32. Slowed phone here with a card that cannot be asked, one run each, load 6 to 15: loading 55 / 68 s, opening 14 / 25, entering explore mode 17 / 19, walking 15 and 16 / 30 and 27, longest stop there 1150 / 67 ms, jump 6 / 10; parts missing when the page goes 2 / 0. Computer, one run: loading 19.4 s, then 58, walking 52 and 43 pictures a second. The same pictures: nothing drawn is changed. Not checked: `?theme=night` apart
- **Reviewed by:** none (speed only, the same picture)
- **Left:** a minute of loading on the owner's phone (28 s our parts, 22 shaders, 10 floors): dearest parts in workers and fewer kinds of material next; the first jump still stops for 0.7 s.

## 2026-12-30 11:12: pass 31, inside: the great hall's capitals, ribs and small domes; silver halls of piers; fine tile and quiet stone in the porticos; light in the mosque; the observatory's bricks
- **Why:** worst differences 3, 4 and 6 of the opening review (mirror work "reads as speckle or wallpaper", capitals "loose vertical slats, not tiered prisms", porticos' motifs "too big and cartoon-like", their stone "like fibreboard") and its lines on `mosque-inside` ("shadowless with blown-out bulbs") and `observatory-roofs` ("courses stretched and flush"). Each was laid beside its photo enlarged first: the capital of pass 27 had 60 single columns hung in clusters, where int2015-2 shows one closed face of cells; the glass of the halls of piers had mint and pink grounds, where three phone pictures show silver.
- **Changed:**
  - `hall-capital.js`: capital built anew as cells: three folded fans a side, a second broader fan under each, six-sided columns between and at the corners, two-strip arches on a field of level rows. Ribs: three rows of figures 0.22 m across instead of two of 0.34, on grey-brown instead of brown. Small domes patterned to the crown with violet, blue and amber drifts. `mirror-glass.js`: a new cut, slips in rows.
  - `inside.js`: ten glasses of the halls of piers and of the south hall with about half the colour, less contrast from pane to pane, a little more light.
  - `portico-sheets.js`, `spiral-field.js`: panel's flowers 33 → 24 mm across, 66 → 54 mm apart; ceiling's 62 → 37 mm; walls round the panels grey-violet → deep blue; round the gilt door brighter yellow, plum scrolls of 0.43 m with larger leaves; cells drawn into the white palmettes. The front porch keeps its grey tile.
  - `dado.js`: the porticos' slabs smooth, greyish pink, without rust (the sheet of the outer walls is as before).
  - `mosque-inside.js`, `mosque-in-sheets.js`: less even light, light falling off faster from the lamps, columns browner, brick creamier, kites' lines dark, glare round the bulbs 0.85 → 0.5 m, pennants a deeper green.
  - `observatory.js`: bricks of six tones with sunk joints, wall's courses throwing a line of shade, pale boards under the roof.
  - `lean-table.js`, `warm-table.js` made again; NOTES P31-12 to P31-17.
- **Tried and dropped:** capitals as four pendants of long columns: one judge better, one worse, a fringe of icicles. The porticos' navy, blue and yellow fields with flowers 58 mm apart: "speckle" to both judges, scrolls lost. Three findings looked into and rejected: the marble round the great door does carry raised leaves and has the right breadth (dh-gold-door), the court's big trees stand where the photos have them, only outside that view, and the capital's foot is an open grille already.
- **Sources:** none new; int2015-2, dh-hall-up, dh-pierhall-1, -3, -6, bl14, ls27, dh-gold-door, ms2, ap-observatory stood in the lists already, not searched for more
- **Checked:** some twenty views by day and five by night, new beside live and photo; two chance eyes in every cell of the lists of hidden things (worst 27 of a million points, as before); console clean; time by turns, new and live, on a busy machine (load 7): great hall 15.5 and 16.8 ms, halls of piers 7.7 and 7.7, portico 10.5 and 10.0. Not checked: on a phone's size
- **Reviewed by:** two bare judges for each of three parts, sides shuffled (`reviews/2026-12-30-pass31-inside.md`): great hall 4.5/5 → 5 to 5.5/5.5 to 6 in all four views; halls of piers 5/5 to 5.5 → 5.5/6 to 6.5 in all four; small domes 3.5/4 → 4.5/5.5; porticos 4.5 to 5/4.5 to 5 → 5 to 5.5/5.5 to 6. The mosque and the observatory by the builder only
- **Left:** great hall too dark and its domes too noisy by day; no glint gathered round the lamps; porticos' tile without the shine of glaze, its light even; pier feet all of one stone; the mosque's band without most of its words.

## 2026-12-30 08:48: pass 31, the mosque's thin grey roof edge and its true north windows
- **Why:** ninth of the ten worst differences of the opening review: "deep brown eave instead of thin edge". Beside ap-mosque-2 enlarged the north wall was wrong too: slits 0.72 m broad with a raised brick edge and a stone foot, where the picture has broad red-framed casements in plain brick down to the ground.
- **Changed:** `mosque.js`: overhang 0.35 → 0.13 m in grey sheet, no brown boards; north windows 0.72 → 1.0 m broad, 1.7 to 4.55 m up, two casements with a plain head; their raised edges, the ledge and the stone foot of that wall gone. NOTES P31-9 to P31-11.
- **Tried and dropped:** nothing else tried. Two other findings of the same review were looked into and rejected: the galleries' large rosettes and the seminary's pool rim stand as on the photos (NOTES P31-11).
- **Sources:** none new; ap-mosque-1, -2, c2018 stood in the lists already, not searched for more
- **Checked:** three views by day beside the photos, new and live; two chance eyes in every cell of the lists of hidden things; console clean. Not checked: by night (only grey sheet instead of brown, and window frames)
- **Reviewed by:** none (seen beside the photo by the builder only)
- **Left:** doors still too even and too orange; the shields in the corners without their writing; nothing of the bins, racks and boards along the north wall.

## 2026-12-30 08:15: pass 31, Hosseini street going south, the lane by the shopping building
- **Why:** `streets` has the lowest accuracy of all parts with pictures (5.5; opening review: "lacks the shops, signs, poles, bollards" of v-209IE-102 and -112.5), and PARTS.md had the street running south as "still to do" since pass 6. Laid beside the film, the case was worse than that: the main street itself was closed by a row of grey houses of our own filling, and the lane beside it, filmed twice, was a bare sheet of asphalt.
- **Changed:**
  - new `lanes-plan.js`: the lines, from OpenStreetMap, brought into the scene's frame by the shopping building's outline (0.11 m off at most; NOTES P31-5).
  - new `lanes.js`, `lanes-board.js`: Hosseini street for 80 m south with shop rows on both sides, posts, studs, lamps; the lane of setts between two pale strips; the office with its blue board «دفتر اسناد رسمی», drawn stroke by stroke over the frame; low shops; the pink brick building with its taller block; the south side of the shopping building, 62 m, and its wing; poles, wires, strings of pennants.
  - `shops.js`, `arcade.js`: their rows and bays as functions both files share; the two shop rows at the lane's mouth stand at its true edge now, 3 to 6 m farther north; the pavement no longer runs across the street.
  - `city.js`: no houses on the street, eight mapped outlines built in `lanes.js` instead; `traffic.js`: some 40 parked cars of four kinds in one fleet; `yard-trees.js`: street trees, two pines; `night-pools.js`: lamplight there, its picture larger (384 → 540 points for 250 → 350 m).
  - `sitemap.js`: twelve areas, four of them to jump to; walking reaches 33 m into the lane; `cull.js`: city and shops always drawn, for the lists know their old places.
  - `kit.js` (`lath`): laths of shutters with the three faces one sees instead of six, for the old rows too (33,000 → 22,000 triangles).
- **Tried and dropped:** glowing shutters as elsewhere on the rows: by night they stood white in a dark street. Cars of nine kinds in two fleets: 4.8 MB of shapes, now 1.6.
- **Sources:** no new row; the row of OpenStreetMap now names the four ways read today; v-209IE-112.5, -117, -123 stood in the lists already, used before for the kind of shop only. Not searched for more pictures
- **Checked:** seven spots by day, two by night, one at a phone's size, four jumps by the map; two chance eyes in every cell of the lists (worst 27 of a million points); console clean; time new and live by turns: at the roundabout 7.4 → 7.2 ms, at the lane's mouth 6.2 → 7.5, opening view 11.3 → 11.4, from the air 19.3 → 19.0
- **Reviewed by:** two bare judges, sides shuffled: 3.5/3 → 4.5/5.5, 4/2.5 → 5/6.5, 4/2 → 4.5/5, 4/3 → 5/5 and 3.5/2.5 → 4.5/5, 4/2 → 5/6, 4/1.5 → 4.5/5, 4/3 → 5/5 (`reviews/2026-12-30-pass31-streets.md`)
- **Left:** nobody walks there; the boards bear no words (their names cannot be read, or are names of firms); brick too yellow and smeared; the shopping building darker than on the film and without its lower row; the street itself cannot be walked; the mourning tower of printed cloth at the corner (v-209IE-117) is of a season: not built.

## 2026-12-30 07:44: pass 31, the tomb chamber: mirror walls that read as glass from afar, green onyx, rose carpets, the green lamp
- **Why:** the orchestrator at 06:01, second point: "mirror walls beside bl17: still much darker and greyer than the photo, white dots on black from afar"; the opening review has "mirror work is random speckle" and "carpets are washed out" for the same room. Measured on four photos together (NOTES P31-1) pass 30 had followed the darkest one alone, exposed for the great lamp.
- **Changed:**
  - `mirror-glass.js`: from 1 to 5 m on, what is dark in the tomb's glass is lifted toward the room's mean and the bright stays; single panes near by are as before. Over and under the ledge about 51 and 58 of 255 before, some 80 now; a third more glints from afar; the green lamp colours the glass round it more.
  - `tomb-panels.js` (`tombOnyx`): the stone foot anew, at half as many points again: seven slabs of four kinds in milky green, grey crackle, rust veins of uneven thickness, blotches (before: yellow slabs with thin looping lines).
  - `carpets-laid.js`: the tomb's carpets rose and aubergine instead of brown, a third lighter.
  - `crystal.js`, `inside.js`: the green lamp as bowl, drum and cap, its bowl and cups burning white (before a flat mint shape).
  - `lean-table.js`, `warm-table.js` made again; NOTES P31-1 to P31-4.
- **Tried and dropped:** white cores behind the lamp's strings: the strings hid them, so the glare lies over them now. A stronger lift (half instead of 0.42): the walls went flat grey. The cloth's red letters stay, though both judges take them for a fault: the green letters of bl12 and bl17 belong to the cloth before 2025 (NOTES, table of texts).
- **Sources:** none new; int2015-1, pano2014, bl12, bl17 stood in the lists already, not searched for more
- **Checked:** six views, five by day and one by night, beside the photos, new and live; console clean; time 10.9 → 9.2 ms (the gain is the step before this one). One view at a phone's size, seen. Not checked: the great hall's pedestals, which use the same stone
- **Reviewed by:** two bare judges, sides shuffled: 5.5/5.5 → 5.5/6.5, 5.5/5.5 → 6/6.5, 5.5/5.5 → 5.5/6, 5.5/5.5 → 5.5/6.5, 5/5 → 5.5/6, 5/5 → 5.5/6.5 and 5/5 → 5.5/6, 5/5 → 5.5/6, 5/5 → 5.5/5.5, 5/5 → 5.5/6, 4.5/4.5 → 5/5.5, 4.5/4.5 → 5.5/6 (`reviews/2026-12-30-pass31-tomb.md`)
- **Left:** too little contrast between neighbouring pieces; the ledge a brown noisy band where the real one is bright mirror with a regular row of drops; the vault one even field of triangles; the stone not polished enough.

## 2026-12-30 07:25: pass 31, the card's work indoors: a fifth to a quarter less, the same picture
- **Why:** the orchestrator's order of 06:01 (first point): tomb 13.0 ms, zarih 14.2, east court 18.8, and not by the count of things. Switched off by turns on the card (`.work/p31/ab.mjs`): all lamps 1.2 to 1.6 ms of 10 in a room where by day not one of them gives light, and "plain" materials 2.1 ms, among them four closed boxes and a ground sheet that draw nothing at all and exist only to cast shadow and to be walked on.
- **Changed:**
  - `alaeddin-hossein-shrine.js`: these five sheets are taken out of the picture itself (each went over the whole screen once or twice); the boxes come back for the moment the shadow's picture is drawn, the ground for the walk.
  - `light-skip.js`: the shadow's picture is no longer asked where a surface looks away from the sun, nor inside the closed boxes, where the answer is always shadow; a lamp that is dark is passed over before the way to it is reckoned. The boxes' sizes stand here now, once for both uses.
  - `lean-table.js`, `warm-table.js` made again (without that the opening view was 1.5 ms slower: 40 programs more).
- **Tried and dropped:** the sky drawn after what stands before it: no difference on this card (10.9 / 10.9, 8.3 / 8.3 ms).
- **Sources:** none new, not searched (speed only)
- **Checked:** new and live by turns, middle of 12 rounds, 2560x1600, by day: tomb 9.9 → 8.2 ms, zarih 10.9 → 8.5, great hall 9.3 → 7.4, halls of piers 8.9 → 7.5, opening view 11.2 → 10.9, court 14.9 → 14.4, east court 11.1 → 11.0; tomb by night 11.2 → 8.8. The same picture: twelve places, day and night, compared point by point: indoors none differs by more than 1 of 255, outdoors only the birds in the sky (56 to 408 points). Not measured on a phone
- **Reviewed by:** none (the same picture to the point)
- **Left:** still over 6 ms everywhere; the east court gained nothing: its cost is the lit surfaces themselves.

## 2026-12-30 05:56: pass 30, closing records
- **Why:** the pass ends here: points 2 (its tile, not its words), 3, 4, 5 and 10 of the review after pass 29 are worked off as far as this pass went, 1, 7 and 8 are shown to be no faults of the scene; what is known has to stand where the next pass reads it.
- **Changed:** text only: HANDOVER, plan ticks, frame times and the loudspeaker's file in the README, `work-p30.csv`.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new, not searched (records only)
- **Checked:** the live page at 05:55: opening view by day, night and at a phone's size, tomb, halls of piers at a phone's size, west long wall; no errors
- **Reviewed by:** none; the scores of all parts follow this pass.
- **Left:** see the first section of `briefs/HANDOVER.md`; points 6 (streets' portal and shops) and 9 (blank shields and boards) of the review were not touched.

## 2026-12-30 05:44: pass 30, brick fields missing on the west long wall mended; the porticos' stone
- **Why:** a fault of our own, live since e244cfd5 of 05:23: from parts of the west lane the upper blind bays of the long wall stood open. The lists of hidden things (`unseen-ground.js`) know the lattice `lwLatU` only from the two bays where it stood before, and hid it from places from which the new ones are seen. Found by 1,082 chance eyes run over all cells after the change (12,961 points at the worst one), which should have been done before that publish. And the porticos' stone foot was a smooth beige sheet beside ls27 and bl14 (handover after pass 28).
- **Changed:**
  - `cull.js`: what pass 30 set in new places is no longer hidden by the lists: the long walls' lattices, chains and brick, the lamps by the zarih, the far city, the loudspeakers.
  - `inside.js`: the porticos' foot has the porch's sawn slabs (`dadoSheet`), a little rosier.
- **Tried and dropped:** a new full run of the lists: over an hour, and it would lose the last step of the old one (handover of pass 29); it stays for a quiet hour.
- **Sources:** none new, not searched (a mend)
- **Checked:** the same kind of test again, 24 eyes in each cell of nine areas round the changed parts, see `briefs/PROGRESS.md`; draws old and new: opening view 318 → 331, east court 299 → 307, court 355 → 365, west lane 117 → 119; porticos by day and night
- **Reviewed by:** none (a mend proved by pictures compared point by point)
- **Left:** a new run of `make-unseen.mjs`, after which the line in `cull.js` can go.

## 2026-12-30 05:17: pass 30, the halls' long walls: the true brick patterns, stone foot
- **Why:** the review after pass 29 on `long-walls`: "tile contrast too low". Laid beside a near photo of the east wall (hel-52451783083) it was not the contrast: in the outer bays four patterns were wrong, taken in earlier passes from a picture of 720 pixels, a red key strip stood where no photo shows one, and the stone foot looked like planks (named by a judge of pass 29 too). The photo had been used for the words of the band only.
- **Changed:**
  - `long-wall.js`: blind bays with the lattices already drawn for the bays beside the middle entrance (`lwLatU`, `lwLatL`); new fields round the openings; new weave in the slim panels; the last pilaster 0.7 m broad (0.45, cut through its lozenges); brown leaves in the narrow upper windows (white grilles before).
  - `long-west-bays.js`: south of the joint two slim panels and a strip of nested lozenges (before one key strip 1.04 m broad).
  - `long-wall-sheets.js`: `lwCross`, `lwWheelT`, `lwWheelN`, `lwNestS` new; `lwLoz`, `lwLozR`, `lwNestD` gone; `long-west-tiles.js`: rows in turquoise and navy (brown before).
  - `context.js`: `lwStone`, the porch's sawn slabs in a warmer tone, for both long walls and the middle entrances' foot.
  - NOTES P30-19 to P30-22.
- **Tried and dropped:** sura 95 for the band east of the middle entrance: its one sharp picture (39408438431) is crossed by scaffold and ends at 95:4, the others give letters of 25 to 55 pixels, fewer than the drawings that readers could not read before (NOTES): the fields stay plain.
- **Sources:** none new by address; a row of its own for hel-52451783083, named before only in rows for its words and for several pictures; not searched for more
- **Checked:** both walls by day, the east one by night, beside the photos; console clean. Not checked: the lists of hidden things do not know the new fields, so these are drawn a little too often until the next run
- **Reviewed by:** two bare judges, sides shuffled: 5.5/4.5 → 6.5/7 (both, twice), 6/5 → 6.5/7 and 5.5/5 → 6/7 (`reviews/2026-12-30-pass30-long-walls.md`). After it, as they asked: warmer stone, denser rows, whole pilaster, brown upper windows; not judged again.
- **Left:** the bands' words; brick round the openings without its turquoise joints; the pierced window's scrolls too thick; doors nearly black.

## 2026-12-30 05:03: pass 30, the halls of piers: stone, narrow faces, light, loudspeakers
- **Why:** two judges of the ceiling an hour before named "onyx pier bases pale, smeared, all alike" and "grey-green printed panels"; laid beside dh-pierhall-5, -7 and -8 at 5472 px our stone was yellow green, the narrow faces had dark ovals on slate where the real ones have a white frosted vine on clear mirror, the light was brown (NOTES P30-15 to 18), and the loudspeakers were black cubes (plan item 8).
- **Changed:**
  - `pier-sheets.js`: `onyxSheet` anew: cream slabs, small clouds, forking rust cracks (before broad green and ochre smears); `slimPanel`: vine, shields and stalks on lozenged mirror (before three ovals on slate); border of the broad face cream, its reds and browns paler.
  - `inside.js`, `mirror-glass.js`, `tomb-shade.js`: more of the panels' own drawing shows; glass and lamplight of these halls neutral instead of warm.
  - `carpets-laid.js`: carpets a third lighter.
  - new `speaker.js`: body, horn, cone, arm (300 triangles each), on the eight piers.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new; dh-pierhall-5, -7, -8 stood in the lists already, not searched for more
- **Checked:** five views by day and one by night beside the photos, live and new; console clean. Not checked: frame time (no draw added)
- **Reviewed by:** two bare judges, sides shuffled: 5/5.5 → 6/6.5, 5/5 → 6/6.5, 5/5 → 6/6.5, 5/5.5 → 6/6 and 5/5 → 5.5/6, 5/5 → 6/6, 4.5/5 → 6/6.5, 5/5 → 5.5/6 (`reviews/2026-12-30-pass30-pier-halls.md`). After it the ground of the narrow faces was made darker and the stone's green and honey stronger, as both asked; not judged again.
- **Left:** panels without bevelled edges; the same slabs on every pier; carpets still too brown.

## 2026-12-30 04:55: pass 30, the city without its bare ring, pale hall roofs, the halls of piers' middle ceiling and silver
- **Why:** point 10 of the review after pass 29 ("city is repeated boxes, fades out before the mountains") and two judges tonight ("a large empty dark patch at the left"). Looked at from 1,500 m straight above: four wide bare corners between the first and the second ring of far houses, and four more at the third: the inner ring left off in a circle, the next began at a square. Point 5 (pier halls "too dark") and a judge's word on the ceiling, "a few separate medallions on grey instead of dense coloured scrollwork".
- **Changed:**
  - `city-far.js`: each ring begins and ends at a circle, so the corners are filled (some 800 houses more); roofs dark, middle and near white by turns, less yellow; crowns broader and darker.
  - `houses.js`: walls and roofs of the near quarter greyer and wider spread; `mountains.js`: rock a quarter darker, haze thinner (24 km for 15), the town at their foot no longer a white band.
  - `hall.js`, `context.js`: the halls' roof pale (new `roofPale`), the roof round the dome a little lighter.
  - `pier-ceiling.js`: the middle field drawn anew after dh-hall-two enlarged: its three medallions, corner bunches, border, fringe (NOTES P30-14); glass behind it brighter and less lilac; `inside.js`: the piers' glass a fifth brighter.
  - NOTES P30-12 to P30-14.
- **Tried and dropped:** a first drawing of the medallions with broad lozenges on dark ground: both judges held the old one nearer to the photo ("hard diamonds", "clip-art"), so smaller lozenges, fuller rims.
- **Sources:** none new; v-vwb408k-105.2, -108.8, dh-hall-two, os1972 stood in the lists already, not searched for more
- **Checked:** from 1,500 m above, from 75 m by day and night, the opening view, the ceiling from below; console clean. From 75 m 1.94 → 1.96 M triangles, 869 → 868 draws, 19.0 ms both
- **Reviewed by:** two bare judges, sides shuffled, twice: from the air 5/5 → 5.5/6 and 5/5 → 5.5/6 at first, 5.5/5.5 → 6/6.5 and 5.5/5 → 6/6.5 with the halls' roof whole; ceiling at first worse (5.5/6 → 5/5), then 5.5/5 → 6/6 and 5.5/4.5 → 6/5.5 (`reviews/2026-12-30-pass30-air-ceiling.md`). The bare corners, mountains and the outer medallions' rose ground were mended after it and not judged.
- **Left:** houses are still single clean boxes; no small courts and lanes in the far rings; the piers' onyx one blurred pattern; lamps light too little round them.

## 2026-12-30 04:55: pass 30, the great hall's light: dark by day, white by night
- **Why:** the review after pass 29 (point 3, "wall mirrors are white noise") and the judge of the same night ("evenly lit, no daylight falling in, no deep shadow in the vaults"); measured on int2015-2 our vaults were half as bright again as the photo's (NOTES P30-10). By night a bare judge gave the live hall 4 and 3.5: green vaults over grey walls, where three of four photos are cool white.
- **Changed:**
  - `mirror-glass.js` (`strips`): by day the vaults a third darker away from the windows, contrast up, glints dense by the end walls and few in the middle; by night the lamps make the glass round them blaze, a cool white, the green light over the capitals less than half of before.
  - `alaeddin-hossein-shrine.js`: the hall's picture taken with 32 % less light by day (17 % before), none less by night (17 % before).
  - `inside.js`: windows and fanlights of the lit side twice as bright by day; `hall-ends.js`: the stone foot a quarter darker by day, white light on it by night; `hall-vaults.js`: wider blooms of the lamps.
  - `crystal.js`: the new lamps' bulbs and bowls with a third of the triangles, for the guard counted 50,000 more from above.
  - `lean-table.js`, `warm-table.js` made again; NOTES P30-10, P30-11; About text of the hall.
- **Tried and dropped:** darker by day through exposure alone: carpet and people sank with it, the vaults stayed even.
- **Sources:** none new; int2015-2 and the dh-hall pictures stood in the lists already, not searched for more
- **Checked:** four views by day and two by night, live and new, beside the photos; console clean. Not checked: frame time (some sums a point were added), the hall from a phone
- **Reviewed by:** two bare judges, sides shuffled: day 5/5 → 5.5/5.5 and 5/5.5 → 5.5/6; night 4.5/5 → 5.5/6 and 5/5.5 → 6/6.5, 4.5/5 → 5.5/6 and 4.5/5 → 6/6.5 (`reviews/2026-12-30-pass30-hall-light.md`).
- **Left:** by day still too even; capitals coarse fringes instead of crisp prisms; tiled bays and gold niche too warm and dull by night; no patches of sun on the carpet.

## 2026-12-30 04:15: pass 30, the zarih from near: turned balls, satin gold, enamels, padlock
- **Why:** plan item 10 and the same faults in three reviews ("the grille too thin, a pale grid", "the padlock a blank yellow box", "gold orange and plastic"; `reviews/2026-12-30-pass29-tomb-gold.md`, points 3 and 4). bl17, open at 4000 px, had been used for the grille's pitch, but the thickness of its parts came from bl00, taken from farther off.
- **Changed:**
  - `zarih-lattice.js`: balls 0.262 of the pitch in radius (0.178), uprights drawn in between them, level bars with two rings by each ball, metal darker below than above; `zarih.js`, `inside.js`: the grille once more, dim, in the glass 6 cm behind it.
  - `zarih-sheets.js`: corner sheets with seven soft blossoms a side of up to 11 cm on small leaves (before 26 equal flowers of 7 to 15 cm); posts with dark ground and bright flowers; door: a waving vine on the borders for the pairs of leaves, small enamels as four-pointed medallions with a flower (before plain ovals), greyer blue; gold's three tones less yellow.
  - `tomb-shade.js`: beaten metal no longer pushed apart into black and white (a tenth of the cornice under 34 and over 175, before 20 and 192; photo 85 and 159); this holds for all metal in the tomb.
  - `zarih.js`: a padlock with bow and keyhole; `zarih-door.js`: letters pale gold; the glass behind the grilles more turquoise.
  - `lean-table.js`, `warm-table.js` made again. NOTES P30-6 to P30-9; About text of the zarih.
- **Tried and dropped:** satin gold without any depth (first round): both judges called it ochre paint; so half of the old contrast is back.
- **Sources:** none new; bl17, bl00, eitaa-295-1 stood in the lists already, not searched for more
- **Checked:** four views by day and night beside the three photos, live and new; console clean; the great iwan's gold door outside is not touched by the change of the shade. Not checked: frame time (four faces of two triangles were added), the owner's phone
- **Reviewed by:** two bare judges, sides shuffled, twice: first 5/5 → 6.5/6.5 and 4.5/5 → 6/6.5, after the second round 4.5/5 → 6/6.5 and 4.5/5 → 6.5/7 straight on, 4.5/4.5 → 6.5/7 for the grille near (`reviews/2026-12-30-pass30-zarih.md`).
- **Left:** gold still too even on plain mouldings; enamels' letters too thick, the upper pair a speckle from afar; cornice's palmettes shallow; the inside behind the glass is not built.

## 2026-12-30 03:55: pass 30, the light of the mirror walls: tomb chamber, its side passages, the halls of piers
- **Why:** the review after pass 29 puts the mirror work third and fourth of its ten worst ("reads as noise", "vaults look like random spikes", "brown tint", pier halls "too dark"), and the orchestrator's note of 02:56 says that the tomb had become too dark and brown-grey beside bl17. Measured on int2015-1 (NOTES P30-1 to 3): our glass over the ledge was a flat green (22, 42, 22 against 37, 41, 36), the stone dado four times too bright, and the passages beside the zarih, the brightest places of the photo, nearly black. So it was the share of the parts that was wrong, not the level of the whole.
- **Changed:**
  - `mirror-glass.js`, tomb: green only in patches and round the green lamp (before: everywhere over the ledge), the rest silver; glints a half more, over the ledge half of them green; the light of the white lamps in the two spaces beside the zarih.
  - `crystal.js`: two white lamps a side at x 3.35 and 3.6, 2.45 m up, where the half-arch lets one see them (before one, at x 3.95, hidden by it), deeper bowls with bulbs in them; the green lamp with a cup of beads over each arm and bulbs behind its strings.
  - `inside.js`: the walls' star and scroll glass brighter, their painted colours paler; lamps' beads no longer darkened by the room's shade; dado, grave cloth and partition darker and calmer.
  - `tomb-panels.js`: the great panels a quarter darker, so that they do not stand out as white sheets.
  - `mirror-glass.js`, `inside.js`: vaults of the rooms between the halls: every facet laid with panes of 5 cm, pale gold and silver (before: plain facets that showed the brown carpets).
  - `alaeddin-hossein-shrine.js`: the halls of piers are no longer drawn with a sixth less light; tomb and great hall as before.
  - `zarih-words.js`: the blue band's small flowers in quiet blue and violet (before white and rose: from two metres the band looked lilac).
  - NOTES P30-1 to P30-5; About text of the tomb.
- **Tried and dropped:** the green of the painted glass alone taken back: the walls stayed green, for the room's own picture is; lamps at the old place made brighter: still behind the arch.
- **Sources:** none new; int2015-1, bl12, bl17, pano2014, os1972, dh-hall-two stood in the lists already, not searched for more
- **Checked:** six views by day and three by night beside the photos, one at a phone's size, console clean; frame time in turn on a machine that was not calm: tomb 15.7 → 10.7 ms, zarih 16.3 → 11.3, hall of piers 13.8 → 8.5 (load differed, so only "not slower"); draws 160 → 163, 155 → 157, 141 → 141. Not checked: the owner's phone
- **Reviewed by:** two bare judges, pairs shuffled, before the green lamp and the green glints were done: tomb 5/5.5 → 5.5/6 and 5.5/5.5 → 6/6.5, zarih's view 5.5/6 → 6/6.5 and 6/6.5 → 6.5/7, great arch 5/5 → 5.5/5.5 and 5.5/5.5 → 6/6, hall of piers no difference (`reviews/2026-12-30-pass30-mirror-light.md`).
- **Left:** both judges: still a dark pattern with white dots from afar; the vault of the great arch without its ribs and bands; the zarih's gold too orange, its corner sheets lumpy.

## 2026-12-30 03:05: pass 29, closing records
- **Why:** the pass ends here: the owner's phone complaint (points 1 to 5 of the handover of 29 Dec) is worked off and plan items 10, 21 and 25 went a step on; what is known now has to stand where the next pass reads it.
- **Changed:** text only: HANDOVER, plan ticks, frame times in the README, four score rows, the judges' two reviews; `score-spots.json` names three photos for the mosque's inside, which was judged without any until now, so its next marks do not compare with the older ones.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new, not searched (records only)
- **Checked:** the live page by day at a phone's size after its sheets had come, the zarih and the mosque
- **Reviewed by:** none; the scores of all parts follow this pass.
- **Left:** see the first section of `briefs/HANDOVER.md`.

## 2026-12-30 02:55: pass 29, the zarih's gold and its cornice after a near photo, the tomb as dark as it is
- **Why:** plan items 9 and 10: the zarih's gold "pale and flat", the tomb far brighter than on int2015-1 from its own spot (handover of 29 Dec, 01:15). Measured: gilt cornice 150, 108, 66 on 295-1, ours a pale lemon; middle grey tone of the tomb's picture 48 against our 83. A near photo of the crest (295-1) had been used for its words only.
- **Changed:**
  - `zarih-sheets.js`: gold deeper and redder at its source (three tones), so that blue enamel keeps its blue; the cornice drawn anew: falling palmettes and sunflowers every half metre, garlands, a fringe (before: hearts and a lotus every 0.31 m); `zarih.js`: its repeat.
  - `zarih-words.js`: the plaques' outline in seven groups of three lobes (before nine equal shells).
  - `inside.js`: plain gilt strips darker (#c9ab6c → #a57d46).
  - `alaeddin-hossein-shrine.js`: in the tomb the picture is taken with a third less light, in the halls a sixth, coming and going within a second as one walks in and out; lamps keep their strength.
  - `room-kit.js`: the glow and gloss of the plain rooms are numbers, not text: three shaders fewer, the same picture (4 points of a million differ).
  - NOTES P29-140 to 143.
- **Tried and dropped:** colouring the gilt sheets as a whole: the blue enamel turned black violet, a judge saw it. The full way to the photo's darkness: other pictures of the same rooms are brighter.
- **Sources:** none new; eitaa-295-1, int2015-1, int2015-2, bl17 stood in the lists already, not searched for more
- **Checked:** beside the four photos from their spots, day; zarih by night from the other side; the cornice's average colour 147, 113, 63 (photo 150, 108, 66) in a trial with the same tones; library, museum and mosque unchanged by the shader's change. Not checked: frame time (nothing drawn was added)
- **Reviewed by:** one bare judge, not told which was new, before cornice, plaques and enamel were mended after its words: tomb 4.5 → 5 for realism, 5.5 → 6 for accuracy, great hall 4.5 and 5.5 both times.
- **Left:** its first point stays: the mirror walls read as flat patterned sheets, the side passages lack their white chandeliers' light; the hall has no daylight falling in. The grave cloth is brighter green than on the photo, its writing another season's.

## 2026-12-30 02:20: pass 29, half the triangles where one stands and looks, no sky in the tomb's door, the mosque's inside anew
- **Why:** the owner, 29 Dec, from their phone: "very slow and somethings are low quality". After the side iwans two things of that list were open (HANDOVER of 29 Dec, 23:42): the other openings had not been looked at for holes while loading, and the frame stayed over its budget outdoors, worst in the east court (13.4 ms). Counted on the card, 172 of 261 meshes beside the east iwan and 601 of 718 before the porch left no point in the picture (NOTES, "What is drawn in vain"). The mosque's inside came next because it had the lowest marks of all rooms with photos (5.5 and 5.5) and the judge of 26 Dec had been given none of them.
- **Changed, speed:**
  - new `sub-boxes.js`: a wall merged over the whole building asks by up to 14 boxes of the places it really fills, not by one round all of it; `frame-cull.js` leaves out what has none of them in the picture; people and cars go by the ground of their group, their meshes as they come and go.
  - new `ask-cull.js`: while one stands and looks round, the card is asked which boxes stand behind others (occlusion queries, never waited for), branch by branch of a tree; what is hidden is not sent. Nothing changes in the picture.
  - `unseen.js` holds only the set view's two cells now (54 kB, 7 kB packed, before 688 kB and 66 kB); `unseen-ground.js`, 539 cells in place of 111, comes after the first picture. The strip of the square with x -6.5 to 0.5, z 38 to 55 had no cell at all.
  - `hall.js`, `side-iwan.js`, `kit.js`: long walls and side iwans in a west and an east half; `mountains.js`: the ring in 12 pieces (36,000 triangles at every picture before).
- **Changed, holes:** new `hollows.js`: a plain closed box in the room's colours behind the great iwan's door and the mosque's until tomb and mosque have come: before, the sky stood in both. `arrive.js`: before the front the tomb, the mosque, the seminary and the street gate have their turn first. Looked at with every late part held back, 13 openings: the others were closed already.
- **Changed, the mosque inside:**
  - new `mosque-tiles.js`: the prayer niche's tile after dh-mosque-mihrab and 3023-1: three panels with cusped lozenges, white vine, golden flowers, border of crosses; the half dome in three faces between twisted cords. Before: one scroll pattern of the library for both.
  - `mosque-mihrab.js`: its arch measured anew: tip 4.42 m (4.1), rounder; band's tip 5.05 (4.8); a low stone bench across its foot.
  - `mosque-in-sheets.js`: coloured glass after dh-mosque-wall: stars of eight blunt panes, groups of four round red ones, a fan of round flowers; cream brick less yellow; dado in large quiet slabs (four a row before, two now).
  - `mosque-inside.js`, `room-kit.js`: lamps that burn by day, their light falling off faster, darker corners (`fall`, `shade`, for this room only), a gloss on the stone floor; the south windows stand before the outer ones' bars, which cut through them; pennants with round ends.
  - `mosque.js`, `context.js`: the brick outside less brown: a pier in the shade 89, 81, 67 (81, 72, 58; photo 153, 145, 126 at another exposure).
  - NOTES P29-132 to 139; About text: the niche's height, what is still missing.
- **Tried and dropped:** asking the card while one walks: 25 of 527 draws saved for 70 questions a picture. One box a mesh for the asking: useless, the boxes were as large as the building. Finer lists alone: up to 1,420 points missing at chance eyes, through gaps a hand wide; so each cell takes what its neighbours see, and the older, coarser lists still hold beside it. The niche's shields with a basmala: too small on every picture to be drawn, plain (NOTES P29-135).
- **Sources:** none new; the photos used (eitaa-3023-1, eitaa-2543-1, ms2, dh-mosque-mihrab, dh-mosque-wall, ap-mosque-1) stood in the lists already, not searched for more
- **Checked:** draws and triangles at 2560 x 1600 by day, live → new, standing: beside the east iwan 261 → about 146 and 616k → 244k, the west one 253 → 141 and 653k → 248k; east court 382 → 314 and 1.37 → 1.01 M; square 478 → 372 and 1.72 → 1.30 M; court 420 → 347 and 1.90 → 1.43 M; west lane 172 → 130 and 667k → 441k; opening view as before (296, 294). Walking: iwans 173 and 168 draws, east court 353, square 457, court 438 (18 more than live, with 4 % fewer triangles), lane 165. **Milliseconds gain far less than triangles on this Mac,** whose pictures cost by the point: with and without the asking in turn on one page 0 (opening), 0.8, 2.2 and 1.2 ms (load 3 to 6); against the live page 16.8 → 10.6 in the east court, 9.3 → 7.5 beside the east iwan by day, by night 13.0 → 10.6 and 8.3 → 9.2, on a machine that was not calm. Same picture: 88 chance eyes that stand, with and without the asking: 4 differ by 22 to 579 points, the largest looked at: the tent's cloth stirring; lists of hidden things, 3 chance eyes in each of 541 cells: at worst 42 points, but for one eye inside a door. Ground beside both side faces: cell by cell as before; every jump of the map without an error. A phone at a quarter of the speed: iwans never open. Mosque by day and night from four places beside the photos; opening view by day, night and on a phone's screen. Not checked: the owner's phone; the lists again after they were last met with the older ones, other than by those chance eyes
- **Reviewed by:** two bare judges of the mosque's inside, not told which was new (`reviews/2026-12-30-pass29-mosque-inside.md`): the second 3 to 4 for realism, 4.5 to 6 for accuracy; the arch, the bench and the floor's gloss came after it and were not judged. Speed: none, proved by same pictures.
- **Left:** walking gains less than standing: 340 to 460 draws in court and square, still over the 6 ms. The owner's phone itself was not measured. In the mosque: the band round the niche has its words only at its end, loudspeakers and books are plain, the great green banner of 3023-1 is missing.

## 2026-12-29 23:27: pass 29, the entrances of the halls' long walls no longer tower over the roof
- **Why:** the handover's next task was to lower the long walls by 1.6 m (NOTES P29-104). Before moving anything the height was measured a second way, on a photo that shows the shrine's side face and the long wall at one corner. It contradicts the task: the wall stands about right, if anything 4 % too low (P29-126). What is wrong are the entrances: ours rose 1.3 m over the wall like towers, while four photos show their eave at the wall's own height.
- **Changed:**
  - `plan.js`: entrances stand out 0.8 m (1.5); the separate height of 13.6 m is gone.
  - `facade.js`: new `eaveRound()`, an eave that runs round an entrance's two corners into the wall's; before: a cap of its own 1 m higher.
  - `hall-portal.js`, `hall-portal-jamb.js`, `hall-portal-sheets.js`: plate 10.85 to 11.8 m (11.3 to 12.25), jamb panels to 10.64 (11.08), the vault's navy fields 0.75 m high (1.28), green band and panel 0.75 m higher, door's tip 5.1 (4.3): on 52451529059 the strip over it is 36 pixels against 117 of the panel, so 0.42 m.
  - `long-wall.js`: outer entrances: upper niche's tip 10.45 (10.9), lower 5.96 (6.15), sill, window and strips with them; `long-west-band.js`: the plate 24:36 with its field.
  - `unseen.js` for the ten cells from which these walls are seen; NOTES P29-126 to 131; About text: the sentence that our niche is too tall is replaced; the gates of the east iwan are dated by the photo of 2022.
- **Tried and dropped:** lowering the whole wall, as planned: refuted by the corner. Solving the near photo 52450736187 by its lens and the eye's height alone: 92 squared units off and heights of 4.8 m, nonsense, because its uprights were set straight afterwards; so it was tied to the heights of the corner.
- **Sources:** 1 new row whose address was not in the lists: hel-52451535189; and rows of their own for two that stood only in rows for several pictures, hel-52451768688 and -52450736187; no search for new photos
- **Checked:** beside the photos, west by day and night, east by day and night, phone by day; the middle entrance once more after the door was raised, by day only. Same picture with and without the lists, 10 chance eyes in each of the ten cells: at worst 5 pixels, but for one eye with 8,934: it stood 13 cm from the wall, nearer than the camera's own limit of 15, and looked through the brick; a visitor gets no nearer than 55 cm (tested at four places). West lane: the way beside the entrances is free, the wall shut; all jumps of the map without an error. 2560 x 1600: lane 172 draws, 6.6 ms by day, 7.0 by night (7.9 and 7.1 by the orchestrator in the morning, another clock); east court before the long wall 382 draws, 1.37 million triangles, 13.4 and 13.8 ms: more than twice the budget, not measured before this change, so no comparison
- **Reviewed by:** one bare judge, not told which was new (`reviews/2026-12-29-pass29-entrances-height.md`): 5 -> 7, one mark for realism and accuracy together. A first run was thrown away unread: one of its pictures was a wrong one.
- **Left:** how far the entrances stand out is inferred, not measured (P29-128). The opening's breadth contradicts the heights (P29-130). The judge's first point, too much plain turquoise over the door, was mended after its verdict (0.67 -> 0.42 m) and not judged again; its others stay: the muqarnas too flat, the outer entrances' strips too pale, most bands without words. The steps and the ramp before the doors.

## 2026-12-29 22:49: pass 29, the inside of both side iwans: the net vault solved on a photo, muqarnas corners, shields, the west greeting, white lamps by night
- **Why:** after the owner's phone picture ("somethings are low quality") the iwans' inside was laid beside five near photos of 2022 nobody had used for it: ours had a smooth vault with a few bent ribs, flat niches with vases in the corners, a small sun, a golden lamp. One bare judge gave it 3 for realism and 2.5 for accuracy. The orchestrator's night photo (os1183) shows cool white lamps where ours had a yellow chandelier. The vault was solved, not drawn by eye, because one of the photos has its lens on its page and the opening's size is known.
- **Changed:**
  - new `iwan-net.js`: the vault as a net of ribs by one rule, west 20 lines round a circle of 1.49 m, east 16 round 1.96 m; crossings, cells, the flower's rim, the fields over the window and the side walls all follow from it.
  - new `iwan-net-sheet.js`: its glaze: flower of 20 petals in four rings, five kinds of cells, scrolls.
  - new `iwan-niche.js`: the muqarnas in the corners, four tiers of hollow cells over tall panels.
  - new `iwan-shield.js`: the shields on the side walls (their ovals' writing is unread and left plain) and the yellow field under them.
  - `iwan-wall.js`: the back wall's heights as measured (greeting's panel 0.3 m lower, window from 4.97 m), ochre vines round the west window, the old rows of small vases gone.
  - `letters/salam-west.*`: the west greeting, before an empty panel.
  - `side-shields.js`, `letters/east-shields.*`: two of the east face's twelve shields, «يا حنان» and «يا خبير», after c2017-4; before all plain.
  - `chandelier.js`: a chandelier of clear glass with fourteen cups; by night a white bulb under it and a white globe before it, before one great yellow lamp.
  - `iwan-jamb.js`: the lowest words of the great band lay in one plane with the tile of its foot and flickered through it in steps; 4 mm before it now.
  - `side-iwan.js`: in the west the second framed sheet (blank, its lines are not legible) and the stand with a tablet before the door (2777348).
  - `iwan-vault.js`: only the plain hollow that stands while the inside loads. `context.js`: daylight thrown back from the court into the iwans.
  - `unseen.js`: lists of hidden things made anew. About text: vaults, corners, west greeting.
- **Tried and dropped:** three more east shields were traced; a blind reader read other words from the drawings, so they stay out (NOTES P29-125). 24 and 22 ribs: off by up to 30 pixels. The real depth of 4.2 m: the tomb's wall stands in the way (NOTES P29-116). The first muqarnas sheet ran up the height instead of along the surface, its cream corners smeared; the judge named it, it was drawn anew.
- **Sources:** 3 new rows (four written; 52451512089 needed none): a row of its own for hel-52450721102, -52451514619, -52451513314, -52451515444, named before only in rows for several pictures and not used for the iwans till now
- **Checked:** beside hel-52450721102 from its own spot, west and east, day and night, phone; no console errors. The solution of the vault: 45 cell middles at most 1.8 pixels off. Same picture with and without the lists, 10 chance eyes in each cell: at worst 18 pixels (portico). Beside the iwans on a calm machine (load 3 to 8), 2560 x 1600: 252 and 261 draws, 613k and 651k triangles, 7.7 and 7.8 ms by day, 8.2 and 7.9 by night (the orchestrator had measured 11.6 and 12.8, 9.8 and 9.6; another clock, so only roughly comparable); still over the 6 ms of the budget. `check-texts`: no fault in the new lines. Walking and jumps not run again: nothing one walks on changed but the stand
- **Reviewed by:** one bare judge, not told which was new (`reviews/2026-12-29-pass29-side-iwans.md`): realism 3 -> 4.5, accuracy 2.5 -> 6; its five remarks were worked on after that and not judged again. One blind reader of the west greeting: every word right.
- **Left:** the arches from the iwans into the porticos stand about 1.3 m too low (NOTES P29-113); the depth (P29-116); the ovals' writing; the step before the west door (P29-112).

## 2026-12-29 21:54: pass 29, the side iwans on a phone: never a hole, half the triangles, their bays' true pattern and quiet green
- **Why:** the owner, 29 Dec 17:00, from their phone: "very slow and somethings are low quality", with a picture of a bay beside a side iwan. Four faults behind it. (1) On a slowed phone both side iwans had no inside for about 20 s, the sky seen through the wall: `arrive.js` asked for them only when one stood in the portico, not in the court outside, from where one looks straight into them. (2) Beside the iwans 326 to 348 draws and 0.80 to 0.93 million triangles were sent. (3) The green lamps of the upper bays burnt at full strength at 17:00 under a blue sky, round a glaring white disc. (4) The bays' pattern was coarse, long loose lines, though two near photos of 2022 show it plainly.
- **Changed:**
  - `arrive.js`: the ground beside both side faces names `side-iwans` and `porticos` as what one sees into from there: they come first, also for a jump; what lies wholly behind the eye waits (14 m added to its distance).
  - `sides.js`: a plain closed hollow in the right colours stands behind the iwan's and the upper bays' openings from the first picture on, and goes when the real inside is shown.
  - new `frame-cull.js`: each mesh is asked by its BOX in the world whether it lies in the picture at all, not by the ball round it. Beside the east iwan 343 -> 251 draws, 984k -> about 610k triangles; beside the west one 331 -> 243, 863k -> 611k; over 90 chance views of the place 232 -> 201 draws. It serves the whole scene.
  - `cull.js`: the directions a picture reaches are found by a net of rays, so looking steeply up no longer asks for all eight.
  - `side-vault.js`: the upper bays' sheet drawn anew after the two near photos (NOTES P29-110): hearts of cream vines with ochre blossoms, broad ochre arabesques on navy, fine vines with cream leaves on turquoise; one drawing runs from the vault down the wall; 1024 x 2048 px (720 x 1440).
  - `context.js`: the bays' green comes only once the sun is down (nothing at sunset, full with the sun 4 degrees under), is pure green, even, brightest over the rail; before: from the hour before sunset, hot round the lamp. The globe is 0.25 m (0.30), hangs on a brass rod under the tip, and is not white by night.
  - `facade.js`, `side-iwan.js`: the WEST iwan's gates are the plain barred leaves of today, folded to both sides with the way in open; before: three scrolled leaves of 2017 right across, which the east side keeps.
  - NOTES P29-108 to P29-113; About text: gates and green light.
- **Tried and dropped:** the net of rays alone: it changed nothing where one looks up at 49 degrees, for such a picture still reaches 150 degrees round at its lower edge; hence the boxes. Barred gates on both sides: c2017-4 shows scrolls in the east, and nothing newer was known to us there (a photo of September 2022, found later the same evening, shows them too).
- **Sources:** none new; the near photos used (hel-52451237926, hel-52450716077, hel-52450721102, 2777348, os1183, c2017-4) stood in the lists already; the lens read on six pages of the hel2022 series
- **Checked:** same picture with and without the boxes, 90 chance eyes and ways, day: no view with more than 12 pixels changed; with and without the lists of hidden things, 6 eyes in each cell: at worst 11 pixels. All jumps of the map without an error. A phone at a quarter of the speed, sent to the west lane 6 s after "explore": it waits for the iwans (shown after 6.5 s) and never shows a hole; the hollow alone looked at by day and night. Opening view day, night and phone; both iwans at 17:00, west by day and night, beside os1183 and the 2022 photos. Milliseconds a frame at 2560 x 1600 on a very busy machine (load 20 to 35), so not to be trusted: east 10.8 -> 9.7, west 11.7 -> 12.2. Not checked: the owner's phone itself
- **Reviewed by:** none yet; a judge follows when the iwans' vaults are done too.
- **Left:** the inside of both side iwans is still far from the photos: hel-52450721102 and four more show a net vault of twenty ribs, muqarnas in the back corners and a full shield on each side wall. Solved on the photo tonight, being built next, with the iwan's own cool white light by night (os1183, 1733; os2213 of 2026 shows green in the west iwan instead). The east face's shields: still plain. The frame is still over 6 ms there.

## 2026-12-29 06:16: pass 29, the muqarnas of the halls' middle entrances, measured, and their true door
- **Why:** the orchestrator named it (05:14) the largest thing still wrong on the long walls: over the door hung a smooth shell with a net of small stars and two bunches of loose blades, while the photos show a muqarnas of three tiers with two stars. The door's fan had seven loose lozenges in the place of the fitted panes (NOTES P29-106). It was measured, not drawn by eye, because three sharp photos show the same corners from different sides.
- **Changed:**
  - new `hall-portal-vault.js`: per entrance 38 to 40 shapes traced on the photos for each half and laid into space: hollow navy cells with a cream and a rust line, cream kites, two eight-pointed stars, half a dark star at the tip, turquoise ribs and double lips; west with a cell on the axis of the second tier, east with a rib. One new sheet (1024 px). Before: `hood()` of the outer entrances.
  - `hall-portal-sheets.js`: the three navy fields under it with gables, cut corners, cream lines, palmettes; the sheet 5.82 m high (4.7).
  - `hall-portal.js`: the door of the neighbouring bays drawn to this opening (fan of glass, side lights, barred leaves); before: bars, seven lozenges and a curtain before the glass, which now hangs behind it and only in the east.
  - `unseen.js` made anew for the 13 cells from which these walls are seen; `cull.js`: the west minaret's foot always drawn, as the east one's.
  - About text: the vault, and that our niche is too tall.
- **Tried and dropped:** widening the traced cells together with the holes left for them in the rib surface: neighbours overlapped and the surface broke; now the holes stay as traced and the glaze lies 5 mm before them. Solving the cameras without the lenses: photo 52451710190 came out standing on the ground; the lenses' millimetres on the photos' own pages settled it.
- **Sources:** 1 new row: 52451710190, named before only in the row of another picture; 52451529059, whose address stood in a row for several, has a row of its own now; the lenses read on the three photos' pages. No search for new photos.
- **Checked:** beside the photos from the west and the east, by day, the west one by night, at phone size; no console errors. Points of the vault against the photos: most within 1 to 6 pixels of 1024, a few up to 21. West lane by `shot.mjs` 7.1 ms by day, 7.6 by night (single runs; before this change 7.1 and 8.2). Same picture with and without the lists, 12 eyes in each part: at worst 173 pixels (two far houses of the quarter), after one fault of 6,863 pixels, the minaret's foot, was mended.
- **Reviewed by:** one bare judge, not told which was new (`reviews/2026-12-29-pass29-entrance-vault.md`), niche and vault only: realism 2.5 -> 4.5, accuracy 2 -> 6; it saw the vault before the door was changed.
- **Left:** our long wall is some 1.6 m too tall above the green band's panel (NOTES P29-104): its height was taken from the front's eave and never measured. So the navy fields under the vault are far too tall, the judge's first point, and the vault hangs too high. To be mended for the whole wall at once: bands, windows, eave, hall roof. Then: ribs thinner and rounder, the niche's lamps by night (the photos show three), the arch's shoulders flatter.

## 2026-12-29 05:46: pass 29, lists of hidden things for all the ground where one can stand, the west lane first
- **Why:** the orchestrator measured the west lane at 14.9 ms by day and 14.6 by night after the lists had been made anew (05:14), as if they did nothing. They did nothing: the spot measured, x -37, lies outside the lane's cell, which ended at x -36.5, while the lane's floor reaches x -37.4; outside a cell everything is drawn. A net of 1 m over the whole place then showed that 10,657 of 28,585 spots where one can stand on the ground (37 %) lay in no cell: the ground west of the lane, the streets west and east, the car park, the quarter east of the shrine.
- **Changed:**
  - `make-unseen.mjs`: 14 new cells (west ground, round and behind the seminary, north corner and gallery, west street in two, east quarter in two, far side of the east street, car park, crossing, far side of the south street in two), most of them cut into smaller ones; the west lane from x -37.6 to -26.1 (before -36.5 to -26.5) in 12 parts (3), eyes 1.5 m apart (4.4); the lane east of the halls from x 25.5 (27) in 8 parts (3), eyes 2.2 m apart (4.4).
  - `make-unseen.mjs <address> <names> [half] into`: makes single cells and puts them into the list that stands; before, one cell more meant all of them anew, 22 minutes.
  - `unseen.js`: 684 KB (501), packed 66 KB (51).
  - `cull.js`: the dark pane of the western pillared hall and the minarets' feet are always drawn: seen through gaps that no net of eyes finds surely.
- **Tried and dropped:** cells that reach to the wall's face and 0.9 m into it: eyes inside the brick look through it, and 12,652 pixels differed there; the edges stand 0.3 m before the walls now. Eyes 3.2 m apart in the lane: two sights through gaps were missed (422 and 2,479 pixels).
- **Sources:** none new, not searched (speed only)
- **Checked:** west lane at x -37, 2560 x 1600: 456 -> 194 draws, 1.31 -> 0.63 million triangles; a picture by `shot.mjs` 11.2 -> 7.1 ms by day, 11.1 -> 8.2 by night (single runs; the orchestrator's 14.9 and 14.6 were taken on a busier machine), the card alone 4.7 -> 3.6. Still over the 6 ms of the budget by that clock. West ground 777 -> 293 draws, car park 859 -> 388, east street 862 -> 367, west street 801 -> 450, east quarter 842 -> 500. Same picture with and without the lists: 24 random eyes in each part of the new cells, 80 in the two lanes; at worst 42 pixels, but for one eye inside the solid jamb of an eastern entrance, where nobody can stand. Phone size opened. The other cells were not made anew.
- **Reviewed by:** none (the picture stays the same)
- **Left:** upper floors, the roof and the raised garden ways have no cells, as before. The same net should be run after each new piece of ground.

## 2026-12-29 05:03: pass 29, the words of the west long wall's middle and first entrances, and fresh lists of hidden things
- **Why:** over the west middle entrance's door the band was plain green, the jambs' six shields plain hexagons, and the plate over the first entrance bore scrolls, while near photos of September 2022 show writing there (NOTES P29-83, P29-92, P29-93; plan items 15 and 16). The lists of what is hidden from where dated from before tonight's new walls, so walls nobody sees were drawn (the orchestrator measured 445 draws in the west lane).
- **Changed:**
  - `letters/portal-hashr.draw`, `hall-portal.js`: the green band, 2.66 x 0.49 m, from «هو الرحمن الرحيم» (end of 59:22) to «يسبح له ما في» (59:24); before: plain. The notes had said 59:23-24. The band turns the niche's corners: plain green strips with cream lines on both sides, before: flowers.
  - `letters/portal-shields.draw`: five of the jambs' six shields, «يا ... في ...», from the prayer of the day of the Mission; the sixth stays plain.
  - `hall-portal-jamb.js`: all five shields of each jamb panel in the outline measured on five shields of the photos, four notches, orange rim and green line; before: a rounded hexagon with a rust rim.
  - `letters/portal-buyut.draw`, `long-west-band.js`, `long-wall.js`: over the first entrance the plate with 24:36, violet field with lobed ends in the band's flowered tile; before: scrolls on navy. The maker's two small lines are left out.
  - `side-band.js`: `LANE`, a weak warm light for the letters of the long walls by night; before, they were darker than the tile round them.
  - `unseen.js` made anew, two rounds.
- **Tried and dropped:** the way of the earlier bands (a pen laid along the middle of the ink): on this sharp photo it closed the eyes and rounded the points; following the edge of the ink, tile joints closed, keeps them. The letters lit as on the west face by night: far too bright in the lane. The sixth shield: drawn twice, two readers could not read it.
- **Sources:** 5 new rows, and one photo whose address stood in an older table already has a row of its own now: photos of the series of 17 Sept 2022 (52451706765, 52451256711, 52450738252, 52451257501, 52450730127), and the Razavi shrine's post with the prayer. Searched for an edition of the prayer in three web searches: no page opened that prints it whole.
- **Checked:** words of 59:22-24 and 24:36 taken from Tanzil by the script that writes the drawing files; seen by day, by night, west and east, and at phone size; no console errors. Hidden things: 20 places with ten looks each, at worst 12 pixels of a picture differ. Frame time not measured apart.
- **Reviewed by:** eight bare readers (`reviews/2026-12-29-pass29-west-entrance-words.md`): the final drawings of band, five shields and plate were read rightly word by word by readers who were not told the texts; one more reader compared band and shields with the photos and named eleven places, all looked up and mended.
- **Left:** the band's two ends on the niche's sides and the hall's name on the turquoise plate; the sixth shield; the east entrance's shields (no near photo looked at); the niche's vault, which is a muqarnas of three tiers and here a net of stars. Whether the maker's year is 1408 lunar, and so whether the southern part of the halls is older than the plan of 1375, is open (NOTES P29-99, P29-100).

## 2026-12-29 04:14: pass 29, the halls' outer entrances and window bays in their own tile and breadth
- **Why:** beside the middle entrances, now drawn after the photos, the outer ones still had one small grey-blue mosaic everywhere and strips of hexagons read from a photo of 720 pixels; and from above their eaves step out as broad as the middle one's (NOTES P29-87), while ours were 1.2 m narrower.
- **Changed:**
  - `long-wall.js`: outer entrances 5.68 m broad (4.48), niches 2.5 m (2.15), round windows 2.1 m (1.75); the slim panel and first pilaster beside them moved outward by 0.2 to 0.6 m; brick in the gaps beside doors and windows, through which one saw daylight aslant.
  - `long-west-tiles.js`: six sheets more: broad strip, corner fields, slim strip, rows of stepped lozenges in two sizes, yellow belt. `long-wall-sheets.js`: the five old sheets they replace are gone.
  - `hall-portal-jamb.js`, `hall-portal.js`: over both middle entrances the turquoise plate with its lobed ends (before a violet band), without the hall's name; the niches' sides with flowers on turquoise (before star tile).
  - All edges of the long walls in cream brick with turquoise joints.
- **Tried and dropped:** making the lists of hidden things anew in the same step: broken off twice when the wall changed again; they stay as they were.
- **Sources:** none new; the photos were listed on 28 Dec (series hel2022), the satellite basemaps on 24 Dec.
- **Checked:** west and east wall by day, east by night, the first entrance at phone size; no console errors. Frame time not measured apart.
- **Reviewed by:** none; looked at beside the photos by the builder alone.
- **Left:** the niches' vaults and corner clusters, the zigzag borders, the lattice of the blind bays, the plates with their words, the west band 59:23-24 (NOTES P29-92 to 94); the lists of hidden things (`unseen.js`): the new tile stands in none, so it is drawn from rooms that cannot see it (some 30 draws); the phones' sheets have to be cooked again.

## 2026-12-29 03:59: pass 29, lighter sheets for phones, and the band's length in the About text
- **Why:** the file of ready-made sheets had grown to 101.6 MB; GitHub takes no file over 100 MB, so its push at 03:49 was refused while the mark that names it went live: for about ten minutes (03:51 to 04:00) phones drew all sheets themselves. The About text still gave the old length of sura 109's panel.
- **Changed:** sheets of the jambs 340 and 480 points a metre (before 430 and 640), the pierced window 440 (560), plain bands 150 and 170 (175 and 200), pilasters' chain 285 (250), brick lattices 26 points a head (24). About text: 9.06 by 1.02 m (10.15 by 1.02).
- **Tried and dropped:** lowering only the points: 0.4 MB; what weighs are the levels packed plain, so their bound was lowered for this scene's cooking from 600,000 to 420,000 points.
- **Sources:** none new, not searched (weight only).
- **Checked:** file 98.9 MB, on the branch `cooked`; the pictures were not judged again.
- **Reviewed by:** none
- **Left:** the file stands 1 MB under the limit: before the next large sheet it has to be split (src/cooked/README.md, "Known gaps"; told to the orchestrator).

## 2026-12-29 03:38: pass 29, the halls' two middle entrances get their true breadth and their flowered jambs, and the bays on their other sides
- **Why:** both judges of tonight named the entrance's jamb first: ours was a narrow strip of small hexagons, the photos of 2022 show a broad panel of flowers with medallions, for which our entrance, 4.48 m broad, had no room. While measuring it, three signs showed that our flattened wall was a tenth too wide (NOTES P29-79), so the bays beside it stood wrong by up to 0.7 m as well.
- **Changed:**
  - `hall-portal.js`: 5.68 m broad (before 4.48), west and east; cream flower tile in the corners over the arch, brick edges with turquoise joints; new `hall-portal-jamb.js`: the panel of flowers (0.80 x 9.36 m) and the slim strip of blossoms.
  - `long-west-bays.js`: all sizes along the wall divided by 1.105 and set from the new edge: door 2.9 m (3.2), blind bay 2.99 (3.3), joint 12.0 to 12.2 m from the axis; the doors now stand 4.36 m apart, as inside the hall. The same two bays also on the west entrance's north side and on both sides of the east one; before: a narrow strip, a blind bay and windows in threes there.
  - `long-west-band.js`: sura 109's panel 9.06 m long (10.15), the letters as much narrower.
  - `long-west-tiles.js`: star nets 0.482, 0.322 and 0.291 m a repeat, brick heads 5.1 cm.
  - `facade.js`, `long-wall.js`: lighter carved brackets 0.42 m apart under the long walls' eave (before: dark ones 0.62 m apart).
- **Tried and dropped:** writing the shields' words: they are not read for certain, so the shields stay plain.
- **Sources:** none new; the photos were listed on 28 Dec (series hel2022).
- **Checked:** west and east entrance by day, the west one by night (a corner that glowed white was mended), at phone size; the wall is shut and the lane walkable (squares of 0.25 m along 16 m); no console errors. Frame time not measured apart.
- **Reviewed by:** one judge with the photos, not told which was new, before the eave's brackets were made: realism 4 → 4.5, accuracy 5 → 6.5, the new one «clearly» nearer. (The same judge's form gave the now older state 5 and 7 an hour before: the marks wander by a point or two.)
- **Left:** the shields' words, the plates over both entrances with the halls' names, the open door with its steps and ramp, finer tile on the bays of the outer entrances; whether the east jambs are alike (NOTES P29-85); the phones' sheets have to be cooked again.

## 2026-12-29 03:27: pass 29, the dome's crown and glazes, its flag by night, shade in the side iwans
- **Why:** the orchestrator set the live page beside os1801 and the straight picture of the west face (01:22): long white tongues ran from the dome's tip where the photo has short white points under a zigzag, the flag was nearly black by night, and the west iwan shone light turquoise inside where the photo is dark teal. The searcher of 28 Dec had also found that the dome's dark glaze is navy; ours looked brown.
- **Changed:**
  - `dome-sheet.js`: white kites with a sharp tip, half width 24 of 36 units at a quarter of their height (before 17, blunt); a zigzag of navy between mustard; navy (62, 62, 116) for the dark glaze (90, 80, 84), turquoise (102, 168, 166) for (130, 160, 153). By night the bricks' least glow raised, so that the darker glazes do not darken the lit dome.
  - `finial.js`: the lit dome throws amber light on its flag by night.
  - `context.js`: the tile of both side iwans falls to 45 % of its brightness three metres in, with less sheen; by day only.
- **Tried and dropped:** a stronger blue for the long band of the west face from 15 m: on the straight photo it reads just as violet from afar.
- **Sources:** none new; os1801, bl01 and west-face-flat-rep05 were listed before.
- **Checked:** the crown near by day and night, the opening view by day and night, both side faces by day and the west one by night, live and new side by side for the night dome. No console errors. Phone and frame time not measured apart (no mesh and no texture added).
- **Reviewed by:** the flag's words by one reader who was not told them: every word of the line sure. The rest was looked at by the builder alone, beside the photos.
- **Left:** near the tip the photo shows a small open hatch and worn mortar; the ready-made sheets for phones have to be cooked again.

## 2026-12-29 03:14: pass 29, the west long wall: its star tile, brick lattices, door's head and pierced window drawn after the photos; a roof that never stood there taken away
- **Why:** the judge of 02:45 gave the stretch beside the middle entrance only 4 for realism: star tile a grey-blue blur, lattices tilted where the real ones stand upright, loose glass in the door, a black slot for the joint. And a low blue roof hid most of the wall, although no near photo shows one.
- **Changed:**
  - New `long-west-tiles.js`: two constructed star nets (ten-fold 0.533 m, twelve-fold 0.356 and 0.322 m a repeat) in four colourings, the amber belt, two brick lattices of 32 x 32 heads, diamond borders, slim strip, cream edge bricks with turquoise joints, the pierced window traced (1.21 x 1.49 m). Before: one small mosaic of 0.34 m everywhere and a pinwheel lattice.
  - New `long-west-door.js`: head of the door with its fitted panes traced on the photo, side lights of four panes; before: eight loose lozenges.
  - `long-west-bays.js`: edges 15 cm broad (8.5), the joint a recess 16 cm deep.
  - `long-wall-sheets.js`: pilasters' brick paler on both long walls; all sheets of the long walls a quarter brighter (`context.js`).
  - `back-grounds.js`: the lean-to of blue sheet (44 x 5 m) with its posts and four coolers is gone; `long-wall.js`: the west eave's sheet is blue from the joint northward (NOTES P29-72).
- **Tried and dropped:** opening the door as on the photo: behind it one would see a bare black sheet, since the hall is not drawn from the lane.
- **Sources:** none new; the photos were listed on 28 Dec (series hel2022), the satellite basemaps on 24 Dec.
- **Checked:** repeats measured on the flattened wall; looked at from three places by day, one by night, from above and at phone size; no console errors; the wall is still shut and the lane walkable (squares of 0.25 m along 16 m). Frame time not measured apart.
- **Reviewed by:** one judge with the photos, not told which was new, from two spots: realism 2.5 → 5, accuracy 3 → 7, the new one «clearly» nearer. (The roof counted against the old one this time.)
- **Left:** the entrance itself: about 6.5 to 7 m broad, ours 4.48 m, so the jamb's broad flower panel with written medallions has no room (NOTES P29-73); steps before the door; carved brackets under the eave; the other bays of both long walls still have the old tile; the ready-made sheets for phones have to be cooked again.

## 2026-12-29 02:48: pass 29, the west long wall beside the middle entrance: its real bays, and navy instead of brown in the brickwork
- **Why:** laying the new band flat showed that the bays under it were wrong: ours had a narrow strip, a blind bay and windows in threes, the photos of September 2022 a glazed door, a blind bay with a small pierced window, and the wall's joint (NOTES P29-56). The brown lozenges in all long walls came from a photo too small to tell navy from brown.
- **Changed:**
  - New `long-west-bays.js`, 11.7 m of wall: door 3.2 x 4.85 m with its coloured head under a blind arch of star tile, pilasters 1.05 m broad, blind bay with the pierced window, strip of brick key, joint as a dark slot; before: the general bay of `long-wall.js`.
  - `long-wall-sheets.js`: pilasters' chain drawn anew brick by brick (herringbone, square heads in steps, turquoise edges); lozenge fields of the blind bays navy and turquoise. Both long walls.
- **Tried and dropped:** three steps before the door: our lane and the hall's floor lie level there.
- **Sources:** none new; the photos were listed on 28 Dec (series hel2022).
- **Checked:** by day and night from the lane, near, and at phone size; the wall stays shut and the lane walkable (squares of 0.25 m along 16 m); from inside, the great hall's doors and small window stand in the same bays. No console errors. Frame time not measured apart.
- **Reviewed by:** one judge with the photos, not told which was new: realism 3 → 4, accuracy 2.5 → 6, the new one «clearly» nearer.
- **Left:** the entrance's jambs, larger star tile of two kinds, upright lattice in the blind bays, the door's depth and steps (NOTES P29-63); the bays on the entrance's north side and the whole east wall, which most likely have the same order; the ready-made sheets for phones have to be cooked again.

## 2026-12-29 02:06: pass 29, the west long wall gets its first piece of writing: the basmala and sura 109
- **Why:** the bands of the halls' long walls carried no word at all (inventory row 78, README "Known gaps"), because only a photo of 720 pixels was known. Four near photos of September 2022 show one whole piece of the west wall, letters 35 to 70 pixels high.
- **Changed:**
  - New `long-west-band.js`: the panel between the joint and the middle entrance, with its text (`letters/long-west-kafirun`, 157 outlines), flowered ends, gold line and border after the photos. Before: a violet field with tendrils and no letters.
  - `long-wall.js`: this panel is 10.15 m long and the one south of it 13.13 m (before 11.7 and 11.7), because the joint does not stand half way; all bands of both long walls are 1.02 m high (before 0.88), their ledge 0.12 m lower.
- **Tried and dropped:** keeping our panel of 11.7 x 0.88 m: the letters would have been drawn out by a third.
- **Sources:** none new; the four photos were listed on 28 Dec (series hel2022), two of them now have a row under their own name for the About text.
- **Checked:** words by machine against the Quran's text (no wrong verse); by day from the lane, near at both ends, and by night from the lane. No console errors. Phone and frame time not looked at apart (one sheet and one band more).
- **Reviewed by:** two readers. The first was not told the text and read it whole, sura and closing formula in the right order, but named torn and clotted letters; the second had the photo beside it: no word missing or added, «faithful after these mends». About forty mends followed, each looked at on the enlarged photo. The mended drawing was looked at by the builder alone.
- **Left:** the order of the bays below the panel (NOTES P29-56); the other pieces of both walls (9:71 to 73, suras 91, 95 and 99, 24:35) and the panels over the entrances; the ready-made sheets for phones have to be cooked again.

## 2026-12-29 01:40: pass 29, the west wing's two broad panels bear their words: suras 114 and 109
- **Why:** both fields over the windows of the west wing's broad bay stood bare although a visitor beside the shrine sees them from 10 m (plan item 16, inventory row 70). The drawings of pass 25 had been kept out because letters and dots were missing in them; since then a near day photo of September 2022 was found (52451501054).
- **Changed:**
  - Two fields of 2.31 x 0.58 m with the basmala and sura 114 above and sura 109 below, each in its own lobed outline with a gold line, in `hall-wing.js` and hung by `hall.js`; before: a bare violet field 2.14 m broad.
  - Letters drawn anew (`letters/south-109`, `south-114`: .draw, .js, .far.js, mends): 103 and 109 closed outlines. They replace the two drawings of pass 25.
  - The wing's lettered fields and the ground of its band go from violet (#2b2670) to the cobalt navy of the side face they run into (#12229a), which is their colour on the photo of 2022; the bare fields of the narrow bay and of the east wing too.
- **Tried and dropped:** mending the strokes of pass 25 by hand (their crowded parts had been guessed wrongly in places); tracing the plain mean of the photos (strokes ran together). Taking back each photo's blur before adding them up parted them.
- **Sources:** none new; the photo 52451501054 got a row under its own name, so that the About text can cite it (its address was listed before). It and the other three used (os2282, os0133, os0127) were listed before. A larger copy of 52451501054 was looked for on its page: none is offered.
- **Checked:** words by machine against the Quran's text (`check-texts.mjs`: no wrong verse); views of the wing by day and night, near, and at phone size, no console errors. Not measured apart: frame time (two flat fields and two gold rims more).
- **Reviewed by:** three readers one after another. The first, who was not told the text and saw no photo, named both suras but passed neither: only few words were certain to them in the crowded storeys. The next two compared the drawing with the photos stroke by stroke: no word missing in either sura, «faithful after these mends» for both; their mends were made (cut uprights, clotted ains, a false dot in «دين», the crossing arms of «لا»). The mended drawing itself was looked at by the builder alone.
- **Left:** single letters in the crowded middle of sura 114 that no photo parts surely; the narrow bay's panels (112 read in part, 113 only by order); the east wing's panels; the ready-made sheets for phones have to be cooked again.

## 2026-12-29 01:14: pass 29, lists of hidden things made again; the setts in the square looked into and left
- **Why:** the finial and the picture wall, new tonight, stood in none of the lists that say what no eye in a room can see, so they were drawn from every room. The About writer had also pointed to setts in the square where we have slabs.
- **Changed:** `unseen.js` alone, made in two rounds for 1597 meshes. Nothing in the look.
- **Tried and dropped:** laying the setts now. The camera of the picture of March 2025 was solved (it stands at x 8.6, z 71) and puts them in a lane beside a fenced lawn; the satellite picture has a raised bed on the same spot. The two show different years or one lies wrong, and one picture does not say how far the setts reach (NOTES P29-43, P29-44).
- **Sources:** none new; os1355 (dh-tower-day) and the zoom 20 satellite picture were listed before.
- **Checked:** 10 random eyes in every room and court, with and without the lists: 17 pixels at worst. No new pictures by day, night or phone, since nothing visible changed.
- **Reviewed by:** none
- **Left:** the square's south-east (setts, lawn with its white fence, pines) needs a second dated picture before it is rebuilt.

## 2026-12-29 00:44: pass 29, the tall picture wall beside the clock tower; the tomb's arms measured again and left
- **Why:** the finished search on the clock tower (28 Dec 2026) found a thing nearly 9 m tall that stands in the opening view beside the tower on every dated picture from March 2017 to January 2026 and was in none of our lists. The About writer's list also called the tomb's arms half a metre too narrow (4.0 against 4.5 m): a difference of that size has to be mended or disproved.
- **Changed:**
  - New `picture-wall.js` (hooked in `buildings.js`): 3.75 m broad, foot 6.4 m and top 15.2 m over the ground, cloth with a border of blue flower tiles, the heading of January 2026 in two lines, ridged blue sheet over it, steel tubes and stays behind. Before: empty sky.
  - Tomb: nothing changed. A second measurement (int2015-1 from its own camera, laid beside the scene) gives 3.85 to 4.2 m, so the 4.0 m stays; NOTES P29-39 says how.
- **Tried and dropped:** the portraits on the cloth are left out on purpose, a plain field stands there; a typeface for the heading (the photo is sharp enough to trace).
- **Sources:** none new; os1986, os1355 (dh-tower-day), c2017-3, os0124 and the book of 2025 were listed before. The search's rows came with the entry of 28 Dec.
- **Checked:** beside os1986 and os1355; opening view by day and night, from the square and from the court. The wall stands on a roof nobody can walk on. Phone: the wall from the square by day. The hidden-mesh lists do not know the new meshes yet, so they are always drawn (3 draws).
- **Reviewed by:** a blind reader, for the heading only: both lines read right, no letter wrong; after it only the outline over the heading was shortened, because the reader found it touching the madda. No judge asked for the look.
- **Left:** finer slats of the tower's top room, the brick house's bond and the opening under its doors (same search); the rough setts in the square's south.

## 2026-12-29 00:15: pass 29, the phone's ready-made sheets made again
- **Why:** the two steps before (side faces, flag, drum) draw some sheets otherwise than the ready-made ones phones fetch; until they are made again every phone draws all sheets itself, which costs the first visit many seconds.
- **Changed:** 282 of 365 sheets made anew with `tools/cook.mjs` (branch `cooked`, `src/cooked/checked.json`); nothing in the look.
- **Tried and dropped:** nothing else tried.
- **Sources:** none new, not searched (speed only)
- **Checked:** phone view from the new sheets: opening by day, west face by day, dome's tip by night (this also is the look at the phone the entry before left open); no console errors. Time to the first picture on a real phone not measured.
- **Reviewed by:** none
- **Left:** the scene's textures, heap and shaders are still over the phone's budget (468 MB, 747 MB, 239 at the measurement of 26 Dec).

## 2026-12-29 00:05: pass 29, the dome's finial, its flag with the whole line, the counts of drum and cornice
- **Why:** on the owner's screenshot of the live scene (28 Dec 2026) a green ball hung in the air beside the finial, the flag's sign was thick and its line stopped after three words. Compared with the photos more was wrong: four golden balls instead of three of steel, no bowl, and a green iron gallery round the tip that has been gone since 2017. A search finished tonight (dome) brought the shrine's own picture os1801, on which the flag's line can be read, and counted 28 panels round the drum where we had 30.
- **Changed:**
  - New `finial.js` (taken out of `dome.js`): brass cone, steel stem, three steel balls 0.40, 0.36 and 0.28 m across (before: four of brass, 0.48 to 0.24 m), over them a steel bowl turned down, 0.58 m across, on four thin wires, with a lamp in it that lights its inside green by night (bl01). The gallery and the loose lamp ball are out; the lamp's halo (`roofline.js`) sits in the bowl and is 1.2 m wide instead of 2.2.
  - Flag (`flags.js`, `sign-letters.js`): 2.3 x 1.75 → 2.4 x 1.9 m, dark satin green, light sleeve at the pole; the sign drawn anew with slender strokes after the lectern's (eitaa-4635-1); the line «السلام علیک یا سید» → whole, «السلام علیک یا سید علاءالدین حسین ابن موسی الکاظم», in the hand of the roof's greeting.
  - Drum (`drum-sheet.js`): 30 → 28 panels of roses, 0.94 → 1.03 m apart, each panel 9 % broader. Cornice (`dome.js`): 112 → 100 units.
- **Tried and dropped:** plain grey steel without reflections (the balls came out black); the scale from eitaa-5104-1 alone (only the dome's top is on it, the camera could not be solved surely).
- **Sources:** 6 new rows as the check counts them (os0400, os1798, os1801, eitaa-4635-1, hel-52451263096 and the dome's search); nine more lines from that search, most of them for pictures already listed.
- **Checked:** beside os1801, eitaa-5104-1, hel-52451263096 by day and bl01 by night, from two places in the court and in the opening view; the two measurements of the finial agree within 0.1 m; the greeting's letters are the ones on the roof, read blind in pass 12, and were not read again on the cloth. Culling at 4 random eyes in eight places outside and in the tomb: 10 pixels at worst. The phone was looked at after the publish.
- **Reviewed by:** none (the mending follows measured pictures; no judge asked)
- **Left:** «ین حس» of the flag's line lies in a fold on the photo and is filled from the roof; the broken tiles with a hole at the foot of the flag's pole (January 2025) and the green light on the dome's tip by night (bl01) are not built; new meshes stand in no list of hidden things until the lists are made again, so they are always drawn.

## 2026-12-28 23:50: pass 29, both side faces after near pictures: own plan, tile fields, upper bays, twelve names
- **Why:** laid beside the near pictures of September 2022 the side faces were the weakest thing a visitor stands before: grey violet, blurred (143 pixels a metre), with motifs that are not on the wall; a judge gave the live ones 4.5 for realism and 4 for accuracy. A picture of May 2020 (west-face-flat-rep05), found again in our own folder, shows the whole west face straight on: it proved that the west face is not the east one mirrored, as we had built it. This came before the other open points of the plan's items 16 and 19 because one drawing mends both faces at once.
- **Changed:**
  - Plan (`plan.js`, `sides.js`, `sitemap.js`): the blind panel beside the minaret 2.85 m on both sides → 2.65 m in the east, 1.8 m in the west; side iwans' opening 5.36 → 5.82 m, tip 10.08 → 10.0 m; broad pier strips 0.78 to 1.0 → 0.94 m, each with nine medallions, white and straw by turns (before eleven, half of them gilt).
  - Tile (`sheet-side.js`, new `side-motifs.js`, `side-bunch.js`): every field drawn anew at 300 pixels a metre, each design once on one sheet and laid where it stands, so the sheet needs no more memory than before; colours cobalt, white, straw, turquoise, pink and orange instead of violet; the band's ground in cobalt.
  - Upper bays (new `side-vault.js`): plain dotted vault over a painted back wall → niche under half a net vault, half a star with kites and tall petals, black and white cords on the ribs.
  - West face (new `side-shields.js`): twelve blue shields over the arches with "O" and a name of God each, drawn stroke by stroke; before, plain. The east face's shields stay plain.
  - `unseen.js`: lists of hidden meshes made again for the new parts.
- **Tried and dropped:** the first vault of the upper bays (long blades, muddled crown: the judge's first fault) was drawn anew; one large sheet for the whole face at 300 pixels a metre would have cost several times the memory.
- **Sources:** 37 new rows as the check counts them (pictures named nowhere in the lists before; more lines were added for pictures named there only in a group). For this step three (west-face-flat-rep05, hel-52450745617, hel-52451265231); 44 rows from finished searches (clock tower, square, court, tomb, pier halls), not built from yet; 16 rows for pictures our notes already used but the list did not name, and four addresses that were missing (dh-mirror-near, dh-pierhall-1, -5, -8), found by comparing the pictures.
- **Checked:** beside hel-52451237391, hel-52450714412 and west-face-flat-rep05; both faces by day, the west one by night, opening view day and night, desktop and phone, no console errors. Flood fill along both sides and through the iwans to the tomb: the same named places reached as on the live page, about 50 cells of 12.5 cm more where the iwans are broader. Culling at random eyes in every room 22 pixels at worst. 86 map jumps run on the build before the last mends (23:19), none off. Frame time was not measured on a calm machine.
- **Reviewed by:** one bare judge who was not told which is which: new 6/6.5 and 6/6 (a second look 6/7 and 6/6.5), live 4.5/4 in both pairs. His faults on vault, shields, strips and corners were mended after it; the mended state has had no judge. The twelve names were read by two blind readers, both the same; "Rahim" with less certainty.
- **Left:** the third small panel of the west face (44:42) and the east face's shields, which no picture shows surely enough; brick frames a little too grey and coarse beside hel-52450714412; the depth of the upper bays is ours; the cooked sheets are made again right after this publish, until then phones draw them themselves.

## 2026-12-28 22:55: pass 29, the About text after its outside reader
- **Why:** an independent reader opened the sources of ten claims of the About page taken at random (28 Dec 2026): five hold, five hold in part, one of them with a plain error of fact (a photo of 29 March 2026 dated to 1404, it is 1405). The page also still said that 5.3 m of the west band are plain, though they are drawn since 2b7eb2db. The About writer had besides listed faults in our notes and source rows.
- **Changed** (text only, nothing in the scene):
  - `about.js`: the Persian years of the two west wall photos; the western long wall is now called inferred; the standing boards were legible in part, not "not legible"; the front's panels: only their Quran verses were compared with Tanzil, and that is a document, not a photo; the clock's photo is dated by its post; three of the tent's four sheets, not "the banners". The west face's writing told as it stands now, with the panel still missing.
  - `NOTES.md`: the clock tower is faced with stone slabs, not render; the mirror work's year 1309 is open (solar by one source only, 1325 lunar by a half-verse); sura 76 is reported inside the drum; the west face's rows of pass 29 have a heading of their own.
  - `SOURCES.md`: two addresses put right (the city's guide, the Quran news agency); six pictures of the west face of 2022 have rows of their own.
- **Tried and dropped:** nothing else tried.
- **Sources:** 6 new rows (hel-52451232011, -52451505729, -52450714412, -52450716077, -52451237391, -52451237926), known as a series before; two addresses mended; no new search.
- **Checked:** check-about finds no fault; the six pictures were opened again. The claims mended were not read again by the outside reader.
- **Reviewed by:** the outside reader's result, ten claims (kept beside the working folder)
- **Left:** source rows without an address (dh-mirror-near, three of the pier halls' pictures, some of the news agency's), told by the About writer; the other claims have had no second reader.

## 2026-12-28: pass 29, the west face's writing: the long band whole, two of the three small panels
- **Changed:** the long band under the eave of the west face is now one drawing of 17.8 m, basmala and sura 62 from its beginning to the first words of verse 9, traced after near pictures of 2022. Before, 5.3 m in the middle were plain and the piece beside the minaret stood wrong in places. Its north end has the lobed rim of the original.
- **New:** the small panels over the lower bays: 30:17 beside the minaret, 44:51-52 in the next bay, each with its own gold rim.
- **Checked:** machine check of the words; three blind readings of the band, two of the panels. The last found no word that reads as another; in the close-set pieces of the band 16 of 42 words were not certain to the reader. Looked at by day and night, and on the phone by day. No bare judge beside the photo this time.
- **Done differently:** many small pictures laid over each other and the ink's middle lines followed by the machine, then mended by hand; what the pen leaves out (teeth, small signs) is taken from the ink's edge.
- **Sources:** 91 new or changed rows from the searchers of 28 December (published measures, museum, mosque, halls, streets, zarih, tomb, east court, texts). The band and panels themselves rest on the 2022 pictures (films/full/hel2022); the other rows are not used in the scene yet.
- **Left:** the third panel (44:42) is drawn but not sure enough, plain till then; the twelve shields; the bay beside the minaret is squeezed (NOTES P29-21).

## 2026-12-28: the About page, seventh step: the side faces and the halls from outside, roof and stairs, streets
- **Changed** (text only, nothing in the scene): the last three parts. Every built area of the site map has its part now; the old lists keep only what belongs to the whole place, with citations.
- **Mended:** the old list said that the west face's sura al-Jumu'a was drawn from verse 6 on; since pass 25 it is the first words of verse 1 and verse 5 onwards.
- **Put back:** gaps that would have been lost with the old lists: the lettering over and beside the gilt door, the great iwan's band, the golden line of the office signs. The violet panels over the halls' windows are called unread, not illegible: their letters are clear on os2282.
- **Checked:** the citations by machine; about twenty of the pictures cited were opened again, not all. No second reader yet.
- **Sources:** none new, not searched; about twenty of the listed pictures were looked at again.
- **Left:** an independent reader for ten claims at random; the texts and pictures named in each part as missing.

## 2026-12-28: the About page, sixth step: the court, the things of the square, the east court with the tent and the water coolers
- **Changed** (text only, nothing in the scene): three new parts. What a person who knows the place told on 23 and 24 December 2026 (the two water coolers, name and size of the tent) is cited as told, everything else by photo or satellite picture. Three entries left the old lists.
- **Mended:** the fifth step said that the band round the mosque's prayer niche was unread. It was read in pass 25 (2:255 to 257, its end letter by letter, the rest recognised), and its last metre stands in the scene.
- **Checked:** the citations by machine (no fault in the new parts); the pictures cited were opened again. No second reader yet.
- **Sources:** none new, not searched; about thirty of the listed pictures were looked at again.
- **Left:** the side faces and long walls, roof, streets, and the citations of what is left in the three lists.

## 2026-12-28: the About page, fifth step: the mosque, the Mahmudiyya seminary, library, museum and observatory
- **Changed** (text only, nothing in the scene): three new parts, with what the captions of the short film about the shrine say word by word (the seminary's founder and year, the number of books and manuscripts, the year of the museum and the observatory), sizes, texts, what is inferred, guessed and missing. Three entries left the old lists.
- **Said openly:** the film puts the museum on the upper floor, the scene 1.9 m above the court; not settled.
- **Checked:** the citations by machine (no fault in the new parts); the pictures cited were opened again, four captions read enlarged. No second reader yet.
- **Sources:** none new, not searched; twenty of the listed pictures were looked at again.
- **Left:** court, square, tent and coolers, long walls, streets, and the citations of what is left in the three lists.

## 2026-12-28: the About page, fourth step: side iwans and porticos, the mirrored halls on piers, the great hall, the north hall
- **Changed** (text only, nothing in the scene): four new parts with sizes, texts, what is inferred (among it why the halls lie where they lie), guessed and missing. Seven entries left the old lists.
- **Mended:** the third step said that the permission to enter hangs in the two small frames beside the gilt door; it hangs large on the porch's back wall, right of the iwan, and in the west iwan.
- **Checked:** the citations by machine (no fault in the new parts); the pictures cited were opened again. No second reader yet.
- **Sources:** none new, not searched; twenty-five of the listed pictures were looked at again.
- **Left:** mosque, seminary, court, long walls, museum and library, streets, and the citations of what is left in the three lists.

## 2026-12-28: the About page, third step: the south front with the great iwan, the front porch and the galleries over it
- **Changed** (text only, nothing in the scene): two new parts, the front with the great iwan and the porch with the upper galleries: what stands, built from what, sizes with how sure they are, every text of the front with what is drawn after the original and what is ours, what is inferred, guessed, missing or known to be wrong. Four entries left the old list of what is known.
- **Checked:** the citations by machine (no fault in the new parts); the pictures cited for the look of these parts were opened again. No second reader yet.
- **Sources:** none new, not searched; sixteen of the listed pictures were looked at again.
- **Left:** halls, porticos, mosque, seminary, court, long walls, museum and library, streets, and the citations of the three lists.

## 2026-12-28: the About page, second step: the tomb chamber and the zarih
- **Changed** (text only, nothing in the scene): two new parts, the tomb chamber with its four arms and the two spaces beside the zarih, and the zarih itself: what stands, built from what, sizes with how sure they are, colours, every text and which stretches are ours, what is inferred, guessed and missing. Their sentences left the old lists of known, assumed and missing.
- **Said openly:** the arms are 4.0 m wide in the scene and 4.5 m on the all-round picture; the dome's mirror work and the floor north of the zarih are simpler than the real ones; the inside of the zarih is not built; its gold is too yellow and clean.
- **Checked:** the citations of both parts by machine (no fault in them) and both parts read on the page in both languages; the pictures cited were opened again. No second reader yet.
- **Sources:** none new, not searched; some fifteen of the listed pictures were looked at again. The words of the gift on the zarih's door, with the year 1362, are now in the text.
- **Left:** iwan and porch, halls, mosque, seminary, court, long walls, museum and library, streets, and the citations of the three lists.

## 2026-12-28: the About page as an exact text, first step: history, method, dome, minarets, clock tower, the square's paving
- **Changed** (text only, nothing in the scene): what the place is and its history, how it was measured, the state shown, four parts and seven disputes between sources now carry a citation and a mark (documented, measured by us, inferred, guess) at each claim, with one numbered list of references below. The lists of what is known, assumed and missing are still the old ones and wait for theirs (`cited: false`).
- **Checked:** a reader who did not write it followed 75 of 99 claims; its 23 findings were worked in, and each was then followed to its source once more by a second writer. On that way three more faults were mended: the clock tower is faced with stone slabs, not render (a near photo of February 2026 shows the joints); the city's guide places the band of sura 76 inside round the drum, but says nothing of its lying below the mirror work; the film about the dome does not speak of its metal frame.
- **Sources:** none new; nine texts already listed were opened again on 28 Dec 2026 (two encyclopaedias, two news agencies, the city's guide in the web archive, two articles, Buckingham, the captions of the short film) and some twenty of the pictures cited. Not searched for new ones.
- **Left:** the parts not yet described (zarih, tomb, iwan and porch, halls, mosque, seminary, court, long walls, museum and library, streets), and the citations of the three lists.

## 2026-12-28: pass 29, fifth step: the dome's glazes, the ledge and the cornice under the bulb
- **Changed:** the dome's turquoise, mustard and dark bricks have the tones measured on court2007, duller low on the bulb; the band low on the bulb has its long lozenges with arms, whole-brick steps of white and dark round them and mustard points at both edges; under it the ledge with a thick turquoise roll, twisted cord, chequer and yellow cord; the cornice is built as it is there: yellow and dark panels below, folded facets with plaster kites above (c2015-dome).
- **Checked:** one bare judge, not told which was new: from the court 6.5/7 against 6/6 live, near 6.5/7 against 6/5.5. After it the cornice, the band's steps and the lower cord were built anew for the three faults it named; that last state was looked at by us beside the photo, not judged again. The sheets phones get ready made cooked anew.
- **Sources:** for the dome nothing new: court2007 and c2015-dome, already in SOURCES.md, measured anew. SOURCES.md also gets the searchers' own section of 28 Dec (near pictures of the whole outside, the mosque, the zarih): their rows, not used in the scene yet and not all looked at a second time.
- **Left:** frame time not measured (busy computer); the pattern is still more contrasty than on court2007; the number of cornice units round (112) is inferred.

## 2026-12-28: pass 29, fourth step: the square's paving laid as it really is
- **Changed:** the square before the court no longer has one kind of large slab with three broad stripes: panels of 5.1 m between bands of paler stone, a banded diamond in each, courses of 0.4 to 0.5 m turning with them, buff, grey and rust slabs side by side, open dark joints, streaks and worn patches (nd22, bl07, bl08). One shader for court and square. The court itself is as before.
- **Checked:** one bare judge, not told which was new, beside nd22 and bl08: by day 6.5/7 against 5.5/4 live, by night 6.5/6.5 against 5.5/4; after it the bands were made quieter and their joints finer, as it asked. On a phone 2 draw calls and 0.4 % triangles more at the opening view, no program more. The sheets phones get ready made cooked anew.
- **Sources:** nothing new, not searched; pictures already in SOURCES.md (nd22, bl07, bl08) measured anew.
- **Left:** frame time not measured (busy computer); single slabs run together a little at a distance; which slab lies where is ours.

## 2026-12-28: pass 29, third step: the clock tower to its true measure, the minarets' heads, the dome no longer squat
- **Changed:** the tower measured anew from two photos solved together and one that stands square before it: shaft 4.34 m broad instead of 4.85 and 0.7 m farther east, storeys 3.0 m apart, base as deep as the shaft (was 7.6 m) with what the court sees of it: the servants' office door, a white fret grille, two windows, stone foot, downpipe, dentils and ochre panel; toward the square black ashlar and a pointed window. New: the brick building with its orange iron doors beside it, the cabins' side toward the court. Minarets: capitals of stepped prisms, ribbed bulb on its neck, a darker eave, deeper muqarnas after c2015-minaret.
  Roof's edge and dome, from two photos solved together (bl07, court2007): the eave 0.5 m lower and close over the written band, a wider tin roof behind it, the red writing 0.4 m higher and a little longer on pale posts instead of a dark frame, the eight-sided base 0.3 m and the foot of the bulb 0.35 m lower (tip and widest line stay). A loudspeaker that hung in the air over the roof is back on its gallery rail.
- **Not built, on purpose:** the lettered board on the base: five different ones on older photos, gone on those of January and December 2026.
- **Checked:** one bare judge a slice, not told which was new, beside bl07 and one more photo each: tower 6.5/7.5 and 6.5/7 against 6/5 and 5.5/5 live; dome and roof 7.5/8 and 7.5/8 against 6/5 and 6/5. The list of what is hidden from where made anew in two rounds (its tool now waits for every part: on a busy computer it had left 660 of 1573 out); culling against everything drawn: at most 18 pixels but for two meshes (604 and 177), now always drawn. 86 jumps on target; tower base, shaft, court and square walkable. Day and night, desktop and phone. Frame time not measured: too many others on the computer; triangles at the opening view on a phone 4 % more.
- **Mended on the way:** the first list of this step would have cost phones 78 draw calls at the opening view; it was never published.
- **Sources:** four pictures of the tower added to SOURCES.md (os0124, os0129, os1986, eitaa-5558-1); the dome from pictures already there.
- **Left:** the base's west side and roof are on no near photo; the turquoise ledge under the bulb is weaker than on the photos.

## 2026-12-27: the drawn sheets come ready made on phones, the picture the same
- **Changed** (shared code only: `src/cooked/`, `tools/cook/`): phones that read ASTC get the painted sheets (tiles, carpets, inscriptions) ready made instead of drawing them, for everybody and not only with `?cook=1`: 0.6 MB before the first picture, the larger levels as they are seen. `?cook=0` draws, as do desktops, phones told to save data and any phone when a file does not come.
- **Safe:** each build compares a mark of the drawing code with the one the sheets were checked against; if it differs phones draw for themselves until `node tools/cook.mjs alaeddin-hossein-shrine <dist> --check` has drawn all once and found them the same.
- **Checked:** phone, live (drawn) against ready made, 9 views by day and 9 by night: the same but for the clouds and the noise of compression. Nothing new was built, so no review.
- **Measured** (phone emulated), before and after: walking 25 to 39 pictures a second, after a jump 19 to 37, sheets in memory 487 to 298 MB, no more reading from the card (1.9 s); first picture, by turns, 23 to 18 s on a busy computer.
- **Left:** the figures on a real phone.

## 2026-12-27: 60 MB less on the card, the picture the same
- **Changed** (shared code only): the room drawn for the glass of the mirror panels (six painted sheets) is let go 20 s after its pictures have been taken (`src/lib/shrine/mirror-room.js`); and sheets that were let go while their canvas had been emptied are now really deleted (`src/fit/pictures.js`).
- **Measured** (phone emulated, a tour of ten places): 398 to 338 MB of sheets at its end. Most at once hardly changes (412-490 MB, limit 256).
- **Checked:** the south arm, where the panel hangs, and the tomb, day and night on the phone, live against new: the same. Nothing new was built, so no review.
- **Left:** 5 of 17 points kept in this run (6 before; the pace after a jump and reading from the card swing from run to run). What only the scene's own files can mend is with its session.

## 2026-12-27: the first picture sooner on a phone, the picture the same
- **Changed** (shared code, `src/who-is-seen.js`; no file of the scene): the shaders of things hidden behind others altogether come after the first picture. First picture 15.9 to 12.8 s (phone emulated, two runs each by turns), 104 to 96 shaders.
- **Checked:** the first pictures old against new, day and night: the same but for what moves. Nothing new was built, so no review.
- **Left:** see docs/PERFORMANCE.md, the table.

## 2026-12-26: ready-made sheets for phones, on trial behind `?cook=1` (shared work, `src/cooked/README.md`)
- **Nothing changes without `?cook=1`.** With it, on a phone that reads ASTC, 257 drawn sheets come ready made: small levels first (0.6 MB), larger ones by their size on the screen, at most 64 MB; near a wall the scene's own drawing takes over.
- **Pictures:** 13 pairs, day and night, at 0.5, 3 and 15 m, three blind judges: never worse than today's phone picture, better in five pairs. Desktop: the same as before within the scene's own noise.
- **Weight** (`tools/phone-weight.mjs`, slowed 6 times, no parallel compiling, busy machine, two runs each; live, then ready made): pictures on the card 441-455 MB, then 279-290 MB; sent 4.2-4.4 MB, then 9.2-10.3 MB; first picture at 1.5 Mbit/s 52 and 57 s, then 48 and 48 s; at 10 Mbit/s 33 and 34 s, then 24 and 27 s. The first step after the button is not sooner here (4.7-8.0 s, then 6.1-7.7 s): it does not wait for sheets any more since pass 29. Only a real phone can tell.
- **How to try:** `/phone/`, this shrine, the lowest button («همان صحنه با نقش‌های آماده»), and the ordinary one beside it.
- **Left:** a drawing changed after the cooking stays old with `?cook=1` until it is cooked again. The pack's large file (97 MB) is close to the 100 MB one file may have: split it before more sheets go in. It becomes the default only if the first step on the owner's phone falls by a third or more.

## 2026-12-26: pass 29, second step: the late parts in finer slices
- The tomb, the great hall, the city, the cars and the trees, and the slowest beaten sheets (gilt doors, their pointed fields, the zarih's blue bands) are built slice by slice (`slices.js`); each was one stop before.
- **On a phone page, slowed four times:** walking while the rest is built 7 to 8 pictures a second before, 15 to 17 now; longest stop 2.6 to 2.8 s before, 1.65 to 1.75 s now; first step 6.8 to 7.6 s.
- **Checked:** every shape equal to the former by its numbers; nine spots by day and night equal; 85 jumps; the walk over all floors.
- **Left:** three slices of about 0.27 s on the Mac come from shared drawing (the drawn mirror panel, the marble sheet) and from the letters of the zarih's south band.

## 2026-12-26: pass 29, first step: the first step into the shrine no longer waits for all of it
- **Reviewed by:** the review after pass 28 opened the pass (`reviews/2026-12-26-scores-after-pass28.md`, 32 parts). Nothing in this step changes a picture, so no judges: 26 views, day and night, laid over the old ones (only birds and clouds differ).
- **What changed:** "Explore" used to build all 24 late parts (halls, tomb, seminary, library, roofs, streets, cars ...) before one could move. Now it waits for the ground one stands on, the walls within reach and what the eye sees first; the rest is built nearest first, a slice in each picture (`arrive.js`). A jump on the map builds its target first and lands when that stands.
- **Nobody walks through a wall that is late:** ground whose part is not built yet is shut; it opens in the same moment as the part is seen.
- **First step after the button**, phone page, processor slowed six times, no shaders in the background: 41.6 s before, 6.9 to 9.2 s now (own part and the shared near patch together); by `tools/phone-weight.mjs` (slowed four times, busy machine) 36.2 s on the live page, 8.1 s now. Stops on the way in: 144 before, 39 now; longest 1951 ms before, 627 ms now. Bytes fetched after the button: 0.07 MB before, 0.14 MB now; on a line of 400 kbit/s the step comes after 9.2 s.
- **The price:** for the first half minute the rest is built while one walks: 8 pictures a second instead of 32 in that stretch, single stops up to 2.8 s with the processor slowed four times.
- **Checked:** the walk over all three floors, 2.3 million squares, equal to the old one square by square; parts held back on purpose (tomb, seminary, rooms, stairs, library, streets, porticos, halls, gate, car parks, shops): no free square in any of them; 85 jumps of the map, all on target, also at a slowed processor in both orders; random eyes with and without culling (worst 33 of a million points); console by day and night, desktop and phone.
- **Left:** the largest single slices (drawn sheets of the west iwan, tomb, yard trees, hall) cut finer.

## 2026-12-26: pass 28: the porch near by, brick and cut mosaic, the porticos' panels, the seminary's corners
- **Reviewed by:** the review after pass 27 opened the pass (`reviews/2026-12-25-scores-after-pass27.md`, 32 parts); two judges who did not know which was new, eight pairs beside photos, then two more on four pairs after the repairs: new nearer in all twelve, all judges (`reviews/2026-12-25-pass28-judged.md`).
- **Porch and great iwan:** stone foot with slabs, coping and a course of bricks on end over it (`dado.js`); it was a blank grey sheet. Brick by brick: own tone, grain, pits, uneven turquoise joint (`brick-face.js`); the "flat yellow stripes" came from a sheet stretched so far that a brick had 8 points across.
- **Cut mosaic:** every piece its own tone, a fine seam round each, on the front's and galleries' star tiles (`tile-pieces.js`).
- **Great iwan's back wall:** star net corrected after the judges: the five-sided fields were filled a third too large and brown, the white kites hidden; now five yellow pieces round a rose heart (dh-gold-door).
- **Side porticos:** the great panels drawn again after bl14 and ls27: flowers a fifth smaller and closer on thinner stems, bluer ground, a white three-cornered palmette under the disc, a slim plum one over it, white clouds in the lower corners, a frame of small S-shaped clouds; over the stone a course of bricks on end and the turquoise slip.
- **Seminary:** both cut corners rebuilt after three photos: three-lobed plaster rim, round-topped opening. The south-east one stays closed with brick, as on the newest photo (May 2025); the review took an older photo for today's state. Stray yellow arches before the piers removed; brick less yellow. **Mosque:** brick less yellow, spandrels darker with finer scrolls.
- **Review's black night frames** (`front-2-night`, `minarets-1-night`): taken four times again with the same build, right each time; the computer had run out of memory and drawn sheets came back empty. Not a fault of the scene.
- **Lightness, nothing heavier on a phone** (old and new in turn): draws standing 351 and 351, triangles 972 and 969 thousand, textures 515 and 515 MB, buffers 176 and 171 MB, programs 258 and 258. First picture with the processor slowed four times: 9.4 s old, 9.3 s new, mean of five each. The first draft took 0.8 s longer: the mosaic pass had to fetch every sheet back from the graphics card; phones keep the sheets without it, as before, and the stone's clouds are worked out for every fourth point.
- **Checked:** day and night, desktop and phone, console, 85 jumps of the map, the walk over all floors, random eyes with and without culling (worst 200 of a million points: the west iwan's yellow tile from the strip behind the building; not from this pass's parts, left for the next making of the lists).
- **Left:** porticos' stone too smooth and beige; coping on the porch's right-hand piers; iwan's turquoise border and marble veins; a small square Kufic name over the seminary's corner openings (not legible yet); mirror glass still grainy; museum's objects; the letters of the long walls and the west face (no near photo).

## 2026-12-25: pass 27, second step: finer glitter in the tomb, a calmer hall by night
- After the judge of the first step: the tomb's glass keeps more of the single pane and its darks are deeper (int2015-1, bl12); the great hall's green light by night a quarter weaker (dh-hall-bays). Looked at by the builder beside the frames before, day and night; no judge for so small a step.
- **Upper galleries' turquoise rosettes** (called too large in the review): 0.28 m across as measured on dh-front-low at 322 px a metre; right as they are, the score spot stands close to them with a wide lens.
- **Treasury:** nothing new; the hanging capital would need an independent 6 / 6 from near first, it stands in `/parts/`.
- **Left:** as in the first step.

## 2026-12-25: pass 27, first step: the great hall overhead, the tomb's dome, the pier halls' ceilings
- **Reviewed by:** the review after pass 26 opened the pass (`reviews/2026-12-25-scores-after-pass26.md`, 32 parts); one judge who did not know which was new, eight spots beside photos: new preferred in six, equal in two (`reviews/2026-12-25-pass27-judged.md`).
- **Great hall:** the 50 hanging capitals built again after int2015-2 enlarged: gilt-framed rim of squares, clusters of clear six-sided glass columns stepping in and down, second rim at the foot, grille. Webs between the ribs carry the real net of squares, each cut its own way, unrolled from their capital; ribs with rows of stars; domes with their own star net (`hall-capital.js`).
- **Tomb:** the dome over the chamber was nearly black from below; it is lit and green now and its star drawing can be read; upper walls less bottle green; vaults' cut panes differ in tone (dh-tomb-up, bl12).
- **Pier halls:** the middle ceiling's ground is pale silver instead of black, its border a chain of flowers instead of a pink frame, its outer medallions lying lozenges (dh-hall-two); lace beams lighter.
- **Glass:** the cut drawing now weighs more than the single pane (`read`), a facet can have a tone of its own (`vary`).
- **Lightness, nothing heavier:** triangles drawn on a phone: great hall 336 to 304 thousand, tomb 123 to 106 (the laid carpets needed only a third of theirs). What differs between glasses is written as numbers: programs in explore mode 243 to 237. Weighed old and new in turn, busy machine: draws 351 and 351, textures 473 to 514 MB before, 470 to 477 after, buffers 163 and 164 MB before, 162 and 175 after; times too noisy to compare.
- **Checked:** day and night, console, 85 jumps of the map, random eyes with and without culling (worst 118 of a million points, a porch carpet, put right).
- **Not legible:** the long walls' band (tried again: Commons search refused as busy, two web searches, a press album of 22 pictures, irantarh-2 enlarged: 21 px high). A near photo of the halls' long outer wall is needed.
- **Left:** tomb's lower walls (no gain this time); hall's arches still coarse, night too green; court's 351 draws, textures, the long stop while the page opens.

## 2026-12-25: pass 26, fifth step: the zarih's silver posts, enamels and stone ledge
- **Reviewed by:** one judge who did not know which was new, four spots beside bl17 and rf00: the new one preferred in all four; 5.0 / 4.8 before, 5.8 / 6.0 after (realism / accuracy; `reviews/2026-12-25-pass26-zarih-judged.md`).
- **Posts:** a stem in close scrolls out of a fluted vase on a shell, a flower of pointed petals in every bend, leaves in the gaps, beads up both edges, warm old silver (bl17); before, one thin vine on a near-black strip.
- **Door:** enamels grey-blue instead of near-black, the small ones pointed; its gold less dark in the hollows. **Ledge** under the grilles: brown veined stone instead of flat grey.
- **Treasury:** pictures of the zarih, the muqarnas and the chandelier taken again. The curtain's new picture came out paler than the curtain is in the scene, so its old one stays.
- **Left:** gold too yellow and clean; the enamels' letters finer and more silvery on the photo; lattice; the mirrors round the zarih without the green gleam.

## 2026-12-25: pass 26, fourth step: 79 MB fewer shapes on the graphics card, no picture changed
- **Shapes of the parts** (counted in the page, phone, all parts built): 266.6 MB before, 187.7 after.
- **How:** everything merged by material was kept corner by corner, 5.8 million corners. `knit()` and `tight()` in `kit.js` draw a corner once where place, normal and uv agree to the last bit; normals take 16 bits; the mirror facets no longer carry a column of zeros.
- **Proof:** by day sixteen places before and after: beyond clouds, birds and leaves at most 0.02 % of points differ by more than 2 of 255; from the air by night only birds (and a fraction of a point where the eye was still settling). The walk (flood fill, every floor) reaches the same cells.
- **Caught on the way:** the houses' squares are cut out of one shape corner by corner; knitted before that cut they fell to pieces by night from the air. They are knitted after it.
- **Not measured:** times; the machine was at a load of 45 to 60.

## 2026-12-25: pass 26, third step: a third less script on a phone while walking, no picture changed
- **Found by a profile:** the parts hold some 2350 objects and not one of them ever moves by its own matrix (people, birds, cloth and leaves move in shaders and lists), yet all were gone over for every picture: a quarter to a third of the script.
- **How:** each part keeps its places once they are worked out (`stiller()` in `idle.js`); a text that is fetched later wakes its part, and one part a picture is gone over anyway, in turn.
- **Script a frame** (`tools/phone-weight.mjs`, slowed processor, old and new in turn): walking 18.4 to 10.7 ms, turning 19.5 to 12.3, after jumps 21.1 to 13.1, standing 28.6 to 22.2 (an earlier pair is left out: the old build lost its graphics context in it). By spot, two runs each in turn: hall 19 and 21 to 12 and 13 ms, east court 21 and 35 to 11 and 15, tomb 17 and 24 to 8 and 15; set view and court show no gain above the noise of a busy machine.
- **Proof:** every object's place compared with one worked out afresh, eight spots, day and night: none wrong. The same picture before and after by day at six places (0.02 % of points differ by more than 2 of 255, birds and clouds). By night twelve places were compared with the dropped sorting (below) still in: beyond clouds and birds only its two strips differed.
- **Tried and dropped:** drawing program after program instead of material after material: no gain to be measured, and two mirror strips that lie on one another changed places.
- **Left:** the court (351 draws, 0.97 M triangles); textures and buffers; the long stop while the page opens (both in the shared worker's next publish).

## 2026-12-25: pass 26, second step: only what lies in sight is drawn; rooms keep their own light; the zarih's cornice, the porticos' cable
- **Reviewed by:** one judge who did not know which was new, five places old against new: the new one preferred in all five; 4.2 / 5.2 before, 4.7 / 6.0 after (realism / accuracy; `reviews/2026-12-25-pass26-second-judged.md`).
- **Drawn on a phone's view, before and after** (draws / thousand triangles): set view 316/784, 278/804; start of the walk 458/1379, 358/1120; square 413/1153, 317/955; court 457/1784, 377/1729; tomb 255/713, 176/562; great hall 187/1032, 165/915; east court 218/766, 149/546; street 535/1519, 375/1317.
- **Script a frame** (`tools/phone-weight.mjs`, slowed processor, two runs each in turn, busy machine): walking 25.6 and 29.9 ms before, 22.8 and 26.8 after; standing 38.7 and 37.9 before, 37.3 and 43.9 after: **no gain while standing**. Going in 27.6 and 34.0 s before, 27.9 and 31.8 after. Textures 886 to 935 MB before, 871 to 909 after. The longest stop while the page opens (8 to 9 s) is as it was: `build()` now runs in slices, but only the coming shared engine makes use of them.
- **How:** the unseen lists know eight directions round the eye, in cells cut finer, with people's groups in them (`cull.js`, `make-unseen.mjs`); judged by the camera of the very picture drawn (`scene.onBeforeRender`); empty shadow sets only in frames that draw the shadow map; both minaret shafts one mesh. Proof: 135 cells with 8 eyes each; what it missed (thin gratings, the tent, up to 844 of a million pixels) is always drawn now, after which the eastern cells miss 16 pixels at most. By night twelve places are as before but for people, cars and the porticos.
- **Rooms by the evening** (`indoors.js`): the sky's colour of the hour dyed the rooms as well: from about 16:30 silver was brown and white shirts orange inside the shrine. Only a fifth of it gets in now.
- **Zarih:** its cornice is a full round swelling (bl17, rf00) instead of a dark slanted board; gold paler and less orange, the silver plinth grey, a faint light from the mirrors in the hollows.
- **Porticos** (ls27, bl14): a twisted cable round the doorway, plain turquoise edging on the other arches, scrolls about twice as dense, swirls in the clouds.
- **Left:** script while standing; textures and buffers over the phone budget (shared compression to come); the zarih's posts are too dark and its door enamels too dark a blue; mirrors round it too dark, without the photo's green gleam; portico tile without glaze.

## 2026-12-25: pass 26, first step: lighter on a phone; minarets, the porch's doors, the orange tree
- **Reviewed by:** two judges who did not know which was new, twelve places live against new: 4.69 / 5.90 before, 5.04 / 6.25 after (realism / accuracy; `reviews/2026-12-25-pass26-judged.md`, the minarets a second time: from near and by night better, from the court beside a photo at dusk the old one still preferred).
- **Phone, before and after** (`tools/phone-weight.mjs`, slowed processor, busy machine, two runs each in turn):
  | | before | after |
  |---|---|---|
  | from "explore" to the first step | 60 and 69 s | 48 and 48 s |
  | longest stop on the way in | 13.0 and 16.3 s | 2.0 and 2.9 s |
  | triangles while walking | 1154k and 1809k | 618k and 426k |
  | programs | 388 and 391 | 248 and 251 |
  | first picture | 13.9 and 21.6 s | 25.9 and 14.4 s (follows the machine's load, not the build) |
  | textures | 847 to 864 MB | 852 to 866 MB (unchanged: the shared compression will do this) |
  | script a frame, standing (processor at a quarter, middle of three runs in turn) | set view 45, hall 28, east court 35, court 57, tomb 28 ms | set view 35, hall 24, east court 33, court 56, tomb 29 ms: no gain in court and tomb yet |
- **How, nothing of it visible:** later parts are built in small steps while the view goes on (`warm.js`); materials that differ only in numbers share one program (`lean.js`); nothing is updated in hidden parts, lamps' round only when hour or sky changed (`idle.js`); cars, city and far trees in groups that are left out when out of sight; the unseen lists made anew, with a phone's tall opening view of its own.
- **Proof:** the same twelve places before and after, day and night: beyond clouds, birds and the changed minarets no difference. The check found one loss before it went live (the trees' shadows on the ground), mended. Culling exact (at most 30 of a million pixels), all jumps and the whole walk as before.
- **Minarets:** thirteen columns of full, pointed yellow lozenges instead of twelve blunt ones, a lantern one sees through, muqarnas hollow and blue. **Porch:** the wooden doors of the inner bays, its vault's rings. **Great iwan:** whiter marble. **Trees:** an orange tree with branches and leaves in place of a ball, two crowns behind the clock tower at their height.
- **The permission to enter** is drawn once for both frames, in full sharpness only for who stands before it.
- **Frame times** (chip, 2560x1600): opening view 5.6 ms by day, 6.0 by night, as before.
- **Left:** script time while standing in the court and the tomb; textures and buffers are still over the phone budget; one long stop while the page opens (shared engine, being mended); tiles without gloss or wear, blank dado slabs. `briefs/HANDOVER.md`.

## 2026-12-25: pass 25, fourth and last step: the side faces by night, beaten gold, the east court's asphalt
- **Reviewed by:** two judges who did not know which was new, seven places live against new: 4.0 / 4.4 before, 4.6 / 5.4 after (realism / accuracy; `reviews/2026-12-25-pass25-night-gold-judged.md`).
- **By night:** the east and west faces and the halls' wings stand in cool white light instead of brown dusk, their long bands are legible, a green lamp burns in each upper gallery, light falls out of the iwans on the stone (os1183; the east face by analogy).
- **Side iwans' gilt doors:** the sheet is crowded with curling leaves and roses, slightly uneven, brown in the hollows, pale on the crests; the middle column beaten too (`iwan-gold-door.js`).
- **East court:** the asphalt ends in a soft worn line with a dusty lip instead of a ruler's edge; the yard's gate has ribbed leaves on a frame, a brace, hinges and a bolt.
- **Frame times** level with the live page: opening view 5.3 ms by day, 5.8 by night (chip).
- **The opening review's ten points:** done: 6 in part (west face's texts, iwans), 10. In part: 2 and 3 (small gain), 7 and 8 (porticos' tile only). Stood already: 9; 4 stands in the square and side street, outside the scores' own frame. 1 and 5 are the scores' cameras, not ours to change.
- **Left after pass 25:** `briefs/HANDOVER.md`: five drawings no reader has passed, tile without gloss or wear, minarets' and long walls' muqarnas, mirror work still too even, porch galleries' tile scale.

## 2026-12-25: pass 25, third step: the side iwans' back walls and gilt doors, sura 62 on the west face
- **Reviewed by:** two judges who did not know which was new, eight places live against new: 4.0 / 3.9 before, 4.7 / 5.5 after (realism / accuracy); the iwans better in every picture (`reviews/2026-12-25-pass25-iwans-judged.md`); blind readers for every text (`reviews/2026-12-25-pass25-read-back.md`).
- **Side iwans:** each has its own back wall now, measured on the photos: bright turquoise tile, navy lunette with gilt vases round the pierced window, star discs and lobed medallions in the east, crosslets in the west (`iwan-wall.js`); beaten gilt doors with blue enamels in a pointed arch (`iwan-gold-door.js`) instead of plain brown ones. The framed permission to enter hangs in the west iwan, where it belongs.
- **Texts after the originals:** sura 112 round a star (west iwan), «الصلوة نور المؤمن» (east iwan); on the west face 62:5 joined to 62:6 to 62:9, and at the minaret the basmala and the beginning of 62:1.
- **Left:** 5.3 m of the west band are on no picture word by word: plain navy, seen from afar; the halls' south face, west wing (suras 109, 112, 114 drawn, not passed); the gold is too even; the west face too dark at night.

## 2026-12-25: pass 25, second step: calmer mirror vaults, carpets' true tone, four small texts
- **Reviewed by:** two judges who did not know which was new, 10 places live against new: 4.88 / 5.58 before, 4.95 / 5.70 after (realism / accuracy); mostly level, nowhere worse, the great hall by day better (`reviews/2026-12-25-pass25-mirrors-judged.md`).
- **Mirror work:** glints of single panes, denser and in four tints; the great hall's vaults lose their tangle of white lines, their undersides are less black (`mirror-glass.js`, `inside.js`, `hall-vaults.js`).
- **Carpets:** darker, as on the photos; the tints set earlier had never had any effect.
- **Texts, each read back by somebody not told the words:** «سلام عليكم» on the canopy, «يا شافي» and «يا وافي» in the great hall, half a couplet on the zarih's door.
- **Drawn but not shown, because a reader still found faults or has not read them:** west face 62:5 and its beginning, sura 112 round a star and «الصلوة نور المؤمن» of the side iwans, suras 109, 112 and 114 on the halls' south face, «يا راحم من استرحمه» on the front.
- **Left:** the glass is still too light and even against the photos; the side iwans' back wall (turquoise tile, gold door; the framed permission belongs in the west one).

## 2026-12-25: pass 25, first step: mosque's doors, the porch's doorway, porticos, clock tower
- **Review that opened the pass:** `reviews/2026-12-25-scores-after-pass24.md` (independent worker, 33 parts). Two judges who did not know which was new saw 11 places, live against new in random order: the new one better in all 11, by both.
- **Mosque:** the three court doorways built anew after the photo (deep star lattice, flower board, wall lamps: `mosque-doors.js`); inside, the writing round the prayer niche is read (2:255 to 257 and the closing sentence) and its last metre drawn (`mihrab-words.js`).
- **Great iwan:** twisted marble rolls and raised leaf work round the doorway, finer enamel over it. **Porticos:** the tile's scrollwork in open circles at the photo's scale (`spiral-field.js`), the navy curtain in the gilt end door.
- **Clock tower:** new dial and frame, the lettered strip drawn anew after three photos, both star tiles nearer to the photo, green rims to the screens; the sign box on its base is taken away: no picture since January 2026 has it.
- **Review's point 9** (brick building behind the tower, mh-16): it stands (`arcade.js`, windows in three lights with pierced panels over them) and shows from the court between trees and roof.
- **Left:** newly read writing is being drawn (halls' south face, west face's right half, great hall's bays, great iwan's back wall); mirror work, streets' columned gateway.

## 2026-12-25: pass 24, fifth and last step: sura 76 on the halls' south face
- **Reviewed by:** five blind readers in turn (`reviews/2026-12-25-pass24-read-back-3.md`); two judges against the old band: 4.3 / 3.0 before, 7.0 / 6.8 after (realism / accuracy).
- **Halls, east wing:** the basmala and 76:1 to 76:10 drawn whole, all 84 words apart and legible, dense like the band it goes on into (`letters/insan-wing.draw`, `side-band.js`); it replaces small knotted letters of a typeface. Strokes of 14 words follow the photo, the rest is ours by order and place.
- **Phone:** while one explores, people, lamps and the gate follow the visitor's own eye, not the tall set view (`cam.userData.visitor`).
- **Left after pass 24:** what the fourth step lists, less this band; the scores after the pass come from an independent worker.

## 2026-12-25: pass 24, fourth step: some thirty texts after their originals
- **Reviewed by:** two judges who did not know which picture was new, 16 places live against new in random order: the new one better in all 16 (realism 4.4 to 6.2, accuracy 2.3 to 6.4; `reviews/2026-12-25-pass24-texts-judged.md`); blind readers for every drawing (`reviews/2026-12-25-pass24-read-back-3.md`).
- **Outside:** the west face has its band at last (62:6 to 62:9, the left half; the right half plain); the green words of the two stone portals and the lozenge at the dome's foot after their photos.
- **Great hall:** 61:8 and 58:11 with their Persian lines, 9:129; the eight couplets of Mohtasham on the long plates; eight names of God down the piers, two medallions; false scribbles gone from the rest.
- **Zarih:** its door with 61:13, 48:1, «يا مفتح الأبواب», «افتح لنا الباب» and the two gift plates of 1362 (`zarih-door.js`); names in the end flowers, «محمد المصطفى», half-verses on the east and north sides; the blue band's north and west sides mended.
- **Minarets:** both beginnings of sura 99 and the foot with sura 94, mended and read again.
- **Signs and tiles:** the portal of the halls' long wall (basmala, 33:35), the bay of the Quran house (15:46), three office signs in the court, sura 108 as suns in the porticos, «يا قاهر» in a pier strip, 33:33 over the mud house's door, sura 112 in square Kufic in the seminary. Four discs that nobody can read bear leaves instead of false letters.
- **Lists of what is never seen** (`make-unseen.mjs`, `cull.js`): letters that were not yet fetched counted as never seen, and their numbers hung on the order they came in; the maker now waits for all of them, and they go by their text.
- **The tile's own ways, kept:** «در و جهان» in 58:11's Persian line; single dots of the minarets' bands and of the seminary's Kufic.
- **Left:** 47:33, 5:55, 57:28; the west band's right half; the zarih's four small gold plates and west side; three piers and most medallions of the hall; the upright panel beside the mosque's mihrab (two sharper pictures found: os1579, os1952); four discs.

## 2026-12-25: pass 24, third step: the court's paving slab by slab, palms and thujas of the tubs, the hall's name, the permission to enter, a basmala
- **Reviewed by:** two pairs of blind judges, old and new in random order (`reviews/2026-12-25-pass24-paving-plants.md`); a blind reader for the texts (`reviews/2026-12-25-pass24-read-back-2.md`).
- **Paving of the court and the square** (`court-ground.js`): the shared ground (`src/lib/ground.js`), every slab laid by itself, its joints, dirt at the foot of walls and round the gratings, ways worn by feet, a dull polish in places; some rosy, cream and grey slabs, the square a little rosier than the court. It replaces a picture that repeated every 9 m with cloudy stains.
- **Tubs of the square** (`young-palm.js`, `tub-thuja.js`, `tubs.js`): young date palms leaflet by leaflet with a butt of cut stubs (were brushes on a bulb), clipped thujas as dense small cones (were leafy bushes with stumps), smaller swags, rosettes and a thin ring on the tubs (bl07, bl08). The palms of the raised bed and of the east court from the shared low plants. By night the masts light them from one side.
- **Great hall, east wall:** the hall's name in one great nastaliq line from end to end, with the small «عليه السلام» (dh-hall-end); was small book letters.
- **Great iwan and east side iwan:** the framed permission to enter as printed: its heading in its own hand, thirteen full lines with all signs, the name of God in red every time, green border with gold rosettes (`permission-sheet.js`). Free of the arch's rim now, therefore smaller than the photo suggests. New beside the side iwan's door, in a silver frame.
- **Side iwan:** the basmala in its violet cloud on both strips beside the door (seen on one); the greeting's panel clear navy with small lilac flowers.
- **Treasury:** sura 85 with its basmala and its end, sura 62 from 62:9; pictures anew, the old packs deleted.
- **Not shown, for want of a last blind reading:** mended letters of the zarih's north and west bands, both beginnings of sura 99, the foot with sura 94, sura 82; the live versions stay. Left too: 61:8, 58:11, the west face's band, sura 76 on the halls' east wing.

## 2026-12-25: pass 24, second step: 39:9 in the great hall
- **Reviewed by:** a blind reader, who read the plate whole without a fault; seen by day.
- **Great hall, south side, fourth bay left:** the upper plate bears 39:9 with «قال الله تعالى» and the closing words.
- **Left:** 61:8 and 58:11 (drawn, letters to mend or settle), the west face's long band (its left half drawn, seven letters to mend), and what `briefs/HANDOVER.md` lists.

## 2026-12-25: pass 24, first step: broken and missing words of the sacred texts
- **Reviewed by:** the scores after pass 23 (points 4 and 10) and the strict list of every piece of writing of the same night (57 right, 74 wrong, 32 open); two blind readers, not told the texts (`reviews/2026-12-25-pass24-read-back.md`).
- **East minaret, lower band (sura 97):** «الملئكة» and «والروح» are whole words again, and the band no longer ends in empty navy: a photo of March 2026, unrolled as a shaft, shows the upper storey sharp to «صد»; the rest of the closing formula is deduced (NOTES).
- **Side iwans (sura 85):** the band broke off inside a word; it now has its basmala and «صدق الله العلي العظيم», the end drawn after a near photo of the west iwan's left foot, where the last ya runs back as the white line. The west iwan, empty until now, bears the same band. The field's lobe stands higher, as on that photo.
- **Halls, west wing (sura 62):** the empty blue third is gone: 62:9 from «إذا نودي».
- **East face, three panels (37:180 to 182):** drawn stroke by stroke instead of a font, each in its own stepped rim (`side-panels.js`).
- **Names on the front's piers:** nine drawn anew after near photos: the fa of «فاطمة» has its dot, scraps beside «علي», «حسن», «حسين» are gone, «يا جميل الثناء» has all its letters, «يا شريف الجزاء» stands in three storeys, «يا غافر الخطاء» is new; rims in stepped lobes.
- **Great hall:** the green words «كلمة الله هي العليا» hang in the amber bay (`neon-words.js`).
- **Great hall, west wall:** sura 82 hangs there, drawn after a news photo and film stills; on both end walls the lobes lie inside the band's length, as on the photos, so the empty turquoise ends are gone. After «وموسى» on the east wall «الله» can be read and one or two words under it cannot: left calm.
- **Minarets:** the loose beginnings of sura 99 and of sura 94 drawn anew as whole, interwoven words, 94:1 and its basmala after a photo that shows them; ground ultramarine instead of violet (`letters/zalzala-w2`, `-e2`, `sharh2`).
- **Zarih:** the blue band whole on the north and west sides in the original's hand; its enamel is violet blue and no longer mirrors the dark room.
- **Signs:** the front's piers, the cabins, the stars in the lower arches, the clock tower's basmala at its size, the flag on the dome with the shrine's own sign.
- **Tomb chamber:** lobed fields in the mirror work, four with their names («جعفر الصادق», «محمد الجواد», «محمد الباقر», «علی الرضا»); standing screens bear the words of their stars; two more shields on the tent; the canopy's verse in the board's own hand and signs.
- **Two judges,** who were told nothing, saw the same twelve views before and after in random order (`reviews/2026-12-25-pass24-judges.md`): realism 4.3 and 4.6 before, 5.4 and 5.6 after; accuracy 3.8 and 3.8 before, 6.1 and 6.1 after. Worst still: strokes flat and even without glaze, the iwan band thinner than its original, the chamber's names faint.
- **Not proven, said in NOTES:** which stretches are ours; «يا شريف الجزاء» and the last mended letters were judged beside the photo, not read blind again.

## 2026-12-25: pass 23, second step: the tulip lamps of the halls of piers burn; frame times; the pass closed
- **Reviewed by:** the scores after pass 22 (point 7: "chandeliers in the pier halls are unlit"); the session's own look beside dh-pierhall-6, day and night.
- **Tulip lamps** (`pier-things.js`): tall white glasses lit from within, only their rims rose; a grey dish below (was black); a wider bloom round them.
- **Frame time,** in turn with pass 22 on a busy machine (load 10 to 24), the chip's least of three: tomb chamber 6.7 against 6.6, library 6.5 against 6.2, seminary 9.6 against 9.1. Opening view 5.7 by day, 6.2 by night. Seminary, court and library stay over 6 ms, and so does the whole frame everywhere.
- **Left open from the ten points:** the museum's old camera spot (1) looks at a wall since the building was moved in pass 20: the spots are not the builder's to change. The north hall (2): no picture that is sure. West face and long walls (3, 4): the words are legible on no picture. Mirror work (6): not touched, new method of pass 22. Of point 7, "day and night alike" stays: lamps burn in these halls by day on every picture.
- **Also open:** words of four enamels on the zarih's doors; crown of the galleries' vaults; ceiling of the lending room lower than on its photo; small lamps of the side aisles without bloom.

## 2026-12-25: pass 23, first step: the library after its photos, the zarih's lattice, the upper galleries built anew, the seminary's curtains and vine
- **Reviewed by:** the scores after pass 22 (`reviews/2026-12-24-scores-after-pass22.md`, points 5, 8, 9, 10); the session's own look beside ap-library, ap-manuscripts, library-014-00, bl00, bl17, dh-front-low, dh-front-low2, 2404-9 and 1474-1, day and night.
- **Library** (`library.js`, `library-cases.js`, `library-lending.js`, `books.js`): double stacks parallel to one another with plain ends and narrow aisles; the manuscripts' table with its open book before the grille of the iron door; books in the shade of their shelves, many leaning. The lending room is measured on a news photo of 2025 and built whole: desk with green slats, school books with coloured tape on half-empty shelves, long tables, the table with the globe, cane chairs, beams, tubes on chains. A wall parts it from the booths. The sign «کتب کمک درسی» is set in the shared script library's nastaliq, not drawn after the original. The room's height is ours (3.5 m; the photo asks for more than 3.7).
- **Rooms' light** (`room-kit.js`): polished floors mirror lamps and windows; what stands on the floor casts shade round its foot.
- **Zarih** (`zarih-lattice.js`): the lattice is worked out from the turned outlines of its bars, twelve openings to a panel; behind it the lit inside instead of a grey sheet; the doors' enamels at their measured size. The words of the four upper and lower enamels were enlarged six times and are still not sure: ornament stands there, no letters.
- **Upper galleries** (`galleries.js`, `gallery-girih.js`): on two photos of 5472 px they are small domed vaults on four ribbed arches, not a barrel with a second arch; built so, with seven mosaics, each surface its own. The rosettes between the bays are 0.28 m across there: the score's wish for smaller ones was not followed.
- **Seminary:** curtains hang in folds; the vine has lobed leaves. The corner stays a blind niche: 1474-1 (May 2025) shows it walled up, the open passage of ap-seminary-1 is older.
- **Checks:** hidden lists anew (every room 0 px but 51 in the east portico; outside up to 574 px by the west strip, as before), every room reached on foot, 85 jumps (three were late on a very busy machine and were tried again one by one: right). One test point on the observatory's step is not reached, on the live version of pass 22 neither.
- **Frame time:** see the second step.

## 2026-12-24: pass 22, third step: the great hall by night no longer burns out
- **Reviewed by:** the session's own look at the live page after the second step: the lamps' blooms had got into the picture the glass looks into, so piers and end wall of the great hall went white by night (point 4 of the scores).
- **Mended:** the maker of the rooms' pictures leaves the blooms out; all three pictures taken anew; the lower walls a little darker by night. The drawing on the piers and on the end wall reads by night as by day.

## 2026-12-24: pass 22, second step: the great hall's glazed wall and its green evening light, the long walls' brick, the north hall calmer
- **Reviewed by:** the same scores (points 5 and 7; "end wall burns out by night", "blank friezes, red lines too strong"); the session's own look beside the prayers photographed in March 2025 and irantarh-2, day and night.
- **Great hall, glazed north wall** (`hall-north-sheets.js`): every bay drawn after a picture that shows it straight on: star nets in blue and gold round the door heads, rows of gold stars, turquoise plates, strapwork; the piers' blue strapwork, their feet of pale carved marble. Two names on one pier, «يا كافي» and «يا معافي», are drawn stroke by stroke after dh-hall-doors and were read back without a fault by a reader who was not told them (`reviews/2026-12-24-pass22-read-back.md`). The plates' couplets and the other names are not drawn: plain (NOTES P22-11, -12).
- **Evening light there:** green strips on the hanging capitals light the webs from below, the lamps are cool white and stand in a bloom, the doors to the lit north hall are pale by night too.
- **North hall** (mostly assumed): even plaster instead of the streaked one, white tube light, the hall's own tiled folding screens in place of blank ones; it is seen now through the open door from the great hall.
- **Long outer walls:** the brick patterns of the upper arches and pilasters in single dark heads, the band of blue stars on ochre between the storeys, darker hollows in the buttresses' niches; the bar of stone that ran across the open doorway is gone.
- **Checks:** hidden lists anew (0 px in every room, as before outside), 84 jumps, every room reached on foot (the new glass over the open door first closed the way to the north hall: found by the walk test, mended). In turn with pass 21's successor the chip needs in the great hall 8.6 and 8.3 against 9.4 and 7.6: the same.
- **Still open:** sura 82 on the west wall (its right half on no sharp picture), the couplets, most names on the piers, the long bands outside.

## 2026-12-24: pass 22, first step: the mirror work shows the rooms themselves; the partition of the halls of piers; finer scrolls in the porticos
- **Reviewed by:** the scores after pass 21 (`reviews/2026-12-24-scores-after-pass21.md`: "mirror is noise, not mirror", "matt grey", "grey speckle without reflections" in five rooms); the session's own look beside int2015-1, int2015-2, dh-pierhall-1, -3, mh-04, mh-16, 1474-1, day and night.
- **Mirror work, another method** (`mirror-glass.js`, `rooms-seen.js`, made by `make-rooms-seen.mjs`): each mirrored room is taken once out of the scene itself, by day and by night, lamps and windows at their true strength, and kept as one small picture (26 KB a room) in four degrees of sharpness. Every pane looks into it along its own reflected ray. Near by single panes show carpet, door, lamp; from a few steps the panes give back the room a little blurred, so that light lies on ribs, vaults and piers in broad streaks that follow their form. No noise, no reckoned lights any more. Great hall, both halls of piers, the rooms between them, tomb chamber.
- **Halls of piers:** the tall wooden partition of dh-pierhall-3 parts off the last bay of the northern aisles, up to the ceiling, with a rail on turned bars before it; in the western hall as its mirror image (C). The cupboards assumed there before are gone. Onyx, wood and cloth stand in the lamps' light, with shade at the floor; the onyx shines.
- **Great iwan:** the green vault keeps the pointed section up to its tip (it was round there), its colour duller. **Porticos:** scrolls a third finer (bl14); shoes with a rounder last and leather that shines. **Upper galleries:** smooth arches. **Paving:** the court warmer, single slabs differ again.
- **Not changed, and why:** the seminary's south-east corner stays a blind niche (1474-1 of May 2025; the dark opening of ap-seminary-1 is older). The galleries' stars stay 0.15 m apart (dh-front-low): they look large because that camera stands a step from the wall. Friezes of the long walls and the west face: words still not legible on any picture.
- **For the next scores:** the spot `pier-halls` 3 (22.5, 1.7, -25) now stands behind the partition and sees its back; the part is `pier-halls`, spots 1 and 2 are free.
- **Checks:** hidden lists anew, 84 jumps, every room reached on foot. In turn with the live version the chip needs as much as before (tomb 7.2 to 7.5 against 6.9 to 7.9, piers 5.3 against 5.2, great hall 7.6 to 9.1 against 7.3 to 8.4; a busy chip).

## 2026-12-24: pass 21, second step: ten more names in the zarih's flowers, the museum's painted door and engraved vessels
- **Reviewed by:** the scores after pass 20 (point 10: "zarih medallions hold scrolls instead of names"; museum: "glass opaque teal, picture brown blobs, light flat"); a reader who was not told the names (`reviews/2026-12-24-pass21-read-back.md`); the session's own look beside 295-1, os1574, 1598-1, -4, -5 and 1595-2, day and night.
- **Zarih:** ten of its twelve southern flowers bear their names now (were four), and four on the north side, drawn stroke by stroke. «يا الله» and «يا سامع» are drawn but were not read back without a doubt: a scroll stands there.
- **Museum** (`museum.js`): clear glass one sees through at a slant, a darker case with its own light; in the right case, empty until now, engraved brass and copper vases and the dervish's bowl on its chain, in the great one the mortar with its pestle; the old lacquered door with coloured glass before the amber panes (its verses and figures left out); the framed print anew.
- **Checks of both steps:** hidden lists anew (rooms 0 px but 51 in the east portico; outside up to 574 px at the one eye by the west strip, as before), 84 jumps, every room reached on foot, the observatory's too; seen live by day and night without errors.
- **Frame time:** the machine was too busy for figures that hold (README.md); the paving's wear, which now really runs, cost about half a millisecond in the opening view before it was made lighter.
- **Pass as a whole, left open:** the band round the mosque's niche (its last metre is legible on dh-mosque-wall), the seminary portal's square Kufic, the zarih's north band right of 76:12 «وحريرا» and its end, its west and east bands, «يا الله» and «يا سامع»; the west face's and long walls' words, sura 82 and the couplets of the great hall; the north hall (no picture that is sure); streets at the scores' spot; seminary, court and library over 6 ms.

## 2026-12-24: pass 21, first step: the mosque inside anew, the seminary's cells, the paving's lost shader, a panel of nastaliq, the observatory's lecture room
- **Reviewed by:** the scores after pass 20 (points 2, 9, 10; mosque inside: "plastic columns and drawn brick joints"; seminary: "slab pool, ball-shaped hedge, doorway a black void"; library: "screen blocks the view"; observatory: "bricks too large, no rust streaks"; pier halls: "chandeliers too pink, chairs flat cut-outs"); a reader who was not told the text (`reviews/2026-12-24-pass21-read-back.md`); the session's own look beside the first straight pictures from the shrine's channel (3023-1, 2543-1, 2404-9, 1474-1, 4295-5, 2986-1, 4996-1), day and night.
- **What was there and nobody had built:** the mosque's prayer wall and court side, the vaults of the seminary's cells and its tiled portal, the observatory's lecture room.
- **Mosque, inside** (`mosque-inside.js`, `mosque-in-sheets.js`, `mosque-mihrab.js`, `mosque-things.js`): tiled prayer niche with its half dome in the second bay from the court; the court doors in pierced walnut with the day behind them, some flowers in coloured glass; slender windows of red, yellow and white stars; raised brick in nested kites in the vaults' corners; columns of tan pitted stone with eight-sided capitals and a broader slab; single cream carpets on the green onyx; pulpit, bookcases, screens. Of the band round the niche only the end can be read (NOTES.md): it carries no writing yet. **South face** in four bays over the four inside (were five), windows higher.
- **Seminary** (`seminary-cell.js`): the cells' fronts with their five nets of black and turquoise tiles, three rows of kites, turquoise pierced windows, cream glazed brick, eight-sided panes; a portal between tiled piers on the south side (its square Kufic not read, left out); the south-east corner a blind niche; small warm slabs; the pool's pale raised rim; the clipped round bush is gone, as on the picture of May 2025.
- **Paving of court and square:** its whole step of wear and colour had never run since it was written: it searched the shader for a line the shared marble had already replaced. Mended, and its colours set by numbers: court red to green 1.05 (dh-court-paving-above), square 1.08 (bl08); joints finer.
- **Strings of bulbs** of the court ran through the mosque, a pole stood in it: they end before it now.
- **Panel over the side iwan's gilt door:** the greeting drawn stroke by stroke after 4996-1 (`letters/salam-door.draw`), read back blind, every word right.
- **Zarih, north side, blue band:** 76:12 «وحريرا» to 76:15 «ويطاف» drawn stroke by stroke after 295-1, two storeys with their signs, read back blind, in place of the library's two plain lines; the words at both ends and the side's end held back, plain enamel there.
- **Halls' south faces** in a pale buff (eitaa-1095-3, by numbers; were olive yellow), stone feet with less grain, the lower bays' printed panels paler.
- **Halls of piers:** the preacher's blue cloth is on no picture of 2025 or 2026 and is gone; moulded chairs; clearer glass on the tall lamps; silver a little brighter. **Library:** the open iron leaf folded back to the wall. **Observatory:** bricks and rust by the photo, its lecture room inside, reached from the roof.
- **Looked at and left:** the channel's pictures were read as showing sura 87 on the great hall's west wall; a second photo speaks for the east one, as built (NOTES.md, "Other readings of pass 21").

## 2026-12-24: pass 20, fourth step: tendrils in the long walls' band, lighter mirror shader; pass closed
- **Reviewed by:** the scores after pass 19 (point 4: "until a text is confirmed, a muted tile ground instead of a saturated blue bar"); the session's own look, day and night.
- **Long walls' band:** its violet fields carry the tendrils, leaves and small flowers that run behind the letters on irantarh-2, plain to see and no writing. The words stay out (still 2 pixels a stroke).
- **Mirror work:** past about five metres the single piece no longer looks up the room: tomb chamber 6.5 ms instead of 7.1, no difference to be seen.
- **Tried again, still open:** the eight navy shields over the side faces' arches, at the full size of c2017-4 (about 120 pixels each): the strokes, turned round a middle, can be followed, but no word is proven; scrolls stay. The scores' first spot of the south hall still looks at the preacher's cloth, which hangs there on three photographs.
- **Pass as a whole, left open:** the west face's and long walls' words, sura 82 and the couplets of the great hall, 39:9 and 9:129 (held back since pass 18), names of the shields; the streets at the scores' spot (it looks up Sheikh Ruzbehan street; colonnade and shops stand on the square and in Astaneh street); the wide city's repeated boxes; the great hall's and seminary's frame over 6 ms.

## 2026-12-24: pass 20, third step: the seminary's doorway in its true place, the minarets' bands without gaps, real shoes on the shelves
- **Reviewed by:** the open task of pass 19 (a door 4.8 m wrong); the scores after pass 19 (texts: "bands stand off the shaft with open gaps"; side porticos: "the shoes are lumps"; great iwan: "back arch is round-shouldered"); the session's own look beside os2282, bl09, ls27, day and night.
- **Seminary** (`seminary.js`, `rooms-plan.js`): the doorway stands 4.8 m farther south, bays in the order of os2282; passage, corridor, library and museum moved with it. The library is 8.7 m long now (was 12.7), one long and one double case the shorter for it; the museum is the same room 3.95 m farther south. Its brick less yellow, by numbers beside os2282.
- **Minarets:** the shaft had no body behind the written band: through its joints one saw the sky. Closed.
- **Great iwan:** the back wall's arch more pointed. **Porticos:** pairs of real shoes on the shelves, paler dado.
- **For the scores' keeper:** the old spot of `museum` looks at the passage now (the room is elsewhere); it was not changed. The same view of the same room stands at the end of `score-spots.json` as `museum-from-pass-20`.
- **Checks:** hidden lists anew (rooms 0 px but 51 in the east portico; outside up to 549 px at the one eye by the west strip, as before), 83 jumps, every room reached on foot, the corridor too.

## 2026-12-24: pass 20, second step: the dome's bricks counted one by one, the long walls' pinwheel arches, a broken name mended, the roof's coolers, sawn stone
- **Reviewed by:** the scores after pass 19 (points 8, 9; dome: "stepped edges smoothed, too much white"; front: "one violet cartouche holds only scraps", "lower arches too round"; clock tower: "veined slabs"; square: "lacks pink worn stone"; roofs: "lacks most of the coolers"); the session's own look beside c2018 at 6000 px, dh-tower-day at 5472 px, irantarh-2, c2015-minaret, v-jKi5c-12 and -282, day and night.
- **Dome** (`dome-sheet.js`): on c2018 a single brick is 18 pixels long, so the net was counted head by head: clusters of 1, 3, 5, 3, 1 heads, seven heads from column to column, sixteen courses a row; 672 heads round (were 1152 too small ones), courses of 5.4 cm. Its steps are plain to see now and the white no longer rules; the band under it with its long stepped lozenges anew. By night the turquoise turns brown under the amber lamps as on the photo.
- **«يا فتاح» on the front's left strip was broken on the wall:** only its dots and a few scraps showed. The drawing was whole; the reader of the packed letters lost its greater part. Every one of the 40 packed names was measured against its drawing: this was the only one. Mended (`medallions.js`) and read again by two who were not told it: one could not read it, one read it (85 %; `reviews/2026-12-24-pass20-read-back-fattah.md`).
- **Front's lower arches** pointed with nearly straight flanks, as on c2017-1 and mh-04.
- **Long walls:** the blind arches' lozenges stand as in a pinwheel, great and small squares by turns (lattice found by autocorrelation on irantarh-2: 0.53 and 0.24 m), each with five by five glazed heads; before, a plain crossed net. Brick a little rosier.
- **Roof:** thirteen round air coolers, eight square ones and two tanks at their places after two drone pictures (within about a metre); before, two drums and eight small boxes.
- **Stone facing** (`facing-sheet.js`) of the shrine's feet, the tower's foot and the square's gate: sawn limestone with upright bedding, no wandering veins. **Lanterns** paler copper, **muqarnas** lighter ribs, **tower's room** browner, **paving** in smaller slabs with rosy, ochre and grey ones, **sunlight** a little whiter (dh-tower-day).
- **Checks:** hidden lists anew (rooms 0 px; portico 46; outside up to 547 px at the one eye by the west strip, as before), 83 jumps, every room reached on foot.

## 2026-12-24: pass 20, first step: the mirror work of all inner rooms in a new way: pools of light, the cut drawing, few hard sparks
- **Reviewed by:** the scores after pass 19 (points 1, 3, 5, 10: "mirror work is random glitter", "smeared vaults", "crumpled gold triangles", "khaki dado"); the session's own look beside int2015-1, int2015-2, bl12, dh-tomb-up, dh-mirror-near, dh-pierhall-1 and -6, day, night and from one metre.
- **What was wrong:** every small piece of glass had a tone of its own at every distance, so that walls read as grey grain. On the photographs one sees a calm dark or silver ground, broad pools of light round lamps and windows, the drawing cut into the glass, and few hard white points; single pieces only from a step or two away.
- **Now** (`crisp-mirror.js`: `pool()`, `sparks()`): the light of each room's own lamps, windows and doors lies on the glass by place and direction, the pieces come out only near by, the sparks are one or two pixels wide at every distance, few bright and many faint. Tomb chamber: silver and near black under the ledge, green over it only as far as the green lamps reach. Great hall by day dark and grey, its ribs without the purple cast, the raised net of the vaults broader and pale, the hanging capitals bright. Halls of piers: silver with the light round their two great lamps; the arm toward the zarih stands in its green light.
- **Vaults of the arms** in smaller slivers (27 cm fields, were 36), mostly dark with few bright ones; no more gold paint in the rooms north of the zarih.
- **Dado of the tomb chamber:** whole slabs of ivory onyx with pale green clouds and thin rust veins (was khaki). **The preacher's cloth** hangs in uneven folds; it stays, for it hangs there on mehr-40, dh-pierhall-5 and -6.

## 2026-12-24: pass 19, third step: the end of sura 62 on the halls' west wing, the seminary's long front, today's blue panels in the side faces' lower bays
- **Reviewed by:** the scores after pass 18 (point 2: "west face has no inscriptions"; court: buildings; east face: "oversized scrollwork"; whole: "computer-made paving"); a reader who was not told the text (`reviews/2026-12-24-pass19-read-back-jumua.md`); the session's own look beside os2282, west-face-commons-2026, bl18, c2017-4, day and night.
- **West wing's long band:** 62:10, 62:11 and the closing formula, drawn stroke by stroke after two photos laid over each other (`letters/jumua.draw`), in its own border with the scroll panel at the outer end.
- **Seminary's long front** (`seminary-wall.js`): pilasters, lozenges of glazed squares over the arches, the frieze with its small tiles («محمد», «الله»), spouts, ledge and parapet, the cream iron doors with interlaced lancets, loudspeakers; on the roof the eight-sided lantern (`seminary-lantern.js`), missing until now.
- **Side faces:** the lower bays as they are today (`bay-panels.js`), in place of the doors of 2017 and the glass of 2023; the foot of the iwans' great band with its lobe on yellow; scrolls of the corners and blind panels finer.
- **Court paving:** calmer from slab to slab, greyer, thinner joints, after os2282.
- **Checks:** hidden lists anew (rooms 0 px; outside up to 547 px at the one eye by the west strip, as before), 83 jumps, every room reached on foot; frame times as in pass 18 (README.md).
- **Pass as a whole, left open:** the words of the four lettered panels on the west wing (about 45 pixels high on os2282), the west face's own band and iwan band, the long walls' band, sura 82 and the couplets of the great hall, 39:9 and 9:129 (held back since pass 18); the two small texts and the poem on the side bays' boards; streets at the scores' spot, museum, north hall and mosque inside not touched; the opening view's whole frame under 6 ms.
- **Known deviation, open task:** the seminary's doorway stands 4.8 m too far north (NOTES.md, "The seminary's long front"); passage, museum and the garden court's way through must move with it.

## 2026-12-24: pass 19, second step: the minarets' muqarnas, the halls' south faces after a sharp photo of the west side, with nine pieces of square Kufic
- **Reviewed by:** the scores after pass 18 (point 9; front: "flat tile ornament"; clock tower: "grey mosaic panels"; library: "mottled orange panes"; west face: blank); a second worker who compared the traced Kufic with the photo square by square (`reviews/2026-12-24-pass19-read-back-kufic.md`: two squares and one grid mended); the session's own look beside c2015-minaret at 4966 px, os2282, os2095, c2017-4, day and night.
- **Minarets:** muqarnas anew in real steps, three tiers of niches with hanging blocks between, each niche's own tile (`muqarnas.js`); the check band under the balcony with its true lozenges.
- **Halls' south faces** (`wing-chains.js`, `wing-sheets.js`, `hall-wing.js`): pilasters brick by brick with their chains; on the west the nine pieces of square Kufic, missing until now; panels, belt, windows with coloured fans and steel nets, turquoise joints.
- **Front:** finer white scrolls and lotus flowers in the corners over the arches. **Clock tower:** its two star tiles in full colour. **Library:** veined floor, redder wood, clearer amber glass, more shade.

## 2026-12-24: pass 19, first step: the side iwans' inside and depth, the great iwan's vault, the galleries' rails, lamps and windows of the halls of piers
- **Reviewed by:** the scores after pass 18 (points 1, 5, 6, 8, 10; front and great iwan: "coarse balcony lattice", "vault is a regular pyramid grid"); the session's own look beside v-jKi5c-126.4, c2018 at 6000 px, mh-04, ls28, dh-pierhall-6, dh-hall-two, day and night.
- **Side iwans:** the broad arch has its true depth (1.75 m), so that sura 85 stands at its true 0.76 m (it was at two thirds). Inside anew after the film's frame: ribbed vault round a sun (`iwan-vault.js`), side panels with oval suns, the back wall field by field. The white wall of 2018 in the east is yellow, as on every newer picture.
- **Great iwan:** its vault as c2018 shows it lit from inside: tiers of small gabled houses, blue and green in turquoise frames, running level to the back wall, whose brick ribs now rise to it, with a rope of blue and white glaze. **Rails of all upper galleries:** the true lattice, laid flat from the same photo.
- **Halls of piers** (`pier-things.js`): the tall lamps of rosy tulips, timber windows with panes of different ambers, the long shelf of prayer books and tall cases beside the carved door, onyx with more green and rust, the mirrors' light in broad patches with dim corners.
- **Vaults of the tomb chamber's arms and of the rooms north of it** (`tomb-vault.js`, bl12 at full size; point 5): the crossing ribs of pass 17 were a wrong reading and are gone; a broad band of small panes with flower medallions in red-brown rims, a beaded rope, then slivers of glass with small dark-rimmed stars.
- **Mountains** (`mountains.js`, point 10): the true skyline of Shiraz from SRTM in place of two invented ridges. **Asphalt** a warm grey (it was blue).
- **Kept against the scores:** the preacher's blue cloth fills the scores' first spot of the "south hall"; it hangs there on mehr-40, dh-pierhall-5 and -6.

## 2026-12-24: pass 18, fourth step: sura 85 round the east side iwan, drawn after the original; pass closed
- **Reviewed by:** two readers in turn who were not told the text (`reviews/2026-12-24-pass18-read-back-5.md`, `-6.md`); the session's own look beside the shrine's film of October 2025 and v-jKi5c, from the court and from a metre away, day and night.
- **The great band of the east side iwan:** 85:1 to 85:22 on two storeys with the white line between them and the red filled bowls, some 200 frames of two films laid over each other, every stroke drawn after them (`letters/buruj.draw`), laid along the underside of the arch from facet to facet (`iwan-jamb.js`). First reading: 15 weak words, mended beside the film; second: one, mended and read again. Two joins («ولهم», «وما») stand open as both films show them. The basmala and the closing formula are seen only in part and left out.
- **Known deviation, the next pass's first building task:** the band stands at two thirds of its true breadth (0.52 m, not 0.76), for the scene's iwan is too shallow: iwan and porticos must move inward by about half a metre (NOTES.md, "The side iwans' great band").
- **Great hall:** the middle aisle's glass fans darker and calmer (int2015-2). **Halls of piers:** thin lamp rods.
- **Checks:** hidden lists anew (rooms 0 px; outside up to 705 px at the one eye inside a buttress, as before), 82 jumps, every room reached on foot.
- **Pass as a whole, left open:** 39:9 and 9:129 (drawn, held back), 47:33, 57:28, sura 82 and the couplets of the great hall's glazed side, the names down its piers, the band on the halls' south face (about 45 % legible); ribs and star panels of the side iwans' vault (v-jKi5c-126.4); streets at the scores' spot, library, museum, mosque inside not touched; the whole frame of the opening view not under 6 ms.

## 2026-12-24: pass 18, third step: the opening view (dome's true proportions, sky, paving, palms), verse 24:55 in the great hall, the side iwans' arch from below
- **Reviewed by:** the scores after pass 17 (points 1 and 10; "whole" at 6 to 6.5 for five passes: "dark harsh dome, plastic paving, empty sky"); the session's own look beside bl07, nd17, c2015-dome, nd22, the film site-2025-10-20; two readers who were not told the texts (`reviews/2026-12-24-pass18-read-back*.md`).
- **Dome:** the white clusters counted again on c2015-dome (8 pixels to half a brick): they were a third too small, their dark eye missing, the small white lozenges' stepped edge too thin. With their true size the dome is as light as on bl07 from the square, and every lozenge has its steps near by.
- **Sky:** thin high clouds of the shared sky (as on nd17). **Paving:** joints one sees, slabs that differ, more wear. **Young palms in the tubs:** broader, darker fronds.
- **Great hall, plate on the ledge left of the amber bay:** 24:55 and under it the line of Persian translation, drawn stroke by stroke after 100 film frames laid over each other and two photos, read back blind: every word of the verse right. All plates have their lobed field at its true breadth (3.1 m) and borders of slanting leaves (were dots).
- **Drawn but held back,** because the blind reading found a fault the pictures cannot settle: 39:9 (fourth bay left; the name of God in the closing formula) and 9:129 (first bay right; the last word). **Not drawn:** 47:33 (one word of the verse is not found on the pictures), 57:28 (legible in part). Their fields stay plain.
- **Side iwans' arch from below** (`iwan-jamb.js`): turquoise borders with stars, discs and dark lozenges in white rings after the shrine's film of 2025; the band's navy field with its true place and breadth, still without words.
- **Library:** `LIBRARY.md` with the seven films; every row of SOURCES.md marked as link or file.

## 2026-12-24: pass 18, second step: the halls' short south faces after the large photo, the gold doorway's enamel, round bars and collars on the gates
- **Reviewed by:** the scores after pass 17 (points 5, 8; east face: "sparse wing lettering, plain coolers"); the session's own look beside c2017-4 at 8320 px, os2095, dh-gold-door, bl11, day, night, phone.
- **Halls' south faces** (`hall-wing.js`, east and west): windows with round heads in deep double rims (they were pointed), fanlights, panelled leaves, a white iron net in the lower one; panels of scrolls with two blue medallions; violet fields with lobed ends between turquoise scrolls, plain because unread (before: a small pattern in them); star brick, a belt of it between the storeys, stepped lozenges in the tall niches; herringbone pilasters with dark and turquoise chains; slats on the coolers, two air conditioners.
- **Gold doorway** (`portal-sheets.js`): tympanum of gold scrolls on lapis round the turquoise medallion, rim of long cartouches with flowers between gold beads, deeper twist on the marble colonnettes; beside it two sheets in inlaid frames (their words are not legible: blank; the lines that stood there for writing are gone).
- **Iron gates:** rings of round bar, ribbed gilt collars, smoother scrolls.
- **Band of sura 76 on this face:** looked at again letter by letter on two photos laid over each other: about 45 % can be followed, too little to draw it after the original; it stays in the library's letters, with one open doubt written down in NOTES.md.
- **Checks:** hidden lists anew (rooms 0 px; outside up to 706 px at the one eye inside a buttress, as before), 82 jumps, every room reached on foot.

## 2026-12-24: pass 18, first step: the halls' long walls and the painted plaster ceilings of the halls of piers, both anew
- **Reviewed by:** the scores after pass 17 (points 2, 3, 6, 7); the session's own look beside irantarh-2, dh-hall-two and dh-pierhall-5, day, night, phone.
- **Long walls** (`long-wall.js`, `long-wall-sheets.js`), every field redrawn after irantarh-2 enlarged: lozenge brickwork with nine glazed bricks in each heart (rust above, turquoise below), pilaster chains with their turquoise lengths, key pattern and nested squares in the slim panels, rows of red lozenges over the upper windows, nested squares over the lower ones, gold belt with blue stars between the storeys, grey-green rings on the buttresses.
  The recesses are 4.1 m wide (were 3.6) and shallow, their openings stand in double brick rims with fanlights, panelled leaves and white iron nets; both niches of a buttress have a hood of star mosaic with clusters of small hollows in the corners.
- **The band under the eave** has its true field now: flowered border, turquoise scrolls at both ends, violet panel with lobed ends. Its words stay out: on the only picture straight on a letter's stroke is 2 pixels wide (enlarged and looked at again, both panels and the short one on the buttress: not legible).
- **Halls of piers, nave ceilings** (`pier-ceiling.js`): small mirrors laid aslant, on them painted plaster in relief: medallions of shells and acanthus, wreaths of roses round bare glass, violet clusters, a border of peach shells and blue leaves; the middle field with its own drawing and rosy border. Before: three flat flowers in each. Beams of lace cartouches, pale yellow and ice white; a stepped cornice.
- **Onyx** in great slabs, milky with grey-green clouds and thin rust veins (was yellow brickwork); mirror work cut in slanting panes instead of six-sided ones.
- **Rooms by the zarih:** vaults of panes a hand wide, warm silver instead of gold. **North hall:** plaster with the float's strokes, light from the windows' sides. **Seminary:** glazed and panelled leaves beside the doors. **Upper gallery:** panes and bars in the end window.
- **Checks:** hidden lists made anew (rooms 0 px; outside up to 704 px at one eye inside a buttress, as before), 82 jumps, every room reached on foot.
- **Left:** half of the first ceiling field lies outside the photo and is taken as the mirror image of the other (C).

## 2026-12-24: pass 17, third step: after a film handed over by the owner: the doors between the halls, sun-shaped fans, gilt ovals; pass closed
- **Reviewed by:** the session's own look beside the film v-O2lC8i2GUPM (180 to 329 s), frame by frame.
- **Doors between the great hall and the halls of piers** moved to the second and third bay from the amber one, where the film shows them, amber panes and all; all other doors there dark, shut wood. The northernmost aisle of the halls of piers runs on inward behind the wall of the great panel.
- **Great hall:** fans over doors and upper windows as half suns of blue, green and yellow; glass brighter by day, piers clearer, their marble warm white (its light still stood at the hall's old place).
- **Beside the zarih:** the gilt ovals on the piers at their true size, filled with gold glass.
- **Left for the next pass, all legible or nearly so on this film:** the green lit writing in the amber bay (9:40), the great hall's bands on the south side, the borders of the tomb chamber's panels (blue stars on silver round a green field), sun with rays in the vault behind the zarih, the ledge's drops; Hosseini street and the square's masts from the ride of 2022.

## 2026-12-24: pass 17, second step: crossing ribs in the vaults of the tomb chamber and the rooms behind the zarih
- **Reviewed by:** the scores after pass 16 (point 1: "random triangles", ribs and star fields of bl12 missing); the session's own look beside bl12 and dh-tomb-up.
- **Vaults** (`ribs()` in `crisp-mirror.js`): flat bands of fine silver mosaic climb aslant from both springings and cross each other, with an eight-pointed star in every lozenge between them; before, one field of cut glass from end to end. Their number and spacing are ours (C, D): both pictures show the vaults only in part.
- **Mirror work under the ledge** calmer: weaker sparks, less jump from pane to pane, so that the blind arches and frames are read first.
- **Rooms behind the zarih:** the bodies of the piers closed, no light through their seams.
- **Pass as a whole, left open:** the words of the long walls' band and the west side; the muqarnas in the buttresses' niches; the western hall of piers' own look; museum, library, north hall, mosque inside not touched; the whole frame under 6 ms; what the shrine's public channel shows (still being gone through: first notes give the end of the zarih's northern band, 76:15 to 16, and four names on the grave box).

## 2026-12-24: pass 17, first step: the missing halls of square piers, the rooms north of the zarih, the great hall in its true place, the halls' long walls
- **Reviewed by:** the scores after pass 16; the session's own look beside dh-hall-two, dh-pierhall-1 to -10, os1972, mehr-34, mehr-40, ls27, irantarh-2, day and night.
- **Place settled** (open since pass 13; NOTES.md, H1 to H5): the qibla sign, the view through the portico's gilt door and the outer door in the first buttress agree: the hall lies east of the rooms by the zarih, a twin of it west. The great hall therefore stands 24.2 m farther north and the north hall is 30 m deep: three halls, each with a buttress and a door in its axis outside.
- **Two mirrored halls** (`pier-hall.js`, `pier-sheets.js`): 15 x 23.6 m each; a nave 9.3 m high under three painted ceiling fields, aisles with flat mirror ceilings, piers with their two kinds of panels, parapets, coloured windows, onyx, carved end door, cupboards, stairs' undersides, iron gates, lily lamps; in the men's hall the preacher's place.
- **Rooms north of the zarih** (`nave.js`): square bay under the great lamp, four arms, partition with its curtain. Before: the great hall began straight behind the zarih.
- **Long outer walls** (`long-wall.js`) anew after irantarh-2: buttress 4.5 m wide (was 3) with two tiled niches, door and round window, lozenge chains, blind arches of lozenge brick, recesses with three openings instead of two windows in every bay.
- **North hall:** the backs of its eleven doors stood at the wrong places (one bay's width for all): mended.
- **Dome:** every lozenge a broad field of its own mustard or turquoise with a small white cluster, the dark lines a single brick wide (c2015-dome beside ours): the gold and turquoise zones stand out again, near and from the square.
- **Seminary's garden:** its four trees from the forest's modelled twigs, smaller leaves on the shrubs, greyer greens; pool level with the ground, its blue worn. **Paving:** one warm beige, slabs hardly apart (mh-16, bl08). **Front:** laths of the balcony rails at their true thickness (dh-front-low); the great iwan's cells smaller, ochre only at their edges (mh-04).
- **Kept against the scores:** the lamps in the lower arches are crystal, as on the pictures of 2021 and later; the globes are of 2017.
- **Checks:** hidden lists made anew (0 px in all rooms), 82 jumps, every room reached on foot. Measured at load 16 to 30, chip least: day 5.5, night 6.1, phone 4.5/4.7, tomb 6.9, halls of piers 5.0, great hall 5.4, seminary 9.6, court 8.0.
- **Left:** words of the long walls' band, muqarnas in the niches, the banners of single days, the western hall's own look.

## 2026-12-24: pass 16, fourth step: closer, brighter scrolls in the tiled porticos; pass closed
- **Reviewed by:** the scores after pass 15 (side porticos: "sparse enlarged flowers"); the session's own look beside bl14 and ls27, day and night.
- **Porticos:** wall panels in clear turquoise blue with white and yellow leaves, their scrolls a third finer and closer; ceiling, grey, yellow and navy fields likewise, and less greyed (they were dull teal with bare ground between).
- **Pass as a whole, left open:** sura 82 opposite 87 in the great hall, 9:129 and the upper plates of its south side; names on the north side's piers; sura 62 on the west side and seven of the zarih's south ovals (each waits for a better picture); the pier hall's place (question to the owner); seminary's vaults and leaves, museum, library and north hall not touched; the whole frame under 6 ms.

## 2026-12-24: pass 16, third step: the dome's light glaze, copper lanterns, the clock tower's dark star tile, road signs
- **Reviewed by:** the scores after pass 15 (whole, minarets, dome, clock tower, square, streets); the session's own look beside bl07, bl08, c2017-3, nd22, v-209IE-112.5, day and night; dome's mean colour measured on bl07 and c2017-3.
- **Dome:** lighter glaze and a greyer turquoise (mean 128, 131, 114 now, 124, 125, 102 before, 154, 153, 127 on bl07: still a little dark). **Lanterns:** warm copper instead of flat ochre.
- **Clock tower:** the tile round the windows dark, as on c2017-3, where it had looked pale pink from afar; the boarded room on top dark brown.
- **Square and court:** rosier stone with dried puddles and stains that can be seen from farther than a few steps.
- **Streets:** the direction board in three fields and the board «پارکینگ» at the corner of Hosseini street, asphalt across the mouth of the side street (it was bare earth). The colonnade, shops, pines, bollards and parked cars of the film stand on the square and in Astaneh and Hosseini streets already; the scores' fixed spot looks up Sheikh Ruzbehan street, which the film does not show.
- **Not changed:** the "daisies" of the dome's base (scores, point 9): c2015-minaret at full size shows just these ten-petalled stars in the arches, at this size.
- **Tried again:** three more of the zarih's names, read blind from the drawing and then from the photo (`reviews/2026-12-24-pass16-read-back.md`): «يا راضي» likely (until now taken for «يا رضي»), «يا رازق» or «يا رزاق», «يا دائم» or «يا داعي»: not certain, so their ovals keep the scroll.

## 2026-12-24: pass 16, second step: cut glass in the tomb chamber's vaults, a quieter zarih
- **Reviewed by:** the scores after pass 15 (points 1, 2, 8); the session's own look beside bl12, bl17, bl00, int2015-1, pano2014, day and night.
- **Tomb chamber, vaults of the four arms:** real folded glass instead of a drawn sheet that ran out into streaks: fields of eight-pointed stars raised in the middle, some 9000 panes the size of a hand, each showing the chamber along its own ray, some green, some silver (bl12).
- **Frames and arch bands** silver between dark lines (they were thin gold threads on green); a little less green over all, more silver.
- **Great hall:** panes farther off than 8 m show the hall more and more blurred, so distant fans no longer break up into hard white stripes.
- **Zarih:** the black strip of leaves at its foot is gone, for bl17 shows a plain grey ledge; beaten silver in greys instead of black and white, paler glass behind the grilles, gold less orange. **Beside it:** the stone dado goes round the end of the wall.
- **Left:** seven of the crest's south ovals and all those of the other sides carry ornament: their names are on no picture sharp enough.

## 2026-12-24: pass 16, first step: the porch after its near pictures, the front's colours, the panels by the minaret
- **Reviewed by:** the scores after pass 15 (points 3, 6, 7); the session's own look beside dh-porch-tile, dh-porch-night, dh-permission-frame, dh-front-low, dh-lattice-low, dh-iwan-wall, day and night, with colours measured by region.
- **Front porch, shape:** the wall between its two bays is a thick pier (0.8 m, was 0.34) with an arch of brick, a strip of tile in its underside and a narrow framed panel on either jamb.
- **Tile** (`porch-girih.js`): six star mosaics drawn new, each after the picture that shows it, at the size the brick courses beside it give: the jambs' navy and turquoise stars, the piers' rosettes in three colours, beads, ringed stars, the galleries' two dark fields. Gone: the zigzags and the suns that ran over everything.
  Vaults with kites of small mosaic between white and ochre ribs, opening from a star, instead of one pattern repeated.
- **Brick** all over the front and porch: paler, courses of 5.2 cm with a turquoise thread and a shadow in each joint.
- **Carpets** from end to end of the porch and before the gold doors; two crystal lamps on each side instead of globes.
- **Front:** the violet strips deep ultramarine with white scrolls (they were washed lilac), all fields less faded; three panels of the column by the minaret drawn new (`column-tiles.js`), of which the lowest had been almost blank; thin tie rods across the strips.
- **Great iwan:** brown and white between the back wall's turquoise rosettes instead of yellow; the marble greyer with rust veins, no brighter than the tile beside it.
- **Left:** the vault's kites are twelve by our choice; the iwan's side walls have no near picture.

## 2026-12-24: pass 15, second step: the seminary's second cut corner, its panel read tile by tile, the tiled bay, the doorway and boards to the court
- **Reviewed by:** the scores after pass 14 (point 10); a blind reading of the square Kufic (`reviews/2026-12-24-pass15-read-back.md`); the session's own look beside dh-seminary-corner, v-N71oR-cell, ap-seminary-1, ap-seminary-2, dh-seminary-face, day and night.
- **Missing until now:** the garden court has a second cut corner, in the north-east, and through it goes the way out (dh-seminary-corner; the film's caption puts the tiled room beside it on the north side). There was an ordinary bay with a hole in its place. The passage bends through a small room behind it (its plan is D).
- **The square panel** over both cut corners on its true net of 65 x 65 tiles: «الله», «محمد» and «علي» twelve times in the middle, three in every corner, «الله» in eight ochre fields; before, a grey patch in the middle. North-east: traced tile by tile, with the mirror writing the wall itself has.
  South-east: two corner squares after its own dim picture; the middle, not read there tile by tile, has the sister panel's.
- **Tiled bay** (`seminary-bay.js`) before the room told of as Moghaddas Ardabili's: Kufic squares in the corners over the arch, a net vault, turquoise back wall with a pierced window, black band, cream glazed brick, lobed niches. The two great medallions and the band carry no words: not read whole.
- **Face to the shrine's court** (`seminary-front.js`, dh-seminary-face): the doorway with star tile, side panels, strip of hexagons and brick net in its depth; both boards on the roof's edge with their golden nastaliq; corners of open brick net with small lozenges; heads of the glazed doors in crossing arcs. Pool rim of worn blue paint, dado of painted brick.
- **Great hall, heads of the doors** (dh-hall-doors): nine panes in a slanting net, blue in the middle, green, pale pink and white, under a band of frosted ones, instead of coloured fans at random.
- **West face, lower bays** (`west-glass.js`, dh-west-near): great panes in which the seminary's wall is mirrored, turquoise head with the words «دار القرآن الكريم» in its own green; before, flat grey and flat green.
- **North hall:** no longer all guessed: through the open doors one sees pale pink plaster with broad flat piers, a dado of cream-green stone with a pierced net, a small door with a green head opposite. Built so; columns and ceiling stay assumed.
- **Known deviation:** on the photo two blind bays stand between the glazed doors and the doorway and four beyond it, here three and two: the museum, whose place is a guess, stands where the doorway would go.
- **Left:** the medallions' other letters, the band («احد الله الصمد» is certain, the rest is hidden), west side.

## 2026-12-24: pass 15, first step: the free corners beside the zarih, lamplight that dies away, a real museum and real books, the city filled in
- **Reviewed by:** the scores after pass 14 (points 1, 2, 4, 5, 8); the session's own look beside int2015-1, int2015-2, bl12, bl04, pano2014, nd18, ap-museum, ap-library, ap-manuscripts, v-vwb408k-105.2, day and night, with colours measured by region (int2015-1, pano2014, int2015-2).
- **Tomb chamber, shape** (`tomb-corner.js`): two narrow doorways with a pier beside them stood left and right of the zarih. On three photos there is no pier: the ledge runs on free in the air, and to its hanging corner a broad low half-arch climbs from the outer jamb; behind it a second one, between them a short pier
  with a gilt oval. Built so. The wooden partition stands under the western arch, flush with the zarih's front, three panels with dark lobed heads.
- **Tomb chamber, light** (`tomb-shade.js`): marble, wood, cloth and gold are lit by the chandelier, the green lamp and the south door and lie in half dark away from them (they were evenly bright everywhere); darker glass with fewer, sharper glints; bloom round every flame and lamp; gold with dark hollows.
- **Carpets:** madder borders round an aubergine oval as on pano2014 and bl04, instead of beige throughout. **Before the zarih:** glasses of ruby and cut crystal as on nd18.
- **Great hall by day:** glass and floor darker (int2015-2), no white sheets in the vaults; the plates that have no words yet carry the navy ground's own quiet scrolls instead of nothing.
- **Museum anew** (`museum.js`): three cases of dark wood, green-edged glass with steel studs, scales, mortar, flask, the jar with four handles, coin boxes, cut-glass candlesticks, clear green and blue vases, stools, print, camera. Before: a few smooth pots behind a painted glare.
- **Library** (`books.js`): some thousands of single books with rounded backs, pages, title lines, shelf marks, leaning and with gaps, in one draw call; old leather in the manuscripts' cases. Before: a painted sheet. Doors with twelve panes of rolled amber glass each, not one flat orange plate.
- **City:** gaps between the mapped houses filled wall to wall down to lanes of 2 to 3 m (no single house has a source), browner and greyer roofs, darker lanes, ground of earth, dust and old asphalt instead of one flat beige.
- **Court and square:** slabs of many sizes without courses, tooled skin flaked here and there, hardly any difference from slab to slab (dh-court-paving-above, dh-seminary-face, bl08; colours measured there), instead of even brick-like rows. Roofs, concrete and other matt surfaces show stains and runs instead of one flat colour; the open ground of the quarter one material by place (`town-ground.js`).
- **Great hall, 57:21** in the third bay left of the amber one, after the original, read back by one who was not told it (`reviews/2026-12-24-pass15-read-back.md`).
- **Tried again and left:** sura 62 on the west side. Three photos laid over each other carry most words of the wing's left 6 m, but no verse from end to end: stays plain.
- **Left:** the seminary's Kufic panel and tiled bay, west side.

## 2026-12-24: pass 14, fifth step: the chamber's star panels piece by piece, three more names, clear drops on the ledge
- **Reviewed by:** blind readings (`reviews/2026-12-24-pass14-read-back.md`); the session's own look beside int2015-1, dh-mirror-near, pano2014, day and night.
- **Tomb chamber (scores' points 1 and 2):** the panels of star and leaves in the arms are drawn piece by piece after the wall itself (shared library, `mirror-drawn.js`), each small pane a mirror of its own; the drops of the ledge clear with the lamps' warmth in them, amber only at the corners; paler stone, redder carpets.
- **Great hall, south side:** 57:22 and 57:29 in their bays, after the original.
- **East face (points 4 and 7):** the whole long band, 76:11 to 31 and the closing words, 18 m, in the original's own woven strokes instead of three loose rows of type; its fields with finer and more spirals, plum ground, small rose flowers. The old letters taken out: 390 KB less to load.
- **Front:** «يا احكم الحاكمين», «يا احسن الخالقين» and, on the inner long panel right of the iwan, «يا معين من استعانه» after the original (37 of 42 names, three of four panels).
- **Found:** pictures of a room for mirrors, taken while the scene is still being put together, come out black; taken again with the third frame they are right.

## 2026-12-24: pass 14, fourth step: the great hall's south side, bay by bay
- **Reviewed by:** the scores after pass 13 (point 6); the session's own look beside dh-hall-bays, dh-hall-bays-wide, dh-hall-corner, day and night.
- **Ten bays anew** (`hall-bays.js`): deep pointed recesses of cream brick, their sides and soffits lined with one long tile panel, spandrels with navy roundels, lozenges of glazed headers, wooden doors under coloured fans, slim gilt lattice windows, ledges that stand out between the piers.
  Before: a flat wall of brown brick with two endless strips of scrolls.
- **Piers:** blue threads in long hexagons with gold stars on small cut glass, pale carved marble feet, as on the photos. **End walls:** gold knots and blue threads can be seen from across the hall.
- **Front, after a sharp daylight picture (dh-front-low):** seven more names after the original (35 of 42 now, and two on the long panels); finer scrolls in the pier strips, closer small flowers in the corners over the arches and in the long panels, their true colours; dull violet-brown rails with a full-height lattice and scalloped boards.
- **Left:** the roundels' words, the pier with the names of God, the sixth to tenth bays' verses (no near picture).

## 2026-12-24: pass 14, third step: 28 more names on the piers after the original
- **Reviewed by:** two blind readers (`reviews/2026-12-24-pass14-read-back.md`); the session's own look, day and night.
- **Front, six pier strips:** 31 of the 42 names stand now in the original's own strokes (3 before, and 9 drawn less well on other sheets, drawn anew); two of them, «يا سامع الدعاء» and «يا اسرع الحاسبين», were plain ornament until now. Letters packed: 36 KB for all, instead of 68 KB for twelve.
- **Great hall by day:** the glass dark and quiet with few hard glints, carpets darker and rosier, as on int2015-2 (scores' point 6: "bright confetti"); by lamplight as before.
- **Left:** seven names in the shared hand, four fields plain (NOTES.md, table of inscriptions).

## 2026-12-24: pass 14, second step: the great hall's end walls and sura 87, the zarih's south band in its own hand, the clock tower's strip
- **Reviewed by:** the scores after pass 13 (points 5, 6, 8); blind readings and a comparison letter by letter with the photos (`reviews/2026-12-24-pass14-read-back.md`); the session's own look beside dh-hall-end, dh-hall-end-whole, dh-tower-strip, bl11, day and night.
- **Great hall, both end walls anew** (`hall-ends.js`): five bays standing under the five rows of vaults (they were 0.85 m off), three deep arches hung with buttoned leather over curtains (east) or glazed doors (west), blind arches with small windows, gold plaited squares, blue and gold roundels,
  long panels with rosettes, the hall's name, carved pale marble. The capitals that hung before the band are gone: no picture shows them.
- **Sura 87**, 18.8 m, the largest writing of the inside, was missing: gold mirror letters after the original. **Sura 82** opposite: its places cannot be read yet, plain turquoise.
- **Zarih, south side:** 76:1 to 76:5 in the original's own woven strokes instead of two plain lines.
- **Clock tower:** the blessing in square letters instead of a flower pattern; its walls of pale stone slabs instead of stained render.
- **Great iwan's door:** the marble's carving is shallow now, with rusty veins, not printed grey; the iron gate's rings are round and held by gilt clasps.
- **Measured calm** (load 2 to 4): in README. **Not changed:** the galleries' tile (point 10): laid beside mh-04 and os2117 the motifs and their size are those of the photos.
- **Left:** the hall's south wall verses, sura 82, dado's height (NOTES 38i), hall of mirrored piers, the street's gateway and shops (point 9), names and long bands of the sides.

## 2026-12-24: pass 14, first step: the zarih with its own writing and real metal, green light over the ledge, the framed permission to enter
- **Reviewed by:** the scores after pass 13 (points 1, 2, 5, 10); blind readings (`reviews/2026-12-24-pass14-read-back.md`); the session's own look beside os1574, os1575, os1415, os0571, pano2014, dh-tomb-up, day and night.
- **Zarih, writing:** the blue band's three sides begin and end at the right words now, raised in gilt, in two plain lines (the original weaves them); the framed prayer whole; four gilt half-verses in place of a printed cloth of one season; the red line on the green silk and four names of God with their letters' own edges.
  Two names shown before («عادل», «غياث») had been misread: gone.
- **Zarih, metal:** gold and silver mirror the chamber round them; crown flowers with their shells and beaded ovals; carved marble step, silver foot; steeper cloth; real bouquets in the vases.
- **Tomb chamber:** green above the ledge, clear silver under it; the ledge with its two bands of cut pyramids and clusters of glass prisms, amber in the middle; borders stand out from the fields; darker, redder carpets; lighter partition.
- **Porch:** the permission to enter in its frame; the back wall's true star tile and beaded line; lighter brick. **East side:** the greeting over the iwan's door whole; three panels on two storeys, «بسمه تعالى» with each. Arabic lines on the signs of the ways in.
- **Found:** a mirrored picture for metal must be made at the very start: made later it comes out black. **Left:** the blue band in the original's hand (a drawing failed its blind reading, 11 faults); three names not read back without a doubt; the original's red for the name of God; low arches beside the zarih are broader in the photos; the east face's long band.

## 2026-12-24: pass 13, eighth step: the tomb chamber's ledge and dark glass, the mosque's columns, paler stone foot
- **Reviewed by:** the orchestrator's two reviews of this pass (`2026-12-23-pass13-first-step`, `2026-12-24-pass13-second-step`); the session's own look beside int2015-1, dh-mosque-floor, dh-west-day, day, night, phone.
- **Second review, done here:** point 1, tomb chamber: calm dark glass with few bright points instead of an even green-grey speckle, green only near its lamp; point 2, the ledge: a dark cove with a fine net and clear cut drops every 0.3 m, instead of large pale crumpled blocks; point 3, the mosque's columns: rose-buff,
  lighter, standing on the floor without a foot, no slab over the capital; point 4 in part: the pale stone foot round the whole shrine by the colour read on dh-minaret-east-low.
- **First review:** its points 1 and 2 (bands, great hall) were done in the steps before. **Still open from both:** the middle aisle's vaults as narrow kites in rings, darker hall by day, star nets under the arches, lozenge rows between them, the tile field round the pointed doors; west side's brick strips and black
  inner bays; the great iwan's side walls in turquoise and white; frame times measured calm (the machine was busy all night, load 13 to 19).

## 2026-12-24: pass 13, seventh step: three names after the original, the canopy's verse whole
- **Asked for by the owner:** every text anew; the order is the list of all writing made beside us (157 rows). **Reviewed by:** a blind reading (`reviews/2026-12-24-pass13-read-back-piers.md`); the session's own look, day, night, phone.
- **Canopy over the way in, 17:80:** every sign below the line was cut off by the board's edge. The verse stands in the middle of its strip now, as on dh-front-side, with all its signs.
- **«حسين», «حسن», «علي» on the piers** drawn stroke by stroke after four pictures laid over each other; the nine names drawn before made a tenth smaller, with a margin of ground.
- **Prepared:** such sheets for all 42 names (NOTES.md, "Names on the piers, second reading").
- **Left, in the order of that list:** the other names and long panels of the front; both faces' long bands (76 east, 62 west); side iwans (85); three panels of 37:180-182 with «بسمه تعالى»; the great hall's 87 and 82, its verses over the bays; zarih's bands, gold verses, framed prayer; frame at the great iwan's door;
  six more shields. The hall of mirrored piers between tomb and great hall. The east wall 0.4 to 0.6 m farther out.

## 2026-12-24: pass 13, sixth step: the minarets' feet, their two suras drawn after the original
- **Asked for by the owner:** every text anew. **Reviewed by:** blind readings (`reviews/2026-12-24-pass13-read-back-feet.md`); the session's own look beside dh-west-above, v-e73jxx9-26.7, dh-front-day, bl18, bl07, day, night, phone. `check-texts` clean.
- **West minaret, lower band: sura al-Sharh (94)** instead of plain scrolls; **east minaret: sura al-Qadr (97)** instead of a font's letters. Each was read off a sheet made of seven and five pictures and film stills, every one solved as a camera beside the same round shaft,
  unrolled and laid over the others. Nearly every word of both is seen now; what is ours is named in NOTES.md. The maker's signature is left out.
- **The shaft's tiles as they are:** twelve lozenges round, not fourteen, with their own flowers, vines and rust knots, after a film taken at arm's length; strip of white stars, yellow roll and vine drawn anew. The strips turn upward where a wall is met.
- **Sizes put right:** writing 0.61 m high (was 0.78), stone foot 1.45 m with its moulding, narrower than before.
- **Method:** letters noted by eye on the common sheet, led along its ink by machine; small signs followed round their edges. About 65 minutes for 10.6 m of interlaced thuluth, sheets included.
- **Left:** the east wall should stand 0.4 to 0.6 m farther out (NOTES.md); the last words of the east band behind a board.

## 2026-12-24: pass 13, fifth step: the east minaret's own sura, words in the tent, the hall's own carpets
- **Asked for by the owner:** every text anew, and the tent. **Reviewed by:** the orchestrator's points on the tent and carpets; two blind readings (`reviews/2026-12-24-pass13-read-back-shields.md`); the session's own look beside dh-tent-1, -2, -3, os0476, int2015-2, day, night, phone.
- **East minaret, upper band:** sura 99 in its own layout, drawn after its own photos in the script library, in place of the west one's words turned. How far each band is turned was solved from two cameras each: east 50, west 14 degrees (was 57 and 11).
- **The tent's shields:** the ring of leaves and flowers as printed; on two of them the words, drawn after the picture and read back blind. The first and the fourth to eighth stay without words: NOTES.md says why.
- **Banners:** inside, three of the four printed sheets with their tables and blessings, read word by word on a picture of 5184 px; by the way in, the turquoise banner with paper notes and two lines of verse instead of a blank screen.
- **Around them:** three times as many and smaller pennants, higher heaps of loose earth.
- **Carpets of the mirrored hall, tomb chamber and north hall:** the hall's own carpet knot by knot (shared library), 2.5 x 3.5 m, turned the right way; it was 4.0 x 2.75 m across.
- **Sources:** a section "Official sources".
- **Left:** minarets' lower bands, east and west faces, side iwans, halls and zarih in the original's hand; oranges with more fruit; tent's trodden ground.

## 2026-12-24: pass 13, small step: clay tablets before everybody at prayer
- **Asked for by the owner:** it is Shia prayer, so everyone praying has a clay tablet (mohr) before them. After dh-hall-prayer (Eid prayer in this very hall): round buff tablets on a long green runner before each row; before those who pray alone the tablet lies on the carpet, under the forehead of those who kneel.
- **Socks, not shoes, on the carpets** (colours only; the shape is still the library's shoe). The women's row, which ran into the screens, now stands wholly behind them.
- **Reviewed by:** the session's own look beside dh-hall-prayer, day, night and phone.
- **Left:** in the shared library the forehead stays 6 cm above the ground in prostration (reported); hands raised in qunut, wrapped bread and bags of shoes beside the runner; green runner without folds.

## 2026-12-23: pass 13, fourth step: the Fatimiyya tent after its own pictures
- **Reviewed by:** the session's own look beside dh-tent-1 to -9 and dh-mud-house; a blind reading of the verse without a fault.
- **Checked by the orchestrator, 24 Dec, 00:30:** beside os1909, os1912, os1915, os1919 and os1935, day and night, console clean; walking test over all floors reaches every named place; chip 5.8 to 7.7 ms least in and by the tent (load 13 to 22). Left against the photos: the white and black printed banners along the net, shields without words, orange trees with too little fruit, ground too smooth, the mounds too flat, pennants too few and too large, a large blank teal screen by the way in.
- **The Fatimiyya tent as its pictures show it:** low wall of mud plaster, dark green net on tubes, a row of round shields, strings of black pennants, the mud house one can enter (plank door, grilles, lanterns, banner with 33:33), the plot of symbolic graves of al-Baqi behind its fence, round bed with a lamp pole, bitter oranges and palms, palm-frond screen and cloth arch at the way in. The black cloth, stone rim and nine flags of before are gone.
- **Not yet:** the words on the shields (ready and checked by machine, but their final drawing has not been read back blind: the shields stand without words); the culling lists were not made anew after this step; the green light in the house's grilles does not show from outside by night.

## 2026-12-23: pass 13, third step: the west face after its photos, the mosque inside after its photos
- **Reviewed by:** the scores after pass 12 (point 2, west face; east face's black panes); the session's own look beside dh-west-day, dh-west-near, dh-mosque-floor, dh-mosque-wall and dh-mosque-mihrab.
- **West face is no mirror of the east any more:** its lower bays are glazed, the one by the minaret under a teal sheet; two air coolers stand by the corner, not four. Its long band is written, but no photo lets it be read: scrolls stay.
- **Mosque inside, after its first pictures by day and without carpets:** pale glazed brick with sky blue joints, a dado of green onyx in two courses, an onyx floor with rusty veins that shows round the carpets, gold-brown curtains on rods, and the prayer niche's navy tile. The niche's wall follows from the qibla; which bay is assumed; its strip of writing is not legible: scrolls.
- **Panes** of doors and windows outside give back court and sky instead of being black.
- **Left:** the mirrored hall of piers between the tomb and the great hall (dh-pierhall-1 to -10) is not built yet: next step, and it moves the great hall north.

## 2026-12-23: pass 13, second step: ordered mirror work over the tomb, the great iwan's star tile and gold door
- **Reviewed by:** the scores after pass 12 (points 1 and 6); the session's own look beside dh-gold-door, dh-tomb-up and dh-mirror-near. New evidence: the shrine's own site.
- **Tomb chamber, mirror work anew:** small slanting lozenges, each halved into two panes that show what lies along their own mirrored ray; on the arms' walls tendrils of whole glass bars with lobed leaves full of small amber and green pieces; the ledge a clean row of glass prisms; the dome one smooth low bowl under a great star of long crossing lines. Green only where the lamp over the zarih reaches. Onyx dado honey white with rusty veins. Cheaper than before (chip 4.5 against 6.4 ms, looking up).
- **Great iwan's back wall, measured straight on:** the star net constructed from ten-sided and bow-tie tiles at its true size, its border of small flowers, the window's field of six-sided rings in a zigzag edge. The marble round the door is 3.67 m high, not 4.2: mended, with carved corners and a twisted roll; the leaves have their gilt shields and enamels.
- **Left:** the names in the mirror («محمد الجواد» and others stand on the photo) are not drawn yet; the enamels' words are not legible: scrolls; the iwan's side walls and porch keep their former tile.

## 2026-12-23: pass 13, first step: writing from the first frame on; the great hall's mirror vaults as they are
- **Reviewed by:** the scores after pass 12 (`reviews/2026-12-23-scores-after-pass12.md`), the orchestrator (blank bands); the session's own look beside dh-hall-up. New evidence: the shrine's own site.
- **No blank strip any more:** until the sharp writing of the Verse of Light and the west minaret has come, the bands show a small far picture painted from the same drawings (`letters/band-first.js`), from the first frame on.
- **Great mirrored hall, overhead, anew:** after a picture straight up. The middle aisle is broader (5.3 m) and laid with folded fans of glass round roundels, two fields with a black shaft; smooth domes at its sides, flowered ribs with gold threads, round grilles in the capitals. The amber bay has its deep pointed hood of fans; the south wall its true windows and two bands.
- **How the glass works now** (`crisp-mirror.js`): each facet follows its own mirrored ray and gives back what stands there: carpet, doors, marble, lamps. No noise, no lights; the hall costs less than before.
- **Mended:** the wall hid the doors to the porticos from the hall's side.
- **Left:** ribs a little brown; the hall's bands are not legible; the door places against the piers (NOTES.md, the south hall).

## 2026-12-23: pass 12, closing: the frame at the ends of the line, lit writing by night, lamps in the mirrors
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass12-fifth-step-orchestrator.md`, `-sixth-step-`). No drawing was changed.
- **Verse of Light:** the bare strip beside «قال» is gone: the frame closes on the line's ends; the writing is not stretched. **By night** the three panels and the west minaret's band are lit as from the eaves.
- **Dome by night:** the pattern stays visible under the lamps: white shines, turquoise and blue sink.
- **Mirror work of the tomb:** the lamps burst in the panes that happen to face them, small, hard, white or green, and go out as one steps aside.
- **Left, for pass 13, in this order:** (1) sura 76 on the east face: traced whole from c2017-4, waiting for a letter's name on each of its 1640 strokes, then a blind reading; (2) the east minaret, when the library's drawing reads surely; (3) many-storeyed names on the piers, the zarih's band; (4) the tomb's vaults in star fields that meet edge to edge, a neat row of pendants under the ledge (bl12); (5) roofs seen from above: plant, pipes, seams, cables; (6) paving with bl07's long diagonal bands; (7) square, iwan and mirrored hall under 6 ms; (8) the street's columned entrance.

## 2026-12-23: pass 12, ninth step: the Verse of Light and the west minaret's sura drawn after the original, a silver ceiling
- **Reviewed by:** two blind readings (`reviews/2026-12-23-pass12-read-back-bands.md`), the orchestrator (fourth step, point 1).
- **Verse of Light:** the script library's drawing of the whole line over the front, with the leaves behind it; it loads when one is near enough and stays sharp at arm's length. **West minaret:** sura 99 all round, turned so that the photo's stretch looks where it does on the photo. What no photo shows is named in NOTES.md.
- **Mirror work over the tomb's cornice:** was dark green all over. On bl12 the glass is silver, brown and gold, green only where the green lamp reaches, with hard white sparks. So now.
- **Measured** (load 8 to 9, chip least, ms): opening view 5.5 by day, 5.9 by night, front 6.8, the band from near 5.4, tomb looking up 6.0, phone 4.3.
- **Left, worst first:** sura 76 on the east face (traced, 0.98 / 1.00, but its 1640 strokes are not named yet, so not shown); the many-storeyed names; the zarih's band; the east minaret; the tomb's vaults in star fields that meet edge to edge and a neat row of pendants under the ledge (bl12); smaller diagonal slabs in the square (bl07); clock tower's neighbours, street with its columned entrance.

## 2026-12-23: pass 12, eighth step: the greeting on the roof after the original, a dome that keeps its colours from afar
- **Reviewed by:** a blind reading of the greeting (all ten words, no wrong one; the closed ring it found under the kaf is so on the photo), the orchestrator (second step, points 1 to 3); all standing checks run anew: hidden lists, culling 16 px at worst, 77 of 77 jumps, flood fill clean.
- **Greeting:** the red letters followed round their edges on c2015-minaret at full size; no font any more.
- **Dome and shafts from afar:** a picture seen small mixes its colours to one grey. Now the parts are drawn asunder again there, so white, turquoise and ochre stay apart, as on bl07; the glazes a little whiter and bluer.
- **Paving** with darker joints; **clock tower** with stronger streaks of rain.
- **Measured** at load 6 (chip least, ms): opening view 5.5 by day and 5.9 by night, square 7.0, iwan 7.4, front from near 6.2, mirrored hall 7.0, tomb 6.1, east court 5.3, phone 4.3.
- **Left:** square, iwan and mirrored hall stand 1 to 1.4 ms over the aim of 6; the greeting's letters are flat.

## 2026-12-23: pass 12, seventh step: nine names proven, mirrors that mirror, the zarih's metal
- **Reviewed by:** the orchestrator (gate for sacred texts; zarih beside bl12), a second blind reading of the final drawings (`reviews/2026-12-23-pass12-read-back-names.md`), the scores after pass 11 (points 1 and 7).
- **Names:** «الله», «محمد», «فاطمه», «محمد بن علی» twice, «علی بن الحسین», «علی بن موسی», «یا منور القلوب» and «یا ستار», drawn anew letter by letter, spelt by the machine, read back without a fault. The rest keeps the shared hand.
- **Mirror work of hall and tomb:** every pane gives something back, each tilted its own way: the red of the carpet, a window, a lamp, the dark of the vault (bl12, int2015-2). No picture of the room is drawn for it: the pane works out from its own mirror direction what it would meet.
- **Zarih:** the grilles have fat turned balls that almost touch, in silver; gilt is warm and dark in its hollows; the doors' medallions silver-blue; the written band's enamel faded to mauve, as on bl17.
- **What was done differently:** traced strokes first gave speed and then a mistake; noting a few points a letter by hand and letting the line follow the ink is slower (two minutes a name), yet every stroke has a name and can be proven.
- **Left:** «یا قدیم السناء» did not pass; the many-storeyed names; the zarih's band is still set type.

## 2026-12-23: pass 12, sixth step: names taken back until they are proven
- **Reviewed by:** the orchestrator: a text goes live only when its strokes are named and the final drawing has been read back without a fault (TASK.md, "Gate for every sacred text").
- **Taken back at once to the shared hand:** «علی» and the 20 other names in which the blind reading had named a fault or which it could not read. The builder had mended some of them after the reading and published them without a second one: that was wrong. «محمد», «محمد بن علی» (two) and «فاطمه» stay while they go through the gate.
- **Sura 76** (east face) is traced, but not shown: it goes through the same gate first.

## 2026-12-23: pass 12, fifth step: 25 names on the piers drawn after the original
- **Reviewed by:** a blind reading (`reviews/2026-12-23-pass12-read-back-names.md`), whose worst points are mended; the builder compared each with its photo.
- **Names:** «الله», «محمد», «علی», «فاطمه», the Imams' names and the invocations now stand as the calligrapher stacked them, in fields of the size measured on the photo. Eleven that a cable, a stand or blur hides keep the shared hand; six stay unread and plain.
- **What was done differently:** no points were noted by hand for 23 of them. The two photos of the front were matched whole (1933 points), every medallion fused from both, its ink thinned to its middle line, each line led straight on through the crossings, then our own nib laid over it. Three minutes for all; what needs the eye is the dots. The first automatic dots were wrong in 9 names.
- **Left:** as in the entry above, without the names.

## 2026-12-23: pass 12, fourth step: the front's right panel (89:27 to 30) drawn after the original
- **Reviewed by:** a blind reading (`reviews/2026-12-23-pass12-read-back-fajr.md`); laid over the photos by the builder, looked at day and night.
- **Basmala and 89:27 to 30:** every stroke, dot and mark after c2018 and c2017-1; the same field, scrolls and cusps as on the left panel, for the photo shows a pair.
- **What was done differently:** two poor photos make a fair one: a night picture with noise and a phone picture in the rain, both laid flat, registered piece by piece (correlation 0.9 all along) and averaged. The noise of one is not in the other. What neither had shown could be read: the glaze's dim lams of «الله», the vees, the kasras.
- **Kept on the front's own sheet** and not on the library's new `inscription`: the panel's cusped field, its scrolls and the floodlight by night belong to one sheet, and at this height nobody stands nearer than three metres.
- **Left:** names of the piers, sura 76, roof greeting, zarih; the Verse of Light and sura 99 come from the library.

## 2026-12-23: pass 12, third step: surfaces by numbers: truer glaze, rosy paving, weathered walls and used grounds
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass12-first-step-orchestrator.md`: surfaces and light everywhere) and the scores after pass 11 (points 3 and 10). The builder measured the same fields on photo and frame (mean lightness, chroma in Lab) and looked at them side by side, day and night.
- **Tile of the front, sides, bands and shafts:** had been greyed to half its colour after one rainy photo. Now by the sunlit ones: strips of the front L 48, chroma 8 before; 61 and 11 now; photos 59 to 70 and 12 to 13. The shared glaze (`src/lib/shrine/glaze.js`) lays every tile a little tilted and toned, with joints and chips; the sun's sheen breaks up on it.
- **Recesses:** iwan, porch and galleries by day half as bright as before beside the lit front, as on bl09 and mh-04.
- **Paving of court and square:** buff with rosy, salmon and grey slabs, worn patches, stains, some slabs polished and some not: square L 67, a 3, b 14 before; 72, 4, 11 now; bl08 80, 4, 10.
- **Walls** (brick, render, stone, plaster): streaks of rain from the eaves, grey splash at the foot, paler stretches. **Yards, car park, street:** bays poured anew, water stains with a rim, dark drops, tracks.
- **What was done differently:** numbers before taste. The reviews had said "greyed" in five passes; one measurement of both pictures showed how much, and which photo had misled us.
- **Cost:** none that can be measured beside the live version on the same machine.
- **Left:** the dome is ochre beside bl08 (chroma 19 against 9), though not beside c2017-3; mirror work does not mirror; the zarih's metal and the red light behind its grille.

## 2026-12-23: pass 12, second step: sura 105 drawn after the original, the great iwan's side walls
- **Reviewed by:** the orchestrator (pass 11, second step, points 2 and 3), a blind reading of the letters (`reviews/2026-12-23-pass12-read-back-fil.md`); the builder laid the drawing over the photo and looked at both at the same size.
- **Sura 105, the front's left panel:** no font any more: about 330 strokes and marks read off c2018 at full size, laid down with a pen of our own: two interlaced storeys, the close fence of uprights, the long stroke through the middle, which had been a mere line before and is the yeh of «في». The field with its cusps, gold edge, scrolls, rosettes and gold clouds after the same photo.
- **Great iwan:** its side walls were one plain field of stars with two small openings. On mhr-48 and mh-04 they are parted by brick into storeys: a broad arch into the porch, a band of yellow tile, over it a broad balcony with its rail. Built so. The vault has fewer, larger tiers with taller upright panels; the portal's marble is warmer.
- **What was done differently:** the middle lines were not placed by hand but found: a few points a stroke, noted on the enlarged photo, and between them the line follows the ridge of the photo's ink (`letters/trace.py`). A panel of 5.3 m took 25 minutes in all; the first fit already lay within 3 % everywhere.
- **Left:** the Verse of Light, sura 99, the right panel, the east face, names, roof greeting and zarih still have the font's letters; the iwan is about 1.5 m deeper behind the arches than the photos suggest.

## 2026-12-23: pass 12, first step: the south hall's mirror work silver again
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass11-second-step-orchestrator.md`, points 1 and 4) and the independent scores after pass 11. The builder looked at it beside int2015-2, day, night and phone.
- **Mirror work:** pass 11 had made the pattern legible at the price of nearly black vaults with white lines. The panes are silver-grey now, ribs a warm grey, the net over the vaults quieter; the dark joints still draw the pattern.
- **Prayer rows:** two straight rows of men and one of women shoulder to shoulder toward the qibla; the women no longer stand against the screens, those who walk about keep to the other half of the hall.
- **Left:** the panes do not mirror the windows; the bay in pale blue daylight is fainter than on the photo.

## 2026-12-23: pass 11, second step: the great iwan's vault in true tiers, mirror work whose pattern reads
- **Reviewed by:** the independent scores after pass 10 (points 1 and 4). The builder looked at the frames beside mhr-48, mh-04 (both brightened), int2015-1, bl12 and int2015-2, by day and night.
- **Great iwan's vault:** no longer rows of small shells laid on a curve, which read as a print, but level tiers of folded cells in real relief: two upright green panels, heads leaning forward to the foot of the next tier, kites between, each tier a hand proud of the one below; dull olive green with ochre tips. The great arch and the lower ones carry one row of large ringed stars on their undersides, as mhr-48 shows.
- **Mirror work of the tomb and the mirrored hall:** the random light and dark of single panes had drowned the drawing. Now the pattern the glass is cut in (star net, scrolls, panels in toothed guards, the hall's ribs and net) comes first and a pane's own flash second; the light over the tomb's cornice is greyer, the prisms are quieter.
- **Grounds of the written bands** (minarets, east face, halls): colours read off the flat photos again: nearly black violet and navy instead of a bright blue, dimmer scrolls behind the words, a brighter gold crest, the tiles' hair joints. No letter was touched.
- **What was done differently:** no new pattern was drawn; every sheet was there, hidden under noise. Raising the sheet's contrast and lowering the per-pane contrast took ten minutes and changed more than two passes of finer facets.
- **Left:** as in the entry below, without its points on the iwan's vault; of the mirror work the coloured flowers' true places, the arms' vaults with raised star ribs (bl12), the red-glass chandeliers of ls28.

## 2026-12-23: pass 11: porch, porticos and upper galleries rebuilt, north hall, mosque, the missing shops
- **Reviewed by:** the independent scores after pass 10 (`reviews/2026-12-23-scores-after-pass10.md`), which open this pass: its points 2, 3 and 6. The builder looked at each part beside the photos named, by day and night.
- **Wrong until now, mended after bl14, ls27 and mh-04:** the side porticos had a pointed vault; both photos show a **low coved ceiling with straight edges**, its border of beads running round all four sides. The cross arches stand under flat-topped walls, the wall panels are taller and their medallions smaller against them, the sun is a fifth smaller, the carpets lie across the passage edge to edge.
- **Which side is which:** bl14 is the west portico (mh-04 shows the same desk, bracket and yellow wall in its left bay). The carved **shoe desk** now stands there on the outer side, whole, with cases, hatch, arched panel, frieze and crest; the east bay has the **boarded shoe store** of mh-04 with its doorway. New at both: the **tiled bracket** on which the arch comes down without a pier, and by the west pier the gift box on blue legs and the plastic chair.
- **Upper galleries:** every tile field drawn anew after c2018 at 6000 px (measured there) and mh-04 for the colours by day: ten-petalled rosettes, banded undersides, zigzags between the bays; the wooden end window, a loudspeaker, a case. A sliver of sky beside the back wall is closed. The pale patch the orchestrator asked about is true sunlight.
- **Porch:** suns in rings of small pieces as bl14 shows them from near, instead of large stars.
- **North hall (assumed, no picture; a seventh search gave none):** the middle axis is free of columns, wall piers, sunk ceiling fields, window frames, people. **Mosque inside:** the columns' brown stone, fine cream carpets, green pennants (ms2). All plain rooms: light now has a side, columns cast shade at their feet.
- **Was missing:** the shops on the far side of Astaneh street, opposite the square, where bare ground lay: twelve rows after a street film, with pavement, poles, wires and trees. Kind C, each shop D; the boards carry no words.
- **No lettering was made or changed** (it waits for the shared method): words read and checked, the hand not yet the original's.
- **What was done differently:** looking for what the photo contradicts in the shape before refining the surface; a border that runs straight showed the vault to be wrong after nine passes.
- **Left, worst first:** all lettering; mirror work of tomb and hall (scores, 1); the iwan's vault cells (4); the street running south from the roundabout and the row west of the shopping building; library's iron door and museum's pieces; paving of square and east court (10); grounds of the minarets' and the east face's bands; the far city from the air (8).

## 2026-12-23: pass 10, after the closing: no word outside its field, quieter ground, small lamps
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass10-sixth-step-orchestrator.md`, points 1 to 4).
- **1 Words on the ornament:** «بسم» and the end of the line of the left panel, and two tips on the right one, stood outside the dark field; both lines are drawn a little smaller until they are drawn anew.
- **2 Ground of the middle panel:** dim, uneven little spirals instead of a regular net of circles. **3 Borders:** small palmettes by turns at either edge on a thin stem, as c2018 shows them enlarged.
- **4 Lamps:** bl08 shows the strings running from the eave across the written band down over the court, so they stay; bulbs smaller and closer together (they were too large and 0.9 m apart).
- **Left:** as in the entry below; the near view of the front to be timed again on a calm machine.

## 2026-12-23: pass 10, last step: best photos of every text, and the true grounds of the front's writing
- **Reviewed by:** one who knows the shrine: the texts are not good and do not resemble the originals. The words are read and checked; the hand is not yet the original's. No more bands or names are made with a font.
- **Photos:** every text's best photo at full size, laid flat with its scale (NOTES.md, "Best photos of the texts"; `letters/flats.py`). Two photos held until now as previews of 1920 px are 6000 px wide: c2018 shows the whole front band crisply, c2015-masjed the east minaret's band from about verse 5 to 8, which had been reckoned, not seen.
- **Grounds after c2018, beside it at the same size:** side panels with their cusped field, gold edge, blue-grey scrolls and pale border (they were plain hexagons); the middle panel's fine teal spirals and slate border; the medallions' cusped outline with a gold edge.
- **Left, worst first:** all lettering to be drawn anew stroke by stroke after the flat photos, with the shared library's coming method; the minarets' crest and vine beside the flat pictures; grounds of the east face and halls; then the list of the entries below.

## 2026-12-23: pass 10, closing: the porch's wall, closer names, brushed steel
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass10-fifth-step-orchestrator.md`, points 1 and 2, and its word on the coolers' steel).
- **1 Dark blotches behind the porch's arches:** two causes: thin brass (chains, lamp frames) cast smeared shadows there, and the wall's tiles differed too much in tone. Both mended.
- **2 Names falling apart:** the pieces of a word stand close, the next over the tail of the one before. Looked at by the builder, not read back again.
- **Coolers:** brushed steel that mirrors sky and ground; a finer grain.
- **Left:** points 3 (the middle band looser than c2017-1 between «نار نور» and «لنوره», the fence of uprights) and 4 (lamps before the band: so on bl08, their height to be measured); otherwise as in the entry below.

## 2026-12-23: pass 10, sixth step: names of the piers, denser bands, shared flags, cars and motorcycles
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass10-fourth-step-orchestrator.md`, points 1 to 3) and a fourth blind reading of the letters (`reviews/2026-12-23-pass10-read-back.md`).
- **Names on the front's piers:** in real thuluth, stacked in the medallions as on the photo. Three more read on c2017-1 enlarged: «یا احکم الحاکمین», «یا اعدل العادلین», «یا اسمع السامعین»; now 36 of 42.
- **Bands denser:** heavier strokes, words nearer to one another, more uprights drawn on to the edge, small quiet filling marks. The right panel of the front follows the piece by piece reading in the library (`src/lib/script/laid.js`): two rows laced through each other, the last yeh turned back into the long line. For the other bands our own table with crossing uprights is kept: there the library's `through` runs across dots, and it leaves out more signs.
- **Flags:** cloth in the wind from `src/lib/flags.js`: the national flag 2.6 m long (it was half too small), the green ones, the dome's on a pole of its own beside the finial and larger (bl07, c2017-4), the nine of the tent.
- **Cars and motorcycles:** the shared ones, 11 kinds, lamps by night; our own drawings are gone.
- **Point 4, lamps before the band:** strings of lamps run from the roof edge down over the court on bl08 and bl02 and do cross the band seen from the front: kept.
- **Left, worst first:** uprights still less like an even fence than on the photos, for this hand's letters are broader; zarih's band, roof greeting, signs, canopy board in set type; six names, three long panels, the west face, the west minaret's lower band, the frieze under the dome unread; square Kufic of dome's base and seminary panel with the library's `bannai.js`; awnings and tent cloth with the shared cloth; seminary's cells; mirrored hall's chandeliers; opposite side of the streets.

## 2026-12-23: pass 10, fifth step: the two water coolers at their true size
- **Reviewed by:** one who knows the place gave size and shape; the builder looked at them by day, night and on the phone.
- **Coolers:** square blocks of 1.2 by 1.2 m, 2.5 m high, 1.5 m apart, a drinking place on all four sides, disposable cups on all four corners (they were narrow cases of 0.6 m). Brushed steel, three taps a side, tray and grate, louvred head: as such coolers are elsewhere (C). One can walk round them; two people stand there; the site map has their true squares.
- **Notes:** a table of every flag, banner, string and cloth seen on the photos, for the shared flags and cloth.
- **Left:** as in the entry below.

## 2026-12-23: pass 10, fourth step: the long bands: words at their places on the photos (the hand not yet the original's)
- **Reviewed by:** an independent worker who was not told the texts read every band back from pictures, three times (`reviews/2026-12-23-pass10-read-back.md`); the orchestrator's reviews of the second and third step. The builder looked at each band beside its photo.
- **How:** the photos' originals (up to 8320 px) were laid flat, round the shaft for the minarets, straight for the walls, and the place of each word, on the finest ones of each joined piece of a word, read off (`letters/lay.py`). The words stand there in the shared thuluth of `src/lib/script/`. `letters/bake-bands.py` adds what these originals do: uprights of the lower words run on to the upper edge across the words above, never through a dot, a hamza or the name «الله»; every vowel sign is set nearest its own letter or left out.
- **Minarets, upper band:** sura 99, with the crest of gold palmettes and scrolls (points 1 and 2 of the second step's review), and new strips of vine with white buds over and under it (point 3). The band was a sixth too high; mended by the shaft's width. **Lower band:** sura 97 from bl18, with everything round it: brick, vine, yellow roll, a strip of small white flowers.
- **Front:** the Verse of Light with all 56 words in their places, spelled as there («السموات», «كمشكوة»), larger and denser (point 4); suras 105 and 89 in fields with pointed ends. **East face and halls:** sura 76 stacked three deep as on c2017-4. The three small panels too.
- **Mended:** the halls' buttresses carried a cut-off piece of the Verse of Light; now plain scrolls.
- **Third step's review:** coolers of brushed steel, a round-edged tray, the drain at the back; plain ground in the tent; the box and the page now tell the date of 923 AH with the same care. The coolers' place is confirmed on site.
- **What was done differently:** reading places off a flattened photo first and only then drawing. **Judged since by one who knows the shrine: the writing does not look like the original's.** It is a font's letters at the original's places.
- **Left:** names on the front's piers, zarih's band, roof greeting and signs still in set type; nine names, three long panels, the west face, the west minaret's lower band and the frieze under the dome unread; awnings, tent cloth and flags wait for the shared cloth; the shared cars (`src/lib/cars.js`) to be tried; seminary's cells.

## 2026-12-23: pass 10, third step: the Fatimiyya tent, two water coolers, lighter daylight in the east court
- **Reviewed by:** one who knows the place, on the live scene. The builder looked at the court from the same spot, by day and night, and walked it.
- **The round ring is the Fatimiyya tent:** renamed everywhere, a file of its own (`fatimiyya-tent.js`); ring and cloth keep their size. The printed cloth, a bin and a dark patch had been taken from a film that shows another thing, gone today: now plain mourning cloth, plain flags, no words. No picture of the tent was found.
- **Two water coolers** stand where they really are, before the red and blue awnings; the three assumed ones are gone.
- **Daylight** away from the front court: the shade is no longer almost black, walls facing away from the sun are pale as on the drone pictures. Bench tops are of one piece. People in the east court keep their detail farther off.
- **Left:** the cloth's pattern and the flags of the tent (no picture); the open points of the entry below.

## 2026-12-23: pass 10: the dome's true outline, the iwan's walls and gates, mirror glass, star work, the written bands as the originals have them
- **Reviewed by:** the independent scores after pass 9 (`reviews/2026-12-23-scores-after-pass9.md`), which open this pass, and `reviews/2026-12-23-pass9-orchestrator.md`. The builder looked at each part beside the photos named.
- **Dome** (orchestrator's point 1): its outline was measured on three photographs together (480 points, three cameras, one profile) and rebuilt: widest low, at 21.6 m, then long, nearly straight shoulders to the point. Under it the ledge of turquoise rolls and chequers stands out on its own, over two rows of small yellow piers (they were plain scallops). The drum's yellow is quieter, its flowers small and many. The lamps on the strings are half as large; the slits in the tin roof at the base's corners are closed.
- **Great iwan** (points 3 and 6): the back wall's stars were a seventh too large; the side walls have their own field, small rosettes on warm grey-green, and the panel under the little galleries is yellow star tile (mhr-48, bl09). The black spikes in the vault, noted in the scores, were cells folded onto the ridge: gone. The gates are thin wrought iron in two leaves, drawn anew after bl09 and c2017-1 (`gate-leaf.js`).
- **Loose leaves in the sky** (point 4): the eye stood inside a tub's palm, of which only the tips were drawn; a palm one stands in is now left out whole.
- **Mirrored hall and tomb** (point 2; scores 3, 4): every small pane now takes one tone out of the light at its place, most of them silver middle tones, a few near black, a few flashing as one walks; larger patches go light and dark together in the vaults. Borders, net and cornice stand out from the fields again; the ribs' pattern follows the arch instead of running into streaks. The points of light of pass 8 are gone from the hall. The chandeliers' strings of beads are see-through; two more hang behind the zarih, as int2015-1 shows over its cresting.
- **Porch and upper galleries** (score 2): the piers, spandrels and the undersides of the front's arches carry real twelve-pointed star work, constructed as the workshop does it (`zellige.js`: bl14, ts03), instead of one repeated rosette; a thin pale line of tile goes round each brick arch.
- **Seminary** (point 5): pale plaster, soft daylight in the bays, taller and denser trees, shrubs that are no longer smooth balls. **Paving:** no pink slabs or patches.
- **Religious texts** (owner's order): a table of every text in NOTES.md, with script, layout, size, colours, photo and what is ours; the Quran texts compared by machine with the Tanzil text. The long bands are no longer two or three stacked rows of small type but, as the photos at full size show, **one line on two levels with every upright drawn on to the upper edge** (`two-level.js`); on the front each word stands on the level c2017-1 shows. **Mended:** the east minaret's lower band held the whole sura al-Qadr twice, one row over the other; bl18 shows it once. The west minaret's lower band is another writing (bl20), not legible: plain now. The zarih's east side held verses by guess: plain now, and the end of its north side too. **Proven:** the halls' band (76:1-11), by the places of its long strokes; the east minaret's upper band, the same sura turned by 57 degrees. An independent worker who was not told the texts read them back from frames (`reviews/2026-12-23-pass10-read-back.md`).
- **Assumed, without a picture** (owner's order; so marked on the map and in NOTES.md): the north hall's columns, beams, carpets, fans and lamps; the clock tower's stair and works; three water coolers.
- **National flag:** the official one, from the shared `src/lib/flag.js`, 7:4, readable on both faces.
- **What was done differently:** measuring an outline on several photos with all cameras solved at once; fetching originals and straightening each band before writing a word of it. Both changed what was built, not only how it looks.
- **Left:** the letters are still a set type's until `src/lib/script/` is out; west face's band and cartouches, the nine names, three long panels, the frieze under the dome (no photo near enough); the seminary's cells; the library's glaze, hand gold and slab marble not tried; the opposite side of the street (shopping approach) in the streets' photos.

## 2026-12-23: pass 9: the great iwan's true sizes, the dome's base and drum, the seminary, the hall
- **Reviewed by:** the independent scores after pass 8 (`reviews/2026-12-23-scores-after-pass8.md`), which open this pass (its points 2, 3 in part, 6, 7, 8, 9, 10 in part), and `reviews/2026-12-23-pass8-close-orchestrator.md` (points 1 to 4). The builder looked at each part beside the photos named; two of them were fetched again at full size (c2015-minaret 4966 px, c2017-3 4160 px).
- **Great iwan, wrong sizes mended** (mh-04, ts03, bl11): the marble doorway was a third too large (3.5 m wide; now 2.5 by 4.2 m, the opening 1.56 by 2.57); the back wall's arch stood 1 m too high; the window over the door is narrow, a star lattice in the arch over a field of small mosaic. The marble is pale and greenish with rusty veins, slim twisted columns on urns, enamel between beads of gold. The vault is level tiers of green cells with ochre heads, coming down on the back arch. Walls in rosettes on ochre brown; white scrolled gates with gold collars.
- **Porch:** each wall has its own small tile (`fine-tiles.js`), dark green vaults; the stone dado now goes round the jambs and along the back of the front wall, where tile ran down to the floor.
- **Dome's base** (c2015-minaret): the wrong meanders are gone. The square Kufic is «الله» and «محمد», right way round and mirrored, set tile by tile; yellow ten-petalled stars in the arches, tiled corners, brick posts. The drum carries white panels of roses and a band of lotus, not star mosaic (`drum-sheet.js`).
- **Clock tower** (c2017-3, ap-tower): both tile patterns drawn anew, a thin turquoise line inside the brick, Persian figures on the dial. The "brick weave" of the body in ap-tower is the film's own cloth overlay: the body stays smooth.
- **Minarets:** slim capitals in four rows of cut prisms, two rows of prisms under the eave.
- **Seminary** (ap-seminary-1, its corner panel straightened out): the panel drawn after the photo; «الله» and «محمد» in its corner squares, the rest, not read, as plain tile instead of meanders. Vaults in plain plaster with a net panel, ribs and side panels; dado dark red-brown; narrow pale brick, there and on the mosque; the mosque's wood darker.
- **Mirrored hall** (int2015-2, v-574Ih-63): the amber bay glows; near-black hollows beside white flashes; one bay takes pale blue daylight. **Tomb:** two closed cornices round the dome's square and drum.
- **Checked:** day, night, phone, console clean; hidden lists made again, culling below 60 px at random eyes, jumps 61 of 61, flood fill level with the live version.
- **Left, worst first:** north hall, clock tower and seminary's cells inside (no picture known); water coolers (the owner's answer); interlaced thuluth on piers and bands; the seminary panel's middle writing and the word in its arch; the fourfold name over the dome's window (not read); the dome's outline against a second photo; the library's glaze, `hand` gold and `slabs` marble; the mosque's round arches, woodwork and columns; people near by (shared library); museum's exhibits; roofs near the dome; far city.

## 2026-12-23: pass 8, last step: the orchestrator's points on its second step
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass8-second-step-orchestrator.md`), beside mh-04, bl09, bl20.
- **1 Shade under the arches:** the court's paving throws light up into iwan, porch and arch undersides by day. **3 Dado** there in the new marble without drawn veins.
- **2 Great iwan:** the vault's cells folded in flat faces, green and olive by turns; a second rib of brick before the back wall; a yellow panel under the side galleries' rails (bl09).
- **4 Front:** duller glaze, so the sunlit piers keep their pattern. **6 Brick edges:** a thread of blue glaze in every joint.
- **5 Names:** the nine unread ones carry fine scrolls, each its own. The lettering is still set type: interlaced thuluth needs each name drawn after the photo: open.
- **Checked:** day, night, phone; hidden lists, jumps and flood fill run again.
- **Left, worst first:** north hall, clock tower and seminary's cells inside (no picture known); water coolers (the owner's answer); interlaced thuluth on piers and bands; the dome's outline against a second photo; people near by (shared library); mosque's woodwork and columns; seminary's vault ribs and bushes; museum's exhibits; square's paving; west face without words; far city.

## 2026-12-23: pass 8, third step: the orchestrator's points on its first step
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass8-first-step-orchestrator.md`), beside the photos named there.
- **1 Sign box** (bl07): cusped navy medallion in a pale blue arabesque frame, the one legible line large, no strips; on the court's side a round medallion.
- **2 Mirrored hall** (int2015-2): silver-grey instead of bronze, white edges and glints; capitals as a flared body of fine glass under two rows of hanging points. The library's `cut` mirror was not tried: the hall already takes 7.9 ms on the chip.
- **3 Brick side with the amber bay:** it is real: v-3m9J8-53, -63, v-574Ih-63, -126, -153 and v-msi8ag9-12 (NOTES.md, 90). Kept.
- **4 Tomb from below:** high walls seen along their face and ledges no longer give back a white sheet; more sparks in the vaults.
- **5 Porch:** light thrown in by day, pale marble. **6 Porticos:** smaller, softer medallion, duller teal, marble without drawn veins.
- **7 Dome:** joints and ivory softer, mustard more olive. Its outline is unchanged: it was measured on court2007 through a solved camera (NOTES.md); to be checked on a second photo.
- **Checked:** day, night, phone; hidden lists, jumps and flood fill run again.
- **Left:** as in the entry below, and the dome's outline.

## 2026-12-23: pass 8, second step: the great iwan, the porch's vaults, the front's strips
- **Reviewed by:** the builder beside mh-04, bl09, bl20, mhr-48; takes point 4 of the scores after pass 7 and part of point 7.
- **Great iwan, a wrong shape mended:** it ended in a low half-dome on a second arch; the photos show one deep pointed vault of green cells running back to a flat wall that goes up to its own arch, a brick rib with a strip of stars before it, and a broad window in pierced tile over the marble. Built so; walls in small rosettes on warm grey.
- **Porch, a wrong direction mended:** its two vaults ran along the front and crossed the arches as one looked in; now each runs from its front arch back to the wall, brick ribs one behind another, an arch between the two bays (mh-04).
- **Front:** pier strips with dark and ivory curls on a ground of hair-thin stems (bl20), the whole sheet at 1.2 times the resolution; the inscription bands' letters larger and closer over a fine ground.
- **Checked:** day, night, phone; flood fill reaches every named place, jumps 61 of 61, culling at most 41 px at random eyes.
- **Cost, in turn with pass 7 on a busy machine:** README; level in the opening view, the mirrored hall about 1 ms dearer on the chip, start-up 0.06 s longer.
- **Left, worst first:** north hall, clock tower and seminary's cells inside (no picture known); water coolers (the owner's answer); the bands' script is still set type, not interlaced thuluth; people near by (shared library); mosque's woodwork and columns; seminary's vault ribs and bushes; museum's exhibits; square's paving and posters; west face without words; far city.

## 2026-12-23: pass 8, first step: the porticos' tiles, the porch, the mirrored hall's vaults, the dome's base, the observatory
- **Reviewed by:** the independent scores after pass 7 (`reviews/2026-12-23-scores-after-pass7.md`), which open this pass; its points 2, 3, 5, 6, 8 and part of 9 are taken here. The builder looked at each part beside the photos named.
- **Side porticos** (ls27, bl14): a new painter of fine scrolls (`khatai.js`: thin winding stems, blossoms of 4-5 cm, palmettes) draws the vaults with their many-ringed sun, bead border and yellow corners, the wall panels under a flat arch with a running cloud band, grey, yellow, white and navy fields; gilt tympanum beaten in relief with its turquoise drop, turned gilt columns, a soft twisted rope, framed notice, crimson carpets. The west side's middle walls are white (ls27), the east's yellow (bl14).
- **Front porch** (mh-04, bl09, bl14): it had the porticos' turquoise vaults and murals, which was wrong; now small rosettes on violet grey between ribs of yellow brick, and brick piers with a strip of ten-petalled blue stars at the way into the portico.
- **Mirrored hall** (int2015-2): narrow ribs with stepped bright edges and a pattern of small flowers, webs of small slips of glass under a net of raised strips, smooth caps, capitals whose every cut face has its own tone.
- **Tomb chamber:** the random grain is out of the glass, so the drawn stars, vines and frames read; less green, no white sheets of light over the frieze; the plaque on the zarih without its false lines.
- **Dome's base** (c2015-minaret): a small arcade of round-footed tongues instead of loose blocks; star mosaic at half the scale, duller. **Minarets:** the muqarnas swells out lower and deeper (bl20), caps in bronze instead of orange, the lantern's red dies away.
- **Observatory** (ap-observatory): battered drum of paler stones, pale steel dome with its broad shutter between two rails; the halls' roof in screed, not marble.
- **Checked:** day, night, phone; lists of hidden meshes made again (at most 34 px differ at random eyes); map jumps 61 of 61; flood fill reaches every named place.
- **Left, worst first:** as after pass 7: north hall, tower and cells inside (no picture), water coolers, dense script on front and minarets.

## 2026-12-23: pass 7, closing step: the zarih's flowers, start-up
- **Reviewed by:** the builder beside bl17, on the live page.
- **Zarih:** its gilt flowers fuller; the three names now stand only where the photo shows them (the first version repeated them round the south side); the others carry a small spray.
- **Start-up** level with pass 6 again (1.08 s of building against 1.07, least of five in turn): the city and the trees' leaf pictures are made just after the first frames.
- **Left:** as in the entry below.

## 2026-12-23: pass 7: the quarter, trees and cars; mirror work; the upper galleries; the halls' cut corner
- **Reviewed by:** the independent scores after pass 6 (`reviews/2026-12-23-scores-after-pass6.md`), which open this pass, and `reviews/2026-12-23-pass6-close-orchestrator.md`. Taken: of the scores' ten faults 2-10 in whole or in part (9: the west band stays without words, no photo
  shows them; 10: the cap is unchanged); of the orchestrator's points 2, 3, 4, 5 and 7. Not done: 1 (no answer yet), 6 (searched again, nothing).
- **Halls' north end (a fault of all passes before):** the north-east corner is cut off over 10.6 m and the north wall leans 1.2 degrees, by OpenStreetMap and three satellite pictures; built so outside, inside, on the roof, the map and the walking floor.
- **The quarter** (`houses.js`): every mapped house with parapet, court, roof felt, stair head, tank, cooler, windows and doors; rows of lots with yards where nothing is mapped; pale lanes instead of dark ground; the shopping building's roof lights; far roofs with parapets and courts. From the air shadows reach 150 m.
- **Trees** outside the front court drawn with the Nazar Garden's forest: modelled twigs, no loose branches. **Cars** (`car-body.js`): five bodies with cut wheel arches, lamps, seams, plates; none overlap. **Grounds:** concrete in 4 m bays, worn asphalt.
- **East court by night:** its own four lamps (orange masts, a cold one at the sheet wall), as v-kwn93s7-107.
- **Mirror work:** darker glass, hard small sparks at any distance, green in pools, pieces that follow ribs and webs instead of streaks; the hall's middle bay closed above, lighter carpets.
- **Zarih:** the cloth band with two half-verses and three medallions, three names in the gilt flowers, all read on bl17 at full size; other flowers keep a scroll.
- **Upper galleries:** rosette mosaics in three grounds between brick ribs and dotted lines, bright window (mh-04, c2018). **Great iwan:** pale walls, warm marble, stepped brick frame. **Clock tower:** the sign box (first line only legible), closed boards on top, a cooler. **Palms:** finer leaflets, none against the eye.
- **Opening view:** parts that leave no pixel in it are not drawn: 1,008,000 to 572,000 triangles; frame time as before within the measuring error (load 14-18).
- **Left, worst first:** the north hall, the tower and the seminary's cells inside (no picture known); water coolers (place and kind unknown); the front's and minarets' script still less dense than the real; people stiff near by (shared library); minarets' caps; mosque's woodwork and columns; seminary's vault ribs; museum's exhibits; west face without words.

## 2026-12-23: pass 6, fourth step: the minarets' muqarnas, the city from the air, the street's trees, light in the east court
- **Reviewed by:** the builder beside the photos; takes `reviews/2026-12-23-pass6-first-step-orchestrator.md` points 1-7 (point 4 answered, not changed), `reviews/2026-12-23-pass6-second-step-orchestrator.md` points 2-6, and point 7 of the scores after pass 5.
- **Minarets:** the muqarnas built a third time, after a frame from close by (v-jKi5c-94.8): one flaring dish with two rows of round-footed hollows, tongues, ochre stars and kites, dark green between.
- **City:** beyond the quarter roofs stand wall to wall with lanes, yards, trees, coolers and tanks, out to 1.6 km (`city-far.js`); before: scattered boxes on bare ground. Crowns in the yards of the near quarter; its unmapped east rows closed up.
- **Sheikh Ruzbehan street:** trees, lamps, the east pavement and some parked cars stood in the carriageway by a wrong sign; now beside it. Trees with one trunk, bark without bands; by night trunks, pits and lane lines take the lamps' light.
- **East court:** printed cloth round the bed, a dark patch in the ground, more tubs; by night warm ground against cold lamps on the sheet wall.
- **Great iwan:** vault dull olive, back wall ochre with grey-blue stars (mh-04). **Mirrored hall:** the amber bay darker, in larger pieces. **Mosque:** its steps run along two doors.
- **Fence (point 4):** the white slats seen from 44, 1.7, 16 are the ribs of the site container, whose inside that spot is; the iron fence has its heart scrolls.
- **Water coolers:** not found on any picture or by search; written so in PARTS.md for the owner to be asked.
- **Left, worst first:** the north hall inside (no picture known); water coolers (place unknown); mirror work still reads as gravel from near (point 5); denser script on the front and the minarets' bands (point 8); the reading room's booths flat; the halls' north wall 1.2 degrees askew
  in truth, straight here; faces of the houses, the white house, the long and the old domed building (no photo); the seminary's cells; the tower inside.

## 2026-12-23: pass 6, third step: the shopping front across the street, the upper galleries, the gold doors' marble
- **Reviewed by:** the builder; takes points 3 and 6 of `reviews/2026-12-23-scores-after-pass5.md` and points 1 and 2 of `reviews/2026-12-23-pass5-close-orchestrator.md` (the conifer and the portals by night). Its point 3, the sun drawn in the
  frame while the light falls from behind the eye, is the shared sky's and stays open.
- **Shopping front** facing the square: two storeys of cream brick, low wide arches with shutters, windows in three lights, garden strip with hedge, pines, lanterns and painted kerb (v-209IE-104..107); signs left out.
- **Upper galleries:** fine star mosaic in place of the one coarse tile. **Gold doors:** rose-veined marble, turned columns, a band of blue and gold enamel, strips of ten-pointed stars beside them (bl11, v-xpq8k2c-177).
- **People** in the east court, on the street's pavement and before the portals.
- **Seen from straight above** over the satellite picture: PLAN.md.
- **Left, worst first:** the north hall inside (no picture known); the mirror work still reads as gravel from near (point 5); the minarets' muqarnas (point 7); denser two-line script on the front (point 8); faces of the houses, the white house, the
  long building and the old domed building (no photo); names and use of that building; the seminary's cells; the tower inside.

## 2026-12-23: pass 6, second step: the mirrored hall's south side, the reading room, the dome's base, the great iwan, the paving
- **Reviewed by:** the builder beside the new references; it takes points 4, 6, 8, 9 and 10 of `reviews/2026-12-23-scores-after-pass5.md`.
- **Mirrored hall:** its south side built after eight frames of 2018-2026: square mirrored piers on carved marble before a wall of brick and tile in two storeys, the middle bay in amber glass with the carved door to the zarih; the vaults now begin at the piers, so
  their bays are square (4.40 by 4.36 m, as int2015-2 has them). West end with three doors to the floor, east end with two curtained arches and a stage.
- **Library:** the lending desk and the reading room of booths (its place in the seminary's south range is a guess, D).
- **Dome's base** (point 4): every face drawn whole: yellow net of stars, arches of small star mosaic, navy corners with square frets, slim strips.
- **Great iwan and all arches of the front and the sides** (points 6, 8): the vault in rows of green scalloped cells, walls and undersides in fine star mosaic between thin edges of brick.
- **Paving** (point 9): courses of sawn slabs 0.4-0.5 by 0.5-1.15 m, calm face, close joints; before: slabs up to 2.4 m with blotches.
- **Mosque** (point 10): its north wall in brick with tall brown windows, cooler and downpipe (ap-mosque-2), not stone slabs.
- **Court and square, small things:** glazed offering boxes, ladder rails, boards, a wheelchair, manhole covers, the six-sided kiosk, the great bed in its stepped edge, parasols.
- **Checked:** flood fill from the street reaches all 36 named places, map jumps, culling at random eyes, day, night.

## 2026-12-23: pass 6, first step: new evidence, the whole east court, the streets and the car parks
- **Reviewed by:** the independent scores after pass 5 (`reviews/2026-12-23-scores-after-pass5.md`), which open this pass; the owner's order (every court, the car parks, the streets around) comes before its list of faults.
- **Evidence:** 90 new references: frames of 18 videos (drone flights of about 2015, 2018, 2022 and 2025, ceremonies, a drive round the square, the east court on a night of Muharram 2026), news photos of 2018-2026, a sharper satellite picture and three
  dated older ones. For the first time inside the **mosque**, the whole **south wall of the mirrored hall**, and the **library's reading rooms** (NOTES.md 70-94). Nothing for the north hall.
- **How many courts:** two and the seminary's garden; the wide ground the articles put in the west lies in the east (NOTES.md 71).
- **East court** (was bare paving): screed and asphalt on their crooked outlines, low white walls, round bed, brick terrace behind its iron fence, stalls, rooms, sheet wall to the street, lamps, trees, walkable to its north end; behind it the yard of cut stone
  and the long building under blue sheet.
- **Streets and car parks:** Sheikh Ruzbehan street with its bend, leaf-strewn pavement and trees; Astaneh and Hosseini streets with the roundabout, crossings, flag poles, mast, bus shelter; the car park with three rows, two smaller grounds, the roofed one beside
  the square; about 130 cars of four kinds, twelve of them driving, with their lamps by night; the old domed building across the street.
- **Halls:** the second brick shaft at the north-west corner; the ground to the north and the strip to the west with its blue lean-to. **City:** 34 houses the map lacks.
- **Mosque inside** (was an empty white box): built whole after the one photograph, whose camera was solved from its columns; its roof has its twelve metal domes now and its east wall the two high windows seen in that picture.
- **Map, PARTS.md, PLAN.md** follow; what is built outside only stays «not built» on the map. The sun's shadow follows one who walks out of the front court.
- **Left:** see PARTS.md; next: the hall's south wall, the library's reading room.

## 2026-12-23: pass 5 closed: the orchestrator's points on its first two steps, the true state of the map
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass5-first-step-orchestrator.md`, `reviews/2026-12-23-pass5-second-step-orchestrator.md`), all nine points acted on. **Codex: unavailable.**
- **Hidden inner dome, the cause:** `make-unseen.mjs` drew every part at once, so the roof, which the scene itself hides for an eye in the tomb, stood before the dome. It now shows and hides the parts for each eye as the scene does;
  the exception in `cull.js` is taken out again; the check looks straight up in every cell too.
- **Porch's upper gallery:** its star tile drawn sharp. **Tomb by day:** darker glass, the light dying away from the lamps.
- **Street gate by night:** the stray letter gone (one line of words ran into the other's picture), green spill on the slabs, a dense conifer that the lamps touch. **Muqarnas** blue-grey from afar. **Paving** with a finer face near by.
- **Map and PARTS.md tell the truth:** the east court and the three bare envelopes (north hall, mosque inside, clock tower inside) are marked not built; on the map, not built: the round bed, the walled strip and the blue-roofed building of the
  east court, the ground to the north, the strip to the west, two car parks; Sheikh Ruzbehan street by its name. PARTS.md has a row for each, and one a court for its small things.
- **Left, for pass 6 (the owner's order):** evidence for every court and the streets, then the east court, car parks, small things of the courts; the whole frame, measured calm at last (README), is 7.1 ms by day and 7.2 by night in the opening view, over the aim of 6.

## 2026-12-23: pass 5, third step: fewer draw calls
- **Plain colours of a part drawn in one go** (`kit.js`, `context.js`: colour, roughness and metal written on the points), the set view a cell of its own (`cull.js`), the halls' long walls and the side iwans
  apart from what is seen in front, farther tubs with fewer facets; dark lamps left out of the shader on leaves and people too. The street gates' leaves open outward.
- **Draw calls** in the opening view 273 (pass 4) to about 190, though the square is much fuller. Times: README; the machine was busy all night.
- **Checked:** pictures with and without culling compared at random eyes in every cell; day, night, garden, library looked at. **Reviewed by:** the builder. **Codex: unavailable.**

## 2026-12-23: pass 5, second step: inside the side iwans, the halls' south faces, the tomb's panels, people at prayer
- **Reviewed by:** the builder beside c2017-4 (8320 px), bl18, pano2014 (turned into flat views from its own standpoint), int2015-2. **Codex: unavailable.**
- **Side iwans and their galleries** (`side-iwan.js`, `tile-fields-inside.js`): banded jamb, ribbed dark vault, back wall of flowers on plum with golden vases, the pierced window, green corners over the door, dark roundels;
  the galleries' scroll panels, turquoise medallions and glazed door. The panel says «السّلام علیک» and «السّلام»; what hangs behind the chandelier on the photo is left out. The west side the same without words (D).
- **Halls' south faces** (`sheet-brick.js`, `side-band.js`): herringbone brick, lozenge chains in single glazed bricks, blind niches of raised brick, tile panels each of its kind; the band beside the east face with sura 76 from
  its beginning to «فوقاهم». Those words lie in glare on c2017-4; they are deduced, because the east band goes on from there in the middle of verse 11 (NOTES.md). The west stays ornament.
- **Tomb chamber** (`tomb-panels.js`): piers with a panel of fine clear glass in blue and white teeth, a lozenge of blue stars, bands with amber hearts; vines with amber buds in the arms; low arches over the doors; leaded
  windows of red and blue; a white net over the south door; the kilim curtains drawn aside with cords; rosier carpets with a red border; clearer light under the cornice.
- **South hall:** the capitals by the windows no longer white (orchestrator's last point); two rows of men and one of women at prayer.
- **Checked:** changed rooms by day and night, the tomb on the phone; flood fill 26 of 26, map jumps 49 of 49; console clean.
- **Left:** names in the front's strips and shields not legible; the whole frame not measured on a calm machine.

## 2026-12-23: pass 5, first step: speed, tone, night, the square and its street gate
- **Reviewed by:** a review by Claude (`reviews/2026-12-23-before-pass5-claude.md`) and the builder beside the photos named here. **Codex: unavailable.**
- **Speed:** light that adds nothing (lamps dark by day or too far, the sun in shadow) is left out of the shader's sum (`light-skip.js`); what no eye in a room, the court or the square can see is not drawn
  (`cull.js`, `unseen.js`, made by `make-unseen.mjs` with the chip's occlusion queries; checked at some 400 random eyes against the full picture). Old and new in turn: see README.
- **2 Minarets:** the muqarnas built again as free-standing cells, hanging tongues and 24 niches, twelve times round (c2015-minaret).
- **3 Night front** dim and grey-blue, the lower arches white (c2018, nd15); the glazes of front, sides and minarets greyer and darker by day too (c2017-1, nd22, bl18).
- **4 Clock tower** glows green behind its screens, its dials lit (bl01).
- **5 Paving:** pecked near face, stains, walked paths, paler bands (nd22, bl08). Dry, as in bl08, not wet as in bl07.
- **6 Greeting:** each word in its place on c2015-minaret, the long strokes of «سیّد» and «حسین» drawn after it.
- **7 Canopy:** its board with 17:80 (bl02, bl08). **8 Planting:** the orange tree 5.3 m tall, shrubs round the palms, the bare-trunked pine by the mast, four tubs of thuja.
- **9, 10 The square:** motorcycles, crowd barriers, flags, cameras, cables, a leaning notice post; a ring of men, people sitting (`square.js`, `motorcycle.js`, `barriers.js`, `flags.js`).
- **New: the street side** (`gate.js`): two stone portals with spiral columns and their green words of light, the fountain with two hands, the white railing, street setts (bl10, bl01).
- **Fountain of nd17: not built.** The banner on nd17 dates it to 20 Dey 1386 (10 January 2008); bl07, nd22 and the satellite picture show bare paving there: it is gone.
- **Not followed, 1 (sun behind the shrine):** the drawn sun is eased into every scene's frame by the shared sky, by the project's rule; the light on the front already comes from the south-west side.
- **Site map:** street side, both portals, the fountain. **Checked:** day, night, phone; flood fill 26 of 26 places on three floors; console clean.

## 2026-12-23: pass 4, last step: the orchestrator's points on the inside
- **Reviewed by:** the orchestrator (`reviews/2026-12-23-pass4-inside-orchestrator.md`), all six points done, and the builder beside int2015-1, int2015-2, bl17, ap-observatory, ap-museum.
- **Mirror work:** glints many and mostly faint, a few bright, lying on the pale slivers of the pattern; darker glass between them. The green fades over the cornice instead of ending in a line.
- **Zarih:** paler, browner gold; grey silver posts of low contrast. **South hall:** darker, lit from its windows.
- **Observatory's long wall:** courses of 10 cm in stones 40 cm long set in upright columns, the dark ones in slanting groups. Not quite as asked (the round part's brick): ap-observatory shows
  the wall's stones longer than the drum's.
- **Museum floor:** large broken slabs in buff, green and rust. **Site map:** a jump to the seminary's cut corner.
- **Checked:** the changed rooms by day and night, the hall on the phone; every map jump lands; console clean. **Codex: unavailable.**

## 2026-12-23: pass 4, fourth step: the orchestrator's points on its first two steps
- **Reviewed by:** the orchestrator (`reviews/2026-12-22-pass4-first-step-orchestrator.md`, `reviews/2026-12-22-pass4-tiles-orchestrator.md`), all points done, and the builder beside
  c2017-4, mh-04, bl09, c2018, bl02. The live page of the third step was looked at by day and night, in the tomb and on the roof. **Codex: unavailable** through the whole pass.
- **Minarets by night:** warm lamplight, strongest at the roof's edge and dying away upward. **Court strings by day:** small dull bulbs on thin wires.
- **East face:** metal doors in the two lower bays, cream and pale green, under glazed lunettes; greyer and bluer strips and corners; four white air coolers in a row at the corner.
- **Great iwan:** its vault a darker green with gold (mh-04). **Signs on the front's piers** (`pier-signs.js`): «تشرف خواهران» twice, «تشرف برادران» once (mh-04, bl09).
- **Cost:** chip's least time as before the pass within 0.1 ms, measured in turn; the whole frame not measured calmly (README).
- **Left:** speed of the whole frame, and of the seminary's garden (pass 5); the side iwans' and galleries' own tiles (c2017-4 shows them well), panel by panel drawing in the tomb (pano2014), the
  halls' wall with the beginning of sura 76, the square's fountain, portal frames and fences, praying groups; nine names and the other texts not legible on any photo found.

## 2026-12-22: pass 4, third step: zarih in relief, tomb and south hall corrected, seminary corner, observatory, museum
- **New evidence:** a fourth search found an all-round picture of the tomb chamber (pano2014); for the north hall, the mosque inside, the clock tower inside and the seminary's cells still nothing:
  they stay bare or shut.
- **Zarih (review point 6, `zarih-sheets.js`):** posts, spandrels, cornice, frieze and doors as beaten metal raised from painted heights; duller gold; enamels with 48:1 and 61:13; finer
  grilles; glass behind them, pale green, red on the north (bl17, bl00).
- **Tomb chamber (`tomb.js`):** the plan measured on pano2014. Closed walls with blind panels where low arches had been guessed; the two southern corner rooms taken out; east and west arms 0.8 m
  shorter, with carved doors and taller windows; pale onyx; the bookcase, cupboard and framed sheet in their places. **Not followed:** the review's "green only near the lamps": pano2014 and
  int2015-1 show everything over the cornice in green; below it the glass is clear now, as the review asked.
- **South hall (point 5):** ribs 1 m broad with gilt edges, larger facets and capitals, lighter vaults (int2015-2); gaps beside the capitals closed.
- **Seminary (point 7, `seminary-corner.js`):** the cut corner with its lobed arch and square tile panel; its square Kufic is not read, a key pattern stands for it.
- **Museum (point 10):** two-handled jar, glass candlesticks, cards, framed sheets, air conditioner, veined marble floor.
- **Observatory (`observatory.js`) and the roofs (`roof-plant.js`):** its place settled by the satellite picture and two drone frames; its inside is not known.
- **Review's facts:** tower text, mirror date, tower height, the museum's floor: corrected or stated as unsettled.
- **Checked:** day, night, phone (tomb); flood fill 25 of 25 places on three floors; every map jump; console clean. **Reviewed by:** the builder beside the photos named. **Codex: unavailable.**

## 2026-12-22: pass 4, second step: every tile field its own drawing, the names and the east band read
- **How:** two photos fetched at their full size (c2017-1, 4160 px; c2017-4, 8320 px) and laid flat to metres, for looking and measuring only.
- **Front (`tile-fields.js`):** strips with paired scrolls, a rosette between every two names and scalloped ends; corners of the arches each in its own manner:
  white ribbons on turquoise and cobalt, sprigs on ochre, small round flowers on rust; long panels with their cartouche; the outer column's squares and star lattice.
- **Names (`medallions.js`):** 33 of the 42 read and written, 11 before; on small stepped dark fields as on the tile, no longer in large medallions. Nine are not
  legible and stay ornament. One long panel: «یا خیر الرازقین». Sources and doubts: NOTES.md "Inscriptions".
- **Side faces (`tile-fields-side.js`):** blind panels with an oval of flowers among spirals, strips of blue lozenges, ivory corners, the iwan's rosette net.
- **East band (`side-band.js`):** sura al-Insan 76:11-31, and 37:180-182 in the three panels. The west keeps plain ornament: no photo near enough.
- **Cost:** chip's least time 4.89 ms against 4.86 live, load 31; building 0.91-0.94 s against 0.87-0.92.
- **Reviewed by:** the builder beside c2017-1, bl09, mh-04, c2017-4; day, night, phone; console clean. **Codex: unavailable.**

## 2026-12-22: pass 4, first step: tower, minarets, iwan, lamp strings
- **Reviewed by:** a review by Claude (`reviews/2026-12-22-before-pass4-claude.md`) and the builder beside the photos named here. **Codex: unavailable.**
- **1, 2 Clock tower:** tile frames and turquoise strip on the south face only; the other faces plain, thin brick edges round the arches, rose dentils under the
  clock (mh-01, mh-16, ap-tower); smooth, nearly white render without joints on shaft and base (bl07, nd17).
- **3 Minarets:** the muqarnas built again as round-headed niches in three rings, gold and white flowers on navy on their backs (c2015-minaret, c2018).
- **8** Their shafts are lit warm by night up to the balcony (bl02, nd15, c2018).
- **4 Great iwan:** its walls in a silvery net, with the light the paving throws back by day (c2017-1, mh-04, bl09).
- **9 Lamp strings over the court** from the eave to poles at the fence, as in 2025 (mh-01, mh-05, mh-16, bl09).
- **Checked:** day, night, desktop and phone; console clean.

## 2026-12-22: pass 3 closed: written descriptions, calm frame times
- **Written descriptions:** an eyewitness account of 1816, read in the original; a drawing of about 1896; two Persian articles that report the older books
  (NOTES.md "Written descriptions", SOURCES.md; history in README). They describe earlier states: no mirror work in 1816, no minarets in 1896. None describes the
  north hall, the mosque's inside or the tower, so those stay bare envelopes (grade D). Asar-e Ajam, Farsnameh-ye Naseri and Hazar Mazar themselves were not found as readable texts.
- **Frame times on a calm machine** (README): chip's least time under 6 ms in every view, page start 1.0-1.2 s; the whole frame is over the 6 ms aim in the
  opening view (9.8 by day), the court and the tomb. This was before the mended rooms; not measured calm after them.
- **Reviews acted on:** all orchestrator files; the only point still open is speed (aim 6 ms for the whole frame). **Codex:** the review of 16:58; not run again.
- **Left for pass 4 and 5:** open rows of PARTS.md (31 medallions, the panels' names, each tile field's own drawing, zarih relief), the whole frame under 6 ms, praying groups.

## 2026-12-22: pass 3, the rooms mended after the orchestrator's review
- **Reviewed by:** the orchestrator (`reviews/2026-12-22-pass3-rooms-orchestrator.md`, twelve points) and the builder beside ap-mosque-1/2, ap-seminary-1/2,
  ap-library, ap-manuscripts, ap-museum, mh-16. **Codex:** `reviews/2026-12-22-after-codex-points-codex.md`; not run again after these changes.
- **1, 2 Mosque:** outer arches in white scrolls on deep blue, the middle one in rings and stars on pale blue; honey-coloured walnut, fans of large and small
  pierced flowers, two framed lattice panels a leaf (`mosque-sheets.js`). Not followed: "a solid lower part": ap-mosque-1 shows lattice in both panels.
- **3, 4, 10 Seminary:** its own garden (`garden.js`): trees whose limbs grow out of one another, dense shrubs, a clipped bush, a vine on a pipe trellis, real
  water in the pool; a dark fret and a pale lozenge panel by turns over the arches; doors with white panes and a curtain, brick dado; by night a bulb in
  every vault and the floodlight at the roof's edge, their light falling on walls, trunks and leaves (`garden-light.js`).
- **5, 11 Upper galleries:** for an eye inside, daylight thrown back by floor and walls, and by night a green light that falls off from the lamp; the front view is
  as it was. A piece of the iwan's small niche that stood out into the inner bay is taken back.
- **6 Plaster** even. **7 Bricks** 25 cm long in courses of 6.5 cm wherever plain brick stands. **8 Map jumps** `stair-e` and `stair-w` look up the steps.
- **9, 12 Museum and library:** panes with edges and reflections, smooth vases of glass, books of many heights, some leaning (`books-sheet.js`); coloured panes
  are bright from within by day and from the court by night; iron doors closed below.
- **Found besides:** from the stairs the mosque's outside was missing and its room showed; mended.
- **Checked:** day, night; phone for five rooms; flood fill 24 of 24 places on three floors; 45 of 45 map jumps; longest standstill 0.32 s; console clean.

## 2026-12-22: pass 3, the rooms, stairs and galleries; the review's outside points
- **Evidence:** a third search in Persian and English: 31 new reference rows, among them the shrine's own film with published sizes and a news report of the court.
- **Mosque built anew:** its court side has three arches, not four, with latticed doors, over five steps; rendered north wall; blind arches to the square.
- **Seminary:** its garden court with tiled bays, pool and beds; the way in by three steps; the wall to the court with the stair to the **library**, manuscripts and **museum**.
- **Upper galleries** as real bays, joined by an arch; **stairs** from the porch to the galleries and, in the east, to the **roof**: all walked, up and down.
- **Envelopes only (grade D):** north hall, mosque and clock tower inside: true size, plain walls, real doors and windows, nothing invented.
- **Site map:** 47 areas on three floors; what is only an envelope says so; two are greyed (the cells, the east building).
- **Codex review of 16:58** (`reviews/2026-12-22-after-codex-points-codex.md`): 1 night: galleries and stair light (the chandelier was done before); 2 palms: upright young
  fronds, dense uneven crowns, scaly trunks; 3 depth: real galleries, recesses darken inward by day; 5 muqarnas as hollow cells, no cyan; 6 paving one calm buff,
  granular, without veins; 8 the board carries the words of c2017-3; facts: medallions, eleven with the words read, the others plain. 4 was done before. 7 (chadors) not taken: they are the shared library's.
- **Orchestrator's reviews** (three files, read again): one point is open, speed (after pass 1, point 7): no calm measurement was possible. The others were done in earlier steps, the north hall's now.
- **Opening:** the inside is now built a part at a time, a few frames apart (`tools/check-freeze.mjs`: longest frame 0.7 s before this, 0.2-0.3 s after, load 73-82; first step to exploring 0.14-0.28 s, first evening under 0.12 s).
- **Changed besides:** southern corner rooms 2 m shorter (their outline was a guess) to make room for the stairs; tower 4.85 m square as published; edges of the
  side galleries' doors had a leg missing (`facade.js`).
- **Checked:** day and night, desktop and phone; flood fill from the square reaches all 24 named places on three floors; key-press walk to the roof and back, twice; every map jump lands; console clean.
- **Reviewed by:** the builder beside c2017-1, c2018, mh-05, mh-16, ap-mosque-1, ap-library, ap-museum, ap-seminary-1. **Codex:** the review above; not run again after these changes.
- **Left:** a calm frame time (load 38-88 at best); the 6 ms aim is not shown to be met; the open rows of PARTS.md.

## 2026-12-22: pass 3, the canopy's clear curtains
- **Added:** the creased clear plastic curtains of the entrance canopy, the inner two drawn aside and tied to their posts, and the warm lamp under the
  ridge that shines through them by night (nd15, nd22; `canopy-curtains.js`). They do not stand in the way of walking.
- **Commit:** a88d878, whose message reads "--help" by mistake (the publishing script was run with that word to test it); this entry says what it holds.
- **Reviewed by:** the builder, beside nd15 and nd22, day and night, desktop and phone. **Codex:** reviews/2026-12-22-after-codex-points-codex.md (its other points are next).

## 2026-12-22: pass 3, lamp strings across the dome, the chandelier lit
- **Strings of lamps (new Codex review, point 4):** the three lower lines no longer end in midair beside the dome: they run from minaret to
  minaret before it, lowest at its foot, as in c2015-dome and bl02; each lamp hangs in a socket, the lamps larger (`roofline.js`).
- **Iwan's chandelier (point 1, in part):** its crystal strings shine by night, as in c2018 and bl02; a glow of the material only, no new lamp (`context.js`).
- **Reviewed by:** the builder, beside those photos, day and night, desktop and phone. **Codex:** reviews/2026-12-22-after-codex-points-codex.md
  (of the version before the last two entries).
- **Left:** the rest of that review; no calm frame time (load 100-390). The canopy's plastic curtains are built but held back on the orchestrator's word.

## 2026-12-22: pass 3, the red greeting readable at night
- **Base under the dome:** by night the dome's lamplight now falls off down the drum and the eight-sided base, as in c2018, so the whole red
  greeting reads before it, from the square and on the phone; the tiles stay visible, the day is as before (`context.js`, `dome.js`).
- **Reviewed by:** the builder, beside c2018, day and night, desktop and phone. **Codex:** not run for this repair.
- **Left:** no calm frame time; the plastic curtains of the canopy (nd15, nd22).

## 2026-12-22: pass 3, three small repairs
- **Red greeting at night:** the glow round the letters cut to about a fifth, the strokes thinner with soft edges, a more orange red (`context.js`, `sheets.js`).
- **Clock tower:** photos c2017-3 and nd17 show two tiles by turns, stars and hexagons. The hexagon frames were already there, but so pale that they
  read as bare wall; their hexagons are now larger and nearly fill the ground (`clock-tower.js`).
- **Dome:** ivory brighter and more even, mustard less saturated, its rings narrower (`dome-sheet.js`).
- **Reviewed by:** the builder, beside c2018, nd15, c2017-3 and nd17, day and night, desktop and phone. **Codex:** not run for these repairs.
- **Left:** on the phone the greeting is still hard to read where it stands before the lit octagon under the dome; no frame time was measured calmly (load 98-158).

## 2026-12-22: pass 3, second step: the outside after the Codex review
- **Dome (point 1):** the brickwork laid again from photo c2015-dome, unrolled and counted: 96 columns round, nine rows up, sixteen repeats; mustard
  and turquoise tiers, ivory clusters, deep blue edges, each brick with its own tone, tilt and polish; a brighter amber by night (`dome-sheet.js`).
- **Paving (point 4):** large slabs, no two alike, in buff with muted grey and pink, thin soft joints (`paving-sheet.js`).
- **Cabins and canopy (point 2):** the grilled door and the open doorway, windows behind diagonal bars, the signs «ورودی خواهران» and «ورودی برادران»,
  printed panels (unread wording as plain bands), shallow ribbed roofs; the canopy as a low gable on trusses and posts, with its rails and
  lamps (`cabins.js`, `cabin-sheets.js`, `canopy.js`, `letters/signs.js`).
- **Clock tower (point 7):** the arches are open, with pierced green screens set back in the wall; star and hexagon tile by turns; black
  clocks with white dials; the top room of sloping boards between posts (`clock-tower.js`).
- **Night (point 6):** the lamps' light lies on the paving in pools, warm from under the canopy and out of the men's doorway, white before the
  iwan, wide under the masts: one baked picture, no new lamp (`night-pools.js`); the dome a brighter amber, its blue lines softer; cabins and tubs
  lit a little.
- **Iwan (point 5):** ribbed vaults in cells sunk in relief, each with its own tile; the brick return behind the arch closed; blind
  side arches in the upper galleries; the chandelier as a long tent of crystal strings with a basket, gilt rings and tassel (`chandelier.js`).
- **Palms and tubs (point 3):** tubs with a rolled rim and garlands in relief (`tubs.js`); young palms with 9 to 15 upright, uneven fronds.
- **Reviewed by:** the builder, beside c2015-dome, nd22, bl07, bl08, bl09, c2017-3, nd17, nd15 and c2018, day and night, desktop and phone.
- **Cost:** the graphics chip's least time beside the version before this step, four runs in turn under a load of 100-140: day 4.4-4.6 to 4.8-6.1 ms,
  night 4.6-4.8 to 4.5-4.8. Whole frame times and the start-up could not be measured calmly: README, "Frame time".
- **Left:** a calm measurement; letters in the pier strips; the wording of the printed panels; the plastic curtains of the canopy (nd15, nd22);
  the real drawing of the dome's worn band.

## 2026-12-22: pass 3, the speed step corrected
- **Changed:** the inside is built a moment after the opening view again, as before the speed step. Built only on entry it stopped the page on
  the first step inside: longest frame 3.8 and 10.1 s, against 0.2 s before (two runs each, load 35-48). The phone's view and the two unlit lights stay.
- **Reviewed by:** the orchestrator, by measurement. **Left:** as in the entry below.

## 2026-12-22: pass 3, first step: speed
- **Changed:** the inside is built only when one goes to explore or looks in, not at every page load; the engine's two lights that are
  dark in this scene are out of the shaders (7.7 to 7.4 ms in the one calm comparison); the phone's view stands 6 m further back, so both
  minarets are whole.
- **Tried and undone:** taking the four night lamps out of the shaders by day (another 0.7 ms or so): the first change from day to night
  then stopped for seconds under load while the shaders were made.
- **Reviewed by:** the builder, frames before and after side by side: day, night, tomb chamber, south hall, and the phone by day. Codex reviewed
  the version before this step (`reviews/2026-12-22-before-pass3-codex.md`): its point 8 (phone) done, 1-7 open.
- **Left:** the 6 ms aim (README, "Frame time"); a calm measurement of the result; the wait on first going to explore; the dark line by the vase.

## 2026-12-22: pass 2, a small repair
- **Changed:** the ends of the mirrored cornice in the tomb chamber are closed: no black gaps at the corners (`inner-kit.js`).
- **Reviewed by:** the orchestrator, day and night frames before and after. **Codex: unavailable.**
- **Left:** a thin dark line beside the zarih's right-hand vase; otherwise as in the entry below.

## 2026-12-22: pass 2, the inside of the ground floor
- **Added:** the tomb chamber with its four arms, four corner rooms and the dome from inside, in mirror work cut in star nets,
  scrolls and big stars, lit by the great chandelier and the green lamp; the zarih with sura al-Insan in its band; the
  tiled porticos on both sides; the south prayer hall with its 55 hanging vaults; the kilim curtain, carpets, partitions,
  bookcases, screens, fans; pilgrims. The gold doors stand open: every one of these rooms is reached on foot.
- **Changed after the reviews:** the minarets' lower band carries sura al-Qadr, read on bl18 at full size (it had an unread text); the
  dome's pattern laid out in the tiers of c2015-dome; night after c2018 (dim walls, bright green galleries, white iwan, red
  lanterns); the porch and the iwan's vault rebuilt; larger, thicker letters on the front; clock tower in cream with dark
  tile frames and its sign box; paving in mixed slabs; finer palm leaves; deep recesses in the halls' long walls; tiled
  arches on the mosque's south wall. `src/lib/shrine/mirror.js` has a new option `salt`
  (published from an old copy, which took the strapwork option of `imam-ali-shrine` off the live site for a few minutes; another
  session put it back, both are there now: `briefs/PROGRESS.md`).
- **Reviewed by:** Claude (`reviews/2026-12-22-before-pass2-claude.md`): points 1-6 and 8 done, 7, 9 and 10 in part.
  Orchestrator (`reviews/2026-12-22-after-pass1-orchestrator.md`): 1, 3, 4, 5, 6 done; 2: the live view already shows the whole
  tower with its clock, the cabins stay; 7: measured again, see README. The orchestrator on the first inside frames
  (`reviews/2026-12-22-pass2-first-inside-frames-orchestrator.md`): 1 ordered star nets, lozenge bands along every arch, large stars only in
  the vaults; 2 light by place, no sun indoors; 3 openings closed; 4 ribs, capitals with drops and a pierced foot; 5 dado flush,
  greyer; 6 carpets grey-brown; 7 duller gold, red light behind the north grilles, texts sourced in NOTES; 8 walkers moved in part;
  second look: dome paler, galleries with an inner arch and falling light, the lanterns' red graded, north hall explained in
  PARTS. **Codex: unavailable.**
- **Left:** the frame time (over the aim, see README); the north hall, the mosque, the seminary and the clock tower inside, upper galleries, stairs (pass 3); names in the pier
  strips and the friezes' texts; the tubs' garlands; portal frames and fountain of the square; no plan of the inside was found.

## 2026-12-22: pass 1, the evidence, the plan and the whole outside
- **Changed:** first build. 74 checked photos; nine of them solved for their cameras; the front, side faces, minarets,
  dome, halls (outside), mosque, clock tower, seminary, court, square, planting, visitors, quarter; night lighting; site
  map; walking and flying at true scale; five inscriptions from confirmed texts.
- **Reviewed by:** the orchestrator, on a draft (`reviews/2026-12-22-first-frames-orchestrator.md`): viewpoint moved back to photo
  bl07's, dome lozenges lighter and larger, brick and caps paler, sign and tip glow, texts and measurements sourced. The
  brown band at the dome's foot stays, narrower: photos c2015-dome and court2007 show it.
- **Left:** everything inside (pass 2); the walls no photo shows; the names in the tile strips; the square's southern part.

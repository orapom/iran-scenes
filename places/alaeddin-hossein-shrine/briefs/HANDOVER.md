# After pass 32: what the next pass finds (31 Dec 2026, about 04:20)
**Live, in order:** 2473edf9 walls of nine parts from workers; 8f33063b trees' forms and side iwans from workers, one-sided materials share the two-sided shader; ec991083 solid and see-through share too, the trees round the shrine from `src/lib/plants`; 3fba5d69 one shader for the plain outdoor materials, one for the rooms; then the porticos' glaze (hash at the end of PROGRESS.md).
**The owner's phone** (`~/p/iran-scenes-work/phone-real-6`, 2473edf9, two runs): walking 41 and 39 pictures a second (was 19): goal reached. Loading 70.5 and 74.5 s: script 30/34, shaders 34/32 for 190 and 180 of them. Nothing later is measured there. Behind the loading page there are 135 now (193 at the pass's start): by that phone's pace some 10 s less, reckoned, NOT measured. ASK is in PROGRESS.md.
**First next:**
1. Read the phone's new figures. Is the time of the card for a picture still the same there (`one-shader.js` has nine switches; on this Mac no difference)?
2. Shaders left: shared room light 6 (`.work/p32/room-light.patch`), depth shaders made twice 5 (both told, in libs-workers/TASK.md); the mirror walls' five kinds; sheets with holes some ten (not advisable). `.work/p32/progs.mjs` lists, `whatif.py` reckons, `even.mjs` shows which patches come with and without a picture or a sky: after any change to the text of `tomb-shade.js` or `garden-light.js` its hash in `lean.js` (PLAIN, DULL) must be put right, or shaders come back.
3. Script: people, cars, birds, flags are being moved to workers by the job libs-workers. Ours left, each under 2 %: great hall's vaults and ends (pack() has to learn InstancedMesh), mosque 112 ms, library 90, seminary 74.
4. The first seconds after opening (11 pictures a second on the phone, 325 drawings): the lists of hidden things are right (`worth.mjs`: 310 of 327 leave more than 100 points by day); ordering by shader gave no sure gain. Fewer drawings (joined sheets) or the shared painter (rust-painter; it must know `userData.oneSide` and `userData.solid`, see `asItIs` in `lean.js`).
5. Details: porticos' drawing denser and finer (both judges); then SCORES.csv after pass 31. Two of its findings are no faults: NOTES P32-1.
**How a part goes into a worker:** `export function shape(M, N, L)` returns its merged bags (materials only passed on, no ctx, no canvas); build() takes them with `shaped('id', shape, M, N)`; name it in `shape-list.js`. Prove with `.work/p32/hash.mjs <url> <out>` old and new, `cmp.sh`.
**Tools new, `.work/p32/`:** `hash.mjs`, `parts.mjs` (ms by part), `prof-tree.mjs`, `prof-under.mjs`, `prof-draw.mjs` (need `PLAIN=1` before bc2.sh), `worth.mjs`, `gpu.mjs`, `shot.mjs` (the page's own picture from ?cam=), `cams.mjs` + `cmpc.py`.
**Traps:** `cams.mjs` moves the camera without the page's own step: trees are missing or old there, use `shot.mjs` for them. Two runs of one version differ by up to 12 of 255. An opaque material without `OPAQUE` in its shader turns sheets with holes grey. A plain build draws its sheets itself until `tools/cook.mjs <id> dist --check` has run in mix2 and the build is made again.
**Not done:** scores after the pass (the runner makes them); treasury (nothing with 6/6); the owner's photo of the tea house has not come; unread drawings (south-112, -113, name-rahim, west-rahim) still unpublished in the tree.
**Left running:** nothing.

---
# After pass 31: what the next pass finds (30 Dec 2026, about 23:45)
**Live, in order (hashes in PROGRESS.md):** 07:30 to 11:30 the pass's looks (tomb, lanes, mosque's edge, great hall's capitals, halls of piers, porticos, observatory); then only the owner's complaint of noon ("really laggy and slow from start to end"): 4b5ccd8b parts at full pace behind the loading page; 6d34fd31 and c522d0ce fewer shaders there; 21e6be8e (23:44) the tea house with plants and mirror panel in workers and twelve programs fewer; 6423518b (31 Dec, 00:35) what is done once when all is built happens behind the loading page. The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim) and these records.
**The first minute, where it stands.** The owner's REAL phone decides (`~/p/iran-scenes-work/phone-real-4`, `-5`): 838ed1b8 loading 64 s, walking 14; 4b5ccd8b loading 76.5 (3.3 fetching, 38.7 script, 31.2 shaders), walking 19. Nothing later is measured there: ASK is in PROGRESS.md. On the slowed phone of the guard (load 5 to 9): loading 54.8 (4b5ccd8b) → 43.0 (6d34fd31) → 38 to 39 s (21e6be8e), 37 → 45 pictures a second, longest stop 367 → 217 to 233 ms.
**First next:**
1. **Read the real phone's new figures** (TASK.md, NEWEST ORDER). That card makes one shader after another, 0.13 s each, nothing beside it: only fewer count. 189 behind the loading page now (243 before), 219 in all: `programs.csv`, NOTES "Shaders on a phone"; `.work/p31/progs.mjs` reads them out, `whatif.py` reckons what joining would give. Left: the rooms' light with a fixed number of windows and lamps (`src/lib/shrine/room-light.js`, 8 programs), shadow-map kinds (12, engine), 20 plain ones with patches of their own.
2. **Script:** of 4.1 s (not slowed) of our parts 0.6 s are in workers now (`early.js`). The shapes ready-made were tried by the coordinator and lose at 1.5 Mbit/s (`~/p/iran-scenes-work/floors-baked/RESULT.md`): workers are the way. The walls (hall 0.15 s, front 0.08, rooms, halls of piers, passage; merging in `kit.js` 0.35) were looked at and NOT moved: their files import the whole scene's materials, so a worker would have to load all of it; to do it, first cut each part's shape into a file that imports only `kit.js` and the plans, with names in place of materials. People, cars, birds, flags, trees are shared: SHARED line of 21:50 in PROGRESS.md.
3. **The jump by the map** stops once or twice (0.22 to 0.47 s on a slowed phone): the landing itself is explore mode's, the picture some 4.7 s later very likely the letters' library's; both told (SHARED, 00:10). `.work/p31/jump.mjs` names what each long picture was spent on.
4. **The tea house waits for the owner's photo by day.** When it comes (refs/, a line in TASK.md) it outranks the outside: form of the roof, the valance's print, which side is open (`TEA.front` in `tea-house-plan.js`, 0 to 5), what stands there by day (`quiet` / `served` in `tea-house.js`). Servants need sleeveless waistcoats (SHARED wish, 11:35).
5. **The porticos' glaze** (joints, tilt from tile to tile, a wet shine) is written and unpublished: `.work/p31/inside-glaze.js` against `inside.js`; six materials get a patch of their own, so count the programs first.
6. **View north from the roundabout:** 552 draws, 1.65 M triangles, not touched. The shared culling (`src/lib/cull.js`, fe023e23) mends three faults our `ask-cull.js` still has: `~/p/iran-scenes-work/cull-shared/for-alaeddin.md`.
7. **Great hall by day** still too dark for both judges (dh-hall-up is strengthened, int2015-2 is not: do not go all the way), its glints strewn evenly instead of gathered round lamps; the same in the halls of piers. Pier feet all alike, no gloss (dh-pierhall-3). Chandeliers stiff cones. Shoe store and desk in the porticos bare boards (bl14). Mosque: the band's words, furniture, green banner.
**Findings of the opening review that are no faults:** NOTES P31-11; `museum` and `north-hall` as after pass 30.
**Tools new, `.work/p31/`:** `bc2.sh [scene.js|-] [out]` builds our scene on origin/main with the cooked sheets (`LIBS`: shared files of ours it takes along; leave them out once they are live); `pub31.sh "<message>" [shared files]` publishes, with `shared-entry.md` as the shared log's entry when that file is there; `open.mjs` with `MALI=1` behaves like the owner's card; `bar.mjs` stages and truth of the percentage; `prof3.mjs` (needs a `PLAIN=1` build) the whole opening by function; `latep.mjs` which programs come after the bar and for whom; `cams.mjs`, `cams.py` 64 pictures of two versions laid over each other; `draws.mjs` draws of the opening by part; `log.py`, `notes.py`, `lay.py`, `pair.mjs`, `tea/` as before.
**Traps:** a script waiting for the page for ever: look at its address first (sed turns `&` into the whole match). A publish takes 15 to 20 minutes: run it in the background with a long limit, or it is cut off. A changed scene switches ready-made sheets and floors off until their marks are renewed; the present publish-part.sh does it. The guard's draws in the opening swing by 30 with what is still arriving: count with `draws.mjs`. `node --check` before every build.
**Left running:** nothing of this pass; servers of ours on 8236 to 8238 ended, builds deleted (`bc2.sh` makes one again, then `node tools/serve.mjs 8236 dist` in `.work/p29/mix2`).
**Not done:** no pictures for the treasury; lists of hidden things not run anew (the THIN line in `cull.js` still stands).

---
# After pass 30: what the next pass finds (30 Dec 2026, about 06:00)
**Live since 04:10:** e5a76017 light of the mirror walls; f4295014 zarih from near, great hall's light; d853b62b city without bare corners, halls' pale roof, middle ceiling of the pier halls; 0e5a894e pier halls: onyx, frosted vines, white light, loudspeakers; e244cfd5 long walls' brick patterns; e2b15132 a hole in the west long wall mended (ours, live from 05:23 to about 05:45), porticos' stone. Phones' sheets cooked for all of it. The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim: pub.sh leaves them out) and these records.
**First next:**
1. **The lists of hidden things** want a new run (`make-unseen.mjs`, then `half`, then `.work/p29/nr/meet.mjs` with the file that is live now, over an hour, a calm machine). Until then a line in `cull.js` (THIN) keeps what pass 30 set in new places always drawn: 2 to 13 draws more a view. After the run take that part of the line out again and prove it with `cull7.mjs 2`.
2. Mirror work from afar: all judges still say "a dark pattern with white dots". The glass is now right in light and colour; what is missing is depth: raised edges and bevels on the panels of the pier halls, ordered tiers in the great arch's vault (os1972: ribs and bands).
3. Zarih: cloth dark green with light green letters (bl17, 295-1), cornice's palmettes deeper, thinner letters on the door's enamels, the upper pair a speckle from afar.
4. Great hall by day: patches of sun on the carpet, capitals as crisp prisms (int2015-2); by night the gold niche and the tiled bays too warm.
5. Long walls: brick round the openings with turquoise joints, doors nearly black, the pierced window's scrolls too thick; words of the bands. Sura 95 (39408438431) looked at: scaffold crosses it, it ends at 95:4: not enough.
**Findings of the opening review that are no faults:** `museum` (the spot stands in a wall; the map's jump shows the room whole; its "smeared streaks" are the real wall paper); the tower's billboard (gone since 2026, NOTES P29-6); `north-hall` shows the great hall, `north-hall-from-pass-17` the north hall: two rooms, no contradiction.
**The long band that changes its blue** (orchestrator, 02:57): cause found, shared: a SHARED line in PROGRESS.md (sky.js looks for new materials every 2 s only).
**Speed:** no gain this pass, none lost. People's cloth is drawn twice (back faces, src/lib/people): leaving the men's out changes no point in the tomb and wins no measurable time on this Mac; on a phone not tried.
**Tools new, `.work/p30/`:** `go.sh name "query"...` builds and takes pictures; `oldlive.sh` brings the live version to 8238; `pair.sh "1 <cam> <day|night>;2 ..."` takes both; `jd.py <folder> PQ,QP,.. <photos>` makes a judge's folder with shuffled sides (question on stdin); `judge2.sh <folder>` calls two judges; `st.py` measures fields; `crop.py` lays pictures side by side; `goto.mjs <ids>` jumps by the map; `ck.sh "<why>" "<message>"` publishes the mark of the cooked sheets with its shared log entry: after `ship.sh cook` copy mix2/src/cooked/checked.json to `.work/p30/checked.json` at once, for every build puts the live one back.
**Traps:** a known material set in a new place is hidden by the old lists: run `cull7.mjs 2` (8 minutes) BEFORE the publish. A text with a straight quote inside about.js breaks the page: check-about.mjs says "could not be checked". `make-lean.mjs` after every new option of `crisp()`, or the guard counts 16 programs more. Its count of triangles from above swings by 50,000 with the people.
**Not done:** no pictures for the treasury (nothing has the 6/6 the rules ask for); the owner's phone not measured; jumps tried for two courts and two rooms only.
**Left running:** servers on 8236, 8237, 8238 of earlier runs.

---
# After pass 29: what the next pass finds (30 Dec 2026, about 03:05)
**Live since 29 Dec, 23:42:** cef8a959 speed while standing, no sky in the tomb's and the mosque's door, the mosque's inside; c183cb55 the zarih's gold and cornice, the tomb darker; 2a313f14 phones' sheets cooked for both. The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim: pub.sh leaves them out).
**The owner's phone picture:** all five points and the "not checked" of 29 Dec are done but one: the owner's phone itself was not measured since. Ask nothing; look whether a new file stands in ~/p/iran-scenes-work/phone-real-2/.
**First next, by what one sees:**
1. **Mirror walls** (plan item 9, the judge's first point, `reviews/2026-12-30-pass29-tomb-gold.md`): they read as flat patterned sheets; the side passages lack the light of their white chandeliers (int2015-1); the great hall has no daylight falling in (int2015-2).
2. Zarih: the grille's balls bigger and with depth behind (bl17), grave cloth dark green with light green letters (bl17, 295-1: the words are legible in part), the padlock.
3. Mosque: the band's words (NOTES P25-8, P29-135), loudspeakers, books, the great green banner (3023-1).
4. Walking outdoors is still over 6 ms: court 438 draws, square 457. People near by cost most triangles (shared library: each of 10,000, drawn twice).
5. Left from the iwans and long walls: the two sections below.
**Speed, how it works now:** lists of hidden things for cells (`unseen.js` set view, `unseen-ground.js` the rest, loaded after the first picture), then boxes outside the picture (`frame-cull.js`, `sub-boxes.js`), then what stands behind others while one stands (`ask-cull.js`; `?noask` turns it off). `unseen-ground.js` was made in two rounds (30 minutes each), spread to neighbour cells, then met with the older lists by `.work/p29/nr/meet.mjs`: a new full run of make-unseen.mjs loses that last step, so run meet.mjs after it with the file that was live.
**Tools new tonight, `.work/p29/nr/`:** `waste.mjs`, `why.mjs` (what is drawn in vain and why), `same7.mjs` (same picture with and without the asking), `cull7.mjs` (lists, all cells), `ab.mjs` (milliseconds in turn on one page), `holes.mjs` (13 openings with every late part held back), `two.py` (pictures side by side).
**Traps:** a machine without memory gives black pictures (01:48, another project's work): look at the file before believing it. A picture made while an old run still goes is the old one: look at its time. Chance eyes stand inside walls too; such a miss is none.
**Contradictions left open:** P29-113 and P29-116 (arches and depth of the side iwans against the porticos and the tomb's plan).
**Not done:** treasury pictures (nothing of tonight has the 6/6 the rules ask for); a rest of the pass: all parts' scores come from the runner after this pass.
**Left running:** servers on 8236, 8237, 8238 of earlier runs.

---
# DONE 29 Dec, 23:42 (see the next section): what the owner saw on their phone (orchestrator, 29 Dec 2026, 17:20)
The owner's words, 29 Dec 17:00: "very slow and somethings are low quality". Their picture: ~/p/iran-scenes-work/phone-real-2/owner-29dec-shrine.webp, the bay beside a side iwan, looking up; plain shields, so the east face.
Side by side with the real place at dusk: ../shots/west-iwan-dusk-photo-left-ours-right-29dec.jpg (os1183, the shrine's own site, 5187 px).
0. Take origin/main first (1e1034d5: the band before the eye gets its sharp letters first; the blurred band was shared).
1. **No hole ever.** On a slowed phone both side iwans had no inside for about 20 s: a brown vault, sky through it. Cause, read in the code: ZONES in arrive.js asks for `side-iwans` only when one stands IN the portico (x 9.1 to 15); from the court outside, where one looks straight into the iwan, nothing asks for it, and it waits its turn by distance. Do both: (a) the court beside the side faces gets `see: ['side-iwans', 'porticos']`, and what lies before the eye goes before what is merely near; (b) a plain closed vault and back wall of the right colour in `sides` from the start, taken away when the real one is shown. Then look for the same kind of hole at every other opening one can look into (great iwan, halls' doors, gate, seminary, galleries): `?hold=<part>` shows each.
2. **Speed near the iwans**: live, 2560x1600 on this Mac: 11.6 and 12.8 ms by day, 9.8 and 9.6 by night (east cam=17,1.7,-2,11.5,8,-2,62; west the same with -x), 326 to 348 draws, 0.80 to 0.93 M triangles. At 4x slowed: 22 to 28 ms; while loading 40 to 69 ms with stops to 1.3 s. First print `__alaeddin.cull.off.length` there, as in the west lane.
3. **The upper bays' green.** The green lamps are real (os1183), keep them. Wrong with ours: they burn at full strength while the sky is still day blue (17:00): let them come up slowly with the dusk; the pattern is coarse and glaring, light lines on dark: on the photo it is fine dark scrolls on evenly lit green, in pointed panels, brighter low and darker up; no white disc is seen there: draw a small real lamp, or hide it where photos show it.
4. **Night light of the iwan itself** on the same photo: bright cool white from two lamps low inside, the band's letters white on navy, the tile blue. Ours is dim with a yellow chandelier. One photo of one year: look at others (P25-21) before choosing, and write down which.
5. **Shields of the east face**: plain because not read (P29-30). Try again in three new ways (c2017-4 at 8320 px, the hel2022 set with the ink-edge method, new pictures) before leaving them plain; if they stay so, at least the rim and the glaze as in the photo.
Then the walls' height and the rest, as below.

# In pass 29, handover of 29 Dec 2026, 23:42 (the builder; the pass goes on, it is not closed)
**Live since 21:00:** 5ae79616 no hole in the side iwans, frame-cull, green bays, west gates; 5e564c76 both side iwans' inside; e7df471e phones' sheets cooked for it. 463e0a6e the entrances of the long walls at the wall's height; 39d7c37d sheets cooked for that. The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim) and these briefs.
**The owner's phone picture (orchestrator's section of 17:20): done.** 1 no hole: `arrive.js` (`see` for the ground beside the side faces), a plain hollow in `sides.js`; 2 speed: `frame-cull.js` asks the box of each mesh, whole scene; 3 green bays: only after sunset, even, pattern anew; 4 night light: white, after os1183 and 1733 (os2213 of 2026 is greenish: NOTES P29-122); 5 east shields: two of twelve pass the gate, ten stay plain (P29-125).
**Not checked there:** every other opening one can look into with `?hold=<part>` (great iwan, halls' doors, gate, seminary, galleries); the owner's phone itself; frame time on a calm machine beside the iwans (on a calm machine 7.7 and 7.8 ms by day, 8.2 and 7.9 by night, budget 6).
**First next, left over from the iwans** (NOTES P29-112, 113, 116):
1. The arches from the iwans into the porticos stand 1.3 m too low (tip 4.12, on the solved photo about 5.4): `sd` in side-iwan.js, but look at the porticos' vaults behind first (their middle is only 4.8 m high by our own measure: one of the two is wrong).
2. West door: the step 0.2 m high with a ramp (2777348, 5472 px); the second frame's lines.
3. The iwans are 1 m too shallow: the tomb's wall. Measure the tomb's plan again with the same method before anything is moved.
4. Muqarnas: the tiers read a little like a shell from straight below; upright stems and lips could stand out more.
**The long walls' height is settled otherwise than the section below says** (NOTES P29-126 to 131): the wall stands about right; the ENTRANCES were 1.3 m too tall and are mended. Do NOT lower the wall. Open there: how far the entrances stand out (0.8 m, inferred) and their opening (2.72 m is probably too narrow): a photo along the wall, seen from the side, would settle both.
**Then:** muqarnas of the middle entrances deeper, outer entrances' vault (52450730127) and darker strips, steps and ramp (52450736187), bands 9:72-73, 91, 99, 95. Plan items 2, 21, 22, 10.
**Tools, `.work/p29/nr/`:** `b.sh` build into mix2 (served on 8236), `v.sh name "query"` pictures, `near.mjs` draws, triangles, milliseconds and what each part costs, `boxsame.mjs` same picture with and without the boxes, `sheet.mjs <file> <export> [px] [args]` one drawn sheet alone in 3 seconds, `late.mjs` slow phone; `.work/p29/iv/`: `cam.py`, `net.py` (one photo, known opening, known lens: camera; then a vault's rule by trying 20, 22, 24 ribs). The Python with shapely is `~/.pyenv/versions/3.12.13/bin/python3`.
**Traps:** `v-live.mjs` leaves the old picture standing when the live page does not answer (503): look at the picture's time before giving it to a judge. The server on 8237 was started with mix2's own serve.mjs and shows mix2, not `old`: any "old against new" through it compared the same thing twice. 8238 serves `old` truly. `&cam=` makes every part at once, so `?hold=` does nothing there.
**Speed, next:** the east court before the long wall costs 13.4 ms by day and 13.8 by night (382 draws, 1.37 M triangles; cam=41,1.65,-22,25,6,-20,70): the heaviest place outdoors that was measured tonight.
**Not proved, said plainly:** the improvements after the two verdicts (muqarnas sheet and flowers of the iwans, door of the entrance) were not judged again; nothing was opened on a real phone; the great band's letters (sura 85) stayed blurred for more than 15 s on a busy machine and were sharp after 25 s on a calm one: whether something holds them up was not found out.
**Tools lie when:** pictures and numbers in `.work/p29/s` are only as new as their time: look at it, twice tonight an old picture was looked at as if it were new.
**Left running:** servers on 8236, 8237 and 8238 (8238 started tonight; ending processes was refused by the permission rules).

---
# In pass 29, handover of 29 Dec 2026, 06:26 (the builder; the pass goes on, it is not closed)
**Live since 05:15:** 0eb5cba3 lists of hidden things for all the ground (west lane 456 to about 200 draws, 11.2 to 7.1 ms by day); 8b512604 the measured muqarnas of both middle entrances and their door; phones' sheets cooked for it. The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim: pub.sh leaves them out). SOON was seen at 06:18: nothing new begun after it.
**(Refuted the same evening, see the section above: NOTES P29-126.) First next: the long walls are too tall** (NOTES P29-104, 105, 107). Up to the foot of the navy fields ours is 6 to 9 % too tall, above it about 1.6 m; the wall's height was never measured. Do it whole, west and east, in one step:
1. Solve the wall beside the entrance too: photos 52450736187, 52451528619, 52451525574, each with the focal length from its page `https://www.flickr.com/photos/h_e_l/<id>/meta/` (field "Focal Length (35mm format)"; pixels = 1024 x mm / 36). Pattern: `.work/p29/va/ba4.py` (three cameras and all points at once), `lift.py` (traced outlines into space).
2. Then `HALL.top`, `HALL.h2` in plan.js, HP.y in hall-portal-jamb.js, FOOT (6.42) and PY, BAND_Y, HEART_Y in hall-portal-sheets.js, the heights in long-wall.js, long-west-bays.js, long-west-band.js, the eave (facade.js), the halls' roof. Look first whether the vaults inside still fit under a lower roof; if not, that contradiction goes into NOTES before anything is moved.
3. Lists of hidden things: single cells only, `node make-unseen.mjs <address> <names> into`, then the same with `half into`. Cook.
**Then:** the vault's ribs thinner and rounder (the judge's second point), its three lamps by night, the arch's shoulders flatter; the hall's name on the turquoise plate; the bands 9:72-73, 91, 99, 95; outer entrances' vault (52450730127), which can be measured the same way; dado of pale stone, three steps and ramp. Plan items 2, 21, 22, 10.
**Not done:** frame time is 7.1 ms by day and 7.6 by night in the west lane, still over the 6 of the budget (the card alone 3.7); the lane's figure on a real phone; the dome's crown by night beside bl01 (orchestrator, 04:26); treasury pictures; the whole score of all parts; no fresh review at the start of this pass (none could be made).
**Traps:** a camera outside every cell of the lists sees everything drawn: print `__alaeddin.cull.off.length`. A material's name may exist already as a sheet (`lwRim` did): grep before naming one. "Sources: N new rows" counts new addresses.
**Left running:** servers on ports 8236 and 8237 (stopping them was refused earlier).

---
# In pass 29, handover of 29 Dec 2026, 05:13 (the builder; the pass goes on)
**Live since 04:30:** ee722e37 the words of the west long wall's middle entrance (green band 59:22 end to 59:24, five of six jamb shields), the plate 24:36 over the first entrance, the shields' true outline, the lists of hidden things made anew; 8f4963e3 phones' sheets cooked with the shared tool, plain levels back (103.8 MB in two files). The working tree equals the live page but for the unread drawings and these briefs. SOON was seen at 05:08: nothing new begun after it.
**The faster method for sharp photos (letters over about 100 pixels high): follow the EDGE of the ink,** not its middle: lay flat, take back the blur, level line of the ink map, tile joints closed along the stroke, calm the line but not its corners. Eyes, teeth and points stay. About 15 minutes a text, readers included. Scripts: `letters/portal-hashr-ink.py`, `portal-hashr-edge.py`; working copies with the readers' questions in `.work/p29/w2/` (band `edge.py`, `exp.py`, mends `hashr-redraw.txt`; shields `sh.py`, `sh2.py`, `shp.py`, `mend.py`; `zg.py` shows photo and drawing with a grid, to look up what a reader names) and `.work/p29/w3/b.py` (a plate from one photo). Order that worked: blind reader, mend, reader with the photo beside, mend, blind reader on the final drawing.
**Next on the west long wall, most visible first:**
1. Vault of the middle entrance: on 52451256711 and 52451710190 a muqarnas of three tiers with navy cells, cream triangles, turquoise ribs, two eight-pointed stars; ours is a net of stars with loose blades. The door's fan of glass is the one of the side doors (`long-west-door.js`), ours has seven lozenges.
2. The turquoise plate's name «شبستان حضرت امام رضا علیه السلام», brown nastaliq (52451529059; 52451710190 for the east one, nearer).
3. The other bands: 9:72-73 (52451768688, 52450763537), 91 and 99 in one piece; east wall sura 95 (39408438431, sharpest).
4. Outer entrances' vault: ribs crossing in a star, yellow points, corner clusters of blades (52450730127, straight and sharp). Then dado, steps, open doors.
**Open questions:** the maker's year on the plate, 1408 lunar or not (NOTES P29-99, 100): a second photo of that corner would settle it, and with it whether the southern part of the halls is older than 1375. The prayer's text rests on the Razavi shrine's post; an edition by name is still to be looked up.
**Not done:** frame time in the west lane with the new lists (was 12.3 ms by day, 16.5 by night, 445 and 567 draws); the dome's crown by night beside bl01 (orchestrator, 04:26); an independent judge of the walls and the crown; treasury pictures; the whole score of all parts.
**Traps:** `v.mjs` asks port 8235: use `.work/p29/v6.mjs` (8236), with `WAIT=8` for letters to arrive. The number after "**Sources:**" counts addresses that are new to the lists, not rows written. Letters by night on the long walls need `lit: LANE` (side-band.js).
**Left running:** servers on ports 8236 and 8237 (stopping them was refused earlier).

---
# In pass 29, handover of 29 Dec 2026, 04:22 (the builder; the pass goes on)
**Live since 03:00:** ad40a756 west long wall by the middle entrance (star nets, lattices, door, pierced window, joint; the blue lean-to taken away); d2ffb7cf dome's crown, navy glaze, flag lit by night, shade in the side iwans; d8458796 middle entrances 5.68 m broad with flowered jambs, their bays on both sides, west and east; 94b5d95a outer entrances and window bays. The four notes of 01:22 are done. The working tree equals the live page but for the unread drawings (pub.sh leaves them out).
**First:** the lists of hidden things: `zsh .work/p29/chk3.sh` (22 min, needs the server on 8236; do not touch src or mix2 meanwhile, it was broken off twice for that; an unfinished run leaves a half `unseen.js`: take it back from origin/main). Then publish without WHY. It saves some 30 draws.
**Then the long walls' words** (method in the handover of 02:58 below): west middle entrance 59:23-24 in the green band (52451256711, 52451529059), the three shields of the jambs (52451528619), the plates «شبستان حضرت امام رضا» and W3's, W1's 24:36 (52450730127, sharp); 9:72-73; sura 95 east.
**Then on the walls:** outer niches' vaults (star of ribs, corner blades), zigzag borders, the southern blind bays' lattice, steps and open doors, stone of the dado (judges: "wood-like"). NOTES P29-79 to P29-94.
**Then plan items** 2, 21, 22, 10.
**Tools new tonight, `.work/p29/tl/`:** prev.mjs (draws sheets of a file into one picture), shared.sh "<why>" "<checked>" (publishes the cooked mark with its line), jd/ (judge's folder: photos and question), docs*.py (patterns for the records); `.work/p29/v-live.mjs` takes the same pictures from the live page.
**Traps:** the flat wall `lw/wall.jpg` is a tenth too wide along x (P29-79). The cooked file must stay under 100 MB: cook with `FEW=360000` in mix2's patched tools/cook.mjs, READ push.sh's answer and look at `git ls-tree origin/cooked` before the mark is published. An older checked.json cannot be published again. No `rm` with a variable and a star.
**Left running:** servers on ports 8236 and 8237.
**Not done:** treasury pictures; frame time apart; the whole score of all parts; a judge for 94b5d95a and for the dome's crown.

---
# In pass 29, handover of 29 Dec 2026, 02:58 (the builder; the pass goes on)
**Live since 01:18:** 6f73e03a west wing's broad bay, suras 114 and 109; 01539fe9 west long wall, first band piece (basmala, 109); 6c7d55aa the bays under it, navy brickwork; phones' sheets cooked for all of it (4dd8b881). The working tree equals the live page but for the unread drawings (south-112, -113, name-rahim, west-rahim: pub.sh leaves them out).
**The method that made texts fast (use it for every other piece):** lay each photo flat, align, take back its OWN blur (Richardson-Lucy) BEFORE adding them up, then trace (`west-band-trace.py`), mends by hand in notes and redraw files, one reader without photo, one with the photo beside. Scripts: `.work/p29/lw/` (mos.py matches, ink.py, prep.py, go.sh, exp.py with `redraw`, rd2.py for the reader, zz.py enlarges a place, wall.py lays a whole wall flat with a metre grid). About 40 minutes a piece.
**Next, item 16 and 19 together, west long wall going south to north:**
1. The entrance's jambs (W2): a broad panel of flowers with written medallions instead of our strip of hexagons; its green band 59:23-24 and plate (`../dig/hunt/p-long-walls/FINDINGS.md`: 52451529059, 52451256711, 52451706765, 52450738252). See `.work/p29/lw/wall.jpg`, left edge.
2. North of W2: door bay too (A for the door, order after it not looked at); ours has windows in threes there and the north hall's inside shows them: look at both sides. Then W2 to W3: suras 91 and 99 in one piece.
3. South of the joint: band 9:72-73 (52451768688 beginning, 52450763537 end; the middle may be on no photo: then plain there), 9:71 from the corner to W1; tile of the older make (violet blue, pale ends, yellow belt).
4. East wall: sura 95 (39408438431, sharpest of all), 24:35, 91, 99, 109; then star tile of two kinds, upright lattice (NOTES P29-63).
5. Narrow bay of the west wing, 112 (read in part): only with a nearer photo.
**Then plan items** 2, 21, 22, 10, and the small ready ones of the handover below.
**Traps:** `drop` and `dot` in the notes work on small loose pieces only, redraw lines go in the redraw file; file names b1/B1 are the same on this disk; `stage.sh` must not leave out a drawing that is wired in (cook failed); cook takes 2 minutes, not 25: do it after each step that changes a sheet; the guard refuses at random for "readings from the card" (shared encoder; PROGRESS.md 02:28, reported as SHARED).
**Left running:** two small local servers of tonight on ports 8236 and 8237 (stopping one was refused by the permission rules); harmless, end them when allowed.
**Not done tonight:** treasury pictures; frame time apart; the whole score of all parts.

---
# In pass 29, handover of 29 Dec 2026, 01:15 (the builder; the pass goes on)
**Live tonight:** 89321902 side faces, twelve shields, upper vaults; fd2142c6 finial, flag with its whole line, drum's 28 panels; 9979e0ec ready-made sheets for phones; 3fcaaed9 picture wall beside the clock tower; after it the hidden-mesh lists. The working tree equals the live page but for the unread drawings (pub.sh leaves them out).
**Done of TASK.md, "Order tonight":** 1 (about-reader), 2 (cooked), 3 only its first half (a judge of the west face), 4 (finial and flag), 5 (tower's stone, source rows, tomb's arms: measured again and LEFT at 4.0, NOTES P29-39; setts: LEFT, P29-43 and 44).
**Next, item 16, the panels over the wings' windows (south-109, -114, then -112, -113; list 69, 70):** two pictures better than those the unread drawings were made after: `../dig/hunt/films/full/hel2022/52451501054.jpg` (outer bay whole: 114 above, 109 below) and os2282 (`../dig/site/full/seminary/os2282.jpg`, 5184 px, crop 850x700+4330+320: both panels sharp, every stroke parted). Lay flat, register on each other as for the west band (`.work/p29/wj/`), draw anew, blind reader, then hall-wing.js (places in the table "After pass 25"). 112 and 113 are a guess: read first. Then the long walls' closed pieces (52451703025, 52451528619: basmala and 109 whole).
**Then plan items** 2, 19 (halls' walls), 21, 22, 10. Small and ready: finer slats of the tower's top room, the brick house's Flemish bond and the opening under its doors (`../dig/hunt/p-clock-tower/FINDINGS.md`); the dome's navy glaze (`../dig/hunt/p-dome/FINDINGS.md`, glazes: ours is too neutral); green light on the dome's tip by night (bl01). The tomb by day is far brighter than int2015-1 from the same camera (`cam=-1.16,1.7,4.5,-1.16,3.78,-4.1,53.1`): use this pair for item 9.
**Traps:** the walk tests flood3 and flood4 say "NOT reached" for far rooms, live too, because the ground comes in squares round the visitor: `.work/p29/walkside.mjs` walks near by (live build on 8237 from `.work/p29/old`, new on 8236 from `.work/p29/mix2`). `chk3.sh` makes the lists (22 min). `ship.sh push` is refused without a line in docs/CHANGELOG.md for checked.json; send checked.json and that file with `publish-part.sh -`. The number after "**Sources:**" in the change log must be the one check-sources counts.
**Drawing code changed since the sheets were cooked (picture-wall.js has its own sheet, not a cooked one):** the build said nothing of it; look for "cooked:" in the build's output after the next change.

---
# In pass 29, stopped on 28 Dec 2026 at the account's limit (written by the session, the builder may add)
**Live:** 5c9961ab tower, roof's edge, dome's foot, minaret heads; 65af2d4a paving of the square; 1c5c404d dome's glazes; About page whole (d57a6021 to 2d15c596). Plan items 0, 1 (square only), 3, 4, 5.
**West face live:** 2b7eb2db (28 Dec, 07:29): long band whole (62:1 to the first words of 62:9), panels 30:17 and 44:51-52. Not yet looked at by a judge beside the photo.
**First, before anything new:** the cooked sheet `side` is no longer what the code draws, so phones draw it themselves: cook again (`node tools/cook.mjs`, then tools/cook/push.sh and checked.json); the builder's run was cut off by the stop.
**Then item 16 goes on:** third panel (44:42, `letters/west-rahim*`, drawn but not sure, kept out), the twelve shields (a "ya" and a name each), window panels, halls' long walls: `../dig/hunt/{films,p-texts,p-west-face,p-long-walls}/FINDINGS.md`. Every text: Tanzil or the named edition, a blind reader, then live. Publish with `.work/p29/pub.sh "<what>"`: it leaves the unread drawings out.
**After it:** `../about-writer/FOR-BUILDER.md` (faults in NOTES and SOURCES; the tower's stone facing; setts south in the square); items 2, 19, 21 (mosque at 5472 px), 22 (museum whole), 10 (order of the poem round the zarih). All searchers' finds: `../dig/hunt/TABLE.md`.
**Still wanted:** before and after pictures of tower and dome for the owner (4K); an outside reader for ten claims of the About text.

---
# After pass 28: what the next pass finds
Pass 28 is finished in one published step: porch and great iwan (stone foot, brick, mosaic piece by piece, star net), side porticos' panels, seminary's corners, mosque's brick. CHANGELOG has the numbers; facts NOTES.md P28-1 to P28-8; judges `reviews/2026-12-25-pass28-judged.md` (new nearer in 12 of 12).
**Two points of the opening review that are no faults:** the near-black `front-2-night` and `minarets-1-night` came from a computer without memory (drawn sheets empty): take such a picture again before searching the scene. The seminary's south-east corner is closed on the newest photo (eitaa-1474-1, May 2025).
**Lightness, still over the budget:** textures 515 to 540 MB (256), programs 258 (120), buffers 171 to 175 MB (160), first picture 9.3 s at a quarter of the processor, 351 draws standing. `getImageData` over a finished sheet costs a fetch from the card: never while the phone's visitor waits.
**Next construction:** porticos' stone (smooth, too beige: `dadoSheet` could serve them too); coping on the porch's right-hand piers; iwan's turquoise border (`flowerBorder`) and marble veins; mosque's brick bolder courses; mirror glass grainy (great hall, south hall); museum's objects; long walls' lozenges (irantarh-2); clock tower's foot.
**Texts open:** small square Kufic name over the seminary's corner openings (P28-6); long walls' band, west face: a near photo is needed (asked of the owner).
**Culling:** the west iwan's yellow tile is dropped wrongly for some eyes in the strip behind the building (180 of a million points, `west-strip`, -33.6, 1.54, -27.07): mended by the next full `make-unseen.mjs` run.
**Score spots, only to be reported:** as after pass 27. **Kept out of the site:** the five unpassed drawings (`stage.sh`).

---
# After pass 27: what the next pass finds
Pass 27 is finished: 911e7c4e (great hall overhead, tomb's dome, pier halls' ceiling) and a small second step with the closing records. CHANGELOG has the numbers; facts NOTES.md P27-1 to P27-6; judge `reviews/2026-12-25-pass27-judged.md`.
**Lightness first, still:** phone, explore mode: textures about 470 to 515 MB (budget 256), programs 238 (120), buffers 162 to 175 MB (160), longest stop 1.5 to 3 s on a busy machine (0.7), 351 draws standing in the court. The live shared src/fit is taken in. A glass that differs from another only in numbers costs no program: keep it so (`crisp()` in mirror-glass.js), then run `make-lean.mjs` and build.
**Next construction:** great hall's arches (glass still coarse) and its yellowish day light; tomb's lower walls beside dh-mirror-near (clear glass scroll strips on cream gold); pier halls' walls lack the photo's blue and yellow; porch tiles' joints and uneven gloss; side porticos' flowers denser (ls27); lozenges of the long walls stronger (irantarh-2); paving of the square a touch too rosy (ours r/g 1.10, photos 1.05 to 1.09).
**Asked of the owner:** a near photo of the halls' long outer wall with its lettered band (irantarh-2 is 720 px wide, the band 21 px high).
**Score spots, only to be reported:** `museum` stands behind a wall; the third of `pier-halls` half a metre from the wooden partition; `porch-galleries` 2 a metre from the jamb with a wide lens.
**Culling list:** all of hall-vaults' meshes now share one set of directions, the five new names were added by hand; the next full `make-unseen.mjs` run (twice, 15 min each) makes them exact again.
**Unpassed drawings, kept out of the site:** name-rahim, south-109, -112, -113, -114 (`stage.sh`).

---
# After pass 26: what the next pass finds
Pass 26 is finished: e0f31bbd, a3fb4366, 390f0f52, 64ef61e2, f77a03c2 and the closing records. CHANGELOG has the numbers; facts NOTES.md P26-1 to P26-14.
**Lightness first, still:**
1. **The shared worker's src/fit was not live when the pass closed** (`~/p/iran-scenes-work/phone-light/PROGRESS.log`). Once it is: take it in, `tools/phone-weight.mjs` old and new in turn. It should bring textures (838 MB) down and end the stop of about 8 s while the page opens (our `build` is a generator already). Check that knitted shapes (Int16 normals of 4, an index) go through its arrays layer.
2. Court: about 375 draws, 1.7 M triangles; four near pigeons alone 146k, pilgrims 29 draws seen through the open door. Then palms 19.6, yard trees 17.8, traffic 15.1 MB of shapes (shared plants and cars).
3. The rooms' frame times when the machine is calm (README).
**Traps found:** the scene forces every child's matrix at each picture, so `matrixAutoUpdate = false` alone gives nothing; whatever cuts a shape by its corners must run before `tight()`/`knit()` (kit.js); anything in a part that is ever to move by its own position needs its part left out of `stiller()` (idle.js); same-view pictures of the opening can differ by a part that has just arrived: take them twice; ports: `serve.mjs` refuses a port that is taken, read its answer before measuring.
**Next construction:** zarih's enamel letters and gold (bl17); mirrors round it without the green gleam; tile gloss and wear; texts still open (tables below, unchanged). The `museum` score spot stands behind a wall: only to be reported.
**Tools (`.work/p26/`):** `stand.mjs`, `matcheck.mjs`, `buf.mjs`, `same-view.mjs`, `drawn.mjs`, `dnd2.mjs` (day, night, day), `stage.sh` (run it with `zsh`, it is not executable, and look at the commit's file list after publishing).

---
# Pass 26, handover 2 (25 Dec 2026, 17:50): the second step is live, the pass goes on
**Live:** a3fb4366 (CHANGELOG "pass 26, second step"; judge `reviews/2026-12-25-pass26-second-judged.md`, new preferred 5 of 5; NOTES.md P26-8 to P26-12). The working tree equals what is live except the five unpassed drawings, this file, work-p26.csv and PROGRESS.md.
**Next, in this order:**
1. **The shared worker's src/fit** (`~/p/iran-scenes-work/phone-light/PROGRESS.log`; was in its last sweep at 16:48): once live, take those shared files in, build, `tools/phone-weight.mjs <base> alaeddin-hossein-shrine` old and new in turn. Our `build` is a generator already, so the 8 to 9 s stop while the page opens should go by itself: check that, and that no picture is missing. Its answer 3 there: the way in still has one stop in `ensure()`/`reveal()`: slice it part by part.
2. **Script while standing: still no gain** (38 ms before, 37 to 44 after, phone-weight). Draws fell by 12 to 32 %, the frame's script did not follow: profile again before changing anything. Candidates: `matrixAutoUpdate = false` on what never moves; people (45 to 37 draws, 417k triangles in the court), pigeons 249k; our two updates near 4.5 ms.
3. **Zarih, what the judge still sees:** posts dark grey instead of bright chased silver; door enamels too dark a blue; mirrors round it too dark, without the green gleam (bl17, rf00). Colours measured: NOTES P26-9. Then portico tile without glaze, cable's look from afar.
4. **Treasury:** pictures of the minaret, its muqarnas and now the zarih again; `young-palm` has none.
5. **Not looked at yet:** the framed permission in the west iwan from near, its fine sheet let go and fetched again (beyond 14 m for 20 s); the gilt doors from near after the sine table in `metal()`; day -> night -> day in one visit.
6. Then the review's weak parts: dado slabs in porch and iwan (rose, veined), tile gloss and wear, green lamps' even light. The court's surroundings (mh-16, mh-01) were compared from the photo's own spot (cam=20,1.7,14,-30,5,23,45): building and trees stand; missing there are the shallow arches in the wall right of the clock tower. The `museum` score spot stands behind a wall: only to be reported.
7. Closing the pass: README, PARTS, sitemap, `check-places`, clean-up, last PROGRESS line.
**To know:** `unseen.js` is made by `make-unseen.mjs <address>` (15 min), then `... half` for the second round; a renamed mesh: `.work/p26/rename-unseen.py old=new`. Thin gratings and the tent are kept out in `cull.js` (THIN, TENT). After material changes: `make-lean.mjs <served build of this code>`, then build. Pictures at the real hour differ from `theme=day`: look at `&time=16:50` too. The sky's grade in rooms is reported as SHARED: if a shared switch comes, `indoors.js` goes.
**Tools:** `b.sh` (dist-alaeddin, 8233), `b2.sh` (dist-alaeddin2, 8236, while the first is measured), `cullcheck2.mjs N [cells,comma]`, `drawn.mjs <base>`, `judge-c.mjs <spots.json>` (old 8234 against new 8233), `checks26.sh`. Servers are stopped and dists deleted: build first; the old side is a build of a3fb4366.

---
# Pass 26, handover 1 (25 Dec 2026, 15:50): the first step is live, the pass goes on
**Live:** e0f31bbd (CHANGELOG "pass 26, first step"; judges `reviews/2026-12-25-pass26-judged.md`; facts NOTES.md P26-1 to P26-7). The working tree equals what is live, except the five unpassed drawings (table under pass 25), this file, work-p26.csv and PROGRESS.md: publish those with the next step, always from the copy made by `.work/p26/stage.sh` (then `mkdir -p stage/docs/methods`, copy any shared file named, `SRC=.work/p26/stage zsh tools/work/publish-part.sh ...`).
**Next, in this order:**
1. **Script time while standing, court and tomb: no gain yet** (three runs in turn at cpu/4: court 57 -> 56 ms, tomb 28 -> 29). Profile of the court: drawing 37 of 48 ms (430 draws: about 20 ms programs and uniforms), matrices 9 (the shared quickMatrices will take most: do not touch), the scene's own updates 9 (people about 2.4, two updates of ours near 4.5 each, not named yet). So: fewer draws (front 69, visitors 47, minarets 38, pilgrims 29, porticos 29, hall 25), then the two updates. Always measure old and new in turn, three times: single runs misled this pass by a third.
2. **Pull in the shared worker's work once it is live** (`~/p/iran-scenes-work/phone-light/PROGRESS.log`, answers in `for-alaeddin-hossein-shrine.md`): then measure again with `tools/phone-weight.mjs`; ask there whether src/fit lets far rooms' textures go. If not, do it here (item 5 of the brief): 850 MB of textures, 230 MB of buffers.
3. **Treasury:** pictures of the minaret and its muqarnas taken again; the build warns that `young-palm` has none.
4. **Not looked at yet:** the framed permission in the west iwan from near, and its fine sheet let go and fetched again (beyond 14 m for 20 s); the gilt doors from near after the sine table in `zarih-sheets.js` (`metal()`); the fade day -> night -> day in one visit.
5. Then the review's weak parts, most visible first: blank dado slabs in porch and iwan (rose, veined on dh-gold-door), tile gloss and wear, brick wall by the clock tower without arches (mh-16), side porticos' frames, zarih's gold and cornice, green lamps' even light.
**Tools (`.work/p26/`):** `b.sh [-n] name "query"...` builds and shoots; `j.py out height names...`; `stand.mjs <base> day|night [top]`; `drawn.mjs <base> [n]` draws and triangles by part; `enter.mjs <base> <profile>`; `same-view.mjs alaeddin-hossein-shrine <old> <new> <out> --at "$(tr -d '\n' < .work/p26/spots.txt)" --settle 4 [--night] [--phone]`; `judge.mjs <spots.json>` + `sheets.py <spots.json> <tag> <seed>` + `w.sh <name> <prompt> Read`; `.work/cullcheck.mjs 8`, `.work/jumps.mjs`, `.work/flood3.mjs`, `.work/calm.sh`. They want `node tools/serve.mjs 8233 dist-alaeddin` running (stopped now, dist deleted: build first); the old side for same-view is the live page's own build: make one from e0f31bbd before changing anything.
**Look at again:** c2015-minaret, dh-minaret-east-up, dh-gold-door, bl11, mh-04, mh-16, bl09, c2018.

---
# After pass 26, first step: what the next pass finds
**Lightness (owner's first wish, never paid for with quality).** Files: `lean.js` + `lean-table.js`, `warm.js` + `warm-table.js` (both tables made by `make-lean.mjs <served build>`; run it again when materials change, then build), `idle.js`, `cull.js`, `unseen.js` (by `make-unseen.mjs`, about 45 min, no build meanwhile).
- Trap: plants' shadow sets stand at count 0 and fill in `onBeforeShadow`; plants that change their mesh with distance carry `userData.grades` and stay out of the unseen lists.
- Prove every step with `same-view.mjs` (shared, phone-light) at twelve spots, old build against new, day and night: it found what no other check did.
- Still heavy: textures 850 MB and buffers 230 MB (the shared worker's src/fit compresses; ask whether it lets far ones go before doing it here), court 430 draws (visitors 409k, pigeons 216k triangles), front 69 draws, minarets 38.
**Next construction:** tile gloss and wear, blank dado slabs in porch and iwan (the photo's are rose and veined), brick wall by the clock tower without its arches (mh-16), side porticos' frames, zarih's gold and cornice.

---
# After pass 25: what the next pass finds
Pass 25 is finished: d76da7bb, 00161c20, eacf6dd4, eb6e524f and the closing records. Facts NOTES.md P25-1 to P25-23; judges and readers `reviews/2026-12-25-pass25-*.md`.

**Drawings no reader has passed (only in this worktree's `letters/`, held back by `.work/p25/stage.sh`; none is wired):**
| drawing | state | next |
|---|---|---|
| south-112 (inventory 70) | read three times; left: «له» reads as «لم»; the two dots of «يكن» lie in the bowl of the nun on three photos (the original's way) | a nearer photo of that panel, new reader; then 1.42 x 0.56 m, hall-wing.js, narrow bay, lower row (x 0.25 to 2.9, y 4.5 to 5.26, `wgWordN`), not mirrored, '#f0eee8' on '#2b2670' |
| south-109, -114 | letters and dots missing: 109 the waw of verse 3's «ولا», dots of «تعبدون», «أنتم»; 114 «من» in verses 4 and 6, dots of «في», «الجنة», «الخناس» | nearer photo; 109's true width about 1.96 m, not 2.24 |
| south-113 | only its left end is sure | a near day photo |
| name-rahim (47) | the second reader could not read it | owner's photo |

**For the owner, one photo each, straight on and near:** the halls' south face, west wing, by day; the west face's long band toward the minaret; the three right bays of the great hall's amber niche (47:33, 5:55, 3:129); the front's outer right field («يا راحم»); the left end of the turquoise band after «وموسى» (great hall, east wall).

**Next construction, most visible first:** tile without gloss, joints or wear (every judge, day and night); mirror work too light and even (more tuning of the same kind is not worth it: dark ground, few sharp points); muqarnas of minarets and long walls; green lamps' light at night lies on the tomb's ribs like paint; pier flowers too large; porch's stone veined grey-green, not cream; porch galleries' tile scale; wooden body in the west portico; west iwan's greeting (row 74) is flowers without words; flat light in mosque and north hall (no photos).
**To know:** never build while `.work/checks.sh` runs (13 minutes, makes `unseen.js`, needs the server on 8233). `unseen.js` is never edited by hand. `arch()` ignores `pow` when the rise is more than 1.12 half breadths. Ground light by night: `night-pools.js`, one baked picture for court and side strips. Judging: `.work/judge25.mjs` + `.work/p25/sheets.py`, spots `.work/p25/spots4.json`. Workers: `.work/p25/w.sh`.

---
# After pass 24: what the next pass finds
Pass 24 is finished (07a2db5a, 3f06f4ed, bc244469, e89bbce2, d820135a and the closing publish). State of every piece of writing: ../dig/texts/INVENTORY.csv (right, part, wrong, open); facts: NOTES.md P24-40 to P24-64.

Open texts, most visible first:
- West face: right half of the long band (basmala to 62:5); drawn whole in `letters/jumua-west.draw`, but its right half is by order only: not shown. The mended «والله» and «بالظالمين» are in `jumua-west-half.draw` alone.
- Panels under the west band and over the halls' windows (dark blue fields): never read.
- Great hall, south side: 47:33 (one word under glare), 5:55, 57:28; three piers; most medallions; last plate of each side of the glazed wall.
- Mosque, upright panel beside the mihrab (inventory 119): the picture used so far misled; os1579 and os1952 are sharper, notes in `.work/p24/119/`.
- Zarih: four small gold plates of the door, west side, plates of the east and north sides; its half-verses are still in a typeface.
- Four discs (inventory 50, 51, 101, 191): quiet leaves.

Do not run `insan-wing-draw.py` or `pier-near-draw.py`: the .draw files were mended by hand after them. Pack: insan-wing 0:15500, 10.23 x 0.66 m.
`unseen.js`: made again by `make-unseen.mjs` whenever a mesh or a text comes or goes; letters go by their text id.

Judges besides the texts: flat white lamps and grey fan, coarse mirror triangles from afar, the zarih's lock a plain block.

For the owner, one photo each, straight on and near: the left end of the turquoise band after «وموسى» (great hall, east wall); the west face's long band toward the minaret; the plate 47:33 in the great hall.

## The dome's flag and finial (owner's screenshot, 28 Dec 2026; compared with eitaa 5104-1 and 4635-1; nothing changed yet)
Files: `dome.js` lines 61-66, `flags.js` `shrineTexture()`, `sign-letters.js` `emblem()`.
- Finial: the photo has three steel-grey balls (largest lowest) and on top a wide metal lamp hood, open below, held by thin wires. Ours has four golden balls, a flat golden disc and a green lamp ball (`M.greenLamp`, 0.2 m off the axis) that hangs in the air. Remove the ball, build the hood with its wires and lamp, colour steel.
- Flag's sign «آستان»: ours is too thick and its arch round; the lectern on 4635-1 shows it sharp and straight: thin pointed arch, slender strokes. Draw it after that.
- Flag's line: ours stops at «یا سید». On 5104-1 more letters follow it, up to near the pole, and are only partly legible. The roof greeting has the same opening and goes on «علاءالدین حسین»: likely the same words, INFERRED.
- The light green sleeve round the pole is missing; the cloth is a darker, bluer green on the photo.

## The grave before the main door (owner, 28 Dec 2026: "the tomb of old owner of this lands is in from of main door of imamzadeh, can you build that too")
**ON HOLD (owner, 28 Dec 2026: "forget it till we have better images and proof"): do not build it, do not put it on the site map, do not ask again. Only if a search for something else turns up a picture or a text of it, note it here and tell the owner.**
Said by one who knows the place. Who: most likely Qutlugh, owner of the garden (INFERRED, the owner gave no name). Exact spot, form and words: not known.
- No page found says it (web search in Persian, two wordings, 28 Dec 2026). Our notes know another old grave: Mirza Ali al-Madani, stone at the right of the entrance of the tomb (book of 2025, p. 165). Not the same without proof.
- Looked at for a stone in the ground, none seen: dh-court-paving-above (the framed square is a manhole cover), v-v7203t2-207, v-f808m1q-153, ap-air-052, mh-16 (the flowers are a feast's), bl07, bl08. In most of them people cover the ground: this does not prove there is none.
- Older hints: gravestones before the front on the drawing of about 1896 (tx-forsat-1314); Buckingham 1816: an old tomb of porphyry-like stone in a small outer porch.
- No words on the stone until a photo shows them.

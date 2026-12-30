# alaeddin-hossein-shrine: the whole shrine, walkable, outside and inside, every floor (owner, 22 Dec 2026)

The owner's order: build «امامزاده سید علاءالدین حسین», Shiraz, "explorable with all details, exterior and interior,
all floors, complete". You build ONE pass; its number is in your prompt. Read first: CLAUDE.md (binding), docs/GUIDE.md
(all of it), tools/work/brief-common.md, src/lib/README.md, src/lib/shrine/README.md, src/scenes/README.md; and, once they exist,
PLAN.md, PARTS.md, CHANGELOG.md, briefs/PROGRESS.md here and the review named in your prompt.
Patterns: src/scenes/imam-ali-shrine* (a whole shrine from src/lib/shrine, with its site map), nasir-al-mulk*
(a Shiraz building), persepolis-site (parts registry).

## PASS 32: THE ORDER (orchestrator, 31 Dec 2026, 00:45; the sections below still hold where this says nothing)
Pass 31 did well: 243 -> 189 programs behind the bar, tea house live. The owner's order "smooth and short to load first" is NOT met yet: last real-phone figure 76.5 s and 19 pictures a second (4b5ccd8b).
**Real phone, 31 Dec 01:49 and 02:07, 2473edf9 (phone-real-6): walking 41 and 39: reached. Loading 70.5 and 74.5 s (script 30/34, shaders 34/32) and the first seconds after opening (11 to 12 a second, going in 8 to 10; 380 draws against 130 walking, own work 40 to 67 ms a picture) are what is left. So now first: fewer programs behind the bar; what the opening view draws and does in every picture; then script. The emulated phone shows only half of the loading: judge by counts of programs and by script time.**
1. Look in PROGRESS.md and ~/p/iran-scenes-work/ (newest phone-real-*) for the real phone's figures of 21e6be8e or 6423518b. They decide what comes first: shaders or script. Not there yet: go on with 2, do not wait.
2. Script: do what HANDOVER 2 says was missing: cut the shape of the great hall, then the front, then the rooms into files that import only kit.js and the plans, with names for materials, and make them in the workers of early.js. One part at a time, checksum the same, measured by turns, published.
3. Programs: whatever still joins without a visible change (whatif.py); the rooms' light is shared code, so send a SHARED line with the patch.
4. Leave this work when the real phone walks at 30 or more in the first 30 s, or when two proved steps running gain less than about 3 % each and no other large cause is known. Say which in PROGRESS.md.
5. Then the weakest parts of SCORES.csv after pass 31, worst first, evidence before building: north hall, west face, porticos (the glaze waiting in .work/p31), great hall's light by day, south hall, streets. No new detail may make the loading longer or the first walk slower: count programs before and after.
0. At the very end of the pass write the line `P32 complete` alone, with no time before it: the runner looks for exactly that line.
6. The tea house: when the owner's photo is there, it goes in at once (HANDOVER 4). Grave before the main door: still on hold.
The week's cap for this scene is 65 % of claude-work's meter since 31 Dec (where a text says 40 or 50, read 65; wind down at 62). Disk is short (about 11 GB free): one build at a time, delete your own old ones.

## 30 DEC 2026, 12:2x: FIRST OF ALL, THE FIRST MINUTE SMOOTH (before the tea house and every new detail)
The owner opened the live scene about 12:00 (words relayed by the coordinator): "i just checked the site, imamzade was really laggy and slow from start to end!"
- Measured (~/p/iran-scenes-work/first-minute/README.md, read it; tools beside it, open.mjs and prof.mjs, run from this worktree): slowed phone, live 956c258a, one run each on a busy computer: first picture 23 s, then 8 pictures a second standing, 11 entering explore mode, 12 walking. Real phone: below about 20 for most of the first 100 s, 40 to 59 later. Our own checks looked only at places already loaded, so nobody saw it.
- Cause (profile, first 14 s of exploring): of 12.0 s in the picture loop 6.8 s are our update(), 6.5 s of it `work()`: sheets still drawn on the page's thread (steps2, spiralField, khatai, curtainSheet, arcGlass, wallSheet, tiles), parts built (2.0 s), tile.env; single steps of 400 to 710 ms. Drawing the picture: 4.1 s.
- GOAL on the slowed phone (4x), from the moment the loading page goes: 30 pictures a second or more while walking in the first 30 s, no stop over 100 ms, nothing missing in view, picture quality not lower on phone or computer. The computer's first minute is measured too.
- Ways, yours to choose: a longer opening is welcome if the scene is smooth afterwards, with a true percentage, so finish what can be reached in the first minute BEFORE the page opens; never a veil once inside. What still comes later: about 8 ms a picture at most while somebody moves, steps cut finer than that; sheets from the ready-made pack (find out first why these are still drawn: missing from the pack, or its mark refused?) or in a worker (src/beside.js); far parts only when one goes there.
- Order: measure before; find why the pack is not used; mend the largest cause; measure; publish each proved step at once, do not wait for the whole goal. Do not run several measurements at once: ONE test browser at a time over all sessions, and note the computer's load beside every figure (a busy computer makes them worse).
- The change log carries before and after of open.mjs, phone and desk. Shared code (engine, explore, src/lib, tools) is the coordinator's: write a SHARED line with a patch if you need it.
- The tea house waits: keep what you have of it safe and unpublished unless it is finished and proved, and go back to it when the goal is met.

### NEWEST ORDER, 30 Dec 20:3x: THE LOADING, AND IN IT THE SHADERS FIRST (goes before points 2 and 3 below; point 1 is done, 4b5ccd8b)
The owner's real phone, live 4b5ccd8b, 20:16, cool, one run (~/p/iran-scenes-work/phone-real-5/alaeddin-hossein-shrine-short.txt): walking 19 pictures a second (14 before), turning 27, standing 28, jumps 16 with a stop of 1.15 s. LOADING 76.5 s = fetching 3.3 + script 38.7 + SHADERS 31.2 + waiting 2.8; the longest stop, 7.9 s at 21 s, is 149 programs asked for in one go.
- This card has no parallel compile: asking without pauses, or in small groups, does not make it shorter. Only fewer or simpler programs do.
- First a list, program by program: who uses it, needed in the opening view or the first walk or neither, how dear (milliseconds on the real phone if the coordinator can run it, else the length of its code and the slowed phone as a stand-in, said so). Keep it in the scene's notes.
- Then the dearest first: join materials that differ only by a value or an option (a uniform instead of a define), one program with a plain branch where that is cheap; none for what the opening view and the first walk do not show; cheaper lights and shadows where the eye cannot tell. Picture beside picture, day and night, before each publish: quality never lower.
- Then the script's 38.7 s: the dearest parts in workers, the ready-made floors from the coordinator.
- The stop at a jump by the map comes with it (1.15 s on the real phone, 1.65 s on my slowed one).

### The order from 30 Dec, 18:2x, after the owner's REAL phone (figures: PROGRESS.md 18:10 and 18:20; ~/p/iran-scenes-work/phone-real-4/)
The real phone decides, not the slowed one: that promised 29 pictures a second walking, the real one gave 14, after 54 to 64 s of loading.
1. **Now:** publish the step that is proved (late parts behind the bar at full pace, `veiled()` or your own way inside build(), whichever measures better), not worse than live.
2. **Parts built beside the page** (the owner wants this, relayed by the coordinator): the arithmetic of the dearest parts (tomb 278 ms, palms 248, hall 152, rooms and city 141; 3.9 s unslowed in all) in workers through `src/beside.js`: typed arrays handed over, the page only puts them into buffers that stand there already. The same numbers, proved by checksum against the way of today. The three dearest first, measure, go on while it pays.
3. **Fewer kinds of material** for what is seen in the first minute: 246 programs at the end, 20 to 22 s of shader time on the phone. Same picture, seen side by side.
   For 2 and 3 the owner's wish (relayed, from Persian): "with Rust or without it, in all the different cases, try to use the different cores as far as really possible, or the graphics card where it is available." How to, with the traps: ~/p/iran-scenes-work/cores-and-card.md, read it before you begin. One change at a time, each measured, also after two minutes when the phone is warm; what does not pay is dropped and written down.
4. The walking floors are NOT yours: the coordinator's job floors-baked makes them beforehand and also tries ready vertex data for our dearest parts; it leaves our folder alone and writes to ~/p/iran-scenes-work/floors-baked/RESULT.md. Read it before each part: the better of the two ways wins, part by part.
Then the rest of the goal above, then the tea house. One test browser at a time for you.

## 30 DEC 2026: THE OWNER ASKS FOR THE SHRINE'S TEA HOUSE («چای‌خانهٔ حضرتی»)
The owner's words, 30 Dec: "don't forget, if you can, to build the shrine's tea house too." It is not in the scene yet (the samovar on a table by the Fatimiyya tent is another thing). Do it as the next part after the one in hand.
- **What it is (seen in the pictures):** a tent of the shrine's own, on steel lattice trusses: one tall middle peak, white cloth roof, a deep valance with fringe, clear plastic side walls with yellow webbing, a waist-high counter of lattice truss all round with trays of tea glasses on it, large steel urns (two or three, taller than the counter), white tables, basins of glasses, white plastic chairs, red light strips under the eave, white light inside. On the valance «چایخانه حضرت رضا» in white nastaliq on a dark cartouche, an eight-pointed star beside it.
- **Pictures, in refs/:** `os2214` (the shrine's own site, 26 Aug 2026, whole, front, night: the best one), `eitaa-2899-1` to `-4` (channel post 2899, 11 Dec 2025, inside), `eitaa-2708-1` (post 2708, 2 Nov 2025, collage of the inside). Write their rows in SOURCES.md: https://eitaa.com/Astanehoseini/2899, /2708; fetched again 30 Dec 2026.
- **When and where it stands:** post 5228 (19 Oct 2026): on Sunday pilgrimage nights, «در صحن جلوی حرم» (the court in front of the shrine); post 2708 (2 Nov 2025): "for now on pilgrimage nights"; Ramadan evenings for two hours after sunset. `eitaa-2899-1` shows a railing with trees close behind it and block paving. **THE SPOT IS SETTLED BY THE OWNER (30 Dec, with a screenshot of our live scene): it is our six-sided kiosk on the square, `kiosk-6`, centre (18.4, 50.4), right of the way in as one faces the shrine.** Their words: "you have already built it, only you have not worked on it much." So do NOT put a second tent beside it: rebuild that kiosk (court-things.js line 32) in its own file as the tea house, true inside and out. Its shape: look at `v-jKi5c-285`, `bl08`, the satellite and the tent pictures together; a truss frame of several sides with cloth over it fits both, but the present size (radius 2.2 m, height 3 m) is to be measured again against the people and urns in os2214. Our plain grey panels and brown rail are on none of the tea house pictures.
- **The owner is sending a photo of it:** when it comes the orchestrator puts it into refs/ and writes here; it then outranks everything else for shape and daytime look. Start with the measuring and the inside; keep the outside open until then, but do not wait idle.
- **By time of day:** by night open and lit, with servants in beige waistcoats (shared people) and pilgrims at the counter; by day standing closed or quiet, unless a picture shows it is taken down: say which is inferred.
- **Not shown:** the police office's banner of that one evening, brand marks, the rental firm's label with telephone number, the makers' names; the mourning pennants of Safar (os2214) only if the scene shows that season, else plain fringe. The valance's words drawn after os2214 with inscription(), read by a blind reader.
- Own file(s) with meta, the site map's area, About text, a camera spot for the scores. Light on phones.

## 29 DEC 2026, FROM 21:15: GO ON PROPERLY, THE OWNER'S PHONE COMPLAINT FIRST (read this before the section below; where they differ, this one counts)
The owner's word (from Persian): "tell the Imamzadeh session to go on with its work properly, up to that same 40 %". The cap is now 40 % of claude-work's week, everything together: CW-ROOM says SOON at 37 % and is gone at 39 %. Same switch, same rules, claude-work only.
**First:** the first section of HANDOVER.md, points 1 to 5: no iwan ever without its inside, no long stops while loading, speed by the iwans, the upper bays' green and lamp, the iwan's own light by night, the east face's shields. Judge each on a slowed phone as well as on this Mac, before and after, with figures in the CHANGELOG. Publish each point when it is proved, do not gather them.
**Then:** the long walls' true height (HANDOVER.md, second section), and on by the plan. At the end of the pass the independent review and the scores of all parts.
The worktree has the shared files of origin/main 1e1034d5 since 21:20 (texts, checked.json, docs); your own scene's files equal the live ones but for the unread drawings.

## 28 DEC 2026, FROM 22:30: PASS 29 GOES ON, WITH A SMALL SHARED ALLOWANCE (read this first)
The owner has named this scene again: "start kazerun bazar and seyed alladin and and bishapour when claude-work reset, up to 20 percent of claude work". Three scenes and two searches share these 20 %.
**The switch:** `~/p/iran-scenes-work/CW-ROOM`. Look at it and at the end of PROGRESS.md before every step. SOON in it: publish what is proved, HANDOVER.md, nothing new, end. Gone: you have 5 minutes to save, then you are ended. Never write or remove that file. Never use the main account.
**So work in small steps:** one part, proved, published, ticked in the plan; HANDOVER.md up to date after each. Judges only for a real step, bare, with `~/p/iran-scenes-work/judge.sh`, and only while CW-ROOM says OPEN.
**New rules since the stop (CLAUDE.md, read them whole):** "The change log says why, in detail" (Why, Changed, Tried and dropped, Sources, Checked, Reviewed by, Left; the publish refuses without them; no reason made up afterwards); the About pages stand one a language, `check-about.mjs` stops a publish with a fault: a part you change gets its About text changed in the same publish.
**Order tonight:**
1. `../about-reader/RESULT.md` (an outside reader's verdict on ten claims): mend in about.js what does not hold. No file or not complete: go on, look again later.
2. HANDOVER.md, top: cook the sheet `side` again, phones draw it themselves now.
3. A judge of the west face's new band beside the photo, then the rest of item 16.
4. HANDOVER.md, last sections: the dome's flag and finial (the green ball without a pole, three grey balls and the wide lamp hood, the slender sign, the sleeve). The greeting's hidden end is NOT written from a guess: search once more for a picture that shows it; if none, let the cloth's fold hide the place.
   The grave before the main door is on hold by the owner's word: not built, not on the map, not asked about.
5. `../about-writer/FOR-BUILDER.md`: the tower's stone facing, the setts in the square, the tomb's arms 4.5 m wide (ours 4.0), missing rows in SOURCES.md. Then items 2, 19, 21, 22, 10.
With every publish: searches that have finished since (`../dig/hunt/hunt.log`, "done") get their rows into SOURCES.md with `python3 -I ../dig/hunt/to-sources.py <names>`, then `node tools/check-sources.mjs alaeddin-hossein-shrine`, and no row without an address.
No questions to the owner tonight: what is open goes into HANDOVER.md.

## FROM PASS 29: ONE ORDERED PLAN (27 Dec 2026)
The owner has chosen this scene to be built until it is really finished. Work through `briefs/2026-12-27-plan-from-pass-29.md` from the top; it goes before the order of work in the sections below, which stay valid as rules and as sources of detail.
First read the owner's phone figures it names (item 25), then finish item 0. FIRST STEP of the next section is live (b60af0b4, a23b4a5d): only what the phone figures still show is left of it.
Publish each part as soon as it is proved, tick it in the plan with date and hash. A pass is a few items, not the whole list.

## PASS 28: THE FIRST STEP, before any new part (25 Dec 2026, 22:45; the owner's own phone)
Measured by the owner after passes 26 and 27 and the shared light version (whole file: ~/p/iran-scenes-work/phone-light/owner-phone-8-shrine-light.txt):
| | before | now |
|---|---|---|
| walking / turning | 8 / 17 fps | 22 / 42 fps |
| script a frame, walking | 38 ms | 15 ms |
| **first step after "explore"** | 93 s | **102 s, one stop of 15.3 s** |
| worst stop at a jump | | 6.7 s |
| **standing after a jump** | | **3 fps, script 77 ms, 427 draws, 969k triangles** |
The Mac's emulation did not show this (it said 48 s, then less). So: judge by WHAT IS WAITED FOR, not by seconds on the Mac.
**Seen in the code (check it):** `ground()` and `solids()` both call `reveal()`, which calls `ensure()`: `all(Infinity)` builds every part of the whole place; `solids()` names nearly all parts, and the walking grid is one piece over all bounds. So the first step in the court waits for tomb, halls, letters, mirrors and the whole street.
**Goal:** the first step in the court needs only the court's floor, the walls and things to bump into near by (some 25 m), and what the eye already sees. Everything else comes while one walks, nearest first, in slices of a few ms.
1. Log on the way in what is waited for: every part built, grid square read, program compiled, texture sent, with its order and size. Put the list (before) into NOTES.md.
   Count the BYTES fetched after "explore" too: the phone's browser reported a line of only 0.4 Mbit/s at the first measurement (owner-phone-1.txt; a rough value), where every megabyte costs some 20 s and the Mac shows nothing. Test once with the line slowed. What the first step needs must be small and asked for first.
2. The walking grid in squares round the visitor, in a worker, as Bishapur does (107 -> 0.1 s there; origin/main 3a130a40, `src/scenes/bishapur/world/walk-tiles.js`: `terrain`, `update(eye)`, `need(p)`, `gone()`). Read it whole first. Ours has more: upper floor and roof (`levels`), stairs, indoor floors, the 85 jumps. Ask in for-alaeddin-hossein-shrine.md whether it moves to src/lib for both; don't copy it silently and don't change explore.js.
3. `ground`/`solids` give only parts that are there; a part that comes later brings its floor and solids with it. **Nobody may walk through a wall or fall because a part is late:** until a square is read there is no way into it, and a door into a hall not yet built stays shut for that moment.
4. Jumps: build and read the target's surroundings first, then go; the rest after.
5. Standing after a jump at 3 fps: find what still runs then (parts being built, everything revealed at once, shaders, uploads) and slice it by frame time, not by a fixed number a frame.
**Proof, as always:** same-view at the twelve spots, day and night; culling; all jumps; the whole walk through every room and floor, also a fast one straight after the first step and one with late parts held back on purpose; desktop as before. Publish each safe gain at once, with counts of what is waited for, before and after, in the CHANGELOG. The shared worker (phone-light) does what `prepare()` waits for, shader compiling and texture encoding: write one line there before starting on each thing.
When this is live, tell PROGRESS.md in one line "FIRST STEP LIVE", so that the owner can measure again.

## PASS 26: LIGHTNESS FIRST, before any new part (the owner, 25 Dec 2026)
"its almost impossible to explore imamzadeh on my phone, are we working on speed and heavyness enough? are we doing this without lowering the quality?"
The owner's own phone (Android, Mali-G68, 8 GB; whole text `~/p/iran-scenes-work/phone-light/owner-phone-1.txt`): first picture 22 s; first step 93 s after "explore", one stop of 52.9 s in it; walking 8 frames a second; OUR SCRIPT 28 to 38 ms of every frame, 30 even standing still; 970 MB of textures in 681, 6740 buffers, 364 programs. That is what to bring down. The review's points and new parts come after.
**Who does what.** The shared worker (`~/p/iran-scenes-work/phone-light/`, read PROGRESS.log and `for-alaeddin-hossein-shrine.md` at the start and before every publish) has: engine, explore, view, `src/lib/`, the way textures are kept on the card (src/fit/), freeing canvases and arrays after upload. Yours: every file of this scene. Before you change a thing, write one line in that file ("scene: doing ..."), and its result with numbers after.
**Where to look, seen in the code (check by a profile, not by belief):**
1. Every frame, standing too: the engine calls `applyColors` each frame, and ours runs `night()` = `C.S.dress(root, n)` over the whole tree, `setLamps` over all materials (called again by front.js), `inside(ctx).light` over all lit ones. When night, sky and lamps are what they were in the last frame, none of it needs to run. Careful: parts and letters that come late must still get their light once; day/night while it fades as smooth as now.
2. `matrixAutoUpdate` is switched off nowhere: three composes and multiplies the matrices of thousands of still things each frame, hidden ones too. Still parts: once, then off (`matrixAutoUpdate`, `matrixWorldAutoUpdate`), save what moves (people, birds, cars, flags, leaves, doors) or is moved later.
3. `show()`, `cull.see()`, people, birds, traffic: only when the eye has moved or something in sight moves; people and cars of hidden parts stand still.
4. What is built or made visible in one piece on entering: `ensure()` empties the whole rest of LATER at once, `reveal()` shows everything for the walking grid; then everything compiles and uploads together. In slices, the room one is in first; the grid from plain boxes and floors if possible.
5. Textures kept though their room is far (about 110 MB of mirror pictures in 71; letters, tile, carpets of closed rooms): fetched when one comes near, let go when far, never an empty wall in sight. Agree first with the shared worker, who may do the letting go for all.
6. The permission to enter drawn twice (53 MB): begun; finish it.
**How it is proved, each step:** `node tools/phone-weight.mjs` (the shared measure, on origin/main) or `.work/phone/weigh.mjs`, old and new in turn, script time per frame while standing apart; desktop by day and by night, set view and rooms: pixel difference 0 or below the grain of moving things; day to night and back; jumps on the map, sudden turns; walking still works everywhere. Publish each gain by itself as it passes. Numbers before and after into the CHANGELOG. From now on no pass raises them: something heavy in, something as heavy out.
**Good results for less use (the owner, 25 Dec 13:10: "i want good results on lower usage and lighter version of scenes"):** look for faults yourself first (numbers, pixel difference, photo beside picture); call judges only for a real step, with ready pairs, a short fixed form and nothing else to do; long output into files; one worker at a time. A step that is proved by a pixel difference of 0 needs no judge. Sacred texts keep their blind reader always.
**Judges are called bare (25 Dec, measured: same marks, 45 % less):** put the pictures, the photos and QUESTION.md in one folder and run `~/p/iran-scenes-work/judge.sh <folder> [out file]`, one judge a call, two judges as before. QUESTION.md holds all the judge has to know (what each picture is, the marks' scale, the form of the answer) and never which one is new or an earlier mark. What is saved goes into more rounds, never into fewer judges or photos. If a bare judge seems weaker (vague, misses what you see yourself), write it in PROGRESS.md. The blind readers of sacred texts stay as they are.
**Never paid for with quality:** letters, shapes, colours, light and the desktop picture stay as they are; at phone size two blind judges see no loss.

## NOW ONLY TEXTS (done as far as pictures go in passes 24 and 25; waits behind lightness) (the owner, 25 Dec 2026, 00:12: "are you fixing texts?")
- Disk (25 Dec 2026): write no array or frame folder over 100 MB, in .work or in your scratchpad, that you do not delete in the same step; workers you start get this line in their task too.
Close the part in hand, publish it, then until the texts of visible 1 are right: nothing but texts, in this pass and the next. Order: minarets' upper bands (80, 81), panels of the east face (61 to 63), west face's long band (64), zarih (131, 136, 132, 140), chamber's names (143), clock tower's sign (100), cabins' signs (96, 97), neon of the great hall (154), tent's shields (160), then visible 2. Several drawers may work at once (claude-work), one band each; every sacred text passes the gate. A worker checks all rows anew: take ../dig/texts/LIST.md when PROGRESS.md says TEXTS AGAIN. Set each row's state in the same step as you publish it.

## With the paving: the court's palms and potted plants (25 Dec 2026)
makeShrubs in src/lib/plants.js on origin/main (README "Low plants"): a date palm leaflet by leaflet (blind judges 6.5/7.5 against 4.75/5.75), a geranium in a clay pot (6.5/7.5 against 3/3.5). Pictures: ~/p/iran-scenes-work/shrub-method/show/{palm,geranium}.jpg. The last whole score names "plastic palms".
Only the species, pots and places our photos show: check each tub first; a palm that is no date palm on the photo stays its own kind. Grow the forms while loading (up to 0.6 s each). The same comparison as for the paving: live against new, day and night, two blind judges, frame time; paving and plants judged apart, so that one can go up without the other.

## The craft book (25 Dec 2026)
docs/METHODS.md and docs/methods/*.md on origin/main (8c00d952) hold the lessons by craft: texts, mirror, tile, light, judging, sources. Read the page of a craft before you begin a part of it (`git show origin/main:docs/methods/<page>.md`). When you find something better, see a way fail, or find our own work told wrongly there, change that page and publish it with the same commit. Advice, not rules.

## First thing after the texts: the court's paving with the shared ground (25 Dec 2026)
src/lib/ground.js is live (6d41827a, its README). A trial on our court won before blind judges (7/7.25 against 4.75/5.25). Ready patch: ~/p/iran-scenes-work/ground-method/trial-in-scenes.patch: read it, take only the part for this scene; pictures: show/slabs-*.jpg there. Paving is the fault the judges name most in the whole view.
Bring src/lib/ground.js up to origin/main first. Compare yourself, live against new, same spots, day and night, eye height and from above, beside the photos, with two blind judges. Publish only if it is at least as good in realism and accuracy, day AND night, and frame time stays in budget (trial: +0.66 ms at eye height, +0.95 ms straight down: win it back elsewhere if a view goes over). Keep the real slab layout, joints and coloured bands of NOTES.md. Faults of the library: a SHARED line in PROGRESS.md.

## An experiment on the texts, pass 24 (orchestrator, 25 Dec 2026; stop it and say why if it costs quality)
Read ~/p/iran-scenes-work/experiment/README.md. Two of its ideas, for the texts only:
1. Handover when the marks stand still, not as a rule (measured 25 Dec: compaction at about 370,000 tokens does no harm). When you do hand over, first publish the band or put it safely by, then write `briefs/HANDOVER.md`: done, measures with sources, decisions and why, what failed, open faults, files, next step, the 5-10 pictures to look at again. Add "P24 handover written" to PROGRESS.md and end your run WITHOUT the line "P24 complete": the runner starts a fresh worker within minutes. It reads HANDOVER.md, opens the original photos itself, never draws from words alone. At most five handovers in a pass (the runner stops after eight runs).
   Your size: `python3 ~/p/iran-scenes-work/experiment/size.py`, after each finished band. Long command output goes to a file; print only the lines you need. Pictures, readers, judges and gates stay as many as now.
2. Two judges. Before and after: the same pictures of the texts beside the originals, two separate claude-work Opus 5.6 workers that are not told which is which nor earlier scores; note both and the mean in the review. No fewer photos, gates or views than now. Live stays unless the new one is at least as good in realism and accuracy.
At the end: cost by cost.py and one honest line in its results.csv.

## EVERY TEXT ANEW (owner, 24 Dec 2026, relayed 01:20: "also there are much more text in different scenes that are not correct, in seyed aladin scene"): FIRST NOW
- A worker who does not build makes one list of every piece of writing with a pair ours | original, and a blind reader reads ours: ../dig/texts/ (INVENTORY.csv and pairs/ as they grow, LIST.md at the end). Work through it, worst and most visible first.
- Until the first rows stand, begin with what is known: east minaret (aba7d82e in the shared library), the minarets' feet, the east face's loose band, side iwan's sura 85 and the great hall's green sura 87 (both legible now, see the FINDINGS), the names on the tent's shields.
- What can be read is drawn after the original, never set in Amiri or Noto; up through inscription() (options `far`, `first`, `lit`, e82ef64d). The gate below holds for every sacred text.
- What no picture shows after several different tries: no invented words and nothing that pretends to be writing; it goes on the list as open, with its best picture.
- If the script library lacks something, write a line `LIBRARY: ...` into PROGRESS.md; do not build it yourself. Shared cars (job cars-iran) are on their way: build none of your own.
- The rest of the tent, carpets and the hall of piers come after the texts of priority 1.

## THE OWNER'S ORDER OF 23 DEC 2026, 02:35: FIRST BEFORE EVERYTHING ELSE
The owner knows this place in person: "gather more evidence and create it more accurately, especially the different parts of the architecture and the buildings; it has
more than one صحن and you should build it fully, even the parking"; and: even the water coolers (آبسردکن) in the courts, the temporary and the historic structures in the
courts, every inside part, every court, and the streets around. If pass 5 still runs: finish and publish the step in hand, close the pass, no new side work. Passes 6 and
on are for this order; it comes before speed and before polishing what is there.

**A. Evidence first (a whole step; publish its SOURCES, NOTES, PLAN and PARTS).** Aim: 60 or more new photos or video frames, each with its row, covering every court, building and street side.
- Search in Persian and English: آستان سید علاءالدین حسین + صحن / صحن شرقی / صحن غربی / حیاط / آبسردکن / سقاخانه / پارکینگ / ایستگاه صلواتی / موکب / خیمه / کفشداری / سرویس بهداشتی /
  زائرسرا / مهمانسرا / دفتر / حجره / درب خیابان روزبهان / گودبرداری / توسعه; news agencies' photo series of ceremonies there (Muharram, Ramadan, Nowruz, the 2020s), videos (walks, drone, live prayers: take
  stills), map reviews' photos and street-level pictures, wikimapia 4178205, Commons, the shrine's own pages, older books and photos (the graveyard, the old arcades round the court).
- Newer and sharper satellite pictures than ours, with their date, and older ones: what was there when. Ask of each structure: still there today?
- Sources disagree already: Persian Wikipedia's article on the tomb tells of a main way in from the south into a small outer court, and of a wide ground west of the building, once a graveyard,
  now the west court. Settle how many courts there are, their names, and which year we show (today).

**B. What the satellite picture and OpenStreetMap already show** (tile picture z19: 0.26 m a pixel, dome at 29.60527 N, 52.5487 E; leads to check, east and south of the dome in metres):
1. **The big east court**, along the whole east side of the halls, about 35-45 m wide and 100 m or more long. The site map calls it built, but it is bare paving with a few trees: set `built: false` until it is
   real. In it: a round planted bed with a rim about 18 m across (E 71, S 11), big trees north-west of it (E 48, S 15), a walled strip and a long building with a blue roof by the street
   (about E 104, N 25, some 45 m long), the ground at the halls' north end (E 85, N 60-90), walls, gates and railings toward the street.
2. **The street east of it (Sheikh Ruzbehan)** with its trees and traffic, and **the car park across it**, full of cars in rows (E 125, N 8; OSM node «پارکینگ شیخ روزبهان ۲», 29.60528, 52.54983).
3. **A second car park** south of the shrine (OSM way 836745689: E 16..28, S 54 to E -5..7, S 98), and the underground one of the Beyn al-Haramayn complex to the west (entrance 29.60545, 52.54753).
4. The west side and any west court; the seminary's garden court (built) and its cells; the building east of the mosque; the cleared ground to the north; the square; the houses round about.

**The map and the parts list tell the truth, in your very next publish (also of pass 5):**
- `built: true` only for what is really built. East court: false. Envelopes (north hall, mosque inside, clock tower inside): false too, or a state of their own if the shared map gets one; their names keep «تنها پوسته».
- Add as areas of the map and rows of PARTS.md, not built: both car parks, Sheikh Ruzbehan street, the blue-roofed building and the walled strip, the round planted bed, the ground to the north, any west court, the workshop
  (place unknown), small things of each court (coolers, taps, shoe racks...) as one row a court. Every court, building and street within about 120 m of the dome on the satellite picture and OpenStreetMap has a row, known or not.
- PLAN.md was asked for in pass 1 and is not there: write it with the evidence step (frame, plan of the whole precinct, each floor).

**New binding rules in CLAUDE.md since the last pass; read them again** ("Is anything missing?", "Real shapes are crooked", "Go easy on the machine", "An independent Opus review"). Here they mean:
- With the evidence step, measure every side, length, direction and corner of the shrine, the halls, both courts, seminary, mosque and walls on the satellite picture and OSM, and build with those numbers. Lay the scene seen from
  straight above over the satellite picture once and save the differences (more than about 1 degree or 0.5 m) as open tasks. The west face is a mirror of the east one: find out how it really differs.
- Long jobs with `nice -n 15`, one test browser at a time.

**C. Then build, one whole area after another**, each from its photos, inside and outside, published as it stands: east court, west side, every other court, all buildings in and round them, both car parks (surface,
bays, kerbs, booth, barrier, lamps, cars of types common in Iran without marks or names), the streets with pavements, shops, kerbs, signs, trees and traffic. In every court the small things too, each where a photo shows it:
water coolers and taps, drinking fountains, shoe racks, benches, bins, notice boards, donation boxes, awnings and tents, stalls and stages of ceremonies, scaffolds, lamps, cameras, planters, prayer
carpets, gravestones and any historic remains. What stands only at certain times is a group of its own, with its date in PARTS.md.
- Nothing invented: a thing without a photo gets its known outline only and is listed in "Known gaps". Every new area: site map, explore, jumps, night, phone.
- Check the parts already built against the new evidence as well, and correct proportions and details that prove wrong.

## THE HOLD ON LETTERING IS LIFTED (owner's decision, 23 Dec 2026)
The shrine's inscriptions are endowed (waqf), free for everyone to photograph, use and copy: they are drawn exactly after the original, old or recent (CLAUDE.md, religious texts). Tool: src/lib/script/README.md, "Drawn after the original".
A maker's signature is never copied. A known age goes into NOTES.md, nothing waits for it.
**Pass 12 begins with it**, one publish each, after refs/flat: sura 105 (front, left), sura 76 (east face), the pier names, the roof greeting, the zarih. The library draws the Verse of Light and sura 99 of both minarets; put them in when the
ORCHESTRATOR gives their hash. Before each publish: laid over the photo and measured, seen beside it at the same size, `check-texts.mjs`, read back blind.

## THE TEXTS ARE NOT GOOD YET (owner, 23 Dec 2026, 19:30; overrides the way of working in the next section and all earlier praise of the bands)
«متن های امامزاده اصلا خوب و شبیه اصلش نیست». The words are right; the writing is a font's letters set at the original's places: small, stiff, far apart, hardly laced, uprights thin and few. Density will not cure it.
The shared library is making a new way (letters drawn stroke by stroke after the flat photo with our own broad nib, measured over it, scored blind for "the same inscription?"), beginning with the minaret's upper band and the Verse of Light.
Until its hash stands in PROGRESS.md:
1. Bake NO more bands or names with the layout table, and spend no more time on their gaps or density. What is live stays for now.
2. **List of the best photos**, first thing: for every text the sharpest photos and film stills there are (original size, not previews), each laid flat with its scale (pixels per metre, usable stretch from-to, which words, glare or slant), as a table
   "Best photos of the texts" in NOTES.md, sources in SOURCES.md, the flat pictures in refs/flat/ (never committed). Search once more for close-ups: Commons originals, photo sites, map reviews, news agencies, films at full size, tile
   workshops, calligraphers' pages. Then write "TEXT PHOTOS READY" in PROGRESS.md.
3. **The ground** of each band meanwhile, beside the photo at the same size: gold angular crest, scrolls and leaves (thickness, how dense, colours), borders, tile joints, glaze, true field height.
4. Judge a text only beside the photo at the same size. Never report texts as done; PROGRESS, CHANGELOG and about.js say "words read and checked, the hand not yet the original's".
The other parts of the pass go on as planned.
**20:40, the drawn samples are approved by the owner** ("its great, but if you can make it better, do"). When the ORCHESTRATOR writes the tool's hash in PROGRESS.md, lettering comes before all else, one publish each:
(a) put in the finished bands: Verse of Light (front, middle), sura 99 (west minaret; the east one has its own layout, draw it after its own photos); (b) sura 105 (front, left), sura 76 (east face), the names on the
piers, the roof greeting, the zarih, each after its picture in refs/flat; (c) what has only a weak photo last, saying so in NOTES.md. Each beside the photo at the same size, read back blind, checked by machine.
Until the hash is there: no lettering; grounds of the bands and the other parts.

## RELIGIOUS TEXTS EXACTLY AS THE ORIGINALS (owner, 23 Dec 2026, 14:15; CLAUDE.md on origin/main, section of the same name; read it first)
The owner: «در صحنه هایی که متون دینی هست میخوام تا جای ممکن دقیقا مثل اصلش با همون شکل و فونت و اندازه و رنگ و متن باشه. خیلی دقیق».
From the next step on, before polishing anything else:
1. **Table** in NOTES.md, "Inscriptions": one row for EVERY text of the place, outside and inside (front's bands and piers, the names, the minarets' bands, dome's drum and base, the red line on the roof,
   gate canopy, sign box, side and west faces, porticos, great iwan, gold doors, tomb chamber, zarih with its flowers, medallions and plaque, halls, mosque, seminary, flags, cloths): words, script, layout
   (levels, line breaks, which word stands where), height and length in metres, colours and ground, material, photo it was read on, edition checked against (Quran: Tanzil, by machine), what is still ours.
2. **Look for closer photos and videos** of what was not read: the nine names, the three long panels, the west face's band and cartouches, the halls' bands, the frieze under the dome, the zarih's medallions and
   plaque, the seminary panel's middle and arch, the fourfold name over the dome's window. Fetch originals at full size and straighten the panel (`.work/rect.py`). Log every search, also those that gave nothing.
3. **Measure** each band's line on the straightened photo (letter heights, levels, where words overlap): this feeds the shared lettering `src/lib/script/` (thuluth on levels, nastaliq, square Kufic), which the
   orchestrator session is making. Do not make a second such library. Change over when its hash is written in PROGRESS.md; until then draw only what your present means already do truly well.
4. **Never guess.** What cannot be read stays a plain band. Nothing cut off, nothing on ground that is walked on. Nothing reversed, except where the original itself is a mirrored piece (the dome's base): then the
   photo that shows it is named in the table. No photo and no texture from one is shipped.
5. **Read back:** each drawn line is read letter by letter from a rendered frame by a separate worker that was not told the text; its answer goes in `reviews/`. A mismatch is mended before publishing.
6. Rows marked (D) in NOTES.md rest on deduction: find a photo, or prove them by length and legible words, or make that stretch a plain band again.
7. `texts` becomes a part of its own in the scores: add it once at the end of `reviews/score-spots.json` (front band, a pier strip, minaret band, dome base, east band, zarih: each spot square to the line and near enough to read it, with the photo it was read on). Never change those spots later.

## PARTS WITHOUT ANY PICTURE (owner answered 23 Dec 2026, 14:35: has no photos; do not ask again)
The owner asked for these parts by name, so they are not left empty for ever. Once more search (videos of ceremonies, prayers, news, the seminary, the halls' opening); then build what is still unseen soberly:
- **Water coolers in the court:** the ordinary stainless-steel public cooler with taps, tray, drain and cup rack, at a sensible spot (shade, a wall with water and power near), few, small, no words or marks.
- **North hall inside:** its known shell and windows, structure on the grid of the hall beside it, plain plaster, carpets, lamps. No mirror work, no ornament, no writing.
- **Seminary's cells, clock tower's inside:** plain rooms with what such rooms always have (carpet, shelf, lamp; stair, clock works), from the outside's doors and windows.
Each such thing: "assumed" in NOTES.md with the reasons, and its name on the site map says so: «(حدسی، بی‌عکس)» / "(assumed, no picture)". A picture found later replaces it. This never holds for writing: unread texts stay plain bands.
Order: after the religious texts' table and search, beside the worst findings of the scores.

## THE NATIONAL FLAG, EXACT (owner, 23 Dec 2026, relayed 16:05; do it in the running pass)
"anywhere that an iran flag is present, i want sessions to make sure its the official exact islamic republice of iran flag".
- `flags.js` draws the national flag by hand (own colours, outlined emblem, no writing). Replace that drawing with the shared `src/lib/flag.js` (on origin/main since ec8af056; take the file and whatever
  it imports from origin/main unchanged, never edit or copy it into the scene). For our own cloth and wind: `iranFlagTexture(1024)` or `drawIranFlag(g, x, y, w)`; or the whole `iranFlag({ w, wind })`.
- The cloth of the national flag becomes 7:4 (now about 1.5 x 0.95 m). The plain green flags keep their own cloth and sheet.
- The writing reads the right way round on BOTH faces (second face with u turned), and the emblem is upright; green on top; hoist at the pole.
- Look through the whole scene for any other national flag, painted, hung, on signs, in streets, square, seminary, inside: the same one there. Mend the comments and `meta` that say the writing is left out.
- Check: both faces from near, day and night, no console errors; opening view sound. Publish at once as its own step, log hash and time in PROGRESS.md.

## THE FATIMIYYA TENT AND THE TWO WATER COOLERS (owner, 23 Dec 2026, 16:40, with a screenshot of the live scene; first thing after the publish in hand)
The owner knows the place: «اونجایی که نوشتی باغ گرد، اون در خیمه فاطمیه است. اگه تونستی عکسای بیشتر ازش پیدا کن و خودش و پرچماش اینا رو درست کن. جلوی اون یه خورده سمت راست خیمه فاطمیه، بعد از این درخت بزرگه، جلوی
اون چیزای قرمز و آبی 2 تا آبسردکن اونجاست، 2 تا آبسردکن مربعی با جالیبانی یا اینجور چیزا.»
**1. «خیمهٔ فاطمیه» / "The Fatimiyya tent"** is what we call «باغچهٔ گرد» (precinct-plan.js BED: x 56, z -23, r 8.3). Rename it so on the site map, in `meta`, README and NOTES.
- **The owner corrected this at 16:50, it overrides everything before:** «این فیلمی که داری به من نشون میدی از یه بخش دیگه ایه که الان وجود نداره، از این خیمه فاطمیه نیست... اندازه و ارتفاع پارچه و اینا که الان گذاشتی درسته، اندازه کل اون
  محوطه خیمه هم درسته.» So the film kwn93s7 (frames -105, -107) shows another thing in the court that is gone today: do NOT build after it. **Keep as they are: the cloth's height and size, the ring's size (r 8.3) and place.**
  Mend NOTES row 74, the SOURCES rows of those frames and the comments that take them for this ring. Whatever else was placed only from those frames (bin, patch in the paving): mark it, take it away if nothing else shows it.
- What is open: the cloth's true pattern, the flags, the ground inside. Search for pictures of the tent itself: videos and map reviews of the court of 1403-1405, the shrine's own site and channels: «خیمه فاطمیه», «خیمه معرفت», «بیت‌الزهرا»
  («صحن شرقی»), «موکب» with «سید علاءالدین حسین» / «آستانه شیراز»; the newest satellite pictures. The orchestrator's four web searches gave none.
- **Flags and cloth wait for the shared library** `src/lib/cloth.js`, `src/lib/flags/` (in work; hash will stand in PROGRESS.md): no flag or cloth physics of our own meanwhile.
- Found nothing: keep the cloth's size; plain sober mourning cloth and flags without invented words, marked C/D in NOTES. No roof invented.
**2. Two water coolers**, square stainless-steel cases with taps, tray and a cup holder, standing side by side in front (court side, west) of the red and blue awnings, to the right of the tent as one looks east from the court, past the big tree:
about x 46.2, z -6.6 and -5.2, their fronts to the west, backs to the red awning (KIOSK.red x 47.8..54.2, z -7..-2.5). Place: B, the owner's word; look: square case about 0.6 x 0.6 x 1.3 m, C. Correct the spot if a picture shows it.
Take away the three coolers assumed before (two by the seminary's wall, one by the halls): nobody saw them there. Rename on the map without «حدسی».
**2b. The coolers' true shape (owner, 23 Dec 2026, 18:00; overrides the size and look above; the place is confirmed):** «آبسردکن ها حدودا ۱ متر و ۲۰ سانت عرض و ظول دارن هر کدوم و مربعی هستند. حدود ۲ و نیم متر ارتفاع یک متر و نیم
فاصله بینشون هست. هر ۴ طرفشون آبخوری دارن و هر ۴ گوشه لیوان های یکبار مصرف».
- Each: a square block 1.2 x 1.2 m, about 2.5 m high; 1.5 m clear between the two (middles 2.7 m apart), middle of the pair where it is now (z -5.9): about z -7.25 and -4.55, x about 45.6 so that one can walk round and drink at the back too,
  clear of the awning and the tree.
- On ALL FOUR sides a drinking place: taps over a tray with a grate, at drinking height. On ALL FOUR corners a tube dispenser with disposable cups. Drains inside or down a corner, no pipe before a front.
- Material, taps per side, the top (flat, small roof, cooling unit) are not told: brushed stainless steel, two or three taps a side, a plain top with louvres, marked C in NOTES; look for pictures of such four-sided coolers in Iranian
  shrines for the build, no marks or words. A waste bin for cups beside them is fair (C).
- People may stand and drink there (shared people), few. Site map: two squares of the true size. Walls for walking: people cannot walk through them.
- A small step: publish it by itself between two steps of the texts, day, night, phone.

**3. Also seen on the owner's screenshot:** in the explore view the day is very dark and brown, tree and wall shadows almost black: compare with a photo of the court by day and lighten; the visitors are featureless cones from above; the bench tops are split.
Publish as its own step; frame from the owner's spot (about x 24, y 14, z -11, looking east) day and night into .work/shots.

## THE PAGE FOR VISITORS, «توضیح و منابع» (owner's wish, relayed 23 Dec 2026, 16:58; after the tent and the coolers, in this pass)
The owner: «یه لینکی، یه چیزی باشه واسه هر صحنه‌ای که مفصل اینا رو توضیح بده، همه منابع رو بیاره».
Write `places/alaeddin-hossein-shrine/about.js` (copy `places/_template/about.js` from origin/main; last chapter of its docs/GUIDE.md; model: Bishapur's). The build makes `/<id>/about/` and reads SOURCES.md by itself.
- Persian first, plain good Persian for visitors, in detail; English beside it. No grades, file names, pass numbers, working notes. Respectful wording of the holy place and names.
- `what`: who is buried here, where, the building's history by period, each date with its source; where sources disagree, say so (NOTES.md; the «western court, once a graveyard» of the articles).
- `eras`: today; which years the scene mixes (NOTES row 67).
- `known`: plan and outline, dome's outline from three photos, minarets, tiles, zarih, halls, courts, car park, streets; and the **religious texts one by one**: which text stands where, on which photo it was read, checked against which
  edition, and what is not yet the original writer's hand.
- `assumed`: north hall inside, clock tower inside, seminary's cells, the stretches of texts completed by reckoning; the tent's cloth as far as no picture shows it. The tent's name and size and the coolers' place: "told by one who knows
  the place", no name of a person.
- `missing`: unread texts (nine names, west face, long panels, frieze under the dome), closed rooms, what else the real place has, each with why.
- Everything true to NOTES.md as it stands on that day; nothing new claimed. SOURCES.md is shown whole now: every table with title, link and what it gave; no machine paths or working remarks in it.
- Keep it up to date in every later pass, in the same commit. Check the built page in both languages, desktop and phone, links working. Publish.

## EVERY SURFACE RIGHT (the owner, 23 Dec 2026, 23:03; the main theme from now on)
The owner wants the textures of everything, walls, mirrors, carpets and all else, truly accurate, from the official site and everything else that can be found.
1. A table "Surfaces" in NOTES.md, one row per surface, outside and inside: every wall and dado, dome outside and inside, drum, minarets, spandrels, iwans, muqarnas, mirror work of each hall, stucco,
   ceilings, floors and paving, marble, carpets of each hall, doors, windows and coloured glass, zarih, lamps, curtains and cloth, signs. Columns: best photo (official site first: dig/site/FINDINGS.md) |
   what it shows: motif, repeat in cm, colours as Lab, gloss, joints, wear | what we have now | how far off (0-3) | seen / inferred / seen nowhere.
2. From the worst visible one down. Draw the actual motif at its actual repeat after the photo, not a similar one. Colours by numbers (tools/work/compare-colour.py, same light in both pictures, several photos);
   size against something of known size (a tile, a door, a person).
3. Done only when a reviewer who sees photo and ours side by side at the same size, near and from the usual distance, day and night, finds the same pattern, scale and colour. Keep the pairs' names in the table.
   What no photo shows stays marked inferred and plain: no invented rich pattern.
4. Shared tools: inscription() for writing, the shrine library (mirror work e6464c62, room light 889fe909). Carpets: the coordinator is making a shared tool now; until it is there do other surfaces.
   A surface that cannot be done well with what there is: a SHARED line saying which and why, then go on elsewhere.
Photos are for looking and measuring only: every pattern is redrawn in code, none is committed or used as a texture. Publish each surface as it passes.

## GATE FOR EVERY SACRED TEXT (23 Dec 2026, 22:23, from the coordinator of all scenes; binding)
No traced band and no traced name goes live before BOTH hold:
1. every stroke or group carries its letter's name, so that `tools/check-texts.mjs` proves words, letters and dots against the known text (match the traced pieces to the known text in order: that names most of them);
2. somebody who was not told the text has read back the FINAL drawing without a fault (a drawing changed after its reading is read again).
Where a rail, lamp or glare covers the photo, look at that spot enlarged. Sura 76 falls under this too. A text on the live page that fails goes back to its former version at once, until it is right.

## Where you work
- Your folder is this worktree (`git rev-parse --show-toplevel`), current with origin/main. Never write to the main clone.
- Yours: src/scenes/alaeddin-hossein-shrine.js, src/scenes/alaeddin-hossein-shrine/, places/alaeddin-hossein-shrine/,
  .work/ for scratch, and this place's own line in src/places.js. The entry and the loader in src/view.js are already in.
  `age` is missing on purpose: add it once the dates are settled from sources.
- Shared libraries (src/lib): improve by GUIDE chapter 7 (options only, check every user, dated README line).
- Build: `OUT=dist-alaeddin BUILD_EXTRA=alaeddin-hossein-shrine node tools/build.mjs alaeddin-hossein-shrine`; port 8233.
- Publish each part once checked: `SRC=$PWD zsh tools/work/publish-part.sh alaeddin-hossein-shrine "Shrine of Sayyid
  Ala al-Din Husayn, Shiraz: <what it added>" [shared files you changed]`. No other git writes; no pull/reset/checkout/stash.
  First publish only when the opening view is worth showing by day and night. Commits carry no co-author trailer.
- The disk has little free space and the Mac is busy: one build and at most two shots at a time; delete old shots.
  Stop only processes you started. Frame times measured under load are too high: note the load, measure again when calm.

## Leads found so far (check each one; they are leads, not facts to build from)
- lat 29.6053, lon 52.5487 (English Wikipedia), about 370 m south of Nasir al-Mulk; quarter of Astaneh. Confirm on a
  second source (satellite, OpenStreetMap).
- English Wikipedia "Tomb of Seyed Alaeddin Husayn" and its references; Persian WikiShia «امام‌زاده سید علاءالدین حسین»;
  Commons "Category:Imamzadeh Husayn (Shiraz)"; tasnimnews.ir/1561018; itto.org attraction 343; the late-19th-century
  book «آثار عجم» and the survey of historic buildings of the Shiraz plain; the national heritage file.
- Said there: a roughly square building; the heavy old dome was taken down about 1950 and a lighter one on an iron frame
  put up about 1952, clad in mosaic tile, floral tile on its base; two entrances with mirror work; inlaid
  (khatam) doors; a gold door made in Isfahan; walls marble-clad to 2 m; arches, walls and inner dome in mirror with
  green, blue, yellow and white glass; a newer portico, tiled inside and overhead, before the doors; a mosque in the
  south-east corner of the court; a clock tower in the south-west. An infobox says 1 dome and 2 minarets: unverified.
  An inscription of sura 76 (Hal ata) is reported on the dome.
- Dates conflict: Atabeg-era first tomb, Safavid building (923 AH), Qajar repair after an earthquake. The article prints
  1330, 1338 and 1345 as "AH", but the dome's 1950-52 fits 1330 as a solar year. Settle these with better sources; state
  what stays unsure.
- Do not mix it up with: Shah Cheragh and the Sayyid Mir Muhammad shrine (both Shiraz, both mirror work), or the
  Imamzadeh Hossein of Qazvin. Check every photo's caption against known features; an uncertain photo is not a reference.

## What "complete" means here
places/alaeddin-hossein-shrine/PARTS.md lists every part: outside (each facade, portico, dome, drum, minarets, clock tower,
court, pool, gates, arcades, roofs) and inside (tomb chamber, dome from inside, zarih, each side hall and portico,
mosque, prayer halls, rooms, stairs, upper galleries, any basement or crypt, roof level), floor by floor. Columns: part |
floor | evidence (photo/plan) and grade A-D | built | per pass: what changed | what still differs from which photo.
- Every floor that exists is reachable on foot by its real stairs. Find out which floors exist; do not add one.
- No plan or photo for a room: search again in Persian; if there is still nothing, build only its known envelope, mark it
  grade D in PARTS.md and README "Known gaps". Never invent decoration, texts, portraits or banners.
- Order: the shrine building itself, outside and in, then the court's other buildings, then people, then the streets round it.
- A holy place: modest visitors in the right dress (src/lib/people.js, `shrine`), none close to the opening camera.

## Aim of each pass (each pass also improves everything already there)
1. **Evidence, plan, exterior.** 30+ checked photos (day, night, aerial, each interior), SOURCES.md rows as you save;
   satellite outline with a metre grid; NOTES.md with 20+ measured items and grades; PLAN.md (frame, plan of each floor,
   sections, viewpoint solved from the classic photo); PARTS.md; then the outside whole: court, facades, portico, dome,
   minarets/clock tower as evidenced. `explore` on, true scale.
2. **Inside, ground floor.** Tomb chamber, dome from inside, zarih, all side halls, doors, floors, chandeliers. Real
   mirror work: geometric facets with the coloured glass seen in the photos, not random noise.
3. **All other floors and buildings.** Stairs, upper galleries, any basement, roofs, mosque, clock tower inside, rooms, gates.
4. **Materials and inscriptions.** Each tile panel's own design; mirror, marble, khatam, metal, carpets; each text with
   its source, otherwise a plain band.
5. **Light, life, speed.** Night from night photos, inside lighting, visitors, birds; under 6 ms in the opening view and
   in every room, start-up under 1.5 s, phone too.
6. and later: the reviews' findings, worst first, and every open row of PARTS.md.

## Finishing a pass
The site map (CLAUDE.md, "A site map in every scene") starts in pass 1 and is updated in every pass, floor by floor.
Fix the review's findings first (say why if you reject one). After each group of parts: build, shoot day and night,
OPEN the pictures and compare them beside the named photos. Before the end: CHANGELOG entry (including "Codex:
unavailable" if your prompt says so), README, NOTES, PARTS updated; `node tools/check-places.mjs
alaeddin-hossein-shrine` passes; everything checked is published. Log in briefs/PROGRESS.md, one line a step
(`date +%H:%M`, prefix "P<n>"). Last line exactly "P<n> complete". Add the line "COMPLETE: alaeddin-hossein-shrine" only if
PARTS.md has no open row that evidence allows to be built. If you must stop early, log where to resume.

## Clean up after every pass, unasked (owner, 23 Dec 2026; CLAUDE.md "Clean up after yourself, always")
Before `P<n> complete`: stop the servers and browsers you started, and delete what you made in this pass and no longer need (`dist-*` folders, test pictures, downloads you can
fetch again). Look first; only your own. Keep `.work/score-shots.mjs`, `rooms*.mjs`, `calm.sh`, `refs/`, model sources, logs, reviews, scores and anything not published.
If a deletion is refused, leave it and say so in PROGRESS.md.

## Scores, part by part (from 23 Dec 2026; the owner's rule, CLAUDE.md "Scores, part by part")
- The runner has an independent Opus 5.6 worker score every part before and after each pass, from the fixed spots and photos in `reviews/score-spots.json`, and
  writes `SCORES.csv`. Never write or change a score or a spot yourself, never build for a spot only; publish `SCORES.csv` and `reviews/` with your next step.
- Codex is no longer needed: leave the "Codex:" line out of new CHANGELOG entries and name the scores' review instead.
- Work on one to three weak parts per pass, each as far as it will go, rather than a little on everything: that is what moved scores.
- How you work is yours to decide (parts, order, tools, rebuild or refine); the steps here are a proven default. If a way of your own works clearly better or
  worse, log a line `METHOD: <what, on which part>` in PROGRESS.md. Fixed: true sources, no photos or names in the repo, others' files, checking before publishing.
- Before you write `P<n> complete`, write `briefs/work-p<n>.csv`: one line `part,method,tool,minutes` for each part you worked on, part names as in
  score-spots.json; method new, rebuild, refine or light; tool code, blender, sculta or materialcraft (joined by +); minutes a whole number from your log.

## Orchestrator reviews
Before a pass is complete, act on every `reviews/*-orchestrator.md` file and say in the CHANGELOG which points are done.

## Shared code is coordinated elsewhere (22 Dec 2026)
One session makes the shared changes for all scenes. When you find a fault or a wish in shared code (src/lib, engine, explore,
site map, sky, weather, tools, pages), a tool tip or a source useful to other scenes, do not change the shared file: log one line
starting "SHARED:" in briefs/PROGRESS.md (what, where, how to see it, how bad, suggested patch) and carry on with another part.

## Pass 5 (from 23 Dec 2026, 00:15; no time limit; pass 4 is closed)
Publish each step as it passes. Order:
1. **Measure first if the load is under 12** (`.work/calm.sh`, `--frames 60` or more): every view, figures in README.
2. (Done in 0d51cc9: the six points on the inside. Seen live by day and night, good. One rest: in the hall by day and night a few capitals at the near
   right are bright white against the dark vault; bring them into line with int2015-2.)
3. **Speed:** the whole frame under 6 ms in the opening view (9.8 by day, calm), court, tomb and seminary's garden, without losing anything visible: find
   what costs the processor (draw calls, updates every frame, shadows drawn again, birds and people), merge or skip it. Compare frames before and after.
4. The new review named in your prompt, worst first.
5. The side iwans' and galleries' own tiles (c2017-4), the tomb's panels one by one (pano2014), the halls' wall with the beginning of sura 76, the square's fountain,
   portal frames and fences (settle the date of nd17 first), praying groups.
Never sit in a waiting loop for more than 10 minutes.

## Pass 4 (from 22 Dec 2026, 22:45; no time limit; pass 3 is closed)
Publish each step as it passes. Order:
1. The new review named in your prompt: its worst points first, each beside its photo.
2. The front's 31 medallions and the names in the panels: letters only where a photo shows them legibly, with the photo in NOTES.md; else plain.
3. Each field's own tile drawing on the front and the sides, instead of one pattern repeated; the relief of the zarih.
4. Search once more, other words and other sites, for the north hall, the mosque inside, the clock tower inside and the seminary's cells
   (they are the only rooms still bare or shut). Nothing found: leave them as they are and say so.
Do not slow the front view: calm figures of 22 Dec were day 9.8 ms and night 8.4 ms (chip least 5.0 and 4.6). Pass 5 brings the whole frame under 6 ms.
Never sit in a waiting loop for more than 10 minutes.

## Pass 3, what is left (22 Dec 2026, 22:10; no time limit; this comes before "Pass 3 in detail", whose points 1-4 are done)
1. **Measure first:** the machine is calm now (load about 5). Build, serve, run `.work/calm.sh` at once; write the figures in README. If the load is
   over 14, do not wait for it: go on with 2 and try again between steps. Never sit in a waiting loop for more than 10 minutes.
   Measure only after the inside is built (`--frames 60` or more), else the number misleads.
2. **The 12 points of `reviews/2026-12-22-pass3-rooms-orchestrator.md`**, beside the photos named there; publish in two or three steps.
3. **Written descriptions** (owner's wish): read the chapter "Written descriptions" of `docs/SOURCES.md`, then look for travellers' accounts and older
   Persian and foreign descriptions of this shrine (its inside, mirror work, tomb, courts, earlier dome, repairs). Facts with page or link into NOTES.md
   and SOURCES.md, the history in README. Where a text describes a room no photo shows (north hall, mosque inside), build only what it plainly says, and mark it so.
4. Close the pass: CHANGELOG, README, PARTS, "P3 complete".
publish-part.sh prints its help on `--help` now. Chadors and scarves are being mended in the shared library: do not wait for them.

## Pass 3 in detail (from 22 Dec 2026, 19:00; no time limit)
First read the last 25 lines of `briefs/PROGRESS.md` and `reviews/2026-12-22-after-codex-points-codex.md`. Then, publishing each step as it passes:
1. The canopy's clear curtains (finished: `../curtains/` beside this worktree: canopy-curtains.js and two diffs to add by hand).
2. The open points of that review: gallery light and depth, the balconies' muqarnas, calmer paving, palms, the billboard, the pier medallions
   (letters only as a photo shows them; else plain). The chadors are the shared library's: leave them.
3. The rooms: search again, in Persian and English, for photos, film and plans of the north hall, the mosque inside, the seminary, the
   upper galleries, the stairs, the roof way and the clock tower inside (news sites, map reviews, video stills, the endowments' and the
   shrine's own pages). Rows in SOURCES.md. Build what is evidenced in full. For a room with no evidence build only its envelope: true size,
   floor, plain walls and ceiling of the same building, its real doors and windows, daylight; marked grade D in PARTS.md, README "Known
   gaps" and the site map. No invented ornament, text or furniture.
4. Every floor reached by its stairs on foot; site map per floor; walk test (flood fill) from the square through every room.
5. The machine is calmer in the evening: measure every view when `uptime` is below about 12 and write the figures in README. Aim 6 ms, start 1.5 s.
   `src/warm.js` / `ctx.warm()` (src/scenes/README.md) now prepares parts made later: use it, and check with `tools/check-freeze.mjs`.
Thirteen sessions share this Mac and little disk is free: one browser at a time, delete your old shots and builds as you go.

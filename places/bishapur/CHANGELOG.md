# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.
Commit hashes are on `origin/main` (git log of `src/scenes/bishapur.js` and `src/scenes/bishapur/`). Times are local
(+03:30), from the build logs.

## 2026-12-30 18:30: A jump on the map into Tang-e Chogan comes down again on phones (part "gorge-jump", pass 1: one repair, nothing else)
The picture is not changed. "Live" is 956c258a. All figures come from a computer that plays a phone (392x760, processor slowed 4 times, a card that cannot say when a shader is ready, 75 ms a shader); no real phone has seen this version.
- **Why:** on a real phone a jump into the gorge hung in the air (found 30 Dec 2026, live since 4c3c25e8, part "phone-light", pass 8), and from the cave's page a jump into the temple's passages never came down. The owner: "رفعش کن" (mend it).
- **Worse than live, told first:** the change of state from today to 270, standing at the columns, slowed twice, was slower than live in 11 of 12 pairs: median 10.2 s against 8.7 on a very busy computer, 0.5 to 0.8 s more in the calmer pairs. The other way: 9.5 and 6.8 s against 7.3 and 6.8. The cause was not found. Both versions fetch the same number of files (250) and nearly the same amount of code. In one profiled pair the page itself worked equally long (4.0 and 4.1 s), so the difference seems to lie in waiting; in the other the new one also worked 1.0 s longer. The jump was held to be worth more.
- **How it was missed:** pass 8 tried the map's places on the desktop only. On the slowed phone it saw 41 and 45 s for relief II, wrote them down as "worse than live" and published. No test looked at every place from both pages.
- **Changed**, cause by cause:
  - *The gorge was built last of all parts.* The click marked it as wanted; the next picture, still over the town, cleared that mark because the gorge was far away, and nobody set it again. Now "somebody is on the way" is a mark of its own, cleared only when the waiting ends (`gorge/gate.js`, `world/world.js`).
  - *All its arithmetic was done on the page,* some 10 ms in each picture. Pass 8 had taken the dark waiting screen away, and with it the 90 ms a picture that were used behind it. The pictures of rock, gravel and masonry, the ground, the cliffs and the N mountain's face are now worked out by workers (`gorge/jobs.js`, `jobs.job.js`, `pack.js`, through the shared `src/beside.js`); where there are none, the page does it from the same functions. This gave the most.
  - *One loop of the rock's form* (`gorge/rock-form.js`, `chunk()`) used `x % 1`, which is slow; written another way it is four times faster, 0 of 2 000 000 results different.
  - *While one only hovers before the gorge* 24 ms a picture go into building it instead of 10 (`share.js`), and no grass is planted under the flight (`plain/gate.js`, `side.js`).
  - *The cave's page had no floor for the temple's passages,* since the two scenes became one world (f9180d67). The jump found nowhere to stand and asked again for three minutes. The floor is there now (`world/world.js`).
  - *The east gate from the cave's page* ended 19 m off: a plain box stood in for the gorge's outline there and left the gate out. Both pages now use one outline (`world/bounds.js`).
  - *A gorge that cannot be loaded* was waited for without end. Now it is tried three times in all, the console says so, and one comes down on the land as seen from afar.
  - *The error "reading 'copy'"* in every picture from the valley (`valley/index.js`): a mesh drawn from its far level has a list of materials, which has no colour. Nothing after it in the world's update was done. The materials are now held once. It had nothing to do with the hanging.
- **Seconds until one is down**, a page of its own for each jump, live and new by turns, one run each:

| Jump | Bishapur's page, today | 270 | Shapur Cave's page, today | 270 |
|---|---|---|---|---|
| fortress (`fort-t1`) | 46.9 -> 26.1 | 48.2 -> 31.5 | 63.2, without the gorge -> 45.0 | 63.7, without the gorge -> 43.7 |
| temple's passage (`temple-corridor-sw`) | 4.4 -> 4.1 | | hung in the air -> 17.4 | hung in the air -> 16.5 |
| temple's court | | | hung in the air -> 22.4 | hung in the air -> 18.6 |
| east gate | | | 63.2, 19 m off -> 44.6 | 63.0, 19 m off -> 46.2 |
| orchards in the valley / foot of the climb | 23.5 -> 21.9 | 24.2 -> 23.5 | 17.2 -> 16.1 | |

- **Tried and dropped:** keeping the wish alone (54 s against 57 to 63). A test of boxes before the nearest point of a line: slower (252 against 150 ms). A worker file of our own: the shared one also keeps its results on the device. A shorter wait: it would only put one down where the gorge is not there yet.
- **Sources:** none new, not searched (repair only).
- **Checked:**
  - Shapes, sets and number pictures of the gorge against live by checksum: 5409 meshes today, 3862 in 270, 0 different.
  - Every place of both maps that one can jump to (187 today, 150 in 270), one after the other. Desktop 1280x800, both pages: all right, no console errors. Slowed phone, both pages: all came down; that run was made before the last two mends, the desktop's before the last one (the east gate; the gorge that cannot be loaded), and the east gate was measured again afterwards (table).
  - The gorge's file refused: down after 3 s, the next jumps after 2 s, nothing waited for afterwards.
  - Change of state (`check-switch.mjs`): both ways at 17 places, all right; not run with the town's floor 90 s late.
  - First picture, live and new by turns, slowed twice: today live 5.8, 6.2, 8.6 s, new 5.7, 5.9, 8.4 s; in 270 live 7.5, 7.5 s, new 8.8, 6.4 s.
  - Shapes on the card: by relief I live 167 to 182 MB, new 162 to 194 today; 206 and 207 against 201 and 214 in 270; at the cave's village 257 to 283 against 255 to 265, and 280 and 288 against 281 and 271. No clear difference. The workers' own memory was not measured.
  - `places/bishapur/check-jumps.mjs` (new) makes these jumps; every later pass runs it on the slowed phone before it is published.
  - Not checked: a real phone. The slowing holds back only the page, not its workers, so a phone will gain less than the table shows.
- **Reviewed by:** none (a repair; shapes proved the same by checksum).
- **Left:** why the change of state got slower, to be measured on a calm computer. 26 to 46 s in the air before the gorge is still long. What takes the rest was not measured part by part after the mend. The jump from the town to the valley's orchards takes 22 s, as live: it waits for the cave's side of the world, and was not worked on. While one waits, the visitor hovers at y 26, inside the hill (shared `src/explore.js`, not ours to mend).

## 2026-12-29 06:44: Shapur Cave: the cisterns and the horseshoe basin rebuilt (part "cave-hall", pass 2)
- **Why:** they were the lowest scored part of the cave and wrong by our own notes (rims, 1.6 m apart, a square tank); films with all three were found on 28 Dec.
- **Changed:** only the cave's side of the world (`src/scenes/shapur-cave/`): both cisterns, the third basin, the ground, water and dripstone round them, and the map's entries. In the town and the gorge nothing. All figures: `places/shapur-cave/CHANGELOG.md`, same date.
- **Sources:** none new; searched the web in Persian and English for the basins, found nothing beyond the pages known.
- **Checked:** `check-switch.mjs` on this page at the great hall, the columns, dome hall, cisterns and basin, plain and with the floor 90 s late: all right; plain once more on the evening of 29 Dec on the newest shared code.
- **Reviewed by:** four blind Opus 5.6 judges, new better in 32 of 32 pairs (`places/shapur-cave/reviews/2026-12-29-0644-opus-after.md`).
- **Left:** the caps and belts of the townsfolk (small fix owed) were not looked at in this pass; the dome hall itself is pass 3.

## 2026-12-29 05:17: The change between today and 270 in two fifths to two thirds of the time, and no dark waiting screen any more (part "phone-light", pass 8)
The picture itself is not meant to change. "Live" is 1daeb83d. All figures come from a computer that plays a phone (processor slowed 2 or 4 times); no real phone has seen this version.
- **Why:** on the owner's phone (27 Dec, build 2a9d3ef4) the change of state took 33 s with one stop of 7.7 s. The shared part of that was mended on 28 Dec (ad8ace24); what was left was our own building. And the owner on the dark screen "... is being prepared": "Can we not have it? Suddenly we are in a loading and stand idle."
- **Worse than live, told first:**
  - After a change of state in the gorge its near model comes 6 to 10 s later than live, for the same reason as the next point.
  - One stands in the cave 15 s after the jump from the town instead of 8 (two runs each, slowed twice): live built 90 ms a picture behind the dark screen, now it is 13, so that one can go on. Live was dark for 6 of its 8 s; now nothing is.
  - More is sent to the graphics card on a jump into the gorge: 1004 to 1037 MB in all by relief I instead of 772 (see "Changed, the card's memory").
  - During the 4 s that `phone-weight.mjs` calls "standing" after two quick jumps one is still in the air here: 16 to 19 pictures a second (two runs) against 40 (one run) in live's dark; "jumps" 27 to 28 against 40. The 30 aimed at are not reached there. The state changed at that moment moves one 1 to 7 m, because one was flying.
  - The same tool then changes the state at once, and there this version is slower in all six runs: 9.5 to 11.9 s with a stop of 2.4 to 4.0 s, live 7.7 to 8.6 s with 1.1 s. The last mend (the plain's bushes, below) did not better it: the one run after it gave 11.9 s and 4.0 s. It compares two places: live had already set one down in the cave's village, in the dark; here one is still in the air over the gorge's edge, where 27 shaders are in the first picture instead of 7. From the same place in the air this version is the faster one (table), but a stop of 2.3 s under the loading bar stays there. So who changes the state while still flying to a far place waits longer than live; mending that is left.
  - `tools/guard.mjs` counts 156 shaders instead of 145 (limit 120) and stops on it. The new ones it names are the gorge's and two of the engine's: on the guard's card live never shows the gorge. With the gorge shown in both there are fewer here: 112 against 131 before relief I, 179 to 191 against 207 to 216 at the cave's village.
- **Changed, the change of state** (a phone opens the page anew for it):
  - The palace's walls: their numbers come from the workers that make the land's (`palace/wall-list.js`, new; `ahead/`), not from the page: in 270 3.0 -> 0.25 s of the page's time, today 1.7 -> 0.5 s.
  - Work done again and again: the ground's noise keeps its last values (`site.js`), a wall face's colour is worked out once a corner, not once a triangle's point, a ruin wall's top once a column of points (`rooms/walls.js`).
  - The page no longer idles up to 2 s for the far levels before it mounts the scene (`side.js`), and rests while it waits instead of asking without a pause (`far/index.js`, `world/world.js`).
  - For the floor under one's feet in 270 the rooms of all houses of the town were built first, 4 s in the great hall, 300 m from the next house. Now a block is built when a square of the floor beside it is wanted, and no square is read before the blocks that reach into it stand (`world/walk-tiles.js`, `city/complete.js`).
- **Changed, the waiting screen:** `world/veil.js` is gone. The cave, the valley, the gorge and, from the cave, the town tell explore mode that they are on their way (`arriving` in `world/world.js`): one lifts off at once, flies there, looks about and steers, and comes down when the place is whole. A small sign at the edge says so. One who walks there sees the land as from afar until the near one comes.
  - Whoever waits is served first: `share.js` gives the gorge every turn and the others each fourth; where pictures come quickly the parts build in each picture, not in every second.
  - A fault found on the way: on a card that cannot say when a shader is ready, the gorge was built after 21 s and still not shown 64 s after the jump, live too, dark all the while. three.js's `compileAsync()` did not come back. All our doors now wait by `ctx.warm` and 12 s at most (`shaders()` in `share.js`).
  - One who flies over the gorge to the valley or the cave no longer sets it building.
- **Changed, the plain's bushes** (`plain/gate.js`, `side.js`): they are photographed on a small canvas of their own, and opening one waits for every shader still in the card's queue. After a change of state over the gorge that stood 3.1 s in one go. They now begin after the first picture (`ctx.shown`); that wait is gone, but the first picture's own shaders then stand 2.5 s at the same moment (one profile each).
- **Changed, the card's memory** (`far/index.js`, `off()`; `far/mesh-cells.js`, `lean()`): the guard (`tools/guard.mjs`) said 297 -> 323 MB of shapes. The first guess, that live only counts less because it never shows the gorge on the guard's card, was wrong: with the gorge shown in both it was 222 -> 301 MB standing before relief I and 296 -> 463 at the cave's village.
  The cause: explore mode reads the floor from straight above with every shape whole. All that had left the card for its lighter levels (the fortress's masonry 14 MB, the north-east mountain 9, the city's land 12) was on it again, and stayed; live too, but less, because there the floor was read before the gorge stood. Now each batch of such a reading leaves the card as soon as it is drawn, and the numbers unpacked for it are let go in the page's own memory.

| shapes on the card, twice slowed, 1 to 2 runs each | live | now |
|---|---|---|
| standing before relief I | 222 MB | 176 MB |
| in the passage SW | 264 MB | 224 MB |
| at the cave's village | 295 MB | 253 MB |
| the most on the way there | 284 to 296 MB | 277 to 286 MB |

- **Measured** (by turns; live -> now):

| | live | now |
|---|---|---|
| today to 270 in the valley's orchards, 4 times slowed, 2 runs each | 10.0 s, longest stop 1.1 s | 6.3 s, 0.7 s |
| the same in the great hall, 2 runs each | 21.0 s, 1.2 s | 8.4 s, 0.7 s (once more on the last build: 9.7 s) |
| the same before relief II, 1 run live, 2 now, with another tool | page open 9.8 s, then dark; the gorge there 35 s after the tap | 8.6 and 9.4 s, then one stands before the far land; the gorge there after 41 and 45 s |
| the same in the air over the gorge's edge (600, 97, -210), twice slowed, each shader about 100 ms, 2 runs each | 14.7 and 14.8 s, longest stop 3.5 and 2.5 s | 9.3 and 6.3 s, 2.4 and 2.3 s |
| jump to relief II, twice slowed, each shader 75 ms | not shown within 64 s | there after 33 s |
| first picture, `phone-weight.mjs`, 1 run each | 9.8 s | 7.9 s |

  The jumps' first movement 0.03 to 0.13 s after the tap, no input lost for more than 0.3 s, longest stop 0.51 s at phone size (to the cave, the gorge, the valley and back, from both pages); on the desktop 0.84 s once, on the way to the cave.
- **Tried and dropped:** sending the whole shapes off the card 6 s after the last reading: standing it weighed the same, but the most on the way was 372 to 479 MB. 22 ms of building a picture while somebody waits: 16 pictures a second in the air; with 13 it is 19, and the place comes no later (the cave 11 to 12 s, the gorge 33 instead of 36). The change of state keeping its cover until the gorge stands: 38 s, taken back.
- **The map's stop** (1.9 s on the owner's phone on 27 Dec): 0.75 s here now after the shared mend of 28 Dec. What is left is the shared model made anew at each opening; nothing of it is ours, a proposal has gone to the shared work.
- **Sources:** none new, not searched (speed only).
- **Checked:** every shape and set of both states against live by checksum (231 and 940; only birds, people and donkeys, which move, differ). The town's floor at four places in 270: 80 to 85 squares, all the same. 32 pictures beside live, both states, phone and desktop, day, and four by night: at most 1.7 of 255 on average (grass before relief III; looked at), median 0.06; in some of them other parts were still being built out of sight.
  `check-switch.mjs`: all places right; after later mends five places on the phone and three on the desktop again, on the last build four on the phone: right. With the floor 90 s late the mosque's hall, back to today, stands 1.93 m over it instead of 1.9, as live. In one such run, with the great hall before it, the columns in 270 gave 1.37 m; alone it gave 1.58, live and now; not followed up. A change of state in the gorge was looked at in six pictures. No console errors on either page.
  Not checked: a real phone, the full run over ten places, rain, frame times at 2560 x 1600.
  On the last build, on origin/main 23168ab2 (after the bushes' mend): 11 pictures beside live, at most 0.53 of 255; the change of state at three places on the phone and two on the desktop, all right; the cave's page opened and looked at, no errors. The floor's squares and the checksums are from the builds before that mend, which changes only when the bushes begin.
- **Reviewed by:** nobody blind; numbers and pictures beside live only (a pass for speed). `SCORES.csv` has no new rows.
- **Left:** (0) the change of state in the air on the way to a far place: 2.3 to 4.0 s in one go for the 27 shaders of its first picture; ask for them one by one, or show the land as from afar first; (1) a run on the owner's phone; (2) the gorge needs about half a minute to come: 10 s of it its own arithmetic, which workers could do as they do the palace's walls; (3) in the valley after a change of state the fine land comes some 14 s after the page is open, as live; (4) the view from high above (pass 9); (5) standing in the temple's SW corridor (left by pass 7) was not looked at.

## 2026-12-28 23:45: The account of the city written, not yet published; what writing it found, in the lists (part "about-city", pass 1)
Nothing in the scene has changed, and the About page is still the older one.
- **Why:** the owner, 28 Dec 2026: "very honest and very complete ... every claim must have a reference". The present page has some 40 passages without numbers, and nobody can see which source carries which sentence. A new text goes live only when an independent reader finds its claims to hold (the rule for this part), and they did not hold well enough: so only the lists, corrected by this work, are published.
- **Changed:**
  - The new text exists whole, outside the repo: 27 parts, each for today and AD 270 by itself, 76 measures, 9 disputes, 145 references, Persian and English. `check-about.mjs` and `check-about-page.mjs` find no fault in it. That says nothing about its truth: see Reviewed by.
  - `NOTES.md`, "Claims": new tables for the two columns and the statue, the triumphal arch, and the town of 270 (18 claims). Mended: the arch was called a summer house by Sarfaraz, who found it, not by Ghirshman (two places); the "arrow slits" of the rampart on the photo `h28-slits` are the two channels of pier D of the triumphal arch.
  - `SOURCES.md`: 6 new rows for the columns and the statue; the row of `h28-slits` says what the picture really shows; the six Livius pages on the reliefs have an address each.
  - `README.md`, "Known gaps": 25 to 27.
- **Known now to be wrong in the scene:** the two small pedestals before the columns are missing in both states; the capital of 270 lacks its corners and free volutes and is 0.94 m broad instead of 1.10; the king's statue is of pale stone where the only old witness writes black, and it turns its back to the side where pedestals, holes and writing are; houses stand in the south of the town, which the dig report has empty; no olives.
- **Tried and dropped:** publishing after the second reader (7 of 10): not done. After it every claim with an outside source was gone over once more by the writer and some 25 places mended; the third reader still found 5 of 10. The writer's own second look does not catch his own errors: those left were names and pictures taken over from our notes without opening them again. No fourth draw: drawing until ten good ones come would prove nothing.
- **Sources:** 6 new rows in SOURCES.md, found by the search for the columns the same evening; all six opened again by the writer, the five pictures at reduced size. Opened again for the text: reports of 1936, 1938, I and II, Iranica, Livius on the reliefs, al-Muqaddasi on the town (pp. 432-433, in Arabic), the surveys of 1931 and 2021 and others in part. Not opened again: many of the photos and films it cites.
- **Checked:** links of the text's references all answered; its pages looked at in both languages on a computer and in Persian at phone size, console clean. No frames, no scores, no speed: the scene is the same.
- **Reviewed by:** three independent Opus 5.6 readers, `reviews/2026-12-28-2338-about.md`: 6, 7 and 5 of ten claims, 68, 72 and 73 of 76 measures.
- **Left:** (1) open every picture and film the new text cites and every page it knows only from our notes, then a new reader; (2) set it live; (3) claims for mountains, plants and people; (4) the faults named above, by the parts "column-base", "town-life" and "royal-quarter".

## 2026-12-28 23:00: The rest of the search in the lists: reliefs I to III, gorge, temple, baths, mosque, madrasa (part "sources", pass 3)
Lists and texts only: nothing in the scene has changed.
- **Why:** pass 2 of this part (this morning) had to leave out six searches that were not finished then. Their finds lay outside the repo, where neither a builder nor a visitor sees them, and several say that something built is wrong. They came before building, because the next passes on these parts start from "Claims" and "Known gaps".
- **Changed:**
  - `SOURCES.md`: a second table, 69 rows, for reliefs I to III, the gorge, the temple, the four arches and the bath, the mosque and the madrasa; two older rows (the study of the temple, the late text on relief II) say what was read again.
  - `LIBRARY.md`: 7 works, linked only (Maksymiuk 2012, Shavarebi 2015, Miri 2022, Heydari 2016 and three read in part); two older rows say which further pages were read.
  - `NOTES.md`, "Claims": ten new tables with grade, source and what speaks against it; what was searched and not found. Nine older notes are corrected or completed where they stand, among them: the "double wall" NE of the temple is the underground water passage; the arched window under the bulls was real; the basin still exists.
  - `README.md`, "Known gaps": 16 to 24. `about.js`: five passages, Persian and English, that had become untrue (paint on relief II, the winged child of relief III, the temple's basin, the bath's rooms, the mosque's "doorways").
- **Known now to be wrong in the scene, worst first:** the temple's basin (box of 3.6 x 3.0 m in 270 only; really about 2.6 m square, sunk, at another place, still there today); three walled-up doorways in the mosque's NW wall that are the scars of three half-round towers; relief III's hands, caps and numbers of men; the gorge's S wall and the rock's foot under the reliefs; the carving of the madrasa's bases; the bath's fourth room.
- **Contradictions left open:** whether the temple was roofed; who the Romans on the reliefs are; whether a Sasanian building stood under the madrasa; relief II's size (12.50 x 4.55 to 4.27 m, or 12.20 x 4.60 on the site's board).
- **Tried and dropped:** one thing a searcher wrote about our own scene was not so (that every rider of relief III holds up a fist: by the code two of three do); it is entered as the code has it. Other such remarks that were not checked in the code stand as "to be compared" or "where the scene has it".
- **Sources:** 76 new rows, 69 in SOURCES.md and 7 in LIBRARY.md, found by six searchers on 28 Dec 2026 in Commons, Livius, Aparat, news pages, journals and archive.org. The writer searched nothing new. Not in it: the columns with the triumphal arch, data, visitors' films (not finished).
- **Checked:** 19 of the new pictures opened a second time, most at reduced size (marked in their rows), and the pages that carry a measure (Heydari pp. 70-73, Maksymiuk p. 19, Miri p. 156, report I pp. 55-57 and 69-70, survey of 1931 pp. 184-187, UNESCO text pp. 74-75): they agree with what the searchers wrote. The mosque's towers were measured anew on UNESCO sheets 66 and 67: 25.4, 48.4 and 74.8 m on the plan, 25.0, 47.9 and 74.5 m on the elevation. The basin was measured anew on plate X of 1938: 2.5 m. All 35 Commons rows were checked against the site for address, author and licence. Not checked again: the other pictures, the films but one, the newspaper texts. No frames were taken and no speed measured, because the scene is the same.
- **Reviewed by:** none (lists only; no scores).
- **Left:** the mending itself, by the parts named in README.md (their task sheets have the finds now); three searches not finished; claims for columns, triumphal arch, mountains, plants and people; the About page in its new exact form (part "about-city").

## 2026-12-28: What the great search found, in the lists (part "sources", pass 2)
Lists only: nothing in the scene has changed. Sixteen searchers, one a part or field, had looked for sources; what they found is entered here.
- **SOURCES.md** ends with a section by part; **LIBRARY.md** has 23 works that are only linked, among them the corpus of 1978 we had called unseen. **NOTES.md** begins the table "Claims": hall, SW wing, court and iwan, Valerian's palace, rampart, postern, moat, gates, bridges, weir, reliefs IV to VI, fortress, each with grade, source and what speaks against it.
- **Known now to be wrong in the scene, worst first** (README.md, "Known gaps", 7 to 15): the great hall's niches, stucco and vault springing in 270; the rampart's towers, height and thickness, and the postern's size; the bare SW wing; Valerian's palace with its bosses that never were; today's boards in the hall, the bridge's piers and the weir; relief IV's height and tassel. Relief VI's height was given a source that does not say it: corrected.
- **Contradictions left open:** whether a dome stood over the hall at all; the town wall 7 m or at least 10 m high; towers round the whole town or only in the N; the iwan's walls of 270 or later; the date of relief V.
- **Different this time:** the searchers wrote down claims with grades themselves; the writer opened about thirty of the finds a second time (all agreed) and says so in the row.
- **Sources:** 108 new rows, SOURCES.md and LIBRARY.md together; searched in Persian, English, German and French, in digs' reports, archives, libraries, Commons, films and news. Reliefs I, II and III, maps and visitors' pictures were still being searched and are not in it.
- **Reviewed by:** nobody (lists only).
- **Left:** the finds still to come; claims for columns, temple, mosque, madrasa, arch, land and people; our letters beside the edition of 1978. Closed sources are named in the pass's report.

## 2026-12-28: The rock round the statue in the cave (part "cave-hall", pass 1)
- The front hall of Shapur Cave is measured from visitors' photos now, in both states. The whole entry with scores, checks and gaps: `places/shapur-cave/CHANGELOG.md`; the city and the gorge are unchanged.
- **Sources:** none new here, not searched (the cave's row is in its own list).

## 2026-12-27, evening: landing from the air, the valley's ground after a switch, rain (part "phone-light", pass 7)
A short pass on the four things pass 6 left or made worse. "Live" is the version of pass 6 on the same shared code (490c37f7).
- **Flying and landing between the parts:** nobody can walk out of the town, the gorge, the bank or the valley onto the land between them, but one can fly there and come down. No floor answered there, so the eye's height became no number: the picture went blank for the rest of the flight or until the next jump,
  every test of what is in view passed, and 12 to 16 million triangles were drawn. This was the riddle of pass 6 ("which sets is not known"), not a fault of the far levels. Now the land between has a floor of its own (`world/open-land.js`): one lands, stands, and can walk back in, not out.
  The full run now draws 35,000 to 60,000 triangles after landing, and its steps from high above show something at all: on the live version all of them are blank.
  Still open: past the outer edge of all parts together there is no floor (explore mode lets one fly a tenth farther); only `src/explore.js` can end that.
- **The valley after a switch of state on a phone:** the page opens anew there, and until the valley had come one stood on coarse land 20 m too high and then sank. Now that land is moved under the feet of the visitor, whose height is known: at the valley's village 72.79 m from the first picture on (live 92.53, sinking for 3 to 5 s).
  A first way, waiting for the valley's module, made the switch 2.5 to 2.9 s slower and was dropped.
- **Rain:** the first rain after some minutes of walking stopped the picture 6 to 8 s (four times slowed), because the shared `src/lib/weather/shelter.js` measured every shape of the scene. Found here, mended there (17d2a754). In the full run now 0.3 s; nothing of it is in Bishapur's own files.
- **Going in and the first step:** no difference left. With today's shared code pass 5, pass 6 and this one gave 31.5, 28.3 and 31.5 pictures a second and 2.1 to 2.2 s (five runs each by turns); the loss told in pass 6 does not show any more.
- **Measured** (`phone-weight.mjs --link 90`, three pairs by turns, means, live -> now): first picture 11.6 -> 10.3 s, first step 1.8 -> 1.8 s, longest stop 1.8 -> 1.6 s; opening 55.9 -> 54.3 pictures a second, going in 51.6 -> 50.0, walking 59.8 -> 59.3, jumps 42.7 -> 40.6, standing after them 46.7 -> 46.1.
  Switch of state 11.0 -> 12.8 s: two of the three pairs 10.5, 10.5 -> 10.5, 10.8, the third 12.0 -> 17.2 with one stop of 7.9 s, not explained. By turns at the orchards, four times slowed, twice each: 17.0 -> 13.7 s, longest gap 2.5 -> 1.2 s.
  The third pair began on the coarse land before the switch in both versions; there the visitor was moved to the true ground (19.75 m).
- **The full run, four times slowed, once each, live -> now:** rain's stop 0.2 -> 0.3 s (both have the shared mend, and live had a blank picture), night 57 -> 49 pictures a second and flying 40 -> 39 (live's night shows nothing, see above). From high above, live blank; now 40 to 52 pictures a second at 40, 150 and 384 m, 80,000 to 642,000 triangles, no stop over 0.22 s, coming down 42, up again 38.
  The temple's SW corridor 33/35/34/33 -> 29/34/28/31 pictures a second (standing, turning, walking, looking up) and nw-gate 45/46/44/49 -> 38/38/43/39 in that run. By turns afterwards, twice each, standing / walking: corridor 42/24 -> 28/38, nw-gate 49/36 -> 59/56, valley-way 40/32 -> 40/36.
  **So standing in the corridor may be slower than live** (in both runs), walking there is faster; the cause is not known. The new floor is not it: it takes some millionths of a second a picture.
  Switch of state 17.6 -> 21.5 s, its stop 1.8 -> 4.2 s; live came from no place at all there and opened at the set view, so the two do not compare.
- **The same picture:** 31 pairs beside live, phone and desktop, both states, day and night: at most 0.97 % (grass in the wind at the mosque's hall), median 0.02 %. Shapur Cave's page opens, one can explore, no console errors.
- **Switch of state** (`check-switch.mjs`): 17 places, both ways: all 34 right, the floor 1.55 to 1.74 m under the eye.
- **Not confirmed on a real phone.**
- **Reviewed by:** numbers and pictures beside the live version only; no blind review (a lightness pass). `SCORES.csv` has no new rows.
- **Left, worst first:** (1) standing in the SW corridor, 42 -> 28 pictures a second four times slowed, to be looked at in pass 8; (2) single pictures of 1.8 to 8.5 million triangles while climbing to 150 m and 400 m (pass 8, the view from above); (3) a first jump from the town into the valley still lands on the coarse land until the valley has come, as on live; (4) memory grows with every place visited: pictures 422 MB, shapes 633 MB at the most.

## 2026-12-27, morning: the valley no longer draws every stone in full (part "phone-light", pass 6)
Begun from the first full run on a real phone (Mali card, the version of pass 5): 5 to 9 million triangles at three places of the valley, 12 to 16 pictures a second in the temple's SW corridor, a stop of 7.5 s from today to complete.
- **Worse than before, told first** (`phone-weight.mjs --link 90`, four runs each by turns, means, live -> now):
  - going in (the first moments of walking) 55 -> 42 pictures a second; first step 1.6 -> 2.1 s, in all four runs;
  - first picture 8.6 -> 9.0 s; longest stop 1.11 -> 1.18 s; opening 56.0 -> 55.3 pictures a second;
  - after the switch of state at the valley village one stood some 20 m too high, on the coarse land, until the valley had come: in one of four runs before, in all four now. Both come down to the right height by themselves;
  - in one full run rain stopped the picture once for 7.4 s (live 0.15 s in the same run). Rain alone, twice each: longest stop 2.6 and 2.7 s live, 0.7 and 0.8 s now. The 7.4 s did not come again and its cause is not known.
- **Why the valley drew millions:** its stones, brooms and trees are laid anew round the visitor every few steps, and `far/index.js` gave a set up after its eighth change: from then on every copy was drawn in full, seen or not. A test from a fresh page never walked that far, so pass 5 had measured 0.5 million.
  Now such a set sorts its own copies by squares and hands them over whole (`far/patches.js`, new); stones and brooms have lighter forms.
- **Script in every picture:** thousands of small sets that stand still had their place worked out anew each time (`far/gather.js`), and up to four parts built themselves in the same picture. Now one builds in each (`share.js`, new); the place one stands in does not queue.
- **Today to complete:** the rooms of all blocks were built in one go for the solids. Now those round the visitor come first, the rest house by house (`city/complete.js`).
- **Measured with the phone's own full run here** (phone size, processor slowed four times, once each, live -> now):

| place | triangles | pictures a second (standing / turning / walking / looking up) | script a picture, ms |
|---|---|---|---|
| valley-cliff-band | 1,204,000 -> 457,000 | 30/53/59/60 -> 60/60/60/60 | 14.6 -> 7.8 |
| valley-bridge | 5,070,000 -> 247,000 | 38/54/57/60 -> 60/55/59/60 | 13.5 -> 9.8 |
| valley-way | 8,586,000 -> 611,000 | 20/26/28/31 -> 43/30/44/53 | 31.9 -> 21.5 |
| temple-corridor-sw | 819,000 -> 754,000 | 14/15/17/20 -> 36/37/33/32 | 38.3 -> 18.3 |
| nw-gate | 591,000 -> 574,000 | 33/21/31/33 -> 49/53/45/58 | 30.1 -> 18.1 |

  Today to complete 24.8 -> 16.3 s, its longest stop 10.4 -> 1.6 s; flying 20 -> 43 pictures a second. In the corridor one stop rose from 0.27 to 0.58 s. Shapes on the card at the most 516 -> 532 MB, pictures 447 -> 448 MB: no gain.
- **Kept from passes 4 and 5** (`phone-weight.mjs`, as above): walking 59.8 -> 59.8 pictures a second at 0.63 million triangles; jumps 26.9 -> 43.7; standing after them 35.2 -> 47.2.
- **The 1.6 m one moves at the switch** is right: today's road goes over the stream on a hump of 1.7 m that 270 has not.
- **The same picture? Not quite in the valley:** brooms and stones stand at other places than before. What a square held used to depend on the way one came to it; now each square has its own seed. So up to 4 % of the points differ there (valley-bridge 4.1 %, climb-foot 3.8 % on the phone; 2.5 to 4.0 % at three places on the desktop).
  Elsewhere, 47 pairs beside live in both states, day and night: at most 0.55 %, but for the grass in the wind at the mosque's hall (5 %, looked at). Shapur Cave's page, 6 pairs: at most 0.004 %. No console errors.
- **Switch of state** (`check-switch.mjs`): 33 of 34 right; the mosque's hall, going back to today, measured 1.93 m (1.9 allowed), because its ground queued. Mended, and that place and the baths measured again: 1.62 m. The other places were not run again after that mend.
- **Not confirmed on a real phone.** Only a run at `/phone/` there can say what it gives.
- **Reviewed by:** numbers and pictures beside the live version only; no blind review (a lightness pass). `SCORES.csv` has no new rows.
- **Left, worst first:** (1) going in and the first step are slower than before, probably because the parts now take turns (not proved); (2) after landing from the flight the night, day and rain steps of the full run still draw 13 to 14 million triangles (live 16 to 17), not looked into; (3) one stands 20 m too high at the valley village until the valley has come;
  (4) memory: pictures 448 MB and shapes 532 MB at the most, growing with every place visited.

## 2026-12-27, night: a jump no longer asks for every shader at once (part "phone-light", pass 5)
- **Why jumps had become slow:** `world/world.js` asked in a hurry for all shaders of the cave, the valley and their parts, seen or not, and never let go: 88 in 30 s after a jump to the cave, at 4 to 16 pictures a second.
- **Now only what is in the picture is waited for** (`inView()` in `world/world.js`); the rest is left out of the making ahead for 12 s, then comes one in 1.2 s, also while one stands (`far/rest.js`). The hurry ends after 9 s. Models of the cave outside the picture (statue, fragments) wait too.
- **Built in short steps now:** the gorge's boulders and its rings cut for the fine ground, the fortress's stone sheet (0.3 to 0.5 s unbroken each, some 10 s after a jump). The arithmetic and the order are the same.
- **The levels of detail** may hold up the first picture for 1.5 s at most (6 s before, `far/index.js`); 0.5 s was tried and taken back (shapes on the card 124 -> 169 MB).
- **Measured against pass 3** (`phone-weight.mjs --link 90`, four runs each by turns, means, pass 3 -> now), the jumps of pass 4 having been slower than those of pass 3:
  - better or the same: walking 1,250,000 -> 521,000 triangles, 54 -> 60 pictures a second; opening 891,000 -> 638,000 triangles, 55.7 -> 56.3 a second; shapes 183 -> 122 MB, pictures on the card 185 -> 166 MB; longest stop 1.4 -> 1.2 s; jumps 26.8 -> 31.2 a second, but one of the four runs is an outlier (53); without it 23.9, slower than pass 3.
  - **worse:** standing after a jump 36.8 -> 31.6 a second (22 to 48; 26 without the outlier); switch of state 9.3 -> 11.2 s; first picture 8.9 -> 9.3 s; going in 60 -> 56 a second.
- **Why the tool's jump figure misleads:** it counts 11 s from the jump. Pass 3 stood idle at 60 pictures a second for some 4 s of them, because its own hold kept back the shaders the jump was waiting for, and did the same work later. By what the visitor has, two jumps one after another, 2 to 4 runs each, pass 3 / now:
  there at the temple stair after 4.1-4.2 / 0.6-2.9 s; the valley village shown after 27-31 / 14-23 s; time lost in long pictures over 45 s: temple 9.1-9.7 / 6.8-14.7 s, village 10.8-21 / 9.5-20 s. Accepted on these figures.
- **The same picture?** 48 views beside the live version: today on the phone 13 by day and 9 by night, on the desktop 7 and 6, 270 on the phone 8 by day, Shapur Cave's page 5. At most 0.11 % of the points differ at all: birds and a few leaves.
- **Switch of state:** 17 places both ways: on foot, floor 1.55 to 1.74 m under the eye, picture 0.09 to 4.1 of 255 from the state opened directly. With the floor's squares 90 s late, 3 places: the hall and the columns right; the mosque's hall, going back to today, measured 1.93 m (1.9 allowed), because its fine ground was not drawn yet; within 8 s it was there, 1.62 m. Pass 3 does the same; not mended.
- **Not confirmed on a real phone.** Only a run at `/phone/` there can say what it gives.
- **Reviewed by:** numbers and pictures beside the live version only; no blind review, since the picture was not to change. `SCORES.csv` has no new rows.
- **Left, worst first:** (1) standing after a jump is still slower than in pass 3 while shaders are made; fewer kinds of material would shorten that; (2) explore mode's own `goto()` (shared) hurries the whole scene's shaders after a jump and never drops it; (3) the stop of about 1.2 s just before the first picture; (4) a jump to a place whose floor is not read yet is dropped (shared).

## 2026-12-26, evening: walking at less than half the triangles (part "phone-light", pass 4)
- **Land, mountains, floors and walls have lighter forms** (`far/lighter.js`, `far/simplifier.js`, new): edges are drawn together in the worker with meshoptimizer (it comes with three), colour, light and place each kept within a set distance; a level that loses more than 2 % of its surface is refused.
- **While walking, single stones and tufts outside the picture are left out** (`far/cone.js`, new): a widened cone round the picture, laid anew as one moves or turns.
- **Shapes on the card are packed** (colour, light, shares in 16 bits; `far/mesh-cells.js`); lists of land that is being replaced leave the card.
- **Built in short steps now:** the madrasa's column bases and floor, the palace reliefs' walls, the palace's grass, gravel and scrub. The column bases, grass, gravel and scrub have the same numbers as before; of the madrasa's low stumps 80 of 217,000 corners, where two stumps touch, have another normal.
- **Mended:** while one stood still, the question "is the card calm?" was put every picture and kept the background's shaders waiting (`far/rest.js`).
- **Measured** with `phone-weight.mjs --link 90` (processor slowed twice, four runs each by turns, load 12 to 33, means, live -> now): walking 1,232,000 -> 519,000 triangles, 140 -> 101 draws, 50 -> 59 pictures a second; opening 884,000 -> 545,000; shapes on the card 132 -> 113 MB; first picture 17.1 -> 17.1 s; longest stop 3.1 -> 3.1 s; switch of state 23 -> 20 s.
- **Dearer:** pictures on the card 122 -> 142 MB; pictures a second at the opening 51 -> 40, during the two jumps 24 -> 15, standing after them 24 -> 15. The cause looked into: the shaders the live version put off while one stood, and then made while one walked, are now made at once. They are the same 125 (live had 121 of them after a walk); live still called itself busy 45 s after a jump, the new version was done after some 25 to 35 s.
- **The same picture?** Before the last mend of the workers' order: 73 phone and 73 desktop spots by day, 18 and 18 at 22:00, against live. After it: 27 phone, 16 desktop and 5 night spots again. The most different ones were looked at: the eye's slow breath, wind, people. Walking and turning at 13 spots: no stone or tuft missing but a few of the meadow's own blades while a cell is planted anew (916 of 8.4 million).
- **Switch of state:** 17 places both ways: on foot, floor right. One picture (field, 270) was once over the limit (6.5 of 255), then 1.9 to 5.3 in four more runs: leaves in the wind.
- **Not confirmed on a real phone.** Only a run at `/phone/` there can say what it gives.
- **Reviewed by:** numbers and pictures beside the live version only; no blind review, since the picture was not to change. `SCORES.csv` has no new rows.
- **Left, worst first:** (1) after a jump the shaders still take the card for some 25 s; fewer kinds of material would shorten that; (2) one stop of 1.8 to 3.9 s just before the first picture, cause not named by the tool; (3) with the floor's squares 90 s late (`check-switch.mjs --late 90`) a jump from the palace to the temple court does not take place, live has it too; the test calls it right because it does not look at the place.

## 2026-12-26, afternoon: who stands still draws only what is seen (part "phone-light", pass 3)
- **Standing** (`far/rest.js`, new): half a second after the eye stops, only the stones, tufts and trees that really stand in the picture are drawn, and a moment later nothing that is hidden behind walls, columns and hills: asked of the graphics card for this very eye. On moving on, everything is back in the same picture. `?rest=0` turns it off for comparing.
- **Far palms of 270** have lighter forms of their own (392 and 196 triangles in place of 474 to 744; a frond strays 9 and 44 mm for each metre of the tree's height, `city/palm.js`).
- **Mended, older than this pass (live had it too):** in 270 the shade of palms could be missing on walls (seen at the bath) when a block's near form came late; the sun's map is now drawn again then (`city/complete.js`).
- **Also in this version, from the end of pass 2:** ten trees round the bath and the mosque stood twice, and 302 field shrubs came only with the river bank (`west/field-shrubs.js`); the known fault in the entry below is mended by that.
- **Measured** at phone size (triangles, live -> now): opening, settled, today 1,820,000 -> 791,000, 270 1,622,000 -> 1,029,000; at 28 places of the map, standing, 0.5 to 2.8 million -> 0.05 to 1.5 million. Desktop opening, today, 3.5 -> 2.3 million; graphics time there 11.1 -> 10.1 ms (least of all frames), still over the 6 ms target.
  `phone-weight.mjs` (processor slowed 6 times; three runs of live, five of the new version): opening 2331k -> 791k to 940k, draws 179 -> 116 to 146. **Not better:** walking 1.2 million (0.9 allowed), pictures a second while walking 55 to 56 -> 48 to 60, first picture 20 to 21 s, longest stop 2.3 to 3.3 s, switch of state 23 to 26 s. **A little dearer:** shapes 184 to 185 -> 186 to 190 MB. After these runs the gathering of the boxes was cut into slices (189 -> at most 29 ms at that speed).
- **Why the switch takes 24 s:** on a phone it opens the page anew (shared change of 25 Dec), so it is the first picture's time; that belongs to the shared work.
- **The same picture?** Standing state on and off in one page, 88 pairs of pictures (both states, day and night, phone and desktop): no more than the noise, but for a few leaf edges and tufts. Against the live version, 32 views, phone and desktop, made before the last small mends (slices, palm shade): at most 1.2 % of the points differ at all, except relief I by night, where the live page had not finished building its gorge; the other three views of relief I show only the bare land that stands there until then, so for the reliefs the first test counts. Changes of state at 17 places both ways: on foot, floor right; Shapur Cave's page: clean.
- **Not confirmed on a real phone.** Only a run at `/phone/` there can say what it gives.
- **Reviewed by:** numbers and pictures only. No review with scores before and after and no blind judges, since the pass was not to change the picture; `SCORES.csv` has no new rows.
- **Left, worst first:** (1) walking still draws 1.2 million triangles: land, mountains and rubble walls have no lighter level that suits them (joining corners by cubes gives nothing on a wide grid; edges drawn together with the colours kept would); (2) at a jump two unbroken steps, the palace reliefs' walls and the madrasa's column bases, 1.0 and 0.9 s at a processor slowed 6 times; (3) shapes on the card 186 MB, 160 allowed.

## 2026-12-26, night: lighter once more for phones (part "phone-light", pass 2, stopped before its end; what is proved is live)
- **Opening:** the levels of detail (`far/`) are made while the scene is built and by the clock (`far/ahead.js`), no longer counted in pictures: a slow phone drew the full 4 to 5 M triangles for its first seconds. Each copy takes the level for its own distance (`far/shrink.js`, `far/fit.js`).
- **Jumps:** the temple court's floor for walking is read by the worker, and shapes that will be cut again keep their numbers: over an era switch 91 readings back from the graphics card before, none now. Palace stones are the same to the last bit, made twice as fast.
- **Measured** (phone size, processor slowed 4 times, live before -> now): jumps 5.6 -> 15.1 pictures a second, standing 15.6 -> 27, triangles opening 2630k -> 1868k, walking 1722k -> 1259k, buffers 150 -> 138 MB. Not measured on a real phone yet.
- **Checked:** 29 phone spots beside the live version, the same to the eye; today <-> complete at 17 places both ways: on foot, floor right.
- **Known fault, older than this pass (live has it too):** at the octagonal bath, today, a tree and near branches are drawn when one comes there from the temple, but not when one goes there straight from the opening or after a switch of state. Next: find which picture is right and why.
- **Reviewed by:** measuring and pictures beside the live version; no blind review (the pass was stopped).

## 2026-12-25, night: the statue in the cave, and two faults of the town (part "shapur-statue", pass 2)
- **The statue of Shapur I**, today and in 270, has its fine folds from the photos: all in `places/shapur-cave/CHANGELOG.md`.
- **A jump from the cave back to the town ended nowhere** (black picture, live too): the town's floor for walking is read bit by bit after the opening; whoever went to the cave first had it read while the town was hidden, so it was read as empty. Hidden or not, the town and its land now count (`world/world.js`).
- **On phones 72 shapes of the town were lost some 25 s after opening** (temple walls, palace walls: all their numbers zero, so nothing could be read or drawn from them again): `far/` takes doubled shapes off the graphics card, and the new shared saving of memory then tried to read them back from there. They keep their own numbers now (`far/index.js`). Shared code told.
- **`check-switch.mjs`** follows the page that a phone now opens anew at each switch of state; before, it broke off there.
- **Checked** at phone size: cave, great hall, columns, relief II, temple court, mosque, fortress, in this order, both ways: on foot, floor 1.55 to 1.74 m under the eye, picture 0.01 to 3.9 of 255 from the state opened directly; with squares 90 s late too. `phone-weight.mjs`: first picture 10.2 s, first step 0.1 s, longest stop 1.0 s, walking 1.7 M triangles, pictures 143 MB, shapes 145 MB. The shapes that keep their own numbers cost the page some memory; how much was not measured by itself.
- **Reviewed by:** the statue's review files in `places/shapur-cave/reviews/`; the two mends by measuring.

## 2026-12-25, evening: the hall hung in the air after "Complete" (urgent mend)
- **What was seen** (owner's phone): walking in the palace, then today -> complete, and one stood 9 m under the great hall, looking up through its floor (floors are drawn from above only).
- **Why:** the ground, floors and walls were all there. Explore mode waits 20 s for the squares of the town's floor (`world/walk-tiles.js`, new in the pass before); on a slow phone they came later. No free place was found then, so the visitor was set flying; a tap on "walk" put them on the stand-in height, which was read off the land's 10 m ring, and that ring is sunk 9 m under the palace's fine ground.
- **Mended:** the stand-in height is read off the finest sheet that lies there (`landscape.js` gives the list, `side.js` reads it). Who stands on a square not read yet stays on foot and can go on; once it is read, explore mode looks again for a place to stand. The wait is 60 s (`world/world.js`).
- **Test kept:** `node places/bishapur/check-switch.mjs <base url>`: both ways, in the built interiors of both states, a drawn floor 1.4 to 1.9 m under the eye and the picture against the state opened directly; `--late 90` makes the squares come late, as on a slow phone; `--early` presses the switch at once.
- **Checked before going live:** the owner's picture made again on purpose with late squares, then gone with the mend (squares 45 s and 90 s late). Both ways at phone size in the great hall, two iwans, the W hall, the SE wing, the temple's court and corridor, the fortress keep: on foot, floor 1.5 to 1.8 m under the eye. The other places: next line.
- **A second fault, found by that test:** in the W of the town (mosque, bath) the river bank's floor was worked out for whichever state was drawn last; after the switch to 270 one stood 1.4 m too low. Each view now answers from its own state (`side.js`). And the fire temple of 270 got the bath's piece of fine ground instead of its own (`west/gate.js`).
- **Checked then, both ways, phone size:** besides the places above the bath and a house by the columns, the columns, madrasa, mosque, octagonal bath, fire temple, a palace yard, relief II, Shapur Cave and the open field: floor 1.4 to 1.9 m under the eye everywhere. Desktop: hall, SE iwan, temple, mosque. Mean difference from the state opened directly 0.1 to 3.7 of 255 at the places compared (sway, people, clouds).

## 2026-12-25: Lighter for phones and desktops, the picture kept (phone-light, pass 1)
- **Only what is in sight, and only as fine as a pixel shows** (`far/`, new): land, cliffs, walls and reliefs are drawn cell by cell, cells out of sight or turned away left out, farther ones at lighter levels; stones, tufts and crowns likewise, small sets of one shape in one draw. The levels are made in a worker after the opening view stands. `?far=0` turns it off for comparing.
- **First step** (`world/walk-tiles.js`, new): the town's floor for walking was one grid of 4096 x 2023 cells, made before the first step. Now a worker reads squares of 25.6 m round the visitor.
- **Opening** (`ahead/`, new): pictures and land are worked out by up to three workers, the rest is built in slices before the page mounts it. The rock round the reliefs and the madrasa are made in short stretches on arrival.
- **Measured** with `tools/phone-weight.mjs` (phone size, processor slowed 4 times, one run each, straight after each other, load 14 to 20; the graphics card is this computer's):

| | live before | now |
|---|---|---|
| first picture | 21.0 s | 10.4 s |
| first step after "explore" | 5.1 s | 0.1 s |
| longest stop | 17.6 s | 1.2 s (1.9 and 2.2 s in two earlier runs) |
| triangles: opening / walking | 4.08 / 6.51 M | 3.14 / 1.73 M |
| graphics time: opening / walking | 10.1 / 11.0 ms | 9.8 / 5.6 ms |
| script a frame, walking | 4.8 ms | **6.0 ms** |
| buffers / textures, most | 163 / 236 MB | 139 / 205 MB |
| page memory, most | 502 MB | **586 MB** (470 to 539 in earlier runs) |
| over the net | 6.3 MB | **7.3 MB** |

- **Dearer than before:** the bold numbers. **Still over the phone budget:** triangles (0.9 M) and the longest stop (0.7 s). The opening view gained little on the graphics card. Standing right after a far jump stays slow in both versions, about 20 frames a second for half a minute at this slowed processor, while gorge, river bank and valley are built.
- **Not confirmed on a real phone.** The owner's phone measured the old version at 8 to 12 frames a second; only a new run there (`/phone/` on the site) can say what this gives.
- **Desktop**, graphics card at 2560x1600, live / new by turns, least of all frames, busy machine: opening 14.3 / 13.5 ms, at the columns 11.3 / 7.2, in the gorge 13.2 / 4.2, before relief I 17.4 / 4.8. The 6 ms target is met in the gorge, not at the opening or the columns.
- **Same picture?** Desktop: 178 fixed spots, both states, day and night, live against new by numbers, the most different ones by eye: sway, clouds, people and wind only. That sweep was made before the last mends, which touch phones, the far fortress and the walk. Phone: 49 spots by numbers on the final pictures, and three rounds with three blind judges, which found two real faults, both mended: far grass too few and too thick blades (9 to 11 of 24 views worse), and the far fortress of 270 without its battlements. Last round, 8 views: 24 of 24 "same". File: `2026-12-25-1650-opus-comparison.md`.
- **No scores this time:** the pass was not to change the picture, so the usual review with scores before and after was left out, and `SCORES.csv` has no new rows.
- **Checked:** 161 of 161 map jumps today, 156 of 156 in 270; walks through the temple, mosque and bath as on the live version, after a mend: a hairline between two sheets of floor had half shut the temple's stair in 270. Cave page day, night and 270, part viewer, console clean. The whole town was not walked.
- **Left, worst first:** (1) the opening view, 3.1 M triangles; (2) building gorge, bank and valley when one stands far from them; (3) the first sight of people (their shader and picture array, 0.9 and 0.6 s without a shader cache), which sits in the shared library; (4) the ground's and rock's shaders were not made cheaper; (5) some 77 harmless warnings "already non-indexed" at the opening.

## 2026-12-25: Relief I measured in 17 visitors' photos, 270 carved anew (relief-1, pass 2)
- **Today, new** (`gorge/relief-1.js`, `reliefs/measured/build1.py`): the face is no longer drawn by eye. Seventeen photos from 1976 to 2024 solved together (0.36 pixels), a height every 4 mm: rump, torn cloth, hollow and crack, Philip, the scarves, Gordian are where they are and as deep as they are. Stains and colours laid on by hand; no photo is in it.
- **The panel's true shape:** 9.20 m between its cut sides, 5.25 m high at the right and 5.5 m at the left (5.7 before), leaning back 3.0 degrees (upright before).
- **The rock round it, both states** (`gorge/relief-1-rock.js`, `rock1.py`): brow with its sharp cut corner, cracked pier, side walls and the 2 m deep shelf, measured in the same photos and led over into the cliff's colours.
- **270, new** (`reliefs/sculpt/relief1.py`, `whole1.py`): what is left of the relief on its measured places, the lost upper half after relief V. Philip low on both knees, near hand open, far hand on the foreleg of the king's horse; Ahriman and Gordian face down, as the dig report has them.
- **Railing out, sign in** (`gorge/furniture.js`): the photo of October 2024 shows no railing, but a white panel.
- **A different way:** the 270 carving went through six rounds with three blind judges each, old beside new; every round mended just what they named (poses, legs, hands, hidden hoof, plaster-smooth stone). What helped realism most was the stone itself: a darker tone, grain and small pits (blind realism 2 of 6 -> 6 of 6 in that round).
- **Removed:** the drawn relief I (`reliefs/drawn/relief-1-*.js`, `relief_1.py`, `relief_1_today.py`, `build.py`, `bedrock.js`); all in the history.
- **Checked:** the relief, gorge and whole spots in both states, day and night, console clean, on the final build; all 270 spots of the scene one round earlier; 15 of 15 map jumps to and round the reliefs in each state; phone day and 270; part viewer. Frame times on a busy machine at 1600x1000: relief I today 23 to 30 ms (before 24 to 33), 270 21 to 27 ms (before 15 to 16); far over the 6 ms target, and dearer than before in 270. No quiet like-for-like pair measured. The walk on foot along the shelf was not tried.
- **Reviewed by** Opus, not the builder; realism/accuracy, means of three judges, before -> after: relief I today 5.2/5.7 -> **5.3/6**; 270 4.8/5.5 -> **5.3/6**; whole today 5.5/6 -> 5.5/6; whole 270 4.5/5 -> 4.7/5.3. The gain for today is within chance. Blind, old beside new: today the new one 12 of 12 in both. 270: whole panel new in realism 3 of 3 and accuracy 2 of 3; **close to Philip new in realism 3 of 3, but the old one truer for all three judges** (finer folds of the coat, dagger). The new one stays all the same: the old stood up to 0.4 m beside the places the ruin has, did not fit the measured panel and had a cut-off hind leg. Files: `2026-12-25-1026-opus-before.md`, `2026-12-25-1230-opus-after.md`.
- **Left, worst first:** (1) today Philip's profile, fingers and second arm, and Gordian's head and hand, are softer than in the near photos; (2) 270: horses and riders still slighter than those of relief V, coat folds and hands of Philip coarse; (3) the shelf's top drawn out in the near view, a blurred spot at its lower left corner. Not built: the old rubble masonry on the cliff over the relief (b073). Unknown: how the brow looked in 270 (today's is shown).

## 2026-12-25: Relief III measured in 57 visitors' photos (relief-3, pass 2)
- **Today, new** (`gorge/relief-3.js`, `reliefs/measured/build3.py`): the face is no longer modelled by eye. Fifty-seven photos solved together (0.38 pixels), a height every 4 mm on the hollow's own curve: every rider, the king's group, chariot, cracks and water channel where they are. Places and outlines are measured; how far bodies stand out is raised by our own judgement. Colours laid on by hand; no photo is in it.
- **The rock round it, both states** (`gorge/relief-3-rock.js`, `rock3.py`, `gorge/eye-field.js`): brow, side walls and shelf measured in the same photos, cracks read out of light and shade, broken into flat facets, joined to the cliff by the cliff's own depth. The panel hangs 3.5 m over the road (2.4 before). The hollow at the lower left is by eye.
- **270** (`reliefs/sculpt/`): horses carved anew after a near photo (flat broad neck and chest, breast strap with rosette, rider's shoe), riders varied, rows set on the measured, sagging ledges (`seat3.py`); the two lowest had stood 0.15-0.2 m too high.
- **A different way:** the first finished version scored lower than the old one (realism of today 5.7 -> 5.2, "flakes", "wet clay"). The bare heights in plain clay showed the figures clearly, so not the shape was changed but the balance of scales, the painted folds and the light; a blind comparison then named three losses (rumps of the last horses, the hollow at the left, a streaked fan in the far view), mended before the last round.
- **Removed:** the sculpted face of today, `reliefs/relief-3-today.js`, and `reliefs/sculpt/damage3.py`; both are in the history.
- **Checked:** all fixed spots in both states, day and night, console clean; 19 of 19 map jumps in each state; phone day, night and 270; part viewer (relief and rock had thrown there: mended); all on the final build. Frame times on a busy machine 11 to 26 ms at 1600x1000 (before 12 to 26), over the 6 ms target; no like-for-like pair measured. Walking on foot before the relief was not tried again. The night light of the drawn stone (`reliefs/drawn-stone.js`, less blue) also serves reliefs I, II, IV, V and VI: their frames were not shot again on the final build.
- **Reviewed by** Opus, not the builder: realism/accuracy, means of three judges, before -> three versions: relief III today 5.7/6 -> 5.2/6, 5.3/6, **5.5/6.2**; 270 5/6 -> 5/6, 5.2/5.8, **5.3/6**; whole today 5.5/6 -> 5.3/6.2, 5.7/6, 5.5/6; whole 270 4.8/5.2 -> 4.7/5, 5/5.5, 5/5.2. **The scores did not rise beyond chance (under 0.4).** Three blind judges with old and new side by side took the new relief every time, today 15 of 15 and 270 9 of 9, in realism and in accuracy; one of them missed the old one's clearly readable (but invented) riders. Files: `2026-12-25-0500-opus-before.md`, `-0924-`, `-0942-`, `-0957-opus-after.md`.
- **Left, worst first:** (1) the two top rows and the left end, seen by few photos, stay confused; (2) the figures of 270 are alike and doll-like, dress of the bearers (t03: long loose trousers) and the king's small horse to be carved anew; (3) little cast shadow under the brow, drawn-out grain on the side walls; (4) in 270 the rock is today's. Outside this part: the cliff's colour round it is too yellow, column plinths have too many steps, leaf-card bushes, box houses of 270.

## 2026-12-25: Relief II measured in visitors' photos (relief-2, pass 2)
- **Today, new** (`gorge/relief-2.js`, `reliefs/measured/`): the panel is no longer modelled by eye. Eighteen photos were solved together and the stone measured, a height every 4 mm: every man, horse, crack and hole where it is, 13 to 18 cm deep instead of up to 35. Colours are laid on by hand; no photo is in it.
- **The rock round it, both states** (`gorge/relief-2-rock.js`): brow, cheek, broken upper right corner and shelf measured in ten photos.
- **270** (`gorge/relief-2-whole.js`): the earlier carving, set flatter in the measured rock.
- **A different way:** measured instead of sculpted; two photos in slanting sun, kept out at first, checked the result to 3.5 mm. How, and what went wrong first: `reliefs/measured/survey/README.md`.
- **Tried and left:** 270 made from the measured face with its losses filled (4/4.5, then 4/5.5).
- **Removed:** the sculpted face of today, `reliefs/relief-2-today.js`; it is in the history.
- **Checked:** all fixed spots of the scene in both states, day and night, console clean; 19 of 19 map jumps in each state, phone day, night and 270, part viewer, all on the final build. Frame times on a busy machine 13 to 24 ms at 1600x1000, over the 6 ms target; no before/after pair measured.
- **Reviewed by** Opus, not the builder, realism/accuracy, before -> four versions: relief II today 6/6.5 -> 5/6, 5.5/6.5, 5.5/6.5, **5.5/6.5**; 270 5.5/6 -> 4/4.5, 4/5.5, 4.5/6, **5/6**; whole today 5.5/6 -> 5.5/6, 5.5/6.5, 5.5/6, 5.5/6.5; whole 270 4.5/5 -> 5/5, 5/5.5, 4.5/5, 5/5.5. **The scores of the relief did not rise.** A blind comparison by another judge, old beside new, took the new one: today clearly better in realism and by far in accuracy, 270 slightly better in both. Files: `2026-12-25-0042-opus-before.md`, `-0258-`, `-0406-`, `-0416-`, `-0432-opus-after.md`, `-0436-opus-comparison.md`.
- **Left, worst first:** (1) edges too black and hard in the scene's light, faces and lower left riders hard to read; (2) figures of 270 puffy and alike, to be cut anew over the measured outlines; (3) the brow lumpy, not the broad streaked one of f159; (4) the late Sasanian text (BŠm) not drawn. Outside this part: ball-like bushes and a smooth river bed in the gorge.

## 2026-12-25: The madrasa of the 4th-5th century AH on its measured plan (islamic-madrasa, pass 1)
- **Read whole:** the later excavator's guide (Sarfaraz, 60 pages of scan), with his plan of the madrasa and his account of it: NOTES.md, "What the excavator's guide says".
- **Found:** beside the four measured elevations of 2017 (UNESCO's maps, sheet 62) stands a small plan that is a measured one too, in vector lines; two photos in the nomination text nobody had used: the madrasa from the air and its SE front. The sheet's scale bar is wrong 2.5 times; its written levels give the true scale, and with it the excavator's 11.70 m court comes out at 11.73.
- **Madrasa, today, built anew** (`neighbours/madrasa-plan.js`, `madrasa-walls.js`, `madrasa-door.js`, `madrasa-floor.js`, `column-base.js`): outer walls 1.2 m thick with their measured, broken tops, up to 3.2 m; the great door of dressed stone in the SE wall, which was missing; free-standing round corner towers; the foot of the minaret with its slot; the filled E room with its stair; the stub and lime coat by the door; all low walls, about twenty rooms, in place of a part of them; the small paved court; bases at their measured places and size, 0.6 m instead of 0.88, the bowl as wide as its plinth. Old rubble below, the repairers' squared courses above, as the elevations draw them.
- **Round it:** the ground lies 0.4 to 1.2 m under the floor, as measured (it was a bank up to 1.35 m over it, which buried the SE front); a heap of stones, the line of an older wall, the row of dressed blocks SE of it, loose blocks before the door; no shrubs before the front.
- **AD 270:** nothing changes, it did not stand yet.
- **A third state?** Still **no**: ISLAMIC-ERA.md, "Added 24 December 2026, night", with what is missing.
- **Also mended:** a straight seam in the grass at x 430 (`landscape.js`: the ring's shading was worked out after it had been sunk under the finer patch); the grass round palace and madrasa no longer looks like blue water by night (`palace/turf.js`), it casts and takes shadows alike on both sides of the seam.
- **Site map:** small court, great door, minaret's foot added; the madrasa's date corrected.
- **A different way:** the drawing was not measured by hand: its vector lines were taken out of the PDF as numbers, plan and wall tops alike, and two photos' cameras were solved on them. Forty minutes from the plan to the second version.
- **Checked:** on foot in and out by the great door, up the stair, through both courts and an iwan; 5 of 5 new and old map jumps there, 28 others in today's state; part viewer; phone; day, night, 270; console clean. GPU at 2560x1600, least of 40, machine busy, before / after: from the E 13.5 / 16.2 ms, from the air 18.9 / 21.9, SE front 16.1 / 14.9, opening 16.1 / 14.0. So close to the madrasa it costs about 3 ms more; the scene stays over the 6 ms target, start-up some 5-7 s on a loaded machine, over 1.5 s as before.
- **Reviewed by** Opus, not the builder, realism/accuracy before -> first -> second version: madrasa 5/5 -> 6/6.5 -> **6/7**; whole today 5.5/6 all three times; whole 270 5/5 -> 5/5 -> 4.5/5 (nothing was changed there). `reviews/2026-12-24-2336-opus-before.md`, `2026-12-25-0006-opus-after.md`, `2026-12-25-0018-opus-after.md`. After the last review the bases' torn corners, lid and niches and the green of the patches were mended.
- **Left, worst first:** (1) stones and lime coat look moulded from 2 m; (2) carving of the bases, no legible photo of their texts; (3) blurred grass before the SE front, single large blades inside.

## 2026-12-24: The main dig reports read against the scene (ghirshman, pass 1)
- **Read:** volume II (mosaics, iwan, court; pp. 7-60, 75-85, 144-165, 178-180, five plans, plates I-XXII) and of volume I the town and acropolis (pp. 1-41). Volume I leaves the palaces out on purpose. Every difference between report, newer survey and scene, with pages: NOTES.md, "The main dig reports against the scene".
- **The iwan's mosaics, 270** (`palace/mosaic-floor.js`, `palace/mosaic/`): all 18 panels in their places instead of invented figures: harpist, lady with a fan, wreath weaver, four dancers, ladies with flowers, 24 heads each after its description (the polo stick, the ram's horns, the old man), braids, cubes, chevrons, birds along the front. Laid in stones of 8 mm. The hall's middle is black polished stone, as found; it was cream and red. Lost pieces are ours, and women who wear only a veil in the originals are dressed: listed panel by panel in NOTES.md.
- **The mosaic court, both states:** eight half-columns a side on their bases, stumps today; bays between them; squared masonry towards the court; the portico's side piers 1 m of squared stone today (they were 2.2 m of plaster), their stepped corners; in 270 the running border with winged genii, birds and leaves round every base (`court-columns.js`, `court-mosaic.js`).
- **The wing SW of the court, both states** (`west-plan.js`, `west-rooms.js`): a hall of 9.22 x 17.48 m with half-round niches, and ten rooms and passages, after the measured plan of 2017; before, a few invented walls. Seen from above the walls fit the plan within about 0.3 m.
- **Where the newer survey wins:** the first excavator gave the court 34.40 m; it is 48.49 m, he had stopped at a later cross wall.
- **Also:** niches in 270 have round backs; arches of doors and niches no longer break into facets or hang loose; the mosaics are drawn only when a visitor comes near.
- **Islamic levels** (four floors in the iwan, buttresses and a small house in the court, two Umayyad buildings): ISLAMIC-ERA.md. The decision there stands.
- **A different way:** the panels are vector drawings turned into stones by program, tried alone in a page of their own before they went into the scene (seconds a try). The plan was traced as rectangles in the picture's own points and checked by laying it over a straight-down frame.
- **Checked:** both states, day and night, phone, part viewer, 15 of 15 map jumps in each state, console clean. GPU at 2560x1600, least of 40, two rounds, before / after: opening 17.5-18.5 / 18.9-21.1 ms, 270 19.2-19.8 / 16.6-18.8, court 14.4-16 / 14.7-16.1, 270 8.6-12.5 / 9.8-11, iwan 8.3-8.9 / 8.7-9.9: within the noise; measured before the last two rounds of small changes. The scene stays far over the 6 ms target, start-up 2.6-4.3 s, over 1.5 s, as before.
- **Reviewed by** Opus, not the builder, realism/accuracy before -> end: iwan's mosaics 5/4 -> 6/6.5; court today 5.5/6 -> 6/6.5, 270 3.5/3 -> 4.5/5; SW wing 5.5/4 -> 5.5/6, 270 3.5/3 -> 4/4.5; iwan 5.5/6 -> 5.5/6, 270 5/4.5 -> 5/5.5; whole 6/6 -> 6/6, 270 5/5 -> 5/5. Files: `2026-12-24-2247-opus-before.md`, `2026-12-24-2314-opus-after.md`, `2026-12-24-2319-opus-after.md`, `2026-12-24-2325-opus-after.md`. After the last review only the long room's bent wall changed.
- **Not followed:** all reviews want the iwan's back wall open in 270 as on plans III and IV; those draw the later building, and the report itself (p. 23) says that wall with its openings did not exist in the first one.
- **Left for later passes, worst first:** (1) the plaster rooms of 270 are bare and clean, the SW wing most; (2) the court's genius should be larger and nearly frontal (plate XVII), the motifs repeat; (3) stones of the mosaics follow a grid, not the cheeks and curls; (4) the court's floor lies 0.35 to 0.5 m too high; (5) the underground room beside the iwan; (6) great hall's niches round today too; (7) f190's stacked and tumbled blocks in the court's N end; (8) town of 270: houses each in a garden, fire altars beside the statue, olives, an open S part; (9) carved blocks of palace B.

## 2026-12-24: The triumphal arch outside the rampart (triumphal-arch, pass 1)
- **Built anew, both states** (`arch/`, eight files; `neighbours/block-building.js` is gone). Source: Shahmohammadpour's article of 2021, given by the owner and read whole, with the base's measured drawing.
- **Today:** eight piers in their measured, crooked outlines and heights (0.6 to 3.3 m), old rubble in gypsum mortar, the squared courses of 1975, coat with stains and cracks, each on the side where the photos show it; four half-round columns, two on their plinths; the closed room in pier D, the channels, the row of long blocks, debris, gypsum step, lids, pierced boulder, path with its edging; the ground on the surveyed levels, trodden earth instead of a green mat. Inside the rampart the pavement with its standing stones.
- **270:** the arch whole as its surveyor **proposes** it: three vaulted passages, the great vault across them, two storeys, cornices, merlons, a terrace, 13 m high; one can walk through and fly over. Before: eight bare boxes 3.6 m high.
- **Found:** the lengths written into the base's drawing are 1.146 times its own scale; the building is 22.6 x 21.1 m, not 25.88 x 24.17. Its passages run SW-NE.
- **A different way:** first use of the shared wall library (`src/lib/walls.js`) in a scene, with kinds of our own registered from this folder, no change to the library.
- **Also mended:** the gravel by the museum no longer turns slate blue in patches, its straight seam is gone (`palace/turf.js`); a crash now and then while the far trees had their pictures taken (`gorge/impostor.js`); the NE mountain's sheet stood through the ground here.
- **Checked:** all three passages and the cross passage free to walk in both states, piers solid; phone; part viewer; console clean. GPU at 2560x1600 with the arch / without, least of 40, machine busy: NE front 17.2 / 17.2 ms, from the W 12.7 / 12.5, 270 front 11.5 / 11.6: it costs little, the scene as a whole stays over the 6 ms target. Start-up 2.8-6.4 s, over 1.5 s as before.
- **Reviewed by** Opus, not the builder, realism/accuracy before -> after: today 5/4.5 -> 5.5/6.5, 270 3/2.5 -> 5/7 (part `block-building`); whole 5.5/6 -> 5.5/6.5, 270 4.5/5 -> 5/5.5. `reviews/2026-12-24-2134-opus-before.md`, `-2214-`, `-2223-` and `-2228-opus-after.md`. After the last review only the pavement moved into a file of its own.
- **Left:** see README, "Known gaps", Triumphal arch.

## 2026-12-24: The statue of Shapur I in his cave (shapur-statue, pass 1)
The statue has its measured shape now, in both states, on its true rock bed. The whole entry with scores and gaps: `places/shapur-cave/CHANGELOG.md`; the city and the gorge are unchanged.

## 2026-12-24: Relief VI, the king enthroned (relief-6, pass 1)
- **Relief VI, today** (`gorge/relief-6.js`, `reliefs/drawn/relief_6.py`): the blank panel is carved, and with it all six reliefs of the gorge. The king from the front with lance and long sword; nobles with raised fingers; captives led by guards, a standard with two waving bands; five guards, the king's horse with tassel and its groom; the bringer of a severed head, a child, captives, bearers, the small elephant with its rider: 49 people. What was never finished stays so: two men hardly begun, the block beside them, the roughed-out crown, the bands of uncut ground. The great crack, hair cracks, holes, and the orange, white, grey and black stripes water drew.
- **In 270 the rock is still bare:** the relief is commonly given to Shapur II (309-379). The face there is a guess. As the work was left it can be seen alone in the part viewer (`gorge/relief-6-cut.js`).
- **Not a box any more** (`gorge/relief-6-rock.js`, new): a niche about 1 m deep at the left and 2 m at the right, rough soffit, slanting cracks, holes, the shelf and the great boulders below.
- **Measured:** b110 laid flat to the published 11.00 x 4.40-4.60 m; plate XIX of the first dig report shows the end that b110 hides, and the other way round. 23 new photos with their pages, three of 24 megapixels.
- **Read:** report I pp. 79-87, which names every figure; Callieri 2020 on this relief.
- **Different this time:** (1) Two photos that each hide one end of the field, joined into the whole. (2) `mass.py` with low edges for flat carving: bodies round down to the ground. (3) Closed outlines keep to the straight way between their points (`build_6.py`), or legs and hems swell like gingerbread. (4) Heads as one function with parts of their own (cap, face, nose, moustache, square beard, egg of hair, neck), each a little different, after close photos; it replaced one outline with lines across it, which read as bandages. (5) Stains with ragged edges and thin random streaks.
- **Shared code of the scene touched:** `relief-5-rock.js` (its small helpers are exported now), `plan.js`, `cliff.js`, `index.js` (relief VI's place and size, closed in 270), `sitemap.js` (built, jump).
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1743-opus-before.md`; after `-1814-`, `-1824-`, `-1833-` and, at the end, `2026-12-24-1840-opus-after.md`. Realism/accuracy before → end: relief VI 3.5/3 → 6/6, in 270 5/4.5 → 5.5/5.5; whole 5.5/6 → 5.5/6, in 270 4.5/5 → 5/5. Steps today 5.5/6, 5/6, 5.5/6, 6/6; in 270 5/5, 5/5.5, 5.5/5.5, 5.5/5.5.
- **Checked:** day, night, 270, phone, map jumps to relief VI in both states (3 of 3 each), part viewer: console clean.
- **GPU** 2560x1600, least of 40, new / old: front today 13.4-13.5 / 11.1 ms, before the king 10.4-12.0 / 9.5-9.7; 270 8.9 / 7.9; opening view 13.1-13.4 / 13.1-13.4. **2.4 ms dearer from the front and far over the 6 ms target**, as the gorge was before; start-up 3.9-4.6 s, 2.5 s in 270, over 1.5 s as before. The near picture (1.7 MB) is fetched within 26 m only.
- **Still missing, worst first:** modelled faces and cloth instead of smooth pads, legs less like tubes; the king's broad heavy face and uneven pose; hard pitted rock that meets the cliff without a box edge; the shrubs in the crack; a surer place for the men at the far right.

## 2026-12-24: Relief V, the investiture of Bahram I (relief-5, pass 1)
- **Relief V, today** (`gorge/relief-5.js`, `reliefs/drawn/relief_5.py`): the blank panel is carved. Ahura Mazda on horseback with crown, curls, beard and billowing mantle holds out the ribboned ring; Bahram I reaches for it, crown of rays under the great globe, beard through its ring, sword; both horses with a raised foreleg, bridles, discs, bells, chains and plaited tails; the uncarved block at the right; the dead man added later on the ledge below; the bed the old channel ate into the feet; cracks, breaks and the stripes the water drew. Narseh's text stands on the new stone.
- **In 270 the rock is still bare:** Bahram I reigned 273-276. The face there is a guess. As it was cut the relief can be seen alone in the part viewer (`gorge/relief-5-cut.js`).
- **Not a box any more** (`gorge/relief-5-rock.js`, new): a brow more than a metre deep that steps up round the globe, the heavy pier at the left with the channel's bed running on under it, the almost flush right side, the great crack beside it, the pale slope below, tufts on the ledges.
- **Measured:** the wall's plane from one photo, nine more bent onto it (5-26 mm apart). 26 new photos with their pages, among them 24 megapixels in side light, side views and two slides of 1967 with the channel still there. 9.40 m broad gives 4.8-4.9 m high; 4.90 and 5.04 are published.
- **Read:** report I pp. 76-79; Callieri 2020 and Herrmann/Curtis 2002 on this relief.
- **Different this time:** (1) Bodies as skins blown up inside their outlines (`mass.py`, Poisson's equation), as the shared library's level faces with round shoulders made biscuits of a relief 30 cm deep. (2) Folds that thin out at their ends. (3) Pictures bent round rock sheets turned to fur again; the shared rock's fine tile laid on from three sides, read at four sizes, plus shade from the sheet's own hollows, ended that. (4) `rockPiece('cliff')` was tried for the bare face of 270 and taken out: it leans back 4 m into the hill and knows no bounced light, so it came out nearly black.
- **Shared code of the scene touched:** `rock-sheet.js` (option `skin`), `drawn-stone.js` (option `rake`: light lower along the wall), `plan.js` (the drawn sheet's size), `cliff.js` and `index.js` (relief V's place closed in 270). Reliefs I and IV do not use the new options.
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1551-opus-before.md`; after `-1630-`, `-1641-`, `-1658-`, `-1705-`, `-1724-` and, at the end, `2026-12-24-1728-opus-after.md`. Realism/accuracy before → end: relief V 3/2 → 5/5.5, in 270 4/4 → 4.5/5; whole 5.5/5.5 → 6/6, in 270 4.5/5 → 5/5.5. Steps today 5/6, 5.5/6, 5/5.5, 5/5.5, 5/5.5; in 270 5/5, 4.5/5.5, 4/5, 4.5/5, 4/5. **The first two versions scored as high as or higher than the last:** the later rounds (heads, light, softer joins, rock) do not show in the numbers.
- **Checked:** day, night, 270, phone, map jumps to all reliefs in both states (14 of 14), part viewer: console clean.
- **GPU** 2560x1600, least of 40, new / old: front today 11.6-12.5 / 10.7-10.8 ms, before the king 11.1 / 9.4-9.5; 270 7.3 / 7.2; opening view 13.2-13.5 / 13.1-13.6. Over the 6 ms target today, as before; start-up 3.9-4.4 s, 2.5-2.6 s in 270, over 1.5 s as before. The near picture (2.3 MB) is fetched within 26 m only.
- **Still missing, worst first:** one continuous worn surface instead of padded pieces, above all mantles and trousers; the king's bent arm and hand; hard, fractured, grey and ochre rock that meets the cliff without cut edges; the dead man growing out of the ledge.

## 2026-12-24: Relief IV, Bahram II and the envoys (relief-4, pass 1)
- **Relief IV, today** (`gorge/relief-4.js`, `reliefs/drawn/relief_4.py`): the blank panel is carved. Bahram II on horseback with winged crown, ball of hair, ribbons, mantle, pearls and three arrows; his horse with plaited tail, tassel, quiver and one leg raised; the officer with both hands on his sword; three men in bound headcloths with two horses, behind them three men and two dromedaries. The bed of the old water channel runs through the middle; holes, cracks, the mended tassel, lichen and the white, violet and orange runs are drawn where the photos have them.
- **In 270 the rock is still bare:** Bahram II reigned from 274 or 276. The face has a shape of its own now (`uncut()` in the same file), after what stands beside the field; it is a guess. The map says "still uncut" there, for reliefs V and VI too. The relief as it was cut can be seen alone in the part viewer (`gorge/relief-4-cut.js`).
- **Not a box any more** (`gorge/relief-4-rock.js`, new): slanting edge over the king's back, brow over the envoys, pier and nose of rock at the left, ledge and leaning slab below.
- **Measured:** 21 photos matched, ten of them with the lens length written in the file; thirteen bent onto one another, mostly 12-20 mm apart. 18 new photos, among them one of 1877 with the channel taken down. Breadth 7.45 m as published; for the height we get 3.6 m, 3.40 m is published and kept.
- **Read:** report I pp. 73-75, Sarfaraz's guide pp. 18-20, Callieri 2020 and Herrmann/Curtis 2002 on this relief (LIBRARY.md).
- **Different this time:** a carving 20 cm deep seen from many sides cannot be laid flat by one plane: photos matched with a wide tolerance, then bent with a cubic onto one of them, agree four times better. Colours: the measured one alone made the stripes dull, half measured and half read by eye is nearer. The channel as a hole of its own depth looked like a black slot; wearing carving and ground down together looks like water. Rock: pictures laid by the sheet's true length, and once more by the place in the world where it is steep, end most of the "fur"; a limestone without beds (`limestone.js`) reads better than the broken beds of relief I.
- **Shared code of the scene touched:** `cliff.js` leaves relief IV's place calm and closed in 270; `drawn-stone.js` knows the side the morning light comes from; the rock and baking steps of `build.py` moved to `stone.py` (relief I's files unchanged, a test bake of it runs).
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1403-opus-before.md`; after `2026-12-24-1508-opus-after.md`, `2026-12-24-1520-opus-after.md`, `2026-12-24-1529-opus-after.md`; at the end `2026-12-24-1538-opus-after.md`. Realism/accuracy before → end: relief IV 3/2.5 → 6/6.5 (steps 5/6, 5.5/6.5, 6/6), in 270 3.5/5 → 5/5.5 (steps 4/5, 4.5/5.5, 4/5); whole 5.5/6 → 5.5/6, in 270 4.5/5 → 5/5. After that last review only a gap to the sky over the king's crown, which it had found, was closed; looked at in new frames, not scored again.
- **Checked:** day, night, 270, phone, map jumps to reliefs I-IV and the uncut rock in both states, part viewer: console clean.
- **GPU** 2560x1600, least of 40, new / old: before the relief today 11.3-12.0 / 12.1-12.9 ms, before the king 12.4-12.6 / 10.7-11.0; 270 6.7-7.0 / 6.9-7.4. Still over the 6 ms target today, as the gorge was; start-up 4.3-4.5 s today, 2.7-2.8 s in 270, over 1.5 s as before. The near picture (2 MB) is fetched within 26 m only; far picture (0.24 MB) and limestone (0.7 MB) come with the gorge.
- **Still missing, worst first:** hard broken rock with a heavy overhang round the panel (ours is rounded, with hair-like creases); flatter, crisper figures, the king's face and forearm and his horse's head first; the channel's edge, now an even strip of pits.

## 2026-12-24: Relief I, the investiture of Shapur I (relief-1, pass 1)
- **Relief I, today** (`gorge/relief-1.js`, `reliefs/drawn/`): the blank panel is carved. What still stands of it: Ahura Mazda's horse with trousers, straps, chain and tassel; Philip the Arab on one knee with both arms held out, sword and mantle; the king's horse's legs, the hem and ribbons of the king's dress; Ahriman and Gordian III lying under the hooves; bits of the god's horse's muzzle and of the king's mantle in the broken rock above. Holes, long cracks, lichen and stains are drawn where the photos have them.
- **The same in 270:** the whole scene, with both riders, the ribboned ring between them, crowns, mantles and the forelegs both horses raise. The lost upper half follows relief V, the same scene a generation later, scaled until horses, straps and muzzle met what stands here; the raised forelegs follow the drawing of 1841. Faces, folds and the ring's exact place are assumed; no colour, as no source for paint was found.
- **Measured:** nine photos matched onto one another and the panel's plane solved from them (NOTES.md, "Relief I"). The panel is 5.7 m high, not 5.5; depths after the first excavator: lying men 62 cm, Philip 33, riders 28.
- **Rock round it** (`gorge/relief-1-rock.js`, new): brow, a leaning pier at the left, the right edge and the ledge, all of the panel's own bedded limestone instead of a clean box.
- **Map and visitor page:** relief I is marked as built and can be jumped to; `about.js` says what is measured and what is assumed.
- **Found on the way:** a photo that its page calls the first relief of Shapur I shows relief V. User names in machine paths taken out of older briefs.
- **Different this time:** first use of the shared relief library (`src/lib/relief/`) in a scene: figures as named lines with heights, one measured colour a line. Three things it needed here: broken beds of rock by rule where nothing is carved; sides eased to a bevel, as a height sheet frays on upright edges; a calm mean of the pictures on steep sides instead of their streaks. A net of fine cracks over the rock made it look like wrinkled paper and cost half a point: a few long ones are better.
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1220-opus-before.md`; after `2026-12-24-1304-opus-after.md`, `2026-12-24-1321-opus-after.md`, `2026-12-24-1337-opus-after.md`; at the end `2026-12-24-1352-opus-after.md`. Realism/accuracy before → end: relief I 3/2 → 5.5/6, in 270 2.5/1 → 5/5.5; whole 5/6 → 5.5/6, in 270 4.5/5 unchanged. The first version already had these scores; the two between were lower (5/6 and 5/5; 270 4.5/5.5 and 5/5), so the three rounds of mending show in the pictures but not in the numbers.
- **Checked:** day and night today, day in 270, phone, map jumps to reliefs I and II in both states, the part viewer: console clean. The cave's page opens clean by day and night.
- **GPU** 2560x1600, least of 40, new / old, on a busy machine: before the relief today 11.9-18.6 / 11.9-15.8 ms, close by 12.0-17.6 / 10.3-13.8; 270 12.0-22.9 / 13.8-15.9 and 12.1-21.3 / 12.2-13.8. Over the 6 ms target, as the gorge was; start-up 3.2-5.6 s, over 1.5 s. The near pictures (2.2 MB today, 1.2 MB in 270) are fetched within 26 m only; the rock's sheet (0.7 MB) and the far pictures (0.2 MB) come with the gorge.
- **Still missing, worst first:** real roundness of horses, thighs and arms; the tassel's rows of curls (ours reads as a masked face); harder, broken rock round the panel with an uneven overhang; in 270 the faces and flowing mantles.

## 2026-12-24: The congregational mosque, the bath of eight-sided rooms, the four arches (mosque-and-fires, pass 1)
- **Mosque, today** (`west/mosque-walls.js`, `mosque-piers.js`): built whole from the heritage base's measured sheets, laid on the satellite picture to under a metre. Outer walls with the broken outline of the drawn faces, up to 7.6 m high; 76 piers, round, long and square, each at its place and size; the mihrab's stepped niche in its round tower; the rooms at both ends and outside the N and E corners; a pit dug to the foot of the N tower; three doorways walled up long ago; the pier with big dressed blocks that still stands 4.4 m high; fallen drums; the undug earth in the court's SE half. One walks in from the NE and up to the mihrab.
- **Bath** (`west/bath.js`): four eight-sided rooms with their round-headed niches after the plan and photo of 1931, three of them dug out, the E one full of rubble, which is the way down. Its side is taken as 11.2 m, not 18.5 (NOTES.md says why).
- **Four arches, "fire temple"** (`west/fire-temple.js`): today the N corner with two arches, as a photo of 1931 and the satellite picture show it. In 270 the whole building, with squinches, dome, paving and a stepped altar with a night fire: all of that assumed. The survey of 1931 thought it rather late Sasanian; the map and the visitor page say so.
- **Ground:** three fine patches (`west/ground.js`), grass in the court, trees one by one off the satellite picture, the track past the bath to the mosque. The river bank's walking floor now reaches the whole SW.
- **Whole field:** the dark and pale dots that stand for far bushes no longer lie on the ground like discs when seen from above.
- **Shared inside Bishapur:** `neighbours/stonework.js` has new options: mortar brought forward between the stones (`bed`), a core cut exactly along an arch (`open`), a core kept below the last course (`drop`). Its old callers are unchanged.
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1125-opus-before.md`, after `reviews/2026-12-24-1133-opus-after.md`, `2026-12-24-1141-opus-after.md`, `2026-12-24-1146-opus-after.md`, at the end `2026-12-24-1204-opus-after.md`. Realism/accuracy before → end: mosque 0/0 → 5.5/6.5; bath 0/0 → 4.5/5.5; four arches 0/0 → 5.5/6, in 270 0/0 → 5/5; whole 5/6 → 5.5/6, in 270 4.5/5 unchanged. The four rounds after the first changed little in the scores. After the last review only the ground's slopes at the mosque's walls and the redrawing of shadows changed.
- **Different this time:** the outer walls come from the shared wall library (`src/lib/walls.js`), whose stone was read off a wall of this town, lit with our ground light.
- **Checked:** 14 of 15 map jumps today and 8 of 8 in 270 land where they should (the bath by the columns, an older part, one metre off); walks through gate, hall, mihrab, court, a room, both arches and down into the bath; console clean day and night, both states, phone, dpr 1, the cave's page. The mosque's piers stand 1 to 2 s after a jump there; its walls follow one by one, all within some 15 to 25 s.
- **GPU** 2560x1600, least of 40, new / old: mosque's hall 10.7-12.6 / 9.2-10, under the high wall 13.7 / 7.5, arches 9.8-10.1 / 8.2-8.9 (old: empty field there), opening view as before (13.8-17.5 / 16.6-18.3). Over the 6 ms target, as the whole scene is; start-up 3-5.5 s.
- **Still missing:** the walled ground round the mosque, the earth-filled rooms in its NE half in detail, plaster in the bath, a photo later than 1931 of bath and arches; the modern building near the arches is on the map only.

## 2026-12-24: The bridges, the lone tower and the E gate (bridges, pass 1)
- **Ancient bridge, "pol-e Gabri", today** (`bridges/gabri-ruin.js`): the two abutments at the end of the main street, laid stone by stone after the four photos in the first dig report, the far one with the little vaulted room open in its face, bushes at their feet, the ramps' heaps behind them. Nothing in the middle: a report of 2026 says no trace is left. One can stand on top, where the man on the photo stands.
- **The same in 270** (`bridges/rubble-bridge.js`): two arches on a middle pier, as the dig report infers, paved, one walks out through the gate and over it to the far bank. The bridge gate now faces it. Assumed: the arches' curve, all heights, cutwaters, parapets, paving, ramps.
- **Great bridge at the gorge's mouth, 270:** only clamped blocks from the river bed are known of it. Same builder, four arches on piers of dressed blocks; its form is wholly assumed and the map says so.
- **Today's road bridge** (`bridges/road-bridge.js`): steel girders with stiffeners instead of a concrete slab (a published photo shows them), at its true place, with kerbs, rails, wing walls and the walls along the river; the Kazerun road moved up to 3 m to its true line, with verges and lines. It is seen from the palace side now, not only from inside the gorge.
- **River at the gorge's mouth:** its bed was drowned in earth for 150 m; it runs through now, with reeds, stones, willow and tamarisk (`bridges/mouth-bank.js`).
- **E of the town** (`bridges/east.js`): the lone tower's stump across the road, the mound of the E gate. In 270 the town wall passes the tower where it really stands, and a wall with the E gate joins fortress and town (proposed by P1, not dug).
- **All gates of 270** have a ring of dressed stones round a rounder arch; the courses of the 270 wall run level from facet to facet. The dark discs under the bushes fade when seen from high up.
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-1001-opus-before.md`, after `reviews/2026-12-24-1042-opus-after.md`, at the end `reviews/2026-12-24-1059-opus-after.md`. Realism/accuracy before → end: ancient bridge 4/2 → 5.5/6, in 270 4/1.5 → 6/5; gorge bridge 2.5/1 → 5.5/6, in 270 2.5/4 → 5.5/4; E tower and gate 4/3 → 4.5/4.5, in 270 4.5/3 → 4/4; whole 5.5/6 and 5/5, unchanged. The E gate and tower of 270 lost half a point in realism. After the last review only the courses of the 270 wall and the walking test on the gate's mound changed.
- **Checked:** walked over both bridges of 270, the road bridge, both abutments' heaps, the E gate and its mound; map jumps to 17 and 16 places near by; console clean day and night in both states, phone, the cave's page. Opening view as before.
- **GPU** at 2560x1600, least of 40, new / old: opening view (twelve rounds in turn) 13.1-18.6 / 13.1-20.3 ms, in 270 13.3-25.2 / 13.0-20.8; by the ancient bridge 7.8-12.9 / 8.5-8.7; by the road bridge 11.7-25 / 5-11.2 (the gorge itself is drawn there now, before it was missing). Over the 6 ms target; start-up 2.6-5.1 s, over 1.5 s.
- **Left, worst first:** the wall of 270 by the lone tower is one repeated picture of stones; the ruin's stones too clean and even, without lime, damp or erosion; the E gate too little like the plan's outline with projecting corners; the river a flat sheet with a ruled edge; bushes with large hard leaves; the pits W of the road (part walls-and-digs).

## 2026-12-24: The crag under the fortress, the hall of mosaics in 270, the temple's stone near by (corrections, pass 2)
- **Crag under Qal'eh Dokhtar** (`gorge/crag.js`, new): the river face of the hill was drawn out into upright streaks. It has a mesh of its own now: thick and thin beds dipping some 11 degrees to the W, hollows under them, ledges, joints, slopes of earth and fallen stone between; bushes and stones lie on it. The same rock in both states. Which bed stands where is ours. The W slope wears a carpet of fallen stone today (`landscape.js`). The bush that hung before relief I's blank panel stands on the ledge above it.
- **Mosaic iwan in 270:** bands of Greek key round the niches, a vine frieze, a cavetto cornice and five niches in the back wall (`palace/iwan-stucco.js`, new), a floor of cut and polished stone, larger mosaic figures, oil lamps by night, a round vault. Of the first hall's own wall ornament nothing was found; the forms are those the excavator reports from the cruciform hall next door, their places assumed. The palace's flat roofs are earth, not white plaster.
- **Temple:** its own stone (`temple/stone.js`, new), laid on along the walls: furrows, pits, ochre and pink blocks; tighter lower courses; joints in the door frames; one climbing vault over the stair instead of stepped rings; caper hanging from the joints instead of balls. **270:** the basin and the great jar at the W corner (`temple/basin.js`, new; size and form assumed). Swept earth round palace and temple instead of wild grass.
- **Fortress in 270:** walls of even masonry, without the blurred plaster patches. The map's jump to the cut behind the fortress landed 20 m off: mended.
- **Done differently:** the face of a slope is sampled along its own length, not along the ground, so steep rock gets as many points as flat; and a stone picture laid on from three sides goes by the face's own normal, turned with the building, not by the smoothed one. Both ended the streaks.
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-0911-opus-before.md`, after `reviews/2026-12-24-0936-opus-after.md`, at the end `reviews/2026-12-24-0945-opus-after.md`. Realism/accuracy before → end: temple 6/6.5 → 5.5/7, in 270 5/5.5 → 4.5/6; iwan 6/6.5 → 5.5/6, in 270 4/4 → 4.5/5; fortress 5/5.5 → 5/6, in 270 4.5/5.5 → 4.5/5.5; whole 6/6.5 → 5.5/6, in 270 5/5.5 → 4.5/5. The iwan of today and the opening view, which this pass hardly touched, also lost half a point, so differences of that size say little. The reviewers again ask for open bays in the iwan's back wall in 270; the dig report puts them after Shapur I (NOTES.md), so it stays closed.
- **Checked:** day and night in both states, phone, dpr 1, the cave's page: console clean; temple walked in both states, fortress today; map jumps to temple, iwan and fortress. GPU at 2560x1600, least of 40, two rounds, new / old: today, opening view 15.1-18.8 / 14.8-15.4 ms, fortress near by 12.9-13.8 / 12.0-13.3, temple court 10.7-11.1 / 9.8-10.3, iwan 14.1-15.0 / 14.0-15.6; 270, opening view 13.1-13.2 / 13.0-14.1, iwan 6.0 / 5.4-5.5, temple court 9.3-9.4 / 8.1-8.2, gorge side 20.7-20.9 / 19.1-19.5. Still far over the 6 ms target; start-up 2.6-4.3 s, over 1.5 s.
- **Townsfolk of 270:** caps, belts and loads looked at twelve seconds after opening, near and far: all sit on their wearers (`townsfolk.js` uses the people library's `onMove`).
- **After the last review** only the iwan's lamp stands moved, from the mosaic to the black kerb, and the texts changed.
- **Left:** fortress walls near by are a stone picture on soft shapes, without ragged edges (q02, f248); the wedge stones and the gap over the temple's lintels hardly show (b088); the mosaic's heads and figures too alike; the summit too thin from the NE (p1-fig8); straight seams of the hill's ground from above; E of the crag the old streaked rock goes on; the terraces of 270 empty; the underground room by the iwan; the columns' steps and pedestals, the arch N of the rampart, the moat, relief II's depth, the cave's cisterns (parts of their own).

## 2026-12-24: The temple and the mosaic iwan after the measured drawings (corrections, pass 1)
- **Temple of Anahita, rebuilt** (`temple/`, `sculta/gen-temple.mjs`) after the heritage base's plans, sections and elevations of 2017: the stepped wall with the bulls stands on the north-west, opposite the stair (it was on the south-west); walls solid, 2.41 m; each wall's top as drawn; vaulted passages under the ground outside the walls, with the water tunnel and the small rooms at the N and W corners; one stair of 25 steps on the middle of the SE side; doors 1.58 x 3.23 m with mitred frames; ledge 1.39 m wide; level ground outside instead of a pit. It has a floor of its own in explore mode ("court").
- **270:** walls whole, 13.7 m high, four kneeling bulls each on the NW and SE walls, an awning as wide as the ledge on them (the excavator's view of 1938; others roof the court with beams, nothing is proved).
- **Mosaic iwan in 270:** the later piers, passage and doors are gone. Shapur's hall has the outline the mosaics give: 18 m deep, closed at the back, stepped niches along both sides; mosaic band with heads and figures in our own plain drawing. Assumed: vault, seventh niche, side halls, slab pattern.
- **Fortress, rebuilt after the survey of March 1962** (`fortress/plan.js`, `survey.js`, new): the plan laid on the satellite picture with 28 control points, left-over errors under 1.7 m; the hill's relief from its contours, so the crest is 5-10 m higher than the 30 m data had it (75 m; the citadel's highest wall 87 m). New: three terraces with walls 3-5 m high, a citadel with four round towers, a high wall and a court, three walls down to the river, one down the S slope, one on the W slope, the square building. Today long stretches of the terrace walls are fallen banks, and one can climb from the W foot through all three terraces to the citadel's court. The two long lines on the NW slope are ribs of natural rock, made of slabs, in both states. Thirteen house outlines of the older small plan are gone: they were these terrace walls and wings, misread.
- **270:** the same walls whole with parapets; heights assumed, no gate shown because none is known. The terrace walls are closed in this state, so one gets there by the map or by flying (climbing was tested today only).
- **Done differently:** instead of one straight fit of plan to picture (errors 3-9 m), a bending fit through many named points; the check on it was independent: the survey's contours of 10-35 m on the W slope then agreed with the elevation data within 0.4 m (medians).
- **Reviewed by** independent Opus reviewers: before `reviews/2026-12-24-0541-opus-before.md`, after the rebuilding `reviews/2026-12-24-0853-opus-after.md`, at the end `reviews/2026-12-24-0903-opus-after.md`. Realism/accuracy before → end: temple 5/5.5 → 5.5/6.5, in 270 4.5/5 → 4.5/5.5; iwan 5.5/6 → 6/6, in 270 3.5/4.5 → 3.5/4; fortress 5/5.5 → 5/5.5, in 270 4.5/4.5 → 4.5/5.5; whole 5.5/6 → 5.5/6, in 270 5/5 → 4.5/5. The iwan of 270 lost half a point because the reviewers hold it against plan III, which shows the later piers; the dig report puts those piers under Shapur II at the earliest, so its closed back wall stays.
- **Checked:** day and night in both states, desktop, phone, dpr 1: console clean; temple walked in both states, fortress today; map jumps to fortress, temple and iwan. GPU at 2560x1600, least of 40, two rounds each, new / old: today, opening view 14.5-20.4 / 16.3-19.4 ms, fortress near by 14.2-14.7 / 18.3-21.7, iwan 17.0-20.5 / 14.9-16.2; 270, opening view 13.3-19.2 / 14.1-17.5, fortress near by 7.8-8.1 / 8.7-9.0, iwan 5.9-6.3 / 5.7-6.3. (Measured before the last repairs, which were not timed.) Still far over the 6 ms target; start-up 2.7-5.4 s, over 1.5 s.
- **Left:** the cliff under the fortress (upright streaks instead of tilted beds, q03); the ruin's walls stand apart from the slope, too little fallen stone (q01, f248), the summit too thin from the NE (p1-fig8); straight seams of the hill's ground seen from above; the iwan of 270 almost bare; the temple's basin and jar, its door frames without joints, blocks all alike, smeared slabs at the stair, round caper bushes; the underground room by the iwan; the columns' steps, base and pedestals; the arch N of the rampart; the moat.

## 2026-12-24: The mountains' beds and the plain underfoot (plain-and-mountains, pass 1)
- **Before:** mountains like smooth clay, a blurred ground at the visitor's feet, tree crowns like slabs on sticks.
- **Mountains** (`mountains/`, new): both beside the gorge have their own heights every 24 m from SRTM, with the larger ravines deepened where the satellite picture shows them. On them the limestone beds, thick and thin, dip north and south of the gorge's fold; gullies, joints, rubble and shrubs follow. Worked out once on the graphics card (`relief.js`), drawn by `look.js`.
- **Plain** (`plain/`, new): bushes with real twigs close by and pictures of the same bushes farther off; turf, dry stalks, flowering weeds and stones in a circle of 31 m that goes with the visitor. The turf by the palace has tussocks and dry blades. Bushes and mountains are the same rock and growth in 270; the meadow is today's only.
- **Reviewed by:** an independent Opus reviewer, before `reviews/2026-12-23-2333-opus-before.md`, after `2026-12-24-0002`, `-0005`, `-0009` and, for the finished state, `-0522-opus-after.md`. Realism / accuracy: landscape 4/5, then 5/5.5, 5/6, 5/5.5, last 5.5/6; whole today 5/5.5, last 5.5/6; whole 270 4.5/5, last 5/5.5. The last review also saw the new writing on the columns.
- **Cost** (GPU, 2560x1600, least of 40, two runs, load average 27, new / old): opening view 15.4-20.5 / 22.3-25.0 ms, 270 13.2-13.5 / 13.9-19.4; in the field 13.2-18.5 / 9.7-12.8; at the gorge's mouth 19.2-19.4 / 14.8-14.9. Out in the field and at the gorge it is dearer, and everything is far over the 6 ms target. Start-up 4.9-5.4 / 4.4-6.4 s.
- **Checked:** day and night, today and 270, phone, dpr 1, the cave's page: console clean.
- **Left, worst first:** bushes of one kind with hard-edged leaves, in a dark band across the plain; the near ground still blurred between thin single blades, and the plain too flat (b085, b053); the fortress's hill smooth, with a straight seam where it meets the mountain; the right mountain's ledges too regular and bright (b023), the summit over the gorge stretched to a point.

## 2026-12-24: The cave's panels and the column's text after its first edition (inscriptions, pass 2)
- **Before:** the army's panel in the cave was blank, Shapur's panel had only its title, and the column's letters had never been compared with an edition; many Parthian ones were in pieces.
- **Cave:** both panels bear their whole text, officers' names included, and are cut into dressed rock with the crown in its niche (`places/shapur-cave/CHANGELOG.md`).
- **Column:** the text is composed anew in the order of the first edition (1936), each word at the photo's place, each letter fitted to its cuts; the letter forms are ours. Middle Persian lines 1-16 and Parthian 1-8 today. In 270 also Parthian 9, 11 and 12 as the edition gives them; line 10 is lost and left out.
- **270:** both shafts are single stones, as the report of 1936 says, no longer six drums. Broader cuts with a lit edge.
- **Reviewed by:** an independent Opus reviewer, before `reviews/2026-12-24-0405-opus-before.md`, after `...-0439-opus-after.md` and `...-0455-opus-after.md`. Realism / accuracy: cave inscriptions 4/3.5, then 5/6.5 twice; column today 6/6.5 three times; column 270 5.5/6, 5.5/6, 5/6 (the bare one-stone shaft looks like plastic); whole today 5.5/6 throughout, 270 5/5, 5/5.5, 5/5. The second round gave no higher score.
- **Blind readers** of the cave's drawings: 15-20 % and 60-65 %, after mending some 40 % and 70 % (two different readers).
- **Cost** (GPU, 2560x1600, least of 40, busy computer, old / new): army's panel 3.1-3.4 / 4.0-4.2 ms, Shapur's panel 2.5 / 3.4-3.5 ms, the cave's opening view 5.2-5.8 / 5.3-5.4 ms. The columns were not measured against the version before this pass.
- **Left, worst first:** 1. the cave's rock round the panels is a soft speckle with seams and the dressed edge looks like torn paper; 2. small words of both panels; 3. the Parthian hand is too upright and loosely set, and the inscribed shaft below the mortar is far too whole.

## 2026-12-24: The official sources found and gone through (sources, pass 1)
Papers and the site map only; no model was changed. No picture review and no scores this time, as there is nothing new to see from this part.
- **Found open after all:** UNESCO's file (through archived copies), above all its **maps volume with the heritage base's own measured drawings** of temple, palace, rampart, arch, madrasa, columns' quarter and great mosque; the first dig report and first edition of the column's text of 1936; the second report of 1938; the survey of 1931; the fortress survey of 1962 with a profile; the base's own website in the web archive; Encyclopaedia Iranica; a thesis of 2024; a review of the report on the Islamic town; a measured section of Shapur Cave.
- **Where it is:** SOURCES.md, new table "Official sources" and 97 new rows; NOTES.md, "What the official drawings say", with the scene's own numbers beside them.
- **Found wrong in the scene, not yet mended** (list in README.md, "Known gaps"; also told on the visitor page): the temple's gable stands on the wrong side, its walls and corridors are wrongly laid out; in 270 the mosaic iwan has four piers built long after; the columns' shafts were single stones; the eight-pier building was a gateway or triumphal arch; relief II is too deep; the moat too shallow.
- **Our own notes corrected:** the writing by the horse's head on relief II is late Sasanian, not modern; relief depths are published; a standard bearer on relief VI is noted; the round spring basin has a measured drawing.
- **Islamic period:** the study is brought up to date. The great mosque's plan is now sure; the decision against a third state stands.
- **Map:** Qal'eh Pesar and the spring at the fortress's foot added, not built; the block building renamed.
- **Still closed:** the later excavators' congress papers and mosque reports, the corpus of 1978, the reliefs' publication, the book on the statue, the article on the arch: rows for `docs/CLOSED-SOURCES.md` are with the orchestrator.
- **Not gone through yet:** the chapters on mosaics and stuccoes in report II, the relief descriptions of report I in full, the photos on the base's site, the annexes' repair lists.
- **Goes live with this entry, from the unfinished pass on the plain and mountains:** `mountains/` (rock beds, ravines and shrubs on both mountains), `plain/` (stones, shrubs and meadow round the visitor) and changes in `landscape.js`, `site.js`, `side.js`, `palace/turf.js`. That pass had finished its work and stopped at an account limit before writing it up; its own entry, reviews and after-scores are above. Checked here: builds, opens day and night, console clean.

## 2026-12-23: The writing on the column, on relief V and in the cave (inscriptions, pass 1)
- **Before:** the shafts were bare, relief V had no text, and the cave's three panels bore made-up strokes that spelt nothing.
- **Column:** Apasay's inscription of AD 266 stands on the north-east shaft, on the side towards the statue's place: Middle Persian (lines 1-13, 15, 16 and a few strokes of 14) and Parthian under it (lines 1-8). 768 strokes noted by eye over an unrolled photo, moved onto the middle of the cuts, cut into the shaft's own stone. No font.
- **The shaft round it:** square socket, long crack, grey mortar with its tongue, lower hole and drum joints are where the photos show them; the shaft is straighter and calmer. A pale cone inside every open-jointed shaft, seen through the holes, is gone (a joint's middle point stood at the wrong height).
- **Relief V:** Narseh's text, lines 2-11 as far as the one sharp photo shows them, today only. The relief itself is still a blank panel.
- **Cave:** the false strokes are gone. The second panel has its title, drawn by hand after the photo, its ruling, true proportions and water stains; its twelve lines are blank for now. The army's panel names officers and stays without text. Panel two no longer sinks into the wall.
- **270:** the same letters, sharp, without crack and mortar. Letters lost today are not filled in: the published reading at hand gives their sense, not their spelling.
- **New files:** `letters/strokes.js` (cuts strokes into any stone of the scene), `shapur-text.js`, `narseh-text.js`, `column-strokes.js`, `narseh-strokes.js`; in the cave `panel-title.js`. 14 photos added to SOURCES.md; the table of all texts and how they were checked is in NOTES.md, "Inscriptions".
- **Checks:** 87-95 % of our strokes lie within 2 mm of a dark cut of the photo; the numerals 58 and 24 agree with the published date. Blind readers could not read the column's letters, from our drawing or from the photo itself, so a letter-by-letter comparison with a scholarly edition is still owed.
- **Reviewed by:** an independent Opus reviewer, before `reviews/2026-12-23-2308-opus-before.md`, after `...-2312-opus-after.md` and `...-2315-opus-after.md`. Realism / accuracy: inscriptions today 5/2 to 6/6, 270 4/2 to 5/5; cave inscriptions 3.5/3 to 4/3.5; whole today 5.5/5.5 to 5.5/6, 270 5/5 unchanged. The second round (calmer shaft, crack, tongue, stains) gave no higher score. After it the cuts were made a little broader and the mortar less blue at night: not reviewed again.
- **Frame time** (GPU, 2560x1600, least of 40, busy computer, new / old): at the column 5.3-5.5 / 5.1-6.1 ms, opening view 15.0-19.3 / 15.3-21.0 ms, gorge 12.4-12.9 / 12.3-17.0 ms: no clear difference; the opening view is far over the 6 ms target as before. Start-up 5.4-6.7 / 4.1-5.6 s.
- **Left, worst first:** the twelve lines of the cave's second panel; the panels still sit on the rock instead of in a cut recess; many letters of the lower Parthian lines are in pieces, and line 14, Parthian 9-12 and Narseh's line 1 are missing.

## 2026-12-23: The valley up to Shapur Cave at its true layout (valley, pass 1)
- **Before:** orchards, fields and houses were strewn by rule, the villages were blank boxes, the trees lumps on sticks, the mountain a smooth slope.
- **Layout:** read off the satellite picture by script and by hand: orchards, fields and lanes, five villages, 13 619 single trees on the slopes, the river's gravel bed, the foot and edge of the cliffs (NOTES.md, "The valley floor", with what is measured and what is assumed).
- **New:** folder `src/scenes/bishapur/valley/`: an escarpment 2.2 km long with clefts and beds; orchard trees with real branches and leaves near by and pictures of the same trees farther off; shrub trees and green brooms; boulders and scree in the gullies and stone banks along the lanes; houses with yards, windows, roofs, tanks and lamps; a shader for earth, limestone, fields and gravel. Road and river have new surfaces, the stair's landings are paved, and the cave's mouth is dark from afar. `world/verge.js` is gone.
- **270:** the same land without villages, orchards, lanes and road; a few fields by the water, assumed.
- **Also mended:** the bank at (1396,-290) is clear, so the view up the valley is open, and the gorge's orange trees have smaller leaves. The map jump `fort-climb-1` was tried again in 270: it lands on the ground. The way to the cave's stair now goes past the houses without a stop.
- **Map:** cliffs, orchards and all five villages are on it and can be visited; villages as "only the outside".
- **Reviewed by:** an independent Opus reviewer, before `reviews/2026-12-23-2126-opus-before.md`, after `...-2153-opus-after.md` and `...-2205-opus-after.md`. Realism / accuracy: valley today 3.5/4 before, 5/5 after the first round, 4.5/5 after the second; 270 4/4, then 4.5/4.5 twice; whole today 6/5.5, 6/6, 6/5.5; whole 270 5/5 throughout. The second round (stones, slope pattern, tint round the cave, shrubs) brought no higher score. After it only the tint of the slope round the cave and of the bank at its mouth was mended, not reviewed again.
- **Checked:** the whole way from relief II to the cisterns (7.9 km) by explore mode's rules without a stop, both states; all 153 map jumps today from the cave's address (one, the postern, landed 5 m off in that long run and right when tried alone), four in the valley and gorge in 270; switching between the two states in cave, gorge and valley; phone, dpr 1, night; console clean.
- **Cost:** the valley's views take 1.5-4 ms more than before (README.md, "Frame time"), still over the 6 ms target; the opening view is unchanged.
- **Left:** 1. the escarpment is too low and too evenly layered beside mountain-from-below; 2. the slope needs angular rubble of every size and beds breaking through; 3. villages and road from near: nothing inside the houses, no life, smeared asphalt.

## 2026-12-23: The town of the Islamic period: studied, not built (islamic-era, pass 1)
Documents only; nothing in the scene itself changed.
- **Question:** is there enough evidence for a third state beside today and 270? **Answer: not enough** ([ISLAMIC-ERA.md](ISLAMIC-ERA.md)).
- **Known:** an eyewitness of about AD 985, and plans of the rooms and bath round the columns, of the madrasa's outline and of the great building in the south.
- **Not known:** how high the houses were and how they were roofed, and which rooms by the columns belong to that time (dated from the 9th to the 14th c.). Counted by rays, the opening view would show 17-27 % roofs concluded by us and 20-31 % houses made up; the only sure buildings in it are the two columns, 2-3 %.
- **Found on the way, for today's ruin:** a survey plan of the whole town of 1936 with its streets and visible walls, laid on the satellite picture; the pier hall of the great building measured (ten rows of round piers, a middle space 13.4 m wide); a photo of the houses that once stood against the columns' shafts. Numbers in NOTES.md, "The Islamic period".
- **Visitor page:** says in Persian and English why there is no such state.
- **Checked by:** an independent Opus reader who got the text without a verdict, `reviews/2026-12-23-2101-opus-check-islamic-era.md`: ten corrections, all worked in, and the same verdict. No picture review and no scores this time, as no picture changed.
- **Left:** the later excavator's printed report (1378-79) could turn the decision; it is in libraries only. UNESCO's file and a thesis of 2024 could not be read automatically.

## 2026-12-23: Round the columns: true masonry today, a street crossing in 270 (columns-surroundings, pass 2)
**Today**
- **Walls:** one pebble pattern on every wall gave way to two kinds of masonry, side by side as on the photos: split stones in rough courses with deep joints, and the bare core of small stones in brown gypsum where the face has gone (b023, b041, b049, b070). Broken tops and ends, single stones standing out, heaps of fallen stone at the foot.
- **Ground:** the court is trodden earth and grit with patches of low grass, none on the way people walk (b023), instead of a smooth grey floor; the field about it is rubble with grass between; the cut sides of the digs show earth full of stones.
- **Bath:** its two rooms are now hollows in one mass of rubble, earth and turf; the niches have true pointed heads; the doors between the rooms have proper sides.
**270 (what stood there is not known)**
- **Checked:** the rooms seen today rightly do not stand in 270: they are Islamic and on average 2 m higher (P1 p. 120, P2 plan 9 and fig. 20). That the ground was empty then is not known. No source gives its size; looked again in P1, P2 and on the web.
- **The street to the bridge** lies on its true line: one straight line on the satellite picture for 700 m, 2 degrees off the grid, drawn on plan 9 too. It had stood 5 m off at the columns and up to 26 m off at the bridge gate.
- **The open ground** is a bay of 48 x 18.5 m beside the crossing (before: 57 x 53 m), with worn ways, wheel ruts, the streets' edges and foot ways. Size, well, animals and people are assumed, and the map and the page say so in Persian and English.
- **Map:** the entry of the open ground and those of today's rooms tell which is of Shapur's time and which is later.
- **Townsfolk:** skins `softened`: compared in sun and shade with the ones before, less orange; kept. Hair, caps, belts and loads go along with whoever is stepped aside since join pass 1.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-1931-opus-before.md`, `-1943-opus-after.md`, `-1957-opus-after.md`. Realism/accuracy: today 5/5.5, then 5.5/6, **5.5/6**; 270 4.5/5, then 5/5, **5/5.5**; bath 4/4.5, then 4/5, **4.5/5**; whole today 5/5.5 to **5.5/6**, whole 270 4/5 to **5/5.5**. Half a point is within the noise of these reviews.
- **Changed after the last review, seen by the builder only:** the clay pipes sit deeper, no flowers on the bath's floor, lighter loose stones, the door between the bath's two back rooms open to the walker again.
- **Tested:** 54 of 54 map jumps round the columns today (270: before the last round), 107 built places on the map stood on without a jump (one, the bath's first room, too tight to stand on its exact spot, but the jump lands); both main streets of 270 free on foot through the walked ground; switch of state, phone, dpr 1, night, part viewer: console clean. The jumps in the gorge and on the river bank were not run again.
- **Frame time:** some 15-25 % dearer today than before on a busy computer, far over the 6 ms target as before (README).
- **Left, worst first:** the stones of the walls are drawn, not built, and still stretch on some slopes (b041, b106); the walls between the bath's rooms thin, no vaults, smoke outlet or leaning slabs (f280, sketch 1); the fronts round the open ground in 270 long and blank with one repeated niche. For the part column-base: shafts like bark, steps too high with gaping joints, the broken capital too narrow.

## 2026-12-23: One world with Shapur Cave (join, pass 1)
Bishapur, Tang-e Chogan and Shapur Cave were two scenes. They are now one world with two addresses: /bishapur/ opens on the columns, /shapur-cave/ before the statue.
- **On foot:** from the columns through the gorge, up the valley road, over the bridge, by the village and the footpath to the foot of the stair, up the 230 steps, past the statue into the dome hall and to the cisterns, and back, without changing page, today and in 270.
- **Fetched on approach:** each address opens with its own side only; the other comes when one goes towards it or jumps there on the map. A jump that has to wait shows a dim picture that says so.
- **Land:** the city's land and the cave's 30 m land meet in a strip 300 m wide past the last relief, with one height for the eye and the feet. The gaps in the mountain round the cave, seen from below and from the air, are closed.
- **New in the valley:** the road with its bridge, the dirt track, the river, boulders, shrubs and orchard trees round the visitor. In 270 a trodden way, a ford and a bank up to the mouth, all assumed.
- **One site map** for both addresses, all jumps both ways.
- **Flag:** the one on the mast at the cave's mouth is now the exact flag of the shared library; none in 270.
- **Switch today/270:** in the gorge, the valley or the cave the new state is shown only once what stands round the visitor is ready.
- **Older faults mended:** the spring of Sasan had a map kind that does not exist; hair, caps, belts and loads of the townsfolk of 270 go along when somebody is stepped out of a wall (373 pieces, none more than 6 cm off its wearer 11 s after opening).
- **Two rounds** of looks: the first gave the way itself, the second (rock beds, edges) half a point more.
- **Tested:** 148 map jumps today and 130 in 270 (one lands in the air: the climb to the fortress in 270, older); the whole way of 7.9 km in both states by explore mode's rules without a stop; the stair by keyboard; switches of state in cave, gorge and valley; console clean.
- **Start and frame** at the opening views, old and new measured in turn, least of three: city 3.5 / 3.5 s and 10.8 / 11.2 ms, city 270 2.5 / 2.3 s and 12.2 / 11.9 ms, cave 1.45 / 1.58 s and 4.5 / 4.6 ms, cave 270 1.43 / 1.51 s and 4.2 / 4.1 ms (busy computer).
- **Reviewed by:** independent Opus review before, `places/bishapur/reviews/2026-12-23-1735-opus-before.md`: join 3.5/3.5 in both states; after, `2026-12-23-1900-opus-after.md` (today 3.5/4, 270 4/4) and, once the valley's rock had beds and the edges of the cave's cliff ran out into the land, `2026-12-23-1935-opus-after.md`: **join today 4/4.5, 270 4.5/4.5**; whole city 6/6 and 5/5.5 (5.5/6 and 5/5 before), whole cave 5.5/6 and 5/5.5 (5.5/5.5 and 5/5).
- **Left:** the valley's mountains are 30 m data, their beds only drawn on, no true cliffs and too few boulders; the bush of large leaves in the river bed by relief VI hides the view up the valley; the village is plain boxes; one kind of orchard tree; the bridge's form is ours.

## 2026-12-23: Relief III of Tang-e Chogan, Shapur I's triumph in five rows (relief-3, pass 1)
The panel was an empty niche. It now carries the whole relief, in both states.
- **The hollow:** 21 photos joined into one 3D model gave its true curve: ~2.1 m deep and more pointed than a circle, where the scene had 1.25 m.
- **Figures:** five rows on that curve: 73 riders on the left; on the right some 40 men with tribute, a led horse, an elephant, lions and a chariot and pair; in the middle the king, Valerian, Gordian under the horse and Philip on his knee.
- **Today:** the bed of the old water channel, the breaks in the middle, cracks, pockets, lost faces, and the grey, orange, cream and black stains, each where the photos show it.
- **270:** the same carving whole, with the ledge and the heads of the lowest row that the channel took. No paint and no inscription, as no source was found.
- **Round it:** brow, side walls and the rock shelf at the foot.
- **Site map:** the relief is built and can be jumped to; the view before it looks up at it.
- Tested: 8 of 8 map jumps at the reliefs in both states, phone, dpr 1, night, part viewer; console clean. The other map jumps were not run again.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-1535-opus-before.md`, `-1639-opus-after.md` and `-1704-opus-after.md` (as it ships). Realism/accuracy: today 3.5/3, then 5.5/6, **5.5/6**; 270 3/2.5, then 4.5/5.5, **5/6**; whole today 5/5.5 and whole 270 4.5/5, unchanged.
- **Done differently:** photos joined into a 3D model instead of being flattened, as the face is hollow. Some 90 minutes of work; the first round brought nearly all of the gain, the second half a point in 270 only.
- **Left, worst first:** the figures round and toy-like, riders too much alike (w03, t07); the rock round it soft and flaky, without the sharp edge and straight side wall (b130, w08); cracks, holes and black runs look applied (b120, w04). Also: in 270 today's ragged shelf hides the lowest feet.
- **Guessed:** the winged child, the heads and chests of the lowest row on the right.
- **Found, not mended:** after switching today / complete in the gorge one sees the coarse far land from below for some seconds, until the gorge has loaded; older than this pass.
- **Not done:** the small fix owed to the townsfolk's caps and loads: `src/lib/people.js` has no `onMove` yet.
- **Frame time:** above the 6 ms target before the relief, as before (README).

## 2026-12-23: The page about this place (`about.js`)
Written for visitors in Persian and English: what the place is, each state shown, what rests on evidence, what is assumed, what is missing. It says plainly that the ruins round the columns are of the Islamic period and that what stood there in 270 is unknown.
Reviewed by the orchestrating session on desktop and phone width. Left: keep it true as parts are added.

## 2026-12-23: What is known of the ground round the columns (map and README)
The map entries and the README now say plainly, in Persian and English, that the walls seen there today are of the Islamic period and that what stood
there in 270 is unknown; the open square is an assumption. Nothing in the picture changed. Reviewed by the orchestrating session. Left: the ground of 270 should read as a crossing of streets.

## 2026-12-23: The madrasa, the arched postern, the block building and the laid-out blocks (palace-neighbours, pass 1)
Four things round the palace were missing or a mere gap in a wall.
- **Madrasa (today only):** on its true, slightly crooked outline: outer walls of laid rubble with four round corner buttresses, lime-coated stumps of the rooms, eight ribbed globe bases on arched plinths, flagstones, well hole, board. It is of Islamic times, so it is not in 270.
- **Postern:** the plain gap in the NE rampart is now an arched passage through a round tower, open behind the arch as on the satellite picture. In 270 the tower stands at the rampart's height, vaulted right through.
- **Block building** outside the rampart: eight piers in two rows of four, squared courses on some, field stones on others. In 270 the same piers whole.
- **Laid-out dressed blocks:** three groups at the places of the photos, four blocks with clamp slots; a shelf in the ground under the group N of the temple. The gravel before the museum and the visitors' paths follow the satellite picture.
- **At the feet:** soft shade and weeds, so that walls and blocks no longer hover.
- **Mended on the way:** switching today / complete could throw an error from the ground's shader, made late while the other state was being built. Found and mended after the last review; the pictures are the same.
- **Site map:** madrasa, its court, postern, block building and the three groups are built and can be jumped to; the museum stays "not built yet".
- Tested: on foot through both madrasa doors, the court, the postern and the lanes between the piers, in both states; the new map jumps (7 today, 2 in 270); phone, dpr 1, night, part viewer; console clean. All 35 map jumps between the palace and the rampart land right in both states; those farther off were not run again. Switch today / complete at three of the new spots keeps the place.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-1329-opus-before.md`, `-1410-`, `-1416-` and `-1427-opus-after.md` (as it ships). Realism/accuracy, before, then the three after: madrasa 3/1.5, 5.5/6.5, 5.5/6, **6/6.5**; postern today 3.5/2.5, 5/5.5, 5.5/5.5, **5.5/6**; block building today 0/0, 5/6, 5.5/5.5, **5/5.5**; laid-out blocks 0/0, 4.5/5.5, 5.5/5.5, **5.5/6**; postern 270 4.5/3.5, 4.5/5, 5/5, **5/5.5**; block building 270 0/0, 4/4.5, 4/4, **4/4.5**; whole today 5.5/6, last 5.5/6; whole 270 4.5/5, last 4.5/5.
- **Done differently:** two photos solved as cameras on the plan and the satellite picture gave the heights. The first round brought nearly all of the gain; the two mending rounds after it half a point here and there.
- **Left, worst first:** in 270 the piers are bare, flat-topped walls, as no source tells roof or use; the piers today too low and even from the museum side (b087); no mortar over the postern's stones and a flat dark texture on the rampart beside it (f006); the madrasa's low walls too smooth (f099); clamp slots hardly seen (f027). Not built: the double wall NE of the temple, the excavated house by the SE wall.
- **Guessed:** all heights of 270, which blocks have clamp slots, the globes' worn band (left plain).
- **Frame time:** opening view as before; near the new parts no difference that the load on the machine lets one measure (README).

## 2026-12-23: Relief II of Tang-e Chogan, Shapur I's triumph over Rome (relief-2, pass 1)
The panel was blank stone. It now carries the whole relief, in both states.
- **Figures:** the king on his horse, the fallen emperor under it, one kneeling, one held by the wrist, two courtiers, the winged child with a ring; two rows of riders on the left, five fields of foot soldiers on the right: 31 people and 13 horses at their measured places.
- **How:** 19 photos laid on one another by matched points and flattened onto the panel, so outlines are read off in metres; a script (`reliefs/sculpt/`) models them as a 5 mm height picture that gives form, slopes and shade. The other reliefs can use the same tools.
- **Today:** the crack, the holes, the water-worn lower left, worn feet, white, dark and rust runs, each where the photos show it.
- **270:** the same carving whole. No paint and no inscription, as no source was found.
- **Round it:** the hanging brow, the rock at the right end, the pale shelf and ground.
- **Site map:** the relief is built and can be jumped to; the place before it is no longer "not yet carved".
- **Mended on the way:** jagged outlines (steepness was taken per triangle, now per point), copies that were too alike, the king's head re-cut on two photos.
- Tested: 7 of 7 map jumps at the reliefs in both states, phone, dpr 1, night, part viewer; console clean. The other map jumps were not run again.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-1150-opus-before.md`, `-1245-`, `-1258-` and `-1310-opus-after.md`. Realism/accuracy: today 3/2.5, then 5.5/6, 5.5/6, **5.5/6**; 270 2.5/2, then 4.5/5.5, 5/6, **5/5.5**; whole today 5.5/5.5, last 5.5/5.5; whole 270 4.5/5, last 4.5/5.
- **Left, worst first:** bodies too round and squat, folds too even (b083, b091); the horses: the king's short head on a swollen neck, the riders' too alike (b095); the brow too smooth and the panel's edge too hard (f159, f163). Also: the fallen man's body and arm, the long spears of the lower left field (b038).
- **Guessed:** the lower row of riders, the upper right men's dress and arms, all depths.
- **Frame time:** some 2-3 ms more before the relief (README).

## 2026-12-23: The fortress over the gorge, Qal'eh Dokhtar (fortress, pass 1)
The rock at the mouth of Tang-e Chogan was a bare swell. It now carries the fortress, in both states, from the published survey plan.
- **Plan** (new folder `fortress/`, `plan.js`): keep with its towers to the mountain, W wall and tower, terrace wall, thick N walls, lower ward on the rock, 20 rooms and some 25 single walls, the two long walls down the NW slope off the satellite picture; all at their true, crooked places.
- **The hill:** the level terrace, the shoulder under the SW tower, the cut towards the mountain, rock beds in steps on the river side. Its earth in a sheet of its own at 1 m; shrubs where the satellite picture has them; the bright palace turf no longer runs up it (f232, f242).
- **Today:** walls as worn masses of coursed rubble, the keep's stump, arrow slits, 12 choked vault mouths, loose stones on the tops, at the feet and over the slope.
- **270:** the same walls whole, with merlons and slits, rooms with doors and flat roofs. Every height is assumed.
- **Seen from afar** by a coarse model, so it stands on the skyline from the columns and the palace.
- **On foot:** from the Kazerun road up to the keep, the terrace, the W wall, the houses and the cut, in both states. 14 map entries.
- **Mended on the way:** rows of dashes and a saw-toothed join on the hill, slivers of sky in the river face, the Kazerun road's fringed edge.
- Tested: 114 of 114 map jumps in both states before the last round, the gorge's and fortress's 23 again after it; phone, night, part viewer; console clean. Today / complete switch: two spots by the columns still lift the visitor by some 2.6 m, as before this pass.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-1019-opus-before.md`, `-1110-opus-after.md`, `-1122-opus-after.md`. Realism/accuracy: fortress today 3/2.5, then 5/5, then **5/5.5**; complete 2.5/1.5, 4/5, **4/5**; whole today 5.5/5.5, 5.5/5.5, 5.5/6; whole complete 4.5/4.5, 4.5/5, 4.5/5.
- After the last review only the dashes, one join and the far model's start-up were mended; compared by eye, not scored again.
- **Left, worst first:** the slope not buried in its own rubble as in q01; the masonry folded, with dark joints, where q02 is flat with pale mortar; the river face too even (q03); the 270 fortress a set of walls more than a building: no entrance, stairs or life; not found: entrance, reservoirs.
- **Frame time:** opening view as before; on and before the hill 3 to 6 ms more (README).

## 2026-12-23: The ruins round the columns after the measured plan, and an open square in 270 (columns-surroundings, pass 1)
Seven regular rows of rooms stood round the columns, in both states. A plan measured in 1998 (P2, plan 9) shows what is really there, and that it is of Islamic times.
- **Today** (new folder `rooms/`): some 35 rooms in five groups at their true, crooked places, 110 walls, the stepped lane, the S lane with its niches, ten clay ovens, ten more rooms N of the plan off the satellite picture, and the few wall lines that can be read of two digs farther N. The small regular rows that
  had been made up in the field beyond are gone.
- **Depth** (`dig.js`): the digs lie ~3 m under the field, not 1.4. Wall tops and floors were read off three photos whose cameras were solved on the plan. The ground there has a patch of its own at 0.5 m; the court is pale grit, the spoil heap in the NW stands.
- **Bath by the columns** (`rooms/bath.js`): two rooms with niches under pointed heads, smoke pipes, a tiled floor on brick piers, half open in the first room, the broken start of the vaults.
- **Vaulted room** (`rooms/vault.js`): a low mound with a round-headed hole looking down the lane, in its true place; before a neat tunnel right behind the columns.
- **Masonry** (`rooms/walls.js`, `rubble-tex.js`): field stones and split stone of all sizes in thick mortar, faces that bulge, broken tops and ends with loose stones and grass; before squared blocks in rows.
- **The pair of columns** turned from bearing 45 to 51.6 degrees (plan on the satellite picture; b010 gives 52.3). **The set view's eye** went up from 4.0 to 5.4 m (b010's camera stands 5-6 m over the paving, and the field is higher now); place and heading as before.
- **270**: none of these rooms. The columns stand in an open square; what stood round it is unknown and nothing is made up for it, its size is assumed, and the map says so. Well, people and animals of the square stay (assumed, as before); the shop rows with their goods and mats are gone from it.
- **Site map:** 50 entries round the columns instead of 7, room by room, all open on a click; the two N digs built as far as their lines can be read.
- Tested: 54 of 54 map jumps round the columns in both states, all others too (100 entries); on foot: court, all lanes, ramp, the room by the lane, the S building, one room of the W house, the bath's long room and back room. Rooms closed on the plan have no way in; the bath's two main rooms and the vaulted room are too
  tight for the walker and are reached from the map. Switch today / complete: the place is kept, but one is lifted or lowered with the ground where today's field lies over the old level (the checking tool calls 2.5 m of that bad). Console clean; phone, plain pixels, night looked at.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-0751-opus-before.md`, `-0837-`, `-0906-`, `-0924-` and `reviews/2026-12-23-0944-opus-after.md` (as it ships). Realism/accuracy, before, then the four after: columns-surroundings today 4.5/4.5, 5/6, 5.5/6, 5/6, **5.5/6**; complete 4.5/4, 4.5/5, 4.5/5, 4.5/5, **5/5.5**;
  columns-bath (new) 4/5, 4/5, 3.5/4.5, **4/5**; whole today 5/5.5, 5.5/5.5, 5.5/6, 5/6, **5.5/6**; whole complete 4.5/4.5, 4.5/4.5, 4.5/5, 4.5/5, **5/5**.
- **Done differently:** the plan was laid on the satellite picture by a program, not by eye; then photos were solved as cameras on it, which gave heights no plan has. The first round, which put the plan and the depth right, brought most. Single stones set on the bath's faces were scored lower and were taken out again.
- **Left, worst first:** the walls' relief flat from 2-5 m and one kind of masonry for all (b041 has coursed squared stretches and bare mortar core too); the bath as thin walls, not sunk in a slumped mass of earth, its arches streaked inside (f280); the spoil heap without its high stone face and broken end (b070); platform and
  steps too high and loose-jointed (part column-base); the field beyond the digs bare from the ground.
- After the last review only the small and far loose stones got fewer faces (0.45 million triangles less in the set view); compared by eye, no difference seen.
- **Frame time:** no slower that can be measured; the scene builds about 0.8 s longer (numbers in the README).

## 2026-12-23: The river and the city's edge (city-outline, pass 1)
The river W of the museum was drawn up to ~335 m from its real course, so the city lacked its whole north-west bulge. River, bank, wall and map now follow the satellite picture and the published survey plan.
- **River** (new folder `bank/`): the course traced on the satellite picture (z18), with its pale gravel bed, 15 to 130 m wide, a low green terrace at the N bend and the far bank; down the plain to x -1900 as well.
- **The cut bank** (`bank/face.js`, `bank/ground.js`): the city stands on an upright bank of earth and pebbles over the water (P1 fig. 6, a photo of it found in this pass), 3 to 5 m high, with bites, turf over its lip and fallen earth at its foot.
- **Plants** (`bank/plants.js`): 1173 shrubs and small trees of the N and W field each where the satellite picture has a dark spot; brown tamarisk and willows on the far bank, dry stalks at the lip, today's orchards in rows.
- **The field and the plain** (`landscape.js`): the N and W greener, today's tracks on it; the plain in crooked parcels with hedges and orchards tree by tree, before in square blocks. The ground's close relief no longer breaks into pixel rings. This changes the ground near the columns a little too.
- **The city of 270** (`outline.js`, `city/plan.js`, `city/wall.js`): the wall follows the river 15 m behind the bank's edge, the SE side runs 38 degrees off E and the SW side 35 off N as they really do (the S corner was some 100 m off), 4.55 km round; the ditch ~40 m wide; houses fill the
  ground won; the NW gate stands at the head of the ancient bridge, the SW gate where today's track crosses the ditch. All houses that stood before are the same. A gate could be walled up by the wall's own last stretch: mended. From high up the shadows no longer lie on one square of the city only.
- **On foot:** the whole N and W of the city, the bank, the gravel and the far side; in 270 the streets there, out through the bridge gate and the SW gate. The houses there cannot be entered.
- **Site map:** the audit's names and flags mended (Islamic-period rooms, mosque and school, postern, doubted street, museum as an outside only); 22 more places known but not built, each with its era; river, wall, tracks, ditches redrawn.
- Tested: 57 of 57 map jumps in both states; the ground under foot against the drawn one at 160 places, 3 cm off on average; walks along the bank, down at the bend, through both gates; today / complete switch 6 of 6 and the phone looked at, both before the second round; console clean.
- **Reviewed by:** independent Opus reviews `reviews/2026-12-23-0642-opus-before.md`, `reviews/2026-12-23-0726-opus-after.md` (first round), `reviews/2026-12-23-0742-opus-after.md` (as it ships). Realism/accuracy: city-outline today 3.5/3, then 4.5/5, then 4.5/5; complete 4/4, 5/5.5, 5/5.5;
  whole today 5/5.5, 5.5/6, 5.5/6; whole complete 4.5/5, 5/5.5, 5/5.
- **Done differently:** a source article's own pictures were taken out of its PDF: the only photo of the bank, an old aerial photo with measured distances, and a measured drawing of the columns. The second round after the first review mended what it named, but the score did not move, as in the gorge.
- **Left, worst first:** the bank still tidier than the photo's, without hanging plants, and little of it seen from the bend's review spot; the water flat, without ripples from afar; no wall traces, mounds and trenches on the field (part walls-and-digs); the house in the bend; the bridge itself (part bridges); the 270 wall one repeated
  stone picture, bare inside. Not known, so not shown: where the river ran in 270 (P1 thinks farther N), what stood on the ground won, the SE gate's place. The ditch and bank SE and SW are cut in 270 only. The rooms round the columns still stand in 270 although they are later (part columns-surroundings).
- **Frame time:** opening view as before; by the river 12.2-12.5 ms against 7.6-8.9 (numbers in the README).

## 2026-12-23: Tang-e Chogan, pass 4
The N mountain's rock, the trees and the river bed made anew. **No figure is carved yet:** the reliefs have their own parts after this one.
- **N mountain** (new `gorge/face-map.js`; `dome.js`, `cliff.js`, `cliff-material.js`, `plan.js`): wall and face now share one relief 800 x 160 m at 0.2 m, drawn by the graphics card and read back: slanting beds broken into blocks, ledges,
  long clefts and hollows where b097 has them. Before: even vertical ribs, a bench with a seam over the wall. The stone's close relief no longer shows in square pixels.
- **Trees and shrubs** (new `gorge/sprig-tex.js`, `gorge/impostor.js`; `willow.js`, `broadleaf.js`, `plants.js`): twigs with leaves near true size close by; from afar each tree is a picture of its own near model on a card. Before: large
  diamonds near by, balls on sticks far off. New: a belt of shrubs along the river (b097, f308), knee-high growth on the gravel. The broad place before III is clear, so the S wall shows as in b101. A willow that stood on the weir has moved.
- **Gravel** (new `gorge/gravel-tex.js`; `landscape.js`, `look.js`): pale stones of many sizes on the river bed, finer gravel on the path.
- **Complete state (270):** the same rock, plants and gravel, without orchard, wall and signs, as before.
- Tested: 10 of 10 map jumps of the gorge in both states, all 52 today; today / complete switch 6 of 6; path, causeway and steps free to walk in both (today the N path ends at the fence past VI); console clean; phone and desktop looked at.
- **Reviewed by:** independent Opus reviews: `reviews/2026-12-23-0139-opus-before.md`, `reviews/2026-12-23-0255-opus-after.md` (after the first round), `reviews/2026-12-23-0311-opus-after.md` (after the second). Realism/accuracy:
  tang-e-chogan today 4.5/4.5, then 5/5, then 5/5; complete 4.5/4.5, 5/5, 5/5; whole today 5/5.5, 5.5/5.5, 5.5/6; whole complete 5/5, 5/5, 5/5. The other parts got their first scores (`SCORES.csv`); the fixed camera spots are in `REVIEW-SPOTS.md`.
- **Done differently:** after a first review of the new state its findings were worked on once more and reviewed again. The second round fixed what it named (funnel-shaped holes, white leaves, large pebbles on the path), but the score did not move: the blank panels weigh most.
- **Left, worst first:** the carving; the rock soft from 2-5 m, without b101's black stains and hard edges; a smooth apron under the reliefs instead of the level ledge of f151 and f153; the S wall evenly folded, its W flank smooth; bushes single and
  too green (f138); the valley beyond x 1420.
- **Frame time:** over the budget as before, no slower that can be measured (numbers in the README). Arriving in the gorge its building takes about 0.7 s longer (5.7 s against 4.9 s, in slices while one walks).

## 2026-12-23: Tang-e Chogan, pass 3
The rock and the scree of the gorge, and a switch between the two states that no longer stops the view. **No figure is carved yet.**
- **A fault found:** most of the S mountain's wall was hidden. The coarse land kept below the finer one was raw elevation data there, and stood up through the wall as smooth humps. It lies lower now (`landscape.js`),
  so the wall shows from top to foot (f138, f156).
- **Scree under that wall** (`gorge/plan.js`, `landscape.js`, new `gorge/scree-cover.js`): one even slope to the valley's floor, low ribs, runs of fresh rubble, blocks and bushes. Before: a hump with flat dark dots.
- **N mountain's face** (`gorge/dome.js` rewritten, `rock-form.js`): built as lines climbing the face, no longer on a grid of the map, so beds, undercuts and deeper clefts keep their shape (b097, f148).
- **Rock close by** (new `gorge/rock-tex.js`; `cliff-material.js`): broken facets, cracks, solution holes and grit, drawn in code (f151, f162, b101).
- **Boulders** (new `gorge/boulders.js`): broken blocks in the cliffs' stone, no longer smooth; more of them along the orchard's bank and under the weir.
- **Gravel** (`landscape.js`, `plants.js`): seen stone by stone from close by; the embossed rings on the gorge's ground are gone.
- **Trees** (`broadleaf.js`, `willow.js`, `plants.js`): leaves about half as large; the orange trees have leaves and limbs close by.
- **Both states:** the scene is built in slices, and each state keeps its own module-wide values. Switched six times in the city and three times in the gorge: the visitor stays in place. The longest stop was 18-65 ms,
  except the first switch after opening, 1.3-1.6 s.
- Tested: all 52 map jumps in both states; path, road, causeway, weir and steps free along their whole line in both (today the N path ends at the fence past VI);
  console clean; the new parts stand alone in the part viewer.
- **Reviewed by:** Codex: unavailable (not installed where this ran). The builder's own look: `reviews/2026-12-23-self-tang-e-chogan-3.md`.
- **Left:** all the carving; the rock evenly light where b101 has broad dark stains; clefts still shallower than b097's; few green drifts on the gravel (f138); from afar the trees are round balls; the weir and the
  orchard's wall plain; the valley beyond x 1420.
- **Frame time:** over the budget, and the gorge costs more than before. 2560x1600, least of 40 frames, old and new in turn, three runs, load average 58-68: set view today 14.3-15.4 before, 14.4-21.3 ms after; complete
  15.9-19.9 before, 15.9-18.3 after; before relief IV today 13.0-14.6 before, 15.9-19.0 after; by the weir 14.0-15.1 before, 16.2-22.5 after. Start-up 2.4-3.3 s on the desktop view.

## 2026-12-23: Tang-e Chogan, pass 2
The mountains on both sides of the gorge get their real shape. **No figure is carved yet.**
- **S mountain** (new `gorge/scarp.js`; `gorge/plan.js` SCARP, `site.js`): the upright, dark, fluted wall over its scree, along the edge the satellite picture shows (f138, f156, b087, b101). Before: a combed
  drape. It is always drawn (34,000 triangles) and gives the opening view its prow.
- **N mountain** (new `gorge/dome.js`, `gorge/rock-form.js`): beds rising to the east and clefts from top to foot, on the wall at the path and the face over it alike (b097, f148, f308). The brow over
  the reliefs is ~60 m lower than before, nearer the elevation data. The dome in the opening view is stepped now, not round.
- **Rock close by** (`cliff.js`, `cliff-material.js`): broken into chunks, hollows under the hard beds, no more glints.
- **Trees** (new `gorge/broadleaf.js`; `willow.js`, `plants.js`): broad dark trees by the path; smaller willow leaves, bark-coloured stems; brush and dry grass W of the weir; bushes over the N face.
- **River** (`look.js`, `water.js`): nearly white gravel with green drifts, twice the cobbles; dark water that mirrors the cliffs; boulders along the orchard's bank.
- **180 m farther up the valley** (to x 1420): land, both mountains, river, stream, road and the whole orchard; one can walk and fly there.
- **Complete state (270):** reliefs IV, V and VI are bare rock, as they were carved later. This settles pass 1's open question the way the part's brief says. The map still names a panel before them.
- **Site map:** the S wall, with a jump.
- Tested: 10 of 10 map jumps of the gorge in both states; road, path, weir, bank and steps free to walk in both (today the N path ends at the fence past VI); the today / complete switch 6 times, on foot
  and flying; console clean. The city's own jumps were tested before the last changes, which touch only the gorge.
- **Reviewed by:** Codex: unavailable (not installed where this ran). The builder's own look: `reviews/2026-12-22-self-tang-e-chogan-2.md`.
- **Left:** all the carving; the scree under the S wall reaches too high and is too smooth (f138); the rock by the path too rounded and light (b101); more big trees; the valley on to the cave's slope. The
  pause-free switch between the states waits for the shared engine to run builds in slices.
- **Frame time:** over the budget. Set view at 2560x1600, least of 40 frames, old and new in turn, three runs each on a busy machine: today 13.5 / 14.7 / 14.0 before, 13.9 / 15.3 / 12.6 ms after; complete
  15.3 / 15.9 / 14.7 before, 15.3 / 14.7 / 14.4 ms after. In the gorge 12.4-16.4 before, 14.0-16.1 ms after. Taken before the last trims (fewer triangles, a lower scree). Start-up 2.3-5.1 s.

## 2026-12-22: Tang-e Chogan, pass 1
The gorge from the city's NE corner to past the last relief, walkable, with the six panels in their places. **No figure is carved yet:** the panels are blank but for their ledges, posts and wear.
- **Positions checked** on the satellite picture: all six OpenStreetMap nodes lie on the cliffs' edge (NOTES.md, "Tang-e Chogan"). Published sizes used for all six; I's height (5.5 m) is an estimate.
- **Land** (`gorge/plan.js`, `site.js`): the river moved up to ~150 m to its real course; the 55-60 m hill S of the mouth, flattened by mistake with the city's field, stands again. Both show in the
  opening view, which is closer to b010 for it.
- **Close by** (new folder `src/scenes/bishapur/gorge/`, one thing per file): cliffs with beds, clefts, the chimney between V and VI and the old water channel's scar; the panels cut into them at true size
  and height; gravel bed, river and spring stream; willows, tamarisk, orange orchard, reeds, grass, cobbles. Today also the road, the Kazerun road's bridge, weir, pipe, steps to II, boards,
  railings, visitors. Complete: none of those, a row of boulders to cross on.
- **Loaded only when near** (within ~300 m); the opening view pays nothing for it.
- **Explore mode:** the ground reaches through the gorge. Walked: city, road, I, steps, II, weir, III, IV, V, VI, N path, bridge and back (today); out by the NE gate and to all six (complete; no bridge there).
- **Site map:** gorge, river, stream, road, path, weir, orchard; the six reliefs "not built yet", with a place to stand before each.
- **Reviewed by:** Codex: unavailable (not installed where this ran). The builder's own look: `reviews/2026-12-22-self-tang-e-chogan-1.md`.
- **Left:** all the carving; the S mountain's prow is still the coarse land with a combed look (b101, f156 show a dark ribbed wall); the N dome looks higher over VI than in f148; no big plane trees; no cars; the
  track E of VI ends at a fence.
- **Open question for the owner:** the complete state shows the year 270, but reliefs IV, V and VI were carved later (after 276, 273-276 and the 4th century). They are shown as fresh panels, as the
  brief asks, and the map gives their dates.
- **Frame time:** over the budget, unchanged by this pass as far as can be measured: GPU, set view, least of 40 frames, old and new in turn on a busy machine: today 12.4 / 14.1 / 11.6 before, 11.6 / 11.4 / 13.5 ms after;
  complete 11.7 / 11.9 / 11.4 before, 13.6 / 13.8 / 12.0 ms after. In the gorge 2.0-3.4 million triangles; its GPU time was not measured.

## 2026-12-22: the complete state of the columns and the city, pass 5
- **Main streets** (complete; new `city/street-front.js`; `house.js`, `geo.js`): shops open to the street under timber lintels, some with awnings of reed or dyed cloth, goods beside the door and a bench
  inside; rows of shallow arched niches along the long walls, after the niches side by side on a wall still standing (b057); wooden lattices and lintels in the small windows. Before: long blank walls.
  That shops lined these streets is assumed.
- **Traffic** (`city/townsfolk.js`, `sasanian-dress.js`, new `city/pack-train.js`): eight laden donkeys follow their leaders on a halter, with a real four-beat walk; women carry water jars on
  the head, men sacks and brushwood on the back; keepers sit by their goods and people stand buying. All assumed.
- **People from close by:** fine folds in the cloth (the shared library's own option), shorter and curlier hair. Far off, hair, belts and loads use about a fifth of the triangles.
- **Roofs** (new `city/roof-goods.js`): stair heads, reed shades, rolled bedding, brushwood, washing on a line. Assumed.
- **Inside the houses** (new `city/household.js`): sleeping benches, rugs, chests, shelves with bowls and jugs, hung cloth; in the court a clay bread oven, a hand mill, a loom. Assumed.
- **Plaster** (`city/plaster-material.js`, `tex.js`): the blocky star-shaped specks seen from 1-2 m are gone; wood, clay and cloth no longer show rubble through a worn coat.
- **Street ground** (`landscape.js`): a paler way worn down the middle of the two main streets, faint broken tracks, straw. Assumed.
- **Site map:** the shops of the main street, with a jump.
- **Today's state:** none of this shows in it; same triangles, and new and old frames differ about as much as two frames of the old build do.
- Tested: 31 of 31 vaulted rooms and 20 of 20 houses reached on foot (19 before), all map jumps in both states; console clean; both states by day and night, desktop and phone.
- **Reviewed by:** Codex: unavailable (not installed where this ran). The builder's own look: `reviews/2026-12-22-self-complete-city-5.md`.
- **Left:** faces, hands and necks still doll-like from 1-2 m; the led donkeys' rope ends at the leader's hip, not in the hand; garden walls along the streets bare; courts' floors plain; nobody indoors or on the roofs.
  Other parts: the ruins' rubble (city), mountains (landscape).
- **Frame time:** over the budget. GPU, set view, complete, least of 40 frames, old and new in turn on a busy machine: 14.4 / 13.2 / 12.9 before, 12.0 / 13.6 / 14.8 ms after: no difference that can be measured;
  triangles 3.73 -> 3.92 million; start-up 2.3-3.3 s.

## 2026-12-22: the complete state of the columns and the city, pass 4
- **Dress** (complete; new `city/sasanian-dress.js`, `city/townsfolk.js` rewritten): men and boys in belted knee-length tunics, the belt's ribbon tied in a bow, bushy hair to the neck, some in felt caps;
  women in a long sleeved tunic, some girdled below the bust, hair bound at the nape. Before, the women wore a covering mantle: Encyclopaedia Iranica gives the veil to noblewomen and court
  musicians only. Laid over the shared library's figures as extra pieces. In the shade their cloth no longer turns blue, and those who stand in the square cast shadows.
- **Animals move** (`city/animal.js`, `donkey.js`, `camel.js`): donkeys nod, flick their ears and switch their tails; camels look about and chew. They still do not walk.
- **Gardens and date palms** (new `city/palm.js`; `garden.js`, `house.js`, `plan.js`, `trees.js`): more plots are gardens and their trees are larger, as the medieval account sets the houses among gardens. The palms are assumed.
- **Ground of the square** (`landscape.js`): straw and dung where the animals stand, wet earth round the well, worn grooves by the walking lines; its embossed grain halved.
- **Rooms and shade** (`city/vaulted-row.js`, new `city/contact-shade.js`): the vaulted rooms darken towards the back; soft shade at the feet of walls and platform and under the mats.
- **Columns, whole:** fine-grained stone with thin drum joints; the ruin's dark pits and drips still marked the undamaged shafts.
- **Oil lamps** (new `city/oil-lamp.js`): a clay bowl on a wooden bracket instead of a red ball. Assumed.
- **Mended:** the band on the wall cut the hung cloths in two; thin bright bars beside shallow piers; chequered camel's bales. Roofs are earth coloured.
- **Today's state:** same triangles; one frame differs from the one before no more than two shots of one build do.
- Tested: 31 of 31 vaulted rooms and 19 of 20 houses reached on foot, 41 of 41 map jumps in both states; console clean; complete by day and night on desktop and phone, today by day and night on desktop.
- **Reviewed by:** Codex: unavailable (not installed where this ran; its limit was last reported until 28 Dec). The builder's own look: `reviews/2026-12-22-self-complete-city-4.md`.
- **Left:** faces, hands and hair doll-like from 1-2 m; animals and people in the square stay in their places; long blank house walls along the streets; far houses plain. Other parts: the ruins' rubble (city), mountains (landscape).
- **Frame time:** over the budget. GPU, set view, least of 40 frames: complete 10.8 -> 11.6 ms; triangles 3.34 -> 3.73 million; start-up 2.1-2.8 s.

## 2026-12-22: the complete state of the columns and the city, pass 3
- **People** (complete; new `city/townsfolk.js`): 18 round the square, talking, selling, at the well, looking up at the statue, and 80 on the two main streets, most of them walking. From the shared people
  library, in the clothes nearest to the time that it has; no belts and no bushy hair yet. By night only a few men stay in the square.
- **Pack donkeys and camels** (new `city/donkey.js`, `camel.js`, `animal.js`, `sculta/gen-animals.mjs`): five donkeys and three camels, some loaded; sculpted in code, no Blender. They stand still.
- **Well and trough** in the square (new `city/well.js`), also on the site map. Assumed, like the people and the animals.
- **House fronts** (`city/house.js`): rounded corners, a bench or plinth, shallow piers or a frame round the door, on every side that faces open ground; dates and grain drying on the roofs. All assumed.
- **Cloth** (`city/vaulted-row.js`): two awnings of dyed cloth, three woven cloths airing over the parapets.
- **City wall, complete** (`city/wall.js`): merlons of the wall's own masonry instead of flat brown ones; its stone pattern no longer repeats to the eye.
- **Garden trees near by** (`city/trees.js`): small leaves, three to four times as many, instead of big shards.
- **The king's statue** (`sculta/gen-statue.mjs`): a wider, flaring crown after the cave statue, deeper eyes, a finer-grained stone; his face can be read now. Still conjectural.
- **Plaster** (`city/plaster-material.js`): shallower relief: sunlit walls had dark slanting smudges.
- **Walking**: houses out of sight are now handed to explore mode as obstacles too; before, a hidden block could be left out.
- **Today's state:** none of this shows in it; same triangles, and one frame differs from the one before no more than two shots of one build do.
- Tested: 31 of 31 vaulted rooms and 19 of 20 houses reached on foot, 41 of 41 map jumps in both states; console clean; both states by day and night on desktop and phone (the plaster was softened after
  the phone frames; looked at again on desktop, day and night, complete).
- **Reviewed by:** Codex: unavailable (usage limit until 28 Dec). The builder's own strict look: `reviews/2026-12-22-self-complete-city-3.md`.
- **Left:** Sasanian dress; animals that move; plain far houses; thin bright lines where shallow piers catch light that should not reach them; the ruins' rubble still reads as squared brickwork (city part); mountains (landscape part).
- **Frame time:** over the budget. People and animals cost ~2 ms of GPU time (least 14.5 -> 16.7 ms) on a very busy machine; triangles in the complete view 3.03 -> 3.34 million.

## 2026-12-22: the complete state of the columns and the city, pass 2
- **The king's statue** (complete; new `statue.js`, `sculta/gen-statue.mjs`, `sculta/statue-mesh.js`): Shapur I on the central pedestal, 3.0 m with the globe of his crown. **Conjectural:** the
  inscription says a statue of the king stood there, nothing of it was found; its look follows the one surviving round statue of him, in his cave. Its size, stone and the way it faces
  (out between the columns to the open square) are assumed. From the opening view the S column hides nearly all of it: the pedestal lies exactly behind that column from there.
- **Platform and steps** (`columns.js`, new `ashlar-material.js`): separate jointed blocks with sharp dark joints and worn arrises; today a dark crust, pits and rain streaks drawn per pixel,
  heaviest on the platform. Before, the damage was sampled too coarsely and blurred into cloudy patches; it also marked the undamaged stones of the complete state.
- **Trees of the valley** (`landscape.js`): olive and grey-green instead of nearly black, three crowns of each kind, torn edges and loose sprays, light through the leaves; the
  complete city's garden trees share the leaves.
- **The rows round the square** (`city/vaulted-row.js`): each its own height; arched doors and doors under a timber lintel, reed mats on poles, engaged piers, a band under the parapet, two upper
  chambers. More houses with an upper room behind them; the line to the palace and the gorge stays open. Only the rooms' plan is dug; all of this is assumed.
- **Goods by the doors** (new `city/street-goods.js`): jars, baskets, sacks, benches (assumed). The square's pebbles are small and earth coloured.
- **Night:** the oil lamps now light the ground, the steps, the columns and the statue too (`city/lamplight.js`); in today's state the ruins and the mountains keep their shapes in the moonlight, on a phone as well.
- **Site map:** the pedestal's jump now stands before the statue's face.
- Tested: 31 of 31 vaulted rooms and 19 of 20 houses reached on foot, 40 of 40 map jumps in both states; console clean; day and night on desktop, phone by night (both states) and by day (complete).
- **Reviewed by:** Codex (gpt-6.3-astra, 2026-12-22 14:04, `reviews/2026-12-22-codex.md`: realism 5, accuracy 6.5) on the version before; its findings 1, 3, 4, 5 and 8 were worked on here. The
  result was compared with the photos by the builder only.
- **Left:** Codex's findings 2 (mountains), 6 (rubble masonry of the ruins) and 7 (carving of the capital, damage of the shafts); no people (the shared library has no Sasanian dress), animals or
  wells; the statue's folds and curls coarse from 1-2 m; far houses still plain.
- **Frame time:** over the budget. 7% more triangles than before in both states (today 4.29 million, complete 3.03 million). Old and new alternated on a very busy machine: medians
  54.5 and 55.1 ms today, 54.1 and 51.9 ms complete, lowest 28-30 ms old, 42-43 ms new; a later single run of the complete state gave 15.6 ms. No firm conclusion on the cost: measure on a quiet machine.

## 2026-12-22: the complete state at night, short slot 3
- **Oil lamps** (new `city/lamplight.js`; `city/plaster-material.js`, `city/house.js`, `city/vaulted-row.js`, `city/complete.js`): a small warm flame over each clay lamp instead of a
  plain white dot, and a soft warm light on the plaster round it that falls off with distance. It is worked out in the walls' shader for the 12 lamps nearest a point 16 m before the eye;
  no real-time lights, and skipped by day.
- **Doorways**: one room in each vaulted row has a lamp burning inside, seen as a warm light on its walls and floor.
- **Shaded ground at night** (`bishapur.js`): lifted from nearly black to a readable dark blue-grey, still darker than the moonlit part.
- **Reviewed by:** own look at the frames. Codex: review running separately.
- **Left:** the lamps do not light the ground, the columns or the people; lamps beyond the nearest 12 show a flame but light nothing; the lamps' places are a supposition; the walls' light
  has no shadows; the walk through the streets at night was not looked at; the frame is still over the budget (no reliable timing: the machine was heavily loaded).

## 2026-12-22: the complete state's opening view, short slot 2
- **Whole capitals and bases** (`columns.js`, `sculta/load.js`): the ruin's worn pieces no longer stand in for them. Their file is fetched along with the rest when the
  page opens in the complete state; should it come late, the shafts stand on the steps without capitals and bases until it is there.
- **One tint for the rows round the square** (`city/vaulted-row.js`, `city/garden.js`): each row's random tone was drawn per colour channel, which made the middle row
  yellower; now one tone per wall, so rows differ in lightness only.
- **Far houses' wall tops** (`city/geo.js`, `city/house.js`): within 260 m of the viewpoint they dip and swell about 7-15 cm instead of being ruler straight.
- **Door arches of the vaulted rows** (`city/geo.js`): 18 segments instead of 8. About 13,000 more triangles (0.5%) in the opening view, all four changes together.
- **Reviewed by:** own comparison with the frames before. Codex: unavailable (usage limit).
- **Left:** the short tops of the upper rooms still look nearly straight; houses beyond 260 m and garden walls keep straight tops; arches of houses, windows and niches keep 8 segments;
  the frame is still over the budget and start-up over 1.5 s (no reliable timing: the machine was heavily loaded); streets have no people; garden fruit trees still round and dark.

## 2026-12-22: the complete state's opening view, short slot
- **Walls round the square** (`city/plaster-material.js`, `city/geo.js`): the drawn-out vertical streaks and the cut-out stone patches by the doors are gone; the plaster has
  soft uneven relief and broad light and dark patches, a damp worn foot, and rubble showing faintly where the coat is thin. All rows take the shade's light in one hue.
  The straight coping boxes are now rounded copings that dip and swell a few centimetres (vaulted rows and the near houses).
- **Cypresses** (`city/trees.js`): a slightly bent spire with a torn outline and lighter, varied foliage instead of a smooth dark cone; fewer triangles near by.
- **Ground of the square** (`landscape.js`): trodden earth stays brown in the shade (the sky's fill had turned it grey-green), with soft patches and paler wear along the walking lines.
- Today's state: none of these branches run in it; one frame compared with the one before, only pixel-edge noise of the same size as between two shots of one build.
- **Reviewed by:** own comparison with the frame before. Codex: not run in this slot.
- **Left:** the frame is still over the budget (no reliable timing: the machine was heavily loaded; ~1% more triangles in the opening view); the walking lines are
  placed by eye, not from evidence; the walls stay plain, with few openings; copings of far houses are still straight; garden fruit trees are still round and dark;
  streets have no people; phone frames were not looked at in this slot.

## 2026-12-22: the complete state of the columns and the city, pass 1
- **The whole city, ~270 AD** (`?era=complete`), where the ruin field used to stand in both states: 143 blocks between the street lines read off the
  satellite picture, 1,883 plots (courtyard houses and walled gardens), the city wall with half-round towers and stepped merlons, four gates, the ditch.
  From afar one mesh per block (~190,000 triangles in all); within 70 m the houses have their rooms, doors, beams, niches, jars and basins, and can be entered.
- **The dug rooms round the columns** whole: seven rows of vaulted rooms at the places where they were found, each room walkable.
- **The columns whole:** new capital and base (`sculta/gen-whole.mjs`: two rows of lobed acanthus, volutes, flowers on the abacus), shafts and steps without their losses.
- **The statue's pedestal** (both states): the inscription says the columns flanked a statue of the king, and b070 and b041 show a third, lower base in the
  middle of the platform's SE side. It replaces the two loose cubes that stood in its place. No statue base is set on the capitals: nothing found supports one.
- **The N rampart** (both states) moved onto its real line and built anew: ~7 m thick, towers side by side every ~11 m, whole or broken down; it was 2.4 m thick and up to 25 m off.
- **Ground of the complete state:** level trodden streets, no mounds, digs, wild scrub or modern paths; oil lamps by the doors at night instead of the village.
  Shadows now follow the visitor through the complete city.
- **Site map:** the street lines, the wall, the gates and the pedestal; the three far gates are marked not built, because one cannot walk or fly that far.
- Tested: flood walk from the square reaches all 31 vaulted rooms and 19 of the 20 houses tried; all 40 built map areas jumped to in both states; console clean.
- **Reviewed by:** own comparison with the photos. Codex: unavailable (usage limit; asked at 08:56 and 11:02).
- **Assumed:** every ordinary house and garden (none is published), about half of the street lines, the walls' towers away from the N side, the gates' form, the heights
  of the vaulted rows (NOTES.md, "The complete city"). Two rooms of the inner SW row are left out because, whole, they would hide the monument from the set view.
- **Still missing:** the statue (its look is unknown); people of 270 AD; life in the streets (goods, animals, wells); the baths, mosque site and fortress; today's rampart in laid
  stones near by; garden trees still too round close up.
- Frame time: still over budget, see README.

## 2026-12-22: the palace quarter, pass 5, and the outside review's findings on every part
- **Stones of the palace** laid anew after f003, f110, b017: weathered lumps nearly touching, small ones wedged between, uneven shade in the joints
  instead of a dark outline; `face-stone-material.js` gives them a pitted, lumpy surface. ~237,000 stones (was 168,000), now laid out to ~100 m,
  so the walls no longer turn into an even pattern at 64 m. Spread of brightness of the shaded door wall 28.4 (was 23.5; the photo 41.9).
- **Niches:** the old coat bellies and breaks away, stones bite into the edges, the heads dark. **Loose rubble** in rounder pieces with dark undersides.
- **Over the great door** the lump of old masonry; N of it the boards and iron bars (f003, b017); the scaffold in thin uneven tubes.
- **Floor** with hard-edged worn patches instead of soft clouds and green stains; straw-pale grass on tops and at wall feet; from the air dark hollows,
  bright crests and bushes nearer the walls (b105); spoil heaps browner.
- **From the outside review, other parts:** the mountains lighter and warmer, their beds broken instead of running through as black lines; the shafts' lost
  pieces, holes and pale repair bands (f047, f050, b023); the S column's capital a sloping broken wedge; pale steps, loose blocks settled on the ground;
  bushes lighter and rounder, grass in straw and fresh green; the city's stones warm instead of grey; stronger moonlight; on a phone the sun stands
  on the side the shadows fall away from. By night the complete palace no longer glows.
- Tested: every room, passage and stair walked in both states, heaps, paths and banks stood on, all built map areas jumped to, console clean. The site
  map's flags are unchanged (nothing newly opened).
- **Reviewed by:** Codex (`reviews/2026-12-22-codex-palace-5.md`: realism 5, accuracy 6, before the fixes to the other parts; no finding about the palace),
  and own comparison with the photos.
- **Assumed:** heights and sizes of the shafts' losses are read off photos by eye, not measured; so are the boards by the door.
- **Still missing:** the palace's joints still lighter than f110; the wall faces too plane; the stucco under the small shelter; people of 270 AD; the complete outer
  walls and dome plain for want of evidence; the complete state of the columns and the city; the NE cliff still too soft; city walls too evenly coursed; the steps' stones still blurred.
- Frame time: still over budget, see README.

## 2026-12-22: the palace quarter, pass 4
- **Stones and joints** after f110: faces split in one to three planes instead of a fan of facets, a wider range of tones, dark brown mortar and joints.
  Brightness of the shaded door wall: mean 107,92,70 with a spread of 23.5 (was 121,108,90 and 16; the photo 102,85,68 and 42).
- **Hall floor** pale and warm (b014, f110): 189,177,160 where it was 152,142,129 (the photo 207,199,187).
- **Rubble mass** left and right of the great door raised to the door wall's own height, in bigger loose stones with dark gaps (f110). The niches darker inside.
- **N rooms** NW of z -21 now ~1 m stumps, the great wall's end broken down, its outer half lower than the inner, the iwan's piers
  stepping down to the NE (b105, c034, b008).
- **New parts:** `heaps.js` (fallen rubble along the N rooms and NE of the iwan, brown spoil heaps SE; walkable), `paths.js` (four trodden paths,
  read off b105 with its camera fitted to the plan; today only), `moonlight.js` (the stones lose their colour by moonlight).
- High dry tussocks at the wall feet, scaffold rust brown, the iwan's pale strips worn; the complete hall's floor no longer cold grey.
- Fixed: grass floating NE of the iwan on a mound whose mesh was never drawn (the mound is left out).
- Tested: every room, passage and stair walked in both states, heaps, paths and banks stood on, all built map areas jumped to, console clean. The site
  map's flags are unchanged (nothing newly opened).
- **Reviewed by:** own review against 30 photos (`reviews/2026-12-22-self-palace-4.md`). Codex: unavailable (usage limit).
- **Assumed:** heights of the heaps; positions read off one oblique photo are good to a few metres, the heaps and the path by the N rooms shifted ~8 m NE to clear the plan's walls.
- **Still missing:** the stucco remains under the small shelter (no photo found); people of 270 AD; the complete outer walls and
  dome plain for want of evidence; the rest of Valerian's palace (unexcavated).
- Frame time: still over budget, see README.

## 2026-12-22: the palace quarter, pass 3
- **The hall's wall heights read again face by face** (b014, b043, b022, f219, f230, f237): whole arched niches on the N flank, up
  the NW arm and both sides of the SE door (its wall peaked at ~5.2 m), only their sills on the low NE and E flanks.
- **Shade** (`shade.js`): walls and stones are darkened by how little sky they see, so the great doorway, the passages and the niches
  lie dark as in the photos. In the complete state the rooms shade towards their corners the same way.
- **Stones** angular (4-7 corners, long slabs beside small ones), packed closer, each with a dark joint round it; mortar
  darker; the niches' sides plastered, not clad in stones; a third, lighter level of detail beyond 32 m.
- **Mosaic iwan** after b105: its SW wall ~4.7 m with two square lintelled doors between pale plaster strips, a coursed NE wall, a meadow floor.
- **Ground**: `banks.js`, a grassed bank up to the great wall's top and four mounds, walkable; `turf.js` brighter, with hummocks, drier stretches
  and bare paths, now over the plain to ~400 m round the palace; `scrub.js`, low bushes. All fade out when the eye is far, so the
  opening view is unchanged. By moonlight turf and floors lose their green.
- Hard-edged floor slabs on the grass at the NE and N corners cut back; the weeds in the joints smaller and paler.
- Tested: every room, passage and stair walked in both states, all built map areas jumped to, console clean. The site map's flags are unchanged (nothing newly opened).
- **Reviewed by:** own review against 30 photos (`reviews/2026-12-22-self-palace-3.md`). Codex: unavailable (usage limit).
- **Assumed:** the mounds' exact places and sizes (read off one oblique photo), the scrub's species, the shape of the iwan's lintels.
- **Still missing:** the stucco remains under the small shelter (no photo found); the N rooms' stepped, broken masses, the rubble heaps and
  the sharp trodden paths of b105; the great door's rubble bank as loose and deep as in f110; people of 270 AD; the complete outer walls and dome plain for
  want of evidence; the rest of Valerian's palace (unexcavated).
- Frame time: still over budget, see README.

## 2026-12-22: the palace quarter, pass 2
- **Walls laid anew** after f003, f029, f237, f219: rough flat-faced stones of 0.1-0.45 m set apart in gritty grey gypsum
  below; squared blocks in tight courses up the corners, round the great door and along the lower walls' tops; twelve hard-edged
  stone shapes in cream, grey and rosy tones (`stone-shapes.js`, `stones.js`); angular rubble on the tops.
- Old gypsum coat with cracks and flaked patches (`coat-material.js`) in the niches (fallen off at their heads), on the
  standing door's reveals and arch, and on the mosaic court's piers. The passage wall now fills the great door's arch.
- Floors: paler, white scuffs, worn hollows, loose grit (`gravel.js`). Plants: low mats, leafy weeds in the wall
  joints, field grass outside (`plants.js`, `scatter.js`); laid only when the eye first comes near.
- Green turf round the palace (`turf.js`, b105, b008): a second coat on the palace's own fine ground, faded out beyond
  330 m, so the opening view and the landscape are unchanged.
- Upper stair: broken, uneven side walls with rubble behind them, earth banks beside the way (f038, f111). Wall feet are clad down to
  the ground where it falls away. The moulded block in the court has its profile.
- Complete (~270): the mosaic iwan's piers joined by plain arches with a vaulted passage behind (assumed); the hall's
  floor no longer blue; a bright slab over the hall's doors gone.
- Tested: every room, passage and stair walked in both states, all built map areas jumped to, console clean.
- **Reviewed by:** own review against 29 photos (`reviews/2026-12-22-self-palace-2.md`). Codex: unavailable (usage limit).
- **Still missing:** the stucco remains under the small shelter (no photo found); the N rooms' tall free-standing jambs
  (b105); mounds and trodden paths round the palace as sharp as in b105; people of 270 AD in the complete state; the
  complete outer walls and dome plain for want of evidence; the rest of Valerian's palace (unexcavated).
- Frame time: still over budget, see README (loaded machine).

## 2026-12-22: the palace quarter, pass 1 (both states, walkable)
- **Added:** the blocking masses are replaced by the whole published plan (f266, b061), one file per part in
  `src/scenes/bishapur/palace/`: the cruciform hall with its 64 niches, the passage round it, the rooms at the N corner,
  the mosaic iwan, the mosaic court with its piers, the SW rooms and cells, the SE wing, the floors, the modern
  shelters and scaffold, fallen blocks and boards, the upper stair to the Temple of Anahita, the sunken wall of Valerian's
  palace, the museum, grass and visitors.
- Today: rubble walls laid stone by stone near by (squared blocks at corners and jambs, wedge rings over the arches,
  loose rubble on the ragged tops), a cracked gypsum floor with grass in patches, stained plaster in the niches.
- Complete (~270): walls whole, arms and passages vaulted, a dome on four squinches to 23 m, niche frames in painted
  stucco, a meander band, mosaic borders, oil lamps by night.
- Explore: every room, door, passage and stair of the plan walked in both states; the site map (`sitemap.js`) covers the
  whole city and each built area's jump lands in it. By night the palace's stone keeps its shapes in moonlight.
- **Reviewed by:** Codex (gpt-6.3-astra, `reviews/2026-12-22-codex-palace.md`: realism 5, accuracy 6, whole scene; none of
  its findings is about the palace itself) and own review against f029, f110, b017, b014, b052, f190, f183, b008, b105.
- **Without evidence, kept plain or assumed:** the dome (disputed), the complete outer walls' faces, the mosaics'
  border pattern, where the meander band ran, the iwan's cover (left open), the museum's walls (no close photo).
- **Still missing:** the stucco remains under the small shelter; the rough worn tops of the upper stair's walls; the
  rest of Valerian's palace (unexcavated); the Islamic-period madrasa W of the temple; people of 270 AD in the complete
  state. The land round the palace is far too dark (b105, b008: green grass), for the landscape's next pass.
- Frame time: over budget, see README (the machine was heavily loaded; a quiet measurement is still needed).

## 2026-12-22: Temple of Anahita, pass 5
- Door frames now the walls' pale stone (a mirrored placement had flipped their faces); door openings dark as in the photos; no black slots in the court's corners.
- Stair corridor head: broad stone tops and landing round the slot, no terrain ditch.
- Rubble neck in grey lumps; stone tones less saturated and more varied; warmer floor; weeds at the wall foot in clumps.
- Reviewed by: own review (Codex: unavailable, usage limit).
- Still missing: deep trench walls of the stair (f038), the rubble pillar's shape (b009), even warm shade and darker joints.

## 2026-12-22: Temple of Anahita, pass 4 (both states, walkable)
- **Changed:** `temple.js` split into one file per thing under `src/scenes/bishapur/temple/` (plan, geom, court-walls,
  corridor, outer-walls, wall-tops, floor, stair, carved, outside, plants), each with `meta` and a `build(ctx)` that
  works alone. Built inside as well as out: the vaulted corridor ring between the double walls (inner skin 1.0 m,
  corridor 1.1 m, outer skin 1.1 m, barrel vault crown ~3.4 m) reached through the four court doors with deep lit
  reveals; the stair from the outer walk down 13 steps under its own vault, at right angles to the SE side (f266);
  the SW gable re-laid from b081 (five stepped courses, two broken capital stumps on top), its SE half falling to a
  narrow pale rubble neck (b009); wall tops with a broken top course, loose stones, tufts and capers; the S-corner
  piers; the outer path and fallen blocks. The scene is walkable and flyable (explore: court, doors, corridor, stair
  passage; the far corridor hides beyond 90 m). Two states from one geometry, `?era=complete` (~270, the reign of
  Shapur I): whole walls to the shoulder with a coping, both gables whole with intact double-bull capitals (new sculta
  model `bullWhole`), the court flooded as a pool; the other parts of the scene stay as today in both states.
  Measured (load average 42-73, so high): day 12.8 ms, night 12.4 ms, phone 8.6 ms; complete day 14.7 ms, phone 7.7 ms;
  the temple costs ~0.3-0.9 ms (216k triangles); start-up 1.8-2.1 s (mostly the landscape); console clean.
- **Reviewed by:** own strict review (`SELF-REVIEW.md` in the work folder; temple realism 6, accuracy 5). Codex:
  unavailable (usage limit); the next pass must try again.
- **Left:** the terrain cut round the stair trench and pit edges is coarse; the rubble neck still boxy and too even
  against b009; block sizes and tones still too regular against b081; the wall tops can be flown over but not walked;
  the palace quarter's ambulatory wall floats over the temple pit and blocks the stair top in explore (palace pass);
  the water inlet/aqueduct of the complete state is not built (no evidence of its form found); the roof question
  (open court vs beams on the bull capitals) is decided as open, see NOTES.md.

## 2026-12-22: place folder
- **Changed:** `places/bishapur/` made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** see the entries below.

## 2026-12-22: Temple of Anahita, pass 2 (work in progress, not committed yet)
- **Changed:** (00:29-00:38, in the working tree only: `temple.js` and the ashlar colour in `bishapur.js`) block faces
  bulged and worn round at the arrises, some upper blocks spalled, uneven joints; paler cream-grey tones with water
  streaks, a greyer top and a damp foot; the door passages given lit stone reveals; 20 hanging caper clumps; flat
  paving with a dark gap round the field and stained slabs; a pale trodden path round the outer walls with 15 fallen
  blocks; the rubble mass and the bull capital on the broken gable made larger. Measured day 15.0 ms, night 14.8 ms,
  phone 8.4 ms (load average 5-10), start-up 1.74-1.78 s.
- **Reviewed by:** Codex review of the pass-1 state (`reviews/2026-12-21-codex-codex.md`, the work folder's copy,
  realism 5, accuracy 5); the pass's own review was waiting on a usage limit and wrote no findings.
- **Left:** upper courses too even (real ones smaller and wandering); the SW gable's court face too pyramidal with a
  narrow top; wall tops too clean (real: rough rubble and broken blocks with grass), capital reads as a lump.

## 2026-12-21: Temple of Anahita, pass 1 (4e8c516)
- **Changed:** `temple.js` rewritten: the sunken court laid course by course (~2600 chamfered blocks), one stepped
  gable on the SW wall with its SE half broken to a rubble core and the worn double-bull capital on top; four doors
  with monolithic jambs, lintel and moulded cornice (sculta: `gen-temple.mjs`, `temple.sculta`, `temple-mesh.js`);
  bench, raised paving band; outer walls 3.8 m over a walk; a 14-step stair trench to a corridor door; capers and
  tufts; a fine ground patch in `landscape.js` for the pit. Measured day 13.3 ms, night 15.2 ms (load average 18-22).
- **Reviewed by:** Codex (`reviews/2026-12-21-codex-3.md`, realism 5, accuracy 6; no finding about the temple)
- **Left:** blocks too regular and crisp; court proportions, flat door passages, small capers; the walk plain ground.

## 2026-12-21: city, passes 1-5 (56a8b2f, 023730e, 1adeac5, 826115c, 451b56f, 23a5b31)
- **Changed:** pass 1 (56a8b2f): near walls built stone by stone with a mortar core and the drawn rubble texture
  (`city-tex.js`), room blocks from the satellite, the vault, talus, the far walls half buried. Pass 2 (023730e): new
  `dig.js` (rooms and street dug ~1.4 m below the field), paler mortar, thicker leaning walls. Pass 3: a first run
  stopped after its baseline (pushed as 1adeac5); rerun (826115c): angular rubble texture, a new S block holding the
  vault, plants on walls, breaches, the rampart in breached runs with slumped towers. Pass 4 (451b56f): stones cut by
  fracture planes in three detail levels, slumped talus, a convex street polygon, the vault as a lumpy shell. Pass 5
  (23a5b31): dressed courses low and rubble above, U-breaks, the vault door moved, rubble stumps, grass in joints.
  Last measured day 15.5 ms, night 18.1 ms under load.
- **Reviewed by:** Codex (`reviews/2026-12-21-codex.md`, 01:45, realism 5, accuracy 5;
  `reviews/2026-12-21-codex-2.md`, 01:51, realism 4, accuracy 4, used from pass 3 on)
- **Left:** walls round the street too low and set back (b041); the vault's end wall too neat; the street floor too
  even; far 20-triangle stones to merge or cull.

## 2026-12-20: votive columns, passes 1-5 (974f56c, fa209a9, 1a0d838, b865344, 223ac7c)
- **Changed:** pass 1: shafts measured at 6.2 m in six drums, centres 3.2 m, the whole ~8.6 m; the camera moved from
  15 to 20 m; bases rebuilt as courses of separate weathered blocks; the sculta pipeline for capitals and bases. Pass 2:
  lobed N capital, open joints at only 2-3 places, platform sunk. Pass 3: the warm ground bounce light on the columns.
  Pass 4: one noise field per shaft, welded drums, grass tufts at the foot, uneven blocks. Pass 5: the S capital as a
  broken block on a bell, the 1.3 m plinth slab, ochre and grey zones, cracks. Measured day 10.2 ms, night 11.0 ms.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-6.md` to `-codex-10.md`, 22:07-22:31, realism 4, accuracy 4)
- **Left:** the S capital's top too flat and tall; step faces softly mottled; lower step 2.75 × 0.55 m read against
  2.6 × 0.5 m in the code.

## 2026-12-20: landscape, passes 1-5 (fd617ae, e9279cc, 7291891, b8c0166, 9a50a0c)
- **Changed:** pass 1 (fd617ae, which also carried the first blocking, `built: true` and the loader): terrain shader
  with tilted beds, scarps and gullies on the elevation data, khaki ground with paths, grass, weeds, flowers, stones,
  konar, almond, river and orchard trees. Pass 2: NE mountain reshaped, scarp bands, tufts in patches, scrub at the
  gorge mouth. Pass 3: beds bunch and pinch out, the NE gorge end lifted 46 m (skyline within ~0.5° of b010), river
  groves. Pass 4: two 5 m crag grids on the visible faces, rock albedo raised after measuring, shrub cushions. Pass 5:
  NE crag as bedded rock with risers and clefts, warmer lighter rock, SE ledges broken, foot scrub. Lowest frame time
  in pass 2: day 7.83 ms, night 8.42 ms.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-2.md` to `-codex-5.md`, 20:53-21:19, realism 3-4, accuracy 3-4)
- **Left:** NE rock soft and in full shade; SE mountain too pale and even; even gully spacing; flat middle field.

## 2026-12-20: data and blocking (run 0)
- **Changed:** 379 reference photos collected (image search and a photo site), satellite, elevation and open map data;
  the plan with the camera fitted on b010; five parts planned (landscape, columns, city, anahita-temple, palace); every
  monument blocked at true size; era `today` only. Measured day 4.6-5.2 ms, night 4.8 ms, start-up ~760 ms. Its own
  commit was rejected on push; the content went out in fd617ae.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex.md`, 20:34, realism 3, accuracy 4)
- **Left:** mountains smooth, walls plain boxes, no ground detail (taken up by the passes above); the `complete` era
  deferred.

## 2026-12-15: first brief
- **Changed:** nothing built; the first brief (`briefs/2026-12-15-task.md`) asked for the scene in both eras.
- **Reviewed by:** none
- **Left:** everything (done from 20 Dec, above).

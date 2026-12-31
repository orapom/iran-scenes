# Fast and beautiful: how to build a scene so that it need not be made light later

The owner, 26 Dec 2026: build it that way from the first line, check speed now and then on the computer and the phone, and never let quality fall.
This is the list; how and why stands in [methods/speed.md](methods/speed.md). The way is yours to choose: if you find a better one that keeps the numbers and the picture, change the entry here.

Marks: **[phone]** gain seen on a real phone, **[measured]** in our tests (computer, or a phone emulated), **[expected]** sound reasons, not proved here yet.
The final list, 30 Dec 2026 (second version 26 Dec, after the shared speed work; then two nights of runs on the owner's phone, 27 Dec, and the first minute, 30 Dec). Emulated figures come from a busy computer, one to three runs each: they show the direction, not the last tenth. **"Nothing to do"** means shared code does it already.
Three tools say how a scene stands, and each has its table of all scenes in chapter E: `node tools/phone-weight.mjs <base url> <id> --points` (this list's limits), `node tools/guard/first.mjs <id>` (the first minute), and at every publish `node tools/guard.mjs <id>` (heavier or slower than live is refused). The rest you tick by reading your own code.

## The one thought behind it
A place may grow with every pass; **the time to its first picture must not.** The opening view has a budget of its own, and what is added elsewhere costs it nothing.

## A. From the first line

### Before building
- [ ] Cut the plan into **units**: a hall, a court, a stretch of garden. Each knows its box, from where it is seen, how it is built, and a light stand-in for afar. **[phone]** (Persepolis: first picture 83.5 to 24.2 s, on a faster line; without the scripts 64 to 21 s)
- [ ] Write down what the **opening view** really shows. Only that is built before the first picture.
- [ ] List the **surfaces** (brick, plaster, tile, wood, cloth...) and plan a few materials for all of them, not one for each part.

### Building
- [ ] `*build(ctx)` is a **generator** with `yield` between and inside parts, no step over 0.5 s on a phone (aim: 8 ms at the desk). A plain `build` stops the page as long as it takes (12.6 s in one scene). It does not make the first picture come sooner, only the page stays alive. **[measured]** (Soltaniyeh's longest step 2.8 to 0.5 s, Kazerun's 13.2 to 1.8 s; shapes the same by checksum)
- [ ] Order: opening view, then the first picture, then the nearest units; far ones when one comes near (`nearPart` in `src/parts.js`). **[measured]** (a jump 13.9 to 3.6 s)
- [ ] What a scene starts by its own clock (a timer, a promise, a second WebGL context) says **`await ctx.shown`** first: before the first picture it stands in its way. **[measured]** (Bishapur 23.1 to 18.8 s, a phone emulated)
- [ ] **The first minute is smooth, even if the loading page stands longer** (owner, 27 and 30 Dec 2026): floor, shaders and parts of the first steps are made behind the bar, by a row in `FIRST` (`src/view.js`) or `behind` beside `build`. Ask `node tools/guard/behind.mjs <build> <id>` whether it pays. **[measured]** (17 of 20 scenes gained: first step up to 6 s before, 0.1 s now, stops of 1 to 3 s gone in seven of them, for 1 to 5 s more loading, 2 to 10 where shaders are slow; smooth scenes of 44: 19 before (counted a little too harshly), 35 now; not on a real phone yet). Anything that is built at the first step away from the set view goes there too: `globalThis.__ld?.behind` is there meanwhile (Masuleh's outer forest: stop 583 to 50 ms)
  It does not help a scene that goes on making parts by where one walks (Persepolis): there only smaller steps do.
- [ ] Files only one state needs: `files: (era) => promise` beside `build`. **[expected]** (new, no scene uses it yet)
- [ ] Late work in **short slices while somebody moves** (8 ms, then twice as long a rest). After a jump on the map only what stands there in a hurry, the rest slowly: slices of 90 ms gave 7 pictures a second. **[phone]**
- [ ] **A scene never veils the picture while one explores** (owner, 27 Dec 2026). A jump, a landing or a part still on its way: one flies, looks and steers meanwhile and comes down when it is ready: nothing to do (`src/explore-way.js`); only the small `sign()` of `src/explore-wait.js` may say so. Check: `node tools/check-jump-flow.mjs <id> <url>` (first movement under 0.3 s, dead 0). A phone emulated, busy computer, three jumps each, before and now: Alaeddin first movement after 1 to 15 s, now 0.03 to 0.14; dead 2 to 14 s, now 0 to 0.3; in the finished place after 11 / 15 / 10 s, now 2 to 3 / 5 to 8 / 9 to 11. Persepolis dead 3 to 31 s, now 0 to 0.7; there, at the same load by turns, after 17 / 4.0 / 3.0 s, now 21 / 5.8 / 3.1 (up to 4 s later: the flight itself, and one comes down only when the picture is whole). Kazerun, Masuleh, Nasir al-Mulk: dead 0 to 3 s, now 0 to 0.3.
- [ ] Shaders nobody waits for come one in 1.2 s while somebody walks: nothing to do (`src/shader-wait.js`). It spreads them, it saves none: walking 34-42 to 48-52 pictures a second in one scene, no gain in another, jumps up to a fifth slower. Fewer shaders is what helps. **[measured]**
- [ ] Heavy sums (levels of detail, floors, sheets) in a **worker**; the shared way is `src/beside.js`. `build()` waits for one only with `yield promise` (or `yield* B.all()`) where `ctx.soon` is true, else a view made in one go would hang. **[measured]**
- [ ] Figures, birds, cars and flags of the shared libraries are made by workers before the scene asks: `node tools/shapes-ahead.mjs <dist> <id>` once the scene has its people (`src/lib/README.md`, "Made ahead"); build crowds with `yield* peopleSteps()`. **[measured]** (a phone slowed four times: 0.6 to 3 s less work of the page in seven scenes)
- [ ] **Look for work done again and again before anything else**: profile the build (`PLAIN=1 node tools/build.mjs <id>`), and ask of the dearest function how often it gets the same input. One outline remade for every point was 2 of 4.8 s in Kazerun. Workers gave a tenth of that. **[measured]**
- [ ] Count waiting **by the clock, not in pictures**: a phone draws six a second while opening. **[measured]**

### Materials and shaders
- [ ] The first picture's shaders are asked for **as the page opens**, from a list written beforehand: nothing to do, `publish-part.sh` writes the list anew (`site/ahead.js`; src/cooked/README.md, "Shaders asked for ahead"). **[measured]** (a phone emulated: Imam Reza 27.8 to 20.8 s until the scene stands, Golestan 7.9 to 6.8, Nasir al-Mulk nothing; one whose card cannot be asked 43.7 to 39.8 and 34.1 to 29.3; not on a real phone yet)
  They do not make a shader cheaper: while they are made, whoever asks the card anything waits. So what is asked during the build (`getParameter`, `getImageData`, a picture read back) costs more now.
- [ ] Tiles drawn by one function of the scene can be **painted by workers from orders** (`src/painted.js`, one line). **[measured]** (Imam Reza, with the list: 20.8 to 16.4 s; 0.7 MB more to fetch and still 1.4 s sooner at 1.5 Mbit/s)
- [ ] Every shader costs a phone 56 to 93 ms. What differs between two like surfaces is a **number (uniform) or a picture, never shader text**. **[measured]** (390 to 250 in one scene; before the first picture 179 to 61 in Nazar, mirrors included, first picture 24-26 to 18-21 s)
  Not to the end: in Persepolis, going from 224 to 186 by letting materials with different numbers share one made each picture 40 to 60 % dearer, as the numbers are sent anew at each change of material. Measure a picture too, not only the count.
- [ ] The number of lamps stays **the same all day**: a lamp not needed gets intensity 0, a sun that is to throw no shadow `shadow.intensity = 0`. Never toggle `visible` or `castShadow`: every lit shader is made anew. **[measured]** (Akbarieh's first dusk: 1.3 s of standstill to 0.05 on a phone emulated, 1.4 to 0.1-0.4 on a computer; in the other 43 scenes the first change to night stops for 0.4 s at most)
- [ ] Lamps that give no light are left out of the shaders: nothing to do (`src/dark-lamps.js`). **[phone]** (Imam Ali's first picture 19.7 to 16.9 s)
- [ ] What a scene adds late has the hour's colour from its first picture: nothing to do, unless you ask for shaders yourself before it hangs in the scene: then `ctx.grade?.(part)` first. **[measured]** (`tools/check-twice.mjs`)
- [ ] Two-sided and transparent only where it must be; matt far things with the plain Lambert light. **[measured]** (Lambert)
- [ ] **One key for one text**: `customProgramCacheKey` says what changes the shader's text, not the surface's name; two names for one text are two shaders. **[measured]** (at the opening Masjid al-Haram 92 to 80, Imam Reza 77 to 72, every surface's text as before). Check: `node tools/twin-shaders.mjs <id> <port>`.
- [ ] A mirror (three's `Reflector`) draws the scene again: one where the place has one, kept while the eye rests. It asks for no shaders of its own any more (`src/mirror-programs.js`, nothing to do; a mirror made by hand gets twice the shaders). **[measured]** (a small garden: 165 to 85 shaders, first picture 25.4 to 16.3 s, emulated). Check: `node tools/check-mirrors.mjs <base url> <id>`.

### Textures
- [ ] **As fine as they are seen**: decide points per metre from the nearest a visitor can stand. Full size only near, smaller levels beyond. **[phone]** (Persepolis: 1,114 to at most 121 MB during the run)
- [ ] A small tile that repeats plus a mask for wear and dirt instead of one large sheet for a wall; one sheet shared by all who use that stone. Joints and wear must not show the repeat. **[expected]**
- [ ] Inscriptions, carpets and other single works keep their full detail near by: save on what nobody can see, not on them.
- [ ] **A sheet of numbers keeps only the channels the shader reads**: bump, glow, a mask: `texture.format = RedFormat` (a quarter); a normal map, or glow and roughness: `RGFormat` (half; three.js works out a normal's third number, but a shader text of your own that reads `normalMap` must do so itself). The canvas stays as it is.
  Phones never make such sheets small, so this is the only saving there. **[measured]** (Imam Reza 909 to 570 MB, Golestan 230 to 194, the Arg 221 to 175; the same picture)
- [ ] Shadow pictures hold depth only (`target.userData = { depthOnly: true }`). **[measured]** (1,177 to 675 MB)
- [ ] The sun's shadow map is 16 bits deep on phones: nothing to do (`src/fit.js`), if the light's bias is at least 6 / 65535 of its range. **[measured]** (34 MB less for a map of 4096; only hairlines at shadow edges differ, compared by day and, 26 Dec 2026, by night in six scenes)

- [ ] Slow drawn sheets go through `sheet()` and come **ready made** to phones (`src/cooked/README.md`, the rule below). **[phone]** (Alaeddin after a jump 5 to 27 pictures a second, longest stop 11.2 to 2.5 s, textures 490 to 293 MB)

### Shapes
- [ ] Keep the **index**: no `toNonIndexed()` before merging without need. **[measured]** (shapes about halved, with 16-bit normals)
- [ ] What repeats is instanced; what is merged is merged **per unit**, never across the whole site, or nothing can be left out. **[measured]**
- [ ] **An upright phone sees a fifth of the round**: a set of many things (grass, stones, trees, houses) and a large mesh stand in **cells**, so that three.js leaves out what is outside the picture: `cut()`, `inCells()`, `meshInCells()`, and `roamCells()` for a tile that travels with the eye
  (`src/lib/cells.js`). A line each; the picture stays the same. **[measured]** (triangles just gone in: Damavand 3.5 to 2.2 M, Susa 2.5 to 1.6, Hormuz 1.4 to 1.0; little where one looks at the whole from outside: Masuleh 2.3 to 1.9, Soltaniyeh 2.2 to 2.0)
- [ ] Far levels for everything heavy, leaving out only what is under ONE pixel. No more triangles than points in the picture (about 1.1 million on a phone). **[phone]** (Bishapur's opening 3.8 to 1.8 million, walking 17.5 to 23 pictures a second)
- [ ] What cannot be seen from a room or court is not drawn. **[measured]** (1,008,000 to 572,000 triangles)
- [ ] **What is outside the picture or behind a wall is left out by shared code**: one entry in `CULL` of `src/view.js` (`src/lib/cull.js`, its README). **[measured]** (12 scenes, phone view, processor slowed four times, standing on the ground: 0.4 to 2.1 ms a picture less, Masuleh 1.08 to 0.52 M triangles and 9.8 to 7.7 ms, Nasir al-Mulk 11.5 to 9.4, Kazerun 285 to 184 draws and 22.1 to 20.2 ms; turning and walking from no gain to 1.8 ms less;
  table in [methods/speed.md](methods/speed.md), "Culling for every scene"; not on a real phone yet.) Try each new scene: `node tools/check-cull.mjs <id> <url> --phone` says the gain and every hole. Nothing or too little gained, not switched on: Persepolis and Bishapur (tiles and levels of their own; both slower with it), Nazar, Shazdeh, Saadabad, Susa, Kandovan, Alamut and nine others.
- [ ] Empty sets and still things cost nothing any more: nothing to do (`src/empty.js`, `src/still.js`). **[phone]** (Kazerun 28 to 22 ms a picture; 2.0 to 2.4 ms in three scenes)
- [ ] What never moves is told so (`calm.js` in Persepolis, `idle.js` in the shrine). **[measured]**
- [ ] **Nothing is blurred over the picture on phones** (`backdrop-filter`): the card blurs what lies behind each pane anew in every picture. Done for all pages (`.noblur` in `site/style.css`); a new pane needs only a ground solid enough to read on. **[phone]** (Bishapur's gate 30.5 to 41.8 pictures a second; Kazerun 4 % more)

### Floors and numbers
- [ ] Walking floors come **ready made** to phones (`node tools/cook/floors.mjs`, `src/cooked/README.md`); a change of the ground asks for it again. **[measured]** (the way in 4.2 and 6.5 s to 1.0 and 1.1 s in one shrine)
- [ ] Walking floors come in **squares round the visitor**, made by a worker, not read back from the graphics card. **[phone]** (reads 10.2 to 0.5 s, jumps 11 to 26 pictures a second)
- [ ] Give a shape's numbers to all who need them **before** they are let go. Never `getBufferSubData` or `readPixels` during a walk. **[phone]**

## B. Check while building, not at the end

| When | On the computer | On the phone |
|---|---|---|
| After each new unit | frame time at the unit (`shot.mjs --gpu`), nothing else slower | `node tools/phone-weight.mjs <url> <id>`: what is over the budget |
| After each pass | opening, a walk, three jumps, change of state, day and night; `tools/check-freeze.mjs` | the same run with `--csv docs/phone-weight.csv`, compared with the last row |
| After a change for speed | `tools/same-view.mjs` old against new, and old against old for the noise | the same with `--phone`; two blind judges |
| After a big step | | a real phone: `/phone/`, the text kept in the scene's log (short: two minutes; full: a tour over ten places of the site map) |

- One run proves nothing: old and new in turn, several times. A scene may be faster in one figure and slower in another: write both down.
- What a new unit adds to the **first picture** must be nothing. If it does, it was built too early.
- Over the budget: mend it **in the same pass**. Later it costs a pass of its own.

### The measuring pages (`/phone/`, `src/numbers/`, 27 Dec 2026)
- **Short** (`?numbers=1`) and **full** (`&full=1`): opening split into fetching, script, shaders, sending, waiting; up to ten places that differ, each a jump timed from the tap, standing, turning, walking, looking up; flying, day and night, weather, map, the opening again (slower than at first: heat or memory), a place seen before, the other state. A page that dies goes on at the same step.
- **Two ways in turn** (`&pair=cook`, `&pair=pace`): a trial of each, then A B B A, each run with shaders the phone has not kept. Called better only where the difference is larger than that between equal runs. A new comparison is one entry in `src/numbers/judge.js` (`WAYS`): the address that turns the other way on, and the figures that decide.
- **By cable**: `node tools/phone-run.mjs <id> --kind full` opens one tab of our site in the phone's Chrome, waits and writes the figures to `.work/phone-runs/`; it never sees other tabs. `--local <port>` measures a build that is not published.
- **From high above** (owner, 27 Dec 2026: roaming over the whole place from very high, zooming in and out, must be smooth too): part of the full run, alone with `&full=1&high=1` (`--kind high` on a real phone): up to 40, 150, 400 and 1000 m or the
  scene's ceiling, standing, a full circle, down to the ground at once and up again, the wheel. Goal on a phone: **30 pictures a second or more, no stop over 0.5 s, under 900 thousand triangles**, and nothing one sees from there missing or worse.
- On an emulated phone: `node tools/phone-weight.mjs <url> <id> --query full=1` (or `--query "pair=pace&start=1"`).

### The guard: no scene gets heavy again unseen (28 Dec 2026)
- **A new scene** begins with `node tools/new-scene.mjs <id>`: a small walkable court, built in steps, with workers, shared surfaces, cells, far levels and a hall that is let go when nobody is near (`places/_template/scene/README.md`). It opens with 9 shaders, 27 in all, and at most 36 thousand triangles.
- **At every publish** `tools/guard.mjs` measures the scene for about a minute (more where browsers wait for a place): shaders before the first picture and in all, draws, triangles in the opening view, at three places of its map, always the same, and one new one (the largest of four directions) and from 40, 120, 300 m and the ceiling, sheets and shapes on the card, readings while walking.
  Each publish is a row in `places/<id>/weight.csv`; `places/<id>/shaders.json` lists its shaders and which file its triangles come from. Both are written by the tool only.
- **It stops a publish only on a count** that is over the limit below AND more than the noise above the scene's own best since the last written reason, AND again in a second measuring, after taking off what the live version itself gained since its last row, measured in the same minutes (so shared code is not held against a scene). A place never measured before, and a scene that was never live, are held to the limits themselves; a live scene without a table is compared with what is live. If the scene does not open in two tries, or the second measuring fails, the publish stops too; if it cannot measure for another reason (no browser), it says so and lets it pass. A scene over a limit is not blocked, only kept from getting worse. `WHY="the reason"` before the publish line lets it pass; the reason stands in the table and the scene is measured against that row from then on.
- **Under the limit** it says what grew and by which file. **Seconds only speak**: first picture and longest stop are written down, never decide.
- **Why so.** Three scenes, three runs each, the computer's load between 9 and 60: shaders and draws the same but for one draw, triangles within 0.7 %, sheets the same, shapes within 0.4 % (in a fourth, whose parts still came, 45 and 49 shaders in all); the first picture 2.2 to 4.7 s. What counts as noise is wider than that: 4 % and at least 25 thousand triangles, 2 shaders before the first picture, 6 in all, 5 % of the draws, 3 % of the MB (`tools/guard/limits.js`).
- It also names, as hints: shaders that differ only by numbers, canvases kept after they went to the card, a mirror that never rests, things finer than the screen from above, and what `tools/guard/source.mjs` reads in the source (work done anew at every picture, reading back, `backdrop-filter`). A line that is right as it is gets `// guard: <why>` behind it.
- **The first minute** (30 Dec 2026; owner: "really laggy and slow from start to end"). The counts are taken when all has arrived and never saw it. So the guard then opens the scene on a phone four times slower than the computer, steps in and walks for thirty seconds, a quarter turn every five
  (`tools/guard/first.mjs`): pictures a second (30 wanted), longest stop (250 ms), late work (2 s: what pictures took beyond a usual one, where one takes over 50 ms and twice the usual), with loading and first step beside them. Good enough passes at once.
  Else what is live is measured in turn, and where it looks worse both once more; **stopped is what is worse than live in both rounds**: a seventh fewer pictures, or a stop or late work 1.4 times as long (and 150 ms, 1 s more). A slow scene is not blocked, only kept from getting slower. A longer loading page is no fault (owner, 27 Dec). A row in `places/<id>/first-minute.csv`.
  It takes about a minute, up to five where it has to compare. By hand, without a verdict: `node tools/guard/first.mjs <id> [<id>...|all] [--desk] [--more behind=1]`.
- By hand while building: `node tools/guard.mjs <id>`.
- What it cannot see: a real phone's heat and memory, the walk between its places, night, the other state, weather. For those the runs above stay.

### Ready made or drawn: a rule, no trial (28 Dec 2026; owner, 27 Dec: a criterion, not a trial for every scene)
`tools/cook/rule.mjs`, the same for all scenes: 1. drawn by a worker (and so kept on the device): stays drawn (neither tool below can tell these yet: leave such a sheet out by hand). 2. Under **50 ms** on the phone: stays drawn. 3. Else ready made, the most ms saved for each KB first, until the scene's **30 MB** for a whole visit are full (the packed blocks; the plain levels a phone takes when it has room come on top). 4. The rest stays drawn.
- **Is a scene worth it?** `node tools/sheets.mjs <id>` opens the scene, takes the time from stroke to stroke on every sheet and says what the rule makes of it. Run it when a scene opens slowly or got many new sheets. A phone takes 3.5 times this computer's time (scripts of three openings: 3.2, 3.5, 4.3).
- **Which sheets are cooked** is decided by `tools/cook.mjs --rule`, with the scene's own times from `sheet()` and the real KB, not by that estimate.
- **How good the estimate is.** Against Alaeddin's own times, size by size: 4.9 s instead of 4.5 on the computer; 23 of 181 sizes fall on the other side of the 50 ms, some of them far (240 ms on the phone taken for 21, 10 for 142). Good for a scene as a whole, not for a single sheet. It misses what is reckoned before the first stroke after an `await`, and gives a shared work canvas to one sheet only.
- **Why 50 ms and 30 MB** (counted on the computer, times 3.5). Alaeddin, its own times: 53 of 259 sheets hold 13.0 of 15.1 s of drawing, in 20 of 54 MB; the 206 below 50 ms take 10 ms each. By the estimate everything over 50 ms fits into 30 MB in Imam Ali, Nasir al-Mulk, Kazerun and Masuleh too; in Imam Reza 27 of 55 do not.
- **What the estimate names** (seconds of drawing on a phone that would go, MB): Imam Reza 6.6 s, 30 MB; Imam Ali 4.3 s, 13 MB; Nasir al-Mulk 1.5 s, 12 MB; Kazerun 0.7 s and Masuleh 0.6 s: hardly worth it. Those scenes still have to hand their sheets through `sheet()` (`src/cooked/README.md`).
- **Not yet checked on a phone**, so nothing live has changed: Alaeddin keeps its file with all sheets (97 MB; by the rule 45 MB with the plain levels). Open: the sheets that stay drawn also stay whole in memory. After one check on two unlike scenes `node tools/cook.mjs <id> <dist> --rule` becomes the usual way.
- It cannot see what the browser's drawing thread does after the script (large blurs, many paths): such a sheet looks cheaper than it is.

**The other means, each with its number and its tool**, so that nobody has to try: shaders 60 and 120 (guard); triangles 900 thousand (guard); a thing with more than one triangle for four points of the screen from above, over 20 thousand: far level or cells (guard, "finer than the screen"); a mirror over a thousand triangles while one stands: let it rest (guard); more than two shaders that differ by numbers: uniforms (guard); more than 40 MB of canvases kept: let them go (guard); a reading on a walk: none (guard).

### Limits
Shared, in `src/numbers/budget.js` (warnings, not refusals), for an emulated phone:

| | at most |
|---|---|
| Textures, shapes, drawing targets | 256, 160, 64 MB |
| Shaders | 120 in all, 60 before the first picture |
| Draws, triangles while walking | 300, 900,000 |
| First picture | 15 s (aim: under 10) |
| First step after "explore" | 10 s |
| Longest step of the build | 0.5 s |
| Longest stop after the first picture | 0.7 s |
| Walking, and after a jump | at least 40 pictures a second |
| Own work while walking | 8 ms a picture |
| Reading from the card, whole run | 0.5 s |
| Change of state: where one stands moves | 0.5 m at most |

On the computer: about 6 ms a frame at 2560 x 1600 on an M3 Pro. No scene held all of these on a real phone when the list was written. They are set from what the lighter scenes keep in the emulation.

The tour of all places on a real phone is the last word; `[phone]` lines above come from it.

## C. Quality comes first
- Nothing goes live whose picture is worse: near and far, day and night, both states, desktop and phone.
- Save in this order: what nobody sees; what is there twice; what is finer than the eye can tell; when things are made. **Never the subject itself.**
- If only a loss would help, leave it, and write down what is too heavy.

## D. What we tried and would not do again
- Waiting to build an interior until the visitor enters: 4 to 10 s of standstill.
- Leaving out what is smaller than 2 pixels instead of 1: battlements of a far fortress vanished.
- Hiding what stands behind low or open walls: visible things went missing.
- A sharpness that changes in many steps while one moves: each change stops the picture.
- Making corners equal by index in every scene: 5 % of the memory for 0.2 s of building. It pays only where shapes are made face by face, as in Persepolis.
- A mirror given the screen's shaders without its own fog and background colours: the pool of one palace came out wrong. `tools/check-mirrors.mjs` finds it.
- Putting a gain down after one scene: the pace of shaders while walking helped two of three. Measure more than one.
- Sending a scene ready-made as large files: 43 s against 9 s to the first picture on a slow line. Small levels first is being tried.

## E. All scenes: kept and missing
An emulated phone (each shader 75 ms of the card, the processor slowed twice), **one run each on a computer that others used too**: a first picture can be off by half, memory and counts hardly. (The Arg gave 23.7 s here and 16.5 to 19.1 s in turn with its version before, which gave 17.2 to 22.8.) "Of" counts only what the run could measure. Rows of 27 December count as "shaders before it" what the card was really given; earlier ones also what only stood in the queue.
Written by `node tools/phone-weight.mjs --from runs.json --table docs/PERFORMANCE.md` (or `--table` with a run of `all`).
<!-- table: tools/phone-weight.mjs --table -->
| Scene | Measured | Kept | Missing |
|---|---|---|---|
| prophets-mosque | 2026-12-26 | 17 of 17 | nothing |
| shahr-e-sukhteh | 2026-12-26 | 17 of 18 | longest step of the build 884 ms |
| bagh-e-nazar | 2026-12-26 | 17 of 18 | longest step of the build 587 ms |
| golestan-palace | 2026-12-26 | 16 of 17 | longest stop after the first picture 1883 ms |
| masuleh | 2026-12-27 | 16 of 17 | longest step of the build 739 ms |
| tomb-of-ferdowsi | 2026-12-26 | 16 of 17 | longest step of the build 1917 ms |
| akbarieh-garden | 2026-12-26 | 16 of 17 | longest step of the build 1884 ms |
| si-o-se-pol | 2026-12-26 | 16 of 17 | longest step of the build 843 ms |
| dowlatabad-garden | 2026-12-26 | 16 of 17 | longest stop after the first picture 1350 ms |
| lut-kaluts | 2026-12-26 | 16 of 17 | longest step of the build 1144 ms |
| soltaniyeh | 2026-12-27 | 16 of 17 | longest step of the build 512 ms |
| naqsh-e-rostam | 2026-12-26 | 17 of 18 | longest step of the build 717 ms |
| narges-plain | 2026-12-26 | 10 of 11 | longest step of the build 754 ms |
| dasht-e-barm | 2026-12-26 | 10 of 11 | longest step of the build 1574 ms |
| saffron-fields | 2026-12-26 | 16 of 17 | triangles while walking 1249k |
| pishkuh | 2026-12-26 | 16 of 17 | longest step of the build 2942 ms |
| raffaello-wreck | 2026-12-26 | 10 of 11 | longest stop after the first picture 867 ms |
| carrier-wreck | 2026-12-26 | 10 of 11 | longest step of the build 772 ms |
| radkan-tower | 2026-12-26 | 15 of 17 | longest step of the build 1171 ms; triangles while walking 1106k |
| hormuz-island | 2026-12-26 | 15 of 17 | longest step of the build 879 ms; triangles while walking 905k |
| chogha-zanbil | 2026-12-26 | 16 of 18 | longest step of the build 978 ms; triangles while walking 1257k |
| falak-ol-aflak | 2026-12-26 | 15 of 17 | longest step of the build 2391 ms; longest stop after the first picture 1047 ms |
| taq-e-bostan | 2026-12-26 | 15 of 17 | longest step of the build 2411 ms; longest stop after the first picture 1033 ms |
| alamut-castle | 2026-12-26 | 16 of 18 | longest step of the build 933 ms; triangles while walking 990k |
| kandovan | 2026-12-26 | 15 of 17 | longest step of the build 2216 ms; triangles while walking 1027k |
| bishapur | 2026-12-26 | 16 of 18 | after a jump 29 pictures a second; triangles while walking 1256k |
| baqi | 2026-12-26 | 16 of 18 | longest step of the build 1783 ms; moved by the change of state 1.64 m |
| apadana-of-susa | 2026-12-27 | 17 of 18 | longest step of the build 1155 ms |
| tang-e-tikab | 2026-12-26 | 14 of 17 | longest step of the build 4072 ms; longest stop after the first picture 1533 ms; after a jump 32 pictures a second |
| saadabad-palace | 2026-12-26 | 14 of 17 | longest step of the build 1507 ms; longest stop after the first picture 1117 ms; shaders in all 121 |
| persepolis-site | 2026-12-26 | 15 of 18 | longest stop after the first picture 1433 ms; after a jump 24 pictures a second; the page's own memory 2134 MB |
| takht-e-soleyman | 2026-12-26 | 14 of 17 | longest step of the build 1697 ms; longest stop after the first picture 752 ms; triangles while walking 922k |
| shapur-cave | 2026-12-26 | 15 of 18 | longest stop after the first picture 900 ms; after a jump 14 pictures a second; triangles while walking 1207k |
| imam-ali-shrine | 2026-12-27 | 12 of 17 | first picture 18.7 s; shaders before it 69; longest step of the build 1563 ms; longest stop after the first picture 767 ms; shaders in all 138 |
| shazdeh-garden | 2026-12-26 | 14 of 17 | longest step of the build 1899 ms; longest stop after the first picture 867 ms; triangles while walking 1210k |
| kazerun-bazaar | 2026-12-26 | 14 of 18 | shaders before it 62; longest step of the build 510 ms; own work while walking 13.4 ms; shapes 248 MB |
| bayn-al-haramayn | 2026-12-27 | 13 of 17 | shaders before it 61; longest step of the build 664 ms; shaders in all 170; textures 285 MB |
| damavand | 2026-12-27 | 16 of 17 | longest stop after the first picture 851 ms |
| sabalan | 2026-12-27 | 14 of 17 | shaders before it 63; longest step of the build 3012 ms; longest stop after the first picture 1034 ms |
| arg-karim-khan | 2026-12-27 | 15 of 17 | first picture 15.2 s; longest step of the build 2687 ms |
| imam-reza-shrine | 2026-12-27 | 12 of 17 | shaders before it 73; longest step of the build 1072 ms; shaders in all 142; textures 746 MB; reading from the card 0.6 s |
| masjid-al-haram | 2026-12-27 | 12 of 17 | shaders before it 68; longest stop after the first picture 1272 ms; own work while walking 10.7 ms; triangles while walking 1184k; shaders in all 177 |
| nasir-al-mulk | 2026-12-26 | 11 of 17 | first picture 21.7 s; shaders before it 68; longest step of the build 3670 ms; longest stop after the first picture 1233 ms; textures 394 MB; reading from the card 1.3 s |
| alaeddin-hossein-shrine | 2026-12-27 | 7 of 17 | first picture 20.6 s; shaders before it 80; longest step of the build 836 ms; longest stop after the first picture 950 ms; walking 39 pictures a second; after a jump 37 pictures a second; own work while walking 8.7 ms; shaders in all 206; textures 298 MB; the page's own memory 769 MB |
<!-- end of table -->

### The first minute of all scenes
From the opened page into explore mode and thirty seconds on foot, a phone emulated four times slower than the computer, no ready-made sheets, **one run each on a busy computer**: a stop can be off by half, so read it for the order and for who does it (`node tools/guard/first.mjs all --dist <build> --dusk --out x.csv`, then `--table x.csv`).
Wanted: 30 pictures a second, no stop over 250 ms, late work under 2 s. "Shaders": made only when first drawn or waited for; "floor": the walking floor is read when one steps in; "building": the scene goes on making parts. What helps: `FIRST` in `src/view.js` (made behind the loading page; `node tools/guard/behind.mjs <build> <id>` says whether it pays), ready-made floors (`src/cooked/README.md`), smaller steps.
<!-- first minute: tools/guard/first.mjs --table -->
| Scene | Loading s | First step s | Pictures a second | Longest stop ms | Late work s | First night: stop ms | Mostly by |
|---|---|---|---|---|---|---|---|
| shahr-e-sukhteh | 4.1 | 0.1 | 60 | 33 | 0.0 | 17 | smooth |
| tang-e-tikab | 6.9 | 0.1 | 60 | 50 | 0.0 | 33 | smooth |
| radkan-tower | 3.3 | 0.2 | 60 | 33 | 0.0 | 33 | smooth |
| golestan-palace | 5.9 | 0.1 | 60 | 50 | 0.0 | 17 | smooth |
| damavand | 4.3 | 0.0 | 60 | 17 | 0.0 | 33 | smooth |
| tomb-of-ferdowsi | 7.5 | 0.1 | 60 | 50 | 0.0 | 17 | smooth |
| akbarieh-garden | 5.1 | 0.1 | 60 | 50 | 0.0 | 83 | smooth |
| si-o-se-pol | 2.3 | 0.2 | 60 | 33 | 0.0 | 17 | smooth |
| dowlatabad-garden | 2.8 | 0.3 | 59 | 50 | 0.0 | 33 | smooth |
| lut-kaluts | 5.3 | 0.0 | 60 | 33 | 0.0 | 17 | smooth |
| chogha-zanbil | 5.8 | 0.1 | 60 | 33 | 0.0 | 17 | smooth |
| falak-ol-aflak | 6.2 | 0.1 | 60 | 17 | 0.0 | 17 | smooth |
| takht-e-soleyman | 4.3 | 0.3 | 59 | 33 | 0.0 | 17 | smooth |
| narges-plain | 2.3 | 0.0 | 60 | 33 | 0.0 | 83 | smooth |
| dasht-e-barm | 4.9 | 0.0 | 60 | 50 | 0.0 | 33 | smooth |
| raffaello-wreck | 3.5 | 0.0 | 60 | 33 | 0.0 | 17 | smooth |
| carrier-wreck | 4.1 | 0.0 | 59 | 33 | 0.0 | 17 | smooth |
| kandovan | 5.4 | 0.4 | 59 | 67 | 0.1 | 33 | smooth |
| saadabad-palace | 4.1 | 0.2 | 59 | 50 | 0.1 | 17 | smooth |
| shazdeh-garden | 6.9 | 0.4 | 59 | 83 | 0.1 | 67 | smooth |
| nasir-al-mulk | 7.0 | 0.1 | 53 | 100 | 0.1 | 67 | smooth |
| sabalan | 17.4 | 0.1 | 60 | 117 | 0.1 | 33 | smooth |
| soltaniyeh | 8.1 | 0.5 | 59 | 67 | 0.1 | 17 | smooth |
| naqsh-e-rostam | 6.4 | 0.3 | 59 | 83 | 0.1 | 33 | smooth |
| hormuz-island | 3.9 | 0.0 | 59 | 100 | 0.2 | 17 | smooth |
| taq-e-bostan | 4.1 | 0.3 | 59 | 217 | 0.2 | 33 | smooth |
| bayn-al-haramayn | 8.7 | 0.1 | 57 | 100 | 0.2 | 50 | smooth |
| imam-reza-shrine | 19.3 | 0.1 | 54 | 67 | 0.3 | 17 | smooth |
| bagh-e-nazar | 6.2 | 0.5 | 56 | 83 | 0.4 | 33 | smooth |
| baqi | 7.7 | 0.1 | 59 | 217 | 0.4 | 117 | smooth |
| apadana-of-susa | 11.4 | 0.7 | 58 | 100 | 0.5 | 83 | smooth |
| imam-ali-shrine | 17.2 | 0.1 | 45 | 150 | 0.9 | 67 | smooth |
| kazerun-bazaar | 11.0 | 0.1 | 34 | 100 | 1.7 | 67 | smooth |
| shapur-cave | 12.7 | 0.7 | 55 | 200 | 1.8 | 33 | smooth |
| alamut-castle | 5.4 | 0.6 | 59 | 267 | 0.3 | 33 | floor |
| masuleh | 8.0 | 0.2 | 58 | 567 | 0.6 | 33 | building |
| bishapur | 9.0 | 1.1 | 58 | 600 | 0.8 | 33 | building |
| arg-karim-khan | 19.4 | 1.0 | 57 | 683 | 0.8 | 33 | shaders |
| pishkuh | 8.3 | 0.4 | 55 | 317 | 0.9 | 50 | ? |
| prophets-mosque | 12.1 | 0.1 | 55 | 383 | 2.0 | 367 | floor |
| alaeddin-hossein-shrine | 39.5 | 0.3 | 48 | 217 | 2.0 | 167 | building, floor |
| saffron-fields | 3.4 | 0.0 | 48 | 300 | 4.9 | 133 | building, fit |
| persepolis-site | 7.0 | 0.3 | 47 | 300 | 5.0 | 217 | building, fit |
| masjid-al-haram | 10.2 | 0.1 | 30 | 2083 | 5.2 | 183 | building, shaders |
<!-- end of first minute -->

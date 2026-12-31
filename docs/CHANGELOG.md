# Changelog of the shared work

Everything that is not one scene's own: libraries (`src/lib/`), engine, explore mode, site map, loading, the pages, tools, rules. One entry per change, newest first, in the same commit.
Form: `places/_template/CHANGELOG.md`, with a line **Touches** (which scenes or pages). Rule: CLAUDE.md, "The change log says why, in detail". Check: `node tools/check-changelog.mjs shared --range origin/main..HEAD`.
The log begins on 28 Dec 2026. The entries before that day's 13:00 were written afterwards from the workers' own notes and the commits; where a reason or a figure was not noted, it is not given. Older shared work: `git log -- src/lib src/pages src/explore.js src/engine.js tools`.

## 2026-12-31 13:55: the figures of ordinary visits come from GitHub Pages too (`src/visits/address.js`)
- **Why:** the owner asked for figures from the real devices of visitors; most open the GitHub address, and there nothing was measured, because the receiver's full address was left out until the owner had decided whether the account's name in it may be public. The owner on 31 Dec: it is fine.
- **Changed:** `AWAY` from empty to `https://iran-scenes.moparo.workers.dev/visit`. With it the line that says what is sent, and its switch, show on GitHub Pages as they do at Cloudflare. `cloudflare/README.md` says so.
- **Tried and dropped:** nothing else tried.
- **Touches:** the main page and every scene at the GitHub address. The Cloudflare address sends to itself as before.
- **Checked:** a local build of Masuleh, computer and emulated phone: one message of 294 and 292 bytes to this address on leaving, no errors; with the switch off none; the line stands in the scene and on the main page, nothing wider than the page. The receiver refused these (403), as it must: they came from neither of the site's addresses. An accepted one can only be seen on the live site, after this push.
- **Left:** figures of real phones: they come with the visits; read them with `gh workflow run visits.yml`.

## 2026-12-31 07:05: the wind in flags is worked out on the device's other cores before a scene asks for it (`src/lib/cloth/`)
- **Why:** as for people (entry below): the loop of a flag in one strength of wind is 30 to 50 ms of a solver at the desk; the shrine of Sayyid Ala al-Din Husayn opens with three.
- **Changed:** the solver's recording moved from `loops.js` to `record.js`, which a worker (`loops.job.js`) runs too; the page lays the answer into the same texture.
- **Tried and dropped:** nothing else tried. Of the task's six libraries two were done already: the drawn mirror work (only this shrine has it, 21e6be8e) and its low plants (its own `early.js`; a worker's side for `plants/low` was written, nobody asked it for anything, and it was taken out again).
- **Touches:** the shrine of Sayyid Ala al-Din Husayn; the flags of Chogha Zanbil and Shapur's cave use no solver.
- **Checked:** its three loops both ways: the same numbers. Ms of the page before / after, middle of three: 375 / 0.
- **Left:** a change of wind is still worked out by the page, 1.5 ms a picture.

## 2026-12-31 07:05: the bodies of cars are made on the device's other cores before a scene asks for them (`src/lib/cars.js`, `src/lib/cars/`)
- **Why:** as for people (entry below): 18 bodies in the shrine of Sayyid Ala al-Din Husayn, 0.3 s at the desk.
- **Changed:** the list of bodies and the making of one moved from `cars.js` to `cars/shapes.js`, which the worker (`shapes.job.js`) reads too; two bodies a message.
- **Tried and dropped:** nothing else tried.
- **Touches:** the shrine of Sayyid Ala al-Din Husayn. Tang-e Tikab, the only other scene with these cars, asks for none while it opens: a third to measure does not exist.
- **Checked:** all 25 bodies in 3 grades with Iranian and Saudi plates both ways: the same numbers. The shrine, ms of the page before / after, middle of three: 948 / 0.
- **Left:** a full body that is wanted as one comes near is still made by the page, one at a time.

## 2026-12-31 07:05: the shapes of birds are made on the device's other cores before a scene asks for them (`src/lib/birds/`)
- **Why:** as for people (entry below): one bird drawn after nature takes 110 to 150 ms at the desk, half a second and more of the page on a phone slowed four times.
- **Changed:** new `shapes.js` (the shape of a species at a level, taken out of `flock.js`) and `shapes.job.js`; a worker makes all three levels of a species in one answer, since they share their table of feathers. `birdShapes()` waits for it. The lists name the species.
- **Tried and dropped:** one answer a level: the table of feathers would lie on the card three times.
- **Touches:** scenes with birds from the library: Bagh-e Nazar, Baqi, Bayn al-Haramayn, Imam Ali, Imam Reza, the Prophet's Mosque, Shapur's cave, Soltaniyeh, Takht-e Soleyman, Tang-e Tikab, Taq-e Bostan, the shrine of Sayyid Ala al-Din Husayn.
- **Checked:** every species at every level both ways, twice in the same worker: the same numbers. Ms of the page before / after (phone slowed four times, middle of three): Bagh-e Nazar 650 / 0, Imam Reza 505 / 0, Shapur's cave 532 / 0, Bayn al-Haramayn 106 / 0. The rest: entry below.
- **Left:** a real phone.

## 2026-12-31 07:05: the shapes of people are made on the device's other cores before a scene asks for them (`src/shapes-ahead.js`, `src/lib/people/`)
- **Why:** shared libraries make their shapes on the page's own thread: of 4.1 s of parts in the shrine of Sayyid Ala al-Din Husayn about 1.35 s, four to six times as long on a phone (its session, 30 Dec, 23:5x), and the owner wants the cores used (30 Dec). A crowd is made in the middle of a call that cannot wait, so a worker asked at that moment comes too late.
- **Changed:** what a scene will ask for is known beforehand. New `src/shapes-ahead/<id>.js`, written by `tools/shapes-ahead.mjs` (each state, phone and computer, noon and night), names the shapes; `src/view.js` hands them to the workers of `src/beside.js` while the scene's files are still on their way; `geometryFor()` finds them lying there or makes them as ever. `peopleSteps()` waits for those on their way and asks for the rest; `makePeople()` cannot wait and takes what is there.
  Two scenes that ask in the first moment of their build hold it back for the workers, 2.5 s at most (the Prophet's Mosque, Hormuz). `beside.js`: work that is wanted later stands behind a scene's own (`low`) and is left out when the page has made it meanwhile (`off`). 26 scenes have a list, 1 to 17 KB, fetched by itself. `tools/cook/code.mjs`: where numbers are worked out (`shapes-ahead`, `beside`, `keep`, `*.job.js`) no longer runs out the marks of ready floors, sheets and shader lists. New tools: `page-thread.mjs` (the page's own work, builds in turn), `check-shapes-ahead.mjs`.
- **Tried and dropped:** one message a shape: the page hands out work only when it rests, 246 of the shrine's 340 came too late; now 24 figures a message, a few dear things first. A list for every scene: below some 70 ms in all (on this computer) bringing the workers in costs as much as it saves (Naqsh-e Rostam: nothing gained), so 18 have none. Letting Naqsh-e Rostam and Saadabad wait too: nothing gained.
- **Touches:** all scenes with people from the library; dress and poses a scene added itself are still made by the page (Kazerun's rider, Shahr-e Sukhteh, Saffron fields).
- **Checked:** every shape of the lists made both ways, number for number the same (`check-shapes-ahead.mjs`, 1345 with birds, cars and cloth); every mesh of 17 scenes, four of them also as phones and three in the other state, by checksum against the version before: only what moves differs (where a bird or a glint is at that moment), and one sheet of speckles thrown with `Math.random()`. Pictures of 11 scenes, three views each, by day at the desk and by night on a phone, against the version before: the same but for birds in the sky and, once, the clouds.
  The page's own work until the scene stands, phone emulated, slowed four times, 10 Mbit/s, middle of 3 runs in turn, all libraries together, seconds before / after: Soltaniyeh 6.8 / 5.7, Imam Reza 13.9 / 12.5, Bayn al-Haramayn 6.1 / 4.5, Bagh-e Nazar 5.6 / 4.5, the Prophet's Mosque 5.7 / 4.7, Shapur's cave 6.9 / 6.2; of two runs: Imam Ali 11.2 / 8.7, Taq-e Bostan 3.4 / 2.2, Kazerun 10.1 / 9.4, Golestan 6.1 / 5.5, Masuleh 8.8 / 8.2, Baqi 6.4 / 5.8, Hormuz 3.5 / 3.3, the shrine of Sayyid Ala al-Din Husayn 33.9 / 31.2. The scene shows 0.1 to 4.4 s sooner.
  All 44 scenes opened at the desk and as a phone, six also in their other state: no error. This look, the last before publishing, found that the 18 without a list did not open at all (the bundler's `import()` of a file that is not there throws at once); mended.
  People alone, ms of the page before / after: Soltaniyeh 784 / 30, Imam Reza 1223 / 129, Bayn al-Haramayn 1252 / 93, Kazerun 1111 / 240. First minute (`tools/guard/first.mjs`, two rounds each way): Imam Reza, Kazerun, Bayn al-Haramayn, Bagh-e Nazar the same pictures a second (59, 43, 59, 58) and stops; loading 14.8 to 12.3 s, 9.8 to 9.0, 6.6 to 5.0, 5.3 to 4.5.
- **Left:** the emulation slows the page and not the workers: a real phone gains less, not measured. On a fast computer that has the scripts at once a small scene builds before the workers are there and gains nothing (Soltaniyeh), Imam Reza 3.7 to 3.5 s. In the shrine 123 of its figures still come too late on a phone, behind the scene's own work, now and then its pigeon and flags too; on a fast computer these always do. 28 scenes call `makePeople()`; `yield* peopleSteps()` in their build would make the gain sure.
  The marks of 22 ready floors and 38 shader lists were carried over (what changed bears on neither); checked by reading again: the floors of the shrine and of Bayn al-Haramayn, the shader texts of these two and Soltaniyeh, the same. The other 35 lists and 20 floors were not read again.

## 2026-12-31 07:04: checking tools no longer take black pictures under the loading page (`tools/`, `docs/GUIDE.md`, `docs/methods/judging.md`)
- **Why:** scenes make their first minute behind the loading page now, and `view.ready` can come true while it still stands; `frame()` draws nothing then. 51 of 84 score pictures of one pass of the shrine of Sayyid Ala al-Din Husayn were black (its session, 31 Dec, 01:5x).
- **Changed:** `check-crowd`, `check-era-switch`, `check-explore-grids`, `-near`, `-stops`, `-update`, `check-first-draw` (its pictures), `check-flock`, `check-fly-through`, `check-freeze` (before its first picture), `check-weather-stop`, `sitemap-relief`: they wait for `__ld.stage === 'done'` too, up to 240 s. A line in the guide (pictures) and in `judging.md`.
- **Tried and dropped:** nothing else tried.
- **Touches:** no page. `cook/floors.mjs` and `check-fresh.mjs` wait for the view only and stay so: they take no pictures. The others waited rightly already.
- **Checked:** all read through for how they wait; each parses. Not run one by one.
- **Left:** scripts that sessions keep outside `tools/`.

## 2026-12-31 06:43: `/rust/<place>/scene/`: no error in the console (`tools/build.mjs`)
- **Why:** the scene page got a new row this morning (the list of its first shaders); the Rust side's pages are made of the same page and left the row empty, which the browser called an error on every opening.
- **Changed:** `tools/build.mjs`: the row says "none" there.
- **Tried and dropped:** nothing else tried.
- **Touches:** the two pages under `/rust/`.
- **Checked:** both opened, walked, flown, by day, night and in rain: console clean.
- **Left:** nothing.

## 2026-12-31 06:11: The places in Rust: one shader after the other, and rain without a stop (`/rust/`)
- **Why:** measured, the page stood still for up to five seconds right after the first picture, because shaders were met faster than the card could make them ready; and the first rain still stopped the shrine for 2 s, since the people's wet shaders were met only as it came.
- **Changed:** `rust/place/src/play.rs`: the next shader is met only when the pictures run smoothly again after the last; one figure of each crowd is fetched early, so that its shaders can be met; weather waits for the people's shaders too. `tools/rust/stops.mjs`: shows such stops.
- **Tried and dropped:** nothing else tried.
- **Touches:** `/rust/` only.
- **Checked:** with shaders never seen before: jump into the mosque's court and first rain at the shrine without a stop over 60 ms (2.5 s and 3.6 s before). After the first picture of the mosque short stops of 0.2 s, and two long ones (1.1 and 2.4 s) remain while one stands there. Console clean.
- **Measured** (short runs, Rust, live, live, Rust; the live scenes as they are today): first picture of the mosque 7.2 / 11.3 / 8.7 / 6.4 s, of the shrine 6.6 / 5.8 / 5.7 / 3.8 s; at a phone's size slowed four times 7.8 / 12.4 / 10.7 / 2.8 and 3.4 / 21.7 / 20.6 / 3.0 s. All stops of the first minute, mosque: 5.2 / 8.4 / 8.4 / 7.5 s, shrine: 0.6 / 3.6 / 3.7 / 3.3 s; at a phone's size 4.3 / 0.4 / 0.4 / 0.9 s for the shrine, worse than live. Fetched in all 13 to 14 MB against 1.4 to 1.7. The figures stand on the pages (`tools/rust/figures-full.mjs`).
- **Left:** those two long stops; in the measured way the first rain at the shrine still stops for 1.9 s (not on the short way of `stops.mjs`; cause not found); two minutes of heat were not measured; real devices.

## 2026-12-31 06:08: how far the painter in workers reaches (`src/cooked/README.md`); nothing changed for visitors
- **Why:** the Nasir al-Mulk Mosque was to be the first scene with sheets painted from orders. Nearly all its sheets are drawn by workers already; only the window glass is left to the page, and on the owner's phone (30 Dec, the hall at `/rust/`) that took 5.0 s against 0.55 s on the laptop.
- **Changed:** the README says when orders are not worth it.
- **Tried and dropped:** the glass from orders: 822 KB for two sheets, 4.4 s of a line of 1.5 Mbit/s, for some 0.4 s of a phone's drawing by our estimate. The glass drawn by the mosque's own workers, no byte to fetch, the same picture (mean at most 0.01 of 255): three runs a way in turn, medians, before / after: phone 11.7 / 12.8 s, card that cannot be asked 28.8 / 30.8, laptop 10.1 / 10.1. No gain here, so it is not in.
- **Touches:** nothing that runs.
- **Checked:** as above, on this laptop only.
- **Left:** the 5.0 s of the real phone do not show in the emulation, so only the phone can say whether workers help there. The change is kept as a patch for that run.

## 2026-12-31 05:40: the first picture's shaders asked for as the page opens, in all 44 scenes; dear drawn sheets painted by workers from orders, first in the shrine of Imam Reza (`site/ahead.js`, `src/painted.js`)
- **Why:** the owner, 30 Dec, wants all cores and the card used. The Rust trial of the shrine had shown two gains that need no Rust scene: its shader list given to the JavaScript side saved 1.5 to 4 of 22 s, and a painter in workers takes drawing off the page. On the owner's phone the shrine of Sayyid Ala al-Din Husayn spends 38.7 s in scripts and then 31.2 s on shaders (30 Dec), one after the other, though they need different parts of the phone.
- **Changed, shaders:** `tools/cook/shaders.mjs` opens every scene as phone and computer, in each state, at 12:00 and 21:00, and keeps the shader texts both hours ask for (on phones 103 of 103 in Nasir al-Mulk, 141 of 141 in Imam Reza; 33 to 139 KB a scene, 2.6 MB in all, branch `cooked`, folder `shaders/`). `site/ahead.js`, inline in each scene's page, makes the scene's canvas at once and gives the texts to the card: 8 at a time where a card can be asked whether they are done, else one after another. The engine takes that canvas; when three.js hands over a text that is there, it gets the shader already made.
  `src/cooked/shaders.json` holds a mark over all lines that bear on shader texts; a list written for other code is not handed out, and `publish-part.sh` writes the published scene's anew. What nobody took is thrown away 2 s after the scene stands.
- **Changed, sheets:** `src/painted.js`: a function that draws sheets, wrapped in `given()`, leaves the drawing out where its orders were written down (`tools/cook/painted.mjs`), and two or three workers paint them with the Rust painter (`rust/sheets/`, 187 KB, 71 packed), before the first picture. In the shrine of Imam Reza 20 drawings, 52 sheets, 679 KB. Phones only. A file that is missing: the scene draws, as before. A painter that breaks: the page opens again and draws.
  Workers that draw with the browser's canvas (`src/beside.job.js`) draw in software while shaders are made ahead on a card that cannot be asked. `/phone/` can compare both (`pair=ahead`, `pair=painted`). The marks of 22 ready walking floors were carried over: the changed files (`beside.js`, `paint.js`) bear on no floor; not read again.
- **Tried and dropped:** a second hidden canvas for the shaders, as in the trial: at best the same (26.5 against 26.6 s, one run, granting it that the browser finds every shader again), and it holds a second context. All shaders at once: the page then waited 1.8 s for one `getParameter` and 0.9 s for a picture; so the answers three.js needs are asked before, and 8 at a time. 2 or 4 at a time: not done before the scene needs them. Software canvases where no shaders are made: a second slower. A scene built twice when a painter fails: its lamps hung twice.
  The painter for other scenes: Golestan's dear sheets come after the opening or are reduced by hand; those of Imam Ali, Masjid al-Haram and Bayn al-Haramayn are sums over points, not drawings, and orders do not help there.
- **Touches:** every scene's page (shaders); the shrine of Imam Reza on phones (sheets).
- **Checked:** this laptop, an emulated phone, page slowed 4 times, medians of two runs a way in turn, seconds until the scene stands, before / list / list and painter. Imam Reza: 27.8 / 20.8 / 16.4; on a line of 10 Mbit/s 28.8 / 22.4 / 20.8, of 1.5 Mbit/s 34.5 / 28.6 / 27.2; on a card that cannot be asked, 75 ms a shader aimed at, 43.7 / 39.8 / 38.5. Golestan 7.9 / 6.8. Nasir al-Mulk 12.7 / 13.0, no gain; card that cannot be asked 34.1 / 29.3. Laptop, full size: Nasir al-Mulk 11.8 / 10.9, Imam Reza 7.1 / 5.6. The emulation slows the page, not the workers, which favours the painter.
  First minute (tools/guard/first.mjs) in five scenes, two rounds: the same but for Kazerun, 10 % fewer pictures; eight more runs there after a lighter hook: 38.8 without, 38.5 with. Picture: each sheet against the browser's own, at most 1.9 of 255 in the mean; the shrine at 7 spots of a phone, day and night, mean 0 to 1.1 of 255, the two most different places looked at enlarged: the same tiles. Nasir al-Mulk with software sheets 0.1 to 0.8. Lists and orders missing, garbled, cut off, the painter missing: the scene stands each time.
  The guard of the shrine: not heavier than what is live, first minute 56 pictures a second, longest stop 83 ms (`tools/guard.mjs` builds what is live with this tree's `tools/cook/` too, else an older tree does not build).
- **Left:** no real phone: whether the list helps there, and what three busy cores do to its heat, is the first thing to measure (the switch is `BLIND` in `site/ahead.js`). Loading was not timed in the other 39 scenes. No independent eye compared the pictures. `site/load-times.json` still holds the old times; the bar corrects itself after a visit. `tools/carry/pack.py` and `tools/carry/sheets.py` hold the same encoding twice until the work on `/rust/` is done.
## 2026-12-31 05:44: The places in Rust: the shaders are met at a gentler pace (`/rust/`)
- **Why:** measured, meeting all shaders right after the first picture, two a picture, held the first steps of a quick visitor and the walk in the rain (5 pictures a second).
- **Changed:** `rust/place/src/play.rs`: one a picture while one stands at the set view, three a second under way, ten while a change of weather waits; what is the same to the card counts once (79 instead of some 170 in the mosque). `src/pages/rust-scene.js`: the weather button shows that it waits. `tools/rust/both.mjs`: the measuring of a place on this computer.
- **Tried and dropped:** nothing else tried.
- **Touches:** `/rust/` only.
- **Checked:** the mosque has met all its shaders about eight seconds after the first picture, the shrine after two; the jump into the court and the rain afterwards without a stop over 60 ms. Desktop and phone size, console clean; pictures as before.
- **Left:** real devices.

## 2026-12-31 05:12: The places in Rust: no standstill at the first jump, truer walls and shadows (`/rust/`)
- **Why:** measured beside the live scene, the first jump into the court of the Nasir al-Mulk Mosque stood still for 2.6 s and more, the first rain at the shrine for 2.1 s. A fresh reader, not told which picture is which, found the shrine's pictures alike and four of seven of the mosque's worse in Rust: jagged edges in the pool, a dark patch on a wall of the gallery, crooked small windows.
- **Changed:** `rust/place/src/play.rs`: a graphics card makes a shader ready only when something is drawn with it, and anew for each layout of numbers and for the mirror's picture; each is now met once, a point large, before the picture is cleared, two a picture; weather comes when its shaders have been met. People near by throw shadows. The pool's mirror is drawn with four points an edge, as three.js does. `tools/carry/pack.py`: shapes are kept in quarter millimetres instead of 1/2048 m, so that what was set out in whole millimetres stays there; the shader asks on which side of a line a wall stands, and a tenth of a millimetre put it into the wrong room. `src/pages/rust-scene.js`: what the site's measuring asks for (a fault: the measured run did not end).
- **Tried and dropped:** meeting each shader without its layout: half of the stops stayed.
- **Touches:** `/rust/` only.
- **Checked:** the same jump and the first rain with shaders the browser had never seen: 6.9 s of standstill before, none and 0.12 s after. Pictures again at all spots: the mosque 0.2 to 1.3 of 255, the shrine 0.1 to 0.4. Both pages opened again, console clean.
- **Left:** real devices.

## 2026-12-31 04:15: Two whole places in Rust: the Nasir al-Mulk Mosque and the shrine of Imam Reza (`/rust/`)
- **Why:** the owner: "build the two scenes we are comparing fully with rust so we can have a full comparison". Until now one hall and a shrine with one hour by day, one by night, nobody moving, no weather, no map; so a gain could be said to come from what was missing.
- **Changed:** `rust/place/`: the sky, clock and weather worked out for any date and hour (`src/sky/`, after `src/lib/sky*`, `sun-light.js`, `weather*`), people who walk (`crowd.rs`), pigeons (`birds.rs`), explore mode over several floors with jumps (`walk.rs`), mirrors, puddles, the coloured glass and the flag (`rules.rs`). `tools/carry/`: reads a scene at 37 heights of the sun, dry and wet, and now knows cut-out shapes, rounded boxes and softened shapes. `/rust/<place>/scene/`: the live page's own bar, buttons, loading bar and map over the player. `/rust/<place>/` measures it against the live scene itself, no cut twin (`src/numbers/both.js`, `?numbers=1&drive=both`). `src/lib/sky/cloud-kinds.js`: the clouds' numbers apart, so that the day's weather can be drawn without three.js; `src/lib/birds/flock.js`: tells the recorder how a flock begins, silent otherwise. The old `/rust/imam-reza/view/` with its twin is gone.
- **Tried and dropped:** recording the sky as rows of numbers: too many (dates, hours, weathers, sliders), and a date between two would have been wrong; it is worked out instead.
- **Touches:** `/rust/` only; the two library files change nothing for other scenes (numbers moved, one silent call).
- **Checked:** 12 and 13 spots beside the live scenes from morning to night, in rain, snow and fog: mean difference 0.1 to 1.1 of 255, rugs 2.5; from above at dusk 2.7, its fault mended afterwards, picture not taken again. Both pages opened at desktop and phone size: walking, flying, night, map, back, rain; console clean.
- **Left:** the measuring itself, here and on real devices; a fresh reader for the pictures; the parts named under "What differs" in `rust/place/README.md`.

## 2026-12-31 03:20: live on Cloudflare; its visitors are measured, GitHub Pages' not yet (`src/visits/address.js`, `cloudflare/ready.mjs`, `tools/keep-chunks.mjs`)
- **Why:** the owner put the two secrets in while the job was being published, so it ran at once (run 52862522877). Two things came out: with the scripts kept from earlier builds the site has 19,321 files of the 20,000 one may have; and the address holds the account's name, which does not belong into this public repository without the owner's word.
- **Changed:** at Cloudflare a page sends to the receiver at its own address, which nobody has to write down; the line with the switch shows there. For GitHub Pages the address stays empty until the owner decides. `keep-chunks.mjs` notes which scripts belong to which earlier build, and `ready.mjs` leaves out the oldest builds' first, not all of them at once.
- **Tried and dropped:** nothing else tried.
- **Touches:** the site at Cloudflare only; GitHub Pages gets one small file more (`assets/kept.json`).
- **Checked:** the live site before this change: headers as written, a range answered with the whole file (so the pieces are needed), an address that is not there without the receiver, the receiver 405 / 403 / 400 as it should; 4 scenes and 11 pages opened without an error, shared memory allowed; the shrine as a phone: 112 levels fetched as pieces, none missing.
  `ready.mjs` with a build of 20,600 files made here: the oldest left out, the newer kept.
- **Left:** the address for GitHub Pages. Which figures come in is known after the first days.

## 2026-12-31 02:50: the site on Cloudflare too, and figures from ordinary visits (`cloudflare/`, `src/visits.js`, `.github/workflows/`)
- **Why:** the owner, 31 Dec 01:4x: "if no difference, lets build it on claudeflare, but make sure its autodeployed on our updates on github like it is on github.io now", "and keep github.io". Cloudflare can send the two headers that shared memory needs, GitHub Pages cannot. And speed was known only from this computer and one phone: what visitors' devices really do, nobody measured.
- **Changed:** `pages.yml`: a second job sends the very build of GitHub Pages to Cloudflare on every push; left out while the two secrets are missing, and its failure stops nothing. `cloudflare/`: Workers with static assets (why not Pages, every limit with its page and date: its README), `_headers` (isolation, a year for names with a hash, pages asked for anew), `OWNER.md`, the owner's steps in Persian.
  `ready.mjs`, `src/cooked/levels.js`, `pack.js`: Cloudflare answers no byte ranges and takes no file over 25 MiB; there each level of the cooked sheets is a file of its own (1,727 for the shrine), and `low.bin` says so with a header. The branch `cooked` stays as it is; new cookings are cut at 20 MB instead of 90 (`tools/cook.mjs`).
  `src/visits.js`, `src/visits/`: one message of 300 to 400 bytes when a scene is left, in an exact form; no name, address, cookie or mark. `src/pages/visits-line.js`: a line in both languages with a switch, on the main page and under the sky's and weather's settings. `cloudflare/worker.js`: the receiver, 5,000 visits a day at most, no logs. `tools/visits.mjs`, `visits.yml`: the table. **Until the receiver has an address (`src/visits/address.js`) nothing is measured, sent or shown.**
  `src/numbers/pace.js`: how pictures are counted, taken out of `meter.js` so that both count alike. `tools/serve.mjs --isolated`: the two headers here.
- **Tried and dropped:** byte ranges answered by the Worker: every level would count as one of the 100,000 requests a day. The meter of the measured runs for ordinary visits: it wraps every call of WebGL. The words of an error: they may hold an address. Without a `404.html` every missing address started the Worker: there is one now.
- **Touches:** the scene page, the time bar and the main page (nothing visible yet); phones' cooked sheets (the same bytes, by range on GitHub Pages as before); the measuring pages.
- **Checked:** Cloudflare's own local server (wrangler 4.173.1, no account) and a copy as GitHub Pages serves it, `tools/check-visit-figures.mjs`: receiver, both addresses, computer and phone size, switch, Do Not Track, Global Privacy Control, embedded, no storage; the cap from zero: three taken, the fourth not. All 44 scenes and 11 other pages opened under the headers, computer size, by day: no error, shared memory allowed in each.
  The shrine as a phone: the same picture by ranges and by pieces. A change of state in Persepolis, computer and phone. The upload tried dry: 8,201 files, 306 MB. `tools/test-numbers.mjs` all right.
- **Left:** nothing was sent to the real Cloudflare: that waits for the owner's account; the rights of the token and the query of the store are from the documentation, not tried. No real phone. A page the phone kills sends nothing. Then: the address into `src/visits/address.js`. A new version for a share of the visits first: how, in the README, not built.

## 2026-12-31 01:12: Masuleh makes its first minute behind the loading page (`src/view.js`)
- **Why:** in the table of the first minute its first step away from the set view stopped for 0.58 s in every run on a phone emulated four times slower.
- **Changed:** `src/view.js`: Masuleh added to `FIRST` on phones; the scene plants the forest seen only from elsewhere meanwhile (its own log). `site/load-times.json`: its row. `src/cooked/floors.json`: its ready-made floors proved to fit.
- **Tried and dropped:** nothing else tried.
- **Touches:** Masuleh on phones.
- **Checked:** two runs each way in turn: loading 7.9 to 9.5 s, longest stop 583 to 50 ms, first step 0.3 to 0.1 s; pictures against the live version, four views by day and night at both sizes: no patch differs. So 35 of the 44 scenes are smooth.
- **Left:** a real phone.

## 2026-12-31 01:02: the first minute measured rightly, and the list of `docs/PERFORMANCE.md` in its final form
- **Why:** the measuring of 30 Dec opened scenes with `debug=1` alone; then three.js asks each new shader for its errors and waits, which no visitor does, so stops by shaders came out too long. And the owner asked on 26 Dec for one final, proved list of what a scene needs to be fast at full quality (SHARED-LIST 141).
- **Changed:** `tools/guard/first.mjs`, `tools/check-twice.mjs`: opened as for a visitor (`shaders=0`). `tools/guard/measure.mjs`: counts with `behind=0`, so that shaders made behind the loading page are not counted as shaders before the first picture (34 became 68 in Akbarieh). `docs/PERFORMANCE.md`: the table measured again; the list brought up to date: the first minute, ready-made sheets and floors, lamps, empty sets and still things, a state's own files, each with its proof and mark.
- **Tried and dropped:** nothing else tried.
- **Touches:** no page; every later publish through the guard.
- **Checked:** the trials of the entry of 30 Dec for ten of its sixteen scenes again, rightly, with the 10 s that are live: Golestan and the five others not repeated.
  Loading s / first step s / longest stops ms: Falak-ol-Aflak 4.4 to 6.4 / 1.4 to 0.0 / 1100 to 17 and 50; Ferdowsi 5.5 to 7.1 / 1.5 to 0.1 / 1117 to 67; Damavand 3.2 to 4.5 / 0.1 to 0.0 / 1650 and 17 to 17; Lut 2.9 to 4.1 / the same / 1283 to 1217 and 33; Bayn al-Haramayn 4.5 to 6.6 / 1.3 to 0.1 / 317 to 100; Kazerun 8.6 to 10.4 / 1.0 to 0.1 / 167 to 117; Nasir al-Mulk 5.4 to 8.3 / 1.6 to 0.1 / 117 to 50; Masjid al-Haram 7.6 to 8.9 / 0.6 to 0.1 / 1900 to 1833.
  Hormuz and Akbarieh gain only 0.2 s at the first step for about 1 s of loading: kept, they do not lose. Of the 44 scenes 34 are smooth now, 19 in the first table (which was counted too harshly).
- **Left:** not smooth yet: Masuleh (the next entry above mends it); each its own work: Masjid al-Haram (one stop of 2 s), Persepolis and Saffron fields (late work 5 s), the Prophet's Mosque, the Arg, Bishapur, Pishkuh, Alamut and the shrine of Sayyid Ala al-Din Husayn just over the line. A real phone.

## 2026-12-31 01:15: a publish renews run-out ready floors and says what it could not; ready floors are unpacked on another core (`tools/work/publish-part.sh`, `tools/cook/stale.mjs`, `src/cooked/floors.js`, `src/explore.js`)
- **Why:** a publish of the shrine of Sayyid Ala al-Din Husayn (6d34fd31, 30 Dec) changed code its ready floors are marked by; phones read the floors themselves for half an hour and nobody was told (mended by hand in c522d0ce). And the owner, 30 Dec: use the different cores as far as really possible.
- **Changed:** `publish-part.sh`: before the push the floors of the scene, and of up to three (`FLOORS_MAX`) that a shared file has touched, are compared cell by cell with the new code: the same, the mark is renewed in this publish; others, made again, pushed to `cooked`, noted. If it cannot be done it goes on and says so. New `tools/cook/stale.mjs`: a plain line for each scene whose ready floors or sheets have run out ("FLOORS: ...: phones will read them themselves until: ...", "SHEETS: ...").
  `floors.mjs --fresh` makes the floors again when the old file is missing. `floors.js`, `floors.job.js`: a floor is unpacked in a worker of its own that lives a moment, the main one as soon as its file is there, any other when somebody wants it; without workers (`?beside=0`) on the page, 6 ms at a time.
- **Tried and dropped:** the shared workers of `beside.js`: they are busy with the scene's parts just then, the floor would wait behind them. All floors unpacked at once: some 100 MB in Masjid al-Haram for floors one may never see.
- **Touches:** every publish by `publish-part.sh` (one to two minutes more when marks have run out, else a few seconds); phones in the 23 scenes with ready floors.
- **Checked:** the publish's lines run by themselves with two marks spoilt: one renewed, one (its file named wrongly) told of; with the wrong name `--fresh` now makes the file again. Not yet seen in a whole real publish. As a phone: 12 jumps with walks in the shrine and 12 on the four floors of Masjid al-Haram end where they end without ready floors; Baqi by night, Nasir al-Mulk without workers and at computer size: no fault.
  The shrine on a phone slowed four times, one run: unpacking 0.1 s of the page's time to 0. What is left there is laying newer things over the ready floor: 0.2 and 0.15 s.
- **Left:** reading solids is still the page's work, for every floor that is not ready made; it could go to a worker too. The copy of `publish-part.sh` in the main clone has to be renewed.

## 2026-12-31 00:45: walking floors made beforehand in 23 scenes (`src/cooked/floors.json`, `tools/cook/floors.mjs`, `src/explore-ready.js`)
- **Why:** the way was proved the evening before in two scenes (entry of 30 Dec 20:20); a phone reads the floors of all others itself, in the biggest ones for seconds of its time.
- **Changed:** 21 more scenes have ready floors on the branch `cooked`: Akbarieh, Arg of Karim Khan, Baqi, Bayn al-Haramayn, Falak-ol-Aflak, Golestan, Imam Ali, Imam Reza, Kazerun, Masjid al-Haram, Masuleh, Naqsh-e Rostam, Nasir al-Mulk, Persepolis, the Prophet's Mosque, Radkan, Saadabad, Si-o-se-pol, Soltaniyeh, Taq-e Bostan, Tomb of Ferdowsi (with the two before: 23).
  Heights are packed finer than a centimetre (1/400, 1/1000 m) in a floor where a step of just half a metre came out the other way. What stays read by the phone: a floor that takes longer to fetch at 1.5 Mbit/s than a real phone needs to read it (reckoned as 16 times this computer's time: 4.4 s for the shrine's patches on the owner's phone, about 1.1 s on one slowed four times), a main floor over 500 KB, a floor beside the main one over 100 KB.
- **Tried and dropped:** the great floors of Masuleh (1.9 MB), Persepolis (1.9 and 1.0 MB), Naqsh-e Rostam (1.4 MB), Saadabad (1.7 MB): rough ground does not pack; they stay read. Persepolis's quarry and southern and western land and the cemetery beside the Prophet's Mosque (150 to 440 KB each): few go there, all would fetch them.
- **Touches:** phones in these scenes. Nothing to make in lands that are a function (Shahr-e Sukhteh, Damavand, Chogha Zanbil, Bishapur, Shapur Cave, Saffron fields...), hardly any in Hormuz, Alamut, Sabalan, Kandovan, Takht-e Soleyman, Pishkuh, Apadana of Susa.
- **Checked:** every floor cell by cell: none blocked otherwise; places to stand that differ: at most 20, or 1 in 100,000; the ground reached on foot: at most 1 cell in 10,000 not alike (nearly everywhere none). In the page, as a phone, with and without: 12 to 18 jumps to all ready floors in each scene, each with a walk; all end at the same place. One in Persepolis's drains ended 0.4 m and a step further on in one round, and at the same place in the next.
  A phone slowed four times: each scene's floors read once take 0.09 to 3.5 s of its page time (Kazerun 3.5, Masuleh's three rooms 3.1, Baqi 2.5, Masjid al-Haram 2.0, the shrine of Sayyid Ala al-Din Husayn 1.3, about half of the scenes under 0.6); the files bring 4 to 480 KB: at most 0.4 s at 10 Mbit/s and 2.6 s at 1.5, beside the scripts.
- **Left:** not on a real phone. Kazerun of today goes back to reading once a room comes near that was not there at home. Narges plain and the two wrecks did not let the tool step in within five minutes on a busy computer: not made, cause not looked for. Dowlatabad stays read: steps of just half a metre there come out either way (482 of 2.3 million cells reached or not).

## 2026-12-31 01:10: a file of the Rust shrine that is not there is said so (`src/rust/place-side.js`)
- **Why:** found while measuring by night: a build without the files of the branch `cooked` answered 404, the player unpacked the error page and broke off without a word. The same would meet a visitor whose page is open while the place's files are replaced by newer ones.
- **Changed:** a table that is not fetched ends in the page's own sentence that the scene could not be made; so does any other file missing before the first picture. Missing later, it is named in the console and what needs it stays away or keeps its plain colour.
- **Tried and dropped:** nothing else tried.
- **Touches:** `/rust/imam-reza/` only.
- **Checked:** the table and one pack of sheets answered 404 by the test browser: the sentence stands there both times. By night, one run a side, laptop, full size, Rust / JavaScript: first picture 8.9 / 12.1 s, own work per picture 0.5 / 6.1 ms, stops of the first minute 0.5 / 1.3 s.
- **Left:** it is not tried again by itself.

## 2026-12-31 00:30: where the hall's gain in Rust comes from: the live JavaScript with the Rust painter alone, and Rust with one worker (`/rust/`)
- **Why:** on the owner's phone the hall's first picture came after 4.7 s in Rust and 18.5 s in JavaScript (30 Dec 20:23), and the page could not say where the 13.8 s come from. If the painter alone brings most of it, every live scene could have it without being written again.
- **Changed:** `src/rust/painted.js`: `/rust/view/?by=js&paint=rust` is the JavaScript side with its 25 sheets, the window glass among them, painted by `hall.wasm` in its workers and sent to the card as each comes. `?by=rust&hands=1`: one worker. `/rust/?plan=split` runs all four kinds twice in turn; a phone: `node tools/phone-run.mjs rust --query plan=split --minutes 20`. The page says what came out; `/rust/imam-reza/` says more carefully what a painter alone would give on a phone.
- **Tried and dropped:** the painted sheets handed over as the browser's own pictures (ImageBitmap) and sent at the first drawing: 1.2 s of the page there, no gain in all.
- **Touches:** the pages under `/rust/` only; no file of the live mosque.
- **Checked:** the mix against the plain JavaScript side, desktop and phone size, day and night: mean difference 0.2 to 0.6 of 255. Laptop, phone size, the page slowed four times, two runs a kind in turn, first picture: Rust 2.4 / 2.2 s, JavaScript 2.9 / 2.8, JavaScript with the Rust painter 2.4 / 2.5, Rust with one worker 2.8 / 3.3.
  From the phone's own stages of 30 Dec: shapes take it 0.37 s as the slowed laptop (0.34), the window glass drawn on the page 5.0 s against 0.55. The 3.4 s between "shaders ready" and the first picture there (0.4 in Rust) could not be brought about here: on the laptop both sides wait about a second for the card at that point. The likely cause, not proved: the JavaScript side sends all its canvases to the card in that one drawing, the Rust side has sent them before.
- **Left:** the split plan on the real phone: only that says how much of the 13.8 s the painter brings.

## 2026-12-30 23:55: a whole large place in Rust, on trial: the shrine of Imam Reza at `/rust/imam-reza/`, by a tool that writes a live scene down
- **Why:** the owner, 30 Dec 20:3x: "we have to try one of big scenes with rust too". The hall had opened in 4.7 instead of 18.5 s on the owner's phone (30 Dec 20:23), but a hall says nothing of what a large place costs: parts that come late, memory, jumps, the first minute. The shrine of Imam Reza is the heaviest opening of all (26 Dec, phone: first picture 27.6 s, a stop of 18.8 s).
  Not ported by hand, since its 4,700 dense lines and the libraries behind them would have to be written again for each scene: the task asked for a tool where the way is mechanical, and it turned out to be mechanical nearly everywhere.
- **Changed:** `tools/carry/`: runs a live scene once at home between two recorders (all orders to its canvases, all calls to WebGL2) and packs what it makes: 878 surfaces, 122 shaders, 220 drawn sheets as orders (28 million words in 1.9 MB), shapes, 941 people, what is seen from where, for one hour by day and one by night; 25 MB in 600 files on the branch `cooked` under `rust/`, 3.6 MB of them before the first picture.
  `rust/place/` (no outside crates, 331 KB, 122 packed): unpacks, paints in up to four workers, walks on explore mode's grid, draws with shadows and the wet floor's mirror, fetches the rest as one comes near, lets old sheets go. `rust/src/paint.rs` learned patterns, two-circle gradients, odd-even clips and laying pictures on. Pages `/rust/imam-reza/` and its `view/`; the JavaScript side there is the live scene by the site's own engine.
  `/rust/` links it, and has the real phone's figures of the hall now.
- **Tried and dropped:** noise sheets carried as points: 3.3 MB; worked out in Rust instead, 12 of 12 equal to the last bit. Everything in sight asked for before the first picture: 7.3 MB. Shapes a tenth of a millimetre fine for people near by: 22 MB of figures, now 17.
- **Touches:** no scene and nothing the live scenes load. `tools/build.mjs` builds the new pages, `tools/phone-run.mjs` takes `rust/imam-reza`. The hall's painter is the same file: rebuilt, its 26 sheets are the same to the point; its shipped file was not changed.
- **Checked:** eight spots by day and by night against the JavaScript side: mean difference 0.04 to 0.7 of 255; drawn sheets 0.4 (median), 2.2 (most); six walks of 15 s end at the same millimetre on both sides; pages at desktop and phone size, no error.
  Laptop, two runs a side in turn, Rust / JavaScript: first picture 7.9 / 13.2 s, own work per picture 0.45 / 6.2 ms, stops of the first minute together 0.6 / 1.4 s, fetched in all 15.8 / 0.8 MB, on the card 1,102 / 1,225 MB, 60 pictures a second both. Phone size, the page slowed four times (the workers are not, which favours Rust): 7.4 / 22.2 s, 1.5 / 14 ms, turning 60 / 50.
  Where it comes from, phone size: no sheet drawn at all saves the JavaScript side 0 to 4 of 24 s; its shaders asked for as the page opens, by a list of 63 KB, 1.5 to 4 of 22 s. That last way is open to every live scene.
- **Left:** a real phone and tablet (`node tools/phone-run.mjs rust/imam-reza --minutes 30`). No fresh eye has compared the pictures, only the builder and the figures. People and birds stand still, no clock, weather or map; pigeons are plain from near by. Two runs a side are few. After a change of the live shrine the tool must run again. What a further scene would cost: `rust/place/README.md` and the job's own report.
## 2026-12-30 22:27: a wall's drawn mirror work can be reckoned beside the page (`src/lib/shrine/mirror-bake.js`)
- **Why:** the shrine of Sayyid Ala al-Din Husayn drew its mirror panel (1024 points on phones) on the page's thread, 0.4 to 1.6 s of arithmetic, while the owner's phone needs 38.7 s of script to open it (30 Dec, 20:16).
- **Changed:** `mirror-draw.js` split: its arithmetic, without three.js, is `mirror-bake.js` (`baking(pattern, px)`); `mirror-draw.js` hands on all its old names and has two new ones, `given()` (numbers made elsewhere are kept as the sheet) and `made()`; `mirror-drawn.js` leaves out the coarse first sheet when the fine one is there. README of the library, dated line.
- **Tried and dropped:** nothing else tried.
- **Touches:** only this shrine uses the drawn mirror work; `/parts/` shows it through the old names.
- **Checked:** sheets of 384, 1024 and 2048 points: checksums of both pictures the same, old code against new and against the worker's; the tomb seen before and after.
- **Left:** nothing.

## 2026-12-30 23:00: sixteen more scenes make their first minute behind the loading page, and a table of all 44 (`src/view.js`, `tools/guard/`, `docs/PERFORMANCE.md`)
- **Why:** the owner, 30 Dec, of a shrine: "really laggy and slow from start to end", and on 27 Dec: a longer loading is fine if the scene is smooth afterwards. Nobody knew how the first minute stood in the other scenes. Measured now (loading, then thirty seconds on foot, phone emulated four times slower): 20 of 44 are smooth, 24 stop for longer than 250 ms or work on for more than 2 s, mostly because the walking floor is read as one steps in and shaders are made as things are first seen.
- **Changed:** `src/view.js`, table `FIRST`: floor, parts and shaders made behind the bar, at most 10 s, on phones in Golestan, Nasir al-Mulk, Masjid al-Haram, Falak-ol-Aflak, Sabalan, the Prophet's Mosque, the tomb of Ferdowsi, Hormuz, Damavand, Lut, Kazerun, the shrines of Imam Reza and Imam Ali, Bayn al-Haramayn, Akbarieh and Baqi; the first six on computers too. `site/load-times.json`: their rows measured anew.
  `tools/load-times.mjs`: a last stage that is work takes the pace of the one such scene a real phone has measured. `tools/guard/first.mjs`: `--dusk` (the first change to night), `--dist`, `--table`; new `tools/guard/behind.mjs`: does it pay for a scene, both ways in turn. The table stands in `docs/PERFORMANCE.md`.
- **Tried and dropped:** the same for Persepolis (loading 7.5 to 22.8 s, late work 5.4 to 4.9: it goes on making parts by where one walks), Saffron fields (late work 4.5 s both ways: its people), Pishkuh and Masuleh (nothing to gain); on computers Imam Reza's shrine and Bayn al-Haramayn (1.9 and 2.6 s more loading for stops that were short already).
- **Touches:** these sixteen scenes at their opening; `?behind=0` opens them as before. All others open as before.
- **Checked:** two runs each way in turn, emulated phone: loading seconds / first step / longest stop of each two runs, ms: golestan-palace 2.4 to 6.4 / 3.4 to 0.1 / 2850, 2850 to 50, 67; nasir-al-mulk 5.8 to 7.5 / 1.7 to 0.1 / 317, 67 to 50, 50; masjid-al-haram 8.9 to 10.2 / 0.6 to 0.1 / 1867, 1817 to 2017, 1850; falak-ol-aflak 4.6 to 6.2 / 1.6 to 0.1 / 1183, 1133 to 17, 17; sabalan 10.8 to 16.0 / 5.8 to 0.1 / 2083, 2067 to 50, 50; tomb-of-ferdowsi 5.5 to 7.1 / 1.5 to 0.1 / 1200, 1117 to 83, 67; prophets-mosque 3.4 to 6.6 / 1.9 to 0.1 / 933, 333 to 317, 333; hormuz-island 3.4 to 4.4 / 0.3 to 0.1 / 1800, 200 to 267, 200; damavand 3.4 to 4.6 / 0.1 to 0.0 / 1550, 33 to 17, 17; lut-kaluts 3.2 to 4.8 / 0.1 to 0.0 / 1317, 1283 to 33, 33; kazerun-bazaar 9.5 to 11.5 / 0.9 to 0.1 / 167, 117 to 117, 100; imam-reza-shrine 14.0 to 17.4 / 1.1 to 0.1 / 133, 67 to 100, 83; bayn-al-haramayn 4.8 to 7.3 / 1.4 to 0.1 / 300, 267 to 100, 117; akbarieh-garden 4.0 to 4.6 / 0.4 to 0.1 / 200, 50 to 50, 50; imam-ali-shrine 12.1 to 11.5 / 1.3 to 0.1 / 517, 133 to 83, 83; baqi 4.6 to 6.6 / 1.0 to 0.1 / 300, 317 to 317, 300.
  Computer (busy): golestan-palace 1.7 to 3.1 / 2.2 to 0.1 / 1050, 1333 to 50, 83; sabalan 4.0 to 4.9 / 1.1 to 0.0 / 483, 617 to 33, 100; masjid-al-haram 4.5 to 4.1 / 0.4 to 0.1 / 1117, 750 to 750, 883; nasir-al-mulk 5.6 to 6.4 / 1.1 to 0.1 / 417, 117 to 100, 83; prophets-mosque 2.1 to 2.4 / 0.6 to 0.1 / 467, 67 to 67, 67; falak-ol-aflak 1.4 to 2.3 / 0.8 to 0.0 / 450, 267 to 33, 34.
  With every shader costing the card 75 ms, as on the phone measured here before, the last stage takes 2 to 12 s: the wait grows more there than the emulation above shows. The pictures are the same scene, only sooner whole; not compared. The runs above allowed 15 s; it is 10 now, since all shaders would have taken fifteen on such a phone in the large shrines (floor first, so the first step is as measured); nothing else was measured again with 10.
  All sixteen opened at phone size at 17:00 and the six by night on a computer, a jump and the map: no error.
  The percentage of the bar: phones, eight openings of four scenes: 4.7 points off on average, 16 at worst (wanted 7 and 15); a computer, openings of 3 to 4 s: 11.6 and 34.
- **Left:** a real phone. Masjid al-Haram keeps one stop of 1.9 s, its own `update()`. Bishapur gained as well on 27 Dec (first step 2.1 to 0.1 s) but is being built now: its session decides. The first change to night is quick everywhere (at most 0.3 s) but in Akbarieh (2.7 s, once).

## 2026-12-30 20:36: a trial at `/rust/`: one hall made and drawn by Rust and by JavaScript, measured in turn
- **Why:** the owner, 30 Dec: "create a new map, "/rust/" and make just one scene rust ... and lets compare them on phone and laptop and tablet". The question is whether the language would make our scenes open sooner or run smoother; it can only be answered with the same place and the same picture on both sides, so nothing was made simpler for either.
- **Changed:** new `rust/` (no outside crates): the west prayer hall of the Nasir al-Mulk Mosque, its shapes, 26 drawn sheets, light, shadow, walking and flying, drawn through WebGL2 with the shader texts three.js uses. New `src/rust/` (the page's side of it, and the JavaScript side: the live scene's own modules and three.js cut to the same hall), pages `/rust/` and `/rust/view/`, `tools/rust/` (build, proofs, measuring).
  `tools/build.mjs` copies the pages and the built `site/rust/hall.wasm` (1,653 KB, 673 KB packed; GitHub needs no Rust), `tools/serve.mjs` knows wasm, `tools/phone-run.mjs rust` measures it on a phone.
- **Tried and dropped:** the ready-made standard library for wasm: it refuses this compiler's version stamp, so the library is built from its sources. A binding generator: not needed. WebGPU: not tried, it would mix the language with the card's interface.
  Court, iwans and street were not ported: neither side has them, the page says so.
- **Touches:** no scene; the live Nasir al-Mulk is as it was. The new pages are linked from nowhere yet.
- **Checked:** 64 meshes, 525,926 corners equal to the last bit; sheets differ by 0.0 to 3.6 of 255 on average, at smoothed edges; eight spots by day and by night by 0.1 to 0.8 of 255. Pairs with the sides shuffled: the builder saw no difference in four; no fresh reader has looked. Pages at desktop and phone size, walking, flying and night on both sides, no error.
  Laptop, busy, six runs a side in turn, medians, Rust / JavaScript: first picture 2.8 / 2.5 s (within the spread), 60 pictures a second both, own work per picture 0.1 / 0.4 ms, fetched 672 / 898 KB, sheets without workers 1.9 / 0.9 s (one run). Phone size with the page's work slowed four times: first picture 2.8 / 3.5 s, own work 0.4 / 1.8 ms; that favours Rust, as the workers are not slowed.
- **Left:** a real phone, laptop and tablet: the button on the page, about five minutes each. The Rust painter is about half as quick as the browser's. A fresh blind reader. The rest of the mosque only if the devices' figures give a reason.

## 2026-12-30 20:20: the walking floors made beforehand, for phones; first the shrine of Sayyid Ala al-Din Husayn and Bagh-e Nazar (`src/explore.js`, `src/cooked/`, `tools/cook/floors.mjs`)
- **Why:** the owner's own phone, 30 Dec 18:05, live 838ed1b8: the shrine loads for 64 s, 17.7 s of the clock of that goes into reading the floor one walks on ("way in: floors"), and in earlier long runs "floor g solids" took 33 to 35 s of the page's time. These numbers come out the same on every device. And the shrine's large floor was read again and again: a plant that goes from the far mesh to the near one, or writing that takes the place of its plain band, changed the count by which explore mode tells that something new stands there.
- **Changed:** `tools/cook/floors.mjs` opens the built scene as a phone does, lets explore mode read each floor whole in each state of the place, packs it (`src/explore-ready.js`: heights in whole centimetres told by their neighbours, what is blocked as runs) and compares cell by cell. The files lie on the branch `cooked` under `floors/` (`tools/cook/push-floors.sh`), the mark in `src/cooked/floors.json`, over all files the scene reaches but people, sky, birds, fish, letters; another code, and phones read the floors themselves as before.
  `src/cooked/floors.js` fetches the stretch of the state that is opened, with the scene's scripts. `explore.js` takes a ready floor when all it was read from is listed now, or when the scene shuts what is still to come with a mesh named `not-yet` (the shrine does); that mesh, and whatever was not there at home, is laid over it. A mesh is known by what it hangs under, its corners and its place, not by its own name or its count of copies: near plants and writing start no new reading any more.
  `publish-part.sh` looks at the floors of the scene it publishes and makes them again if they changed; `there.mjs` refuses a mark whose file is not on the branch. `?floors=0` reads them as before, `?floors=1` takes them on a computer too. How: `src/cooked/README.md`, "Walking floors".
- **Tried and dropped:** meshes known by their own name and number of copies: six to eight of the shrine's were strangers after a jump, and the roof's floor was never taken. The shutting plates laid over the finished floor at their own four heights: a stair's top stayed open for 678 cells while the stair was not there; now they shut at any height. All states in one fetch: Bagh-e Nazar's 347 KB for a visitor who needs 156.
- **Touches:** phones in the two scenes named in `floors.json`. Computers and all other scenes: nothing (no file is asked for).
- **Checked:** the packed floors against what went in: no cell blocked otherwise, heights 0.5 cm off at most, of 2,101,401 places to stand in the shrine none differs, in Bagh-e Nazar none of 1,436,730 (today) and 6 of 1,819,007 (complete); the ground reached on foot from where one begins, over stairs too: 2 of 1,954,672 cells not alike, and none. 24 jumps in the shrine to all three floors and 16 in Bagh-e Nazar, each with a walk, with and without: all end at the same place, the eye at the same height.
  While the shrine's parts still come: of 1,223,052 open cells 60 are open that the floor read at that moment shuts (at the edge of a plate), at the end none.
  A phone emulated four times slower, computer busy, by turns, before the shrine's change of 19:47: the page's time in floors 4.9 and 5.6 s to 0.45 s; the way in 4.2 and 6.5 s to 1.0 and 1.1 s (10 and 1.5 Mbit/s); while walking 41 to 47 and 35 to 41 pictures a second.
  With that change (the floor is read once, after all parts), one run each at 10 Mbit/s: the page's time in floors 4.7 s to 0.1 s, the way in 0.8 to 0.2 s, walking 43 to 45: what is left to gain is mostly the reading that went on while one walked. The shrine's file is 72 KB: 0.06 s at 10 Mbit/s, 0.4 s at 1.5.
- **Left:** not on a real phone. The other scenes are made and measured next. A floor whose scene changes is read by the phone until it is made again; a shared file (plants, cars) does that to several scenes at once, and the build names them.

## 2026-12-30 20:17: what comes late has the hour's colour from its first picture (`src/lib/sky.js`, `src/lib/sky/come.js`)
- **Why:** at 17:00 a shrine's long band under the eaves was bright blue when its letters had come and dark brownish blue some seconds later (SHARED-LIST 151). Cause: the sky puts the hour's colour into the materials, and looked for new ones only every two seconds of its own clock, longer on a slow phone.
- **Changed:** new `sky/come.js`: the sky is told of each thing as it is hung into the scene and colours it before it is drawn, also before the small look ahead at a jump's goal (`peek` in `engine.js`). `ctx.grade(object)` does it for something not yet in the scene; the script library calls it before it asks for a band's shader. The round every two seconds stays, for new materials on things that were there.
  New `tools/check-twice.mjs`: counts shaders, those made twice, and materials drawn without the colour. `src/cooked/checked.json`: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets proved against the new script code.
- **Tried and dropped:** colouring a thing in the very moment it is added: a scene that gives its material a shader text of its own afterwards would lose the colour for good.
- **Touches:** every scene with the real sky.
- **Checked:** a phone emulated four times slower, at 17:00, opening, on foot, jumps: things of the scene drawn without the hour's colour before: in that shrine its inscription and the cars near by, in Kazerun four close figures; now none in either. The band itself was not filmed.
  Settled pictures of Imam Reza's shrine, Bishapur and Kazerun, live and new, phone by day and desk by night, four views each: no patch differs; only leaves in Kazerun, as between two runs of the live version. All 44 scenes open, day (17:00) at phone size and night at desktop size, with a jump: no error.
- **Left:** shaders are not fewer: 11 to 14 are still made twice in these two scenes, for other causes (lights, shadows).

## 2026-12-30 20:15: a scene may fetch the files of the state shown before it is built (`src/view.js`)
- **Why:** a page loaded the files of both states, or read the address itself to choose, as Bishapur does (SHARED-LIST 104).
- **Changed:** `files: (era) => promise` beside `build`: `show()` calls it with the state shown and waits before it builds, at the opening and at every change of state. `src/scenes/README.md`.
- **Tried and dropped:** nothing else tried.
- **Touches:** no scene yet; those without `files` open as before.
- **Checked:** its line run by itself in Node with a state given, none, a wrong one and a scene without states: asked for the right state and waited for each time. Masuleh opened with it. Not used in a real scene.
- **Left:** Bishapur may change over in its next pass.

## 2026-12-30 20:15: opening the site map no longer stops the page, and the second time it is there at once (`src/lib/sitemap/`)
- **Why:** the map's 3D model was made in one go at every opening: half a second and more in which nothing moved on a slowed phone. And persepolis-site names two areas `fountain`, a kind the map had no colour for (SHARED-LIST 147); the About pages' maps were crowded with names (148).
- **Changed:** `model.js`: `modelSteps(M)` makes the model in steps (after every area, mesh, rows of the land), `modelOf(M)` runs them at most 16 ms at a time between two pictures and keeps the model for five minutes after the map is closed (1 to 19 MB and its two drawn sheets); `buildModel(M)` as before. `land.js` likewise. `panel.js` uses it.
  New kind `fountain`: a basin with a kerb, its floor pale, dry or not, with its words; a kind the map does not know is drawn as `area` and no longer warns in the console. `labels.js`: on About pages, while the whole place is shown, at most 7 names (5 on a phone) and none of what is not built yet; pointing at it still names it.
- **Tried and dropped:** slices of 6 ms: smooth, but small maps took a second longer to show the first time (0.4 to 1.4 s).
- **Touches:** the map of every scene page and About page.
- **Checked:** a phone emulated four times slower, one run each, the live version and this one: longest stop at the first opening in Bishapur 995 to 89 ms, Shazdeh 243 to 101, Alaeddin 121 to 94, Persepolis 237 and 357 (its scene was still building); with 6 ms slices Hormuz 533 to 101, Tang-e Tikab 701 to 65.
  Opened again: the stops of 470 to 640 ms in the heavy maps are gone, shown after 0.1 to 0.3 s instead of 0.3 to 0.8. The price: a small map shows 0.2 to 0.5 s later the first time (Alaeddin 0.4 to 0.6 s, Persepolis 0.6 to 1.1). Pictures of Persepolis' map looked at side by side: the same. The map opens in all 44 scenes, day at phone size and night at desktop size, no error.
- **Left:** one step of Si-o-se-pol (the rooms of a pavilion) still takes 90 ms on a computer; long citations on About pages break over lines, by design until somebody finds a better form; opening pictures of 37 scenes.

## 2026-12-30 19:47: the shrine of Sayyid Ala al-Din Husayn makes its parts first behind the loading page, then the floor, within 45 s (`src/view.js`)
- **Why:** on the owner's real phone (30 Dec, 18:06) the walking floor, made first, took 25.8 of the 30 s, the parts were cut off after 4.3 s and came while one walked: 14 pictures a second. Asked for by the coordinator after a trial on the same phone.
- **Changed:** `src/view.js`, table `FIRST`, this scene's row: floor, parts, shades within 30 s → parts, floor, shades within 45 s, on phones and computers. The scene builds at full pace meanwhile (its own change log).
- **Tried and dropped:** building all parts before the first picture: the card then stands idle while the page builds (its figures in the scene's change log).
- **Touches:** this one scene.
- **Checked:** the real phone, one run each: loading 64.0 → 64.6 s, opening 8 → 23 pictures a second, walking 14 → 22, turning 22 → 33. Slowed phone and computer: the scene's change log.
- **Left:** the loading is as long as before; the row of `site/load-times.json` is measured anew when the computer is quiet, so the bar may be off by some points more until then.

## 2026-12-30 19:04: on the way to a place not there yet one hovers above its ground, and does not hang there for minutes (`src/explore.js`)
- **Why:** a real phone, 30 Dec, Bishapur: a jump to the gorge left the visitor hanging at y 26 where the ground is 48, inside the hill, for up to a minute (SHARED-LIST 152).
- **Changed:** `explore.js`: the look from above that knows how high things stand was put off during a jump; now it goes on while one only waits for the scene, and where a jump names no height the land under the place gives it. After 20 s the sign says that it takes longer than usual. When the scene's own time (`arriveMax`, 20 s) is over and the place's floor is still not `ready`,
  one comes down on the nearest other floor within 40 m and is told so; where there is none the trip ends in the air after 45 s (or `arriveMax`), free, with a word, instead of after 3 minutes. Words in `explore-wait.js`. New `tools/check-hover.mjs`: second by second the eye, the land under it, the sign's words; `--never` for a floor that never comes. `src/scenes/README.md`.
- **Tried and dropped:** a ray down through the whole scene for the height: a stop of its own on a phone; the look from above is there anyway.
- **Touches:** jumps in every scene that brings parts late, above all Bishapur, Shapur Cave, Persepolis.
- **Checked:** Bishapur's gorge, emulated phone four times slower: before, y 25 for 45 s; now y 70 over land of 56, down on foot at the right spot after 42 s. A gorge that never comes: the words after 20 s, free in the air after 57 s (Bishapur asks for 60). Persepolis, three jumps in both versions: arrive as before. By day all 44 scenes open at phone size, step in and make one jump (where one can walk): each arrives at its place, no error.
  A room in Masuleh whose floor never comes: after 22 s on foot on the ground there is, 0 m off, with the word that says so.
- **Left:** why Bishapur's gorge needs 40 s is Bishapur's own.

## 2026-12-30 18:12: the guard watches the first minute too (`tools/guard.mjs`, `tools/guard/first.mjs`)
- **Why:** the owner, 30 Dec: a shrine was "really laggy and slow from start to end", and no gate had said so: they all measure a place after it has loaded, while the visitor walks through the part that is still being built.
- **Changed:** new `tools/guard/first.mjs`: opens a scene on a phone emulated four times slower than the computer, steps in, walks thirty seconds with a quarter turn every five, always with the same dice and clock; pictures a second, longest stop, milliseconds of late work, who did it. `tools/guard.mjs` runs it at every publish after its counts: good enough passes;
  else what is live is measured in turn, and what is worse than live in both of two rounds is refused (code 3; `WHY="the reason"` passes). A row in `places/<id>/first-minute.csv`. Limits in `tools/guard/limits.js`, the rule in `docs/PERFORMANCE.md`. `tools/work/publish-part.sh`: that table, too, is written by the guard alone.
- **Tried and dropped:** judging a run against the scene's own older rows, as the counts are: seconds swing with whatever else the computer does, so only two versions measured one after the other are compared.
- **Touches:** no page; every publish of a scene takes about a minute longer, up to five where it has to compare. Publishes of text alone, and of shared files without a scene, are not measured, as before.
- **Checked:** Masuleh as it is live: passes (58 pictures a second in both, longest stop 533 and 517 ms); the same with a stop of 0.35 s put in every 0.9 s on purpose: refused (late work 0.5 to 9.3 s). Three runs of Masuleh in ten minutes: 57 and 58 pictures, stops of 533, 533, 500 ms. Drawn sheets that stand ready made are left out in both versions (`cook=0`), so a phone that has them does better than this says.
- **Left:** shared changes that go live without a scene are not held to it; a table of all scenes; a real phone.

## 2026-12-30 17:15: people a few metres away are lighter for the graphics card, and look the same (`src/lib/people/`)
- **Why:** the builder of the shrine of Sayyid Ala al-Din Husayn found near figures of about 10,000 triangles each, drawn twice, to be most of what was left outdoors (SHARED-LIST 150). Measured first, at phone size, in four crowded scenes: the 10,000 is right (8,600 to 11,000; within 4.5 m 27,000 to 31,000; beyond the near ring 740 to 960),
  the second drawing is not a shadow (in these four nobody casts into the shadow map) but the insides of the clothes, and near figures were sent also when out of the picture: in a court of Imam Reza's shrine 52 of them, 18 in the picture, 1,190,000 of the picture's 1,630,000 triangles.
- **Changed:** `crowd.js`: each near mesh carries a ball round the people it holds, so three.js leaves out who is not in the picture, for the eye, mirrors and the sun each by itself. `sides.js`, `thin.js` (`openOf`): insides are drawn only of parts that are open somewhere (not heads, palms).
  New level `middle` (`thin.js`, made beside the page by `thin.job.js`): the near figure with about half its triangles, for whoever is under 380 points of the screen high; at most 4.5 mm let go, 1.9 round the head, the belt and where trousers go under a skirt. Where a scene lets near people cast, their shadow is drawn from the same shorter index.
  Options `lod.middle` (points, or `false`), `setMiddle(px)`; `?middle=0`. `cull.js`: a thing can say `userData.stirs` (nothing counts as hidden behind it). New `tools/check-people.mjs`: one frozen moment drawn whole, without what cannot be seen, and as it is; triangles, differing points, cut-outs in pairs. The bench takes `&mid=`.
- **Tried and dropped:** the old `mid` settings of the figure builder (no fingers, other hair: another figure, not a lighter one). 5 mm everywhere: a forehead came through a scarf, trousers through a tunic, a belt went wavy; hence the finer places. 3.5 mm and a limit of 420 points: a little heavier for no difference seen. The draped figures stay off, untouched.
- **Touches:** every scene with people from the library. Unchanged but for the first two points: people with `onMove`, `load`, `fixed`, or a dress, pose or shape of a scene's own.
- **Checked:** what is left out: 33 scenes by day at the desk and by night at phone size, 11 in the complete state, one or two crowded places each: no picture differs by more than what moves in it by itself, no error; people were not found from there in Masjid al-Haram, where 868 pictures with and without shared culling were compared instead (0 differ).
  The level: blind, two fresh readers. 52 pairs of cut-outs from two shrines, phone and desk, day and night: no difference seen in any (three pairs blurred on purpose were all found). 40 pairs at the size where the level changes, faces, veils and hands, day and night, made to choose: 23 and 21 right, chance being 20; "equal" in all 80 answers. So one level can take the other's place while one walks up without a jump; a walk was not filmed.
  People's triangles in a picture at phone size: Imam Reza's courts 1,190,000 to 283,000 and 629,000 to 148,000, the bazaar's crossing 432,000 to 215,000, Imam Ali's court 523,000 to 250,000. The card's time, old and new by turns on a busy computer (median): Imam Reza phone 4.3 to 2.7 ms, desk 8.0 to 6.5; Alaeddin phone 3.5 to 2.7; Kazerun 16.3 to 13.2 (noisy); Imam Ali no difference. Not on a real phone.
  After that the middle figure's packing was moved into the worker (five figures compared: the same number for number), and the build that goes out was checked once more in the four measured scenes, phone by day and desk by night: no error.
- **Left:** a real phone's pictures a second; people within 4.5 m (at most two on a phone) are as heavy as before but for the first two points; the jump from `far` to near where the near ring ends (4.5 to 18 m, each scene's own choice) is as it was; Kazerun's riders are single near figures at any distance (9,000 triangles at 70 m).

## 2026-12-30 17:50: a scene may have its first minute made before the loading page goes; the shrine of Sayyid Ala al-Din Husayn does
- **Why:** the owner, 30 Dec, about noon: "i just checked the site, imamzade was really laggy and slow from start to end!" Measured on a phone emulated at a quarter of the speed: 10 pictures a second after the opening, 14 while walking, stops of 0.4 to 0.9 s for about a minute; the owner's own phone the night before: below about 20 for most of the first 100 s, and 27 Dec was no better. The scene went on building its parts while one walked. The owner's word of 27 Dec: a longer loading is fine if the scene is smoother afterwards and the percentage is real.
- **Changed:** `src/view.js`: table `FIRST` (or `behind` in a scene's own export) names what is made behind the bar, on phones and on computers: the walking floor, the parts still on their way, their shaders, at most 30 s in all. `src/pages/loading.js`: the trial of 27 Dec (`?behind=1`) serves it; meanwhile one picture in six is drawn, since nobody sees them, and the last stage of the bar counts this work. `?behind=0` turns it off. `site/load-times.json`: the shrine's row measured anew; the last stage of the real phone's row (25 s) is reckoned, not measured.
- **Tried and dropped:** 45 s at most: too long on a real phone.
- **Touches:** the shrine alone, on phones and computers; every other scene opens as before.
- **Checked:** same build with and without, one run each, a quiet computer: loading 31.2 s against 7.6 s; then 38 against 10 pictures a second, exploring 26 / 15, walking 29 / 14 and 28 / 14, longest stop while walking 100 against 933 ms; a jump 19 / 13 with a stop of 417 / 383 ms. Computer, 1512x860 at double density, the machine busy: loading 18 to 27 s against 4.9 s; then 59 against 23 pictures a second, walking 58 / 31, longest stop while walking 50 / 517 ms. The percentage: 9 points off on average, 27 at worst on phones, 11 and 26 on a computer (wanted: 7 and 15; phones before the new row: 24 and 51). Not on a real phone.
- **Left:** the loading is long: the scene's half (all its time for building while the bar stands) is written in its session and not live yet, and should shorten it; the stop at a jump; a check of the first minute in the guard, and the other scenes.

## 2026-12-30 11:28: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the porticos' tile and stone, the ribs and small domes of the great hall, the mosque's vaults and the observatory's bricks are drawn otherwise since 2902570c; until the mark is renewed every phone draws all its sheets itself
- **Changed:** `src/cooked/checked.json`: this scene's mark only ({"code": "5157545de3ff", "rest": "rest-1d0b2abb96.bin"} → {"code": "793a5315c486", "rest": "rest-0a69618802.bin"}); the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the cook drew and compared all sheets; the branch looked at
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-30 10:52: what is not seen is not sent to the graphics card, in twelve scenes (`src/lib/cull.js`)
- **Why:** the shrine of Sayyid Ala al-Din Husayn had this in three files of its own that know nothing of the shrine (308 to 144 draws at its east iwan on a slowed phone); every other scene still sent the card the walls behind walls, and three.js tests a merged wall by one ball round it, so half a bazaar counted as in the picture.
- **Changed:** new `src/lib/cull.js` with `cull/boxes.js`, `cull/ask.js` and a README; one line in `src/view.js` (`CULL`, `?cull=0`, `1`, `frame`) switches it on for a scene, with names to skip as options. A merged mesh is tested by the boxes it fills; what stands wholly behind something is left out while one stands and looks round; shadows and mirrors still find everything.
  New `tools/check-cull.mjs`: the same moment drawn with and without, compared point by point, and the times by turns. `docs/PERFORMANCE.md`, `docs/methods/speed.md` (table of all twelve).
- **Tried and dropped:** Persepolis (38.3 to 39.2 ms) and Bishapur (75 to 80 ms), slower with it: they have tiles and levels of their own. Nazar, Shazdeh, Susa, Kandovan, Alamut and eight others: little or nothing gained in one short run each. Saadabad: 0.5 to 1.2 ms less standing, nothing turning or walking, and most of the stray points (9 of 1116 pictures).
  Leaving out things with an `onBeforeRender` of their own: Masjid al-Haram's arcades came a picture late.
- **Touches:** Kazerun bazaar, the shrines of Imam Reza and Imam Ali, Masjid al-Haram, the Prophet's Mosque, Bayn al-Haramayn, Nasir al-Mulk, Masuleh, Akbarieh, Dowlatabad, the Arg of Karim Khan, the tomb of Ferdowsi. No scene's own files; the others load nothing new.
- **Checked:** phone view, processor slowed four times, seven places on the ground, one run each: standing 0.4 to 2.1 ms a picture less (Masuleh 9.8 to 7.7, Kazerun 22.1 to 20.2), turning and walking from 0.2 more to 1.8 less, half a millisecond being noise. 26,288 pictures by day at phone size and by night at desktop size, eight or nine places a scene, also Kazerun complete, the first pictures after a turn or jump and with late answers:
  8 differ, by one or two faint points (at most 17 of 255); 2 more in Masjid al-Haram differ without it just the same. Phone by night was compared before the last change to the drawing order (620 pictures a scene, none differ). All twelve open with a clean console, phone and desktop. Not on a real phone.
- **Left:** a real phone's pictures a second; the stray points while turning; the shrine of Sayyid Ala al-Din Husayn keeps its own three files until its session changes over; Baqi gained 0.7 to 1.5 ms in the short run and deserves a full one; Masjid al-Haram's arcades choose their level a picture late after a jump (the scene's own).

## 2026-12-30 05:49: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the halls of piers' stone, panels and ceiling, the long walls' tile and the porticos' stone were drawn anew (d853b62b, 0e5a894e, e244cfd5, e2b15132); until the mark is renewed every phone draws all its sheets itself
- **Changed:** `src/cooked/checked.json`: this scene's mark only ({"code": "e61b1569d2ca", "rest": "rest-3b19153944.bin"} → {"code": "edb048108ece", "rest": "rest-1d0b2abb96.bin"}); the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the cook drew and compared all sheets; the branch looked at
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-30 04:33: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the zarih's metal sheets, blue band and the tomb's glass drawings were drawn anew (e5a76017, f4295014); until the mark is renewed every phone draws all its sheets itself
- **Changed:** `src/cooked/checked.json`: this scene's mark only ({"code": "4d369dfc0205", "rest": "rest-ab0979ce86.bin"} → {"code": "e61b1569d2ca", "rest": "rest-3b19153944.bin"}); the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the cook drew and compared all sheets; the branch looked at
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-30 02:48: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the mosque's inside, the zarih's gold and its cornice were drawn anew (c183cb55), and phones drew every sheet themselves until the mark was made again
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 070dc3c0689e → 4d369dfc0205, file rest-cbe1f87d88 → rest-ab0979ce86; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the cook drew and compared all sheets; the files on the branch looked at with git ls-tree
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 23:39: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the scene's 463e0a6e draws the sheet of the middle entrances' back wall and the jamb panels otherwise; until the mark is renewed every phone draws all its sheets itself
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 493b19645a6c → bc11219d4823, file rest-f64dd50b0a → rest-cbe1f87d88; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** cooked from the published state of the scene; the branch cooked holds the files (94.3 and 17.4 MB), listed after the push; not opened on a real phone
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 22:55: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the scene's 5ae79616 and 5e564c76 draw the side iwans' sheets otherwise (upper bays, back walls, yellow field) and four new ones (net vaults east and west, muqarnas, shields); until the mark is renewed every phone draws all its sheets itself
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 3c79a5e2a117 → 493b19645a6c, file rest-b9517ac7dc → rest-f64dd50b0a; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** cooked from the published state of the scene; the branch cooked holds the files (94.3 and 17.4 MB), listed after the push; not opened on a real phone
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 17:40: texts on phones: the band one looks at gets its sharp letters first (`src/lib/script/`)
- **Why:** the owner on a phone, 29 Dec 17:00, in the shrine of Sayyid Ala al-Din Husayn: "on mobile, very slow and somethings are low quality"; the picture shows the long band under the eaves still as its blurred far picture. Measured on an emulated phone (processor slowed four times): all bands within 45 m were opened in one line, in the order they came, also those on the other side of the building; the one before the eye waited 12.7 s behind them.
- **Changed:** `light/worker.js`: two jobs at a time go to the letters' thread, the rest wait on the page and the one of highest rank goes next, asked at that moment. `inscription.js`: rank is the size at which the band stands in the picture now; one not drawn for 0.7 s goes last; a flat band seen only from behind is not opened until one sees its front. `light/store.js`: first pictures before fine squares, fine squares before larger far pictures. `src/cooked/checked.json`: the shrine's ready-made sheets proved to fit the new code.
- **Tried and dropped:** nothing else tried; more than one letters' thread would cost memory on the phones that are short of it.
- **Touches:** every scene with `inscription()`: the shrine, Kazerun bazaar, Persepolis, Shapur Cave.
- **Checked:** both states from the same computer: from the jump to the shrine's east face until its band is sharp 21.3 s before, 10.5 s after (one run each; about 7 s of both is the flight there). Finished pictures at three places alike to the eye; 0.1 to 0.6 % of the points differ, not traced one by one. Kazerun and the cave open without errors, the cave's two bands sharp; Kazerun's not looked at from near, Persepolis not opened. Ready-made sheets: largest difference 0.01 of 255. Not on a real phone.
- **Left:** in the same shrine the inside of the side iwans is not there for about 20 s on a slow phone (one sees the sky through it): the scene's own order of building, told to its session.

## 2026-12-29 06:23: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** the shrine's drawn sheets changed with 8b512604 (one new sheet, the vault of the halls' middle entrances; the wall under it drawn anew), so phones drew the scene's sheets themselves until they were cooked again
- **Changed:** `src/cooked/checked.json`: the scene's mark, code af2e06ebe0b2 → eab230fea5cb, file rest-1bb7741c08 → rest-b9517ac7dc; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** file on the branch `cooked` (addb5d63), seen once at phone size in the emulated browser: vault and wall in place
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 05:11: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** ee722e37 changed two of the scene's drawn sheets (the jambs' flower panels got the shields' true outline; a new plate over the west wall's first entrance), so phones drew all changed ones themselves; and the last cooking had left out the plain levels to stay under 100 MB, which the shared cook no longer needs.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 1a7f887af13a → af2e06ebe0b2, file rest-88bd4d5c2f → rest-1bb7741c08; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** 296 of 384 sheets cooked, 617 plain levels back, 103.8 MB in two files, both on origin/cooked before this mark; front and west middle entrance looked at in a phone-sized window on the Mac with these files, by day; not on a real phone.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 04:22: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** 94b5d95a drew the long walls' tile anew, so phones had gone back to drawing every sheet of the scene themselves.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 2a4bcd1cbe10 → 1a7f887af13a, file rest-510d2bd9de → rest-88bd4d5c2f; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the file named by the mark is on the branch cooked (looked at before this publish). No new phone pictures from these sheets; the rule and the encoder are those of 8a9963cd, the bound for plain levels 360,000 points.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 04:05: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** their file was refused at 03:49 for its size (101.6 MB); now 98.9 MB, cooked with a lower bound for the levels packed plain (420,000 points instead of 600,000).
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 000000000000 → 2a4bcd1cbe10, file rest-0743e4504c → rest-510d2bd9de; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** the file named by the mark is on the branch cooked (looked at with git ls-tree before this publish); two phone views by day from the new sheets. Not measured on a real phone.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 03:51: the shrine of Sayyid Ala al-Din Husayn: the mark of its ready-made sheets set back (`src/cooked/checked.json`)
- **Why:** 9d8f0a51 named a file that never reached the branch `cooked`: with 101.6 MB it is over GitHub's limit of 100 MB for one file and was refused; the builder published the mark without looking at the push's answer.
- **Changed:** `src/cooked/checked.json`: the scene's mark to zeros, which no code has, so phones draw the sheets themselves until smaller ones are cooked.
- **Tried and dropped:** leaving the new mark until then: phones would ask for a file that is not there.
- **Touches:** this one scene on phones, for some minutes.
- **Checked:** with a mark no code has, a phone does not ask for the file (src/cooked/README.md); not looked at on a phone.
- **Left:** cooking again under 100 MB; a check in `tools/cook/push.sh` or the publish that a mark's file is on the branch.

## 2026-12-29 03:50: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** d2ffb7cf and d8458796 drew the dome, the long walls' tile and the entrances' jambs anew, so phones had gone back to drawing every sheet of the scene themselves.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 6f3c7c76faac → 3c5ccb11075a, file rest-0e3bc9e6ac → rest-0743e4504c; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** two phone views from the new sheets (opening by night, west lane by day). Not measured on a real phone.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 03:20: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made again (`src/cooked/checked.json`)
- **Why:** ad40a756 brought new tile sheets for the long walls, so phones had gone back to drawing every sheet of the scene themselves.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 9e0ca085ae99 → 6f3c7c76faac, file rest-586aa85d24 → rest-0e3bc9e6ac; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** two phone views by day from the new sheets (opening, west lane), both ready in under 4 s on the Mac (8 s when drawn there). Not measured on a real phone.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 02:55: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets after the west long wall (`src/cooked/checked.json`)
- **Why:** 6c7d55aa drew the long walls' pilasters and lozenge fields anew, so phones had gone back to drawing every sheet of the scene themselves.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 9fc0b3136a83 → 9e0ca085ae99, file rest-439b9977de → rest-586aa85d24; the sheets are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** two phone views by day from the new sheets (opening, west lane). Not measured on a real phone.
- **Left:** nothing until a drawn sheet of the scene changes again.

## 2026-12-29 02:37: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets made once more (`src/cooked/checked.json`)
- **Why:** two publishes of tonight (6f73e03a: the west wing's blue; 01539fe9: the long walls' bands higher, one new sheet) changed what the code draws, so phones had gone back to drawing every sheet themselves.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code cb4e0ef6da6b → 9fc0b3136a83, file rest-c1a4e06997 → rest-439b9977de; 282 of 366 sheets, on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** two phone views by day from the new sheets (opening, west wing). Not measured on a real phone.
- **Left:** every later change of a drawn sheet of this scene asks for the same step again.

## 2026-12-29 05:20: the book of methods: letters after the edge of the ink on sharp photos (`docs/methods/texts.md`)
- **Why:** the shrine of Sayyid Ala al-Din Husayn found at the hall's west entrance (pass 29) that the book's one way, a pen along the middle of the ink, closes the eyes and rounds the points of letters where the photo is sharp, and that following the ink's edge keeps them and takes less time. Other scenes with sharp photos of texts would go on the slower way.
- **Changed:** one point in section 3, with the steps, the session's figures, its two scripts and where the way ends (below about 100 pixels of letter height).
- **Tried and dropped:** making the scripts a shared tool now: they are written for one band and one photo size; that waits for a second text in another scene.
- **Touches:** text only.
- **Checked:** the two scripts are on `main` and the shrine's change log says the same of the pen and the readers; the minutes are the session's own, not measured again.
- **Left:** a blind comparison of both ways on the same text.

## 2026-12-29 04:30: ready-made sheets may lie in several files, and a mark whose file was never pushed is not published
- **Why:** the large file of the shrine of Sayyid Ala al-Din Husayn stands at 97.8 MB and GitHub refuses files over 100 MB. On 29 Dec at 03:49 it refused one of 101.6 MB, but the mark in `src/cooked/checked.json` went live all the same: for about ten minutes phones found no fitting pack and drew every sheet themselves, the slow way (reported by the shrine's session). It had helped itself by keeping fewer plain levels, which costs fine lines; its next large sheet would have met the limit again.
- **Changed:** `tools/cook.mjs` begins a new file (`rest-<hash>-2.bin`, ...) before one passes 90 MB, never inside a piece, and notes the places in the pack's table (`cuts`); `PART=<MB>` and `FEW=<points>` can be set from outside. `src/cooked/levels.js` asks the right file, and joins two answers where neighbouring levels lie on both sides of a cut. `tools/cook/push.sh` refuses a file over 100 MB by name and ends with code 4 when the push is refused. New `tools/cook/there.mjs`: `publish-part.sh` stops when `checked.json` newly names a file that is not on the branch `cooked`.
- **Tried and dropped:** only lowering `FEW` for all scenes: it makes the packs smaller by leaving out what blocks draw badly, so it costs quality.
- **Touches:** phones on scenes with ready-made sheets (today only that shrine); its pack that is live now has no cuts and is read as before.
- **Checked:** the shrine cooked anew in files of 40 MB: 103.5 MB in three (40.0, 39.5, 24.0), 1701 pieces, every one unpacked to its right length; the page as a phone at five places inside asked all three files (177, 102, 167 requests, all answered 206), no console message, one picture looked at and sharp. Joining over a cut: 618 ranges against known data, 0 wrong. `there.mjs`: right on the live mark, stops on a made-up one. Not tried: a push refused by GitHub itself, and a real phone.
- **Left:** the site's build still copies the whole branch; its size grows with each scene brought over.

## 2026-12-29 03:00: the guard counts only answers the page really waits for (`tools/guard/page.js`)
- **Why:** after the change of 01:05 three more sound publishes of the shrine of Sayyid Ala al-Din Husayn were refused (29 Dec, 02:15 to 02:33), and its builder had to publish with a written reason, which weakens the guard. Its builder's figures for one and the same code: 1, 0, 3, 3, 10 readings while walking. Counted were the answers of `apart()` in `src/fit/astc.js` (how far a small sheet is from its large one), fetched from a buffer only after the fence behind them has passed: nobody waits for these, and how many fall into the 3.5 s of walking depends on how busy the computer is.
- **Changed:** `tools/guard/page.js` follows when a buffer was written, when a fence was set and when the page saw it passed. A `getBufferSubData` of a buffer written before a passed fence is not counted; one without a fence, with a fence nobody looked at, or of a buffer written again since, still is.
- **Tried and dropped:** counting milliseconds in place of readings: they depend on the computer's load even more, and the guard decides nothing by time.
- **Touches:** the publish step of every scene; nothing on the site.
- **Checked:** six cases in a browser with the guard's page code: fetched at once 1, fence not looked at 1, fence passed (asked either way) 0 and 0, written again after the fence 1, plain reading 1. Then the guard's own measuring: the shrine twice at the same time 0 and 0 readings while walking, Bishapur 0, no console errors. A whole publish has not gone through it yet.
- **Left:** rows in `weight.csv` written before this may hold more readings than would be counted now; the comparison takes the least of them, so they do no harm.

## 2026-12-29 01:05: the guard no longer counts the card's one-time trial as the scene's readings (`tools/guard/page.js`)
- **Why:** a sound publish of the shrine of Sayyid Ala al-Din Husayn was refused twice (29 Dec, 00:36: "readings from the card while walking 1 -> 3"). The three readings of `speed()` in `src/fit/astc.js`, made once on every card to learn its pace, wait until no shader is being made, so by chance they fall before or into the guard's walk. Left out by what they ask for (one point of whole numbers, which nothing else in `src/` reads) rather than by a mark in `astc.js`: so the site's own code, and the ready-made sheets that depend on it, stay as they are.
- **Changed:** `tools/guard/page.js`: a `readPixels` of 1 x 1 in RGBA_INTEGER / UNSIGNED_INT is not counted; every other reading still is.
- **Tried and dropped:** letting the guard wait for the trial before it walks: longer for every publish, and a scene without sheets never makes the trial.
- **Touches:** the publish step of every scene; nothing on the site.
- **Checked:** in a browser with the guard's page code: three trial readings count 0, an ordinary one-point reading counts 1; the guard once through on Nasir al-Mulk (45 s, no fault).
- **Left:** the refusal itself was not made to happen again; it depends on chance.

## 2026-12-29 00:22: the shrine of Sayyid Ala al-Din Husayn's ready-made sheets marked good again (`src/cooked/checked.json`)
- **Why:** since the west face's band of 28 Dec (2b7eb2db) the code drew some sheets otherwise than the ready-made ones, so phones drew all of them themselves; two more steps tonight (side faces, flag) changed sheets again. They were made once after both, not three times.
- **Changed:** `src/cooked/checked.json`: the scene's mark, code 66991511d2c0 → cb4e0ef6da6b, file rest-a4fff57e39 → rest-c1a4e06997; the sheets themselves are on the branch `cooked`.
- **Tried and dropped:** nothing else tried.
- **Touches:** this one scene on phones.
- **Checked:** three phone views from the new sheets (opening and west face by day, dome's tip by night), no console errors. Not measured on a real phone.
- **Left:** nothing known.

## 2026-12-28 23:10: vowel signs at a place of the photo (`sign`, thuluth layout tables)
- **Why:** in the Kazerun bazaar's sura 106 a blind reader took five vowel signs for those of a neighbouring word: in interlaced rows the free place nearest to a letter often lies over the word below. The layout table could place letters and dots by hand (`at`), but no sign, and could not leave a single one out without changing the text itself.
- **Changed:** `src/lib/script/bake/table.py`: a piece may carry `sign: [[letter, name, x, y], ...]`: that sign stands with its middle at this place of the photo, the others keep clear of it; without x and y it is left out and named as such. It says so if the sign touches a stroke. README of the script library: the option and a dated line.
- **Tried and dropped:** the existing `near` with smaller sizes: it left out twice as many signs in so close a band.
- **Touches:** nobody who does not use it. Because the store of finished layouts is keyed by the source of these files, any text baked again is worked out anew once; baked files stay as they are.
- **Checked:** both texts of the Kazerun bazaar baked, the words by `check-texts.mjs`. No other scene's text was baked again; without the option the code takes the old way.
- **Left:** it does not work together with `near` or `cross`.

## 2026-12-28 14:34: change logs that say why, in detail
- **Why:** the owner, 28 Dec: "in the change log of every scene, and of the shared work too, you must say exactly why you do what you do; it must have detail". Until now the form asked only for what changed, the sources, the reviewer and what was left; and shared work had no log at all, only commit titles, so nobody could look up why, for example, a phone has no blur behind its buttons.
- **Changed:** the form `places/_template/CHANGELOG.md` asks for Why, before → after, what was tried and dropped, checks with figures, and what is left with its reason. This file is new. New check `tools/check-changelog.mjs`: a change without an entry, an entry without Why, Changed, Checked or Left, and a Why of a few empty words are faults. `publish-part.sh` stops a publish on them. The rule stands in CLAUDE.md and docs/GUIDE.md.
- **Tried and dropped:** filling in the reasons of all older scene entries: dropped, since a reason nobody noted would have to be made up.
- **Touches:** every scene, from its next publish on.
- **Checked:** the check on this commit, on commits with and without an entry, and on an empty reason. It cannot see whether a reason is true.
- **Left:** a push made without `publish-part.sh` is not stopped by a machine; the rule asks for the check by hand, and the orchestrator looks at its regular rounds.

## 2026-12-28 13:52: the two About pages are checked at every publish (069a337a)
- **Why:** the new pages exist twice, in Persian and English, and the map leads into the text; a later change of one language or of a map could leave the other half behind unnoticed. The worker who built them pointed out that their check was not part of publishing.
- **Changed:** `publish-part.sh` runs `tools/check-about-page.mjs <id>` (0.2 s) and stops on a page that is not whole in both languages or has a link or map area that leads nowhere.
- **Touches:** the publishing of every scene.
- **Checked:** all 44 scenes pass today. The refusal itself was not tried on a broken page.
- **Left:** nothing known.

## 2026-12-28 13:47: About pages in one language at a time, with the map as contents (593c4908)
- **Why:** the owner, 28 Dec: English and Persian "separated and not inside one page"; the page "more beautiful"; a button from a reference back "to where we were in the text", gone once scrolled away; the scene's full map as table of contents, clickable and following the reading.
- **Changed:** `/<id>/about/` is Persian, `/<id>/about/en/` English, with a selector that keeps the place. A round button appears beside a reference after a click and returns to that very number. The marks of certainty are small signs explained once at the top (before: a label after nearly every sentence); the numbers back to the text are folded up (before: 207 of them per language under Persepolis' first reference). The map stands beside the text, on phones in a sheet; it goes to the part being read, its floor and state, and back to the whole. The map library gains `embed`; without it nothing changes.
- **Touches:** the About pages of all 44 scenes; `src/lib/sitemap/`.
- **Checked:** real clicks on five scenes in both languages; the maps of three scene pages by day and night; `check-about-page.mjs` on all; once more on the live site by the orchestrator (button, map following). Two independent looks: beauty 8 and 8, reading 7.5 and 7.5, map 5.5 and 6, phone 7 and 7. The mends after the second look have not been scored; no real phone.
- **Left:** crowded names on the whole maps, long citations that break over two lines, Persepolis' gate as a roofed block in "today", Bishapur's dark night picture; 37 scenes still have their short text and no opening picture, because each needs its own cited text first.

## 2026-12-28 12:25: clearer words on the About pages, no frame on a target (474c8b5d)
- **Why:** the owner found «قیاس» not to mean "measured by us" (it stood for "inferred" beside «سنجش ما», and neither word was clear), and the green box with a red outline round a chosen reference ugly.
- **Changed:** «سنجش ما» → «اندازه‌گیری ما», «قیاس» → «نتیجه‌گیری» in the marks; the framed box → a tint that fades in 2.4 s (a steady faint tint where motion is not wanted).
- **Touches:** all About pages.
- **Checked:** Persepolis' page in the browser: no outline, the tint gone after the time.
- **Left:** «قیاس» in the running text of the Kazerun bazaar, for its own session.

## 2026-12-28 07:22: which drawn sheets should come ready made (0d67faf2)
- **Why:** on phones the drawing of the textures is a large part of the wait before a scene, but ready-made files must be downloaded; the owner asked for one criterion instead of trying every texture of every scene both ways.
- **Changed:** one rule by the drawing time of a sheet (50 ms) and the size of all ready-made files of a scene (30 MB), two tools that measure them, first weights of six scenes; `docs/PERFORMANCE.md`.
- **Tried and dropped:** a first way of timing the sheets was wrong for a third of them; now the drawing itself is timed (sum 4.6 s against the shrine's own 4.5 s, 23 of 181 sheets decided otherwise).
- **Touches:** no picture; scenes that choose to use the rule.
- **Checked:** two reviews; a third found single sheets still timed wrong, and the docs say so.
- **Left:** not checked on a real phone, so the rule is not the default.

## 2026-12-28 07:09 and 06:52: the publish lock knows its process; text alone is not weighed (03d042ed, bf8f113f)
- **Why:** a lock left behind by an ended publish made another session wait its whole ten minutes and then go on without a lock, which could have let two publishes run at once. A change of the About text alone was measured like a change of the scene, a minute or more with two generated files in the commit, and the check of the text could not read the scene's map because a folder was taken away too early.
- **Changed:** the lock holds its process number; one whose process is gone is taken over; who waits 15 minutes in vain stops. A publish that changes only `places/` or `docs/` skips the weighing.
- **Touches:** publishing of every scene.
- **Checked:** four cases with a lock of its own: free, dead owner, living owner, old lock without a number.
- **Left:** nothing known.

## 2026-12-28 06:36: a guard against heavy scenes at every publish (5fd8131e)
- **Why:** the owner wants new and changed scenes to be light from the start, so that they need not be made light again each time. `docs/PERFORMANCE.md` only advised; nothing stopped a scene that had grown heavy.
- **Changed:** `tools/guard.mjs` weighs a scene before it goes live; over a limit and heavier than the scene's own best is refused, with the file that did it; `WHY="..."` lets it pass and is kept in `places/<id>/weight.csv`. `tools/new-scene.mjs` starts a scene that is light from its first line.
- **Touches:** publishing of every scene.
- **Checked:** ten findings of a review mended; 20 made-up cases decided right; a whole trial publish of Masuleh.
- **Left:** first figures only for the scenes being built, because the measuring had to wait for a free browser; the others get theirs at their next publish.

## 2026-12-28 06:10: zoom and speed in the air go by the distance (2770b07f)
- **Why:** the owner looks at large scenes from high above and then goes in; with one speed for all heights that took very long.
- **Changed:** in the air, zoom and movement grow with the distance to what one looks at: from the ceiling to 5 m above the ground in 1.6 to 3.6 s of wheel, or a few pinches.
- **Tried and dropped:** nothing noted. Two faults were found on the way and mended: a pinch taken for the movement stick, and a zoom that went under the ground over Persepolis' mountain.
- **Touches:** explore mode in every scene.
- **Checked:** Bishapur, Persepolis, Alaeddin and Sabalan on the computer and an emulated phone, never under the ground; Persepolis on the live site 2.1 s down, 2.4 s back.
- **Left:** not tried on a real phone.

## 2026-12-28 02:40: a loading number that is true (c2adb13f)
- **Why:** the owner: the bar had almost reached its end while the number still said 50 %. A longer loading is fine if the scene is smoother afterwards, but the number should be real.
- **Changed:** bar and number come from one source; the number is the share of the time, learnt from measured openings and the device's own.
- **Touches:** the opening of every scene.
- **Checked:** openings of all scenes measured in the browser: the number is off by 8 to 10 points on average, by 47 at most.
- **Left:** the aim (7 points on average, 15 at most) is not reached, so the remaining seconds are not shown (`?seconds=1` shows them). A trial that builds more behind the loading page (opening 62 % longer, longest stop 61 % shorter in Kazerun) waits for a real phone.

## 2026-12-28 02:26: shapes of near people made beside the page (17b9d148)
- **Why:** among people a phone stopped again and again for 200 to 540 ms, because the page itself worked out the shape of each person who came near.
- **Changed:** a worker does it, and the clouds' billows come in small steps; the shapes are the same, number for number.
- **Touches:** every scene with people or clouds.
- **Checked:** emulated phone: stops over 150 ms from 30-45 to 0-8 at Imam Ali's shrine, from 43 to 5 at Imam Reza's.
- **Left:** not measured on a real phone.

## 2026-12-28 01:51: no veil while exploring (2933ac5e)
- **Why:** the owner: the screen "this part is being prepared" came up in the middle of a walk and left one waiting; "can we not have it?"
- **Changed:** a jump starts at once and nothing covers the picture; one flies, looks and steers while the place is fetched, and comes down when it is whole; a small sign at the edge; places likely to be chosen on the map are fetched early.
- **Touches:** explore mode in every scene.
- **Checked:** live, Alaeddin and Bishapur: from tap to movement 0.01 to 0.36 s; jumps to the same places in five scenes; an independent judge: far better.
- **Left:** Persepolis is whole up to 4 s later than before at equal load; stops of 0.2 to 1 s remain; not measured on a real phone.

## 2026-12-28 01:47: sources kept up by themselves (934b7962)
- **Why:** the owner: "make sure sources are always automatically and honestly updated without me asking". Bishapur, Persepolis and Bagh-e Nazar had listed no new source since 24 and 25 Dec.
- **Changed:** a rule, a `Sources` line in every entry, `tools/check-sources.mjs`, and a stop in `publish-part.sh` when an address used is in no list.
- **Touches:** every scene.
- **Checked:** on the last six publishes of five scenes; a gap was refused, a whole entry passed.
- **Left:** a machine cannot see whether a row is true; the orchestrator opens a few by hand.

## 2026-12-28 01:36, 01:06 and 00:31: phones, three causes of waiting (ad8ace24, f8877c48, 62b38b7f)
- **Why:** three things that made a phone slow or wait: the blur behind the buttons had to be worked out again for every picture; lamps that give no light at that hour made every shader larger; and changing between today and complete stopped the page for 7 to 9 s.
- **Changed:** on phones the buttons stand on a slightly more solid ground without blur (the owner said yes; computers keep it); lamps that give no light are left out in 29 scenes; the change of state no longer stops the page; the map needs 11 shaders instead of 17.
- **Touches:** all scenes on phones; 29 scenes for the lamps; scenes with two states.
- **Checked:** blur: Bishapur's gate 30.5 → 41.8 pictures a second, and lamps: first picture 3 s sooner at Imam Ali's shrine, both on the real phone; each of the 29 scenes looked at through a whole day; change of state on an emulated phone: Bishapur 23.0 → 16.5 s, Persepolis 11.5 → 5.8 s.
- **Left:** the change of state on a real phone.

# Iran in 3D: notes for Claude


Before any work, read docs/GUIDE.md (the complete guide); CLAUDE.md holds the binding rules.
One real-looking three.js scene per province of Iran (31), each from one fixed angle, by day and by night, with the
shared flock and moon. The main page (`/`) shows those with `home: true` in `src/places.js`, the map at `/dev/` all of them. Public domain, published on GitHub Pages from `main` by
`.github/workflows/pages.yml`.

## Rules
- Names of people may be used (owner, 23 Dec 2026: "the no person name rule is not needed, drop it fully"): real texts of a place are shown as they are, and scholars, excavators, architects,
  calligraphers and historical people are named in texts and sources. Still never: names of companies and logos, e-mails, machine paths, and the owner's own name or address. Commit as the repo's anonymous identity
  (`git config user.name` / `user.email` are set in this clone; never change them).
- Never ship photos or copyrighted textures. Reference photos are for looking only: search broadly (image search, Flickr,
  travel sites, Street View, drone videos, Wikipedia); the Commons category in `places.js` → `ref` is just one source.
- The island is «بوموسا» / Bu Musa, not the form with «ا» in front.
- Borders and names of lands on every map follow Iran's official position (owner, 24 Dec 2026): the Golan is Syria's, the Shebaa Farms Lebanon's,
  East Jerusalem («قدس شرقی») Palestine's, Crimea Ukraine's, Somaliland Somalia's, Northern Cyprus Cyprus's, Kosovo Serbia's; the country Natural Earth
  calls Israel is «سرزمین‌های اشغالی» / Occupied Territories; Bu Musa and the Tunbs are Iran's, and all Iran's islands are shown (`src/map/islands.json`).
- Cars are ones common in Iran, with correct Iranian plates and made-up numbers (owner, 24 Dec 2026): `src/lib/cars.js`.
- In Persian the Caspian is «دریای کاسپین» or «دریای مازندران», no other name.
- Persian text: names in `src/places.js` and each scene's `label`. Keep both Persian and English names.
- Replicate reality: the real shapes, proportions, layout, colours and textures of the place, as a photo from that
  spot would show them. Detail and realism are the point: the camera never moves far, so spend everything on that one frame. Check the
  reference photos often while building.
- Frame budget ~6 ms on an M3 Pro at 2560×1600, measured; see `src/scenes/README.md`.
- Build light from the first line and check speed after each part, computer and phone, quality never lower: the list is
  `docs/PERFORMANCE.md` (owner, 26 Dec 2026).

## Standards for every place (from 22 Dec 2026; owner's rule, binding on every session and contributor)
One repo holds everything; no work folders outside it. Every place, built or being built, has `places/<id>/`:
- `README.md`: what the place is (fa + en), the viewpoint and why, how it is built (parts → files in `src/scenes/<id>*`),
  day/night and eras, known gaps, frame time, and a short history of the place with sources.
- `SOURCES.md`: one row per reference image: file | page URL | image URL | author/licence | what it shows | date found.
  Record the URL when you save the image, never afterwards from memory.
- `refs/`: the reference images, git-ignored (the repo is public: photos are never committed). `tools/fetch-refs.mjs`
  re-downloads them from SOURCES.md.
- `LIBRARY.md`: the same for books, papers, reports, plans and films. **Link or file (owner, 24 Dec 2026):** a source that is public and easily had is only linked (page, file
  address, author, date tested, what it gave), not kept. Only what is hard to get (fetched by the owner, closed, paid, only in the web archive or a channel, or one that has failed
  before) is kept as a file in the main clone's `places/<id>/refs/`, named in `refs/keep.txt`, and goes to the owner's private backup. How: docs/METHODS.md.
- `NOTES.md`: measured facts and proportions, each with its source.
- `CHANGELOG.md`: one entry per round of work, newest first: why, what changed, what was tried, sources, checks, what is left ("The change log says why", below).
  Add the entry in the same commit as the code change.
- `reviews/` (Codex and orchestrator reviews, dated) and `briefs/` (the task briefs and build logs, dated).
Copy `places/_template/`. `tools/check-places.mjs` checks this. See CONTRIBUTING.md for adding or refining a place
and opening a pull request.

### By kind of scene (on top of the above)
- **Historic buildings and holy sites**: measured plans/elevations in NOTES.md; real inscriptions only (each text with
  its source in NOTES.md, never invented; unconfirmed text stays a plain band); people from `src/lib/people.js` with the
  right wardrobe; pigeons/birds from `src/lib/birds.js` presets.
- **Reconstructions (`eras`: today/complete)**: each era documented in README.md; the reconstruction's evidence
  (excavation plans, published reconstructions) listed in SOURCES.md; same camera for both eras.
- **Nature (mountains, deserts, forests, wetlands)**: terrain from elevation data (name the dataset in SOURCES.md);
  species of plants, birds and fish named and sourced; the sky from `src/lib/sky.js` (desert scenes may keep their own
  look: see OWN_SKY in src/pages/scene.js).
- **Sea, islands and wrecks**: water and shore colours from photos at the same time of day; fish from `src/lib/fish.js`;
  imaginary scenes say so in their label and README and carry no real names or markings.
- **Gardens, villages and cities**: the real layout from a plan or aerial view (in SOURCES.md); real plant species;
  night lighting from night photos.
Shared things (people, birds, fish, sky, clouds) come from `src/lib/`; improve the library rather than copying it into a scene.
Every session and contributor may improve any shared library at any time (owner, 22 Dec 2026), and should whenever a
scene needs more: pull origin/main first; keep its API backward compatible (add options, don't break callers); check
every scene that uses it, day and night, before publishing; note the change in the library's README (a dated line);
publish it as its own commit so other sessions can pull it; never leave a scene depending on an unpublished library.

### One coordinator for everything shared (owner, 22 Dec 2026, binding on every session)
The orchestrator session ("Iran-scenes") does the shared work once, for all scenes. While you work, tell it (SendMessage
to that session) when you find: a bug that other scenes have too, or that sits in shared code (`src/lib/`, engine,
explore mode, site map, sky, weather, `tools/`, the pages); an idea about which tool to use where; a new source worth
searching; anything else others would gain from. Say what, where (file, scene, how to see it), how bad, and your
suggestion or patch. It fixes and publishes it (code, tools, docs), and tells the sessions concerned. The orchestrator
does not build scenes: every scene is built, refined and published by its own session. Don't make the same shared fix in
parallel: if it blocks you, say so and go on with another part. Your own scene's files stay yours.

### One thing per file, each with metadata (owner's rule, 22 Dec 2026)
- Every distinct thing gets its own file: each building or major part (iwan, dome, minaret, fountain, gate, tower),
  statue, relief, plant or tree type, prop type, and material. A file past ~400 lines is split.
- Things used by more than one scene live in `src/lib/` (people, birds, fish, sky, weather, trees, tiles, lamps...);
  scenes import them, never copy them.
- Each such file exports `meta` and a builder that works on its own, outside the scene:
  ```js
  export const meta = {
    id: 'imam-reza-shrine/minaret', name: { fa: 'منارهٔ طلا', en: 'Golden minaret' },
    kind: 'building-part',            // building | building-part | statue | relief | inscription | plant | tree | prop | person | animal | material | terrain | water | sky
    place: 'imam-reza-shrine',        // or 'shared'
    made: 'code',                     // code | sculta | blender | materialcraft (+ `generator`: path of the script that makes it)
    size: { w: 6, d: 6, h: 41 },      // metres, as measured
    sources: ['NOTES.md#minaret'],    // where its shape and measurements come from
    budget: { tris: 60000 },          // and textures, if any
  };
  export function build(ctx) { /* returns a THREE.Object3D (or a Material for kind 'material') */ }
  ```
- `/parts/` (tools: the part viewer) lists every part from its `meta` and shows any one alone: orbit, day/night,
  wireframe, its size beside a 1.8 m figure, its triangle count. A place's README lists its parts.
- Older scenes are brought to this rule during their next pass; don't move code another session is working on.

### Every scene walkable, the whole place, better each pass (owner's rule, 22 Dec 2026)
- Every scene is walkable, flyable and explorable (explore mode, `src/explore.js`: return `explore` from build()): you
  can leave the set view, walk and climb through the place at true scale, fly over it freely, go inside, and fly back. The opening view stays the classic photo viewpoint.
- New places are built the way persepolis-site is: the WHOLE place, not one facade: every building, courtyard, room,
  stair, path and garden at its true plan, size, shape and material, from measured plans, excavation/survey drawings,
  aerial views and close photos (all in SOURCES.md/NOTES.md).
- Interior and exterior, both in full: every building is built inside as fully as outside, with great detail: rooms,
  halls, iwans, domes seen from inside, stairs, doors, windows, ceilings (muqarnas, mirror work, painted wood), floors,
  furnishings and lighting, from interior photos and plans.
- Detail everywhere you can walk to: real carvings, inscriptions, tiles, joints, wear, plants, people, at the distance
  you can stand from them (LOD: full detail near, lighter far, within the frame budget; parts load as you approach).
- Each pass makes the place more accurate, more detailed and more complete than the last, and its CHANGELOG says
  what was added and what is still missing. Existing scenes become walkable and grow to the whole place pass by pass.
- The old one-view Persepolis scene (`persepolis`) is removed; /persepolis/ now opens persepolis-site.

### An independent Opus review every pass (owner, 23 Dec 2026; replaces "Codex review every pass")
Every pass of every scene starts with a review of the latest version by an Opus 5.6 worker that did not build it: fresh day and night
frames, desktop and phone, and close views in explore mode, beside the best reference photos; a score (realism and accuracy, 0-10) and
at most 8 findings, worst first, each against a named photo, saved in `places/<id>/reviews/<date>-opus.md`. That review is enough. A Codex
review is not needed any more: optional, never waited for, and its absence need not be noted.

### Your way of working is yours (owner, 23 Dec 2026)
Sessions decide for themselves how to reach the goal: which part next, how large a pass, which tools and models of a thing, how many
workers, in what order, when to rebuild and when to refine. The steps, layers, lists and numbers in docs/GUIDE.md and the briefs are a
proven default, not an order: leave them when you have a better idea, and try new ways. Say in the CHANGELOG what you did differently and
what it gave (scores before and after, minutes). What works better, or clearly does not, tell the orchestrator in two lines: it goes into
docs/METHODS.md for everyone.
Fixed for all are only: the owner's own wishes; real places, true to their sources; no photos, names or copyrighted textures in the repo;
one repo with the same files per place; other sessions' files untouched, shared code kept working; checked before it is published, and not
worse than what is live; and the common scores below, so that ways can be compared.

### Scores, part by part, the same way everywhere (owner, 23 Dec 2026)
No finish line and no limit on passes for now: go on improving. The owner will compare all scenes from these scores and set the rule then.
Every review also scores **each part separately** (dome, court, hall, bazaar lane, river...; plus one row `whole`), realism and accuracy
0-10 on the scale in docs/GUIDE.md chapter 12, and adds its rows to `places/<id>/SCORES.csv` in the same commit. Always an Opus 5.6
worker (`claude-opus-5-6`) that did not build the part and is not told earlier scores; the same photos and the same camera spots each time.
### Publish as you go (owner, 22 Dec 2026, binding on every session)
Everything goes live as soon as it is made: each part, each pass, each shared-library change. After a part builds and
you have checked it (day and night, desktop and phone, console clean, frame budget), publish it at once with
`zsh tools/work/publish-part.sh <id> "<Place>: <what this part added>" [shared files you changed]`: it puts only that
scene's files (and the files you name) on top of origin/main, adds the place and its loader if new, builds the whole
site and pushes, one publish at a time. Publish a part once it is at least as good as what is live; never batch work
for later. Outside contributors open a pull request instead.
It measures the scene's weight first (`tools/guard.mjs`, about a minute). Over a limit AND heavier than the scene's own best: refused, with the file that did it;
mend it, or put `WHY="the reason"` before the line (kept in `places/<id>/weight.csv`). See docs/PERFORMANCE.md, "The guard".

### Clean up after yourself, always (owner, 23 Dec 2026, binding on every session)
Delete what you no longer need without being asked: at the end of every pass, before you pause, and when less than 15 GB of disk is free.
- Goes: your old test pictures and videos, `dist-*` builds, browser profiles, temporary worktrees whose work is on origin/main, unused model
  and texture candidates, downloads you can fetch again, your servers and browsers that are still running.
- Stays: anything not published or committed yet, `refs/` still in use, sources of shipped models (.blend, scripts), logs, briefs, reviews,
  scores, and the last before/after pictures.
- Only what your own session made. Look before you delete; not sure whose it is or whether it is needed: leave it and ask. Remove a worktree
  with `git worktree remove` (no --force while it holds unsaved work).

### Is anything missing? Check against the real place, not against your own list (owner, 23 Dec 2026)
A shrine went through five passes and several reviews while whole courts, car parks and the buildings round them were missing: its map listed
only what had been built, an almost empty court was flagged `built`, and the reviews compared only what stood there with photos.
- Now, and at the start of every pass: go over the satellite picture and OSM of the whole place, the plans, and photos and videos of every side,
  and write down everything that is really there (courts, buildings, rooms, gates, streets, walls, basins, fountains, furniture, trees). For the
  complete era, do the same with the excavation plans and descriptions.
- Everything on that list goes into `sitemap.js`; `built: true` only when it is really built, outside and, where one can enter, inside. Paving
  with a few trees, an empty shell or a plain box is not built. What is only partly there says so in its name.
- Also compare with your own earlier versions (`git log`, older frames): nothing that was once there may have been lost unnoticed.
- Every review answers first: what is in the real place and not in the scene? A large missing part comes before polishing a finished one.

### Real shapes are crooked: build them so (owner, 23 Dec 2026)
The Arg of Karim Khan was built as a perfect rectangle although its own notes held the measured trapezoid: a known deviation was written down
and left. Old buildings, courts, lanes and walls are seldom square, parallel, straight or alike.
- Before building, measure on the plan and the satellite picture or OSM: every side's length and direction, the corner angles, bends, unequal
  bays and leanings. Build with those numbers, not on "nominal axes" or by mirroring one side. If in doubt whether a skew is real, compare two sources.
- A difference between the real shape and the scene is a fault to mend, never just a note: more than about 1 degree or 0.5 m goes on the list of
  open tasks, and the next review names it.
- Every review lays the scene seen from straight above over the plan or satellite outline once.

### Don't give up easily (owner, 23 Dec 2026, binding on every session)
"maybe every session should always dont give up easily." Told to try once more, one session got into sources it had left before and read four inscriptions its notes called "not legible".
- "Not found", "not legible", "no photo", "can't be built" are written only after at least three truly different tries (other words and languages, other years, other sites and film stills, a background of a picture of something else,
  a larger original, two weak photos laid together, another tool), and the tries are listed beside the words.
- Every pass opens with the oldest such notes: try each again in a new way before starting anything new. What stays open after that goes to the owner as one short question.
- The same for the work itself: when a part stays weak, find the cause first (evidence, method, something shared such as light) and decide
  yourselves: new evidence, another method, or later; no fixed number of rounds (owner, 25 Dec 2026; docs/METHODS.md; ask the orchestrator for a shared one).
- Persistence never means tricking a site that refuses programs, going round a login or a denied permission, or inventing what was not found.

### Sources are kept up by themselves, and honestly (owner, 28 Dec 2026, binding on every session)
The owner: "make sure sources are always automatically and honestly updated without me asking".
- Every find goes into SOURCES.md (pictures, pages, data) or LIBRARY.md (books, papers) the moment it is used or saved: address, author, what it really shows, day found. After every search the lists are published, also when the picture did not change.
- Every CHANGELOG entry that changes the scene has a line `- **Sources:** ...` that says what is true: "12 new rows: ...", or "none new; searched <where>, found nothing", or "none new, not searched (speed only)".
- Honest means: a row says what you saw in the opened picture, not what its title promises; what is inferred is called inferred; an address nobody can name is "unknown: <how it came here>"; a picture not opened is not called seen; what contradicts the scene is written down too.
- Every scene looks for new sources by itself in each building pass, for the parts it is about to build and its weakest ones; where it searched and found nothing goes into NOTES.md with the date.
- `tools/check-sources.mjs <id>` checks this; `publish-part.sh` refuses a publish whose new addresses, rows or changelog line are missing. It cannot see whether a row is true: that is yours.

### The change log says why, in detail (owner, 28 Dec 2026, binding on every session)
The owner: "in the change log of every scene, and of the shared work too, you must say exactly why you do what you do. The change log must have detail."
- Each scene: `places/<id>/CHANGELOG.md`. Everything shared (libraries, engine, explore mode, map, pages, tools, rules): `docs/CHANGELOG.md`. Same form, `places/_template/CHANGELOG.md`, in the same commit as the change.
- **Why** is a real reason: what was wrong, missing or asked, where it was seen (the owner's words, a review's finding, a named photo, a measured figure), and why this way and not another. "To make it better" is no reason.
- **Changed** goes part by part, before → after, with sizes, counts and files; then what was tried and dropped, the sources, how it was checked with figures, and what is left and why.
- Honest: a reason nobody noted is not made up afterwards; what was not checked is said.
- `tools/check-changelog.mjs <id|shared>` checks that it is there; `publish-part.sh` refuses a publish without it. Whoever pushes shared work without that script runs `node tools/check-changelog.mjs shared --range origin/main..HEAD` first.

### The About page is an exact text that can be checked (owner, 28 Dec 2026, binding on every session)
The owner: "every part, everything you pointed to, must be both very honest and very complete: what we built, what we guessed ... every claim must have a reference, something that when clicked goes to
the references at the bottom of the page ... in all scenes it must be like an exact scientific text, one that can be checked."
- `places/<id>/about.js`, Persian and English, format in `places/_template/about.js`: every part and every state; each claim with its citation `[@key, p. 12]` and its mark (documented, measured by us,
  inferred, guess); all references in one numbered list below; what is missing or known to be wrong; where sources contradict each other.
- Never cite what was not opened. A citation supports exactly the claim it stands at. No source: say guess.
- The text changes in the same publish as the part it describes. `tools/check-about.mjs <id>` checks it; for a scene with `cited: true` a fault stops the publish. Whether the source really says it, an
  independent reader checks on ten claims at random. How: docs/GUIDE.md, "The account of each scene".

### Never lose an important source (owner, 23 Dec 2026, binding on every session)
"make sure we dont loose imporant sources like official data and official websites of scenes anymore. if some source, specially important source is not accessible, you should retry and if not successful, tell me to do it."
- Every scene first looks for the place's official sources and names them in SOURCES.md under "Official sources": its own website, its keeper (heritage base, endowment, museum, city), the national register file, UNESCO file,
  excavation and survey reports. "None found" is written there too, with the words searched.
- A source that does not open is never just noted and left. Try again: later the same day, the next day, and at the start of every pass; with and without www, http and https, another page of the same site, its feed or
  `/wp-json/`, the web archive, the same thing elsewhere. A site that refuses programs, asks for a login or a check is not tricked: it goes to the owner at once.
- Still closed after three tries on two days, or refused: a row in `docs/CLOSED-SOURCES.md` (scene, link, why it matters, tries with dates and answers, what the owner should fetch), a message to the orchestrator, and one plain line to
  the owner in the session's report. The row stays until the source has been read. Official sources and the only photo of a part come first.

### Religious texts exactly as the originals (owner, 23 Dec 2026)
In every scene with religious texts (Quran, hadith, names, ziyarat, prayers) they are, as far as possible, exactly those of the original: the same words with the same signs,
the same script and shape of the letters, the same layout (levels, line breaks, which word stands where), size and place, colours and ground.
- For every text of the real place, on every wall, dome, door, grave and cloth: a row in NOTES.md with the words, script, layout, height and length in metres, colours, material,
  the photo it was read on, the edition it was checked against, and what is still ours. A naskh or a computer font where the real one is thuluth, nastaliq or Kufic is a
  fault to mend, not a gap to note.
- No mistakes in a sacred text: the words from a named edition (Quran: Tanzil), checked by machine, and each drawn line read back letter by letter by somebody who was not told it.
  What cannot be read on any photo stays a plain band until a better photo is found: search for one (videos, close photos, books), never guess.
- The way to do it (owner, 23 Dec 2026: "tell all sessions to use the new way for texts"): wherever a photo shows the letters, they are drawn after it stroke by stroke, measured over it
  and scored beside it (`src/lib/script/README.md`, "Drawn after the original"), not set from a font. Letters from a font only where no photo is sharp enough, and NOTES.md says so.
- Inscriptions of shrines, mosques and other endowed (waqf) places are drawn exactly after the original, old or recent: they are endowed and free for everyone to photograph, use and copy
  (owner's decision, 23 Dec 2026). NOTES.md gives the age where it is known; a maker's signature is not copied. Elsewhere, a living or recent calligrapher's work keeps its text, script,
  layout, size and colour, with strokes of our own. No photo and no texture from one is shipped. Never reversed, cut off or on ground that is walked on.
- Every inscription of every scene, religious or not, goes up through the one shared call `inscription()` of `src/lib/script/` (owner, 23 Dec 2026: "use it as a shared thing"): sharp near
  by, calm from afar, fetched only when one comes near; looks tile, painted, carved, raised. No scene draws bands of its own any more.
- Shared means: `src/lib/script/` (from 23 Dec 2026: its README goes step by step) and `node tools/check-texts.mjs [scene]`. Reviews score `texts` as a part.

### The flag of Iran, official and exact (owner, 23 Dec 2026)
Wherever today's Iran flag stands or is painted, it is the exact official flag of the Islamic Republic of Iran, from `src/lib/flag.js` (`iranFlag()`, `iranFlagTexture()`,
`drawIranFlag()`): never a drawing of your own, never without the emblem or the 22 «الله اکبر», never upside down or reversed. Look on the photos whether the place flies one, where,
how large and on what pole. Scenes of another time show no flag of today.

### Go easy on the machine (owner, 23 Dec 2026)
About ten sessions share one computer (11 cores, 18 GB of memory). Slower is fine, blocking the others is not.
- Blender: always `nice -n 15 .../Blender -t 4 -b ...` (4 of the 11 cores, and others go first). Other long jobs (Sculta, builds of
  data, image work, whole-site builds): `nice -n 15` too.
- One test browser at a time per session, closed as soon as the pictures are taken. Never `nice` a run that measures frame times.
- At most 3 test browsers are open at once over all sessions: `tools/work/browser-cap.cjs` makes Playwright's launch wait for a place (it
  says so on stderr; let it wait, don't open one another way). After an `npm install` run `node tools/work/browser-cap.cjs install`.

### The treasury has rules (owner, 24 Dec 2026)
At the end of each pass bring the pass's best single things into the treasury (`/treasury/`), and take the pictures of changed ones again. Only what
meets the eight rules in `src/lib/README.md` ("The treasury"): one whole real thing, good from near (6/6 by an independent reviewer), with a source,
texts read right, no double, a full card in both languages, light on a phone.

### A site map in every scene (owner, 22 Dec 2026, binding on every session)
Every scene has a geographically accurate map of the whole place, inside and outside, floor by floor: every building,
room, court, garden, stair and street, north up, from OSM/plans/satellite (sources in SOURCES.md). Click a built part to
go there in explore mode; while exploring the map shows where you are, which way you look (a view cone) and on which
floor. Parts not built yet are on the map, greyed, "not built yet", not clickable. Shared code only: every scene ships
`src/scenes/<id>/sitemap.js` (hooked as `sitemap: () => import(...)` beside `build`; draft it with
`tools/sitemap-from-osm.mjs`), drawn by `src/lib/sitemap/` (format and how-to in its README), the jump is
`view.explore.goto()`. Update each area's `built` flag (and add areas) every pass, in the same commit as the scene.

## Adding a place
1. `node tools/new-scene.mjs <id>` (its entry in `src/places.js` first): `places/<id>/` from `places/_template/`, and a small walkable starting scene in
   `src/scenes/<id>.js` and `src/scenes/<id>/`, light from its first line. Put the real place in, unit by unit. Copy patterns from the built scenes:
   terrain and meadow (`damavand/`), architecture with lit stone (`persepolis/`), village, forest and mist (`masuleh/`).
2. The loader in `src/view.js` is there already; set `built: true` in `src/places.js`.
3. `node tools/build.mjs <id>` then `node tools/serve.mjs` → http://localhost:8102/<id>/?debug=1. Check day and night
   (the moon/sun button), desktop 1280×800 and phone 375×812, and the console.
4. Update the table in README.md, commit, push to `main` (the site updates in ~1 min).

The browser pane's screenshots do not capture WebGL: draw the canvas into an <img> first with
the `snap()` helper below, then take the screenshot.

### snap() helper
```js
window.snap = async () => { const c = document.querySelector('canvas.scene3d'); await new Promise(r => requestAnimationFrame(r));
  const url = await new Promise(res => requestAnimationFrame(() => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height;
    k.getContext('2d').drawImage(c, 0, 0); res(k.toDataURL('image/jpeg', 0.85)); }));
  let im = document.getElementById('snapimg'); if (!im) { im = document.createElement('img'); im.id = 'snapimg';
    im.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'; document.getElementById('stage').append(im); }
  im.src = url; };
await snap();   // then take a screenshot
```

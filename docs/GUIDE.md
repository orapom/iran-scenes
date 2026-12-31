# The complete guide to building a place

One guide, from nothing to a published place that people can walk through. Every session and every contributor reads
it before any work. It gathers the rules and the know-how that used to be spread over many files. Where those files
hold the details (an API, a long table, code), this guide links to them instead of copying them.

**Binding rules** live in [CLAUDE.md](../CLAUDE.md). If this guide and CLAUDE.md ever disagree, CLAUDE.md wins: fix
the guide. A rule the owner adds goes into CLAUDE.md first and into the matching chapter here in the same commit.

| Chapter | |
|---|---|
| [1](#1-the-goal-and-the-hard-rules) | The goal and the hard rules |
| [2](#2-starting-a-place) | Starting a place |
| [3](#3-sources-finding-recording-measuring) | Sources: finding, recording, measuring |
| [4](#4-planning-the-whole-site) | Planning the whole site |
| [5](#5-file-organisation) | File organisation |
| [6](#6-tools-and-when-to-use-each) | Tools and when to use each |
| [7](#7-shared-libraries) | Shared libraries |
| [8](#8-walk-fly-explore) | Walk, fly, explore |
| [9](#9-light-sky-day-and-night) | Light, sky, day and night |
| [10](#10-performance) | Performance |
| [11](#11-checking) | Checking |
| [12](#12-passes-review-fix-record) | Passes: review, fix, record |
| [13](#13-publishing-as-you-go) | Publishing as you go |
| [14](#14-working-beside-other-sessions) | Working beside other sessions |
| [15](#15-checklists) | Checklists |

---

## 1. The goal and the hard rules

**The goal.** Iran in 3D: real-looking three.js scenes of real places (every province of Iran, and holy and historic
places beyond it), each opening on its classic photo viewpoint, by day and by night, under the real sky of that place
and time. Every scene is a **whole place you can walk, climb and fly through at true scale**, inside and out, not one
facade. The main page (`/`) shows the few with `home: true`, the map at `/dev/` all of them. The work is public domain (CC0) and published on GitHub Pages from `main`
(live: https://orapom.github.io/iran-scenes/).

**The one rule: replicate reality.** Real shapes and proportions, the real layout and placement of every building,
column, rock, tree and path, the real colours of stone, plaster, soil, water and plants, real textures (weathering,
stains, joints, carvings, bark, foliage), and how the place sits in its landscape, as a photograph from that spot
would show them. Detail and realism are the point. Look at the reference photos often while building.

**Hard rules** (all binding; see CLAUDE.md and [CONTRIBUTING.md](../CONTRIBUTING.md)):

- **No company names, logos, e-mails or machine paths** (names of people are fine since 23 Dec 2026: show the real texts of a place as they are, name scholars, builders and historical people): code, comments, commit messages, READMEs, `places/` files, logs. Photo
  authors go into the licence column of `SOURCES.md`. Commit only as the
  repo's anonymous identity (`git config user.name` / `user.email` are set in the clone; never change them). Commits
  carry no co-author trailer.
- **No photos in the repo, ever.** Reference photos are for looking only. They live in `places/<id>/refs/`, which git
  ignores. Never ship a photo, or a texture taken from one. Everything is modelled or generated (code, Sculta, Blender,
  MaterialCraft), from measurements and from looking.
- **Persian and English names.** Every place has both, in `src/places.js` and in the scene's `label`. Persian text in
  meta names begins with a Persian word.
- **Bu Musa**: the island is «بوموسا» / Bu Musa, never the form with «ا» in front.
- **The Caspian** in Persian is «دریای کاسپین» or «دریای مازندران», no other name.
- **Real inscriptions only.** Each text with its source in NOTES.md, never invented; unconfirmed text stays a plain band.
- **Imaginary scenes** (a wreck, an invented view) say so in their label and README and carry no real names or markings.
- **Frame budget** ~6 ms on an Apple M3 Pro at 2560×1600, measured; start-up under 1.5 s (chapter 10).
- **Shared things come from `src/lib/`** (people, birds, fish, sky, clouds). Improve the library; never copy it into a
  scene (chapter 7).
- **One repo holds everything.** No work folders outside it: briefs, logs, notes, reviews go in `places/<id>/`;
  scratch goes in `.work/` (git-ignored).
- **Replies to the owner are in Persian**, in every session. Code, commands, file names and commit messages stay as
  they are. Every Persian sentence, line, list item and heading begins with a Persian word, never an English word,
  name, number or code (otherwise right-to-left text renders broken): «برای GitLab ...», not «GitLab برای ...».

**Owner's standing orders on scope** (22 Dec 2026, CLAUDE.md):

- Walkable, flyable and explorable everywhere; the opening view stays the classic photo viewpoint.
- The **whole place**, the way `persepolis-site` is built: every building, court, room, stair, path and garden at its
  true plan, size, shape and material.
- **Inside as fully as outside**: rooms, halls, iwans, domes seen from inside, stairs, doors, windows, ceilings
  (muqarnas, mirror work, painted wood), floors, furnishings and lighting, from interior photos and plans.
- **The building first, then its surroundings**: finish every interior and exterior part of the monument before
  plazas, streets, people and the city around it.
- **Each pass leaves the place more accurate, more detailed and more complete** than the last, and its CHANGELOG says
  what was added and what is still missing.
- **Publish as you go**: each checked part and pass goes live at once (chapter 13).
- **An independent Opus review at the start of every pass** (chapter 12); Codex is not needed.

---

## 2. Starting a place

### 2.1 The entry in `src/places.js`
If the place is not on the map yet, add one line to `PLACES` (copy a neighbour's shape):

```js
{ id: 'damavand', kinds: ['nature'], built: true, province: 'mazandaran', lat: 35.9553, lon: 52.1092,
  fa: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' }, en: { province: 'Mazandaran', city: 'Amol', place: 'Mount Damavand' },
  county: { fa: 'آمل', en: 'Amol' }, age: { ... }, ref: 'Mount_Damavand' },
```

- `id`: lower case with dashes; the same in `src/scenes/<id>.js`, `places/<id>/` and the address `/<id>/`.
- lat/lon checked against two sources. A place abroad has `country` (two letters) instead of `province`; a place at
  sea has `sea` (see `where()` in `src/places.js` and "Writing a scene" in [src/scenes/README.md](../src/scenes/README.md)).
- `age` (with `completeYear` for a reconstruction), `ref` (a Wikimedia Commons category: one source among many).
- `built: true` only once the scene is worth showing. Map pins can be checked against the borders with
  `node tools/check-places.mjs <admin_1.geojson> <ocean.geojson> ...` (see `tools/check-pins.mjs`).
- `home: true` (the owner decides) puts a built place on the main page, as a point with its name; `card: { name, what }` may give it a shorter name and a few words there. Without it the
  place is on `/dev/` only. A scene's "Map" and previous/next lead back to the map one came from (`src/pages/from.js`).
- In a worker's run, `src/places.js` and `src/view.js` are shared files: the orchestrator adds the entry and the loader,
  or `publish-part.sh` does it on publish (chapter 13). Do not edit them yourself unless your task says so.

### 2.2 The loader
`src/view.js` → `LOADERS`: `'<id>': () => import('./scenes/<id>.js'),`.

### 2.3 The place folder
```sh
node tools/new-scene.mjs <id>     # the place folder, a light starting scene in src/scenes/, and its loader (2.2)
```
It holds (see [places/README.md](../places/README.md) for the standard):

| Path | What |
|---|---|
| `README.md` | What the place is (fa + en paragraph), the viewpoint and why, how it is built (part → file), day/night, eras, known gaps, frame time, a short history with sources |
| `SOURCES.md` | One row per reference image, written when the image is saved; "Other sources" for plans, elevation data, papers, reconstructions |
| `LIBRARY.md` | The books, papers, reports, plans and films, one row each: a link, or a file in `refs/library/` when hard to get (chapter 3.2) |
| `NOTES.md` | Measured facts and proportions, each with its source; inscriptions with their confirmed text |
| `CHANGELOG.md` | One entry per round of work, newest first: exactly why, what changed (before → after), what was tried and dropped, sources, checks with figures, what is left; in the same commit as the code. Shared work: `docs/CHANGELOG.md` |
| `refs/` | The photos, git-ignored except `refs/README.md` |
| `reviews/` | `YYYY-MM-DD-<who>[-<what>].md`: Codex and orchestrator reviews |
| `briefs/` | `YYYY-MM-DD-<what>.md`; a running worker's brief is `briefs/TASK.md`, its log `briefs/PROGRESS.md` |

`node tools/check-places.mjs <id>` checks it (files present, template text replaced, the CHANGELOG at least as new as
the last code change).

### 2.4 The scene files
`src/scenes/<id>.js` (the scene: assembles the parts) and the folder `src/scenes/<id>/` (one file per thing,
chapter 5). Patterns to copy from: `persepolis-site` (a whole walkable site from a parts registry, DEM terrain, eras),
`imam-reza-shrine` (one thing per file with `meta`, Sculta geometry), `damavand/` (terrain and meadow), `masuleh/`
(village, forest, mist), `tomb-of-ferdowsi/` (Blender scripts).

### 2.5 Your own build folder, port and session name
Several sessions build at once in the same clone, so each takes its own:

```sh
OUT=dist-<id> BUILD_EXTRA=<id> node tools/build.mjs <id>   # BUILD_EXTRA only while the place is not built: true
node tools/serve.mjs <port> dist-<id>                       # once, in the background
```

- **Ports**: 8102 is the default (`tools/serve.mjs`), 8121 is used by `codex-review.sh`; workers take ports from about
  8110 to 8260, one each, given in their brief. Before you take one, check it is free:
  `lsof -nP -iTCP:<port> -sTCP:LISTEN`. Stop your server when you are done.
- **tmux sessions**: never name an ad-hoc session `isc-*`: the queue runner kills every `isc-*` session when the worker
  account reaches its weekly cap. Use `<id>-<what>` (e.g. `ferdowsi-trial`).
- **Never kill a driver's tmux pane while its worker runs**: the hang-up kills the worker too.

---

## 3. Sources: finding, recording, measuring

### 3.1 Where to look
Search broadly, before modelling and again during every pass. Wikimedia Commons is **one** source; at least half of
your references must come from elsewhere. Gather at least 10-15 good photos before modelling: the classic viewpoint by
day and at night, close-ups of every material, interiors, aerial views.

| Kind | Where | What it gives |
|---|---|---|
| Image search | the English **and** Persian names, plus "view", "panorama", "night", "aerial", "drone", "interior", "plan" | the most photos, all angles |
| Photo sites | photo-sharing sites, stock-photo previews | high resolution, dates, close-ups |
| Written descriptions | travellers' accounts (safarnameh), local histories, memoirs, endowment deeds: see [SOURCES.md](SOURCES.md) | lost states and eras, names, uses, colours, crowds; cite page and date in NOTES.md |
| Travel and news | travel blogs, Iranian tourism sites, news photo reports | recent states, night lighting, crowds, events |
| Maps | map user photos, Street View and 360° panoramas | the exact viewpoint, ground level, distances |
| Video | drone and walk-through videos (describe frames, never save them into the repo) | layout, depth, movement, what lies behind |
| Encyclopaedias | the English and Persian Wikipedia articles and their references | dimensions, dates, plans |
| Papers and books | excavation reports, architectural surveys, conservation reports, theses | measured plans, sections, elevations, inscriptions |
| Plans | published plans and sections; satellite imagery with a metre grid laid over it | the layout at true scale |
| Elevation data | SRTM 1 arc-second (public domain), ETOPO 2022 (CC0), Copernicus DEM | terrain, mountains behind |
| Reconstructions | published reconstructions and museum models | the `complete` era: look only, never copy |

### 3.2 How to record them
- Every picture you use gets its row in `places/<id>/SOURCES.md` **at once**:
  `file | page URL | image URL | author/licence | what it shows (part, angle, day/night, date taken) | date found | kept`.
  Never fill in a URL afterwards from memory: unknown → `unknown`.
- Plans, papers, elevation data and reconstructions go under "Other sources" (source | URL | what it gave | kept). Name the
  elevation dataset for any terrain.
- In your log, count how many refs came from each kind of source.

#### 3.2.1 Link or file
The owner, 24 Dec 2026: what is public and easily had is only linked; only what is hard to get is kept. The last column, **Kept**, says which:

| Kept | When | What is kept |
|---|---|---|
| `link 2026-12-24` | it opened for anyone by a plain request on that day (no login, fee, check for humans or special connection) and has never failed us: Commons, archive.org, open journals, a museum's open page, an official site that simply opens | the address of the page **and** of the file, title, author, pages, the date tested, what it gave. A local copy is a cache: delete it when you are done, `node tools/fetch-refs.mjs <id>` brings it back. `(sample)` after the date: judged by a sample of its site |
| `file: <why>` | fetched by the owner; closed, paid, on request; only in the web archive; in a channel; a film's frame, or a picture that took work to get; it failed at least once; gone since; no address recorded | the file, in the **main clone's** `places/<id>/refs/`, named in `refs/keep.txt` (one path a line), and so in the owner's private backup |
| `own` | sheets, crops and drawings our own work made | nothing |

- **The marks are put by** `node tools/source-links.mjs <id> --write`: it tests the new addresses gently and fills the column. A row once marked `file` stays so, also when the source opens again. A page that opens is not yet the
  file: for a paid book write `file: paid` by hand.
- **`refs/keep.txt`**: `node tools/source-links.mjs <id> --keep` writes it from the lists. `refs/` and keep.txt are git-ignored: no photo, book or plan is ever committed.
- **Originals go into the main clone's `places/<id>/refs/` from the start**, not into work folders, also from a worktree: the backup sees only that place. A large find goes to `refs/found/<set>/` (site, eitaa, films ...); all of
  `found/` is kept.

#### 3.2.2 Books, papers, reports, plans, films
- **The list** is `places/<id>/LIBRARY.md`, committed: file | work | pages | wanted for | address or library | rights | checksum | read | kept. Begin it from `places/_template/LIBRARY.md`. A link gets the page and, in brackets,
  the address of the file itself; its checksum may be `-`.
- **A file that must be kept** (3.2.1), also from a worktree: `node tools/library-add.mjs <id> <file> <author>-<year>-<short-title>.<ext>`. It copies the file into the main clone's `places/<id>/refs/library/` (the original stays), writes the
  checksum into `SHA256.txt` and the path into keep.txt, tells when another place holds the work already, and prints the row. Do it at once: files in `.work/` and temporary folders get lost.
- **Scans under an undertaking** not to pass them on (the National Library's): `--undertaking`. They stay on the owner's computer, are never in keep.txt and never in a backup, also not a private one; Rights says "not to be passed on".
- **A work that serves several places** is listed once, where it serves most. That row names the others in bold ids under "Wanted for"; they point to it from "Held at another place" in their own list.
- **Pictures** stay in SOURCES.md, also a single plan saved as a picture. The work itself keeps its row under "Official sources" or "Other sources" there, for the visitors' page.
- **After reading**, write in the row how far (pages, date) and what it gave; the facts go into NOTES.md with the page.
- **All works of all places**: [LIBRARY.md](LIBRARY.md), made by `node tools/library-index.mjs` (a publish does it by itself). Look there before you search for a book.
- **The check**: `node tools/check-places.mjs <id>` tests the form of the lists; where the files lie it also tests that every kept file has its row, its checksum and its line in keep.txt. From a worktree:
  `node tools/check-places.mjs <id> --held <main clone>`.

#### 3.2.3 What the owner fetches by hand
- The owner drops files into `~/Downloads`, or `~/Downloads/<scene>`. Nobody moves, renames or deletes anything there, and nobody opens files there that are plainly not ours.
- The scene's session copies them (`cp -c`, no extra disk) into the library under the library's names (`library-add.mjs` does it), with a row in LIBRARY.md: address, "fetched by the owner", date, state (not looked at / looked at / used for),
  `file: fetched by the owner`; pictures the same way into `refs/` and SOURCES.md.
- Once read: findings into NOTES.md, and the row leaves CLOSED-SOURCES.md.

#### 3.2.4 What cannot be had
[CLOSED-SOURCES.md](CLOSED-SOURCES.md) is the owner's one list for all places. Every try with its date and answer; each session tries its own rows again at the start of a pass.
- **For the owner** (first part, most useful first): only what a person can open with a browser, with the link straight to the file or page, one line on what to look for, and the file to expect.
- Then "Try again", "A library, a purchase or a request", and last "Do not ask again soon": what the owner has tried in vain.

- **Searching by script**: one session got unrelated pictures from one image search engine and usable page and image
  URLs from another: look at the first results before downloading many.
- **Captions are often wrong**, on Commons too: photos of one palace are filed under another. Check a room or building
  against a second source, and compare duplicates across the `places/*/refs/` folders, before modelling from it.

- **Look for a measured plan before modelling anything**, in Persian and English, open-access papers included. One
  mosque was modelled mirrored, with columns and vaults a third too tall, until its plan turned up at pass 5.
- **Excavation reports with scanned plates** (e.g. the University of Chicago's volumes on Persepolis) give measured plans and
  close photographs. Plans with filled walls can be traced by script into wall outlines; check the result against an
  aerial photograph. For looking and measuring only: never ship a plate.
- **Towns around a monument**: OpenStreetMap footprints and streets (`tools/sitemap-from-osm.mjs`; example
  `src/scenes/arg-karim-khan/sitemap-around.js`). Name OpenStreetMap and its licence in SOURCES.md.
- **Quran inscriptions**: the Tanzil text (tanzil.net, "Simple", CC BY 3.0, name it). Check each string against its verse as
  `src/scenes/masjid-al-haram/kaaba-inside/writing/check.mjs` does, and read every line back once it is drawn: some
  Thuluth fonts split words or drop letters unless the vowel signs are there.
- **Religious texts exactly as the originals** (words, script, layout, size, colour): the rule and its table are in CLAUDE.md, "Religious texts exactly as the originals". The means: `src/lib/script/` (its README goes step by step) and `tools/check-texts.mjs`.

### 3.3 Measuring from photos
- Prefer published measured values (grade A), then values measured from a scaled plan or satellite image (B), then
  from photos (C), then estimates (D) that a later pass must check. `src/scenes/persepolis-site/PLAN.md` uses exactly
  these grades; do the same.
- From a photo: take one known length (a door ~2.1 m, a step ~0.15-0.18 m, a person 1.7 m, a brick course, a
  published height) and read the others as ratios in the same plane. Measure main proportions (width/height ratios),
  never guess them. For a view, solve the camera from the photo's features (as persepolis-site's opening view was).
- Counts matter as much as sizes: arches, columns, windows, steps, courses, tiles in a band, trees in a row.

- **Rooms and facades without drawings**: solve the cameras of several photos together against known edges (the building's
  map outline, window rows, doors). One session reports 1.4-9 px of error and rooms to about 0.1-0.4 m. A single photo
  with a free focal length drifts out of the room: hold the camera inside it. Frames of a walk-through video settle how
  rooms connect.
### 3.4 NOTES.md
One row per fact: `fact | value | source URL(s) or "measured from photo <file>"`. For a big site keep a plan file
beside the code (`src/scenes/<id>/PLAN.md`) with the frame, the measurements and their grades, and point NOTES.md at
it. Each part's `meta.sources` points at the NOTES.md or PLAN.md section it was built from. Inscriptions: only exact
texts with where they were confirmed.

---

## 4. Planning the whole site

Before the first part is built, the whole place is planned (CLAUDE.md, "Every scene walkable"):

1. **The frame.** Units are metres; say which way +x, +y, −z point (persepolis-site: +x true east, +y up, −z true
   north), where the origin is, and the datum for heights. If the buildings are turned from the compass, lay parts
   out in the site's own axes and turn the group once (`persepolis-site/frame.js`: `toSite()` / `toTerrace()`).
2. **The plan.** The outline of the site and every building, court, room, stair, path, garden bed and water channel,
   from a measured plan or an aerial view, in the frame's coordinates, with sources.
3. **Sizes.** A table of at least 12 measured items (heights, widths, spacing, counts, angles) with grades.
4. **The parts list.** Every building and major part (iwan, dome, minaret, fountain, gate, tower), every interior,
   statue, relief, plant or tree type, prop type and material, each a future file (chapter 5). Mark the order: the
   monument first, inside and out, then its surroundings.
5. **The viewpoint.** The classic photo spot, the camera solved from the best photo, and where the sun and moon stand
   in that view (chapter 9).
6. **Eras**, if any: `today` and `complete` from one geometry per element: complete is the intact element from
   measurements, today is the same element minus the photographed damage, never random breaking. Each era's evidence
   in SOURCES.md; the same camera for both.
7. **Walking.** Where visitors may go (the bounds), what is walked on, which interiors open.

Write it into `places/<id>/README.md` ("How it is built", one row per part → file) and `NOTES.md` / `PLAN.md`. Then
build part by part, checking and publishing each (chapter 13).

---

## 5. File organisation

### 5.1 One thing per file, each with `meta`
Every distinct thing gets its own module: each building or major part, statue, relief, plant or tree type, prop type,
person, animal, material. A file past ~400 lines is split. Each module exports `meta` and a `build(ctx)` that works
on its own, outside the scene. The full field table and rules are in [src/lib/README.md](../src/lib/README.md):

```js
export const meta = {
  id: '<place>/<thing>', name: { fa: '…', en: '…' },
  kind: 'building-part',   // building | building-part | statue | relief | inscription | plant | tree | prop | person | animal | material | terrain | water | sky
  place: '<place>',        // or 'shared' in src/lib/
  made: 'code',            // code | sculta | blender | materialcraft; anything but code also gives `generator`: the script's path
  size: { w, d, h },       // metres, as measured
  sources: ['places/<id>/NOTES.md#section'],
  budget: { tris: 60000 },
};
export function build(ctx) { /* returns an Object3D (a Material for kind 'material') */ }
```

- `meta` is a plain object literal: the build reads it from the source without running the module.
  `PARTS_WARN=1 node tools/build.mjs` lists every problem; `validateMeta()` in `src/lib/part.js` is the check.
- What moves or changes at night goes on the returned object: `userData.update(t, dt, camera)` and
  `userData.applyColors(col, night)`. The scene collects them with `partHooks(root)`.
- What several parts of one place share (materials, uniforms, environment maps) comes from a helper keyed on the
  context, made on first use (`shared(ctx)` in `src/scenes/imam-reza-shrine/context.js`).
- The scene file only assembles: builds each part, adds it, calls the hooks. `src/scenes/imam-reza-shrine.js` is the
  example. Older scenes are moved to this rule in their next pass; never move code another session is working on.

### 5.2 A parts registry for a large site
A large site also lists its parts in `src/scenes/<id>/parts.js` and builds from it with `buildParts()` from
`src/parts.js`: each entry has `meta` (`id`, `fa`, `en`, `about`, `place: { centre, size }` measured from the built
part, `needs`, `sources`, `cost: { ms, how, date }`) and `build(env)`. The contract is under "Parts" in
[src/scenes/README.md](../src/scenes/README.md); `src/scenes/persepolis-site/parts.js` is the example.

### 5.3 Seeing one part alone
- **The part viewer** `/parts/` (`site/parts.html`, `src/pages/parts.js`): every module with `meta` + `build`, by
  place and kind; any one alone with orbit, day/night, wireframe, a 1.8 m figure for scale, its measured size beside
  `meta.size`, triangles beside the budget, build time, sources. `/parts/?part=<place>/<thing>&night=1`.
- **The scene's own registry viewer**: `/<id>/?part=gate` (that part and its `needs`), `&solo=1` (without needs),
  `?parts=1` (the whole scene with a panel listing every part), `&era=complete`.

### 5.3.1 The treasury
`/treasury/` («گنجینه») shows visitors our good single things, each alone in its own light with a card in Persian and English. A new inscription,
statue, relief, person, animal, tree or plant is named by the build when it has no place there yet; other parts come in with `show: { group: '<hall>' }` in
their `meta`. Look at it alone, take its pictures, write its card from NOTES.md (age, maker, text and translation, what is a guess), or leave it out with
a reason. How: [src/lib/README.md](../src/lib/README.md#the-treasury). When you change a thing that is shown there, take its pictures again.

### 5.4 Where things go

| What | Where |
|---|---|
| The scene and its parts | `src/scenes/<id>.js`, `src/scenes/<id>/` |
| The treasury's halls, cards and room | `src/treasury/`, its pictures `site/treasury/` |
| Generators (Sculta, Blender scripts, converters) | `src/scenes/<id>/sculta/`, `src/scenes/<id>/blender/` (author-time; the build ships only their output modules) |
| Things more than one scene uses | `src/lib/` (people, birds, fish, sky, parts helpers; later weather, trees, tiles, lamps) |
| Image textures (only when clearly better than procedural, made by you) | `site/textures/<id>/`, WebP/JPEG/KTX2 |
| Everything about the place that is not code | `places/<id>/` |
| Scratch: shots, sheets, crops, GLBs, probes | `.work/<id>/` (git-ignored) |
| Engine, pages, map | `src/engine.js`, `src/sky.js`, `src/tex.js`, `src/view.js`, `src/explore.js`, `src/pages/`, `src/map/`: shared, change only when asked |

---

## 6. Tools and when to use each

**Before you make a part, look up its craft in [METHODS.md](METHODS.md)**: the best way we know, what failed and why, what is
still open. If your way turns out better, or fails in a telling way, change that page in the same commit as the scene.

| Tool | Use it for | Avoid it for |
|---|---|---|
| **Plain three.js code** | layouts, walls and courses, stairs, terraces, repeated architecture, instanced vegetation, water, shaders, procedural canvas textures (`src/tex.js`) | organic forms (statues, faces, drapery), deep carved relief |
| **Sculta** (headless CSG modeller) | architectural relief that code makes boxy: vaults, muqarnas-like cells, ribs, capitals, mouldings, stylobates, cornices | free organic shapes |
| **Blender** (headless scripts) | statues, figures, carved relief, rock, anything organic; sculpt by script, bake detail to normal and AO maps, make LODs | layouts the code already makes well |
| **MaterialCraft** (procedural material designer) | PBR materials (base colour, normal, roughness, AO) for stone, plaster, brick, tile, wood, metal: grain, joints, weathering | anything taken from a photo |
| **Elevation data (DEM)** | terrain and the mountains behind | hand-shaped hills where data exists |

Whatever made it, the part's `meta.made` says so and `meta.generator` names the script, so anyone can make it again.
Generators are kept in the repo; their heavy outputs are not (only the compact module or the texture that ships).

### 6.1 Plain three.js
Start here. Copy the patterns of the built scenes. Instance anything repeated (columns, merlons, trees, tiles, people).
Bake what does not move (ambient occlusion into vertex colours, night floodlight washes into the stone material, as
persepolis-site's `bakeWash`). Procedural textures: seeded noise from `src/tex.js` (`rng`, `noise2`, `fbm`), one
material per real material, with colour variation, grain, joints, cracks, stains, wear, matching normal and
roughness, and no visible tiling.

### 6.2 Sculta
Example: `src/scenes/imam-reza-shrine/sculta/` (the gold iwan's vault).

```sh
node src/scenes/<id>/sculta/gen-<thing>.mjs                       # writes <thing>.sculta (the layout maths)
sculta eval --scene -o .work/<id>/<thing>.glb src/scenes/<id>/sculta/<thing>.sculta
node src/scenes/<id>/sculta/convert.mjs .work/<id>/<thing>.glb     # writes mesh.js: AO baked per vertex, welded,
                                                                  # int16 positions, varint deltas in base64
```
- The Sculta language has no list indexing, no powers, no nested loops and a cap of 2048 macro calls per script: do the
  plan maths in a node generator that writes the `.sculta` file.
- Overlap touching solids by ~3 cm, or strict booleans roll back.
- The scene imports the result lazily (`load.js`): no `.glb` ships; normals are recomputed on load.

### 6.3 Blender
Example: `src/scenes/tomb-of-ferdowsi/blender/` (the seated statue, live since 22 Dec 2026).

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b -P src/scenes/<id>/blender/build.py -- .work/<id>/blend [--fast]
python3 src/scenes/<id>/models/pack.py <statue build dir> <baked order.glb> <marble dir>   # data modules, full and light
```
- Blender 5.3, headless, no window. Scripts only, no hand-saved `.blend` files: anyone can rebuild. `--fast` for a rough
  look while shaping; the full build takes 5-15 minutes, longer on a busy machine.
- **Solve the cameras first.** Take 3-5 photos of the thing from different sides, mark ~20 points seen in several of them
  and solve position and lens for each (kept in `photo-cams.json`). Then every render sits exactly over its photo.
- **Get the base forms right before any detail.** The first statue took its shapes from the old hand-written carving and
  was thrown away: folds and wrinkles do not save a wrong head or shoulder.
- The files: `figure.py`, `head.py` (volumes from solved measurements), `sculpt.py` (folds, wrinkles, locks, pitched
  stone), `look.py` (renders to compare), `build.py` (all of it, then the light meshes and the bake).
- The pipeline that worked: a watertight high mesh → sculpt by script (smooth each region **before** detailing) → light
  meshes by decimation (~38k triangles near, ~7.5k far and for phones) → unwrap on a smoothed twin (big clean UV islands)
  → bake a tangent-space normal map and AO with Cycles (AO into the high mesh's vertices first, light meshes hidden from
  the rays; a cage of ~8 mm) → glTF with both meshes.
- Compare with close photos at the same angles at least three rounds; each round, log the 5 biggest differences and
  fix them. Hands and hems are the hardest: give them their own round.

### 6.4 MaterialCraft
Example: `src/scenes/tomb-of-ferdowsi/materialcraft/marble.mjs` (pale marble with veins and joints, no photo):
`MATERIALCRAFT=<materialcraft-cli> node marble.mjs <out-dir> [size] [ashlar|slab]`.
By hand, its MCP tools: `graph_new` (templates `pbr`, `empty`), `library_list`, `node_add`, `node_connect`,
`node_param`, `view_render` (look at it), `package_save`, `outputs_export` / `material_export`.
- Procedural only: build the material from the photos' look (colour range, grain size, joint pattern, weathering),
  never from a photo bitmap.
- Try at 1024 first (about a minute a stone), export at 2048 (1024 for phones); keep the script that makes the graph with
  the scene and name it in `meta.generator`.
- Make a stone once and use it in several scenes: put it in `src/lib/`.
- Known limits: veins run on across block joints; some nodes do not work in the command-line version.

### 6.4.1 Shipping a model or a texture
The build copies no binary files. A model is a glTF inside a JavaScript module (base64), its pictures WebP inside it,
loaded with a dynamic `import()` through three's `GLTFLoader`; see `src/scenes/tomb-of-ferdowsi/models/` (`pack.py` writes,
`load.js` reads, with a light version for phones and a two-level `lod()`). There is no KTX2 tool yet, so textures are not
compressed on the graphics card: keep them few. A model arrives after the first frame: redraw the shadow map when it does,
and draw once more when the visitor asks for reduced motion.

### 6.4.2 What the trial of 22 Dec 2026 measured
| Thing | Tool | Time to make | Added download, desktop / phone |
|---|---|---|---|
| statue | Blender | ~40 min for the good model, ~45 lost on wrong base forms | 1270 / 335 KB |
| column, capital, pier, cornice (made, not in the live scene yet) | Sculta | ~20 min | 622 / 155 KB |
| marble (made, not in the live scene yet) | MaterialCraft | ~40 min, mostly waiting | 370 / 101 KB |

Most gain for the time: Sculta for architecture. Frame time was measured on a busy machine and is not settled.

### 6.5 Elevation data
- Scenes: sample the DEM on a grid in the scene's frame, store it as a compact module (persepolis-site/`dem.js`:
  SRTM 1 arc-second, 100 × 125 m cells, int16 heights in base64), and build the mesh from it. Name the dataset in
  SOURCES.md. Nothing is raised or smoothed by hand.
- The main page's flat map: `tools/make-home-map.mjs` (every province of Iran and its neighbours, each shared line once),
  then `tools/make-home-relief.mjs` (its day and night relief), `tools/make-home-font.sh` when new signs are needed.
- The map at `/dev/`: `node tools/make-terrain.mjs` (ETOPO 2022 and Natural Earth via `tools/terrain-fetch.mjs`, cached
  outside the repo).

### 6.5.1 Mirror work (aine-kari)
The drawing after the photo, and glass that shows its own room: [methods/mirror.md](methods/mirror.md) and
[src/lib/shrine/README.md](../src/lib/shrine/README.md). (The older way, small tilted pyramids in dark and light, was beaten by it.)

### 6.6 Downloads and size
No image files unless clearly better than procedural ones; under 1.5 MB per scene (WebP/JPEG, made by you), unless the
owner approves more for a tool trial. Heavy assets load lazily (dynamic `import()`), never on start-up.

---

## 7. Shared libraries

| Library | Import | Docs |
|---|---|---|
| People: real proportions, layered clothes, poses, families, LOD, instanced crowds; palettes `shrine`, `city`, `beach`, `winter`, `village` | `makePeople`, `makePerson` from `src/lib/people.js` | [people/README.md](../src/lib/people/README.md) |
| Birds: 27 species, flock, soar, perch, ground, wade, swim; presets per kind of place | `makeBirds`, `makeBirdPreset`, `skyFlock` from `src/lib/birds.js` | [birds/README.md](../src/lib/birds/README.md) |
| Fish and sea life: 20 animals of the Gulf, the Caspian, rivers and wetlands | `makeFish`, `makeFishPreset` from `src/lib/fish.js` | [fish/README.md](../src/lib/fish/README.md) |
| The real sky: sun, moon and phase, stars, planets, Milky Way, clouds by region and season, the time bar | `forPlace` from `src/lib/sky.js` (the scene page does this for you) | [sky/README.md](../src/lib/sky/README.md) |
| Rock, cliffs and cave walls from near, traced from photos; dripstone; the relief for a scene's own boulders | `rockPiece`, `rockSkin`, `fringe` from `src/lib/rock.js` | [rock/README.md](../src/lib/rock/README.md) |
| Old walls from near, laid stone by stone: rubble, fired brick, mud brick under plaster (24 Dec 2026) | `wall` from `src/lib/walls.js` | [walls/README.md](../src/lib/walls/README.md) |
| Grounds that look used: tooled paving slab by slab, trodden earth with grit and tufts, worn lime floors, with a map of paths, walls and drains (25 Dec 2026) | `ground`, `groundMaterial` from `src/lib/ground.js` | [ground/README.md](../src/lib/ground/README.md) |
| Parts helpers and the part viewer | `src/lib/part.js` | [lib/README.md](../src/lib/README.md) |
| Weather: mist, fog, rain, snow, hail, wind, storm, dust, at levels (the scene page runs it; no work for the scene) | `src/lib/weather.js` | [weather/README.md](../src/lib/weather/README.md) |
| Texts and inscriptions, drawn after the original | `inscription` from `src/lib/script/inscription.js` | [script/README.md](../src/lib/script/README.md) |
| Shrines: mirror work, tile, gold, marble, muqarnas, lamp-lit rooms | files of `src/lib/shrine/` | [shrine/README.md](../src/lib/shrine/README.md) |
| Reliefs and tile fields drawn after a photo | files of `src/lib/relief/` | [relief/README.md](../src/lib/relief/README.md) |
| Carpets on the knot grid | `carpets` from `src/lib/carpets/carpets.js` | [carpets/README.md](../src/lib/carpets/README.md) |
| Trees | `makeTrees` from `src/lib/plants.js` | [plants/README.md](../src/lib/plants/README.md) |
| Shrubs, dry tussocks, reeds, oleander, a geranium in its pot and a date palm, leaf by leaf without cards, near and far without a jump, on any slope (25 Dec 2026) | `makeShrubs` from `src/lib/plants.js` | [plants/README.md](../src/lib/plants/README.md), "Low plants" |
| Pack animals and their loads; sheep and goats | `makeAnimals`, `caravan` from `src/lib/animals.js` | [animals/README.md](../src/lib/animals/README.md) |
| Cars and motorcycles | `makeCars` from `src/lib/cars.js` | [cars/README.md](../src/lib/cars/README.md) |
| Flags, banners, hanging cloth; the official flag | `src/lib/flags.js`, `src/lib/flag.js` | [flags/README.md](../src/lib/flags/README.md) |
| Any number of lamps by night; contact shades | `makeLamps` from `src/lib/lamps.js`, `Contact` from `src/lib/contact.js` | [lamps](../src/lib/lamps/README.md), [contact](../src/lib/contact/README.md) |
| The shadow light on the real sun | `sunLight` from `src/lib/sun-light.js` | the file's head |

Each library returns a `group` to add and `update(t, dt, camera)` / `applyColors(col, night)` to call from the scene's
own hooks. Use the right wardrobe for the place (people at a holy site, pilgrims, families), the right species and
behaviour (pigeons on cornices at shrines, swifts around domes, egrets on wetlands), the right waters.

**Improving a library** (anyone may, and should when a scene needs more; CLAUDE.md):
1. Pull the newest version first: read `origin/main`'s copy (chapter 14), not a stale working tree.
2. Keep the API backward compatible: add options, never break callers.
3. Check every scene that uses it, day and night, before publishing (`grep -rl "lib/<name>" src/scenes`).
4. Add a dated line to the library's README.
5. Publish it as its own commit, before or with the scene that needs it (chapter 13); never leave a scene depending on
   an unpublished library.

The engine draws the sun, moon, stars, clouds, a passing flock and shooting stars: do not add your own constant ones.

---

## 8. Walk, fly, explore

A scene opts in by returning `explore` from `build()`; the page then shows «گردش»; `?explore=1` opens in it. The full
contract is under "Explore mode" in [src/scenes/README.md](../src/scenes/README.md) and the header of
[src/explore.js](../src/explore.js); persepolis-site is the example.

```js
explore: {
  bounds: [[x, z], ...],               // the polygon the visitor stays inside (walking and flying)
  ground: [land, terrace, stairs],     // what is walked on: drawn once from above into a height field
  solids: () => [walls, columns, ...], // obstacles, read when exploring starts (and again when they change)
  posts: [[x, z, r], ...],             // poles and lamp masts as discs
  turn: 0,                             // the grid turned to the site's own axes
  eye: 1.6, step: 0.5, head: 2.0, radius: 0.35, cell: 0.125,
  fly: { maxY: 60, up: 18 },
}
```

- **Ground** is only what is walked on or stands on the ground without overhanging (land, floors, steps, landings,
  wall tops). Anything with a hollow under it (lintel, roof, arch) belongs in **solids**, so doorways stay open.
- **Solids**: a triangle crossing the band from `step` to `head` blocks; a low flat one raises the ground (a plinth
  step, a boardwalk); one wholly above the head is ignored. `mesh.userData.noCollide = true` leaves a mesh out.
  People are not solids.
- **Bounds**: everything outside is blocked; keep visitors where the model is complete enough to be seen up close.
- **Interiors**: the floors inside go in `ground`, the walls and furniture in `solids`; open the real doors. An
  interior is built to the same accuracy as the outside, from interior photos and plans, with its own lighting.
- **Detail where one can stand**: LOD by distance (full detail near, lighter far), parts that load as you approach
  (lazy `import()`), within the budget in every reachable view, not only the set one.
- **True scale everywhere**: walk it and check stair risers, door heights, parapet heights against NOTES.md.
- Check: `?explore=1&debug=1`, then `__explore.place(x, z)`, `__explore.look(yaw, pitch)`, `__view.frame()`. Walk up
  every stair, through every door, fly over the whole bounds, press Esc to fly back.
- Controls (for your own testing): drag to look; W A S D / arrows, Shift faster; wheel or + / −; F or «پرواز» to fly
  (Q / E, Space, PageUp / PageDown); Esc or «بازگشت» back. Phone: thumb stick bottom left, drag to look, pinch.

---

## 9. Light, sky, day and night

- **The real sky** ([sky/README.md](../src/lib/sky/README.md)): every scene page runs the sky that really stands over
  the place at the visitor's local time; `night` follows the sun's height continuously. The address picks a moment:
  `?time=17:40&date=2026-03-21`, `?clouds=<preset|weather>` (`fair` default, `auto`, `cloudy`, `clear`, `fog`),
  `?exact=1` (true body places), `?sky=0` (the old two-look sky, to compare).
- **Which way the camera looks**: `sky: { heading }` from `build` or a line in `src/lib/sky/headings.js`, plus `lim`
  (faintest stars; 3-4 in a city), `cloudFloor` (where the skyline ends), `cap` (a cap cloud over a peak).
- **The sun and moon are seen**: by day the sun, by night the moon, high in the frame as real bodies; out of view
  they are eased in, keeping their real height. A scene may place them with `sky: { ndc: [x, y] }` where they
  really stand for that view.
- **Shadows agree with the sun, at every hour** (owner, 24 Dec 2026: "the shadows are not moving with the sun"): `sunLight(ctx, light, { north, box, dir })` of `src/lib/sun-light.js` aims a scene's
  shadow light where the real sun stands, by night the moon, without a jump at dusk, the shadow map drawn anew only when the light has turned half a degree; `north` as in the site map. A view composed under one
  light opens at the hour that has it: `sky: { date, time }` beside `build`. A view to the north also wants `sky: { exact: 'sun' }`, or the drawn sun is turned round into the picture. Look at a whole day at once,
  old beside new: `node tools/day-sheet.mjs <id> <out.jpg> <url> [<url 2>]`. (The older way, `sky: { light }`, aims from the drawn sun, which may have been turned.)
- **Lamps at sunset**: `applyColors(col, night, sky)`; `lampsOn(sky)` from `src/lib/sky.js` gives 0 → 1 as the sun
  goes from 4° up to 4° down. Use `sky.sunAlt`, `sunDir`, `moonDir`, `moonlight`.
- **Night from night photos**: the place's real lighting (floodlights and their colour, lit windows, street lamps,
  shrine lights, a dark desert under the Milky Way), not even floodlighting. Bake static washes into materials.
- **The light on the land** is graded by the sky (warm low sun, cool blue hour, dim moonless nights, overcast); set
  your own lights' intensity in `applyColors`.
- **A hand-made look**: desert scenes may keep their own look with `sky: { keep: true }` (see OWN_SKY in
  `src/pages/scene.js`). A scene may choose its own fair-weather sky: `sky: { clouds: '<weather>' }`.
- Haze and aerial perspective (`scene.fog`), contact shading and AO, reflections on water and polished stone, wind
  in plants: chapter 12's fourth pass.
- **Named moments**: `sky: { moments: [{ id, fa, en, date, time }] }` beside `build` gives buttons in the time bar's
  calendar (a solstice sunrise, an equinox, a feast night); see [sky/README.md](../src/lib/sky/README.md).
- **Light leaking into a dark room**: a seam of a few centimetres where two walls meet can be narrower than a
  shadow-map texel, so the sun comes through. Run each wall on about 25 cm past its corner, inside the masonry.

---

## 10. Performance

- **Budget**: a frame under ~6 ms on an M3 Pro at 2560×1600 (the slower preview machines show more: stay close to the
  existing scenes' numbers; the worker hard limit is 10 ms there), start-up under 1.5 s, both for each era and for
  the views a visitor can reach.
- **Measure**: `?debug=1`, then `__view.frame()` in the console; `tools/work/shot.mjs` prints frame ms and start-up
  ms. For a part: `/<id>/?part=<p>&solo=1`, the frame with it shown minus hidden; record it in the registry's `cost`.
- **GPU time**: `node tools/work/shot.mjs <url> <out.jpg> --gpu` prints the GPU's own ms (least and median of 40 frames),
  with draw calls, triangles and the machine's load. Compare the least values.
- **Start-up and frame times follow the machine's load** (`load` in shot.mjs's line: under 5 is quiet, over 20 says nothing about the scene). A scene that builds
  its inside after the first frames needs `--frames 60` or more, or the building is measured instead of the view.
- **On a busy machine one number means nothing**: with other builders running, the same view varies up to 2x. Build the
  old and the new version, serve them on two ports and measure both in turn within one run; judge the difference, and
  judge the budget itself only on a quiet machine.
- **LOD**: full detail near, lighter far, simplest beyond (people and fish do this themselves; give your own parts two
  or three levels: the Blender statue has ~38k and ~7.5k triangles). Phones get the light versions.
- **Lazy loading**: heavy parts and generated meshes come in by dynamic `import()` when needed or approached;
  explore mode builds its grid on first enter only.
- **Cheap tricks that keep the look**: instancing, baked AO and night washes, merged static geometry, shaders for wind
  and water, textures at 1024 on phones, shadows only from what casts visible ones.
- **Matt things need no physical material**: `MeshLambertMaterial` for bare ground, clods, scrub and far leaves or flowers saved about
  1 ms of GPU time in the saffron field (22 Dec 2026). Not for stone, tile, metal, wet or polished things seen near.
- **If the budget bites**, simplify what is far or hidden, never the subject.
- Also check at device pixel ratio 1 (plain 1280×800 and 1920×1080): no sparkling, speckled or grainy leaves, grass or
  far detail.

---

## 11. Checking

After each change worth looking at:

```sh
OUT=dist-<id> BUILD_EXTRA=<id> node tools/build.mjs <id>
npm i --no-save playwright                                   # once: shot.mjs needs it
node tools/work/shot.mjs "http://localhost:<port>/<id>/?theme=day"   .work/<id>/shots/day.jpg
node tools/work/shot.mjs "http://localhost:<port>/<id>/?theme=night" .work/<id>/shots/night.jpg
node tools/work/shot.mjs "http://localhost:<port>/<id>/?theme=day"   .work/<id>/shots/day-phone.jpg --mobile
node tools/work/shot.mjs "http://localhost:<port>/<id>/?theme=night" .work/<id>/shots/night-phone.jpg --mobile
```
`shot.mjs` draws WebGL headless and prints one JSON line: frame ms, start-up ms, `ready` (false: parts the scene announced with
`ctx.later()` had not come within `SHOT_TIMEOUT` seconds and are missing in the picture; `pending` names them), console errors (a single favicon 404
is harmless). Then open the pictures. Options: `--mobile` (375×812 at DPR 2), `--4k` (3840×2160: for pictures sent to
the owner, not for the budget), `--frames N`, `--zoom N`, `--shoot` (a shooting star now), `--era complete`,
`--at x,y,z,yaw,pitch` (from a spot inside the place: metres and degrees, in explore mode; `--at x,z` stands on the ground). Add
`&explore=1`, `&time=…` to the address as needed.
A script of your own waits for `window.__view` **and** `window.__ld.stage === 'done'`: `view.ready` can be kept while the loading page still stands (scenes make their first minute behind it), `__view.frame()` draws nothing then and the picture is black.

**What to check every time**
- Day **and** night; each era; desktop 1280×800 **and** phone 375×812 (the engine widens the fov 1.3× in portrait):
  the subject well framed on both, the sun and the moon in frame.
- DPR 1: no shimmer.
- The console is clean; the frame time and start-up are in budget.
- Your frame beside the best reference photo from the same viewpoint (chapter 12).
- `node tools/check-places.mjs <id>`.
- **What is missing**: `node tools/check-missing.mjs <id>` lists what OpenStreetMap knows in and round the place and the site map lacks (a hint: satellite
  pictures, plans and photos come first). Parts of which only the outside or the floor stands get `built: 'shell'` in `sitemap.js`.
- **The visitors**: `node tools/check-crowd.mjs <base url> <id>` walks every crowd for an hour without drawing and names whoever enters a wall, a grave or a
  counter, or leaves the ground. Walkers of an `area` avoid what explore mode calls solid by themselves; people at `points` are the scene's own care.
- **Clothes or poses changed** in `src/lib/people`: `node tools/check-layers.mjs <outfit> all` (no browser): does the garment underneath come through?

**In a browser pane** (an interactive session): screenshots do not capture WebGL. Paste the `snap()` helper from
CLAUDE.md into the console, `await snap()`, then take the screenshot.

**Pictures for the owner** are 4K: `node tools/work/shot.mjs "<live or local url>" .work/<id>/4k/<id>-day.jpg --4k`.

---

## 12. Passes: review, fix, record

Every pass leaves the place more accurate, more detailed and more complete. How you get there is yours to decide (CLAUDE.md, "Your way
of working is yours"); what others found out, by craft, is in [METHODS.md](METHODS.md): look up
the craft before a part, and change its page in the same commit when you found something better. The order below is the default that has worked so far:

1. **Independent Opus review of the latest version** (owner, 23 Dec 2026). An Opus 5.6 worker that did not build it takes fresh frames
   (`tools/work/shot.mjs`: day/night, desktop/phone, close views in explore mode, each era), compares them with `places/<id>/refs/`
   read-only, and writes `places/<id>/reviews/<date>-opus.md`: realism and accuracy 0-10, at most 8 findings worst first, each against a
   named photo, facts, what to keep. This is enough. Codex is optional and never waited for
   (`CODEX_MODEL=gpt-6.3-astra zsh tools/work/codex-review.sh <id>`, `ERAS="today complete"` for eras).
2. **Your own review against the photos.** Put your day and night frames beside the best reference photos from the same
   viewpoint and list the **10 biggest differences** in proportion, material, colour, light and foreground, worst
   first, each against a named photo. Weigh them with the independent review's findings.
3. **Fix**, in the four layers, logging each with the crops you compared:
   1. **Shape**: a table of at least 12 measured items beside the same items in your scene; anything over 5 % off is
      fixed or explained. Real values in NOTES.md.
   2. **Parts**: every visible element of the best photo (each arch, column, window, stair, rock band, plant type) is
      modelled, or logged as left out with the reason. No boxes standing in for real objects near or in the middle
      distance.
   3. **Texture**: one material per real material, from close-ups: colour variation, grain, joints, cracks, stains,
      wear, moss or dust where they really are, matching normal and roughness; no tiling, no flat colour, no plastic.
   4. **Light and life**: shadows and contact shading, haze, reflections, wind, night lighting, people and birds.
   Then crop the day and night frames into nine equal parts at full resolution, set each beside the same part of the
   photo, fix the weakest three, and repeat until no part looks clearly computer-made.
4. **Typical rejections** (a pass that leaves these is not done): plain untextured walls, identical evenly spaced
   trees, a foreground like a flat mat, even floodlighting, clean edges on ruins, invented features.
5. **Record**: a new entry at the top of `places/<id>/CHANGELOG.md` (date, what changed, reviewed by and the review
   file, what is left) and the README sections that changed (how it is built, known gaps, frame time). Each entry is
   committed with the code it describes. The owner prefers narrow, per-change before/after pictures to one broad pass.
6. **Log**: one line per step in `places/<id>/briefs/PROGRESS.md` (or the log your brief names), starting with the
   real time from `date +%H:%M`; never estimate a time or a measurement. Last line DONE (or BLOCKED: reason).


### Scoring, the same for every scene (owner, 23 Dec 2026)
So that scenes, parts, passes and ways of working can be compared later. It sets no finish line.
- **Who:** an Opus 5.6 worker (`claude-opus-5-6`) that did not build the part. Give it the frames, the photos and this scale, never the
  earlier scores or what was changed.
- **What:** every part worked on in the pass, any part not scored yet, and `whole`. Keep a part's name the same in every pass.
  Score inside and outside, and each era, as parts of their own.
- **From where:** two or three spots per part, one of them at the distance a visitor stands (2-5 m), by day, and by night where it
  matters; write the spots (x, y, z, yaw) in the review and use the same ones, with the same photos, next time.
- **Before and after:** score a part before its pass (the review that opens the pass) and after it.
- **Scale** (halves allowed; between two lines take the lower one when in doubt):

| | Realism: does it look like a photo? | Accuracy: is it this place? |
|---|---|---|
| 3 | placeholder shapes, flat colours | the kind of thing, not this one |
| 5 | recognisable, at once seen as computer-made | layout right, main proportions over 10 % off, patterns generic |
| 6 | good from afar, plastic or repeated from near | proportions within 10 %, main patterns of the right kind |
| 7 | passes for a photo at a glance from the visitor's distance | measured parts within 5 %, right patterns and colours |
| 8 | beside the photo one must look twice | details, joints, wear and texts right too |
| 9 | hard to tell from the photo, also close up | every visible element checked against a named photo or plan |

- **Where it goes:** `places/<id>/SCORES.csv`, one row per part and review, oldest first, never edited afterwards. Columns:
  `time,commit,pass,when,part,era,realism,accuracy,built_pct,reviewer,method,tool,minutes,worst`
  - `time` 2026-12-23T01:10; `commit` the version looked at; `when` before or after the pass;
  - `built_pct` how much of the part exists at all (0-100); `reviewer` the model id;
  - `method` what the pass did to the part: new, rebuild, refine, light, or none; `tool` code, blender, sculta, materialcraft (joined by +);
  - `minutes` the work on this part in the pass; `worst` the one biggest fault left, a few words, no commas.

---

## 13. Publishing as you go

A shared file you edited from an older version is merged onto the live one when that is safe, and refused when both changed the
same place: then take the live file, put your edit on it and publish again.

Working in your own worktree: `SRC=<your worktree> zsh tools/work/publish-part.sh <id> "<message>" [shared files]` takes the
files from there instead of the main clone. No need for a script of your own.

The owner's order (22 Dec 2026): everything goes live as soon as it is made, each part, each pass, each library
change. After a part builds and you have checked it (day and night, desktop and phone, console clean, in budget):

```sh
zsh tools/work/publish-part.sh <id> "<Place>: <what this part added>" [shared files you changed, e.g. src/lib/people.js]
```

- It takes only `src/scenes/<id>.js`, `src/scenes/<id>/`, `places/<id>/` (without `refs/`) and the files you name,
  copies them onto a clean worktree of `origin/main`, adds the place's entry and loader if the site lacks them, builds
  the whole site (refuses if the build fails), commits as the anonymous identity and pushes. One publish at a time (a
  lock). Exit 0 = live in about a minute. Log the `PUBLISHED <hash>` line.
- Publish a part once it is at least as good as what is live; never publish one that looks worse, never batch work for
  later.
- The build runs on `origin/main`: if your scene imports a library file that is not published yet, name that file on
  the command line (or publish the library first), or the build fails.
- Site-wide changes (pages, engine, docs, tools) go through `tools/work/pub-site.sh "<message>" [paths]` (orchestrator;
  `DRY=1` builds only). It copies whole shared folders and root docs from the working tree, so run it only from a
  tree whose shared files are current with `origin/main`.
- Workers whose brief says "do not commit" leave publishing to the orchestrator and list their changed files.
- **Outside contributors** open a pull request instead: fork, `npm ci`, branch `<id>-<what>`, one place per pull
  request, title `<id>: what changed`, the template's checklist (`.github/pull_request_template.md`), day and night
  frames for desktop and phone attached (scene frames, never reference photos). See [CONTRIBUTING.md](../CONTRIBUTING.md).

**Cloudflare too** (31 Dec 2026). The same push sends the same build to Cloudflare, once the owner has put the two secrets there ([cloudflare/README.md](../cloudflare/README.md)); nobody has to do anything for it. What it asks of a scene:
no file over 25 MiB, no fixed address in the code (the site stands at `/` there and at `/iran-scenes/` here: `import.meta.url`, `../`), nothing fetched from another site, and no byte ranges but through `src/cooked/levels.js`. Try it with `node tools/serve.mjs <port> <dist> --isolated`.

**Figures from ordinary visits.** `gh workflow run visits.yml -f days=14` puts a table on the run's page: per version, scene and kind of device the opening, the pictures a second, stops, jumps, errors, beside the version before. What is sent and what never: the same README. A new field goes into `src/visits/form.js`, the line in `src/pages/visits-line.js` and the README together, or not at all.

---

## 14. Working beside other sessions

Several sessions and workers edit the same clone at once, each on its own scene.

- **Touch only your own files**: `src/scenes/<id>.js`, `src/scenes/<id>/`, `places/<id>/`, your `.work/<id>/`.
  Shared files (`src/engine.js`, `src/sky.js`, `src/tex.js`, `src/bird.js`, `src/view.js`, `src/places.js`,
  `src/explore.js`, `src/pages/`, `tools/`, `site/`, `README.md`, `CLAUDE.md`) only when your task says so. Libraries
  under `src/lib/` by the rules in chapter 7.
- **The clone's own `main` lags.** Others publish from worktrees, so the working tree holds many sessions' unpublished
  edits and its HEAD falls behind `origin/main`. Never `git pull`, `merge`, `reset`, `checkout` or `stash` in the main
  clone: you would overwrite or carry off other sessions' work.
- **Read the newest version** of a shared file before relying on it or changing it:
  `git fetch -q origin && git show origin/main:<path>`, or a detached worktree for reading:
  `git worktree add --detach .work/<name> origin/main` (remove it afterwards with `git worktree remove .work/<name>`).
  If the working-tree copy differs from `origin/main`, find out why before editing it.
- **Never ship on unpublished libraries**: publish the library change first (or with the scene, named on the
  `publish-part.sh` line).
- **Never move or reformat code another session is working on**; leave older scenes' restructuring to their next pass.
- **Ports, build folders and tmux names are per session** (chapter 2.5); stop your server when done.
- **One worktree per place** is safest: `.work/<id>/wt` on origin/main, with only that place's files carried over (copy your
  uncommitted files out before resetting it). The main clone may hold others' half-finished files that break a full build.
- **Close what you open**: stop your servers and browsers and delete per-step build copies and old check pictures when a
  step is done; a leftover server on your port shows you someone else's build. In tmux, `-t '=name'` matches exactly;
  `-t name` also matches `name3`.
- **Checking the live page**: a Pages run can be cancelled by a newer push that contains it, and the old page may still be
  served a minute later. Wait for the run with the newest commit, add a new query string, and look for your change.
- **Scripts that run `claude -p`**: `export CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`, or its background helpers are killed 10
  minutes after the last turn and it exits 0 with the work half done. Treat a network error (`ENOTFOUND`) or an empty
  usage reading as "unknown, try again later", not as "limit reached".
- **Workers** run on the worker account, one per tmux session, each logging to a file; the orchestrator briefs,
  reviews and commits, and keeps its own usage light. Briefs and logs live in `places/<id>/briefs/`; the common brief is
  [tools/work/brief-common.md](../tools/work/brief-common.md) and the runners are described in
  [tools/work/README.md](../tools/work/README.md).

---

## 15. Checklists

### A new place
- [ ] Not on the map yet? Entry in `src/places.js` (fa + en names, province or country, lat/lon from two sources, `ref`).
- [ ] Loader in `src/view.js` (or left to the orchestrator / `publish-part.sh`).
- [ ] `cp -R places/_template places/<id>`; own port, build folder (`dist-<id>`) and tmux name (not `isc-*`).
- [ ] 10-15+ references, half or more not from Commons, each with its SOURCES.md row written when saved.
- [ ] docs/LIBRARY.md looked through for works that serve this place; every book, paper, plan or film found has its row in LIBRARY.md, as a link or a file (3.2.1)
- [ ] Plan of the whole site: frame, outline, every building and interior, 12+ measured items with grades, parts list,
      the viewpoint solved from a photo, eras and their evidence, where visitors walk (NOTES.md / PLAN.md, README).
- [ ] The monument first, part by part (each part checked and published), then its surroundings.
- [ ] `explore` returned from `build`; walkable at true scale inside and out.
- [ ] README filled (fa + en, viewpoint, parts → files, day/night, eras, gaps, frame time, history with sources).
- [ ] `node tools/check-places.mjs <id>` passes; README table at the repo root updated (orchestrator).

### Each part
- [ ] Its own file with `meta` (validated: `PARTS_WARN=1 node tools/build.mjs`) and a `build(ctx)` that works alone.
- [ ] Measured from sources named in `meta.sources`; size within 5 % of NOTES.md.
- [ ] Seen alone in the part viewer: shape, size against the 1.8 m figure, triangles against the budget, day and night.
- [ ] Seen in the scene, beside the photos; both eras if the scene has them.
- [ ] Inside as well as outside, if it can be entered.
- [ ] Cost measured and recorded; LOD and lazy loading if heavy.
- [ ] Published at once with `publish-part.sh` (or listed for the orchestrator).

### Each pass
- [ ] Independent Opus 5.6 review of the latest version saved in `reviews/`.
- [ ] This place's rows in docs/CLOSED-SOURCES.md tried again, each try dated; what opened is in the library. The unread rows of LIBRARY.md looked at.
- [ ] Own 10 biggest differences against named photos.
- [ ] Shape, parts, texture, light and life; nine-part crop comparison until nothing looks computer-made.
- [ ] None of the typical rejections left.
- [ ] More accurate, more detailed and more complete than the last pass.
- [ ] Something worked better, or failed in a telling way: its craft's page in docs/methods/ changed (METHODS.md, "How this book stays alive").
- [ ] CHANGELOG entry (why, before → after, tried and dropped, checks, what is still missing; `node tools/check-changelog.mjs <id>`) and README sections updated.
- [ ] PROGRESS log with real clock times; last line DONE.

### Before publishing
- [ ] Builds: `OUT=dist-<id> node tools/build.mjs <id>` (with `BUILD_EXTRA=<id>` if not built yet).
- [ ] Day and night, desktop and phone, DPR 1: `shot.mjs` frames looked at.
- [ ] Console clean; frame under ~6 ms (M3 Pro 2560×1600) in the set view and reachable views; start-up under 1.5 s.
- [ ] At least as good as what is live.
- [ ] No company names, no e-mails, no machine paths, no photos or photo-derived textures.
- [ ] Persian and English names; Bu Musa and the Caspian named right; inscriptions only with sources.
- [ ] Any shared library it needs is published or named on the publish line.
- [ ] `node tools/check-places.mjs <id>` passes; the CHANGELOG entry goes in the same commit.

---

*Sources of this guide: CLAUDE.md, CONTRIBUTING.md, places/README.md and places/_template/, tools/work/brief-common.md,
src/scenes/README.md, src/explore.js, src/parts.js, src/lib/README.md and src/lib/*/README.md, src/lib/part.js, the
headers of tools/*.mjs and tools/work/*, src/scenes/imam-reza-shrine/sculta/, src/scenes/tomb-of-ferdowsi/blender/,
src/scenes/persepolis-site/ (PLAN.md, parts.js, dem.js), and the owner's decisions of 16-22 Dec 2026. Written 22 Dec
2026; update it whenever a rule or a tool changes.*

## Newer rules (see CLAUDE.md, binding)
- A site map in every scene: `src/scenes/<id>/sitemap.js` + the shared `src/lib/sitemap/` (being built), with built flags updated every pass.
- The orchestrator starts no new scenes; each new place is built in its own session.
- **Where to find sources:** docs/SOURCES.md is the shared catalogue of source kinds the sessions used and the gaps; add good finds there.

## The account of each scene (23 Dec 2026; as an exact text that can be checked, 28 Dec 2026)
Every scene page links to `<id>/about/` ("توضیح و منابع"). The owner, 28 Dec 2026: "very exact ... very honest and very complete: what we built, what we guessed ... and every claim must
have a reference, something that when clicked goes to the references at the bottom of the page ... in all scenes it must be like an exact scientific text, one that can be checked."
**The page (28 Dec 2026).** Two pages, each in one language, whole: `/<id>/about/` (Persian, right to left) and `/<id>/about/en/` (English). The selector keeps the reader's paragraph and is remembered; the scene's link
opens the language last chosen. A number leads to its reference, which then carries a round button back to exactly that number (so does the browser's Back) until it has left the screen. The scene's own map
(`src/lib/sitemap/`, `embed`) stands beside the text as its contents: it marks the areas of the part one reads, on their floor and in their state, is whole again elsewhere, and a click on an area opens the part
that speaks of it (`parts[].areas`; an exact id goes before a group with `*`); on narrow screens it opens as a sheet. You write only `about.js`; keep `areas` right, the map goes by them. Files: `site/about.html`,
`site/about.css`, `src/pages/about.js`, `src/pages/about-map.js`, `tools/about-maps.mjs`. The picture that opens a page is drawn by the scene itself: `zsh tools/about-pictures.sh <base url> <id>` writes
`site/about/<id>-day.webp` and `-night.webp`; look at both, and take them again when the opening view has changed. Never a photo.
How a claim is known (`[=doc]` ...) is a small sign after its numbers, explained in the key at the top; its word shows on pointing or a tap, to screen readers, in the table of measures and in print. Numbers and signs are
bound to the word before them and stand before the full stop on every page, wherever about.js has it.
Because each page has one language, a source's `title`, `author` and `site` given as `{ fa, en }` show only that page's; a plain string stays as it is on both.
The build makes the page (`tools/about.mjs`, `tools/about-cited.mjs`) from `places/<id>/about.js` and the tables of `SOURCES.md` and `LIBRARY.md`. Copy `places/_template/about.js`: its
comments are the whole format. An older about.js without `refs` or `parts` still shows as before, until its scene converts it. Without any about.js the README's "What it is" is shown
(`node tools/about.mjs` lists those places).

**Citing**
- **Never cite what was not opened.** Not a title found in another book's notes, not a page known from a search result. What another author reports of a book we did not see is cited to that
  author, and the text says so ("according to ..., we have not seen the book itself").
- **A citation supports exactly the claim it stands at**, with page, plate, minute or picture. Two claims from two sources get two citations, each at its own words, not a heap at the end.
- **No source: say guess**, `[=guess]` or the field `guess`. A guess that is named is good work; a guess with a citation beside it that does not carry it is the worst fault this page can have.
- The four marks: `[=doc]` a text, plan or inscription says it; `[=photo]` we saw, read or measured it ourselves; `[=inferred]` we concluded it, from what is cited; `[=guess]` nothing. "Not on any
  photo we know" and "there was none" are different sentences: silence of a source is at most `inferred`.
- `read` in `refs` says how much was really opened (whole, pages, summary, picture). A claim that rests on a summary only is reported by the check: read the thing or say so in the text.
- Our own measurements are a source too: `kind: 'own'` with a heading of NOTES.md, and beside it the photo or plan they were taken from.

**What must stand there**
- Every part of the scene (every built area of `sitemap.js`, tiny ones grouped), for every state by itself: what stands there, which piece was made from which document, measures with source and
  error, colours and materials, writing, what is inferred and from what, what is guess, what is missing or known to be wrong.
- Where sources contradict each other, or the scene, and what was chosen and why; how things were measured; the day of the text and the commit of the scene it describes.
- Persian and English say and cite the same. Plain words: no codes of passes, no file names in the sentences.

**Checking**
- `node tools/check-about.mjs <id>` (`--links all` tries every address). Faults: a citation without an entry, an entry never cited, without address or title, or whose row is gone; words with neither
  citation nor mark; Persian and English that cite differently; a built area no part speaks of. `publish-part.sh` runs it: a warning until about.js says `cited: true`, from then on a fault stops
  the publish. So set `cited: true` when it finds none, and change the text in the same publish as the part it describes.
- `node tools/check-about-page.mjs <id>`: the two pages themselves: no paragraph in the other language, every number and link has its target, the counts are those of about.js, every area of the map leads somewhere.
  `node tools/check-about-clicks.mjs <base url> <id>`: the same with real clicks in a browser (number, reference, button back, map, language, phone); after a change to the page or the map library.
- The check cannot see whether a source really says it. Before `cited: true` a reader who did not write the text follows at least ten claims, drawn at random, to their sources, and says what
  the source has instead; one that fails means the rest of that part is gone over too.

A scene may show more than two states: any `eras` entry but `today` says that it is a reconstruction, in its own words when the scene gives
`eraNames: { islamic: { fa, en, line: { fa, en } } }`.

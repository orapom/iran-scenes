# alaeddin-hossein-shrine: the whole shrine, walkable, outside and inside, every floor (owner, 22 Dec 2026)

The owner's order: build «امامزاده سید علاءالدین حسین», Shiraz, "explorable with all details, exterior and interior,
all floors, complete". You build ONE pass; its number is in your prompt. Read first: CLAUDE.md (binding), docs/GUIDE.md
(all of it), tools/work/brief-common.md, src/lib/README.md, src/lib/shrine/README.md, src/scenes/README.md; and, once they exist,
PLAN.md, PARTS.md, CHANGELOG.md, briefs/PROGRESS.md here and the review named in your prompt.
Patterns: src/scenes/imam-ali-shrine* (a whole shrine from src/lib/shrine, with its site map), nasir-al-mulk*
(a Shiraz building), persepolis-site (parts registry).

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

# Common brief for a scene worker (iran-scenes)

Every scene worker reads this first, then its own brief `places/<id>/briefs/TASK.md`. All paths are relative to the
repo root. Live site: https://orapom.github.io/iran-scenes/
Read first: CLAUDE.md, CONTRIBUTING.md, places/README.md (the folder standard), src/scenes/README.md (scene contract),
docs/next-batch-prompt.md (the quality bar), src/engine.js, src/sky.js, src/tex.js, src/lib/ (people, birds, fish,
sky, clouds), and the built scenes (src/scenes/damavand*, persepolis*, masuleh*) for patterns.

## The one rule: replicate reality
The scene must look as close as possible to the real place, as a photograph from that spot would: real shapes and
proportions, real layout and placement of every building, column, rock, tree and path, real colours of stone, plaster,
soil, water and plants, real textures (weathering, stains, joints, carvings, bark, foliage), and how the place sits in
its landscape. Study many reference photos BEFORE modelling, from a broad search, not one site: image search for the
place's English and Persian names plus words like "view", "panorama", "night", "aerial", "drone"; photo sites, stock
photo previews and travel sites (travel blogs, Iranian tourism sites, news photo reports); map photos and Street View
360° panoramas for the exact viewpoint; drone and walk videos for layout and movement; the Wikipedia article (English
and Persian) for plans and dimensions; Wikimedia Commons (`ref` in src/places.js) is only one source among these.
Prefer recent, high-resolution photos taken from the classic viewpoint, by day and at night. Compare your frame with
them side by side after each change.
NEVER put a photo, or a texture taken from one, in the scene code. Everything is modelled or generated in code.

## Where everything goes (one repo, no work folders outside it)
- Reference photos: `places/<id>/refs/` (git-ignored, local only; the repo is public). For every image you save, add
  one row to `places/<id>/SOURCES.md` AT ONCE: file | page URL | image URL | author/licence | what it shows (part,
  angle, day/night, date taken if known) | date found. Never fill a URL in afterwards from memory; unknown → `unknown`.
  Anyone can then rebuild refs/ with `node tools/fetch-refs.mjs <id>`.
- Facts and measurements: `places/<id>/NOTES.md`, one row each: fact | value | source URL(s) or "measured from photo
  <file>". Inscriptions: only exact texts with their source.
- Your log: `places/<id>/briefs/PROGRESS.md`, one line per step starting with the real clock time from `date +%H:%M`
  (never estimate a time or a measurement); last line DONE (or BLOCKED: reason).
- Scratch (shots, sheets, crops, probes): `.work/<id>/` (git-ignored).
- When your round is done: a new entry at the top of `places/<id>/CHANGELOG.md` (date, what changed, reviewed by,
  what is left) and the sections of `places/<id>/README.md` that changed (how it is built, known gaps, frame time).

## Hard rules
- Write ONLY your own files: src/scenes/<id>.js, src/scenes/<id>/ (create helpers there) and places/<id>/. Do not edit
  src/engine.js, src/sky.js, src/tex.js, src/bird.js, src/view.js, src/places.js, src/lib/, tools/, site/, README.md or
  another scene's files (exception stated in your task, if any). If a shared helper in src/lib/ needs to improve, say so
  in your log; do not copy it into your folder.
- No company names, e-mails, logos or machine paths anywhere; names of people are fine since 23 Dec 2026 (real texts of the place as they are) (code, comments, logs, places/ files); photo authors
  in the licence column of SOURCES.md.
- Do NOT git commit or push. The orchestrator commits.
- The sun (day) / moon (night) stay high in the sky as real bodies behind mountains: set `sky: { ndc: [x, y] }`
  where the sun would really stand for that view, and aim your own key light from the same side so shadows agree.
  Birds, clouds and shooting stars come from the engine; do not add your own constant ones.
- Frame budget < 6 ms on an M3 Pro at 2560x1600 (measure `__view.frame()` with ?debug=1; a slower preview machine
  shows more, keep close to the existing scenes' numbers), start-up < 1.5 s.
- Must look right by day AND by night (a night that looks like that place at night: its real lighting, lit windows,
  moonlight), on desktop (1280x800) AND on a 375x812 phone (the engine widens the fov 1.3x when portrait; make sure the
  subject is framed well on both).

## Build and preview (your own build folder and port, so workers don't clash)
  OUT=dist-<id> node tools/build.mjs <id>          # rebuild after each change (~0.1 s)
  node tools/serve.mjs <port> dist-<id>             # run once in the background
  node tools/serve.mjs --check <port> dist-<id>     # before every round of tests: is this port really my build?
For a NEW place (not yet `built: true`), the build only makes pages for built places, so build with
  OUT=dist-<id> BUILD_EXTRA=<id> node tools/build.mjs <id>
(the orchestrator has already added your loader to LOADERS in src/view.js).
Look at your scene headless (WebGL included) with:
  node tools/work/shot.mjs "http://localhost:<port>/<id>/?theme=day" .work/<id>/shots/day.jpg
  ... ?theme=night ... night.jpg      add --mobile for a 375x812 phone (e.g. day-phone.jpg, night-phone.jpg)
It prints frame ms, start-up ms and console errors (a single favicon 404 is harmless). Then Read the .jpg to see it.
At least half of your references must come from sources other than Wikimedia Commons. Log in your PROGRESS.md how many
refs came from each kind of source. Gather at least 10-15 good ones (day, night, the classic viewpoint, close-ups of
materials) before modelling.

## Quality bar
As detailed and real-looking as possible from the one fixed view: true proportions and layout, procedural PBR textures
(albedo, normal, roughness) with weathering, haze and aerial perspective, dense instanced vegetation that moves in the
wind, water that reflects, real night lighting. Work in several passes: model -> compare with the photos -> fix.

## Four passes, full detail (owner's order: take the time it needs)
1. SHAPE: log a table of at least 12 measured items (heights, widths, spacing, counts, angles) from plans and photos,
   beside the same items measured in your scene. Anything more than 5% off is fixed, or explained. Put the real values
   in NOTES.md.
2. PARTS: list every visible element in the best photo (each arch, column, window, stair, rock band, plant type, boat
   part). Each is modelled, or logged as left out with the reason. No boxes standing in for real objects in the near or
   middle distance.
3. TEXTURE: one material per real material, each made from close-up photos: colour variation, grain, joints, cracks,
   stains, wear, moss or dust where they really occur, with matching normal and roughness. No visible tiling, no flat
   colour, nothing plastic.
4. LIGHT AND LIFE: shadows and contact shading, haze, reflections, wind, night lighting.
Then crop your day and night frames into nine equal parts at full resolution. Look at each part beside the matching
part of the photo and fix the weakest three; repeat until no part looks clearly computer-made. If frame cost gets in
the way, simplify what is far or hidden, never the subject. The frame limit is 10 ms at 2560x1600 and start-up 1.5 s.
Also check at device pixel ratio 1 (plain 1280x800 and 1920x1080), not only 2: no sparkling, speckled or grainy
leaves, grass or far detail.

## Before writing DONE
Open your final day and night frames next to the best reference photo from the same viewpoint and list the 5 biggest
differences in proportion, material, colour, light and foreground. Fix them; do not just record them. Measure main
proportions (width/height ratios) from photos instead of guessing. Typical rejections: plain untextured walls,
identical evenly spaced trees, foreground like a flat mat, even floodlighting, clean edges on ruins. A scene that still
has these is not DONE.

## Report back (short, as your final message and in PROGRESS.md)
What you changed/built, frame cost (ms) day and night, start-up time, which reference photos you matched, and what
still differs from reality. Stop your server when done (kill the background process).

Never `pkill -f <words>` or `killall`: it also stops every other session's worker whose task text holds those words (23 Dec 2026: Nazar Garden's builder, twice). Stop only what you started, by its process id: `cmd & P=$!` ... `kill $P`. On macOS an option after the pattern counts as one more pattern: `pkill -f "x.py" -u $USER` stops everything with your user name in its command, that is every session's work (24 Dec 2026: nine shared jobs and three scenes at once). This holds for harmless-looking patterns too. Start a worker with "Read <task file> and carry it out", not with the whole task in the command.

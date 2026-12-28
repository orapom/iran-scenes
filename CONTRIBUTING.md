# Contributing

Anyone can add a place or refine one. Everything lives in this one repository: the scene code in `src/scenes/`, and
everything else about a place in `places/<id>/` (see [places/README.md](places/README.md)). The work is public domain
(CC0): by contributing you agree to release your contribution under the same terms.

## Hard rules
- **No company names, logos, e-mails or machine paths** (names of people are fine since 23 Dec 2026, in real texts of a place, in descriptions and in sources): code, comments, commit messages, README and `places/` files.
  Photo authors go into the licence column of `SOURCES.md`.
- **Never commit photos** or textures taken from them. Reference photos are for looking only; they live in
  `places/<id>/refs/`, which git ignores. Everything in a scene is modelled or generated in code.
- **Replicate reality**: the real shapes, proportions, layout, colours and textures of the place, as a photo from that
  spot would show them. The camera never moves far, so spend everything on that one frame. Check the reference photos
  often.
- **Frame budget** ~6 ms on an M3 Pro at 2560×1600, measured with `?debug=1` (see `src/scenes/README.md`); start-up
  under 1.5 s.
- **Persian text**: names in `src/places.js` and each scene's `label`; keep both Persian and English names. The island
  is «بوموسا» (Bu Musa), not the form with «ا» in front. The Caspian is «دریای کاسپین» or «دریای مازندران», no other
  name.
- **Real inscriptions only**: each text with its source in NOTES.md, never invented; unconfirmed text stays a plain band.
- **Shared things** (people, birds, fish, sky, clouds) come from `src/lib/`; improve the library rather than copying it
  into a scene.
- Imaginary scenes say so in their label and README and carry no real names or markings.

The full list, with the rules for each kind of scene (historic buildings, reconstructions, nature, sea and islands,
gardens, villages and cities), is in [CLAUDE.md](CLAUDE.md) under "Standards for every place".

## Set up
1. Fork the repository on GitHub and clone your fork. Node 22.
2. `npm ci`
3. `node tools/build.mjs` then `node tools/serve.mjs` → http://localhost:8102/ (the main page),
   http://localhost:8102/dev/ (the map with every place) and
   http://localhost:8102/<id>/?debug=1 (a scene, with frame time).
4. Make a branch: `git checkout -b <id>-<what>` (e.g. `damavand-river`).

## Refine a place
1. Read `places/<id>/README.md` (what is built and the known gaps), `CHANGELOG.md` (what was done and what is left),
   `NOTES.md` (measured facts) and the newest file in `reviews/`.
2. Get the reference photos: `node tools/fetch-refs.mjs <id>` downloads every image listed in `SOURCES.md` into
   `places/<id>/refs/`. Add new ones the same way the old ones were added: save the image into `refs/` and write its
   row in `SOURCES.md` at once (file | page URL | image URL | author/licence | what it shows | date found | kept).
   What opens for anyone is only linked (`link <date tested>` in the last column; `node tools/source-links.mjs <id> --write` tests and fills it); what is hard to get is marked `file: <why>` and kept outside the repo
   (docs/GUIDE.md, 3.2). Books, papers, reports, plans and films are listed the same way in `places/<id>/LIBRARY.md`. No photo, book or plan is ever committed; the lists say where to get each one. All works of all places: `docs/LIBRARY.md`. What nobody could open yet: `docs/CLOSED-SOURCES.md`; if you can, say so in your pull request.
3. Change only `src/scenes/<id>.js` and `src/scenes/<id>/` (and `src/lib/` if a shared helper must improve; say so in
   the pull request). Put every new measured fact in `NOTES.md` with its source.
4. Check it (see "Check" below).
5. Add an entry at the top of `places/<id>/CHANGELOG.md` and update the README sections that changed (how it is built,
   known gaps, frame time).
6. Open a pull request (see below).

## Add a place
1. If the place is not on the map yet, add it to `src/places.js` (Persian and English names, province, lat/lon checked
   against two sources, `ref`) and say so in the pull request.
2. `node tools/new-scene.mjs <id>`: it copies `places/_template` to `places/<id>` and a small walkable starting scene to `src/scenes/`, light from its
   first line, and adds the loader to `src/view.js`. Fill the papers as you go: SOURCES.md while collecting photos (at least 10–15 good
   ones, day and night, from the classic viewpoint, most of them not from Wikimedia Commons), NOTES.md while measuring
   (a plan, elevation data or published dimensions), README.md once the viewpoint is chosen.
3. Put the real place into `src/scenes/<id>.js` and `src/scenes/<id>/`, unit by unit, keeping the starting scene's way of building
   (`places/_template/scene/README.md`); after each unit `node tools/guard.mjs <id>` says in a minute what it weighs. Copy patterns from the built scenes:
   terrain and meadow (`damavand/`), architecture with lit stone (`persepolis-site/`), village, forest and mist
   (`masuleh/`). The scene contract is in `src/scenes/README.md`.
4. Set `built: true` in `src/places.js`.
5. Update the table in README.md.
6. Check it, write the first CHANGELOG entry, open a pull request.

## Check
- `node tools/build.mjs <id>` then `node tools/serve.mjs` → http://localhost:8102/<id>/?debug=1
- Day **and** night (the moon/sun button), each era if the scene has `today` / `complete`.
- Desktop 1280×800 **and** phone 375×812 (browser device mode); the subject well framed on both, sun and moon in frame.
- Also at device pixel ratio 1: no sparkling or grainy leaves, grass or far detail.
- The console has no errors; the frame time with `?debug=1` is within budget.
- Put your frames next to the best reference photo from the same viewpoint and list the biggest differences in
  proportion, material, colour, light and foreground. Fix them, or write them under "Known gaps".
- `node tools/check-places.mjs <id>`: the place folder is complete and the changelog is up to date.
- `node tools/check-about.mjs <id>`: the account at `<id>/about/` changes with the scene; every claim has its citation or says that it is a guess.
- Headless shots (optional, needs `npm i --no-save playwright`):
  `node tools/work/shot.mjs "http://localhost:8102/<id>/?theme=night" .work/<id>/night.jpg [--mobile]`

## Review
Every round of work is reviewed before it is merged: by a maintainer, and for larger changes by an outside model
review (`tools/work/codex-review.sh <id>` writes `places/<id>/reviews/<date>-codex.md`). A review lists the findings
worst first, each against a named reference photo. Address them, or say in the pull request why not; the CHANGELOG
entry names the review file.

## Pull request
- One place per pull request where possible; title `<id>: what changed`.
- Fill in the checklist in the template. Attach day and night frames, desktop and phone (screenshots of the scene, not
  reference photos).
- Commit messages say what changed in the scene.
- The site is published from `main` by `.github/workflows/pages.yml` about a minute after a merge.

## Work tools
`tools/work/` holds the scripts used to run scene workers, take headless shots, get outside reviews and publish
(`tools/work/README.md`), and `tools/work/brief-common.md`, the brief every scene worker follows.

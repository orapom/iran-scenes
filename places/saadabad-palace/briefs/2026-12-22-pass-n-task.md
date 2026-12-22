# saadabad-palace, pass __N__: build the next steps of the plan

You work alone and unattended; the owner is asleep. Nobody can answer questions: decide from the evidence, log the decision.

Read first: `git show origin/main:CLAUDE.md` (binding rules), docs/GUIDE.md (or `git show origin/main:docs/GUIDE.md`),
tools/work/brief-common.md, then in places/saadabad-palace/: PARTS.md, NOTES.md, CHANGELOG.md, briefs/PROGRESS.md (all of it: an
earlier run of this same pass may have stopped at a usage limit; continue where it stopped, don't redo), briefs/*tool-guidance.md,
briefs/*sitemap-note.md, briefs/*painting-museum-note.md (binding for that museum), briefs/ORCHESTRATOR.md if it exists (review notes: fix those first), and src/scenes/saadabad-palace/PLAN.md.
Newest Codex review, if any: __REVIEW__ (fix its valid findings first; check each against the photos).

## First in this pass
Passes 9a, 9b and 9c in PROGRESS.md were short jobs between passes 8 and 9 (Green Palace night light, khatam room, boots); go on from them.
Start from the newest origin/main (shared code there is newer than this clone's): work and test in a worktree of it with this scene's files.
Hidden parts are now warmed ahead ("No stops" in src/scenes/README.md of origin/main), but entering the Green Palace still stops
for about 0.8 s because its inside is built on approach. If that is still so, fix it before new parts: build it hidden a few frames after the
start, or `ctx.warm(part).then(show)`. Measure the longest frame on the way in, before and after; the same for the White Palace's rooms.

## What to do in this pass
1. Fixes from the reviews. In pass 2 also: write src/scenes/saadabad-palace/sitemap.js (see the sitemap note).
2. Then the next unfinished step(s) of PLAN.md, in its order. Owner's order: one main building finished inside AND out before the
   next: White Palace exterior, White Palace interior (floor by floor, room by room), Green Palace exterior, its interior, the other
   palaces and museums, then the grounds (gates, walls, trees, pools, statues, lamps, stream). Take as many steps as you can do WELL
   in one session, usually one building side, floor or group of rooms. Careful and accurate beats fast.
3. For every part: look at its reference photos (open them) before modelling; if there are too few to know a shape, search for
   more and record each source when saved. Measure, model, render the same angle, put it beside the photo, list the differences,
   fix, repeat. What no evidence shows (a closed room, a hidden side) is not invented as fact: leave it out or keep it plain, and
   say so in PARTS.md. No measured drawings of the palaces were found: say how each size was derived.
4. One thing per file with `meta` and `build(ctx)`; walkable at true scale with collision; LOD and lazy loading so the frame stays
   in budget everywhere (measure at the opening view, inside, and from the air). Day and night, desktop and phone, console clean.
5. Update the flags in sitemap.js, PARTS.md (state per part), NOTES.md, SOURCES.md, README.md, and a CHANGELOG.md entry
   (what was added, what is missing, "Codex: reviewed" or "Codex: unavailable").
6. Publish each finished, checked part: `SRC=<your worktree> zsh ~/p/iran-scenes/tools/work/publish-part.sh saadabad-palace "Saadabad Palace: <what this part added>"`
   (without SRC it takes this clone's files). Keep this clone's copy of the scene and places/saadabad-palace/ the same as what you published.
   Not before the White Palace exterior is finished and checked (a bare site is not worth showing). It is the ONLY way you may
   commit or push. Log its PUBLISHED line. If it fails, log why and go on; never force anything.

## Limits on you
- Edit only src/scenes/saadabad-palace.js, src/scenes/saadabad-palace/, places/saadabad-palace/ (not refs of others). Other sessions
  have uncommitted work in this clone: never git pull, merge, reset, checkout, stash or clean here, and never delete or stop
  anything you did not make. To test against the newest shared code, use a temporary worktree of origin/main under
  .work/saadabad-palace/ and remove it afterwards. If a shared library needs a change, log it under "For the orchestrator".
- No names of people or companies, no photos, no invented inscriptions. No installs, no accounts, no settings changes.
- Port 8245, build folder dist-saadabad-palace, `BUILD_EXTRA=saadabad-palace`. MaterialCraft tools may or may not be available; if
  not, make the material in code.
- Thirteen sessions share this Mac: no helpers, one browser at a time, close each when done. Disk is short: at the end of the pass delete your own
  renders and builds (keep scripts, camera results, .work/saadabad-palace/owner/ and the stills in vid/; the videos are gone, see briefs/VIDEOS.md; leave up to 8 final frames of this pass, day and night, in
  .work/saadabad-palace/shots/, named by part and photo, for the reviewer).
- Shared findings (a bug in src/lib, the engine, explore mode, the site map, sky, tools or pages; which tool suits which part; a good
  new source; anything other scenes would gain from): one line each in briefs/SHARED-FINDINGS.md: time | what | file and how to see
  it | how bad | suggested fix. The orchestrator makes shared changes; don't make them yourself, carry on with another part.
- grounds/{plane-tree,conifer,foliage,spruce,pine}.js will become a shared tree library: keep them self-contained, each with its
  `meta`, and don't move or rename them.
- Log each step at once in briefs/PROGRESS.md with the real time (`date +%H:%M`), so a run cut off at a limit can be resumed.

## The end
When the pass's steps are finished and checked, write as the last line of briefs/PROGRESS.md exactly:
`PASS __N__ DONE`
Only if every row of PARTS.md is built inside and out and checked, write `COMPLETE saadabad-palace` on the line before it.
Final message: what was built, what was published (hashes), frame times, what still differs from the photos.

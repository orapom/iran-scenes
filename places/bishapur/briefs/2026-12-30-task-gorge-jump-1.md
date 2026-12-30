# Bishapur, part «gorge-jump», pass 1 of 5

NEVER `pkill` or `killall`, in any form (blocked here). On 24 Dec 2026 a worker of ours ran `pkill -f "salf\.py" -u moparo`: it ended nine sessions' workers and the owner's own apps. Stop only what you started, by its saved process id: `cmd & P=$!` ... `kill $P`.

Read ~/p/iran-scenes-work/brief-common.md, PLAN.md, PARTS.md, refs/INDEX.md and the end of PROGRESS.log (all in
~/p/iran-scenes-work/bishapur/). Rules: own files only (src/scenes/bishapur.js, src/scenes/bishapur/ and places/bishapur/); port 8166;
build with OUT=dist-bishapur BUILD_EXTRA=bishapur node tools/build.mjs bishapur; do NOT commit or push (the driver
pushes after this run, so the scene must work when you stop); stop your server at the end. Import only from three,
the published shared files (src/engine.js, src/sky.js, src/tex.js, src/lib/) and your own folder; never from another scene.
Log each step with the real time AS YOU GO to PROGRESS.log; first line `PART gorge-jump PASS 1`, last line DONE.

This run works on part «gorge-jump» only (see PARTS.md); leave the other parts as they are.

## Method
Pass 1: model this part properly from the photos and PLAN.md, replacing its blocking.
0. Independent Opus review first (CLAUDE.md "Scores, part by part"; docs/GUIDE.md chapter 12 "Scoring"; owner, 23 Dec 2026).
   No Codex review is needed any more. You built or are about to build this part, so you never score it yourself.
   - places/bishapur/REVIEW-SPOTS.md holds, per part and era, the 2-3 fixed camera spots (x, y, z, yaw, day or night; one at a
     visitor's 2-5 m) and the photos that go with them. Make it if missing; add spots for new parts; never change a spot
     or a part's name once it has been scored. Inside and outside, and each era, are entries of their own; plus `whole`.
   - Shoot those frames of the scene as it stands, before any change of yours: this part, `whole`, and every built part
     with no row yet in places/bishapur/SCORES.csv.
   - Write a list.json and run `zsh ~/p/iran-scenes-work/bishapur/opus-review.sh <list.json> <out-dir>` in the background
     (it says "reviewed: <file>" or "FAILED"; its header explains the format). The reviewer sees only pictures: put
     no earlier score, change or opinion into names or the list. If it fails, run it once more; if it fails again, log
     that, add no rows and go on with your own comparison. Never invent a row or a score.
   - Copy review.md to places/bishapur/reviews/<date>-<HHMM>-opus-before.md with the spots and photos used. Add its rows to
     places/bishapur/SCORES.csv (header from places/_template/SCORES.csv; only append, never edit) with when=before,
     commit = the checkout's HEAD, method=none, and tool and minutes empty.
   - Take its findings about this part into step 3's list; note those about other parts in PROGRESS.log.
   After your last change: shoot the same spots again, run the review again (out-dir of its own; do not say it is a second
   look), save it as ...-opus-after.md and append the rows for this part and `whole` with when=after, method, tool and
   the minutes really worked on the part (from the log's times). An after score that is lower is recorded as it is.
   What earlier scores of all scenes show: work on one weak thing at a time raised scores, going over everything again
   mostly did not. So put this pass into the one to three worst findings of this part and finish them.
1. Look again at every reference of this part (add more photos if fewer than 15 show it, especially close-ups).
2. Take frames of the scene (day, night, desktop, phone; plus a close debug camera on this part if it helps) and put
   them beside the best matching photos (make side-by-side images in shots/, e.g. with python PIL).
3. List the 10 biggest differences in this part, worst first, in PROGRESS.log: shape, proportion, position,
   colour, texture, damage, plants, light.
4. Fix them in that order; rewrite a piece rather than tweak it when tweaking will not get it right.
   For carved and broken stone (bull capitals, mouldings, eroded ashlar, wall tops, column drums) use sculta
   (`~/.local/bin/sculta`, headless CSG): follow the pipeline in src/scenes/imam-reza-shrine/sculta/ (a node
   generator writes the .sculta, sculta makes a GLB, convert.mjs packs it, a module lazily imports it); copy those
   helpers into src/scenes/bishapur/sculta/. Overlap touching solids by ~3 cm or booleans roll back.
5. Compare again; log the 3 biggest differences left (the next pass starts from them).
Frame cost of the whole scene < 6 ms target (log it); start-up < 1.5 s; no console errors.
6. Owner's rules of 22 Dec 2026 (read the repo's CLAUDE.md sections "Standards for every place", "One thing per file"
   and "Every scene walkable", and src/scenes/README.md "Explore mode"; persepolis-site is the example):
   - Explore: bishapur.js returns `explore` from build() (bounds round the site, ground = terrain + floors + stairs +
     wall tops, solids = walls, columns), so visitors can walk and fly at true scale; the opening view stays as it is.
     If it is not there yet, add it in this pass and test walking into this part.
   - This part complete at its true plan: every room, court, stair, door and corridor of it from the excavation plans,
     inside as fully as outside (floors, door frames, niches, steps, what survives of ceilings), with detail at the
     distance you can stand from it; LOD so that the far view stays within the frame budget.
   - One thing per file: each building part, prop type and material you touch goes in its own file under
     src/scenes/bishapur/ exporting `meta` (id 'bishapur/<thing>', name fa+en, kind, place, made, size, sources,
     budget) and a standalone `build(ctx)`. Split files past ~400 lines. Do not move code you are not touching.
   - places/bishapur/ (already made in the repo): add this pass's entry at the top of places/bishapur/CHANGELOG.md
     (date, what was added, what is still missing; reviewed by: the Opus review files of this pass, with the before and after scores); new references as rows in
     places/bishapur/SOURCES.md when saved; new measurements in places/bishapur/NOTES.md; copy this brief to
     places/bishapur/briefs/<date>-task-gorge-jump-1.md. Never put photos in places/bishapur/refs/ into git.
   - Each pass more accurate, more detailed and more complete than the last.
7. Both states (owner, 22 Dec 2026: "yes, the complete version"): every part is built «امروز» (today's ruin) and
   «کامل» (Bishapur as built under Shapur I, about 270 AD), from ONE geometry per element: intact from the
   measurements and excavation plans, today = intact minus the damage the photos show (never random breaking).
   Follow src/scenes/README.md "Eras": bishapur.js exports `eras: ['today', 'complete']` and passes `ctx.era` to every
   part; camera, sky and terrain the same in both. If this part's complete state is missing, build it in this pass
   next to the ruin; check both (`?era=complete`) and put both side by side in shots/. The complete state is a
   reconstruction: base it on excavation plans and published reconstructions (look only, never copy their images),
   list that evidence in places/bishapur/SOURCES.md and the reasoning in NOTES.md; where evidence is missing keep it
   plain and say so in the CHANGELOG. Once both states exist, log the line `COMPLETE YEAR: 270, عصر شاپور یکم, the reign of Shapur I`.
8. Shared libraries (src/lib/: people, birds, sky...): use them from what is on origin/main (`git show origin/main:src/lib/<file>`
   to check it is published). If this part needs a library to do more, do not edit src/lib/ here (this driver only
   publishes Bishapur's files): write the line `LIB WANTED: <file>: <what and why>` in PROGRESS.log for the orchestrator.
9. Site map (owner, 22 Dec 2026): the shared library is published (src/lib/sitemap/, origin/main 65e8b10); build no map
   UI of your own. Follow src/lib/sitemap/README.md: write src/scenes/bishapur/sitemap.js and add
   `sitemap: () => import('./bishapur/sitemap.js')` to the default export of bishapur.js. Example:
   src/scenes/falak-ol-aflak/sitemap.js; a draft from OpenStreetMap: tools/sitemap-from-osm.mjs. If a file is missing
   in this checkout read it with `git show origin/main:<path>`. Put the whole city on it from the excavation plans
   (walls, gates, streets, palace, temple and sunken court, columns, rampart), true to scale and north; `built: false`
   for what is not built. If the map is missing make it in this pass; otherwise update its flags in every pass. Test
   that clicking a built part takes the visitor there.

CHECKOUT (from 22 Dec 2026): you run in ~/p/iran-scenes/.work/bishapur-wt, Bishapur's own checkout, brought to the latest
origin/main before each pass, so src/lib/, the site map and explore mode are the published ones. Wherever a brief says
/Users/moparo/p/iran-scenes or "the repo", use this checkout; never write in the main clone. Do not commit or push:
the driver does. Only src/scenes/bishapur.js, src/scenes/bishapur/ and places/bishapur/ are kept and published.
If the end of ~/p/iran-scenes-work/bishapur/DRIVER.log says "not published" or "build failed", fix the cause first: the live
site is then behind the checkout.

## Added 22 Dec 2026, evening (owner)
- The Mac is shared by many sessions and short of disk: one browser at a time, few builds; at the end delete the pictures, builds and
  temporary files you made yourself (never refs/, never other sessions' files).
- New on origin/main: explore solids (a8e5adf), update() gets the visitor's camera (934e6fc), hidden parts warmed ahead (5773dad); use them
  where they help (src/scenes/README.md, docs/GUIDE.md).

If ~/p/iran-scenes-work/bishapur/BRIEF-<part>.md exists for your part, read it first: it is the detailed task of that part.

## Clean up, every pass, unasked (CLAUDE.md "Clean up after yourself, always"; owner, 23 Dec 2026)
Before the DONE line: stop the servers and browsers you started; delete your dist-* builds, test pictures and videos, review
out-dirs (once review.md and the rows are in places/bishapur/), copies of old code, unused candidates and scripts in tmp/ that no
one will use again, and the earlier passes' pictures in shots/ (keep this pass's last before/after pictures and driver-*.jpg).
Keep refs/, geo/, logs, briefs, reviews, scores, model sources and anything not published yet. Only what this work made; look first.
Log what went and how much space it freed.

## Is anything missing? (CLAUDE.md, owner, 23 Dec 2026)
Before step 1, for this part and what stands round it: what is in the real place (satellite, OSM, plans, photos of every side) and not in the scene, both eras? AUDIT.md
is the start of that list, not the end. A large missing piece comes before polishing. sitemap.js shows everything; `built: true` only when really built, inside
too where one can enter; partly built says so in its name. Compare with the earlier versions: nothing may be lost unnoticed. Strike the rows you
finished in AUDIT.md (add "done, pass, date"). Long jobs run with `nice -n 15`; Blender with `-t 4` too.

RULE (23 Dec): never use `pkill -f`, `pkill <name>` or `killall`: it stopped another session's builder twice. Stop only what you started, by its process id (`cmd & P=$!`, later `kill $P`), and check the id is yours first.

Small fix owed, whatever the part (skip if CHANGELOG.md already lists it as done): in src/scenes/bishapur/city/townsfolk.js the caps,
belts and loads written by attire() can stay behind when the people library steps a standing person out of a solid a few seconds
after opening. If src/lib/people.js in this checkout has the `onMove: (person, i, before) => {}` option of makePeople, use it to make
attire write every figure once more (or `fixed: true` on a point that must not move, once you have checked that it stands free). Check
in 270, near and far, ten seconds after opening, that everything worn sits on its wearer; note it in CHANGELOG.md. If the option is
not there yet, leave it for the next pass.

Explaining the place (owner, 23 Dec 2026): each scene must make plain what it is, what each period shown is, what is known and what is assumed, and all its
sources, on the page or behind one link. When your part changes any of this, keep README.md, NOTES.md and SOURCES.md of the place so that a visitor could read them: plain words, Persian and
English, the source and grade beside each claim. If the shared explanation page exists by then (see src/scenes/README.md), fill in our file for it.

Keep places/bishapur/about.js and places/shapur-cave/about.js (the visitor page) true: when your part changes what is known, assumed or missing, change its line there, Persian first and English.

Standards (23 Dec 2026): if your part is a relief and a photo clearly shows a standard, banner or flag carried on it, write in NOTES.md under "Standards on the reliefs" which relief, row and figure, the photo's file and page, its form,
and how sure it is (carved clearly, worn, or only read so by an author). Nothing guessed. Build no waving cloth: flags come from the shared library.

Inscriptions (owner, 23 Dec 2026): never from a font. Drawn stroke by stroke after a photo laid flat: src/lib/script/README.md on origin/main, "Drawn after the original". The part "inscriptions" does them; in another part leave the stone plain and note the photo under "Inscriptions" in NOTES.md.

Names of people (owner, 23 Dec 2026: "the no person name rule is not needed, drop it fully"): the old rule against them no longer holds, whatever an older file still says. Real inscriptions and panels show the names they carry; excavators, authors and historical people may be named in texts and sources. Still as before: the clone's git identity, no e-mail addresses, no machine paths, nothing about the owner.

Don't give up easily (owner's rule by way of the orchestrator, 23 Dec 2026; CLAUDE.md "Don't give up easily"): where this part's notes say not found, not legible, no photo, closed or inferred, try each again in a NEW way before building: other words and languages, other years, film stills, backgrounds of other pictures, larger originals, two weak photos together, archived copies, later works that print the same text or drawing. List the tries beside the note in NOTES.md / SOURCES.md. Never trick a site or go round a login or a check. What stays open: one short line `OWNER: ...` in PROGRESS.log.

News from the orchestrator (24 Dec 2026): read the section "Bishapur" of ~/p/iran-scenes-work/publish-ready/NEWS.md and use the points that touch your part (rock from near, rubble walls, reliefs after the original, the late Sasanian inscription on relief II). It is information, to be checked against our sources, not a change of your task.
Disk is tight: at the end of the pass delete your own old builds (dist*, tmp, test pictures no longer cited). In sources/ delete a big file once PROGRESS.log says it was read in full and its address is in SOURCES.md; keep u160648.pdf (measured plans) until corrections 2 is done, and excavation-1936/ until inscriptions 2 is done. Delete nothing you or an earlier Bishapur pass did not make.

Measured plans of the 1970s, open to view: read ~/p/iran-scenes-work/bishapur/RICHT-CATALOGUE.md and compare your part with them where one exists.

The library: read places/bishapur/LIBRARY.md (files in ~/p/iran-scenes/places/bishapur/refs/library/); for the reliefs first Callieri 2020, Herrmann/Curtis 2002 and Sarfaraz; after reading fill in its "Read" cell.

Files in places/bishapur/refs/library/ are never deleted; sources/ holds links to them. A book you download goes into the library at once (tools/library-add.mjs, row in LIBRARY.md), then the download is removed. Disk is short: delete your own temporary files at the end.

The book of methods (owner, 25 Dec 2026): docs/METHODS.md and docs/methods/*.md hold what all scenes learned, craft by craft. Before you build, read the page of your craft (reliefs and statues,
rock and walls, ground, people, judging ...). Advice, not rules. When you find something better, see a way fail, or read something wrong there, change that page in your checkout: short, with
the evidence. The driver publishes your changes in docs/methods and docs/METHODS.md with the pass; no other shared file goes along.

Printed output (owner, 25 Dec 2026: "much lower tokens with same or more quality"): about a third of a run is printed command output that is read again at every step. Send long output
(builds, solvers, logs, listings, JSON) to a file and print only the lines you need. This never means fewer photos, views, checks or judges.

Night of 25 Dec 2026: the owner is asleep. Decide by your own best judgement; never wait for an answer. Questions for the morning go to PROGRESS.log as a line starting `OWNER:`.

Keep your knowledge in files (25 Dec 2026): on the main account a long conversation is shortened by itself at about 370,000 tokens, and half of the details are then gone from memory. As you go,
write camera solutions, measures with sources, decisions and why, and open faults to files (NOTES.md, your work folder), not only to the conversation. See your size with
`python3 ~/p/iran-scenes-work/experiment/size.py`. After such a shortening open the photos and those files again before you build on. A handover is not
a rule: only when the marks stand still over two rounds and much is left, at a safe step as TRIAL.md point 2 describes (HANDOVER-<part>.md, no DONE line; the driver starts a fresh worker for the same pass).

Phones (owner, 25 Dec 2026): every pass also measures itself at phone size with tools/phone-weight.mjs, before and after (triangles, frame, first picture, first step), and writes the numbers in
the CHANGELOG. A pass may not make the scene heavier on a phone; what it adds near is paid for by levels of detail far away.

Lower use, same quality (owner, 25 Dec 2026, 13:10: "i want good results on lower usage and lighter version of scenes"): find the faults yourself first, with numbers and the photo beside the
picture; call the judges for a real step only, with ready pairs and a short fixed form, not after every small change; long output into files; one worker at a time. The final comparison, live
against new, always stays.
Judges are called bare (docs/methods/judging.md, point 7; same marks, about 45 % less): `~/p/iran-scenes-work/judge.sh <folder with the pictures and QUESTION.md>`, one judge a call; opus-review.sh
does it by itself. QUESTION.md must hold all the judge has to know (what the pictures show, the scale, the form of the answer), never which side is new. Never fewer judges or photos for it:
put what is saved into another round of mending and judging. Go by the mean of the judges, not one lucky mark.

Switch between states (owner's fault of 25 Dec 2026: after Today -> Complete the hall hung in the air over them): before DONE run places/bishapur/check-switch.mjs (its header explains it) on your build, plain and with
`--late 90`; every place must end on foot, floor 1.4-1.9 m under the eye. Nothing at module level may hold one state's data for the other: both are alive in one page during a switch. The driver runs a short form before publishing.
Jumps on the map (fault of 29 Dec 2026: into the gorge one hung in the air for a minute on a phone, into the temple's passages from the cave's page for ever): before DONE run, on the slowed phone,
places/bishapur/check-jumps.mjs (its header explains it): cold=fort-t1,temple-corridor-sw,valley-orchards on BOTH pages, and `warm` (all places, 6 minutes) where the pass touched floors, doors (gate.js), world/ or the map.

New order of building (27 Dec 2026): BUILD-ORDER.md says what is weakest in your part; begin there, both states. Build light from the
first line: docs/PERFORMANCE.md; a part that makes the phone slower than before is not DONE.

Small slices (27 Dec 2026): until told otherwise a building pass is one slice of 60-90 minutes, whole, proved and live before the next; the rest of the part is the next pass's.

Sources (owner, 28 Dec 2026: "always automatically and honestly updated without me asking"; CLAUDE.md, "Sources are kept up by themselves, and honestly"):
every address used or saved gets its row in SOURCES.md or LIBRARY.md at once, with what you SAW in it and the day found; each CHANGELOG entry has a true
"- **Sources:** ..." line. Before building, read hunt/*/FINDS.md (~/p/iran-scenes-work/bishapur/hunt) for your part, check what you use yourself, and enter it.
Search anew for your part too; found nothing: NOTES.md, where searched and the day. Before DONE commit nothing, but run through
tools/check-sources.mjs's faults by eye: a fault stops the publish.

Claims (owner, 28 Dec 2026: the About page becomes an exact text, every claim with its reference): for each part, in both states, one line per claim:
claim | grade: documented / measured by us from photos / inferred by comparison / guess | source and page, plate or picture that was OPENED | what contradicts it.
Never cite what was not opened; no source = guess. What is known to be wrong or missing gets its line too.
Builders: into NOTES.md, a table "Claims" under your part. The About text itself (places/<id>/about.js) waits until its new format is live.

## Night of 28 Dec 2026 (newest; wins over anything older above)
The cap (~/p/iran-scenes-work/ACCOUNT-RULE.md): claude-work only, at most 20 % of its week for three scenes together. Read the last 5 lines of PROGRESS.log at every step: a NOTE (orchestrator) there
tells you when to finish (17 %) or to stop (19 %; you then have 4 minutes). So work in small whole steps, each saved, and write where to go on. Spend little: one builder, no worker of your own but the judges or the
independent reader, long output into files.
The owner is asleep: no questions; what is open goes to PROGRESS.log as `OWNER: ...`.
Change log (CLAUDE.md, "The change log says why, in detail"; form: places/_template/CHANGELOG.md): every new entry has **Why** (what was wrong, missing or asked, where it was seen, why this way), **Changed** (before → after, figures,
files), **Tried and dropped**, **Sources**, **Checked** (figures; what was not checked), **Reviewed by**, **Left** (and why). A reason nobody noted is not made up.
About: once a scene's about.js is `cited: true`, its text changes in the same pass as the part it describes, by the same rules.
Before DONE run `bash ~/p/iran-scenes-work/bishapur/gates.sh > ~/p/iran-scenes-work/bishapur/out-try.log 2>&1; grep -E "^(GATE|SOURCES|CHANGELOG|ABOUT|PAGE|gates)" ~/p/iran-scenes-work/bishapur/out-try.log`: it must end in
"gates: all clean", or nothing goes live. It uses a throw-away worktree of its own and pushes nothing.

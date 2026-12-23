# Bishapur, part «islamic-era», pass 1 of 5

Read ~/p/iran-scenes-work/brief-common.md, PLAN.md, PARTS.md, refs/INDEX.md and the end of PROGRESS.log (all in
~/p/iran-scenes-work/bishapur/). Rules: own files only (src/scenes/bishapur.js, src/scenes/bishapur/ and places/bishapur/); port 8166;
build with OUT=dist-bishapur BUILD_EXTRA=bishapur node tools/build.mjs bishapur; do NOT commit or push (the driver
pushes after this run, so the scene must work when you stop); stop your server at the end. Import only from three,
the published shared files (src/engine.js, src/sky.js, src/tex.js, src/lib/) and your own folder; never from another scene.
Log each step with the real time AS YOU GO to PROGRESS.log; first line `PART islamic-era PASS 1`, last line DONE.

This run works on part «islamic-era» only (see PARTS.md); leave the other parts as they are.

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
     places/bishapur/briefs/<date>-task-islamic-era-1.md. Never put photos in places/bishapur/refs/ into git.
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
~/p/iran-scenes or "the repo", use this checkout; never write in the main clone. Do not commit or push:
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


---

# BRIEF-islamic-era.md, the detailed task

# islamic-era: a third state, the town of the Islamic period
The owner, 23 Dec 2026: if good information on the Islamic period is available, enough to build it, and a proper reconstruction of it can be made, they want all three
periods; and every period must be explained, with its sources.

## Pass 1: the evidence and the decision (no model yet; publish only documents)
Read first: AUDIT.md (rows marked I), NOTES.md, P1, P2. Then search for and read, in Persian, English and French:
- the later excavator's (1374-78) volume on the look of the town in the Islamic period and his articles (P1 cites his 1378 and 1379 works page by page);
- the article on the change of the town from Sasanian to Islamic times, ensani.ir/fa/article/551431; the Iran Gazetteer entry; the World Heritage file (whc.unesco.org/document/163865);
- the geographers of the 10th c. (Istakhri, Ibn Hawqal, Muqaddasi: gates, mosque, suburb, rivers, gardens) and Ibn al-Balkhi, from editions or translations;
- the mosque with its hall of pillars, the "governor's residence", the madrasa of the 10th c., the octagonal bath, the bath by the columns, the coins and the earthquake;
- any published reconstruction drawing of the Islamic town or of one of its buildings. None was found in a first quick search.
Write `places/bishapur/ISLAMIC-ERA.md`: which decade the state should show and why (the time from which the most is known, probably the 10th c.); a table
building | place | plan known? | height, roof, facing known? | source with page | grade A-D; the street lines and the dense quarters from the satellite picture with the share of the town they
cover; what of Shapur's town still stood then (temple, palace, columns: at which ground level, reused how); what is not known at all. Sources go into SOURCES.md.
End with one line, `ISLAMIC-ERA: GO` or `ISLAMIC-ERA: NOT ENOUGH`, by this measure: GO if at least the columns' quarter, the congregational mosque, the madrasa and one bath
have a plan of grade A or B, and their walls and roofs can be drawn from the remains or from dated buildings near by, so that the opening view rests on evidence
and not on invention. Say how much of the opening view (in per cent of what is seen) would be A-B, C, D.
On GO append a build plan of 3-5 passes to the document (the columns' quarter in the opening view first; ground ~2 m higher than in 270; plain houses by grid and rubble extent, marked assumed) and
the code changes the third state needs: bishapur.js and all gates treat `era` as today or complete (`whole`); list every place. Log the build passes as `QUEUE ADD: ...`.
Also look at whether a third state would slow the page: only the state shown may be fetched and built.

# Bishapur, part «tang-e-chogan», pass 1 of 5

Read ~/p/iran-scenes-work/brief-common.md, PLAN.md, PARTS.md, refs/INDEX.md and the end of PROGRESS.log (all in
~/p/iran-scenes-work/bishapur/). Rules: own files only (src/scenes/bishapur.js, src/scenes/bishapur/ and places/bishapur/); port 8166;
build with OUT=dist-bishapur BUILD_EXTRA=bishapur node tools/build.mjs bishapur; do NOT commit or push (the driver
pushes after this run, so the scene must work when you stop); stop your server at the end. Import only from three,
the published shared files (src/engine.js, src/sky.js, src/tex.js, src/lib/) and your own folder; never from another scene.
Log each step with the real time AS YOU GO to PROGRESS.log; first line `PART tang-e-chogan PASS 1`, last line DONE.

This run works on part «tang-e-chogan» only (see PARTS.md); leave the other parts as they are.

## Method
Pass 1: model this part properly from the photos and PLAN.md, replacing its blocking.
0. Outside review first: run `ERAS="today complete" CODEX_MODEL=gpt-6.3-astra NOWAIT=1 zsh tools/work/codex-review.sh bishapur` from the checkout in the
   background (it builds, shoots and asks Codex; several minutes; it writes places/bishapur/reviews/<date>-codex*.md, called CODEX.md below,
   and prints "bishapur reviewed: <file>" or "FAILED"); wait for it while you start on step 1. Read CODEX.md: take every
   finding about this part into step 3's list (log which you took, and why you set any aside); note findings about
   other parts in PROGRESS.log for their passes.
   If Codex is not available (FAILED, a usage-limit message, or no result within 10 minutes: then stop it), do not
   wait for it: review it yourself instead, as a strict outside reviewer would (owner, 22 Dec 2026). Shoot the whole
   scene day and night, desktop and phone, put each beside the closest photos, score realism and accuracy 0-10, and
   list the findings by part; write that to ~/p/iran-scenes-work/bishapur/SELF-REVIEW.md and use it as CODEX.md would
   be used. Then log the line `CODEX PENDING` in PROGRESS.log and write "Codex: unavailable" in this pass's CHANGELOG entry. A later pass whose Codex review works covers the
   earlier ones (it reviews the scene as it then stands): log `CODEX CAUGHT UP` there and take its findings about
   every part, not only this one.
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
     (date, what was added, what is still missing; reviewed by: Codex if it ran); new references as rows in
     places/bishapur/SOURCES.md when saved; new measurements in places/bishapur/NOTES.md; copy this brief to
     places/bishapur/briefs/<date>-task-tang-e-chogan-1.md. Never put photos in places/bishapur/refs/ into git.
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
- Codex only if it answers at once. If it is at its limit, note "Codex: unavailable" and do the strict review yourself; never wait.
- If places/bishapur/reviews/ holds a Codex review of the last 12 hours whose findings are still open, use it instead of a new one.
- The Mac is shared by many sessions and short of disk: one browser at a time, few builds; at the end delete the pictures, builds and
  temporary files you made yourself (never refs/, never other sessions' files).
- New on origin/main: explore solids (a8e5adf), update() gets the visitor's camera (934e6fc), hidden parts warmed ahead (5773dad); use them
  where they help (src/scenes/README.md, docs/GUIDE.md).

If ~/p/iran-scenes-work/bishapur/BRIEF-<part>.md exists for your part, read it first: it is the detailed task of that part.

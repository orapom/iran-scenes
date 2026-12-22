<!-- Brief from the work folder (persepolis-site/TASK-complete-apadana.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Persepolis: the COMPLETE state of the Apadana (orchestrator, 21 Dec 2026)

The owner's method: every part is built twice from ONE geometry, as built ("complete") and as it stands ("today"),
seen side by side; the part is finished only when both are right. The Apadana's "today" is live and must not change
(compare against the live site). Wiring is done: every part's build gets `env.era` ('today' | 'complete');
`?era=complete`, `?part=apadana-columns&era=complete`.

Same rules as TASK-part3-apadana-p5.md (but the gate worker is finished: nobody else edits Persepolis files now): port 8298; OUT=dist-apadana BUILD_EXTRA=persepolis-site; log to
PROGRESS-apadana.log AS YOU GO with real `date +%H:%M` (first line "COMPLETE APADANA", last DONE); do NOT commit;
stop your server; edit ONLY apadana*.js (new apadana-*.js welcome) and their metas in parts.js; no names of people or
companies in any repo file. Another worker is doing the terrace, stair and gate (terrace.js, stair.js, gate*.js,
ground.js, people.js, trees.js, lamps.js): do not touch those. Account: the second account.


## How
Intact element from measurements; today = intact minus the photographed damage (refactor so both come from the same
functions). References are LOOK ONLY (never copy geometry or images): excavation reports and their reconstruction
drawings, published reconstructions, https://persepolis.getty.edu/?locale=fa (view only), the 360 tour, photos of
intact Achaemenid work (Susa glazed bricks, the colour traces found on Persepolis reliefs). Record in PLAN.md what
each choice rests on and how sure it is.

## The complete Apadana
1. The hall: all 36 columns of the central hall and the 3x12 of the three porticoes at full height (~19-20 m to the
   top of the capital), whole composite capitals (bulls in the central hall and porticoes as the evidence shows),
   the cedar roof beams and the flat roof with its parapet; the four corner towers; the thick mud-brick walls on
   their stone footings, plastered and coloured; doorways and windows with their stone frames as found.
2. The stairways (east and north): every figure whole, edges crisp, faces and hands intact, the parapets complete;
   paint traces as the evidence suggests (restrained: do not repaint the reliefs like a cartoon; if the evidence is
   thin, keep stone colour with painted details only where traces were found).
3. Floor and platform: paved and whole, no modern shelter, rails or lamps; the platform edges crisp.
4. Light: day, and night lit by braziers/torches, warm and sparse.

## Check
Complete beside today from the same camera (cmp-era-apadana-*.jpg: from the default view, from the east court, inside
the hall, at the east stair), day and night, desktop and phone, explore walk through the hall in both states (no
stalls, the walls and columns stop you), frame time in both states (complete may cost up to 1.5 ms more), first load.
Today unchanged. Log the three weakest points. Last line DONE.

## Records (owner's standard, 22 Dec 2026; see "Standards for every place" in the repo's CLAUDE.md)
Keep, as you go, in work/persepolis-site/records-apadana.md so they can move into places/persepolis-site/:
every reference image you use (page URL, image URL, licence, date saved), each measurement with its source, and a
short changelog entry per change. If places/persepolis-site/ already exists in the repo when you start, write into its
NOTES.md, SOURCES.md and CHANGELOG.md directly instead. Never commit refs/ images.

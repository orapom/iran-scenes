<!-- Brief from the work folder (persepolis-site/TASK-complete-west.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis: the COMPLETE state of the west front, the Great Stairway and the Gate of All Nations (orchestrator, 21 Dec 2026)

The owner's method from now on: every part is built twice from ONE geometry, as built ("complete") and as it stands
("today"), so both can be seen side by side; a part is finished only when both are right; then the next part. The
"today" state is live and must not change (compare it against the live site before you finish).

Wiring (done by the orchestrator): persepolis-site.js declares `eras: ['today', 'complete']`; every part's build gets
`env.era` ('today' | 'complete'). The page's era switch («امروز | کامل») and `?era=complete` pick it; `?part=gate&era=complete`
shows one part alone.

Port 8297; OUT=dist-complete BUILD_EXTRA=persepolis-site; log to PROGRESS-complete.log AS YOU GO with real `date +%H:%M`
(first line "COMPLETE WEST", last DONE); do NOT commit; stop your server. No names of people or companies in any repo
file. Edit ONLY: terrace.js, stair.js, gate*.js, ground.js, people.js, trees.js, lamps.js (and new files
complete-*.js); their metas in parts.js. Do NOT touch apadana*.js, persepolis-site.js, frame.js (another worker is on
the Apadana). Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account
while the second account is full; proceed without asking.

## How
- Build the intact element from the measurements already in PLAN.md and the code; then today = intact minus the real,
  photographed damage (what today does now). Refactor so both states come from the same functions: no second model.
- References are LOOK ONLY (never copy their geometry or images): the excavation reports' reconstructions and
  drawings, published reconstruction drawings, the 360 tour https://www.panoman.ir/vt/shiraz/persepolis/index.html,
  the online reconstruction https://persepolis.getty.edu/?locale=fa (view only), photos of intact Achaemenid work
  (glazed bricks of Susa for colour). Record in PLAN.md what each complete-state choice rests on and how sure it is
  (measured / excavated trace / reconstruction by analogy). Where the evidence is thin, take the mainstream reading
  and say so.

## The complete state
1. Terrace wall: whole, crisp courses, the full crenellated parapet along the top (stepped merlons), no fallen blocks,
   no modern repairs, no modern rails, ramps, ticket area, lamp masts, boardwalks or visitors in modern dress.
2. Great Stairway: every step whole and sharp, full parapets with their merlons, no timber step covers.
3. Gate of All Nations: the full hall — mud-brick walls to the roof on their stone footings (plastered, coloured
   as the evidence suggests), the four columns with their complete capitals carrying the timber roof beams, the flat
   roof, the doors (timber leaves on their pivots), the bulls and man-bulls whole with the crowns, horns, ears and
   faces, the trilingual inscriptions crisp; the paved floor and benches.
4. Ground: the plain and the approach as they were (no modern road, car park, fences, trees planted later); people,
   if any, in period dress, simple, no faces.
5. Light: day and night (night lit by torches/braziers at the gate, warm, sparse; no floodlights).

## Check
For each of terrace, stair, gate: complete beside today from the same camera (cmp-era-<part>.jpg, day), the default
view in both states day and night, desktop and phone, explore walk through the gate in both states; frame time in both
(complete may cost up to 1 ms more); first load. Today must be unchanged (compare to the live page). Log the three
weakest points. Last line DONE.

# Task 2: the living city, about 2500 BC (era `complete`), the finds, and the map

**Read `briefs/2026-12-23-1b-new-reports.md` first: the excavation reports arrived after this brief was written. It wins where they differ.**
**Then read `PARTS.md`: the list of everything really there. All of it goes into `sitemap.js`, `built: true` only for what is really built. Tick its State column as you build; large missing parts come before polish.**

## How to run this task (added 04:50, wins over the text below)
`today` is live. `complete` is hidden (`eras: ['today']`) and its code was not run since dig/field.js was rewritten: make it run first.
Work in stages. After each stage the scene must build and be worth publishing; write "STAGE n READY" with what to look at in PROGRESS.md.
- **This run is stages 1-3 only**: (1) the known buildings whole, roofed and furnished, with Building 33 and the Central Quarters compound, which belong
  exactly to this date; (2) the land of that time with the lake inside the city; (3) the rest of the city in blocks of houses. Bring sitemap.js and
  the README table "Known / inferred" up to date for what you build. Then set `eras: ['today','complete']`.
- The next run does life, finds, night and craft work in full: leave clean places for them, do not start them.
- `today` must not change, in looks or speed. Compare its set view before and after.
- Budget: `complete` must keep to 6 ms GPU at 2560x1600 in the set view, and start-up under 1.5 s on a quiet machine: instancing, merged blocks,
  houses furnished only when the visitor comes near. The machine is busy: read the least GPU time, and the load beside it.
- Mud-brick edges are straight and slightly worn: no melted ridges, no tall rounded lumps. The town must read as houses with doors, roofs and
  lanes. Compare with cq-04 (the published compound reconstruction) in the parent folder's rp/, and with photos of living Sistan mud villages, used
  only for how plaster, roof edges and pole ends look.
- Never stop programs by name (no pkill, no killall): only the process ids you started. Do not commit or push. Serve on port 8430.

Same rules, material and commands as briefs/2026-12-23-1-land-and-today.md: read it, then PLAN.md, NOTES.md, README.md and PROGRESS.md for what
exists. Look in the parent folder's pdf/ for new excavation reports first; if there are any, read their plans and correct NOTES.md and the plan
files before building on them. Do not commit or push.

## Build, in this order, looking at your pictures after each
1. **The known buildings, whole**, raised from the same plan files as `today`: mud brick (40x20x10 cm; Burnt Building 50x20x12 cm) under mud
   plaster, flat roofs of poplar or tamarisk poles, reed mats and mud, roof edges, low doors with wooden lintels and thresholds, the real stairs to
   the roofs. Inside every room: beaten floors, plastered walls, square and round hearths where the plans show them, grain bins, querns, jars,
   mats, low light from door and small openings. Building 20 white and red inside with its two great hearths; Area 26's lane with half-columns;
   Building 1 with its store rooms, sealed doors and the great stair. Wall heights and roofs are inferred: keep them in one file with the reason.
2. **The rest of the city** (about 80 ha): blocks of inferred courtyard houses made from the types of the excavated ones, parted by narrow lanes,
   on the true mound relief; full detail near the visitor, light far away; never identical, evenly spaced boxes. No wall round the city unless a source
   you read gives one. Craftsmen's quarter in the north-west: stone and bead cutting (lapis, turquoise, carnelian, alabaster), pottery kiln, weaving.
   Cemetery: open ground with graves being dug and closed, no monuments.
3. **The land of that time**: the river arm (Rud-e Biyaban), marsh with reeds and tamarisk, fields of wheat, poplars and date palms, the lake far off.
   State what its place and size rest on; what is not known is inferred and listed.
4. **Life**: people from src/lib/people.js. If its wardrobes do not suit the Bronze Age, make the clothes inside this scene's folder by options, and
   write the wish for the shared library in PROGRESS.md; do not edit src/lib. Humped cattle, goats, sheep, dogs, donkeys only if a source has them;
   birds from src/lib/birds.js; goods, smoke, tools. No horses, no camels unless sourced, no wheels unless sourced. No writing except as found.
5. **The finds**, each its own file in finds/, near true size and with its real grave or room, date and a doubt where there is one: goat goblet (five
   drawings in order), artificial eye, twenty-square game with 27 pieces and 4 dice, painted jars and bowls, beads, seals, figurines. Where a grave good
   is older than 2500 BC, do not put it into a living house as if new: say in README where it stands and why. `today` shows them in the museum
   building or not at all, never lying in the trenches.
6. **Night**: hearths, oil lamps, moonlight, no modern light in `complete`; `today` dark, with the road and the museum far away.
7. **sitemap.js**: every area of both eras with fa/en names, sources and true `built` flags; later-dated and inferred buildings say so in their name or kind.

README: a table "Known / inferred" for the era `complete`. Check: both eras, day and night, desktop and phone, switching era while walking, walking
through ten houses and up two stairs, `tools/check-era-switch.mjs`, `tools/check-freeze.mjs`, `tools/check-places.mjs shahr-e-sukhteh`, console clean,
frame time in five places. At most three test browsers run over all sessions: a launch may wait, let it. Log as before; last line DONE or BLOCKED.

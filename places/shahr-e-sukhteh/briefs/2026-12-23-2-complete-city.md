# Task 2: the living city, about 2500 BC (era `complete`), the finds, and the map

**Read `briefs/2026-12-23-1b-new-reports.md` first: the excavation reports arrived after this brief was written. It wins where they differ.**
**Then read `PARTS.md`: the list of everything really there. All of it goes into `sitemap.js`, `built: true` only for what is really built. Tick its State column as you build; large missing parts come before polish.**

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

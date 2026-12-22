# Section: shell. Read 2026-12-22-whole-common.md first. You go first; seven other workers wait for you.
1. PLAN. Make the measured plan of the whole complex: .work/osm-draft.js (OpenStreetMap, lat/lon; made with
   tools/sitemap-from-osm.mjs, cache in .work/osm/) gives outlines; find published plans, aerial and satellite views and
   published dimensions, and check every courtyard and hall name against two sources (Persian sources are best: names
   have changed over time). Write src/scenes/imam-reza-shrine/PLAN.md (frame, outlines, measurements with grades,
   heights, floor levels, which section owns what, joins between sections with exact coordinates and door openings) and
   plan.js (the same as data). Units metres, y up, -z true north, +x east; origin at the tomb chamber's centre on the
   courtyard paving. Buildings are not square to north: give each courtyard its own axes and helpers.
2. SCENE. Rewrite src/scenes/imam-reza-shrine.js as a thin assembler. sections.js: each section's index.js exports
   build(env) returning { group, ground, solids, levels, update, applyColors } as in masjid-al-haram/sections.js (read
   src/scenes/masjid-al-haram/sections.js); create the seven folders, each with an index.js that draws a clean, correctly
   placed and sized massing of its buildings (domes, minarets, iwan openings, walls, paving), so the whole complex
   already reads right from the air and on foot. The section workers replace it.
   Opening view: the classic one, from the north of Enghelab courtyard toward the gold iwan and dome; explore walks,
   climbs, flies, goes inside; floors via levels. Add the debug camera `?cam=x,y,z,tx,ty,tz` (scene metres).
3. MAP. src/scenes/imam-reza-shrine/sitemap.js per src/lib/sitemap/README.md: every courtyard, portico, hall, gate, museum,
   street, floor by floor (underground halls too), fa + en names, `built` flags, `goto` for each; hook it to the scene.
4. Check: walk from a street gate through a courtyard into the tomb; fly over; day and night; desktop and phone;
   console clean; frame time. Update places/imam-reza-shrine/README.md and NOTES.md, and add the CHANGELOG entry.
End with `PASS 0 DONE`. In later passes you integrate: act on every open `NEEDS:` line in the other progress logs, fix the joins
between sections, the opening view, map flags and gotos, explore bounds, frame time and start-up; merge new facts into
NOTES.md; keep the CHANGELOG. In pass 4 delete the retired scene's files that nothing imports.

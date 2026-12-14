Work in the repo ~/w/iran-scenes (read CLAUDE.md, README.md and src/scenes/README.md first, then study the three
built scenes: src/scenes/damavand*, persepolis*, masuleh*).

Goal: build every place in src/places.js that is not `built: true` yet, three at a time, until all 31 are done.
Pick the next three not built (vary them: one landscape, one monument, one town or water scene when you can).

For each batch:
1. Start three subagents in parallel, one per place. Give each the full brief: the place's entry from src/places.js,
   its Wikimedia Commons category (https://commons.wikimedia.org/wiki/Category:<ref>) to study real photos of (look,
   never ship), the scene contract in src/scenes/README.md, the rules in CLAUDE.md, and the quality bar below. Each
   writes only src/scenes/<id>.js and src/scenes/<id>/, previews with `node tools/build.mjs <id>` +
   `node tools/serve.mjs <its own port>` in its own browser tab, and reports the frame cost and day and night
   screenshots.
2. Quality bar: as detailed and real-looking as possible from the one fixed view: true proportions and layout of the
   real place, procedural PBR textures (albedo, normal, roughness) with weathering, haze and aerial perspective,
   dense instanced vegetation that moves in the wind, water that reflects, and a night that looks like that place at
   night (its real lighting, lit windows, moonlight). Frame < 6 ms at 2560×1600 on an M3 Pro, start-up < 1.5 s.
   Keep what people should notice clear of the moon (centred, a quarter of the way down the screen).
3. When all three are back: look at their screenshots yourself against the reference photos and send each back for
   another pass until it really looks like the place. Then add them to LOADERS in src/view.js, set `built: true` in
   src/places.js, update the README table, run `npm run build`, check the map and every new page in the browser
   (day, night, desktop, phone, no console errors).
4. Commit (the clone's anonymous identity, no names of people or companies) and push to main; check the live page at
   https://orapom.github.io/iran-scenes/<id>/ loads after the Pages workflow finishes.
Then start the next batch. Keep going until every province is built or you run out of usage; commit after each
batch so nothing is lost.

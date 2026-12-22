# Notes: measured facts and proportions

Each fact with its source. The ship is imaginary: the figures describe the ship type (taken from public data and
measured on reference photos `wiki-7` side view, `twz-2` and `twz-9` from above, `owner-3`), never one real ship.
No inscriptions, numbers or markings anywhere, by rule.

| Fact | Value | Source |
|---|---|---|
| Length overall / waterline | 337 m / ~317 m | public figure of the type; build log 2026-12-16 (pass 1), `hull.js` |
| Flight deck width | 78 m (scene 78.5 m) | public figure; build logs 2026-12-16 (passes 1 and 4) |
| Beam at waterline | 41 m | public figure; build log 2026-12-16 (pass 1) |
| Draft | ~12 m | build log 2026-12-16 (pass 1), approximate |
| Deck height | ~20 m above the load waterline (~120 px at 5.3 px/m); 31.5 m above the keel | build log 2026-12-16 (pass 1): measured from photo `wiki-7` |
| Displacement | ~100,000 t full load | public figure; brief `briefs/2026-12-20-task.md` |
| Bow front edge | ~33 m wide (scene 31.5 m) | build log 2026-12-16 (pass 4): estimated from photo `twz-9` against the deck width |
| Angled deck | 9° | build logs 2026-12-16 (passes 1 and 4) |
| Port-side step | at ~58% of the length (scene 195–210 m from the stern) | build log 2026-12-16 (pass 4): measured |
| Island | ~20 × 10 m; bridge roof ~21 m, radar house ~27 m, dome ~42 m, pole tip ~47 m above the deck | build log 2026-12-16 (pass 4), heavy round 1 log 2026-12-20, `island.js`: measured from photos (pass 1's 52–55 m mast was revised) |
| Island centre | ~74 m from the stern (22% of the length) | build logs 2026-12-16 (passes 1 and 4): measured |
| Lifts | three, 26 × 16 m: two starboard (~101 and ~158 m from the stern), one port (~125 m, estimated) | build log 2026-12-16 (pass 1) |
| Catapults / arresting wires / propellers / rudders | 4 / 3 / 4 (five skewed blades, ~6.6 m) / 2; bulbous bow | public data; build log 2026-12-16 (pass 1), `hull.js` |
| Round-down overhang | ~7 m over the transom | build log 2026-12-16 (pass 2), estimate |
| Final pose | trim 6.4° bow-up, list 9° to port, sea crossing the deck's centre line 128 m from the transom | `src/scenes/carrier-wreck.js` (`POSE`), pass 6 log (`briefs/2026-12-16-progress-pass7.md`) |
| Pose checks | bow deck 23.7 m above the sea, stern deck −14.5 m, island foot −2.1 m; bulb top 2.2 m below mean sea level, ≥ 1.5 m under in the worst wave | pass 6 log 2026-12-16: computed |
| Fighter | 18.3 m long, 13.6 m span, 9.9 m folded | public figures; `aircraft.js` |
| Radar plane | 17.6 m long, 24.6 m span, 7.3 m radar disc | public figures; `aircraft.js` |
| Parked rows pitch | 10–10.5 m | heavy round 1 log 2026-12-20 |
| Lenj | ~22 m long, ~2 km off | `lenj.js` |
| Sea depth | ~3 km | code comment in `water.js`, source not recorded |
| Location | 23.45 N, 59.85 E, ~500 km from the Strait of Hormuz | `src/places.js`; brief (chosen for the imaginary event) |
| Sky colours (day) | top `#2f68b4`, mid `#6f9dd0`, horizon `#b9cde0` | `src/scenes/carrier-wreck.js` (code) |
| Water colour | day `#0d4e7e`, night `#03101b` | `src/scenes/carrier-wreck.js` (code) |

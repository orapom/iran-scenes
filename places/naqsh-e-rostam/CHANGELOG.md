# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still at bearing 214, 38 up.
- The scene opens on 1 November at 13:30, when the real sun stands just there. The sky's compass was half a turn off (the view looks north-north-west, not south): put right; the sun is drawn at its true place behind the eye (`exact: 'sun'`).
- In the morning the cliff stands in full sun, in the late afternoon it falls into its own shade. In 400 BC a night without a moon keeps most of its soft light. Baked and left: the floodlights' pools.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: pass 8, the two fire altars
- **Changed:** the pair of rock-cut altars on their ledge at the hill's west foot, with steps you can climb; the cliff's west
  end now sinks into the slope and the ground runs on past it; the old wall's line added to the site map (unbuilt); the
  Ka'ba's two hidden faces are made after the scene has opened, for a shorter start.
- **Reviewed by:** Codex: unavailable (usage limit); the next pass must try again. Own check against `web_Persepolis-Naqsh-e-Rostam-Sassanian-fire-altars-tb0506181674` and the report.
- **Left:** see "Known gaps" in README.md. Next: the cistern, the Sasanian wall, the Elamite relief, finer reliefs.

## 2026-12-22: pass 7, walkable, with the insides of the tombs and the Ka'ba
- **Changed:** explore mode over the whole site (plaza, banks, hill, west crag, down the new stair into the pit); the four
  tombs' vestibules, vaults, cists and lids and the Ka'ba's chamber from the report's measurements, lit from the door by
  day and faintly by the floods at night, by a lamp in the 400 BC view; today's openings are real holes; the site map with
  every floor and the unbuilt parts marked. The rock behind the crest evened out for the view from the air.
- **Reviewed by:** Codex: unavailable (usage limit); the next pass must try again. Own check against plates 37-39, 47, 54, 62,
  walking with the keys (pit stair, cliff, porch, vault, hill).
- **Left:** see "Known gaps" in README.md.

## 2026-12-22: pass 6, the true plan of the cliff
- **Changed:** the cliff rebuilt along its real plan (`path.js`: foot curve from the report's bearings, the map and the
  photos): Xerxes' tomb now on the spur that projects at the inner corner, the west crag with Ardashir I's and Bahram
  II's reliefs, the grassy cone between them, the hill behind the crest and the ranges from elevation data (SRTM). The
  rock is broken into angular blocks and pillars with cracks instead of melted folds; every tomb and panel is cut with a
  sharp edge straight through it. The joust under Darius II's tomb added; the invented second register under Artaxerxes I
  removed; panels at the report's sizes and places. The plaza pale gravel with the grass strip at the rock's foot, the
  paved terrace with its shade roofs, dry grass on the banks. Visitors from the shared people library. Ka'ba windows as
  grey stone frames with a sunk back. Night floods re-aimed and halved, the foot in shadow. Files split, each with `meta`.
- **Reviewed by:** Codex: unavailable (usage limit); the next pass must try again. Own comparison with `cm_pan2`,
  `cm_pan5`, `web_48098749143`, `web_3001119`.
- **Left:** see "Known gaps" in README.md.

## 2026-12-22: place folder
- **Changed:** places/naqsh-e-rostam/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** everything under "Known gaps" in README.md. No scene files have uncommitted changes; the working copy of
  `src/places.js` (edited by other work) has lost `built: true` on this place's line, which HEAD still has.

## 2026-12-20: pass 5, a taller Ka'ba-ye Zartosht and dry orange-brown ground (c564282)
- **Changed:** the Ka'ba rebuilt as a 12.5 m tower on a 1.62 m three-step base (14.12 m) on its 7.3 m square, pit floor
  3.0 m down, turned 15° off face-on, windows re-set, door sill at 6 m, 30-step stair as solid blocks (top 4 gone today).
  Measured in the frame before (0.96:1) and after (1.11:1, main face 1.5:1). Ground: one dry orange-brown earth, paler
  plaza, gravel walks; a gravel-texture bug fixed (the base albedo line sat inside a comment, which made the "ripples").
  Brief: `briefs/2026-12-20-task.md` (round 3, 20:55); log `briefs/2026-12-20-progress.md`.
- **Reviewed by:** orchestrator (brief round 3, 20:55: the Ka'ba was still a low cube). No outside review after this pass.
- **Left:** the Ka'ba still reads near-square from 135 m; blind windows read as small holes; stair out of sight; terrace
  walk barely shows; complete night 12.1 ms in a single run, over budget.

## 2026-12-20: pass 4, round 2 of the rebuild (in 4a62684)
- **Changed:** Ka'ba windows in black limestone, stair 19 broken steps, pit railing; twice the varnish streaks and an
  orange-brown lower 30 m on the cliff; plaza grey-beige, slope orange-brown; tombs ×1.05 with the portico back wall in
  deep shade; low grey-green shrubs. Log `briefs/2026-12-20-progress-r4.md`.
- **Reviewed by:** orchestrator (brief round 2, 20:25, from its day frame); Codex `reviews/2026-12-20-codex-5.md`
  (20:32: realism 5, accuracy 5).
- **Left:** the Ka'ba kept at survey size and still near-square in frame (fixed in pass 5); phone view leaves the Ka'ba
  out; tufts read as dots in rows; hard dark bands at night under the bedding lips.

## 2026-12-20: pass 3, owner rebuild (4a62684)
- **Changed:** after the owner's "differs a lot, everything about it": the cliff rewritten as one continuous leaning
  wall in honey-ochre with varnish streaks, bedding and a broken crest levelled to 52–58 m; Xerxes on the lower return;
  facades and reliefs tinted to the rock; orange-brown slope, gravel plaza and walks, wire fence; the camera moved to the
  entrance terrace (18, 11.5, 182) so all four tombs and the Ka'ba show; night floods baked per vertex (12.3 → about
  10 ms); shrub blobs removed; reference list and notes written. Commit 4a62684 (with pass 4) also set `built: true` in
  `src/places.js`. Log `briefs/2026-12-20-progress-r3.md`.
- **Reviewed by:** owner and orchestrator (brief section "OWNER 20 Dec 15:45", from three contact sheets); Codex
  `reviews/2026-12-20-codex-4.md` (20:20: realism 5, accuracy 6; says the second joust tier under Artaxerxes I is
  invented).
- **Left:** heightfield cliff with no overhangs; portico recesses lit too evenly; Ka'ba close to cubic; people simple;
  dark bands at night.

## 2026-12-20: pass 2, fix round after the outside review (d37363e)
- **Changed:** the cliff rebuilt from 10 photographed rock masses with the deep cleft and the diagonal fracture; each tomb
  on its own cut depth with a broken rim; Shapur I's triumph recarved at the photographed scale and moved to x 27.5;
  Ka'ba windows as stepped stone-backed recesses; night a continuous amber wash; foreground a dusty mound with a path;
  complete-era wall moved onto the report's Wall III line with square towers; phone framing tightened. First commit of
  all nine files. Log `briefs/2026-12-20-progress-r2.md`.
- **Reviewed by:** Codex `reviews/2026-12-20-codex-codex.md` and `reviews/2026-12-20-codex-2.md` (14:59, the eight
  points fixed in this pass); Codex `reviews/2026-12-20-codex-3.md` (15:30, after the commit: realism 5, accuracy 5.5).
- **Left:** soft cliff skin; simplified Sasanian figures; pit grade hardly visible; the complete wall reads as a band
  across the foreground; night over 10 ms under load.

## 2026-12-20: pass 1, new place (not committed on its own)
- **Changed:** 140 reference photos collected (134 not from Commons) plus the excavation report; heightfield cliff, four
  tombs from one carved field at the fig. 32 sizes, seven Sasanian panels, Ka'ba and pit, plaza, people, signs, awnings,
  scaffold; both eras (complete: 400 BC, mud wall, camp fire, torches); shape, parts, texture and light passes; start-up
  cut by blurring only above 4 px (tomb field 695 → 140 ms); 0.99M triangles. Brief `briefs/2026-12-20-task.md`; log
  `briefs/2026-12-20-progress-r1.md`.
- **Reviewed by:** Codex `reviews/2026-12-20-codex.md` (14:48: realism 4, accuracy 5).
- **Left:** draped cliff skin, rounded crest, tiling gravel, low day contrast, plain people.

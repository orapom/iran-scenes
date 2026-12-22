# imam-ali-shrine, stage 1 (22 Dec 2026): sources, the whole-site plan, and the shrine's first walkable build

Read docs/GUIDE.md (all of it), CLAUDE.md and tools/work/brief-common.md first and follow them exactly; where they
disagree, CLAUDE.md wins. You build **imam-ali-shrine** (Imam Ali Shrine, Najaf, Iraq) in this clone.
Your id: imam-ali-shrine; port 8225 (check it is free); build folder dist-imam-ali-shrine; tmux names `ali-*`, never
`isc-*`. Your files: src/scenes/imam-ali-shrine.js, src/scenes/imam-ali-shrine/, places/imam-ali-shrine/, .work/imam-ali-shrine/.
Build: `OUT=dist-imam-ali-shrine BUILD_EXTRA=imam-ali-shrine node tools/build.mjs imam-ali-shrine`. The loader and the
places.js entry already exist; do not edit src/view.js or src/places.js. Never git pull/merge/reset/checkout/stash in
this clone. Do not commit; the orchestrator session «نجف» reviews and publishes (list the files you changed at the end).
Codex review: nothing to review yet (placeholder); write "Codex: nothing to review (first build)" in the CHANGELOG.

## The goal (owner's words, this session)
"Imam Ali shrine fully explorable and accurate in size and place and textures and ratio and colors and everything,
interior and exterior." The whole place at true scale, the way persepolis-site is built; opening on the classic photo
view; walkable and flyable (explore mode); day and night under the real Najaf sky. Holy place: exact and respectful;
visitors small and modest from src/lib/people.js (palette `shrine`; Iraqi/Iranian pilgrims: black abaya/chador for
women, dishdasha and keffiyeh or shirts for men); no holy person ever depicted; no portraits, banners or political
signs; inscriptions only verified text (source in NOTES.md), else plain bands.

## What to do, in order (log each step in places/imam-ali-shrine/briefs/PROGRESS.md, `date +%H:%M`, last line DONE)

### 1. Sources (at least 60 references, at least half not from Commons; SOURCES.md row written when each is saved)
- Classic views: the gold iwan (Iwan al-Dhahab) with the two gold minarets and the gold dome from the main courtyard,
  day and night; aerial/drone views of the whole complex; each of the courtyard's four sides and its gates (Bab
  al-Dhahab / clock gate with its clock tower, Bab al-Qibla, Bab al-Tusi, Bab Muslim ibn Aqil and the others);
  the two-storey tiled arcades and their rooms; the riwaqs (porticoes) around the tomb chamber; the tomb chamber
  interior (mirror mosaic walls and dome, chandeliers, the silver and gold zarih/darih), interior ceilings and
  muqarnas; floors (marble patterns), doors (silver/gold-plated), tile panels close up; night lighting.
- Plans: a measured plan of the shrine (published architectural surveys, papers, theses, the shrine's own site,
  Persian and Arabic sources: «نقشه حرم امام علی», «مخطط الحرم العلوي»), satellite imagery with a metre grid for the
  outer courtyard and the new Sahn Fatimah expansion (note what exists today and what is under construction).
- Search in English, Persian and Arabic: «حرم امام علی نجف», «ایوان طلا نجف», «الحرم العلوي الشريف», «الصحن الحيدري»,
  «الروضة الحيدرية», «ضريح الإمام علي», "Imam Ali shrine Najaf interior", "Najaf shrine aerial", "Najaf shrine night".
- Elevation: Najaf is flat; still name the dataset you use for ground heights (SRTM 1").

### 2. The plan (src/scenes/imam-ali-shrine/PLAN.md + NOTES.md), before any modelling
Follow GUIDE chapter 4 exactly: the frame (+x east, +y up, −z north, origin at the centre of the tomb chamber, datum
the courtyard floor), the shrine's real rotation from north measured from satellite, the outline of every part with
coordinates, at least 25 measured items with grades A–D (courtyard inner size, arcade bay width/height/count per side,
storey heights, iwan width/height/depth, muqarnas tiers (nine), dome drum and dome heights and diameter (dome 42 m
reported), minaret height (38 m reported), positions and balconies, clock tower height, riwaq depths, tomb chamber
size, zarih size, gate sizes), the full parts list (each a file with `meta`, GUIDE chapter 5), where visitors walk,
and the viewpoint solved from the best photo.

### 3. Build: the monument first, inside and out (GUIDE chapters 5–10)
One thing per file, each with `meta` + `build(ctx)` that works alone (seen in /parts/); a parts registry
(src/scenes/imam-ali-shrine/parts.js with buildParts()) as persepolis-site does; `explore` returned from build().
In this stage, at least, and in this order, each checked day/night, desktop/phone, console clean, in budget:
1. Ground, the courtyard floor (real marble pattern) and the courtyard's four two-storey tiled arcades at their true
   plan, with every bay, room opening, gate and the clock tower; the rooms behind the arches enterable.
2. The shrine building: the gold iwan with its nine-tier gold muqarnas hood, the two gold minarets with their
   balconies, the drum and gold dome, the tiled outer walls, the riwaqs around the tomb chamber.
3. Inside: the riwaqs and the tomb chamber with mirror mosaic walls and dome interior, the zarih (an enclosure of
   silver/gold grille; build it from photos, no invented text), chandeliers, carpets, doors; real interior lighting.
4. Then, if time allows: lamps, pigeons (src/lib/birds.js preset), visitors (src/lib/people.js).

### Tools: which for what (repo practice so far; GUIDE chapter 6)
- Plain three.js: layout, arcades (instanced bays), walls, floors, stairs, the dome and drum (lathe from a measured
  profile), minaret shafts, the zarih grille (instanced), lamps, explore ground/solids.
- Sculta (`sculta`, see src/scenes/imam-reza-shrine/sculta/: node generator → .sculta → GLB → convert.mjs → lazily
  imported mesh module): the muqarnas hood of the gold iwan, interior muqarnas and vault cells, minaret balcony
  corbels, mouldings. Overlap touching solids ~3 cm; the 2048-call cap means the maths lives in the node generator.
- MaterialCraft (MCP tools `mcp__materialcraft__*`): the PBR materials: gilded copper plate (with its seams and
  rivet rows, as on the photos), haft-rang and mosaic tile panels, marble, mirror mosaic (faceted normal map),
  brick/plaster. Procedural only, never from a photo; export 2048 (1024 for phones) WebP under
  site/textures/imam-ali-shrine/, under 1.5 MB total; keep the package as the generator.
- Blender (`blender -b -P`, see src/scenes/tomb-of-ferdowsi/blender/): only for organic or carved things code cannot
  do (baked normal/AO for deep relief, LODs). Probably not needed in this stage.
- Reuse first: look at src/scenes/imam-reza-shrine/ (gold, gold-plate, iwan-kit, dome, minaret, arcade, lamps,
  sculta hood). What both shrines need (gold plate, tile panels, arcades, muqarnas generator, lamps) should become a
  shared library under src/lib/ (e.g. src/lib/shrine/) with a README, backward compatible, never copied into your
  scene; but do NOT edit files under src/scenes/imam-reza-shrine/ (another scene) — copy nothing from it, write the
  library and note in your log which Imam Reza parts could switch to it later. If you add or change anything under
  src/lib/, list it separately in your final message: it is published as its own commit first. src/lib/people is
  being extended right now by the Masjid al-Haram session (outfits, palettes, orbit): only use it, do not edit it.

### 4. Check, compare, record
Shoot with tools/work/shot.mjs (day, night, desktop, phone, and `&explore=1` views inside the courtyard, inside the
riwaq and the tomb chamber). Put each beside the best photo from the same spot; log the 10 biggest differences, fix
them in order (GUIDE chapter 12). Then fill places/imam-ali-shrine/ (README "How it is built" part → file, day/night,
known gaps, frame time; CHANGELOG entry; NOTES; SOURCES) and run `node tools/check-places.mjs imam-ali-shrine`.
Final message: what is built, what is still missing (a list for stage 2), the files changed (scene / places / src/lib
/ site/textures separately), frame ms and start-up ms.

## Lessons from the persepolis-site session (added 22 Dec 2026; read again before building)
- Measure the plan first (plans, satellite turned to the shrine's axis, published sizes) into PLAN.md/NOTES.md with
  source and grade per number, before any geometry. Fix proportions and colour before detail.
- Compare only from the photo's own standpoint (solve the camera); a different camera fakes "errors".
- Sculta for hard-edged CSG (arches cut into walls, muqarnas cells as boolean-cut blocks, minaret profiles, bevels);
  its auto UVs do not suit tile and brick: keep your own UV mapping and shaders for tile panels.
- Organic or repeated-with-variation things: code (SDF / marching cubes in Web Workers, see
  src/scenes/persepolis-site/gate-sculpt.js), fine near meshes only within a few metres, coarse farther.
- Decide early how gold and mirror work reflect within the ~6 ms budget: one environment map baked per room/court
  (PMREM from a cube camera once, at load), not live reflections; this drives the whole interior.
- LOD: avoid colour bands at the near/mid switch and late pop-in; preload what the opening view needs.
- Explore: walls must be in solids; watch frame time on stairs.
- zsh: never pass `=name` as an argument (e.g. `tmux -t =name`): it is command expansion and silently kills a script.

## Tools per thing, from the project orchestrator (added 22 Dec 2026; this refines "Tools" above)
- Gold dome: code (lathe from the measured profile) + gold-plate material (plates with seams, slight hammered normal,
  strong sky reflection from the env map). Start from src/scenes/imam-reza-shrine/gold.js + gold-plate.js.
- Gold muqarnas and iwan hoods: Sculta (cells from a generator, measured tiers, AO baked), gold material on top;
  start from imam-reza-shrine/iwan-kit.js + sculta/.
- Tile panels (haft-rang, mo'araq): procedural in code (as imam-reza-shrine/tex.js, paint.js), or MaterialCraft for the
  glaze/craquelure base; real geometric/arabesque patterns; inscriptions only real and sourced (texts.js + fonts.js
  show how text is rendered).
- Mirror work (aina-kari): code: instanced small facets on the Sculta/code muqarnas and vault surfaces, env-mapped,
  with a lighter LOD from afar.
- Zarih (tomb enclosure), chandeliers, sculpted ornament: Blender (headless script, see tomb-of-ferdowsi/blender/,
  bake to a light mesh + normal/AO, LODs).
- Night: lamps.js, lantern.js, floodlights.js; carpets.js; pigeons via src/lib/birds.js; visitors via src/lib/people.js.
- Shared library: lift the generic pieces (gold plate, tile panels, muqarnas kit, lamps, inscription text, carpets)
  into src/lib/shrine/ with a README and a dated line, written so the Imam Reza Shrine could use them with no change in
  look. In this stage do not edit src/scenes/imam-reza-shrine/ itself; the orchestrator switches it over afterwards and
  checks it day and night. List every src/lib/ file in your final message.

## Read Imam Reza from origin/main (added 22 Dec 2026)
The working tree's src/scenes/imam-reza-shrine/ may lag origin/main (the live version is the part-viewer split,
fafe947: 19 one-file parts + context.js). Read it from a detached worktree:
`git worktree add --detach .work/ali-irs origin/main` (remove it when done with `git worktree remove .work/ali-irs`),
and write src/lib/shrine/ against that version. Nobody else touches imam-reza-shrine meanwhile.

## A site map in every scene (owner's rule, CLAUDE.md b734631; added 22 Dec 2026)
Every scene gets a geographically accurate map of the whole place, inside and out, floor by floor. The shared map UI
(src/lib/sitemap/, view.explore.goto(), tools/sitemap-from-osm.mjs) is being built by another session: do NOT build
your own map UI. Plan the data from the start: in PLAN.md keep every area as a polygon in the scene frame with its
floor (sahn, the four arcades and their upper floor, riwaqs, haram, iwans, minarets, gates, clock tower, Sahn Fatimah
and the other surrounding courts), built true/false. src/scenes/imam-ali-shrine/sitemap.js is written once the
library is published (the orchestrator will say).

## People library and the walking eye (added 22 Dec 2026)
- src/lib/people is live on origin/main as 0c0f18f (outfits `ihram`, `thobe`, palette `haram`, option `orbit`); read
  origin/main's src/lib/people/README.md. For Najaf use the `shrine` palette (no ihram).
- In explore mode a scene's update() receives the set-view camera, not the walking eye: read the eye in an
  onBeforeRender hook (one frame late) for anything that follows the visitor (LOD, interior loading, near crowds);
  see src/scenes/masjid-al-haram/ on origin/main for the pattern.

## From the Blender/Sculta tool trial (tomb-of-ferdowsi; added 22 Dec 2026)
- Muqarnas, the iwan hood and the ribbed dome: Sculta (src/scenes/imam-reza-shrine/sculta/: gen-hood.mjs → hood.sculta
  → `sculta eval --scene -o hood.glb` → convert.mjs bakes per-vertex AO into a lazy mesh.js; load.js unpacks it).
  Rule-made hard-edged repetition suits it better than Blender.
- Blender only for organic/sculpted shapes (zarih ornament, chandeliers if needed): statue.py's pipeline (remesh →
  numpy sculpt → decimate LODs → Cycles bake → GLB) takes ~30 min a full run: iterate in its fast mode. Pitfalls:
  quadriflow hangs headless; unwrap a smoothed twin and copy the UVs (smart-project on a noisy mesh gives confetti);
  bake AO into the high mesh's vertex colours with the low mesh hidden from rays, then bake EMIT.
- Tiles, gold, mirror mosaic are textures/shaders: MaterialCraft (tile_generator: pattern 2 = square, 1 = image input
  gives black; gradient_map; hbao → normal and AO) or canvas code. Mirror mosaic needs an env-reflective facet shader
  more than geometry.

## Resume notes from the reviewing session (22 Dec 2026, 03:22): read before continuing
- Continue from the "STOPPED" list in PROGRESS.md. Read again the sections above from "Lessons from the persepolis-site
  session" on: they were added after you started.
- First get the scene to build and shoot it with what exists; then the tomb chamber and zarih; then PLAN.md.
- The site-map library is now live on origin/main (65e8b10, src/lib/sitemap/, README there): write
  src/scenes/imam-ali-shrine/sitemap.js, `built` true only for what is really built.
- The muqarnas hood was made in code, not Sculta: compare it close up with the photos of the gold iwan. If the cells do
  not match (nine tiers, depth, sharp edges), rebuild it with Sculta as the brief says.
- Site map, exactly: read src/lib/sitemap/README.md and the example src/scenes/falak-ol-aflak/sitemap.js on origin/main
  (`git show origin/main:<path>` or a detached worktree; never git pull here). Write
  src/scenes/imam-ali-shrine/sitemap.js and add `sitemap: () => import('./imam-ali-shrine/sitemap.js')` to the scene's
  default export. A draft from OpenStreetMap: tools/sitemap-from-osm.mjs. Every court, hall and floor goes on it.

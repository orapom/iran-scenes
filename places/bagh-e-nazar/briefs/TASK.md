# Task: build the first version of `bagh-e-nazar` (Nazar Garden, Kazerun)

Read first: CLAUDE.md, docs/GUIDE.md chapters 4, 5, 8-11, tools/work/brief-common.md, src/scenes/README.md,
places/bagh-e-nazar/NOTES.md (plan, sizes, evidence: the truth for this scene) and SOURCES.md. Then LOOK at the photos in
places/bagh-e-nazar/refs/ (Read them): commons-28, -30, -03, -32, -11, -02, -04, -01, -17, -20, -21, -22, -36, -45, -48,
shapur-1..-4, fawiki-garden, ammi-31, kitlv-81838, kitlv-81839. The turned aerial with a metre grid (u right, v down) is
../osm/rot.jpg.

You work only in this worktree. Write only src/scenes/bagh-e-nazar.js, src/scenes/bagh-e-nazar/ and places/bagh-e-nazar/ (the
places entry and the loader are already in). Never commit, push, stash or touch another folder. No personal names in code. You run
alone: do the work yourself, no sub-agents. One browser at a time; stop your server and browser when done.

## What to build
Patterns: shazdeh-garden and dowlatabad-garden (trees, water, layout.js, context.js, sitemap.js). Write your own trees; do not
import another scene's files. One thing per file, each with `meta` and `build(ctx)`; under ~400 lines each. `layout.js` holds the plan.
1. Plan and ground: outline, wall, avenues, cross avenue, path by the building, plaza round the pool, minor paths, lawns with
   dry patches, leaf litter under trees, kerbs; the three slab patterns with pink slabs and border rows. Everything outside: Hafez
   street, simple low houses with flat roofs, the open ground in the north-west, enough not to look empty when flying.
2. Trees by species, instanced, with 2-3 levels of detail, wind, own bark: bitter orange (the star of the scene: glossy dark
   leaves with a paler underside, several stems, leaves readable at 2 m), cypress, pine, eucalyptus, a broadleaf, date palm, bakraei
   (as a lighter, lower citrus). About as many as the crowns in the aerial. Fruit: orange from November to March, green from August to October,
   none (white blossom) in late March-April: read the month from the sky's date (see how a scene gets the date in src/lib/sky/README.md); if it cannot, orange fruit.
3. Star pool with its inner star, tiles, raised basin, green-brown water with reflection and small jets off; flower beds (lantana, zinnia, roses), lamps of
   the kinds in NOTES, mast, benches (orange concrete, slatted), bins, white drinking stand.
4. Service building by the street: yellow brick, a recessed stone-clad porch with steps, yellow handrail and ramp. Inside: nothing is known, so keep
   its doors shut and say so in README. Playground with a simple play set. Bare ground.
5. The east corner: green pool, statue of Shapur in its concrete frame, rocks in the water, blue wall behind with a painted relief of hills
   and cobbles (simplified, no invented figures; say so in README), palm, the taller buildings behind.
   The statue: crown with a big fluted globe, side curls, short beard, crossed straps, belt with tabs, right hand on hip, left hand on
   the sword hilt, trousers. Build it smooth and well proportioned (merged lathed and swept forms, not boxes).
6. Eras `['today','complete']`: complete = about 1891 from the two old prints: old thick orange trees meeting over the avenues, cobble and earth paths, the crossing
   platform with its white stones, tall date palms and pomegranates, bakraei in the plots, earthen garden wall, the mansion (front from the print; back and
   sides plain, doors shut: nothing is known of the inside), two or three mules if src/lib has none then leave them out and log it; open country and
   the old town far off instead of the modern houses. No cistern (built 1892-93). Mark every inferred thing in README.
7. Mountains round the Kazerun plain from SRTM (Terrarium tiles, https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png, use curl):
   compact module like shazdeh-garden/dem.js and mountains.js. Turn to the frame in NOTES.
8. People (src/lib/people.js, `city`; families on benches and picnic; 1891: `village` or the nearest), birds (src/lib/birds.js: bulbuls, sparrows, doves, whatever preset fits).
9. Opening view, both eras: commons-28: on the avenue north-east of the pool, about x 0, z -17, eye 1.55 m, looking to +z (south-west) and a little up; the
   big orange trees left and right framing, the cypress pair behind the pool, a ridge low in the gap. Night: globe lamps, lanterns, the mast, warm and patchy; 1891: moon and
   a couple of oil lamps at the mansion.
10. `explore` (walk everywhere on paths and lawns, pools and trunks solid, bounds = the garden, fly) and `sitemap.js` (true north, both eras,
   built flags; format in src/lib/sitemap/README.md; streets from ../osm/map.osm).

## Budgets and checks
Frame under ~6 ms GPU (`--gpu`), start-up under 1.5 s, both eras. Instancing and LOD are the key with ~700 trees. Keep phones light.
  OUT=dist-bagh-e-nazar BUILD_EXTRA=bagh-e-nazar node tools/build.mjs bagh-e-nazar
  node tools/serve.mjs 8404 dist-bagh-e-nazar     (once, in the background)
  node tools/work/shot.mjs "http://localhost:8404/bagh-e-nazar/?theme=day" ../shots/day.jpg
Shots go to ../shots (delete old ones). A look costs time: batch the views, and keep any check under about a minute. Look at your pictures beside the photos
after each step and fix the worst differences; at least four rounds on the opening view and two on each of: the avenue at eye level, the statue, the building
path, the 1891 avenue, the mansion, from the air. Typical failures to avoid: lollipop trees, flat green mats, identical trees, black crowns, floating trunks.
Before you finish: day, night, desktop, phone, both eras, explore walked with tools/walk-explore.mjs, console clean, node tools/check-places.mjs bagh-e-nazar.
Fill README.md (fa + en), a CHANGELOG entry (reviewed by: "pending"), and briefs/PROGRESS.md: one line per step with the real time from `date +%H:%M`; last line DONE or
BLOCKED: reason. Your final message: what is done, measured frame and start-up times, what is weak or missing, honestly.

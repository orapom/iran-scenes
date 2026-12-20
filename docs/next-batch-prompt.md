# Status (keep this current)

- [x] Batch 0, the shared night sky: `src/sky.js` (stars by brightness and colour, Milky Way glow and star cloud, twinkle,
  horizon haze, shooting stars every 6–25 s at night only). Birds now cross in occasional passes, clouds are fewer.
  Debug: `?debug=1` then `__view.sky.shootNow()`; in a hidden browser pane step frames with `__view.frame()`.
- [x] Batch 1 first pass: damavand, persepolis, masuleh (committed). Masuleh pass 2 committed. Damavand and Persepolis
  pass 2 committed.
- Built so far (18/31): damavand, persepolis, masuleh, si-o-se-pol, lut-kaluts, kandovan (pass 2 done), soltaniyeh, chogha-zanbil,
  hormuz-island, golestan-palace, falak-ol-aflak, sabalan, tomb-of-ferdowsi, taq-e-bostan, alamut-castle, takht-e-soleyman,
  dowlatabad-garden, akbarieh-garden (a few flowers float above the beds; second passes may fix it).
- In progress, files local and not committed: gonbad-e-qabus (second pass, nearly done), ganjnameh and uraman-takht (built,
  being corrected), mofakham-mirror-house (half written), namak-lake (photos gathered).
- Third pass from a much wider photo set: masuleh and persepolis committed. Damavand's is made but not committed: it must first
  bring the sun and moon back into the phone view.
- Not started: chalus-road, dasht-e-kavir, meyqan-wetland, martian-mountains, siraf, yasuj-waterfalls, kuhrang,
  kabir-kuh.
- Method that works: at least 40 photos, mostly not from Commons; measure from the best day and night photo; build; log the 10
  biggest differences and fix them worst first; then an outside review against the same photo.
- Second passes still to do: si-o-se-pol (sun/moon too near the frame edge, no pier passages or weir),
  lut-kaluts (foreground too empty, kaluts small on phone, walls too regular), alamut-castle (third pass queued: the complete castle up close, a labelled reconstruction, by the owner's choice),
  persepolis (carved bulls too soft, sun and moon at the very edge on the phone), masuleh (houses being rebuilt: fourth pass).
- Engine: sun and moon now near their real apparent size (sun ~1.2°, moon ~2° at fov 44; smaller fovs scale them so a long lens does not
  blow them up).

Work in the repo ~/p/iran-scenes (read CLAUDE.md, README.md and src/scenes/README.md first, then study the three
built scenes: src/scenes/damavand*, persepolis*, masuleh*).

The one rule above all: replicate reality. Every scene must look as close as possible to the real place, as a
photograph of it from that spot would: the real shapes and proportions, the real layout and placement of every
building, column, rock, tree and path, the real colours of stone, plaster, soil, water and plants, and the real
textures (weathering, stains, joints, carvings, bark, foliage). Search broadly for real photos of the place before modelling (Commons alone is too thin):
image search (Google Images,
Bing Images, Yandex Images) for the place's English and Persian names plus words like "view", "panorama", "night",
"aerial", "drone"; Flickr, Unsplash, Pexels, 500px, Pinterest and travel sites (TripAdvisor, travel blogs, Iranian
tourism sites); Google Maps / Street View user photos and 360° panoramas for the exact viewpoint; YouTube drone and walk
videos for layout and movement; the Wikipedia article (English and Persian) for plans and dimensions; Wikimedia
Commons (`ref` in src/places.js) is only one source among these. Prefer recent, high-resolution photos taken from the
classic viewpoint, by day and at night. Compare your frame with them side by side after each change. Never ship the photos; build everything in code (or textures you make yourself).

Batch 0, the shared sky (src/engine.js, used by every scene): at night show many more clearly visible stars (a
real dark-sky night: thousands of stars of different brightness and slight colour, a faint Milky Way band, gentle
twinkle, fading near the horizon and behind haze), and now and then, not all the time, a shooting star: a thin
streak with a bright head and fading tail crossing part of the sky in under a second, every 6 to 25 seconds at random,
only at night. Check it on all three scenes, then commit and push before batch 1.

Batch 1: make the three existing scenes (damavand, persepolis, masuleh) much more detailed and life-like, each held to
the rule above. Known weak spots: Damavand's near grass is tall hay-like strands with a visible far edge, the river
hides behind it, far ridges are flat grey, foothills look lumpy, boulders are plain; Persepolis's bull capitals and
the Gate's lamassu are blocky, ground flagstones show straight crack lines, grass looks like sticks, the mountain
texture is scribbly, the night lighting is too even (the real site lights few columns, with strong contrast), the
phone framing shows little; Masuleh's houses are clean boxes (no stairs, people, roof details), trees look painted
up close, mist frosts the upper slopes, the stream is off-frame on desktop. Also place the sun/moon (`sky.ndc`) and
the scene's own light where they really would be for that view.

Then build every place in src/places.js that is not `built: true` yet, three at a time, until all 31 are done.
Pick the next three not built (vary them: one landscape, one monument, one town or water scene when you can).

For each batch:
1. Start three subagents in parallel, one per place. Give each the full brief: the place's entry from src/places.js,
   where to search broadly for reference photos (above) (study them closely, never ship them), the scene contract in src/scenes/README.md, the rules
   in CLAUDE.md, the rule above about reality, and the quality bar below. Each writes only src/scenes/<id>.js and
   src/scenes/<id>/, previews with `node tools/build.mjs <id>` + `node tools/serve.mjs <its own port>` in its own
   browser tab, and reports the frame cost and day and night screenshots next to the reference photos it matched.
2. Quality bar: as detailed and real-looking as possible from the one fixed view: true proportions and layout of the
   real place, procedural PBR textures (albedo, normal, roughness) with weathering, haze and aerial perspective,
   dense instanced vegetation that moves in the wind, water that reflects, and a night that looks like that place at
   night (its real lighting, lit windows, moonlight). Frame < 6 ms at 2560×1600 on an M3 Pro, start-up < 1.5 s.
3. When all three are back: look at their screenshots yourself against the reference photos and send each back for
   another pass until it really looks like the place (shapes, colours, placement, textures). Then add them to LOADERS
   in src/view.js, set `built: true` in src/places.js, update the README table, run `npm run build`, check the map
   and every new page in the browser (day, night, desktop, phone, no console errors).
4. Commit (the clone's anonymous identity, no names of people or companies) and push to main; check the live page at
   https://orapom.github.io/iran-scenes/<id>/ loads after the Pages workflow finishes.
Then start the next batch. Keep going until every province is built or you run out of usage; commit after each
batch so nothing is lost.

## Added by the owner on 15 Dec 2026
- Eight more places (39 in all): saffron-fields and qutb-al-din-haydar (Torbat-e Heydarieh), naqsh-e-rostam, bishapur, hafezieh, narges-plain and dasht-e-barm (the narcissus and the oaks matter
  most: exact and beautiful), abr-forest.
- Historic places in two switchable states, `today` and `complete` (a labelled reconstruction): persepolis, takht-e-soleyman,
  alamut-castle, chogha-zanbil, taq-e-bostan, soltaniyeh, falak-ol-aflak, gonbad-e-qabus, ganjnameh, naqsh-e-rostam, bishapur, siraf.
  Places that stand complete today have one state.
- The map: counties (shahrestan) as a second level under each province, and every place's coordinates verified.
- Every place shows when it was made, its era and how long ago, on the map and on its page (natural places: geological age if known).
- The sea (60 entries in all): persian-gulf, caspian-sea, raffaello-wreck (the liner sunk off Bushehr), carrier-wreck (imaginary, in the Sea of Oman
  about 500 km from the Strait of Hormuz, publish it together with or after site-region because the map must zoom out to it,
  always labelled so, no ship name or number), and every Iranian island in the Persian Gulf: 17 more besides hormuz-island, then any
  small ones the map work finds.
- Workers: one account only, as the owner set it up. The second coding agent was tried once (akbarieh-garden); the owner decided it does not build.
- Extra review: that agent reviews every live and new scene, read-only. The orchestrator checks its findings against the photos and passes on only the right ones.
- Scene pages: text and buttons clearly transparent (thin pane, soft letters with a halo), solid on hover, touch and focus.
- 16 Dec 2026: holy places of Shia Islam, historic and religious places of the Middle East and Greater Iran, and poets' tombs: full list in docs/places-to-build.md. Build until 42 scenes are done (40 and the two wrecks), then STOP and wait for the owner.
- Owner's decision, 16 Dec 2026: no county borders on the map (no public-domain source); places are grouped by county name only.
- Owner's rule, 16 Dec 2026: at most 5 scenes per 5-hour usage window (correction rounds count).

## Corrections waiting (reviewed 16 Dec 2026)
All 18 live scenes were reviewed against photos. Do these after the batch of 42, worst first: kandovan (rock cones too thin,
houses in a separate tier), falak-ol-aflak (tower shapes, paved approach), taq-e-bostan (grottoes and reliefs too flat),
si-o-se-pol, golestan-palace, dowlatabad-garden, takht-e-soleyman, soltaniyeh, tomb-of-ferdowsi, persepolis,
akbarieh-garden, sabalan. Findings not yet checked against photos: damavand, alamut-castle, chogha-zanbil, hormuz-island,
lut-kaluts. Masuleh needs a new review (the old one predates its last two passes). Details: LATER.md in each worker folder.

Status 16 Dec, 08:00: 20 scenes live (new: narges-plain, dasht-e-barm, both after a second pass). raffaello-wreck pass 1 was not published (the liner
could not be recognised); pass 2 is first in the queue, then carrier-wreck, site-region and the holy places.

## 3D relief map (asked for 16 Dec 2026)
A 2D / 3D switch on the map page: real terrain of Iran and the other countries with scenes, from public-domain elevation data,
equal-area, with a height factor that can be set to true scale. Runs after site-region. Not started.

## Scope for now (owner, 16 Dec 2026)
Only three more scenes (raffaello-wreck, carrier-wreck, imam-reza-shrine) and the map (region map, then the 3D relief map). Then STOP and wait
for the owner. The other 19 of the 42, and the corrections to older scenes, wait too.

## Outside reviews and refining (owner, 16 Dec 2026)
Every scene gets at least one outside review, saved as soon as it is written, and then a refine round. After the three scenes and the map,
the 20 live scenes are refined in this order: narges-plain, dasht-e-barm, kandovan, falak-ol-aflak, taq-e-bostan, si-o-se-pol, golestan-palace, dowlatabad-garden, takht-e-soleyman, soltaniyeh, tomb-of-ferdowsi, persepolis, akbarieh-garden, sabalan, alamut-castle, damavand, lut-kaluts, chogha-zanbil, hormuz-island, masuleh.
New scenes stay paused until the owner says continue.

## THE RULE FROM NOW ON (owner, 16 Dec 2026; replaces the limits and batch plans above)
One scene a week, done fully: build, outside review, refine, until it is good. The map may be worked on any time. Refining a live scene
counts as that week's scene. This week (from 16 Dec): raffaello-wreck and, as a one-time exception by the owner, carrier-wreck (publish with or after the
region map); from 23 Dec: imam-reza-shrine, then the live scenes in the refine order, then the other new scenes.

Status 16 Dec, 14:00: the region map and raffaello-wreck (pass 3) are published: 21 scenes live. Running: carrier-wreck and site-terrain (3D map).

Status 16 Dec, 14:30: carrier-wreck (pass 2, after its outside review) is published: 22 scenes live. Next scene: imam-reza-shrine, from 23 Dec.
Running: site-terrain (3D map); then site-iranica (the list of the wider Iranian world, list and map only).

Status 16 Dec, 14:45: the 3D relief map is published (2D / 3D switch on the map page). Next map jobs: site-iranica (running), then site-terrain-polish.
Owner's wishes 16 Dec, 14:50: carrier-wreck pass 3 with a high view so the deck makes the ship recognisable (counts as the same exception); 3D map in natural colours:
forests, rock types, deserts, each lake and sea in its own colour, rivers (site-terrain-polish).

Status 16 Dec, 15:25: carrier-wreck pass 4 (seen from above the bow, sinking by the stern) is published; pass 5 polishes it.

Status 16 Dec, 15:40: the list of Greater Iran and Persian culture is published: 101 new places (none built), 127 in the filter. Sources per place are in
the worker kit (site-iranica/iranica.md). Running: site-terrain-polish (natural colours in 3D), carrier-wreck pass 5 (sink her further).

Status 16 Dec, 15:45: carrier-wreck pass 5 (a third of the deck under water, bow high) is published; pass 6 is the last polish.

Status 16 Dec, 16:10: carrier-wreck is finished (pass 6: bulb under water, more than a third of the deck flooded). Leftovers for a later round: bridge
wings, rounder jets and less even rows, lane crossbars, foam rings round floating things, night cost 9.6 ms. Next scene: imam-reza-shrine, from 23 Dec.

Status 16 Dec, 16:25: the 3D map has natural colours (land cover, rocks, snow, lakes, rivers, sea colour from public-domain data). Follow-up running:
softer borders between land types, stripes on close mountains, calmer opening view, names on the phone's flat map.

Status 16 Dec, 17:30: the map's finishing round is published (soft borders, natural lakes, every name checked to stand on its own place). No job running.
Left for later: in the far region view the Caspian and Sea of Oman names give way to pins; the lower Helmand is drawn by hand with straight pieces.
Next scene: imam-reza-shrine, from 23 Dec (one scene a week; the map any time).
- 19 Dec 13:40: Imam Reza Shrine published (built, Codex review, one refine). Leftovers in the kit's imam-reza-shrine/LATER.md. Ferdowsi in its statue round. Pishkuh (city view from the park slope) added to places, not built.
- 20 Dec 08:30: Narges plain refined after Codex (white folded tepals, konar in loose groups), published; run on the main account with the owner's yes (5 % of its week).
- 20 Dec 11:30: Imam Reza Shrine pass 4 published (low majestic camera, real inscriptions, bigger tile motifs, pigeons); leftovers: muqarnas boxes, visitors, night sky glow. Main account.
- 20 Dec 12:00: Tomb of Ferdowsi published with the seated statue in its lily pond, camera from the statue's pond toward the tomb (r082/r050). Leftovers: phone frame (statue small), face soft up close. Main account.
- 20 Dec 12:15: Dasht-e Barm refined after Codex + orchestrator review (readable moonlit night, red poppies, varied plain), published. Main account.
- 20 Dec 12:35: Kandovan refined (lumpy tuff cones with holes, a fuller village, coloured night floodlights as in photos), published. Main account at ~72-73 %: main-account work stopped (STOP-MAIN). Next after the work account's reset: falak-ol-aflak, alamut-castle, persepolis-eras, then pishkuh.
- 20 Dec: real in-scene zoom (engine.js: setViewOffset, 1-6x, pinch/wheel/keys, drag pans, double-click resets; best anisotropy on all textures). Next: sharper textures scene by scene in each fix round.
- 20 Dec: imam-reza-shrine pass 5 published: only verified texts (Maryam, Ya-Sin, dome opening), invented strokes removed; varied faience; rebuilt chadors; city glow at night. Left: iwan lower niches flat, dome at night evenly orange.
- 20 Dec: tomb-of-ferdowsi round 6 published: sculpted statue (face, turban, beard, book, pen), 48 real Shahnameh couplets in nastaliq on the four faces. Left: statue seen near profile.
- 20 Dec: si-o-se-pol heavy round and hormuz-island heavy round 1 published (main account).
- 20 Dec 14:50 state (main account allowed to 90 % weekly; stop all ism-* tmux sessions at 90 %): running on main: imam-reza-shrine (REVIEW 6 heavy), naqsh-e-rostam (new, then one fix round), carrier-wreck (heavy round 1 of 2, then round 2), hormuz-island (heavy round 2), si-o-se-pol (round 4), tomb-of-ferdowsi (round 7: statue, emblems, tomb accuracy), people (shared library src/lib/people.js), loading (accurate loading overlay on scene pages). Publish each when done with VIEW_HEAD=1 ./pub-site.sh (src/view.js holds unpublished explore work). Later: trees library, scenes adopt src/lib/people.js. Falak-ol-Aflak still waiting.
- 20 Dec 14:58: published imam-reza-shrine (REVIEW 6), carrier-wreck (round 1 of 2), si-o-se-pol (round 4), loading overlay. Next: carrier round 2 (needs fresh Codex + brief), naqsh-e-rostam fix round after Codex, ferdowsi r7, hormuz r2, people library.
- 20 Dec 15:40: naqsh-e-rostam published (new; today + complete eras; one fix round from Codex). Main account stopped at 90 % (STOP-MAIN). people library done (src/lib/people.js, not yet adopted by scenes). Queued on the work account: birds, sky (+ time timeline), fish, docs-task, then scene rounds.
- 20 Dec 20:55: naqsh-e-rostam rebuilt and published (built: true); round 3 (Ka'ba height, ground) running on main (cap 95 %). pub-site.sh: VIEW_HEAD also takes origin places.js; VIEW_ADD=<id> adds a new scene's loader and built flag.

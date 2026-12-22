# Masjid al-Haram: common brief for the section workers (22 Dec 2026, pass 2)

You build ONE section of the walkable Masjid al-Haram scene (Mecca), in this git worktree of the repo,
/Users/moparo/p/iran-scenes/.work/masjid-al-haram/wt (your working folder; every path below is relative to it; never edit
the main checkout /Users/moparo/p/iran-scenes, other sessions work there).
Read first: CLAUDE.md, docs/GUIDE.md (chapters 3-5, 9, 11-13), tools/work/brief-common.md (but see "Building" and
"Publishing" below, which replace its build and publish steps), places/masjid-al-haram/README.md, NOTES.md,
SOURCES.md, and the scene: src/scenes/masjid-al-haram.js, src/scenes/masjid-al-haram/plan.js, path.js, mats.js,
sections.js (your contract), and the part files near your section.

## What is there
The mataf and its ring are built and live (https://orapom.github.io/iran-scenes/masjid-al-haram/): the Kaaba, Hijr,
Maqam, mataf floor, Ottoman arcade (ottoman.js), the mataf expansion ring (ring.js), minarets, city, pilgrims; explore
mode walks the mataf floor. Your section is an empty placeholder in src/scenes/masjid-al-haram/<section>/index.js,
already added to the scene by sections.js. Fill it in.

## The frame (plan.js)
Metres. The Kaaba's centre at the origin on the mataf floor (y = 0). Local +x is the normal of the Kaaba's door face
(bearing 50 degrees, north-east); local +z the normal of its south-east face (bearing 140). The scene turns the site
by ROT = 40 degrees about y into the world (x east, -z north). Work in the local frame. To place something known by
compass bearing b and distance d from the Kaaba: local x = d cos(b - 50 deg), local z = d sin(b - 50 deg).
The real layout must come from a plan, OpenStreetMap outlines (`way["building"]` and `amenity=place_of_worship` round
21.4225 N, 39.8262 E; Overpass API), satellite views and aerial photos, measured against the Kaaba (12.86 x 11.03 m).
Record every source.

## Floors
Explore mode walks several floors (src/scenes/README.md, "Floors"; src/explore.js `levels`). Return
`levels: [{ id, y, name: { fa, en }, ground: [meshes], solids: [objects] }]`; the scene merges the sections' floors by
id. Ids: `'g'` ground (return it as `ground` / `solids`, not in `levels`), `'1'` first floor (the ring's is at 13.2 m),
`'roof'` the roof terrace (the ring's is at 23.4 m); a mezzanine or further floor gets its own id (`'m1'`, `'2'`).
A stair or escalator goes into the `ground` of BOTH floors it joins, with a hole in the upper slab over it. Ground
meshes and collision solids must exist from the start (cheap, plain geometry); only the detail may come lazily.

## Rules (on top of CLAUDE.md)
- Write ONLY: src/scenes/masjid-al-haram/<section>/ (your folder; one thing per file, each with `meta` and `build`, as
  CLAUDE.md says) and the files named in your task. Read anything else; change nothing else. If the scene file, mats.js,
  plan.js or a shared library needs a change, write it in your log (`NEEDS: ...`) and go on.
- Your notes: places/masjid-al-haram/notes/<section>.md (facts and measurements, each with its source, as NOTES.md).
- Reference photos: refs-haram/<section>-NN-<what>.jpg (a link to the place's refs/, git-ignored). For each one, append ONE row to
  places/masjid-al-haram/SOURCES.md at once, with a single `cat >> ... <<EOF` (other workers append too: never rewrite
  or reorder that file): file | page URL | image URL | author/licence | what it shows | 2026-12-22.
- Your log: places/masjid-al-haram/briefs/2026-12-22-<section>-progress.md, one line per step with `date +%H:%M`;
  last line DONE or BLOCKED: reason.
- Scratch: .work/<section>/ (git-ignored).
- Holy place: exact and respectful; people only from src/lib/people.js (palette 'haram'); no holy person depicted;
  inscriptions only as verified text with its source in your notes, otherwise plain bands; no banners or portraits;
  no names of people or companies anywhere (gates may carry their official names in notes only).
- Frame budget: the whole scene must stay near 6 ms (M3 Pro, 2560x1600). Your section adds at most what your task says.
  Build interiors and close detail lazily: make them in update() the first time the eye comes within reach, and hide
  them when it is far (eyeLocal is given). Use InstancedMesh / merged geometry; no per-frame allocation.
- Night: real lighting from night photos (lanterns, chandeliers, floodlights, lit windows), using M.U.uLamp (0..1).

## Building and looking
  OUT=dist-mah-<section> node tools/build.mjs masjid-al-haram
  node tools/serve.mjs <your port> dist-mah-<section>        (once, in the background)
This computer is shared by many sessions: one build and one browser at a time, close what you open, keep any measuring
script under a minute.
Shots: (cd ~/p/iran-scenes-work && node shot.mjs "http://localhost:<port>/masjid-al-haram/?theme=day" <out.jpg>)
(add --mobile for a phone). A close debug view: `&mahcam=x,y,z,lx,ly,lz` in the local frame (eye, then target).
Walking: open `?debug=1&explore=1`, then `__view.explore.place(x, z)` and `.look(yaw, pitch)` take world x, z.
Check day and night, the set view (it must not get worse), and your section from inside and outside.

## Publishing
Do NOT commit, push or publish. When your section is built and checked, write DONE with a short summary (what is
built, files, tris, frame cost measured, what is left). The scene's session reviews it, integrates and publishes.

## People
Away from tawaf use the shared library with `palette: 'haramHalls'` (ihram over both shoulders, robes, abayas; walking,
standing, praying, sitting). `palette: 'haram'` (right shoulder bare) is for the mataf only.

## The surveyed plan (read before placing anything; it beats the numbers measured on photos)
`.work/osm-local.json` (every mapped thing within 480 m) and `.work/osm-rel.json` (the mosque, Mas'a, mataf and squares
as outlines) hold OpenStreetMap's plan already in our local frame: `at` / `pts` are [x, z] in metres from the Kaaba's
centre, bearing of +x = 56 deg. `.work/osm-local.py` makes them; `.work/plan.svg` draws them (our present ring in black).
Source line: "OpenStreetMap contributors, ODbL 1.0". Use it for outer walls, gates, stairs, escalators and minarets.
- Minarets [x, z]: 84.3 m tall (OSM): (-258,11) (-257,-23) (-102,123) (-128,98) (103,-126) (127,-101) (-101,-129)
  (-127,-104) (36,145); 137.5 m: (-227,-297) (231,-293) (28,-370) (-24,-371). The gates worker moves them there.
- OSM's mataf outline runs x -70..85, z -72..89; our COURT (hx 56, hz 82) was measured on photos and is too narrow
  across x. The halls worker checks it against the aerial photos and corrects COURT / RING in plan.js FIRST (it alone
  edits plan.js), then logs "PLAN FIXED" in its progress file; the others start with research and with parts that do
  not touch the ring, and read plan.js's values, never copies of them.

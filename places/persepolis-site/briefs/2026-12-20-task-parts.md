<!-- Brief from the work folder (persepolis-site/TASK-parts.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Parts: a contract and a viewer for each part of a scene (owner's request, 20 Dec 2026)

Repo <repo>. Read CLAUDE.md, brief-common.md, src/scenes/README.md (scene contract and "Explore
mode"), src/explore.js, src/scenes/persepolis-site.js and the part files in src/scenes/persepolis-site/.
The site is LIVE (https://orapom.github.io/iran-scenes/persepolis-site/): keep the default view exactly as it is.
Log: PROGRESS-parts.log here, real `date +%H:%M` on every line AS YOU GO, last line DONE. Port 8300,
OUT=dist-parts BUILD_EXTRA=persepolis-site. Shots: shots/parts-*.jpg. Do NOT commit; stop your server.

## Files
Another worker is editing src/scenes/persepolis-site/gate.js and gate-*.js right now: do not touch those. You may
write: new src/parts.js (generic), new src/scenes/persepolis-site/parts.js (this scene's registry), small edits in
src/scenes/persepolis-site.js, new src/pages/parts.js + site/parts.html if a list page needs them, tools/build.mjs
only if the list page needs building (additive), and a "Parts" section in src/scenes/README.md. Other sessions edit
src/view.js, src/pages/scene.js and places.js: do not change those (if you truly need a hook there, keep it to one
additive line and say so in the log).

## The contract (design it, keep it small, document it)
A part is a module that exports its builder and a `meta`: id, fa and en names, what it covers, its place (centre and
size in the scene's frame), its sources (where its facts and references are listed, e.g. the PLAN.md section), and
the frame cost last measured. A scene lists its parts in a registry (persepolis-site/parts.js: wall and front,
stairway, ground and mountain, trees, furniture, town, people, gate; later the Apadana) and builds from the registry.
Existing part files keep their exports; wrap them in the registry rather than rewriting them.

## The viewer
- `?part=gate` (or `?part=gate,stair`) builds only those parts (plus what they cannot stand without, e.g. the
  terrace top under the gate, which the registry declares as `needs`), on a plain neutral ground, with a soft even
  sky light, and opens in orbit around the parts' centre (the explore controller's orbit or fly mode), framed to fit.
  Day and night switch still work. `?part=gate&solo=1` hides the needs too.
- A list page for a scene's parts (e.g. /persepolis-site/?parts=1 as an overlay panel, or a small page): every part
  with its names, a one-line description, its cost, and a link that opens it alone. Persian names first, Persian
  lines starting with a Persian word.
- Without `?part`, the scene is exactly as now (check the default view day and night against the live site pixel by
  pixel, or near enough, and log it).

## Check
Each part alone, day and night (shots parts-<id>-d.jpg / -n.jpg), the list page, phone 375x812, the console clean,
build time and frame time for ?part=gate vs the full scene. Last line DONE.

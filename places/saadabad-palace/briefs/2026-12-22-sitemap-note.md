# Site map (owner's rule, CLAUDE.md b734631 "A site map in every scene"), for pass 2 onward

Every scene gets a geographically accurate map of the whole place, inside and out, floor by floor. Click a built part to go
there in explore mode; while exploring it shows position, view direction (cone) and floor; unbuilt parts are grey and not
clickable. Shared code: src/lib/sitemap/, view.explore.goto(), tools/sitemap-from-osm.mjs (being built by the orchestrator;
do not build your own map UI). Data: src/scenes/saadabad-palace/sitemap.js: every palace of the complex with its floors
(plans from pass 1 evidence), gardens, paths, gates, the stream; built:false for unbuilt parts. Add it once the lib is published.

**The library is live (origin/main 65e8b10): make this the first step of pass 2.** Follow src/lib/sitemap/README.md; write
src/scenes/saadabad-palace/sitemap.js and add `sitemap: () => import('./saadabad-palace/sitemap.js')` to the scene's default
export. Example: src/scenes/falak-ol-aflak/sitemap.js; draft from OpenStreetMap: tools/sitemap-from-osm.mjs. If the working tree
lacks these files, read them with `git show origin/main:<path>` (never pull or merge in the shared clone: it holds other
sessions' uncommitted work). Every palace, floor, room and garden is on it, built:false until built; update the flags each pass.

# Site maps

Every scene has a map of the whole place, inside and out, floor by floor, north up and geographically true: every
building, room, court, garden, stair, street and water, whether the scene has built it yet or not. On the scene's page
a «نقشه» button opens a small corner map that follows you; it grows to the full screen (button or `M`; `Esc` shrinks
it). Click a built area to fly or walk there in explore mode; an area not built yet is hatched grey, says «هنوز ساخته
نشده · not built yet» and does not take you anywhere. While the map is open a marker shows where the eye is, which way
it looks and how wide it sees (a cone), on its floor (the map switches floors as you climb); outside explore mode it
shows the set view's camera (dashed). With the map closed nothing runs; open, it costs ~0.01 ms a frame.

Files: `../sitemap.js` (the entry), `panel.js` (the panel), `data.js` (`prepare`, `check`), `geo.js` (scene metres ⇄
lat/lon ⇄ east/north). The jump is `view.explore.goto(pos, yaw, pitch)` in `src/explore.js`. Drafts from
OpenStreetMap: `tools/sitemap-from-osm.mjs`.

## Adding a map to a scene

1. Draft it from OpenStreetMap (one Overpass request, falls back to the OSM API's map call; cached in `.work/osm/`):
   ```sh
   node tools/sitemap-from-osm.mjs --id <id> --origin <lat,lon,alt> --north <deg> --around 200 --out .work/<id>-draft.js
   ```
   `--bbox s,w,n,e`, `--ways a,b` and `--relations a,b` choose what to fetch; points come out as lat/lon
   (`coords: 'latlon'`), or with `--metres` in the scene's metres. A building's inner rings come out as courts.
2. Write `src/scenes/<id>/sitemap.js` (below): keep the real outlines, give every area its fa/en name, kind, floor and
   `built` flag, add what OSM lacks (rooms, upper floors, stairs) from measured plans and the scene's own layout, and a
   `goto` for each built area. `node -e "import('./src/scenes/<id>/sitemap.js').then(async m => console.log((await import('./src/lib/sitemap/data.js')).check(m.sitemap)))"`
   prints what is wrong (nothing when it is fine).
3. Hook it to the scene, beside `build` in its default export (loaded only when the page opens):
   `sitemap: () => import('./<id>/sitemap.js'),`
   The scene needs explore mode (`explore` from build) for clicks and the live marker.
4. Record the map's sources in `places/<id>/SOURCES.md` (OpenStreetMap: "OpenStreetMap contributors, ODbL 1.0" and the
   object ids; plans; satellite tracing) and the fit of the scene to the earth in NOTES.md ("Site map").
5. Check on the page (`?map=full` opens it, `?debug=1` gives `window.__sitemap`): day and night, desktop and phone,
   every built area's click lands somewhere sensible, the marker follows you and the floors switch as you climb.

## Keeping it current

Every pass updates the `built` flags (and adds areas) in the same commit as the scene: a part that becomes walkable
gets `built: true` and a `goto`; a part planned but not built stays on the map as `built: false`. The CHANGELOG says
what the map gained.

## Format

```js
export const sitemap = {
  meta: { id: '<id>/sitemap', name: { fa, en }, kind: 'sitemap', place: '<id>', made: 'code', sources: [...] },
  origin: { lat, lon, alt },   // where scene (0, 0, 0) is on the earth; alt in metres above sea level
  north: 174,                  // the compass bearing of the scene's -z axis (where a camera at yaw 0 looks)
  scale: 1,                    // optional: scene metres per true metre, for a scene not drawn at true size
  coords: 'latlon',            // optional: poly/line/at in [lat, lon] for every item (else scene metres [x, z]);
                               // any item may say its own `coords: 'latlon' | 'scene'`
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, ...],   // z: the floor's height in scene metres
  startFloor: 'g',             // optional
  miniSpan: 160,               // optional: metres across the corner map
  areas: [{
    id: 'court-1', name: { fa: 'حیاط نخست', en: 'First court' },
    kind: 'court',             // building room hall iwan court garden terrace stair street path water roof tower wall gate hill park area
    floor: 'g',                // a floor id, a list of them, or '*' (every floor)
    poly: [[x, z], ...],       // or [[lat, lon], ...] with coords 'latlon'
    built: true,               // false: hatched grey, "not built yet", not clickable
    part: 'falak-ol-aflak/gate',   // optional: the one-thing-per-file meta id of the part that builds it
    goto: { pos: [x, y, z], yaw, pitch, fly, level },   // where a click takes you; y null (or near the ground) = on foot,
                               // y well above the ground = flying; yaw 0 looks along -z, + turns left
    label: [x, z],             // optional: where the name goes (else the centroid); nolabel: true leaves it out
    fill: '#c9a27a',           // optional: its own colour (else the kind's)
  }],
  paths: [{ id, name, kind: 'street' | 'path' | 'water' | 'wall' | 'stair', floor, line: [[x, z], ...] }],   // optional
  labels: [{ name: { fa, en }, at: [x, z], floor }],   // optional, free labels
  sources: ['OpenStreetMap contributors, ODbL 1.0', ...],
};
```

The marker's floor is explore's own level (`view.explore.level`, a scene with `explore.levels`) when the map has a floor
with that id, else the highest floor whose `z` is at or below the eye's feet (+1 m). Name the map's floors as the
scene's explore levels and a click also lands on the right level (`goto.level`, else the area's first floor). Faint areas (other floors)
switch to their floor when clicked.

## Changes
- 22 Dec 2026: review fixes: opens on the viewer's floor, floor buttons in one scrolling row, no name under the dot.
- 22 Dec 2026: follows explore's levels (floors joined by stairs) when the floor ids match.
- 22 Dec 2026: the corner map follows the eye; the full map opens on the whole place; small areas show their names when zoomed in.
- 22 Dec 2026: first version (panel, data, geo, the OSM draft tool, `explore.goto`); worked examples falak-ol-aflak
  and shazdeh-garden.

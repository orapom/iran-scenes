# Site maps

Every scene has a map of the whole place, inside and out, floor by floor and geographically true: every building, room,
court, garden, stair, street and water, whether the scene has built it yet or not. On the scene's page a «نقشه» button
opens a small corner map; it grows to the full map (button, a click on it, or `M`; `Esc` shrinks it). It is drawn as a
**3D schematic model** from the scene's `sitemap.js`; a **2D** button shows the flat plan from above (SVG), which is
also what shows when WebGL is not to be had.

- **Corner map**: tilted, turning with you (the ▲/«ش» button keeps north up instead), wider when you fly fast or high;
  you are the arrow, at your true height, with the cone of what you see; «ش» (north), your goal and the main places
  ride on the rim and point the way; the line below says where you stand, on which floor and how far the goal is.
- **Full map**: drag moves, right-drag / Shift-drag / two fingers turn and tilt, wheel or pinch zooms; keys: arrows or
  WASD, `+` `-`, `Q` `E` turn, `R` `F` tilt, `PageUp` `PageDown` floors, `0` the whole place again. The part under the
  pointer lifts and lights with its name, kind, floor and state; a click takes you there in explore mode (a finger's
  first tap selects, with «برو» and «مقصد کن» buttons). A part not built yet is a hatched ghost, says «هنوز ساخته نشده ·
  not built yet» and takes you nowhere. A long press or the other button sets a **goal**: a route on the map (along
  `paths` where they lead there, else straight) and a soft pin with the distance in the scene, until you arrive.
- **Floors**: «همه · Whole» shows everything standing; a building's roof turns to glass as you come near it and shows its
  rooms. A chosen floor is solid, the floors over it ghosts, those under it faint; the layers button pulls them apart.
- For screen readers and the keyboard every place is in a hidden list (Tab; Enter goes, Shift+Enter sets a goal).

Cost: with the map closed and no goal set nothing runs, and closing frees the map's renderer and all it made. The corner
map draws at most 30 times a second and only when you moved: 0.5-1.0 ms a drawing with the GPU at device pixel ratio 2,
0.25-0.5 ms a frame. Behind the full map the scene is slowed (`view.setPace`).

Files: `../sitemap.js` (the entry), `panel.js` (the panel), `data.js` (`prepare`, `check`), `geo.js` (scene metres ⇄
lat/lon ⇄ east/north), `plan.js` (the flat map), `route.js`, `beacon.js` (the goal's pin in the scene), `style.js`,
`words.js`; the 3D map, loaded when it first opens: `view3d.js` (renderer, camera, floors), `shape.js` (heights and
defaults), `model.js` (the meshes), `region.js` (plans cut and joined), `solids.js`, `mesh.js`, `materials.js`,
`colours.js`, `relief.js` + `land.js` (terrain), `guide3d.js` (you, the route), `labels.js`, `input.js`. The jump is
`view.explore.goto(pos, yaw, pitch)` in `src/explore.js`. Drafts from OpenStreetMap: `tools/sitemap-from-osm.mjs`.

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
   prints what is wrong (nothing when it is fine); `check(m).warnings` lists the heights and roofs the 3D map had to guess.
3. Hook it to the scene, beside `build` in its default export (loaded only when the page opens):
   `sitemap: () => import('./<id>/sitemap.js'),`
   A scene with two eras can give a map for each, `sitemap: (era) => (era === 'complete' ? import('./<id>/sitemap-complete.js') :
   import('./<id>/sitemap.js')),` or keep one map and mark single areas, paths and labels with `era: 'today' | 'complete'`: they
   show in that era only. The page changes the map with the era switch and leaves it open as it was.
   **An era is never a floor.** `floors` are real storeys or levels with their real heights; two eras given as floors are drawn one above the
   other (Susa's first map had a tower a kilometre high). Floors no area of the era uses get no button.
   `apart: false` leaves out the button that pulls the floors apart, for a map where they are too small to see.
   The scene needs explore mode (`explore` from build) for clicks and the live marker.
4. Record the map's sources in `places/<id>/SOURCES.md` (OpenStreetMap: "OpenStreetMap contributors, ODbL 1.0" and the
   object ids; plans; satellite tracing) and the fit of the scene to the earth in NOTES.md ("Site map").
5. Check on the page (`?map=full` opens it, `?debug=1` gives `window.__sitemap`): day and night, desktop and phone,
   3D and 2D, every built area's click lands somewhere sensible, the marker follows you and the floors switch as you climb.

## Keeping it current

Every pass updates the `built` flags (and adds areas) in the same commit as the scene: a part that becomes walkable
gets `built: true` and a `goto`; one of which only the outside or the floor stands gets `built: 'shell'`; a part planned but not built stays on the map as `built: false`. The CHANGELOG says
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
    kind: 'court',             // building room hall iwan court garden terrace stair street path water fountain (a basin with a kerb, dry or not) roof tower wall gate hill park area
    floor: 'g',                // a floor id, a list of them, or '*' (every floor)
    poly: [[x, z], ...],       // or [[lat, lon], ...] with coords 'latlon'
    built: true,               // 'shell': only its outside or its floor is built: half-toned, says so, clickable (give it a goto);
                               // false: hatched grey, "not built yet", not clickable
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

### The third dimension (all optional)

Without these a map still stands up, from defaults by kind and floor (`shape.js`); with them it is true. Metres.

```js
  view: { az: 180, tilt: 60 },   // of the whole map: the bearing the full map opens looking along (default 0: north up)
  relief,                        // the land, for hills and mountains (below)
  ground: [{ poly, base: 15 }],  // plain nameless ground at another height under the site
  areas: [{ ...,
    h: 26.8,                     // height of the walls (a flat thing's thickness; the dome's own height for kind 'roof')
    base: 1.36,                  // its foot above its floor's z; rooms in a building with a base stand on that base
    roof: 'dome',                // flat | dome | gable | vault | hip | cone | none
    fill: '#4fb3b0',             // its own colour, e.g. a turquoise dome
    solids: [                    // simple true-sized solids on or in it; y: metres over its foot (a dome: the roof)
      { kind: 'dome', at: [x, z], r: 4, h: 5 },        // dome | minaret | tower | iwan | column | tree
      { kind: 'iwan', at: [x, z], r: 5, h: 14, yaw: 0, d: 3 },   // r: half its width; yaw: the way it opens (as goto)
    ],
    detail: {
      parts: [{ poly, base, h, roof }],   // pieces of other heights: a garden that climbs, a block with lower wings
      trees: 90, treeH: 15, slim: true,   // how many schematic trees (gardens have some; false: none), how tall, slender
      rise: 1.7,                          // how high the roof rises over the walls
      up: 1.57,                           // a stair's way up, as a yaw
    },
  }],
  paths: [{ ..., width: 4, h: 3 }],       // a street's width; a wall's height
```

A building with rooms, halls, iwans, stairs or courts on the map (their middle inside it, same floor) is cut open round
them: draw its true outline and its rooms' true outlines, and the walls between come out as thick as they are.

**Relief**: `relief: { box: [x0, z0, x1, z1], fn: (x, z) => y }` from the scene's own height function, or, when that is
heavy, a grid sampled from it once into `src/scenes/<id>/relief.js` (about 30 KB):
```sh
node tools/sitemap-relief.mjs --module src/scenes/sabalan/terrain.js --call "makeLand().land(x, z)" --box -480,-1180,480,70 --n 150 --out src/scenes/sabalan/relief.js
node tools/sitemap-relief.mjs --url http://localhost:8102/falak-ol-aflak/ --box -150,-110,150,140 --cap 32.8 --out src/scenes/falak-ol-aflak/relief.js
```
Flat areas and paths are painted on it, buildings stand on it, contour lines follow it. Examples: `shazdeh-garden`
(parts, bases), `soltaniyeh` (floors, dome), `falak-ol-aflak` (hill), `sabalan` (mountain).

The marker's floor is explore's own level (`view.explore.level`, a scene with `explore.levels`) when the map has a floor
with that id, else the highest floor whose `z` is at or below the eye's feet (+1 m). Name the map's floors as the
scene's explore levels and a click also lands on the right level (`goto.level`, else the area's first floor). Faint areas (other floors)
switch to their floor when clicked.

## Embedded in a page of text

The About pages (`src/pages/about-map.js`) show the same panel beside the text: `sitemapPanel(host, map, { embed: { lang, onPick(area), onHand(), wheel: () => bool } })`. It fills `host`, is always open, has no button of
its own, no explore mode, no goal, and stands still (no frame loop) while nothing moves. `lang: 'fa' | 'en'`: words, names and labels in that language only (`one()` in `words.js`). `onPick` gets every area clicked, also
one not built yet; `onHand` tells that the visitor moves the map; the wheel scrolls the page until the map has been taken hold of (or with Ctrl, or when `wheel()` says so). `panel.show(ids | null, { secs })` marks areas
(`glow.js`: outline and tint; the flat plan too), frames them on their floor, and with null shows the whole place again. An area that is a room or lies under
a roof is shown on its floor, opened. Names lose their last remark in brackets (the card has it) and keep clear of anything marked `data-over-map`; the floors, the scale and the key stand under the map. `forEra(map, era)` (`data.js`) gives a map in one of its states.

## Changes

- 30 Dec 2026: the 3D model is made a few milliseconds at a time (`modelOf(M)`, `modelSteps(M)` in `model.js`; `buildModel(M)` as before, in one go) and kept for five minutes after the map is closed. New kind `fountain` (a basin with a kerb, its floor pale, dry or not); a kind the map does not know is drawn as `area` instead of with no colour.
- 28 Dec 2026: `embed`: the map in a page of text, one language, areas marked from outside with `show()`, picks told to the page, still when nothing moves; `forEra()` moved here from the scene page. Without `embed` nothing changes.
- 27 Dec 2026: opening the map no longer stops a phone: its 13 shaders are made without holding the page (1.6 to 1.9 s in one stop before, 0.35 to 0.65 now, emulated), and the map shows itself when it is whole, a few seconds after the tap at the latest.
- 23 Dec 2026: a third state, `built: 'shell'` (outside or floor only): half-toned in 3D, on relief and in the flat plan, with its own words
  («فقط پوسته ساخته شده · shell only») and its own line in the key, which shows only on maps that use it. `true` and `false` work as before.
- 23 Dec 2026: on the full 3D map a name counts as its area: pointing at it lights the area, a click or tap on it goes there, dragging from it moves the map.

- 28 Dec 2026: a place likely to be chosen is asked for early (`explore.expect(pos, level)`): as a finger touches it, as its card opens, as the mouse rests on it, and, a second after the full map opens, the one chosen most often or else the nearest.
- 23 Dec 2026: floors pulled apart are framed where they are, also high up on a mountain; long floor names are cut short.
- 23 Dec 2026: a map per era (`sitemap: (era) => ...`) and `era` on areas, paths and labels.
- 22 Dec 2026: the 3D map: a schematic model instead of the flat drawing (which stays as the 2D view and the fallback),
  the corner map in motion, floors pulled apart, goals with a route and a pin, relief; new optional fields `h`, `base`,
  `roof`, `solids`, `detail`, `ground`, `view`, `relief`, path `width` and `h`. Every older `sitemap.js` works unchanged.
- 22 Dec 2026: review fixes: opens on the viewer's floor, floor buttons in one scrolling row, no name under the dot.
- 22 Dec 2026: follows explore's levels (floors joined by stairs) when the floor ids match.
- 22 Dec 2026: the corner map follows the eye; the full map opens on the whole place; small areas show their names when zoomed in.
- 25 Dec 2026: in the air the marker's floor is that of the ground under one (it went by the eye's height: "mountain tombs" over the terrace). **Give `goto.level` wherever floors lie close over one another** (spiral stairs, low ceilings):
  without it a jump takes the highest floor up to 0.6 m above the feet, which may be the next turn of the stair.
- 22 Dec 2026: first version (panel, data, geo, the OSM draft tool, `explore.goto`); worked examples falak-ol-aflak
  and shazdeh-garden.

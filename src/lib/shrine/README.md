# Shrine library

What the shrines of Iraq and Iran share: gilded copper plate, haft-rang tile, polished marble, mirror mosaic, pointed
arches and niches, muqarnas hoods, and the light they stand in. Everything is made in code (or from a sculta model);
no image files, no photos. First used by `imam-ali-shrine`; written so other shrines can use it with their own colours.

| File | What | Use |
|---|---|---|
| `context.js` | `shrineShared(ctx, o)`: uniforms for night and lamps, environments, `setNight`, `dress` | first call per scene sets sun direction, wall height, colours |
| `env.js` | three small prefiltered environments: `day`, `night` (a courtyard), `room` (a lamp-lit mirrored room) | what gold, tile, silver and mirror reflect |
| `gold.js` | `goldPlates(key, { rows, cols, seam, vary, net })`, `goldMaterial(S, tex, { rep or world, flood, sheen, pools })` | plates in courses or a net of lozenges; its own floodlight at night |
| `tiles.js` | `tilePainter({ W, H, w, h })` in metres: `field`, `border`, `star`, `fill`, `outline`, `brick`; `tileMaterial` | painted tile sheets |
| `marble.js` | `marblePaving`, `marbleMaterial` | world-mapped polished slabs with dark strips |
| `mirror.js` | `mirrorMaterial(S, { facet, cell, line, gold })`, or `{ girih: 0.42, blue }` | mirror mosaic in the shader, from world position |
| `arch.js` | `archAt`, `archPts`, `rectPts`, `nicheGeometry` | arch outlines (two- or four-centred) and recesses |
| `ornament.js` | `arab`, `band`, `shamsa`, `vase`, `brickEdge`, `girih` on a `tilePainter`; `islimi(px, colours)` | fine mirrored arabesque at true scale, medallions, vase panels, guard borders, brick-edged arches |
| `muqarnas.js` | `muqarnasHood({ W, D, zs, zt, start, tiers, cell })` | a light hood in code, for middle distances |
| `scallops.js` | `scallops({ lines, ys, counts, seg, rim, dark })`, `corniceLines(...)` | muqarnas as corbelled tiers of scoops for any plan: a gilded hood, a tiled cornice, mirror glass over a door |
| `cups.js` | `cups({ lines, ys, counts, bulge, band, dark })` | muqarnas as staggered nets of hanging cups that swell forward: a gilded hood seen from below, mirrored corner fans |
| `haft-rang.js` | `haftRang(P, rect, { pal, sym, pts, avoid, pitch })`, `running`, `frame`, `toranj`, `haftRangUnit`, `PAL` | real haft-rang drawing for any shape: khatai scrolls with lotuses, rosettes and buds under islimi with split palmettes; borders, medallions |
| `tile-motifs.js` | `lotus`, `rosette`, `star5`, `bud`, `leaf`, `split`, `pair` | the single motifs |
| `glaze.js` | `tileMaterial(S, map, null, { glaze: { w, h, tile: 0.2 } })` | tile by tile tilt and tone, joints, chips, pooled glaze, in the shader; no normal map to keep in memory |
| `mirror-cut.js` | `mirrorMaterial(S, { cut: 0.075 })` | cut glass one can stand close to: pyramids of three plane mirrors between dark cames, each with its own sharp scrap of the room |
| `mirror-tone.js` | options of `mirrorMaterial`: `contrast`, `calm`, `pieces`, `mirrors`, `edge` | a drawn sheet that reads as cut glass, the wall's mean brightness kept |
| `mirror-net.js` | `m = mirrorMaterial(S, { ...DRAWN }); m.map = mirrorNet({ star: 0.3 })` | a drawn net of six-pointed stars and hexagons, each piece one pane |
| `mirror-drawn.js` | `P = drawnMirror(ctx, S, { pattern: scrollPattern() }); scene.add(P.mesh())` | a real wall's mirror work, every piece in its place, a mirror of its own: see "A real wall's mirror work" below |
| `mirror-draw.js` | nets, bars, `drawSheet(pattern)` | the drawing, once, into one small texture |
| `mirror-room.js` | `mirrorRoom(ctx, { scene, box, lamps, at })` | the room such a wall looks into: the scene's own, or a drawn tomb chamber |
| `mirror-scroll.js` | `scrollPattern()` | the first pattern: the panel of star and leaves in Shiraz |
| `room-light.js` | `roomLit(material, { win, lamp, box, dark })`, `ROOM_SIDE` | rooms lit in the shader by light that has a side; any material, mirror too |
| `muqarnas-vault.js` | `muqarnasVault({ W, D, zs, zt, start, cells, tiers })`, `muqSheets(V)`, `muqarnasNet({ lines, ys, cells })` | closed tiers of true pointed niches, painted or in plane sheets (`facets`), for hoods and cornices |
| `naskh.js` | `script(g, text, x, y, w, h, { fill, stretch })` | sets a confirmed text in a box of a canvas (Amiri Bold, OFL, cut to the letters used: cut it again for a new text) |
| `sculta-mesh.js`, `sculta/convert.mjs` | sculta `.glb` → a compact module with baked occlusion → geometry | hoods seen close (imam-ali-shrine/sculta) |
| `textures.js` | data textures, normal maps from heights, noise, a cache per renderer | helpers |

Inscriptions: the painter has no text on purpose. Draw a text only when it is confirmed (its source in the place's
NOTES.md); until then a band carries scrolls.

## A real wall's mirror work (24 Dec 2026)
```js
import { drawnMirror } from '../../lib/shrine/mirror-drawn.js';
import { scrollPattern } from '../../lib/shrine/mirror-scroll.js';
const P = drawnMirror(ctx, S, { pattern: scrollPattern(), room: { box: [[x0, y0, z0], [x1, y1, z1]], lamps: [{ at: [x, y, z], r: 0.85, col: [9, 8.1, 6.6] }] } });
scene.add(P.mesh());                      // one panel, 1.66 x 1.71 m, its middle at the origin, looking to +z; or P.material on any mesh whose uv are metres
// each frame's applyColors: P.setNight(night)
```
`box` is the room in the scene's own metres: the wall must stand on its edge or inside. One room for several patterns: `room: mirrorRoom(ctx, {...})`, given to each.

### Draw your own, step by step
1. **Photos**: one near and straight on (0.5 to 1.5 m of wall across the picture), one of the whole panel, both evenly lit. Look only: none is shipped, none is traced into a texture.
2. **Lay them flat** on one another by four to six points each (corners, tips, drops), in millimetres from the panel's middle. The scale: a known length in the same plane; then a net that must be regular
   (hexagons, rosettes) tells whether height and width agree: here it corrected the height by 5 %.
3. **Find the rule before the lines.** Lay the flat picture over its own mirror images: most panels are the same in four quarters (`sym`, always on now). Leaves round a star are one half leaf, mirrored and turned (`turned`).
4. **Read the lines off** with a grid of 10 mm over the enlarged photo: 10 to 20 points along the middle of each glass bar are enough (`curve`; a third number 1 makes a corner). Closed outlines are `shapes` with a net each, bars are `bars`,
   round ends `balls`, single cut pieces `drops`.
5. **Name the nets**: `triangles({ h })` slanting lozenges halved, `hexagons({ a, hex, tri })`, `rosettes({ a, pieces })` twelve-petalled stars (pieces as polygons round one petal), `pyramids({ s, slope })` raised three-sided
   points. Count pieces over a long stretch for the pitch. Another net is a function `(x, y, o)`: name the piece (`o.a, b, c`), its glass, the distance to its edge, and its lean if it is cut.
6. **Glass**: `glass: { clear, bar, amber, ... }`, linear: what the silver gives back through it. `clear` first, `bar` second.
7. **Check**: draw the sheet over the flat photo; lines should lie within 3 mm. Then the wall from 0.5, 3 and 10 m beside the photos.

What it does: each piece lies about half a degree out of true (one in twelve a good deal more), so from near one sees the hall, the people and oneself in it, broken at every joint; cut faces throw it further; bars are calm, with dark edges;
plaster shows in the joints here and there. Pieces smaller than a few pixels are gathered into groups; a few small lights flash and go as one walks. No two panels and no two quarters lean alike.

- **Weight**: 17 KB of code, zipped; no picture is fetched. Memory 17 MB for the sheet at 2048 (4 MB at `px: 1024`, for phones) and 8 MB for the room, once, however many square metres wear it. Drawing: 0.1 to 0.5 s for a coarse sheet
  at once, the fine one 1 to 2 s later in slices of 7 ms (`P.ready`). Two triangles a wall.
- **Frame**, GPU, 2560 x 1600 with the wall filling the picture (59 m2, which is what the screen shows of 300 m2 too: the cost goes by the pixels), least of 30: 2.4 ms at 0.5 m, 3.3 at 3 m, 4.6 at 8 m (up to 5.6 on a busy machine); `cut` and `mirror-net` 1.9 to 2.4. So it is
  meant for the walls one walks up to; `mirrorNet` for vaults and far halls.
- **Shimmer** (mean change of the picture when the eye moves 4 mm): 19.8 % at 3 m, 13.7 at 5 m, 8.2 at 10 m; `mirror-net` 16.7, 15.0, 10.7.
- **Blind scores**, two new judges each round, photo beside both, 0.5, 3 and 10 m, day and lamps, accuracy/realism: first 5.2/4.3, last 6.4/5.0 (at 3 m 6.4/6); the library's `cut` and `mirror-net` 0.5/2.3 (another drawing, so their accuracy says little). The aim of 7.5 was not reached.
- **Still weak**: from 8 m on the glints are square points of like size and the bars too chalky; near by, the drawn hall shows as blotches (its mirror walls are specks), so give the scene's own room where one can (`scene`); the small net of kites is
  simplified; no real depth: bars and points are only shaded. The strip of raised pyramids beside this panel is not drawn yet; `pyramids` is there for it but was not judged.

## Parts of imam-reza-shrine that could switch to it later
`gold-plate.js` and `gold.js` (→ `gold.js`), `tex.js` marble (→ `marble.js`), the environments in `context.js` (→
`env.js`), `sculta/load.js` and `convert.mjs` (→ `sculta-mesh.js`, `sculta/convert.mjs`). None was changed.

## Changes
- 22 Dec 2026: first version, with `imam-ali-shrine`.
- 2026-12-22 (imam-ali-shrine, pass 1): new `ornament.js`. New options, all off by default, so nothing changes for present users: `mirrorMaterial` `girih` (six-pointed stars, metres apart) and `blue`; `goldMaterial` `spots` ([count, height, reach, strength]) and `fade`; `archAt` / `archPts` last argument `pow` (2.3 as before; lower is sharper).
- 2026-12-22 (imam-ali-shrine, pass 2): new `scallops.js`. New options, all off by default: `shrineEnvironments` `sky`, `floorVary`; `goldPlates` `jit` (each plate's own tilt; 0.006 for flat fronts, more turns them into a checkerboard), `nails`; `marbleMaterial` `lamps` and the new `poolLight()` (mast lamps on a floor by night); `mirrorMaterial` `glass` with `frame`, `frameW`, `frameCol`, `glint`, `flash`, `low`, `glow` (silvered glass that flashes as one moves). `imam-reza-shrine` and `akbarieh-garden` compared before and after, day and night: unchanged.
- 2026-12-22 (imam-ali-shrine, pass 3): new `cups.js` and `naskh.js`. New options, all off by default: `goldMaterial` `sheets` (polished sheets drawn in the shader, no two alike, joints that thin out with distance; pass `null` for the texture); `mirrorMaterial` `strap`, `hexTone` (with `glass`: strapwork of stars, hexagons and triangles); `nicheGeometry` `pow` (2.3 as before). The shaders for the earlier options were compared as text before and after: the same.
- 2026-12-22 (alaeddin-hossein-shrine, pass 2): new option `mirrorMaterial` `salt` (default 0.45, as before): how dark the dark tenth of the glass is, for walls whose painted pattern should read; a `map` on the material multiplies the glass. Nothing changes for present users.
- 2026-12-22 (imam-ali-shrine, short pass): new option `mirrorMaterial` `depth` (off by default): dark gaps between the bright pieces of glass.
- 2026-12-22 (bayn-al-haramayn, inside): new option of `script()` in `naskh.js`: `font` ({ family, ok }), another cut of the font that a scene brings with its own texts. Nothing changes without it.
- 2026-12-22 (imam-ali-shrine, pass 4): `naskh.js` cut again with the letters of Quran 24:35-37, 76:1-31, 78:1-40 and two Divine Names (55 KB, 3 KB more); the code and every earlier text are the same.
- 2026-12-22 (imam-ali-shrine, pass 5): new option `mirrorMaterial` `crisp` (off by default; with `strap`): the glass within each star and hexagon evened and the bands rounded, so that strapwork reads as a pattern. New `spandrels()` in `ornament.js`: one great scroll drawing mirrored into the two corners over an arch.
- 2026-12-23 (materials seen from 1-5 m): new `haft-rang.js`, `tile-motifs.js`, `glaze.js`, `mirror-cut.js`, `muqarnas-vault.js`, `SOURCES.md`, `SCORES.csv`. **Every new look is an option; nothing changes for present users** (six scenes compared, day and night, desktop and phone). To switch a scene over, one word each:
  - tiles: `arab(P, r, { ..., real: true, rep: 0.9 })` (a unit holds four scrolls, so give `rep` twice to three times the old value), or `haftRang()` for a whole panel drawn for its own shape; about 650 px a metre to be sharp at 1.5 m. Then `tileMaterial(S, P.texture(), null, { glaze: { w, h } })` and `grid: false`.
  - mirror: `mirrorMaterial(S, { cut: 0.075 })` instead of `facet` or `glass`; `room` takes the colours of the hall it hangs in.
  - muqarnas: `muqarnasHood({ ..., vault: true })`, with `facets: true` for gold; `scallops({ ..., net: true })`, `cups({ ..., net: true })`. For painted tile use `muqarnasVault` with `muqSheets`.
  - gold: `goldMaterial(S, null, { ..., sheets: {...}, hand: 1 })`; marble: `marbleMaterial(S, null, { slabs: { w, d, bond, strip, panel, inlay } })` (no texture).
  - `S.U.noise` is the texture itself, not a uniform: in a shader hook write `{ value: S.U.noise }`, else the sampler reads nothing and no error shows.
  - Scores (`SCORES.csv`, three blind reviewers on the same spots in /parts/: 1.5 m, 4 m, 30 m, day and night; minutes are rough): tile panel 3.5/3 to 6.5/6, ornament 5/4.5 to 6/6, mirror 4.5/3.5 to 6.5/6, gilded hood 3/2.5 to 5/4.5, cups 3.5/3 to 5/5, scoops 3/3 to 6/5.5, gold 6/5.5 to 6/6, marble 4/2.5 to 6/5.5, tiled vault 6/5.5 (new). The old marble was shown on a cube, which it was never meant for.
  - Memory: a painted sheet of 2.4 x 3.4 m at 680 px a metre is 15 MB (20 MB with mipmaps); the demo iwan's four sheets together about 25 MB; mirror, gold and marble need no texture of their own beyond the shared 256 px noise. Triangles: tiled vault of 9 cells and 8 tiers 40,000 (`light: true` for far ones), gilded hood 3,700.
  - Still weak: the muqarnas is one niche repeated, without star recesses, corner squinches and brackets of a true plan; the mirror has one net only; grazing gold goes grey-white; the marble's inlaid squares are smaller and closer than in Najaf; the drawing's lines are too even.
- 2026-12-23 (mirror work that reads, from alaeddin-hossein-shrine): new options of `mirrorMaterial`, **all off by default**; the shaders of 22 present kinds of call were compared as text, old and new: the same.
  - `contrast` (1; 1.7-2.1 is good): the tones of the drawn sheet (`map`), or of the figures of `strap`, raised to that power. A plain power darkens a wall, and by another amount at every distance; here the loss is worked out from the picture for each mip level and given back. `calm` (0; 0.7): the panes' random tones evened out. Measured on a wall from 0.7 to 60 m: the mean light changes by 1-4 %. Don't use `contrast` beside a power of your own (`FACE` in the shrine's inside.js).
  - `pieces` (0; 1): each drawn piece leans and flashes as one pane, instead of a random grain laid over the drawing: this is what ends the wallpaper look. Only for sheets in which **every piece has a flat tone of its own** (`starSheet`-like nets, `mirrorNet`): a ground of one tone becomes one great pane, and scrolls with shading lose up to 40 % of their light.
  - `mirrors` (0; 1; with `pieces`): each piece shows its own sharp scrap of the hall that `cut` draws (`room`: its colours). The light then depends on where one looks: 0.22-0.38 against 0.25 on the test wall. `edge` (0; 0.8): bright and dim ground edges beside the cames.
  - Tried as defaults in Najaf, the shrine of Ala al-Din Husayn and Akbarieh, day and night: the means stayed within 1.5 %, but the pattern was only a little clearer in Najaf, no better in the shrine (it has its own power) and the same in Akbarieh. So the defaults stay.
  - Tried in Imam Reza's halls in place of `kit/aine.js` 'wall' (not published, the scene is its own session's): the pale lines close up and the even rows of triangles are gone; GPU 3.4 to 3.6 ms. Far walls get patchier there: try `mirrors: 0.5`, and `amberK: 0` for silver only.
  - Blind scores (mirror-net, realism/accuracy, 0.9, 2.2 and 4.5 m beside e01 and e02): 4.5/5 before, 5/5.5 after. Still weak: stepped edges between pieces at one pixel per point, no real relief, noise from 4-5 m on, one net only.
- 2026-12-23 (rooms lit in the shader): new `room-light.js`. A lamp weighed by `abs(dot(normal, to the lamp))` lights a column from both sides and leaves a dark seam down its middle; `roomLit()` takes the point's own normal, turned to the eye, with a wrapped one-sided term: one lit side, one dim side. Checked on two columns, a barrel vault and a flat wall, day and night, and on instanced columns of mirror work: what faces the lamp squarely is as bright as before, the vault over a lamp dims toward its far side. Nothing uses it yet. For a scene's own light put `ROOM_SIDE` after `<common>` and write `roomSide(roomFace(n, p), toLamp, 0.35, 0.45)` for `0.45 + 0.55 * abs(dot(n, normalize(toLamp)))`; tried so in Najaf's tomb chamber (not published): mean within 1 %, hardly a visible change, since its walls face the lamp. Blind scores: first pair 4/4.5 to 4.5/5, second pair 5/5.5 both, so the gain is small in a bare test bay; both reviewers miss contact shade at the feet of columns, which this does not make.
- 2026-12-24 (a real wall's mirror work): new `mirror-draw.js`, `mirror-drawn.js`, `mirror-room.js`, `mirror-scroll.js`. New files only, no scene uses them yet and nothing changes for present users. First pattern: a panel of the tomb chamber in Shiraz. How to use it and draw another: above.
- 2026-12-24 (the room in the glass never black): `room.take()` clears for itself, whatever `renderer.autoClear` says, and the drawn room is taken once more when a wall that wears it is first really drawn; no `take()` by hand is needed any more for a drawn room. Check: `node tools/check-mirror-room.mjs` (walls made in the first step, a late step and after the opening).
- 2026-12-27 (lighter): the drawn room of `mirrorRoom()` is let go 20 s after its last taking (59 MB on the card in Alaeddin), and drawn again, the same, if `take()` is called later. A caller's own `take()` from `update()` counts as the last one. Nothing to change for users.
- 2026-12-30 (the drawing beside the page): `mirror-draw.js` split in two. The arithmetic stands in `mirror-bake.js`, without three.js, so a worker can do it: `baking(pattern, px)` gives the numbers; `given(pattern, px, numbers)` keeps them on the page, and `drawnMirror` takes a sheet that is there already instead of its coarse first one. Whoever used `mirror-draw.js` finds everything under the same names; three sizes compared, the same to the last byte (384, 1024, 2048). Example: `src/scenes/alaeddin-hossein-shrine/early.js`.

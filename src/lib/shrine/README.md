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
| `naskh.js` | `script(g, text, x, y, w, h, { fill, stretch })` | sets a confirmed text in a box of a canvas (Amiri Bold, OFL, cut to the letters used: cut it again for a new text) |
| `sculta-mesh.js`, `sculta/convert.mjs` | sculta `.glb` → a compact module with baked occlusion → geometry | hoods seen close (imam-ali-shrine/sculta) |
| `textures.js` | data textures, normal maps from heights, noise, a cache per renderer | helpers |

Inscriptions: the painter has no text on purpose. Draw a text only when it is confirmed (its source in the place's
NOTES.md); until then a band carries scrolls.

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

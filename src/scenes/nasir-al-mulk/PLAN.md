> **Superseded (pass 5):** the sizes and the orientation below are run 0's estimates and were wrong; the measured plan is in
> `layout.js` and `places/nasir-al-mulk/NOTES.md`. Kept for the history of the work.

# Nasir al-Mulk Mosque (مسجد نصیرالملک), Shiraz: plan

Built 1876–1888 (Qajar). The scene is the classic morning view inside the **west prayer hall (shabestan)**: rows of
spiral-fluted stone columns, tiled pointed vaults, the seven coloured-glass orosi windows on the courtyard (east)
side, and the coloured light they throw on the rugs and columns. Sources disagree whether this hall is the "winter"
or the "summer" hall; it is the one with the twisted columns and the orosi windows, on the courtyard's west side.

References (looked at only, never shipped): Commons categories *Nasir-ol-Molk Mosque*, *Columns of …*, *Interior of
…*, *Windows of …*; the working set is in the work folder (`refs/`, `refs/index.txt`, notes in `refs/NOTES.md`).
Also: travel sites and image search for the morning light; the Wikipedia article (`ref` in places.js).

## What the photos show (and the numbers used)

All sizes are estimates, scaled from visitors (1.6–1.8 m) and rugs beside the columns; ±10%.

| Thing | Seen | Used |
|---|---|---|
| Columns | 12, two rows of 6, monolithic stone, cream with a faint pink (r02, r08: six per row down the middle aisle) | `HALL.ROWS` = ±2.0 m, x = ±1.8, ±5.4, ±9.0 |
| Bays | 7 along the hall, one window each on the east side (r07 panorama, r14 from the courtyard) | pitch 3.6 m, hall 25.2 m inside |
| Aisles | 3; the side aisles a little narrower than the middle | middle 4.0 m between column centres; side aisles to walls at ±5.6 m |
| Shaft | ~0.50 m over the ridges, 12 round ridges with sharp grooves, steep twist (ridges ~40° off horizontal) | 12 flutes, 1.5 turns over 2.2 m |
| Foot | plinth, torus, flutes end in round-topped tongues (r06 bottom) | 0–0.32 m |
| Necking | hanging pointed teeth, a band, a torus (r03) | 2.27–2.50 m |
| Capital | flaring bell covered by palmettes of finger-like leaves, tips curling out (r01, r03) | 2.47–3.10 m, 8 palmettes x 5 fingers + 8 narrow leaves, carved in relief |
| Impost | square abacus with cut corners; a square block carved with a floral frieze; thin cornice (r01, r03) | 3.02–3.64 m; arches spring at 3.64 m |
| Arches | pointed, between all columns and from the walls; faced and lined with banna'i (glazed brick ends in lozenges and square kufic: cobalt, black, turquoise, white, yellow on buff) | two-centred, rise 0.66–0.7 of the span |
| Vaults | a domical vault over each bay; in the middle aisle shallow domes with pink floral roundels (r13, r16) | crowns 7.25 m (middle) and 6.85 m (sides); floral tiles above 6.2 m |
| Walls | buff brick; a grey-green dado ~0.9 m; shallow pointed niches with tile panels on the west wall; a tall tiled niche at each end of the middle aisle (r08) | dado 0.95 m |
| Windows (orosi) | pointed openings in deep recesses: four door leaves below with small coloured panes in lozenges, a transom row, a fanlight of rings of petals round a rosette; glass red, cobalt, yellow, green, clear, turquoise, orange; brown wood (r03, r05, r14) | opening 2.3 m wide, springing 3.05, crown 4.35; recess 2.66 m, crown 4.85, 0.38 m deep |
| Floor | rugs: red fields with cream/blue medallions laid bay by bay, narrow runners along the column rows; blue-grey tiles where bare (r02, r05, r08) | one rug per bay and aisle, runners under the rows |
| Lamps | brass bowl lamps hanging on long rods/chains down the middle aisle (r11) | one per bay, at 3.15 m |

## Camera

In the west side aisle, two bays from the south end: eye (-7.6, 1.55, 4.3), looking at (-1.0, 2.5, -6.0), fov 62:
east-north-east across both rows of columns to the window wall, the pools on the rugs in front. (Frame of
three.js: x north along the hall, y up, z west; the windows face -z.)

## Light

- **Sun**: a winter morning, ~22° high from the east-south-east. One `DirectionalLight` with a shadow map of the
  columns and vaulting, drawn once (`autoUpdate = false`).
- **Coloured pools**: every lit material multiplies its direct light by the glass picture where the ray from the
  shaded point toward the sun crosses the window plane (`glassPatch` in `nasir-al-mulk.js`; `windowTextures().light`
  is black on wood and wall). Exact projections of the real window design, no extra lights; the columns' own
  shadows come from the shadow map.
- **Bounce**: the hemisphere light's ground colour is the warm rose of the sunlit rugs (stronger than the sky term).
- **Night**: sun off, glass nearly black, three warm point lights at the lamps.

## Parts and files

- `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js`: shaft (extruded fluted profile + sculta's twist
  deform; a loft of turned sections does not work, sculta re-pairs the points), foot, neck, capital (lofted
  sections with a computed relief field), top (abacus, impost, cornice). Instanced 12 times.
- `sculta/gen-hall.mjs` → `hall.sculta` → `hall-mesh.js`: walls (window recesses and openings, west niches, end
  niches) and vault (one mass cut by 10 arch tunnels and 21 domical vaults, each the meeting of two pointed barrels).
- `sculta/convert.mjs <glb> <name> <ray>`: AO bake + pack (copied from the Imam Reza Shrine's pipeline).
- `sculta/load.js`: unpacks both, box or cylindrical uvs.
- `tex.js`: banna'i, floral tiles, brick, stone, rugs, the window pictures. `layout.js`: the shared plan numbers.

## Run 0 state and what is weak (next runs)

1. Vault tiling is one banna'i texture by box projection plus floral tiles above 6.2 m: the real arches have
   framed bands (borders along each arch's edge), square-kufic panels, and the domes' central roundels and stellate
   ribs. Needs per-surface uv (arch faces vs soffits vs dome shells) and painted atlases.
2. Domical vaults are cloister vaults (two barrels' intersection); the middle aisle's real domes are shallower,
   round, on pendentives with a ring of cells.
3. Capital: palmettes read, but the fingers are too even and narrow; the impost's carved floral frieze is missing
   (plain panels); the abacus is too tall and plain.
4. Window design is generic (lozenges + fan); the real orosi have finer geometric star lattices in the heads and
   more varied lower panes. The recess walls around the windows need their tiled spandrels.
5. The pools are hard-edged and too regular; real ones are softer (sun's disc, dust) and show the glass's
   irregularity. Add light beams in the air (r07) and a little blur (sample the glass texture at a lower mip).
6. Rugs are crude canvases; need finer weaves and more varied designs, a pile normal.
7. The west wall's niches, end-wall tiled panels and the mihrab are blank brick.
8. Frame time ~6–7.7 ms at 2560×1600 (12 x 41k-triangle columns, PCF soft shadows, three point lights at night):
   over the 6 ms budget. Try LOD for the far columns, fewer capital sections, one lamp light at night.
9. column-mesh.js is ~400 KB (~140 KB gzipped).

## Pass 1 (after the outside review)

- Windows: two orosi designs from r10/r12/r14 in one atlas (six bays: leaves of stacked twelve-point rosettes on a
  diamond lattice, star-lattice transom, fan of petal rings over interlocking daisies; the middle bay: eight-point stars
  in a square lattice, a sunburst wheel with five spokes); dark wood seen against the light; raised wooden panels below.
- Light: pools read from a blurrier mip with distance from the glass; a once-made floor map of the pools tints the faces
  above them (bounce); a soft window fill; brighter, neutral hemisphere. Night: three point lights replaced by an
  unshadowed shader term for the seven east-aisle lamps (r11), glowing globes, dim hall.
- Vaults: decoration chosen per surface in the shader (arches: banna'i lozenges with kufic knots and a framed edge band;
  middle transverse soffits: arabesque cartouches; middle domes: a radial floral medallion turned per bay; side vaults:
  framed haft-rangi panels, two designs alternating). West and end niches lined with tile panels.
- Column: new capital (eight lanceolate leaves with rims and five fanned ribs, back-row tips between, tips curling),
  thin abacus, a carved impost in sculta (row of small palmettes under a scrolling stem with flowers, cornice);
  flatter base tongues; pale fine-grained stone. ~63k triangles a column (capital 33k, impost 14k).
- Floor: turquoise glazed tiles; five rug designs (mirrored floral fields, lobed medallions, corner pieces, meander
  borders, fringes), mixed and turned, tile showing round them; runners with their own repeating texture; dark stone
  thresholds and wooden sills under the windows.
- Phone: down the east aisle from the south end (as r11), fov 74.

## Pass 2 (after orchestrator review 2)

- Light: hemisphere 0.17, window fill 0.1, bounce 11; glass ×3.4 (HDR) and an additive glare plane per window (masked
  off the glass); the sun at 14° up, azimuth 0.3 rad south of east; walls cast shadows. Beams: 12 vertical sheets per
  window along the sun's horizontal direction, additive, brightness ∝ 1/|view·normal| (capped), fading with distance
  from the glass and within 1.5–5 m of the camera.
- Vaults: triplanar world-space mapping (sharp blend); banna'i 1.6 m on the arches and round the middle domes, a
  second banna'i net (cobalt lozenges, turquoise stars) at 1.8 m in the side vaults; the floral medallion only in the
  middle domes; colours desaturated ×0.7 and darkened ×0.78. `gen-hall.mjs`: each bay's vault is a sail dome, an
  ellipsoid through the bay corners 0.2 m above the springing, scaled to the crown height, cut to the bay.
- Walls 1.25 m thick, window recesses 0.9 m deep (`layout.js`). Window leaves (six bays): plain coloured panes with a
  lozenge in each. Columns: cream-grey stone, shaft AO lighter, impost ×0.78 in height toward the springing, the rest
  of the column ×1.029. Rugs nearly wall to wall, medallions ×0.62. Dado 0.75 m, grey, into the recesses.

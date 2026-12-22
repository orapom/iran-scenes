Claude Code doesn't recognize the model "claude-opus-5-6", so it assumes a context window of 1m tokens. Update Claude Code, or see https://code.claude.com/docs/en/model-config#correct-the-window-for-a-gateway-or-custom-model-id to set the window.
[claude-code:unrecognized_model] {"model":"claude-opus-5-6","query_source":"sdk"}
**Review: alaeddin-hossein-shrine, pass 1 (read-only)**

**Frames.** The newest is `wt/.work/sheets/f.jpg` (12:17, day and night). `v1.jpg` has the close views.
- `shots/p1-live-*.jpg` shows an older build: clock tower cropped, different dome band. The after-pass-1 orchestrator review describes that build, so its cropped-tower point is already fixed. Check that 6d26084 is really live.
- I judged from the frames at saved size and did not run the scene. I opened about 20 of the photos, not all.

**Scores**

| | Score | Why |
|---|---|---|
| Realism | 5.5 | Good massing, but flat lighting and CG-looking palms, paving and people |
| Accuracy | 6.5 | Proportions and bay layout are strong; dome pattern, texts and night are weak |
| Completeness | 3 | Outside mostly there, no interior |

## Ten worst differences

1. **No interior.** `v1` a1/a3: shut doors. `int2015-1`, `int2015-2`, `bl12`: mirrored tomb chamber, zarih and vast mirrored hall. *Fix:* build chamber, zarih and inner dome first, then the south hall.
2. **Dome pattern.** `f` day: fairly even, scattered lozenges. `c2015-dome`, `c2017-4`: large stepped white medallions above the foot band, ochre zigzags over them, a second medallion ring, then white kites at the tip. *Fix:* lay out those tiers from `c2015-dome`.
3. **Unread text on the minarets' lower band.** `v1` a3: al-Zalzala, legible at walking distance. `bl18` shows a different text; I can make out «لیلة القدر», so it is probably sura al-Qadr (97). *Fix:* make it plain now (`minaret.js:39`); set the sura only after a full-size reading.
4. **Night light.** `f` night: flat front, uniform green bays, weak arch outlines, yellow balconies. `c2018`: vivid green with bright lamps and deep vaults, red-orange balconies, dark tilework. *Fix:* follow `c2018` throughout, with light falloff inside each bay.
5. **Porch.** `v1` a3: a repeated navy pattern and bare floor. `bl14`: cross arches, turquoise and yellow floral vaults, large wall medallions, chandelier, red carpets, wooden shoe desk. *Fix:* rebuild it bay by bay.
6. **Iwan and gallery depth.** `f` day: iwan and bays lined with one small navy repeat. `c2018`, `c2017-4`: ribbed hoods, nested arches, varied tile fields. *Fix:* model the hood and inner arches, with separate tile sheets.
7. **Calligraphy.** `f`, `v1`: small, thin type with empty ground; scrolls in the strips. `c2017-1`: dense interlaced thuluth filling the band, and white names down every pier strip. *Fix:* enlarge and interlace the panels; read the strip names at full size.
8. **Clock tower.** `f` day: grey veined stone, faint tile, blank base. `bl07`: smooth cream body, strong dark patterned panels framing each window pair, large blue sign box on the base. *Fix:* recolour, enlarge the panels, add the box with plain faces.
9. **Paving and planting.** `f` day: regular tan grid, broad-bladed palms. `bl07`, `nd22`: mixed slabs in buff, pink and grey with diagonal strips; `bl08`: fine leaflets and garlanded tubs. *Fix:* irregular slab sizes and tones, narrow leaflets, tub relief.
10. **Halls' outer wall.** `v1` a2: a long wall of repeated small windows. `bl18`: deep stepped buttresses with tall arched niches, large recessed bays, inscribed panels. *Fix:* rebuild the east wall with real depth.

## Missing rooms and floors

- **Ground:** tomb chamber and zarih, inner side halls, mirrored entrance halls (`ls29`), south and north prayer halls, mosque interior, seminary rooms and garden, clock tower interior, east building.
- **Upper:** gallery rooms and the links between them; any upper level in the halls (their two window rows do not prove one).
- **Roof:** access stairs; minaret stairs.
- **Basement:** no evidence found; rightly not added.
- **Square:** channel fountain (`nd17`, `nd20`), stone portal frames (`bl10`), iron fences.

## Factual and record errors

- NOTES calls the lower minaret band "not legible"; `bl18` is at least partly legible.
- README claims "one night, that of c2018 and nd19", then adds `bl15`'s lamp lines. PLAN admits `bl15` is a different night with a white dome.
- PARTS says no photo shows the mosque's south wall. `bl07` appears to show it at right: tiled pointed arches and an arched window. The scene has plain brick with rectangular windows. Check with the solved camera.
- NOTES cites `nd03` for planting; it is not in SOURCES or `refs/`.
- NOTES describes the court as "pale honey travertine"; `nd22` shows mixed buff, pink and grey slabs in the square. Describe the two separately.
- The site map marks the halls, mosque and seminary `built: true` though only their exteriors exist. Label them "outside only".
- The chronogram is right: 810 + 113 = 923.

**Order for pass 2:** lower band, tomb chamber and zarih, porch, dome pattern, night, south hall.

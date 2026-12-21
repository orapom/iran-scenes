# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Estimate" means read off the photos with no measurement recorded; the code line gives the value used.

| Fact | Value | Source |
|---|---|---|
| Location | lat 35.6803, lon 51.4194 | `src/places.js` |
| Date | Takht-e Marmar begun c. 1759 under Karim Khan Zand; marble throne set by Fath-Ali Shah in 1806 (1221 AH) | `src/places.js` (`age.note`); the English Wikipedia gives 1747–1751 for the terrace, so the start date is uncertain |
| Orientation | the Takht-e Marmar iwan faces south; from the pool the camera looks north; the real morning sun is ESE, right and behind | build log 2026-12-15 (pass 1, 17:49) |
| Viewpoint | south end of the long pool, eye 1.75 m: `pos (0, 1.75, 1.2)`, `look (0, 5.2, -74)`, fov 46° | `src/scenes/golestan-palace.js:15`; spot from Commons m05/m08/m09 and about 15 photo-site shots (pass-1 log); height an estimate |
| Iwan opening proportion | width : height to the lintel = 1.66 (model 1.69) | build log 2026-12-15 (pass 2, 20:12): measured from photo `refs/x/x14` |
| Twisted columns, position | at ±0.53 of the opening's half-width (model 0.51, x = ±3.55 m) | build log 2026-12-15 (pass 2, 20:12): measured from photo `x14` |
| Twisted columns, diameter | about 0.95 m (model 0.8 m, shaft 7.5 m, six strands) | build log 2026-12-15 (pass 2, 20:12): measured from photo `x14`; `palace.js:178, 231-232` |
| Iwan opening | 14 m wide, platform 1.3 m to lintel 9.6 m | `palace.js:20`; estimate |
| Facade front | 60 m wide, painted 15 m high, front at z = −74 (about 75 m from the camera) | `palace.js:18-19`; estimate |
| Facade heights | eave 11.2, wall top 12.1, cornice 12.55, coping 12.78 m | `palace.js:20`; estimate |
| Wing bays | a door bay at \|x\| 9.8 m, then 5 bays at 3.6 m spacing from \|x\| 13.1 m | `palace.js:24-31`; estimate |
| Mirror hall | 7.1 m deep, 10.6 m high | `palace.js:238`; estimate |
| Throne | platform 5.2 × 2.6 m, 0.9 m high; back 2.4 m wide; 7 figure supports | `palace.js:250-252`; estimate (the review says the silhouette is wrong) |
| Pool terminus | a paved crossing, a separate shallow oval basin, a carved veranda base with stairs at the sides (no central flight) | outside review 2026-12-16 from Commons m15, m09, confirmed by the orchestrator; [UNESCO nomination dossier, pp. 16–17](https://whc.unesco.org/uploads/nominations/1422.pdf#page=61) as cited by the review |
| Pool | inner width 5.6 m, water 60 m long, coping 0.5 m wide and 0.32 m high | `garden.js:20`; estimate |
| Fountain heads | every 5 m on the axis; round rough stone knobs | `garden.js:20, 108`; shape from the pass-2 build log; spacing an estimate |
| Pots | every 4.6–6.2 m on the paving 0.5–0.75 m from the coping; weathered tan bowls; about 30 % agave, 35 % flowers, 35 % shrubs | `garden.js:28-31`; build log 2026-12-15 (pass 2) from photos |
| Lantern standards | dark green cast iron along the walks' outer edges; top lantern 3.55 m; cross-arm 0.62 m each side at 2.85 m | `garden.js:172-195`; placement from the pass-2 build log; sizes estimates |
| Walks | cool mid-grey slabs (RGB about 128–156) in rows 0.6 m deep; low green railing on the west walk, hedge on the east | `garden.js:44-50`; build log 2026-12-15 (pass 2, 20:12) |
| Office block behind | 1970s slab, about 112 m wide and 32.6 m high, blue-grey spandrel bands and window ribbons | `garden.js:257-300`, from Commons m08 and photos f79, f88; estimate |
| Opening hours | the palace closes at 16:30, so night photos from the pool are rare | build log 2026-12-15 (pass 2, 20:11) |
| Tile palette used | yellow #dcb04a, cream #eee3c6, cobalt #22479a, turquoise #2f9fb0, rose #d47f8c, blue ground #2c58a8, pink ground #e6bcae | `paint.js:19-23`, by eye; the review and the orchestrator say the real front reads as buff brick with mixed tiles, less cobalt |
| Inscriptions | none modelled; no text confirmed | — |

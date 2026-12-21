# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded (no inscription text has been confirmed for this scene).

Photo ratios were measured in pixels on the photos named (files in `refs/`, listed in `SOURCES.md`); the build logs are
in `briefs/`. Plan sizes come from the World Heritage nomination file for "The Persian Garden" (figs. 2-281, 2-284,
2-285, 2-288/289, p. 447) and the field-survey plan `stewardship-plan.jpg` ("2025 field survey Fig. 1"). "Scene" values
are what the code builds.

| Fact | Value | Source |
|---|---|---|
| Garden plot | 217 × 90 m | nomination file; build log 2026-12-15 (pass 1) |
| Garden area | about 33,000 m² | https://en.wikipedia.org/wiki/Akbarieh_Garden |
| Location | lat 32.853, lon 59.2281 | `src/places.js` |
| Date built | about 1780–1880 (approximate), late Zand to Qajar; sources disagree | `src/places.js`; https://en.wikipedia.org/wiki/Akbarieh_Garden (1880) |
| Roof | one low octagonal lantern, no stack of domes | build log 2026-12-15 (pass 1): `tripyar-11.jpg`, plans |
| Centre block width | ~16.7 m on the plan (140/753 of plan width); scene 16.60 m | plan + `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Centre block height to cornice | scene 10.65 m, derived from width and photo aspect | build log 2026-12-15 (pass 1) |
| Width : height of straight front | photo 575:370 = 1.554; scene 1.559 | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Upper arcade height / roof height | photo 193/370 = 0.522; scene 0.527 | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Centre upper arch span / front width | photo 137/575 = 0.238 (scene 3.95 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Outer upper arch span / front width | photo 75/575 = 0.130 (scene 2.16 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Inner upper arch span / front width | photo 58/575 = 0.101 (scene 1.68 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Centre lower opening / front width | photo 135/575 = 0.235 (scene 3.9 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Upper bays | 5 straight + 2 angled returns | `tripyar-11.jpg`, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Lower portals | 3 straight + 2 returns | `tripyar-11.jpg`, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Roof lantern width / front width | photo 53/310 = 0.171; scene 0.170 (octagonal drum r 1.41 m, 1.18 m tall, depth by eye) | `tripyar-11.jpg`; build log 2026-12-15 (pass 1) |
| Upper gallery | one continuous recessed gallery behind round brick columns, radial brick arches, plaster frieze, pointed inner surrounds (scene depth 2.65 m, not measured) | `img-09.jpg`; first outside review (`reviews/2026-12-16-codex.md`) |
| Wing niches | 2 pointed upper niches + 2 lower recesses per wing, then a projecting end bay | `gardesh-00.jpg`, `itto-13.jpg`; build log pass 3 |
| Right wing, measured in px | inner part with pediment door and 2 windows 80, niche part 105, niche spacing 55, niche width 32, pier to end bay 9 | `itto-13.jpg`; build log pass 3 (`briefs/2026-12-15-progress-before-refine.md`) |
| Wing (scene) | 11.14 m wide; niches at local x 0.7 and 3.95 m, 1.9 m wide; end bay 3.5 m wide, projecting 0.85 m | derived from the `itto-13.jpg` measurements; build log pass 3 |
| Rounded corners of the centre block | shaped brick, scene r 0.5 m | `itto-13.jpg`; build log pass 3 |
| Central upper window | upright mullions and cross bars running into the curved head | `tripyar-04.jpg`; first outside review (`reviews/2026-12-16-codex.md`) |
| Central landing | a framed panel between the two windows | second outside review (`reviews/2026-12-16-codex-codex.md`), `img-09.jpg` |
| Basin centre to mansion front | 77/753 of plan width, ~9.2 m | plan; build log 2026-12-15 (pass 1) |
| Basin size | plan ~11.22 × 6.26 m (fig. 2-285, ~86/690 of garden width); scene 11.96 × 6.79 m to keep the cups seen in the photo | nomination fig. 2-285; `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Basin shape | 2 axial lobes + 2 side cups; pale coping; a large circle set into the basin floor | `gardesh-03.jpg`; build logs pass 1 and pass 3 |
| Approach walk width | plan 34/753, ~4.06 m; scene 4.10 m | plan; build log 2026-12-15 (pass 1) |
| Approach risers | 3 shallow risers (count) | `lastsecond-15.jpg`; build log 2026-12-15 (pass 1) |
| Pots | a few small black pots with geraniums on the basin rim (scene 6 + 2) | `other-01.jpg`; build log pass 3 |
| Day colours, median RGB (`other-01.jpg`) | brick 204/164/131, base 122/94/74, shaded vault 133/121/110, blue rail 71/97/120, pool 3/62/201, pavers 216/208/200 (exposure samples) | build log 2026-12-15 (pass 1) |
| Night colours, median RGB (`ifilm-05.jpg`) | warm vault 234/210/183, cool reveal 150/156/164, brick 177/152/119, water highlights 164/127/64, cobbles 142/133/122 (exposure samples) | build log 2026-12-15 (pass 1) |
| Basin paint, reverse photo | 2/150/232 (exposure sample) | `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Brick and plaster | honey-fired bricks, pale mortar, patterned wing panels, white lime vaults, dark base | nomination file p. 298, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Paving | pink-beige river cobbles, cream coping | `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Pines | fissured grey-brown bark, clipped box and needle foliage | `tripyar-11.jpg`, `amordad-00.jpg`; build log 2026-12-15 (pass 1) |
| Near and back-court pines, distant ridge | positions and heights judged by eye only (not measured) | `tripyar-11.jpg`, `itto-13.jpg` |

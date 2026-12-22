# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
Sizes in metres; the scene's origin is the centre of the ziggurat's base. "By eye" means chosen while comparing with
the photos, not measured.

## The real place

| Fact | Value | Source |
|---|---|---|
| Ziggurat base | 105.2 m a side | https://en.wikipedia.org/wiki/Chogha_Zanbil |
| Original height | about 53 m, five levels (the eras brief says "about 52 m by the usual estimate") | https://en.wikipedia.org/wiki/Chogha_Zanbil; `briefs/2026-12-15-chogha-zanbil-eras-task.md` |
| Height today | 24.75 m (brief: ~25 m of ~50 m) | https://en.wikipedia.org/wiki/Chogha_Zanbil; `briefs/2026-12-16-task.md` |
| Inscribed bricks | every 11th brick course inscribed; 5,257 inscribed bricks found, most in Elamite, 67 in Akkadian | https://en.wikipedia.org/wiki/Chogha_Zanbil |
| Date | about 1250 BC (conventional); `places.js` age from −1249, approximate, Middle Elamite; the builder's reign may be 14th or 13th c. BC | `src/places.js`; https://en.wikipedia.org/wiki/Chogha_Zanbil; https://whc.unesco.org/en/list/113 |
| End | sacked by Ashurbanipal around 640 BC (`places.js`) / around 645 BC (Wikipedia); some place the end of occupation in the late 12th c. BC | `src/places.js`; https://en.wikipedia.org/wiki/Chogha_Zanbil |
| Map point | 32.0091, 48.5217 | `src/places.js` (from an open map gazetteer search, way 378521367, per `docs/scenes/chogha-zanbil.md`) |
| World Heritage | inscribed 1979, the first site in Iran | https://en.wikipedia.org/wiki/Chogha_Zanbil |

Inscriptions: none are rendered as text. The scene shows only a faint tone band every 11th course; no inscription text
has been confirmed or used.

## Measured from photos (build log 2026-12-15, pass 2)

| Fact | Value | Source |
|---|---|---|
| Stage tops in r27 | 0.25 / 0.50 / 0.68 of the visible height; upper temple corner = 1.0, at 1/3 from the left; mud peak just right of it; low front wall ~0.09 | `briefs/2026-12-15-progress-before-refine.md` 19:36: measured from photo r27 (3× crop) |
| Stage tops in the scene | base course 1.3; stage 1 6.8; stage 2 12.4; stage 3 17.2; stage 4 20.6 | `LV` in `ziggurat.js`; build log 2026-12-15 19:47, from the r27 proportions |
| Stage half-widths | base course 54.4; stage 1 52.6 (105.2 a side); stage 2 43.6; stage 3 35.2; stage 4 27.4 | `LV` in `ziggurat.js`; the half-widths are not recorded as measured |
| Temple corner | x −28..−11, z 5..22.5, walls 2.6 thick, from 17.0 up to 26.6 | `TEMPLE` in `ziggurat.js`; top 26.6 from the r27 proportions (build log 2026-12-15 19:47); placement by eye |

## Chosen by eye (in the code; no measured source)

| Fact | Value | Source |
|---|---|---|
| Stage-1 buttress panels | 19 per side, pitch 5.54, recess 0.65, projection 0.5, wall 2.4 thick | `wallGeometry()` in `ziggurat.js`; by eye |
| Upper-stage panels | ~5.6 average, widths 0.75–1.25 × that, projection 0.32–0.57, wall 2.0 thick | `wallGeometry()`; by eye |
| Gate (stage 1) | half-width 7.6; towers 8.5 high projecting 3.2; door 2.3 wide, arch springing at 3.4 with 7 corbelled courses; 5 steps up 1.0 | `wallGeometry()`; by eye from gate photos (w22, w24, w25, r22) |
| Stairway up stage 2 | 18 steps over a 6 m run, 4 wide, a 6.4 gap in the facing | `wallGeometry()`; by eye |
| Erosion base per level | 0, 0, 0.26, 0.4, 0.8 | `ERODE` in `ziggurat.js`; tuned by eye |
| Mud mound | centred near (−4, 5), radius ~27, 3.6 plus noise above stage 4; gullies up to 1.6 deep | `makeLayout()`; by eye |
| Brick | ~0.39 square, courses 0.105, stretcher bond | `ziggurat.js`; size not sourced in the logs |
| Base-course bricks | 0.62 × 0.16 (modern restoration) | brick shader; by eye |
| Putlog holes | 2.9 × 2.1 grid, 17 % filled | brick shader; by eye |
| Paved court | half-width 66, bricks ~0.52 | `COURT` in the scene, `ground.js`; not measured |
| Low outer wall at the foot | 57.4–58.6 out, 1.2 thick, 1.25–1.8 high, stretches 5–11 long | scene file; by eye from r27 |
| Inner enclosure wall | half-width 190, 2.8 thick, 0.2 to ~1.6 high | `ENCL` in the scene file; size not sourced |
| Round altar | rings r 3.6 / 3.1 / 2.7, tops 0.55 / 1.15 / 2.6, at (−16, 61.4) | scene file; by eye from r01 |
| Foreground ruins | 13 walls 0.3–0.6 high, ~1.1 thick | `RUINS`; by eye, after r18 |
| Lamps | 72 fixtures: 16 per side, 1.2 in front of stage 1, plus 2 per gate | scene file; layout from r18 / f71, approximate |

## Colours (by eye, from the photos)

| Fact | Value | Source |
|---|---|---|
| Fired brick | `#bb8052` (pass 1 sandy buff found too pale; pass 2 warmer) | `BRICK` in `ziggurat.js`; build log 2026-12-15 19:49, compared with r27 |
| Base course / doorway / dust / salt / lamp | `#d0b088` / `#20160f` / `#cdb08b` / `#e2d8c6` / `#ffb066` | `BRICK` in `ziggurat.js`; by eye |
| Mud core | buff `#d6bb93`, pale `#e2cba6`, brown `#b89170`, dark `#9a7656`, grass `#a49a62`, green `#8d965a`, brick drift `#a87a58` | `MUD` in `ziggurat.js`; by eye |
| Day haze / night lamp tint | `#e6dccb` / `#ffc680` | scene file; by eye |

Claude Code doesn't recognize the model "claude-opus-5-6", so it assumes a context window of 1m tokens. Update Claude Code, or see https://code.claude.com/docs/en/model-config#correct-the-window-for-a-gateway-or-custom-model-id to set the window.
[claude-code:unrecognized_model] {"model":"claude-opus-5-6","query_source":"sdk"}
# Review: alaeddin-hossein-shrine, 23 Dec 2026

**Limits:** `.work` holds only four frames of this scene, all of the opening view (`.work/codex/…-today-{day,night}{,-phone}.jpg`, 23 Dec, 00:20). `.work/shots` is empty, so nothing indoors, on the roof or in the side courts could be judged. I opened about 21 of the reference photos, mostly exteriors, and did not zoom into the frames.

| | Score | Why |
|---|---|---|
| Realism | 6 | Good massing and tile, but flat light, clean surfaces, a painted-looking sky |
| Accuracy | 7.5 | Layout and dome pattern hold up; muqarnas, lettering and night light do not |
| Completeness | 7 | From PARTS.md, not seen: three bare interiors, square unfinished |

## Ten worst differences
1. **Sun behind the shrine, front lit from before it** (day). The camera looks to about compass 27, where the sun never stands at this height in Shiraz. `alaeddin-hossein-shrine.js:65-66` turns the light onto the front regardless. Photo: `c2015-masjed`. Fix: keep the sun disc out of frame and light from the south-west; the shared sky is the orchestrator's.
2. **Minaret muqarnas reads as a smooth painted funnel** (day). Photo: `c2015-minaret` shows deep, projecting, stepped cells with black shadows. Fix: push the tiers outward, darken the hollows, add hanging points.
3. **Front too bright and blue at night**, the lower arches cyan. Photo: `c2018` has dim grey-blue tile, with only the galleries and great iwan bright. Fix: cut the light on the wall by about half; make the lower arches whiter, as in `nd15`.
4. **Clock tower dead at night**, its screens dull green. Photo: `bl01` shows every arch glowing green from within and a lit clock. Fix: emissive backing behind the screens and dials.
5. **Paving is dry, blurred and speckled** (day phone, foreground). Photos: `bl07` (wet, mirror-like), `nd22` (dry, irregular rosy slabs, worn edges). Fix: finer near texture, varied roughness, stains, stronger pale diagonals.
6. **Greeting uses a font's letterforms** (day). Photo: `c2015-minaret` has long drawn-out strokes in «سیّد» and «حسین», and heavier letters. Fix: redraw the outlines by hand from this photo.
7. **Entrance canopy is a bare gable** (both). Photos: `bl02`, `bl08` show a dark fascia carrying an inscription. On `bl02` I read «رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ…» (17:80). Fix: add the fascia; check the text at full size, then record it in NOTES.md.
8. **Planting is wrong in kind and size** (day). Photos: `bl07` has a tall bare-trunked pine by the right mast; `bl08` has a dense orange tree before the iwan and shrubs hiding the palm trunks. The frame has a small bush, bare thick trunks and no pine. Fix: add the pine, enlarge the orange tree, fill the bed.
9. **People are sparse and crude** (day, left). The chadors read as smooth black cones. Photos: `nd22`, `mh-14`. Fix: folds and faces in the shared people library (tell the orchestrator), plus seated and standing groups.
10. **The square looks swept clean** (day). Photos: `bl08` (barriers, national flag, clipped shrubs in tubs), `nd15` (parked motorcycles, flags), `bl07` (large flags at the front). Fix: add these, with a few cables, cameras and stains.

## Missing rooms and floors
- **Bare envelopes:** north hall, mosque interior, clock tower interior.
- **Not built:** seminary cells, observatory interior, stone-carving workshop, east building beyond its walls.
- **Missing outside:** the square's fountain and channel (`nd17`, `nd20`), portal frames (`bl01`), fences.
- **Unsettled:** the film puts the museum on the upper floor; the scene has it 1.9 m up.
- **Basement:** no evidence found, rightly not added.

## Factual errors and gaps
- **SOURCES.md, `ap-workshop`:** calls it a "tile workshop". Its caption says «کارگاه سنگ‌تراشی», stone carving, as PARTS.md has it.
- **Same caption, unused:** the workshop dates from 1381 solar and made the tomb's gravestone. Add both to NOTES.md.
- **`ap-museum`:** the caption also lists carpets, scales and coins; check that they are shown. "Oak" is doubtful: the cases look like dark grey-brown wood.
- **Tower height:** published 24 m, built 23.1 m. NOTES.md says so openly, but the choice needs a reason.
- **Mixed years:** `bl07`'s cabins, the 2017 board (`c2017-3`) and the 2025 lamp strings stand together, although the scene is labelled "today". Pick one year or state the mix in README.md.
- **Checked and right:** the chronogram (810 + 113 = 923) and the qibla (237.4).

## Do first
Fix 1, 3 and 4 (light), then 2. Before the next review, save frames of the tomb, south hall, porticos, seminary, museum and roof: most of pass 4's indoor work cannot be checked without them.

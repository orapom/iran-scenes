# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded for this scene (none modelled).
No measured drawing or survey was used: the code says "Real layout (from photos and the plan)", but no plan is
recorded in the build logs. Most sizes below are estimated from the reference photos (files in `SOURCES.md`) and
are marked so. Main write-up: `docs/scenes/si-o-se-pol.md` section 4.

## Published facts
| Fact | Value | Source |
|---|---|---|
| Built | 1599–1602 | https://en.wikipedia.org/wiki/Si-o-se-pol; `src/places.js` (`age`, approx.) |
| Built (Hijri) | idea 1008 AH; order to finish 1011 AH | https://fa.wikipedia.org/wiki/سی‌وسه‌پل |
| Length | 297.76 m (en); 295 m (fa) | https://en.wikipedia.org/wiki/Si-o-se-pol; https://fa.wikipedia.org/wiki/سی‌وسه‌پل |
| Width | 14.75 m (en infobox); 14 m in text, 13.75 m in infobox (fa) | same two pages |
| Arches | two superimposed rows of 33 arches | https://en.wikipedia.org/wiki/Si-o-se-pol |
| Longest span | about 5.60 m | https://en.wikipedia.org/wiki/Si-o-se-pol |
| National heritage listing | no. 110, 15 Dey 1310 SH | https://fa.wikipedia.org/wiki/سی‌وسه‌پل |
| Location | 32.6446 N, 51.6675 E | `src/places.js` |

## In the scene
| Fact | Value | Source |
|---|---|---|
| Length | ≈ 297.8 m (sum of the plan below) | task brief 2026-12-20 ("~298 m") |
| Deck width `W` | 13.75 m | task brief ("~14 m"); code comment in `bridge.js` |
| Lower arches | 33, pointed two-centred (centres 0.22 w in, apex 0.686 w above the springing) | brief, photos; the arch rule is a modelling choice |
| North spans | 3 wide spans, 6.4 m, springing 1.9 m | estimated from photos r07, r03 |
| Regular spans | 30 × 5.2 m, springing 2.3 m | estimated from photos |
| Piers | 4.0, 4.0, 4.4 m (the tower pier), then 29 × 3.3 m | estimated from photos |
| Abutments | north 7.0 m, south 7.5 m | estimated |
| Two-order arch | outer recess 0.8 m wider, 0.25 m deep | estimated from r07 |
| Heights | string course 7.2 m; gallery floor 7.75 m; upper arch apex 12.35 m; top 13.3 m | estimated from photos |
| Upper bays | two over every span, width ≤ 3.25 m; next to the tower a blind bay, then two narrow 3 m bays | r03, r07 (build log 2026-12-20) |
| Upper bay depths | panel 0.25 m, arch reveal 0.95 m, cell to 3.55 m, back wall to 4.3 m; back arch 0.82 of the cell width, apex 12.0 m | r07, r03; modelled (build log 2026-12-20, round 4) |
| Cell dividers | doors 0.8 m wide, apex about 9.6 m | modelled |
| Stone base | grey limestone up to about 1.6 m, buff brick above | photos |
| Regular pier feet | half-round stone feet r 1.42 / 1.22 m to 1.6 m; pointed brick cutwater to 3.45 m, apex 4.75 m (upstream); rounded with a conical cap (downstream) | r07, r13, r03 |
| Wide north pier blocks | front rounded in plan, r 1.25 m; barred window 0.95 × 1.75 m at 3.0 m | r07 (build log 2026-12-20, round 4) |
| Round towers | r 1.75–1.8 m, at x = −3.5 and over the 3rd pier, rising 1.9 m above the top; pale limestone; pointed-headed window 0.52 m wide, 8.95–10.45 m up, lighter surround | r03, r07 |
| Brick | 24 × 5.5 cm, 1.2 cm joints, 6.7 cm course, running bond | code comment ("Safavid bricks"); approximate, no source recorded |
| Ashlar | courses 40 cm, blocks 55–115 cm | modelled |
| Promenade | 1.9 m above the water | estimated |
| Far city | 16 blocks of 6–11 storeys, 140–460 m behind the south bank | r13, r14 |
| Water colour | day `#2f6a86`, night `#03070d` | owner's order (clean blue), not sampled from a photo |
| Earlier water colour (dropped) | olive `#5f5d3c` | build log 2026-12-20 (pass 3c), after r07 |
| Night lamp strength | 0.7–1.15 per vault and cell, 80 % falloff toward mid-bridge | r10, r12 (build log 2026-12-20, round 4) |
| Fog | FogExp2 0.0021 day, 0.0014 night | tuned |
| People | about 1.68 m | generic |

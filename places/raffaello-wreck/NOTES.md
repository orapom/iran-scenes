# Notes: measured facts and proportions

Each fact with its source. Ship figures in the first part come from the pass-1 "SHAPE table" in
`briefs/2026-12-16-progress-pass1.md`, measured from a 1960s cutaway profile scaled to 276 m and from photos in service
(the cutaway's file is not identified). Facts about how she lies are mostly assumptions: no source describes it.
No inscriptions: the brief forbids lettering and emblems on the wreck.

## The ship
| Fact | Value | Source |
|---|---|---|
| Length | 275.5 m (scene 276 m) | [Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello); build log 2026-12-16 (pass 1) |
| Gross tonnage | 45,933 GRT | [Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello) |
| Beam / draught | 30.2 m (half-breadth 15.1 m) / 10.4 m | build log 2026-12-16 (pass 1) |
| Keel to sun deck | ~29–30.2 m | build log 2026-12-16 (pass 1): measured from the cutaway profile |
| Keel to funnel hood top | ~43–45 m | build log 2026-12-16 (pass 1): measured from the cutaway profile |
| Funnel centres | 0.683 and 0.785 of her length from the bow (87.5 and 59.3 m from the stern), 28 m apart | build log 2026-12-16 (pass 1) |
| Funnel cage | base Ø ~14 m, waist ~9.5 m; two tiers of 24 diagonal struts each way (0–8.2 m and 8.2–12.6 m); struts flat strips 0.45 × 0.12 m; ~3 m base house | build log 2026-12-16 (pass 1): measured from photos |
| Funnel hood | 20 m long, ~12 m wide, overhang aft ~7.5 m, skirt 1.5 m deep tapering to 0.6 m, black | build log 2026-12-16 (pass 1) |
| Deck spacing | ~2.7 m | build log 2026-12-16 (pass 1) |
| Stern terraces | at 14.6, 17.3 and 20.0 m (steps at x = 9 and 19 m from the stern) | build log 2026-12-16 (pass 1) |
| Sheer | rising 4.5 m over the last 76 m to the bow | build log 2026-12-16 (pass 1) |
| Bilge radius | 2.6 m | build log 2026-12-16 (pass 1) |
| Openings | two porthole rows in pairs ~1.6 m apart; promenade panes in threes; house windows 0.55 m wide in threes; wide lounge openings on the rounded aft ends | build log 2026-12-16 (pass 1, pass 3) |
| Stern pool | 7 × 9.2 m, 1.8 m deep | build log 2026-12-16 (pass 1) |
| Propeller blades | 2.9 m | build log 2026-12-16 (pass 1) |
| Davits | every 8.7 m | build log 2026-12-16 (pass 1) |
| Colours | white hull, white lattice funnels with flat black hoods | `wp_infobox.jpg` (encyclopedia infobox photo) |

## The wreck and the site
| Fact | Value | Source |
|---|---|---|
| Map point | 28.8167 N, 50.8768 E (at sea) | `src/places.js` |
| Water over her highest steel | about 7 m | 2014 Iranian news reports, a 2022 Iranian travel article and the account with the January 2008 surface photo (URLs not recorded; build log 2026-12-16, pass 1) |
| Seabed depth | 34 m (assumed) | one unsourced reader comment; chosen because a hull 31 m wide with a superstructure ~29 m above the keel can only lie under 7 m of water if the bottom is about 34–37 m down (build log 2026-12-16) |
| Heel | 65° to port (assumed) | build log 2026-12-16: fits the 7 m and 34 m figures |
| Back broken, house fallen in, port propeller gone, lifeboats gone | at x = 150 m; house at x 116–131 m (assumed) | build log 2026-12-16; a propeller reported removed ([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello)) |
| Long axis | NE–SW, about 065/245° (inferred) | a row of small buoys on satellite imagery at the map point (`sat_*.jpg`; build log 2026-12-16) |
| Distance to the shore | about 2 km (the coast and the nuclear plant to the NE) | satellite imagery and news reports (build log 2026-12-16) |
| Buoys | white; open lattice on a pale float with a dark topmark; light Fl(2) 5 s inferred, not documented | reports of "white warning buoys"; the January 2008 photo (`mr_Raffaello-mare_sopra_il_relitto_01_2008-2.jpg`) |
| Real visibility | under 10 m (the scene shows far clearer water on purpose) | build log 2026-12-16 |
| Sinking date and cause | disputed: 17 Nov 1983, Iraqi bombers ([archive site](https://www.michelangelo-raffaello.com/en/service-of-raffaello/)); 1983, a missile ([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello)); Feb 1983 and 1986 in other accounts; `src/places.js` uses 1983, air/missile attack | sources as named |
| Water colours in the scene | day `#2a7d84` near / `#1b6a8c` far; night `#061c26` / `#051826` | `src/scenes/raffaello-wreck.js` (code) |

# Build log: PROGRESS-pass2.log (last written 2026-12-16)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
11:32 pass 2 start: read TASK review list, pass-1 log, codex review
11:46 pass2: rebuilt layout: camera at the surface pitched 16 deg (horizon ~20% from top), glass at 16 m so the waterline sits just under it; wreck seen from her port quarter (decks towards the viewer), stern nearest ~75 m, keel amidships at (-22,-190), yaw 116; clearer water (sig .05/.0048/.0053); new seabed.js (sand, scour hollow, debris, davits, foremast, coral heads); ship broken at x=150, upper house fallen in at 116-131, pool on the stern terrace, white paint patches, dark interiors; frame ~7 ms
11:50 pass2 finding: seen square-on from her deck side a 65-deg-heeled liner shows only her plan (roofs) and the funnels point at the lens, so the hoods read as black discs and the cages hide behind them (checked with a clear-water debug camera, ?cam=&at=&clear=1). The lattice funnels only read in profile when the line of sight runs close to her length. Chosen: port quarter close to dead astern (yaw 100 deg, ~10 deg off her axis), stern ~55 m, decks facing the viewer obliquely, both funnels lying on their sides to the left, the hull running away into the blue. Phone: same wreck turned 14 deg more and brought so the funnels sit ~85 m out; phone view tilted 4 deg further down so the waterline sits ~25% from the top.
11:50 fixes: sun moved to ndc x -0.78 (the decks were back-lit with the sun ahead), downwelling light up; decks silt-coloured so white walls and cages stand out; hull fin under the cruiser-stern overhang and ahead of the stem removed (grid now follows the underside); shafts start beyond the waterline glass; rocks and growth lumps no longer use the dark rust map
11:51 COMPARE (frames p2-day/p2-night/phone vs wp_infobox.jpg, kj1.jpg, tgol02.jpg, kj5.jpg, tab_wreck.jpg), 10 biggest differences, worst first, and what was done:
  1 [fixed] ship unreadable: seen square-on from the deck side she was a flat plan with the funnels pointing at the lens -> view moved to ~10 deg off her axis from the port quarter; funnels now lie in profile (lattice drum under a flat black hood), stern tiers with window rows face the viewer
  2 [fixed] decks back-lit (sun ahead), everything one dark teal -> sun at ndc x -0.78, more downwelling light; walls dirty white with soft rust/growth patches, decks silt-coloured
  3 [fixed] phone showed one funnel cropped / hoods face-on -> phone has its own turn and distance; both funnels complete, waterline ~25% from the top
  4 [fixed] flat fin under the stern overhang and ahead of the stem (hull grid folding to the centre plane)
  5 [fixed] black blobs (growth lumps and coral heads used the dark rust map) -> plain tinted lumps, smaller far away
  6 [fixed] rectangular cut-off light shafts near the lens -> shafts start beyond the waterline glass; fewer and narrower (frame cost)
  7 [fixed] seabed flat green -> pale shell sand, ripples, silt patches, scour hollow and mud heap along her buried side, debris, davits, fallen foremast
  8 [kept] the long sheer bow cannot be seen on desktop: from the angle at which the funnels read, her forward half runs straight away into the blue; a broadside angle shows only her plan and was worse
  9 [kept] buoy lights flash Fl(2) 5 s and are often dark in a still frame
  10 [kept] fish schools read dark against the bright sand from above
11:51 FINAL measures (headless, this machine, 2560x1600, 30-40 frames): day 6.0-6.5 ms, night 7.8 ms; phone 375x812 day 4.7 ms, night 4.8 ms; start-up 0.9-1.1 s; console: only the favicon 404. Sun and moon fully in frame on desktop and phone.
STILL DIFFERS / ASSUMED:
  - how she lies is still documented nowhere: 65-deg list to port, seabed -34 m, highest steel -7 m, back broken forward of the funnels (x=150), upper house fallen in amidships, one propeller missing (reported salvaged) are assumptions
  - the water is far clearer (~200 m) than the real Gulf (under 10 m), on purpose
  - desktop view is close to end-on, so most of her 276 m length is foreshortened; the bow is hidden behind the stern
  - lifeboats left out (gone); no lettering or emblem anywhere; buoys still the 2008 lattice type (the codex note about their silhouette was not addressed)
  - dev hook left in the scene: ?cam=x,y,z&at=x,y,z&clear=1 (clear water, free camera) for checking shape
DONE
```

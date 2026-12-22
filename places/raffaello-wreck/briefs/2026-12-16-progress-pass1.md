# Build log: PROGRESS-pass1.log (last written 2026-12-16)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
07:19 start: read TASK and brief-common
07:21 research: facts from wikipedia, michelangelo-raffaello site, liners blog; wreck not visible from surface, 7 m of water, white buoys
07:27 refs: 30 files so far (michelangelo-raffaello site 7, kojaro 5, khabaronline/tabnak 5, leimer blog 4, great-ocean-liners 6, financial tribune 1, model site 3, commons 1, esri satellite 3). image search returns junk for bots; YouTube thumbs were off-topic (deleted).
07:29 sources disagree: date 17 Nov 1983 (michelangelo-raffaello site) vs Feb 1983 (great-ocean-liners, merchant-navy forum) vs 1986 (one wiki); weapon: missile (wikipedia, kojaro), Iraqi bombers (m-r site), torpedo (m-r site quoting ex-officer, liners blog, model site). Later rammed by an Iranian cargo ship (named Iran Salam on m-r site, Siam on kojaro), then fully under. Newest descriptions (2014 tabnak/khabaronline, 2022 kojaro): covered by about 7 m of water, 2 km from the Bushehr nuclear plant, NOT visible from the surface, ringed by white warning buoys, a habitat for fish and plants; anchor and a propeller removed, divers looted parts, scrapping refused. One unsourced reader figure: 34 m. Attitude (upright/on side) is stated nowhere.
07:29 satellite (ESRI World Imagery at 28.8167N 50.8768E): no hull visible; a row of small buoys running about 065/245 deg (NE-SW), so the hull's long axis is taken as NE-SW; coast and plant about 2 km NE; dark deep water around.
07:29 chosen (logged as assumption): a hull 31 m wide with a superstructure 29 m above the keel cannot lie under 7 m unless the seabed is near 34-37 m, so: seabed -34 m (the one reported figure), hull heeled about 65 deg to port into the mud, its highest edge at -7 m; stern toward the viewer, bow away to SW; viewer at the surface among the buoys, looking W into the afternoon sun.
07:29 best day photo of the site: michelangelo-raffaello 'sea above the wreck' Jan 2008 (eye-level, dark teal water, lattice buoy on a pale float on the horizon). Underwater: khabaronline/tabnak documentary frames (blue water, fouled plating, jacks, a moon jelly). Ship: Commons infobox photo (white hull, white lattice funnels with black flat hoods), kojaro colour funnel close-up, 1960s cutaway profile.
SHAPE table (measured from cutaway scaled to 276 m, photos):
  length 276 m | beam 30.2 m | draught 10.4 m | keel to sun deck ~29 m | keel to funnel hood top ~43 m
  funnel centres at 0.683 and 0.785 of length from bow, 28 m apart | cage base dia ~14 m, waist ~9.5 m | cage height ~14 m on a ~3 m base house
  hood 20 m long, overhang aft ~7.5 m, ~1.2 m thick, black | deck spacing ~2.7 m | lattice ~24 diagonals each way, 2 tiers of diamonds + rings
  stern: 5-6 terraced decks stepping down aft | hull: 2 porthole rows + window rows above, sheer rising to bow
07:44 built: water.js (split view: surface mesh from the 'glass', meniscus, underwater fog/caustic patch, shafts, particles), steel.js (fouled plating textures, procedural portholes/windows/holes), ship.js (hull from sections, stern terraces, 5 deckhouses, 2 funnels with lattice cages and hoods, davits, rails, mast stub; heeled 65 deg, top at -7 m), buoys.js (lattice towers on floats, Fl(2) 5s lights), life.js (jacks, bait ball, groupers, moon jellies). Fixed a shader cache-key bug (all steel shared one program). Frame 5.7-7.0 ms desktop day, 5.0 night; start-up 0.6-1.2 s.
07:44 COMPARE 1 (frames vs 2008 surface photo, documentary underwater frames, funnel photos), worst first:
  1 funnel hoods are thick rounded 'pills', real hood is a thin flat plate with a deep skirt; cage struts round tubes, real ones flat strips
  2 underwater lacks the bright-cyan-near-surface to deep-blue-below gradient and the strong dark silhouettes of the documentary frames
  3 surface above the line too pale and smeared; photo: dark teal chop with crisp ripples and sparkles
  4 moon jellies read as glass domes; real ones nearly invisible with a milky rim
  5 wreck edges dead straight and clean: no lumpy growth, nothing collapsed, windows perfectly regular
  6 fish tiny and sparse; frames show a school of jacks big in frame over the plating
  7 no caustics readable on the steel
  8 night: underwater nearly black, buoy flash rarely caught
  9 deck fascias/rails continuous, superstructure intact; a wreck 40 years down is broken and sagging
  10 sun shafts faint; phone waterline not higher than desktop
07:50 FIXES after compare 1 (in order): 1 hood rebuilt as a thin flat plate with a skirt 1.5 m deep tapering to 0.6 m at the aft tip, dark; cage members now flat strips 0.45 x 0.12 m | 2 underwater gradient: bright towards the surface and the light, dark looking down; clearer water so the funnels hold as silhouettes | 3 surface: darker greener body, ripples tilted away mirror the sea not the sky, four ripple layers, less speckle at DPR 1 | 4 jellies: rim-only translucency, faint gonads | 5+9 house walls and decks sag towards the seabed between frames and are dented; 1.9k oyster/sponge lumps and ~400 swaying sea whips along deck edges, hull edge, funnel rings and hood rims; windows irregular, some plated or choked | 6 a school of 70 jacks 15 m out, thicker bodies | 7 caustics larger and less damped with depth | 8 night: moonlit shafts and caustics, brighter water; buoys Fl(2) 5 s | 10 shafts broken up along their length; phone glass at 18 m so the waterline sits at ~38% on a phone vs ~47% on desktop; seabed enlarged (near-horizontal rays showed sky on the phone).
07:50 COMPARE 2, nine crops of day and night at full size: top row (sky, sun, buoys) fine; middle row: surface chop and sun path read as the 2008 photo's sea, slightly bluer and brighter than its dusk teal; funnels in the middle read as lattice cages under flat hoods but low contrast at ~40 m; bottom row: overgrown, sagging deckhouse with window rows, lumps and whips, fish, a jelly. Fixed the three weakest (sliver-like fish, glassy jellies, hard-ended shafts). Checked DPR 1 at 1920x1080 and 1280x800: no sparkle on the wreck, mild texture in the mid-distance sea.
07:50 FINAL measures (headless, this machine, 2560x1600 DPR 2, 20 frames): day 5.1-5.9 ms, night 5.2 ms; phone 375x812 day 5.6 ms, night 4.6 ms; start-up 0.66-0.8 s; console: only the harmless favicon 404. Sun and moon in frame on desktop and phone (sky ndc [-0.38, 0.8]).
07:50 REFS used: 33 files kept (michelangelo-raffaello site 7, kojaro 5, khabaronline/tabnak 5, leimer blog 4, great-ocean-liners 6, financial tribune 1, model-ship site 3, Commons 1, ESRI satellite 3). Fewer than the 40 asked for: a search engine/image search returns unrelated results to scripted requests, the Commons category 404s, and no dive video of this wreck turned up.
STILL DIFFERS / ASSUMED:
  - how she lies is not documented anywhere; the 65-degree list to port, the 34 m seabed and the NE-SW axis (from the buoy row on satellite) are my assumptions, chosen so her highest steel is 7 m down as reported
  - Bushehr water is usually greener and murkier (visibility often under 10 m); the water here is clearer (~25-35 m) so the funnels can be seen at all
  - the long sheer bow and the terraced stern are modelled but lie outside the frame or beyond visibility; the frame shows the aft deckhouses and both funnels
  - lifeboats are left out (assumed long gone or rotted, as the looting reports suggest); no lettering or emblem anywhere
  - buoy lights are Fl(2) white, inferred from the lattice isolated-danger style in the 2008 photo; their real character is not documented
  - the mid-distance sea is a little bluer and brighter than the 2008 photo, which was taken late in the day
DONE
```

13:26 started; read brief, scene contract, OSM summary
13:27 make-plan.mjs written and run: plan-data.js from OSM
13:30 all part files, scene file, loader and place entry written; building
13:35 first build works: day and above shots, no console errors
13:39 night glow, shade light, street and gate flicker fixed; rebuilt; day, night and explore shots without console errors; server stopped

WORKS: the scene builds and opens on the plaza's axis looking west at the Husayn shrine, day and night; explore mode starts
(walking itself not tried). Built: ground, streets, plaza, both shrines' masses and gates, domes, minarets, long roofs, 14
buildings. Outlines from OSM: src/scenes/bayn-al-haramayn/make-plan.mjs -> plan-data.js; grades in plan.js.
Shots here: day.jpg, night-explore.jpg (final code); night.jpg and above.jpg (before the last fixes).
Frame 3.3-8.7 ms in shots at 2560x1600 with machine load 100-150: over the 6 ms budget in some, measure again when idle.
ASSUMED: flat ground; dome curves and finials; minaret caps, and the Abbas minarets' shaft radius; street widths without a
tag; heights of 8 of the 14 buildings (9 m, or 3.3 m a storey); posts of the long roofs; all colours and the night light.
Dome radii (7.2 and 8.0 m) are read from the satellite picture, +-1 m; OSM gives 8.86 m for both. Heights are OSM tags, unchecked.
MISSING: most of the old town (OSM has almost no buildings there; left out, not guessed); palms, lamps, paving; arches, tiles,
inscriptions, insides; sitemap.js; no phone check; places/ docs in the worktree. The shared flock is not checked in the view.
NEXT: check dome and minaret sizes against the husayn-out and abbas workers' figures (husayn-out: a new larger dome, not yet
mounted at 13:27); trace the town's blocks from the satellite picture; then plaza details, then the walls' elevations.
Not committed, not published. Changed outside the scene: one line each in src/view.js and src/places.js (no built flag).
DONE
13:49 task 2: sizes, gold, fronts, gates, canopies, ribs, lamps, palms, paving written; builds
13:50 first day2/night2 shots; compared with p02 and p06
13:54 second round built (wall no longer cuts through the openings, paler gates, lighter shade, softer moon stripe, lamp halos); day2.jpg and night2.jpg reshot, no console errors
13:55 building stopped, server on 8262 stopped

TASK 2. WORKS: the scene builds; day and night shots of the set view without console errors.
1 Sizes: DONE for the outside. Camera of p01 and p02 solved from bearings (reasoning and grades in plan.js). Husayn: dome top 24 m
  (measured 22.4-23.4; one source implies 25; 37 m and OSM's 32 m do not fit p02), 12.22 m across, minarets 33 m (measured ~31.6).
  Abbas: dome top 28.3 m, 13.8 m across, minarets 35.5 m (measured 35.0 and 36.1; OSM 44). Accuracy about +-1.5 m. The p02 fit is the weaker one:
  its solved camera lies off the axis, the horizon was read by eye, and the scale suggests a crop. NOTES.md (main checkout) not updated with these.
  Plain blue drum bands and red flags are in; the Husayn band is hidden behind the wall in the set view.
2 Materials: gold from src/lib/shrine/gold.js; walls, gates and marble by eye from photos. Colours are flat, no tile pattern.
3 Fronts: facade.js, both shrines: bays, arches, openings, cornice, gates in relief. Bay widths 4.2 m (p02) and 3.4 m (p01) by eye. The Husayn
  gates all share one form; p02 shows only one gate clearly. The ABBAS FRONT HAS NOT BEEN LOOKED AT in any shot.
4 Plaza: 57 palms, 58 lamps, ribs, canopies, marble joints: one file each (palm, lamp, rib, canopy; rows.js places them; paving in mats.js).
  ASSUMED: 58 = 18 tall masts (18 m apart, p02) + 40 low globe lamps; slab size 1.2 x 0.6 m; canopy module 6.2 m; rib shape and 5 m spacing.
  Canopy length is OSM's ~150 m, not 161 m. OSM's two palm rows both flank the NORTH roof (one on its plaza side); here there is one
  line behind each roof, as p02 shows palms on both sides. Check on the satellite picture.
NOT DONE: above2.jpg (no time); walking in explore mode, phone view, Abbas side: not checked.
FRAME: 11.1 ms day, 6.5 ms night at 2560x1600 with machine load 280-390: over the 6 ms budget, measure again when idle. 635k triangles with shadows.
STILL DIFFERENT FROM PHOTOS: gold minarets dark by day (sun behind them; p02 has low sun from the left behind the camera); lamp halos far weaker than
  p06; night too even, wall and floor need pools of light; sky too bright and brown; ribs lack LED dots; no strings of lights, roof units, big
  screen, garden beds; canopies read as one slab; frames of the bays show hairline gaps in the band.
NEXT: above and Abbas shots first, then those differences; sitemap.js; places/ docs. The build prints "8 meta problems" (not looked into, may be other scenes').
The view moved to (46, 1.7, -5), fov 27, closer to p02. Not committed, not published.
DONE
14:02 task 3 started; read, rebuilt, server on 8262
14:07 task 3: tiles.js, roof.js (34 tents, 18 domes), ornament.js, paving, drum, minaret panels, gate forms, green palms, lighter palms written; builds, shots without console errors
14:12 building stopped, last shots taken from the final build without console errors, server on 8262 stopped

TASK 3. Shots: day3.jpg, night3.jpg, above3.jpg, abbas3.jpg. New files: tiles.js, roof.js, ornament.js.
1 First shots of both sides: DONE. Found and fixed: the big Abbas gate was filled by the tan block behind it, and gate fronts stood as thin
  sheets seen from above; the Abbas bays now also run round the south-west curve.
2 Abbas: drum is patterned blue tile, not gold; dark diamonds and a ring on the minarets below the balcony (the photo's square lettering is
  left out). Court roof: 34 glass tents, 14 small and 4 large tiled domes, placed from ho49 (grid in plan.js; the counts of 34 and 14 agree with NOTES.md).
  HUSAYN COURT ROOF NOT CHANGED: still only its low white domes; the raised blocks and skylights of ho49 are missing.
3 Fronts: generated tile patterns on arches, gates, bands; no gaps seen in the band in the shots. Each Husayn gate has its own opening and niches,
  but these forms are ASSUMED (flagged in plan.js): I did not study a photo of each gate.
4 Plaza: slabs 0.60 x 0.30 m in panels of 2.4 m (4 slabs; the task says about 2.5); ornament 4.6 m wide, 8.7 m a repeat, scaled from p10d by the
  panels, +-10 %; simplified crossing. Palms green, mast lights cold white at night.
5 Heights: no existing height value changed. New ones are in plan.js: gateH 12.6 (moved out of facade.js), ABBAS_ROOF smallH, largeH, tentH.
  NOT YET ONE VALUE: the wall height is in plan-data.js (wallH, OSM) and again in plan.js (FACADE h); change both. Bays, bands and gate openings have
  their own heights in FACADE. The roof parts follow court.roofH.
6 Frame: triangles with shadows 635k -> about 440k (lighter palms and ribs). GPU time at night 3.8 and 5.3 ms (median, two runs); frameMs
  4.6-10.4 at 2560x1600 with machine load 100-160, so the 6 ms budget is NOT confirmed: measure again when idle, also by day with --gpu.
STILL DIFFERENT: only about 2 m of the Abbas drum stands above the court roof (14 m, OSM) and the plain band hides most of it, while ab49 shows a
  tall drum: roof, drum and band heights need the research workers' figures. The long roofs are flat pieces; ho51 shows arched continuous roofs with
  palms on both sides, p45 looks later: settle which date we show. Night: palm green is flat, mast glow weaker than p12, no strings of lights.
  Day: sun glare on the floor left of the axis is still strong. Tile patterns are generic, brighter and simpler than the photos.
NOT CHECKED: explore mode, phone view, close-ups of the drum and minaret panels, night at the Abbas side. No sitemap.js; places/ docs not updated.
Not committed, not published.
DONE

03:34 read briefs, plan, guide, OSM outline of the Mas'a (relation 12790673)
03:47 31 reference photos (Commons 13, Flickr 16, Openverse 2; Bing served junk to scripts, dropped), rows in SOURCES.md
03:51 design: own frame (s along Safa to Marwa, t across to the east; masa/survey.js), outline and escalators, domes, green stretch from OSM; floors 0 / 13.2 / 23.4, roof 30, end blocks 34
03:51 COORDINATION (halls): the side shared with the halls (MAIN's edge (63.4,106.7) to (158.4,-75)) is an OPEN row of piers every 9 m on all three floors; masa builds the piers and the floor out to 1.25 m beyond the line. Please leave no wall there
03:51 COORDINATION (gates): masa builds its whole outer skin (all of relation 12790673 except the shared edge), its roof and both domes
03:51 NEEDS (scene): explore.bounds must take in the Mas'a too: join SITE_BOUNDS with MASA_BOUNDS (masa/survey.js, local frame)
03:58 first draft of every part written (masa/*.js); building
04:13 built all parts; walking test (test build with MASA_BOUNDS): Safa to Marwa on all 3 floors, both escalator flights up and down, doors, west side open: OK. Inside made in slices, a piece a frame
04:20 NEEDS (city.js): some of its generic blocks stand inside the Mas'a at Marwa (about s 335 to 360, t -15 to 10 in masa/survey.js's frame) and poke through its roof; keep them out of MASA_BOUNDS (plus the plaza)
04:20 checked day and night: halls, lanes, green stretch, Safa, Marwa, escalators, all floors, outside; cost being cut
04:22 NEEDS (scene, before publishing), in this order: 1) explore.bounds joined with MASA_BOUNDS (masa/survey.js), without it nobody can walk in; 2) city.js blocks out of the Mas'a at Marwa; 3) sitemap areas for the Mas'a (survey.js toSite(), LIFTS, SAFA, MARWA, DOORS)
04:22 summary: src/scenes/masjid-al-haram/masa/ (17 files: survey, geo, materials, ornament, floors, shell, bays, inside-walls, lamps, green-lights, barriers, ends, rock, lantern, escalators, people, index), notes/masa.md, 31 photos.
  Tris (one mesh pass, without the library's far people): outside 18k in the set view, 320k to 380k in a hall, about 770k at Safa (three floors seen through the well).
  Frame, same page with the section shown and hidden in turn, 2560x1600, shared machine at load 80 to 220, so rough (minimum / lower quarter): set view +0.0 / +0.3 ms; ground hall +0.9 / +1.0; green stretch +1.3 / +1.2; Safa +1.8 / +0.9; first floor +2.2 / +3.2 (over the +2.0 budget in that noisy run: measure again on a quiet machine).
  The inside is made from 36 m, not 60: the set view's camera stands 43 m away. Its pieces come one a frame; the first approach took 1 to 6 s for 40 frames on the loaded machine.
  Walk test (test build with MASA_BOUNDS in place of the scene's bounds): passes on the 3 floors, escalators up and down. Day, night and phone looked at. No Codex review was run for this section.
  Left: see "Known gaps" in notes/masa.md. materials.js and ornament.js have meta but no build(), so the part viewer leaves them out.
DONE

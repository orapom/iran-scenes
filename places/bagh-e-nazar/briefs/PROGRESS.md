21:34 read the task, the guide, the briefs and NOTES
21:36 studied the photos, prints, aerial and the two pattern gardens; worked out pool star, camera and tree positions from commons-28/-30
21:43 wrote the plan (layout.js, plan-trees.js: 845 trees), DEM from SRTM, geometry and texture helpers, eight tree species with 3-4 levels of detail
21:46 wrote ground, paving, grass, pool with mirror water, beds, lamps, furniture, building, playground, walls
21:50 wrote statue (smooth form by surface nets), its pool, painted wall, town from OSM streets, mountains, mansion of 1891, old garden
21:56 first pictures: scene runs, start 0.6 s of work, 6.0 ms GPU; fixed shadows, crowns, kerbs, slab joints
22:00 round 2 and 3 of pictures (day, night, 1891): bushes with two levels of detail, mural, colours of the town, lawn; next: fuller crowns, far palms, mirrors off from the air
22:04 round 4 and 5 beside commons-28: colours, cypresses, view; looked at the crossing, playground, gate, building, statue, both nights
22:10 walked the avenue, the cross paths, the statue pool, the playground, 1891 to the mansion; porch steps made walkable; spring blossom
22:19 final checks: both eras, day and night, desktop, phone, DPR 1, site map, walks, console clean, check-places passes; 5.2-5.8 ms GPU least in the set views, start 1.1-1.4 s; README, CHANGELOG, NOTES written; server stopped
Weak: crowns more open from the air than the aerial, 6.1 ms by the gate, roses / mural figures / interiors missing. src/lib wishes: mules, bulbul and laughing dove
DONE
22:27 round 2 (review fixes) started: read the task, the review, the notes, all files, the photos
22:33 step 1 done: findings 1, 2, 11, 12; both eras, day, night, phone, map and a walk checked, console clean; frozen copy in pub1
22:34 step 2 started: crowns rebuilt as a lumpy closed shell with leaves in tufts over a leaf-patterned filling (leaf.js: envelope, shell)
22:44 crowns: three rounds beside commons-28/-02 (closed crowns, drawn leaves on the filling, a dark layer behind the tufts); statue's head on a finer net, painted wall's figures, mansion's bay and blinds written
22:50 rounds 4 to 7 of pictures: crowns (rim, levels, phone, 1891), lawn, night beds, statue twice, wall, mansion; now measuring
23:03 step 2 done: findings 3 to 10 and the small ones; least GPU ms before/now, turn about: set 5.72/5.43, night 5.73/5.53, 1891 5.74/5.45, avenue 5.64/5.58, gate 6.21-6.28/5.94-6.25; console clean, walks and check-places pass; README, NOTES, CHANGELOG written; frozen copy in pub2; server stopped
For the coordinator (shared code): the site map is prepared once per page, so it cannot follow a change of state made in the page; an optional era on areas would help every place with two states
DONE

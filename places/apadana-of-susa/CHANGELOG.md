# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: on phones, what is far off in fewer triangles
- **Changed** (shared code only, `src/lib/far.js`): things set up many times are drawn by distance in lighter shapes whose loss is about one point of the screen; computers as before. `?far=0` turns it off, to compare.
- **Measured** (phone emulated), triangles: 1.5 to 0.7 million at the opening, 0.9 to 0.5 while walking, 1.15 to 0.4 from above. The first picture comes as soon as before.
- **Checked:** two independent judges, blind, the order swapped: opening, going in, 40 m and 300 m up, day and night: the same in all eight pairs, both times.
- **Left:** the figures on a real phone.

## 2026-12-26: what stands outside the picture is not drawn
The houses of the town, the rubble of the dig and the stones of the hall stand in cells. On a phone view (412 x 915), triangles at the most while walking: 2.4 to 0.92 million. The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: the court robes closed (by the people library's work)
- The shared `thobe` worn under the robes came through sleeves, chest and skirt in grey and brown patches near. Under them people now wear the library's close-fitting `underRobe`, and stand
  without the library's bends (`stance: false`), so robe and body keep together. Looked at by day in the east court, the porch and the hall, and by night. Reviewer: the maker's own eyes only.

## 2026-12-23: pass 13, after the twelfth independent review
- **What was missing:** `reviews/2026-12-23-opus-12.md`, section 0. Added: the north-western part of the residence with its fourth, small court (c108 and
  the satellite view; its rooms are inferred); the long wall through the Gate of Darius, as far as the platform goes (height inferred); the
  castle's courts as places: arched doors, niches with pale rims, windows in pairs, string course, eaves, slantwise brick paving, a low wall
  with column pieces (c113; the photograph does not tell which court it is, so both are treated alike).
- **Wrong and mended:** the boardwalk ended at z 23; the satellite view shows it from z 6 to -25. The standing column's shaft was too tall for c121.
- **Changed, today:** the column bases, slabs and blocks are weathered stone instead of flat facets; the pit's face is breached and uneven and lighter.
- **Changed, about 500 BC:** guards grip the spear with both hands, one above the other (c133), and differ in height and robe; every glazed brick has its
  own shade, so the lions are no longer identical in colour (their drawing still is); walls show patches of older and newer plaster and stronger runs.
- **Done differently:** the grip is a pose registered by the scene itself in the shared pose table, without a change to the library.
- **Reviewed by:** claude-opus-5-6, independent, on pass 12: whole 6.5/6.5 today, 6/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the desktop and the phone, no page errors; map check clean; no freeze; walked from the west court into the new
  court (100 m) and through the castle's court (25 m). A walk on into the stores behind it stopped half way in a store room (cause not found yet).
  GPU at 2560x1600, set view by day, busy machine, least of a run: today 8.3 ms (live version 8.4), complete 8.1; above the 6 ms aim. Start-up 1.9
  to 2.2 s in those runs, longer when the machine was busiest; the aim is 1.5 s. After the set-view pictures the walls were made a little lighter; close views and freeze repeated.
  The era-switch test was not repeated (two spots failed in pass 12).
- **Left:** one drawing for all lions; the bull's low end; Royal City's outer gate block too tidy; land round the platform; throne and furniture; the
  statue's shoulders and base figures; the night today; the older city's temples; Shavur palace; the castle and the museum inside.

## 2026-12-23: pass 12, after the eleventh independent review
- **What was missing:** `reviews/2026-12-23-opus-11.md`, section 0. Added: a citadel full of houses in rows between lanes, and walkable to its far
  end (explore mode used to stop half way across it). Still missing: a gate in the citadel's wall (one has to fly in; its place is not known
  to us) and all that passes 9 to 11 list.
- **Wrong and mended:** the bull's plinth does have two steps (c035, c044, c080): pass 11 had made it one block, against the photographs. The statue of
  Darius was too tall (body 2.36 m; the find is 2.46 m with its base) and unlike the real one: made anew after c160 to c165, with U-shaped folds
  between upright pleats, flat sleeves to the hip, the forearm high across the chest, a knotted belt and a dagger, on a narrower base
  with pale carving in its upper part only. Head and crown stay inferred.
- **Changed, today:** the bull capital has lost its forelegs and has a torn underside and a net of cracks. Scarps and dig faces are broken earth without
  level stripes, saw-teeth or a stray fin; dry litter instead of a mossy carpet between the plants.
- **Changed, about 500 BC:** robes cut on the arms, so that people can stand hand over wrist, speak or carry; fluted tiaras or a band, hair gathered in
  curls; guards hold the spear before them; townsmen carry jars and baskets. The main way of the Royal City is about half as wide.
- **Done differently:** the clothes read the shared library's own skeleton, so they fit any of its poses.
- **Reviewed by:** claude-opus-5-6, independent, on pass 11: whole 6/6.5 today, 6/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the desktop and the phone, no page errors; map check clean; no freeze; walked the main way (58 m) and two
  lanes of the citadel (256 and 208 m). GPU at 2560x1600, set view by day, very busy machine, least of a run: today 12.6 ms (live version 12.5 a
  moment later), complete 6.6 (live 6.4 to 7.2). These are not comparable with the quieter runs of pass 11; still above the 6 ms aim. Start-up 1.6
  to 3.6 s under that load, the aim is 1.5 s. The era-switch test still fails at two spots (1.8 and 2.7 m). After the phone and night-desktop
  pictures the robes' meshes were made lighter, the fill light on people by night lower and the walkable bounds larger; close views were looked at again.
- **Left:** friezes too glossy with few figures; castle court and roofs; residence rooms and stores; the standing column's slanted break; the night today
  without a source of light; the names in the base's ovals (only three are legible in our photographs) stay out.

## 2026-12-23: mended between passes 11 and 12
- About 500 BC some guards had lost their clothes: the shared people library now steps people out of solid things, and their feet stood inside
  the hall's column bases while their dress is a mesh of its own. They stand clear of the bases now, and nobody of this era is moved.
- Checked: four views of the hall, east court and gate by day. Not reviewed.

## 2026-12-23: pass 11, after the tenth independent review
- **What was missing:** `reviews/2026-12-23-opus-10.md`, section 0. Added: the deep pit in the south of the east court with its two upright cuts, the
  visitors' way through the southern range, garden plots on the platform. Still missing: the gully between the court's south-east corner and
  the gate, the pale strip west of the gate, and all that passes 9 and 10 list.
- **Wrong and mended:** the southern range's first wall stood 2.7 m too far north and its gaps were staggered: walls and one straight way
  now follow the satellite view (NOTES.md). About 500 BC the lower roof timber hid the outer head of every bull: it now ends in the
  outermost saddle, and both heads show from the opening view.
- **Changed, today:** the land has damp and dusty patches with crisp edges, rain-cut rills and layers on its slopes. The walls are browner and
  mostly under mud plaster. The bull capital stands on one plain block. Thistle heads differ in size and are darker.
- **Changed, about 500 BC:** deeper and larger curls on the bulls; trodden earth instead of a green carpet on the Acropolis.
- **Reviewed by:** claude-opus-5-6, independent, on pass 10: whole 6/6.5 today, 5.5/6.5 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the desktop and the phone, no page errors; map check clean, every built area clicked, errors 0; no freeze;
  walked the new way through the southern range in both eras (39 and 43 m). GPU at 2560x1600, set view by day, busy machine, least of each
  run: today 7.8 to 8.1 ms (live version 7.5), complete 6.1 to 6.2 (live 6.1 to 6.4): still above the 6 ms aim. Start-up 1.4 to 1.7 s, the aim is
  1.5 s. The era-switch test still fails at two spots where the grounds differ (1.8 and 2.7 m). The land's shading was made cheaper after
  the walks and phone pictures; the desktop views were looked at again.
- **Left:** the boardwalk may end near z 6 and not 23 (to be checked); people stiff and alone; the hall's even light; statue and its base; friezes
  flat; residence rooms plain; standing column too clean; the night today without a source of light.

## 2026-12-23: pass 10, after the ninth independent review
- **What was missing:** `reviews/2026-12-23-opus-9.md`, section 0. Added: the closed thicket north and east of the hall, the carved figures on the
  statue's base. Still missing: the pale half-round apron south of the hall, brick paving before the courts (c015), and all that pass 9 lists.
- **Wrong and mended, about 500 BC:** the plain east of the platform had a dead-straight step 4 m high (x = 188), seen from the air as a dark
  band: now a slope. The glazed band at the head of the corner towers was cut up by the pilasters: they now end under it and it runs round
  the towers, on the wall and not in front of it.
- **Changed, about 500 BC:** the statue has a wide right sleeve, a fuller hand and a longer beard, and stands on a carved base. Lanes of the
  Royal City are trodden brown earth; courts have ovens, brushwood and jars. Paving joints are less dark, walls dirtier at the foot.
- **Changed, today:** the Royal City excavation has a bare pale floor, more plaster and less clean brick on its walls. The bull capital is
  cream-white. The castle has shadowed string courses, smaller and fewer scaffold holes, lighter windows and more open trees. Column bases
  break less sharply. Grass on the slopes is browner.
- **Reviewed by:** claude-opus-5-6, independent, on pass 9: whole 6/6.5 today, 5.5/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the phone and the desktop, no page errors; every built area of the map clicked, errors 0; no freeze;
  walked out by the broad passage (53 m), past the statue (6 m) and today down into the east court (43 m). GPU at 2560x1600, set view by day, busy
  machine, least of each run: today 8.0 to 9.0 ms (live version 8.0 to 8.2), complete 6.2 to 6.3 (live 6.5 to 7.4): still above the 6 ms aim.
  Start-up 1.6 to 1.9 s, over the 1.5 s aim. The era-switch test still fails at two spots where the grounds differ (1.8 and 2.7 m). The far shrubs were
  thinned after the walks and phone pictures; the desktop views were looked at again.
- **Left:** the hall's even light and orange wood; people stiff and few; residence rooms plain; friezes flat; fields blurred at their edges;
  smooth slopes without gullies; the broken bases still too slab-like; standing column too clean; the night today without a source of light.

## 2026-12-23: pass 9, after the eighth independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-8.md`, section 0). Added: the depth of the dug-out courts and the two hollows,
  their tall growth, tilled land between the platform and the towns. Still missing: the Shavur palace, the castle's and museum's insides, the
  brick hut of c106 (place not found), the rooms north-west of the residence, the buildings on the Acropolis terrace and the Elamite quarters,
  the towers' stairs, the works yard of c086 (bricks laid to dry, trestles), sharp ridges east of the palace.
- **Wrong and mended, about 500 BC:** the broad passage out of the east court had no lintel, wall or door above it and two glazed bands hung in
  the air across it: the gap was 5 m and only gaps under 4.6 m became doorways. All three walls now have a door there.
- **Changed, about 500 BC:** the capitals' volutes have spiral ends with rosettes and reeded rolls, the palm bell deep leaves; the bulls' ornament
  is cut deeper and the capitals next to the nearest one are finer. The bell bases follow c121. The statue's robe has shallow, closer folds, the
  face lids, brows, cheeks and a moustache. Deeper pilasters on the towers, a stone kerb round the paving, calmer paving and glazes, no more black
  veins in the limestone. The platform's wall matches the palace. Houses in four hues, patched, with mats, reed and jars on some roofs.
- **Changed, today:** the walls of the excavations are stretches with flat worn tops, upright faces and blunt ends, with rubble at their feet.
  The courts drop inside their walls, so the brick stands sheer; earth has slid down in the doorways. Column bases break in sharp faces. The
  standing column has c121's leaves, flutes and mortar patches. Boards of the walk lie the right way. The town's houses have parapets, tanks, more
  windows and greyer colours. Weeds are thinner and less green.
- **Reviewed by:** claude-opus-5-6, independent, on pass 8: whole 6/6.5 today, 6/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the phone and the desktop, no page errors; every built area of the map clicked, errors 0; no freeze;
  walked out by the broad passage (53 m) and from the west court into the king's halls (27 m), and today down into the west court (18 m) and the
  east one (43 m). GPU at 2560x1600, set view by day, busy machine: today 7.7 to 9.3 ms at least (median 8.1 to 13.2; the live version 7.0 to 7.2 and 8.7
  to 14.8), complete 6.1 to 7.4 (7.7 to 7.9; live 5.8 to 6.0 and 6.1 to 7.6): somewhat heavier than pass 8 and above the 6 ms aim. Start-up 1.4 to 1.8 s.
  The era-switch test still fails at two spots where the grounds differ (1.8 and 2.7 m). The column bases were thinned after these runs and looked at again.
- **Left:** hall light even; people stiff and few in the court; the statue's face still plain; pit banks smooth; castle trees dense and brick
  courses faint; griffins and lions flat; the night today without a source of light;
  on the phone the castle is still cut at the left edge.

## 2026-12-23: pass 8, after the seventh independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-7.md`, section 0). Added: the gravel ways past the residence and out by
  the south wall's gap (satellite view), the plastered steps (c062), life in the city's lanes. Still missing: the Shavur palace, the castle's and
  museum's insides, the rooms north-west of the residence, the Acropolis terrace's buildings and the Elamite quarters, the deep cut along the
  east court's south edge, the small brick hut of c106 (its place was not found on the satellite view), animals and traffic in the city.
- **Changed, about 500 BC:** the houses on foot: framed doors, barred windows, spouts, pole ends, a worn foot, even mud plaster in place of one
  that repeated its blotches; no more line of light along their feet. Benches, jars, awnings, bread ovens, drying bricks and carts before
  them. Townspeople in plain wool; people stand in groups; no pale shards under the sleeves. The king's halls and the living rooms have niches with
  painted panels, stands with vessels, stools, burners and a rack of arms; the stores have rounder jars of many sizes, lidded, on a paler floor.
  In the great hall each niche and hanging differs; the canopy's lions are drawn as lions and its cloth sags; the red floor is darker and
  has a slight sheen. The statue has a real fist, a clearer face and a base its feet stay on.
- **Changed, today:** the column bases are new: a sawn block, broken on one side, on a wider broken slab (c030, c032). The boardwalk is weathered
  grey. Weeds differ in size and fade from the air instead of following as a disc. The scarp by the outer gate is a slope, no longer a
  ribbon; the walls of the dug houses are worn unevenly. The earth's repeating blotches are gone.
- **Reviewed by:** claude-opus-5-6, independent, on pass 7: whole 6/6.5 today, 5.5/6.5 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the phone, no page errors; on the desktop by day in both, by night in the complete era; every built
  area of the map clicked, errors 0; no freeze; walked in the outer gate's quarter (121 m), from the west court into the king's halls (27 m) and by
  the south gap today (39 m). After those runs the rooms' things were set to be drawn only from near; looked at again, not walked again. GPU at
  2560x1600, set view by day, busy machine: today 7.8 ms at least (median 9.3 to 13.5; the live version beside it 8.5 and 14.9), complete 6.0
  (6.9 to 10; live 6.4 and 7.5): above the 6 ms aim. Start-up 1.4 to 1.7 s. The era-switch test still fails at two spots where the grounds differ.
- **Left:** column bases smoother than the broken stone of c030; tower walls blank; light in the hall still even; frieze robes, beards and
  griffins; castle windows and merlons; the hollow; the town's plain boxes; palms; moon shadows today.

## 2026-12-23: pass 7, after the sixth independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-6.md`, section 0). Added: the bull's head lying on the site (c025),
  lamp posts at the castle, benches and arrow signs (c010, c080, c087), the town's mast and taller houses (c159). Still missing: the Shavur
  palace, the castle's and museum's insides, the rooms north-west of the residence, buildings on the Acropolis terrace.
- **Wrong and mended, about 500 BC:** capitals seemed to have one bull and no volutes. Both bulls were there: the dark saddle beam hid
  the far head and could not be told from the ceiling, and the cross timbers cut through the heads and left the horns floating. The timbers
  now lie clear of the heads and are lighter, in two layers; the columns are 0.44 m lower for it (20.58 m). The torn capitals further off
  came from thinning the fine mesh too far; each level is now meshed afresh from a coarser grid. The volutes stand apart.
- **Changed, about 500 BC:** beards in rows of curls, side hair, the torque off the jaw, robes with four-petalled squares (c011) in seven
  tints; deeper niches with red panels in the hall; fuller stores; darker door sills; the guard no longer stands against the statue.
- **Changed, today:** the double bull after c080: one low head with its muzzle, one tall curved broken neck, finer cracks, paler plinth,
  a calmer shelter roof. The castle is paler, with finer brick, three string courses and rows of putlog holes. Rills in the pit's faces.
  Shrubs shrink away close to the eye, so one no longer stands inside a card. Greyer eucalyptus and tamarisk.
- **Not followed:** one plain plinth under the bull (c080): c044 shows two steps, so they stay.
- **Reviewed by:** claude-opus-5-6, independent, on pass 6: whole 6/6.5 today, 5.5/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the desktop, phone by day without page errors; every built area of the map clicked, errors 0; walked
  from the outer gate to the east gate (449 m) and from the hall to the residence (109 m); no freeze. GPU at 2560x1600, set view by day, on a
  busy machine: today 6.8 ms at least, 8.2 median in the best run (up to 16; the live version measured beside it 7.7 and 17 to 20); complete
  5.7 and 5.9. Start-up 1.4 to 1.7 s (today above the 1.5 s aim in most runs). The era-switch test still fails where the eras' grounds differ.
- **Left:** slopes and scarps still smooth on foot; residence rooms bare; one lion repeated; griffins and sphinxes in glazed brick not found
  by the reviewer; the head's stones and place on the site are only by eye; night light today even; no sheen on the hall floor.

## 2026-12-23: pass 6, after the fifth independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-5.md`, section 0). Added: the Royal City's east gate, the keep at
  its southern tip and the village to the north-east, at their places on the general plan (c108). Still missing: the Shavur palace, the
  castle's and museum's insides, the rooms north-west of the residence, buildings on the Acropolis terrace, the road and lamp posts at the castle.
- **Wrong and mended:** the excavated level north-west of the residence ended 30 to 40 m too far south, so about 85 x 35 m of level ground
  was a hollow; its edge is traced again on the satellite view (z 12 to 22).
- **Changed, today:** the double bull is sculpted broken as it lies there (muzzle gone, one face split off, cracks) instead of a whole
  one pushed flat. The bell bases carry their three tiers of paired leaves and the palmettes. The scarp by the outer gate no
  longer stands free. The pit's lip is smooth, the walls of the dug houses are paler, no weeds hang on steep banks.
- **Changed, about 500 BC:** the same bell bases in the porticoes; capitals clearer from afar. The Royal City keeps to the mound's
  outline, with a way from the outer gate to the east gate, walled gardens and open ground among the houses; one can walk to the east
  gate. Glazed bricks differ more from one another.
- **Not followed:** the reviewer took the stepped plinth of the bull for invented; c044 shows two steps in brick colour, so it stays.
- **Reviewed by:** claude-opus-5-6, independent, on pass 5: whole 5.5/6 today, 5.5/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night on the desktop, phone by day and night without page errors; walked from the outer gate to the east
  gate (449 m) and over the new level into the residence. GPU at 2560x1600, set view by day, load about 15: today 6.8 ms at least, 11.1
  median; complete 5.8 and 10.1. Start-up 1.2 to 1.4 s. The era-switch test still fails where the ground of the eras differs by up to 2.7 m.
  Every built area of the map clicked, no errors.
- **Left:** hall niches and hangings all alike; bare rooms and stores; one lion repeated; robes stiff; the pit walls without layers.

## 2026-12-23: pass 5, after the fourth independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-4.md`, section 0). Added: upright earth faces, people and lit
  doors in the Royal City. Still missing: the Shavur palace, the castle's and museum's insides, the rooms north-west of the residence,
  the older city's temples, the carving on the statue's base, benches and lamp posts.
- **Changed, today:** the castle's outline traced again over the satellite view. The square tower had been about 18 m wide and is
  7.4 m, so the north wall was far too short; the long southern hall stood about 7 degrees off. New: the tall curved retaining wall,
  paler brick, more and greyer trees. The scarps have upright, layered faces with fallen earth below, and a worn way
  down. From the air the beds of weeds fade into stains on the ground. Closed growth between the shrubs.
- **Changed, about 500 BC:** the statue's sleeves, arms, face and crown; 36 people in the nearer lanes, in court dress for want of a better source; lamplight in some open doors.
- **Reviewed by:** claude-opus-5-6, independent, on pass 4: whole 5.5/6.5 today, 5.5/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night, desktop and phone, no page errors; every built area of the map clicked; walked into the pit
  and up and down the way through the scarp. GPU at 2560x1600, set view by day, load about 10: today 6.4 ms at least, 6.9 median; complete
  5.6 and 10.3. Start-up 1.1 to 1.4 s then. The era-switch test still fails at two spots, where the ground differs by 1.8 and 2.7 m.
- **Left:** frame time; the hall's niches and hangings all alike; bare rooms; one lion repeated; robes stiff; the city uniform.

## 2026-12-23: pass 4, after the third independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-3.md`, section 0). Added: the castle's small round western
  tower, beds of thistle and dry stalks, the merlons of the south-east tower, goods in the stores. Still missing: benches, lamp
  posts, the guards' cabin, denser trees at the castle's foot, griffin friezes, people in the city's lanes.
- **Changed, today:** bull capital turned round (the low head to the east) on a lower plinth; the standing column with pointed
  leaves at its foot and a slanting break; castle windows with surrounds and walls that no longer vanish from inside; the
  excavated houses with unequal, slumped brick walls; bare earth round the outer gate; paler earth.
- **Changed, about 500 BC:** courtyard houses that differ from one another instead of one copied box, also on the Acropolis;
  stepped niches, rosette bands and hangings in the hall; a carved throne and canopy; the friezes' glaze varied brick by brick, with
  a swelling relief; hanging folds on the statue's robe; more lamps, and lamplight that reaches the walls.
- **Reviewed by:** claude-opus-5-6, independent, on pass 3: whole 5.5/6.5 today, 5.5/5.5 complete. This pass is not scored yet.
- **Checked:** both eras, day and night, desktop and phone, no page errors; every built area of the map clicked in both states; walked
  through the hall's bases, down into the pit and from the west court to the east court; no freeze. GPU at 2560x1600 on a busy
  machine (load 13 to 62), least and median: today by day 6.7 to 9.5 and 7.6 to 13.8 ms, by night 6.4 and 7.0; complete by day 5.2 to
  5.4 and 7.2 to 10.2, by night 5.8 and 8.9. Today's state is over the budget of about 6. Start-up 1.3 to 2.3 s in the same runs,
  mostly about 1.5. The era-switch test still fails at two of its spots, where the ground differs by 1.8 and 2.7 m.
- **Left:** frame time today; beds look like strokes from the air; thin seams between wall blocks; stiff robes; nobody moves.

## 2026-12-23: pass 3, after the second independent review
- **What was missing:** the reviewer's list (`reviews/2026-12-23-opus-2.md`, section 0): torn ground, the outer gate's rooms, further
  trenches, mallow and dry grass. All added. Still missing: signs and lamp posts, a bench, the shaft pieces of the east portico.
- **Changed, today:** spoil heaps, scarps, trenches and rain furrows traced from the satellite view (`relief.js`), with the colours
  of the earth; the outer gate's block as small thin-walled rooms; buff mud walls instead of pink; paler, mixed scrub; mats of
  mallow and dry tufts in clumps; the castle's brick at its true size with putlog holes, patches and the arcaded balustrade,
  its night light stronger at the foot; a plain plinth under the bull capital.
- **Changed, about 500 BC:** the platform's sloping foot; blocks of houses wall to wall along lanes in the Royal City; trees in
  loose groups; paving at its true size from afar; the worn high terrace on the Acropolis (inferred).
- **Reviewed by:** claude-opus-5-6, independent, on pass 2: whole 5.5/6.5 today, 6/6 complete. This pass is not scored yet.
- **Checked:** both eras by day and night, desktop; phone by day, and today's state by night; console clean; every built area of the map clicked in both
  states before the last two (high terrace, Acropolis pits) were added; walked into the pit and along the causeway. No freeze.
  GPU at 2560x1600 on a busy machine (load 20 to 27): today 6.3 ms at least, 8.1 median, a little over the budget of about 6;
  complete 5.8 and 9.7. Start-up 1.2 to 1.6 s. The era switch still moves a walker up to 2.7 m where the ground differs.
- **Left:** frame time today; blank walls and floors near the eye, throne and canopy, folds in the robes, relief on the friezes,
  people at work, town streets.

## 2026-12-23: the site map, one floor for both states
- **Changed:** the two states are no longer two floors of the map. It has one floor on the real land of the state on screen, and
  shows only that state's areas, roads and river; it changes with the era switch.
- **Checked:** phone 375×812, both states, full and corner map; the full map in 3D and 2D; the switch with the map open;
  console clean.
- **Reviewed by:** nobody yet beyond the owner's remark that the old map looked wrong on a phone.
- **Left:** nothing known on the map itself; unbuilt parts stay grey.

## 2026-12-23: pass 2, after the first independent review
- **What was missing:** compared with the satellite view and photos again; thickets, weeds, the pit's upright faces and the thin
  wall lines round the hall were added. Still missing: see README.md, "Known gaps".
- **Changed, today:** thickets and weeds; the Royal City pit at its real depth with upright earth faces and a ramp down, its house
  walls level on the floor, more rooms; only the walls and the 32 bases that the satellite view shows round the hall; brick
  showing through the plaster of the stumps; worn tracks; deeper courts.
- **Changed, about 500 BC:** guards and courtiers in the pleated Persian robe of the glazed friezes, with bow, quiver, headband or
  tiara; fluted shafts and leaf-ribbed bases at every distance; door leaves; painted bands in the rooms; daylight that comes
  in from the doors; rain streaks and building lifts on the great walls.
- **Reviewed by:** claude-opus-5-6, independent, on the first version (`reviews/2026-12-23-opus.md`: whole 5/6 today, 5/5.5
  complete). This pass has not been scored again yet. Codex: not needed since 23 Dec 2026.
- **Checked:** both eras by day and night, desktop and phone, console clean; walked down into the pit and from the king's rooms to the
  east court, and before that along the causeway and through today's courts. GPU at 2560×1600, set view by day, before the near
  shrubs were cut from 24 to 14 a kind: today 6.3 ms at least, 6.8 median; complete 5.7 and 6.3. Start-up 1.1 to 1.3 s. The era
  switch still moves a walker up to 2.7 m where the ground itself differs.
- **Left:** the bull capital's break and cracks, castle brick, relief on the friezes, the statue's folds and face, bare platform
  top, Acropolis terrace, town streets.

## 2026-12-23: first version, both eras
- **Changed:** the whole site, walkable and flyable, in two states. Today: the mounds from elevation data, the marked plan,
  column bases, the shelters, the bull capital, the boardwalk, the castle, the museum, the shrine of Daniel, the town and river.
  About 500 BC: the platform and causeway, the Apadana with its 72 columns, the residence with its courts and rooms, the
  glazed friezes, the Gate with the king's statues, the outer gate, the citadel, the Royal City, furnishings, braziers,
  people. Site map with a floor for each era.
  Also the Royal City excavation with its pits, the platform's steep edges and small remains, after a check against the satellite
  view (NOTES.md, "What is really there"). The scene opens at 09:10, with the sun on the portico.
- **Checked:** both eras by day and night, desktop and phone, console clean; walked from the north front through the hall to the east
  court. GPU at 2560×1600: complete 5.9 ms at least, 8.4 ms median, on a busy machine (load 29); start-up 1.5 s. Switching
  eras moves a walker up to 2.7 m up or down off the paved area, because the mound has worn away since. Not walked by the
  test yet: causeway, today's courts.
- **Reviewed by:** an independent Opus review follows; its file goes to `reviews/`.
- **Left:** see "Known gaps" in README.md; royal inscriptions, court dress, the older city.

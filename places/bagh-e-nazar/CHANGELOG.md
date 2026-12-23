# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-23 (5): the true plan of the cross avenue, playground, plaza beds and streets; the ground anew
- **Plan, measured again on the aerial** (NOTES.md, "The cross avenue, measured"): the cross avenue leans 9 to 18 degrees and bends a little (up to 5.6 m from where it was); its southern strip is the same path, and wall to wall it is now 137 m long, published 135. Tree rows, lamps, benches, crossing, map and both states moved with it. The
  playground is turned 3.5 degrees; the bed north-west of the pool is one unbroken arc 7.4 to 9.85 m out with a pale walk outside it. **At the east corner the garden was right and the streets wrong:** OpenStreetMap has North Hafez street up to 12 m and Bagh-e Nazar street 4 m too near; both now follow the asphalt in the aerial, so the fence no longer stands on the pavement.
- **The ground of today:** a drawn sward (`turf.js`), over it long blades in three rings to 26 m, worn earth under some of the trees from one map that shader and blades share; leaves lying on it in place of a blotchy pattern; lawns 0.26 m under the paths; the sunken bed on the right of the path before the building; softer bark.
- **The rows of black dashes** beside the statue's pool were the slab joints, drawn in the shader thinner than a pixel and so broken up; now never narrower than the picture can show, 6 mm and a fifth darker than the slab, on the plaza too.
- **The path before the building** lies under meeting crowns; three clipped balls across it, gone by 2024 (commons-05), are taken out.
- **Setting of the statue's pool:** three blocks of flats with the photos' windows, balconies, bands and roof edges (`blocks-behind.js`), the pale one at its solved place across the street; hanging strands at the left, the feathery tree over the relief's edge; the blue wall ends at the frame.
- **Painted king** modelled as one body in five tones without outlines; stones angular, flatter, 8 to 18 cm. **Statue:** three thick locks a side rolled into knobs, straight legs, globe closed on the crown.
- **1891:** animals, chest and sack stand on level ground with soft contact shade (`contact.js`); a closed cover of rough grass, darker by night; the furrow soft earth; the man at the crossing in robe, open cloak and white turban.
- **Small things:** the white pear-shaped stone at the star pool's front tip, the notice board where commons-28 shows it, more weeds in the ring beds, paler and looser cypresses.
- **Checked:** the scoring spots in both states, day, night, phone, map, parts viewer, ten walks (from the path into the room and the yard, into the sunken bed and out, along the cross avenue), change of state, console clean, check-places; the scene from straight above laid over the aerial: what was moved this round lies within about half a metre of the aerial where it can be seen (the cross avenue 0.7 m off at one strip, 1.9 at v 9 where a crown hides half of it; the pool itself seems 0.6 m off the picture's, within its error). Times turn about with the version before (README): all under 6 ms, today's set view 0.3 cheaper, other views up to 0.5 dearer. Start-up as before; the scene's own work 0.03 to 0.05 s longer.
- **Reviewed by:** an independent Opus reviewer, blind, against the version before (reviews/2026-12-23-opus-pass8.md, SCORES.csv): better by about a point: whole 6/6 against 5/5, lawns 6.5/6 against 5/5, orange avenue 6.5/6.5 against 6/5.5, plaza 6.5/6.5 against 6/5.5; mansion of 1891 equal. Worse than before: fewer bare shrubs and too tall grass in 1891, a bare wedge at the north corner, a meadow where the ring kerbs have trodden earth.
- **After the review, before publishing:** the orange at the right of the opening view stood on the paving in front of its kerb; it now stands in the bed at (-5.7, -6.8), where commons-28 shows it, and the bed's near end runs 6 degrees further, to where the aerial ends it. Seen by day, night and on the phone; set view 4.9 to 5.2 ms (5.4 to 6.2 for the version before in the same minutes). Not scored again.
- **What was done differently, and what it gave:** the aerial without its grid lines, read by brightness instead of by eye, gave the avenue's line in a few minutes, and the published length confirmed that the two strips are one path. Laying the streets over the aerial too showed that a fault put down to the garden belonged to the map.
- **Left:** the path before the building and the street gate are dearer than before; the painted king's battlements are too round and his face small; the statue's locks still wave too evenly; fan slabs' joints may be too black near the eye; behind the painted wall's end a mud wall shows between the trees; crowns of 1891 in the opening view hide more sky than the print shows; how the northern end of the cross avenue meets the wall; the relief's faces; the mansion's back and sides; roses, palms and pomegranates still made the older way.

## 2026-12-23 (4): the state of 1891 and the stone work; the statue's pool turned to where it is
- **A large fault of the plan mended:** the statue's pool, wall, relief and houses behind lay wrong by a quarter turn. shapur-4 has the sun in it and its minute in the file: it looks south-west, not south-east. With that the camera could be solved, and the aerial, which shows one
  corner of the pool's rim, fits to about a metre. The painted wall stands on the line where the garden steps back; the two blocks behind it (four storeys, drawn before as low yards) are in the aerial at just the places the photo gives. The path before the building no longer ends at a blue wall:
  one looks over the low water to the side street, as in commons-04. **How path and walk join is not seen (D).** The scoring spots `statue`, `statue2` and `wall` had to move with it (PROGRESS.md).
- **1891, the mansion anew** from the print at 3840 px: front turned 8 degrees from the garden's axis, every opening at its measured place (eight upper windows, not nine), great pointed arch 3.64 m wide with its point at 3.69 m, bays with sunk blank panels, shutters, two windows open, eave dipping to three spouts, hut, low wing;
  plaster paler, patched, streaked under eave and spouts, worn at the foot; lines a little crooked. Behind the openings a shallow dark depth; **the inside has no source and is not built.**
- **Before it** three pack animals as in the print (saddle and pale cloth; blankets and a dark cloth; striped bags), a chest, a sack; pomegranates bare and tangled; palm stubs in climbing uneven rows; dry grass, weeds and earth over most of the ground.
- **The avenue of 1891:** straighter trunks, more fallen leaves, clumps of weeds, cut white blocks instead of round ones. The "lone cut stone" of the print turned out to be a hollow piece of a jar or basin. **The stone channel with water is gone:** the print shows only a dark furrow beside the cobbles, built as a dry earth ditch; its length is a guess.
- **Stone work:** statue, relief and animals sculpted by script (numpy, Blender for thinning) and shipped as meshes of two levels; the statue no longer appears seconds late. The painted wall drawn anew from the photos laid flat: one broad pale hill, stones of 6 to 26 cm, columns, bridge, king. It is still drawn in the page, in small steps after the opening.
- **From the review of round 6:** fan slabs of 0.4 m, a quarter circle on each, pink in the border; pool cypresses about 4.5 m wide, the right one lower; beds behind the pool closed to the kerb; red building free beside the frame; no bench round a lamp post; walk north-west of the pool open to the sky; a hanging eucalyptus. The
  photos named for it (commons-02, -40, -41) show the **cross avenue**, by their light, so it stands there and is not seen in the long avenue. Also chipped rim, green damp and dirty joints at the star pool, fuller rose heads, lawn less saturated.
- **Cost:** from the ground, trees wholly behind five nearer crowns are not drawn; that paid for the rest (times in README.md).
- **Checked:** all spots, both states, day, night, phone, map, parts, change of state, walks, console, check-places.
- **Reviewed by:** an independent Opus reviewer, blind, against the version before (reviews/2026-12-23-opus-pass7.md, SCORES.csv): better, clearly: statue pool 6/7 against 5/3.5, painted wall 5.5/6.5 against 4/3, mansion of 1891 6/6.5 against 5/4.5, avenue of 1891 6.5/6.5 against 6/5; whole 6/6 against 5.5/5. For the first time each version was also drawn straight down without its trees and laid over the aerial: walls, building and pools within about 1 m, **the cross avenue up to 5.6 m off and about 8 degrees too straight, the playground 4 degrees off, the plaza beds 1.3 m too far out** (next round). Worse than before: slab joints on the plaza too black, rows of dark dashes on the strip beside the statue pool, lawn duller
- **What was done differently, and what it gave:** the photo's own time and lens (EXIF) and the sun in the picture as a compass: ten minutes, and it overturned a layout that six rounds had taken for granted. A solved camera also lays a wall flat, so a painting and a relief can be traced in metres.
- **Left:** lawns still too high beside the paths and flat beyond 12 m; whether trees close over the way to the side street as in commons-04; the relief's faces; the depth of the statue; the mansion's back and sides; the cat is still meshed in the page when one comes near.

## 2026-12-23 (3): what was missing today: the service building anew with a room to enter, openings, tree beds, playground, neighbours
- **Plan mended:** the camera of commons-04 and -05 was solved and laid over the aerial. The path before the building lies at z -71 (was -69) and is 4.2 m wide (was 5). The north-west wall is not one straight line: north of
  z 12.5 it runs 6 m further out (its top and shadow are seen in the aerial); the outline, the walls of both states, the planting and the map follow. The playground's rubber field is 10.4 m wide, not 14.
- **Service building:** in place of one plain box, four blocks on their true stepped plan: north block, joint, long middle, wing set back behind a yard with trees, wash house coming forward to the path. Buff render with damp and black
  runs under its spouts, barred windows with a rail guard, red platform and step, ramp between double yellow rails, coolers and pipes; the wash house of yellow brick with its veined stone pier, stepped openings, and the recess with
  trough, taps and green tank: this is what the "shelved recess" of commons-04 turned out to be. The black doors without evidence are gone. One door stands open on an office that can be entered: **its inside is a guess (D)**.
- **Also new:** two paved openings to the street, three pads and paths; ring beds round three old trees with seats and two families; the bed before the building lower, with its cut bank, litter and a cat; the playground with towers, winding and
  straight slide, bridge, swings, seesaw, spring animals on worn tiles; outside the wall within 40 m the yards, huts, shed, tank, houses, trees, cars and wheel marks one by one from the aerial.
- **From the review of round 5:** crowns of 1891 meet over the walk; eucalyptus in loose strands of 1.2 m with single narrow leaves; pine bark in long plates; more branch ends under the pine twigs; locust boughs without zigzag; less light through far leaves; the cypress tip
  joined; fruit of the farther levels set into the crown. The statue's pool: hanging tree at the left, feathered tree and grove at the right, slim cypresses and a second palm behind the wall, smaller, nearly black, sharp rocks, floating leaves. Beds planted anew to the kerb: stems of 0.5 to 1.3 m, lantana heads, zinnias.
- **Map:** 63 areas today and 10 in 1891, each shown in its own state, also when the state is switched in the page (the shared map can do this now). Not built and marked so: the building's other rooms, the lost cistern, the mansion's inside, the house by the entrance, the four-arched pavilion.
- **Checked:** the scoring spots in both states, day, night and phone; the building's front, yard and room; walks from the gate, along the building, from the path into the room, to the mansion; change of state; console clean; times turn about with the version before (README): all views under 6 ms in the calmer runs, up to 6.7 in busy minutes; the set view about 0.9 ms dearer than before, the building's 1.1 to 1.4.
- **Reviewed by:** an independent Opus reviewer, blind, against the version before (reviews/2026-12-23-opus-pass6.md, SCORES.csv): better, clearly for today: service building 6.5/6.5 against 5/3.5, playground 6/5 against 4.5/4, planters 6/6.5 against 4.5/4.5, aerial 6/7 against 5.5/5.5; whole 5.5/6 against 5.5/5.5. Worse: beds behind the pool thinner, the pool's right cypress too tall (accuracy 6 against 6.5), cypresses hide the red building behind the statue, a bench stands round a lamp post
- **What was done differently, and what it gave:** two photos from one spot were used as a survey: four points seen in both gave lens and place, and the plan followed in about five minutes. It also showed that a path called "B" in the notes was 2 m off.
- **Left:** slabs by the building nearer 0.4 than 0.5 m; the building's height uncertain by 0.6 m; everything unseen of it (inside, north front, back) guessed; review findings 1 (painted wall, relief), 7 (mansion) and 8 (chipped rim, dirt) untouched.
  `refs/README.md`, lost in the commit of round 5, is back.

## 2026-12-23 (2): the trees built anew, from modelled twigs
- **Changed:** every tree but the palms' crowns and the pomegranates. The old way (single leaves over a filling) is gone, and with it the balls inside the crowns. Now sixteen twigs and small boughs are modelled leaf by leaf, drawn
  by the graphics card at the opening into two leaf pictures, and set as soft-edged cards on branches that grow from the stems; within about 3.5 m the modelled twigs themselves stand there (`foliage/`, README). Oranges in
  dense sprays with dark gaps, fruit tied to twigs; pines with pale brushes of needles, dark inside; cypresses of upright plumes with notches, grey-green; mulberry, locust with feathered leaves, eucalyptus in hanging
  strands, bakraei on the same base. Trunks with ribs, a flared foot, forks that bend; bark drawn anew with relief. Palm trunks in rings of stubs standing 5-8 cm out. The print's leaf curtain nearly closed over the upper third, no bare pole.
- **What was done differently, and what it gave:** a bare test page with one orange tree beside commons-28 and the old tree at 3, 8 and 25 m came first; the first picture was already better at all three. About 100 minutes in all
  (orange 25, all other species written in one go 10, then tuning in the garden: pine 10, cypress 15, the rest 10; cost and checks 40).
- **Checked:** all scoring spots in both states, day, night, phone by day and night, the console clean, the change of state (no errors), check-places (nothing for this place), two walks of 19 m, frames 0.2 m apart on the avenue (mean change 10.5 grey
  levels against 12.8 before: calmer, no jumps) and in 1891 by eye, the parts viewer; times turn about with the version before (README). The set views and the gate came out at or under the version before in their calmest runs; the set view of 1891 by day 5.51 against 5.34. The machine was very busy: single readings scatter by a millisecond and more.
- **Map and completeness:** checked against the satellite image, OSM, all 58 photos and the travellers; nothing lost since the first version. Eight parts missing today or about 1891 are now on the map as not built (openings to the street, pads, a path, the yard beyond the north-west wall, the house by the entrance, the four-arched pavilion); the service building's name says it is only an outside, simplified.
- **Reviewed by:** an independent Opus reviewer, blind, against the version before (reviews/2026-12-23-opus-pass5.md, SCORES.csv): better, whole 5.5/6 against 5/5.5; from the air +1.5, orange avenue +1. Worse: eucalyptus stiffer, crowns of 1891 no longer meet over the walk, far oranges yellower, pine bark in ovals
- **Left:** end-on orange twigs that read as one large leaf in flat light; twigs that turn a little towards one who walks by; cypresses without the long bare side tops of the old pair; stiff eucalyptus strands; the trunks of 1891 still bulge a little; the review's findings 4 and 6 to 8 (mansion, relief,
  beds, portal), which this round did not touch.

## 2026-12-23: relief and frame from the photos, denser oranges, dark wood from the air
- **Changed:** findings 2 to 10 of the review of 23 December. The black panel's relief traced figure by figure from the enlarged photo. The statue's frame measured again: 1.87 m wide, not 2.6, its
  front level with the figure, its blocks narrower too. Night in 1891 paler, no longer teal. Leaves of the oranges shine softly green, not white. From the air the wood is dark and
  fine-grained: smaller leaves on the farthest trees, closed darker fillings, darker ground. Beds near by: small leaves, flat round flower heads, nothing within 1 m of the eye. The framing oranges denser (filling closer to
  the edge, fewer holes), still cut leaf by leaf at the rim. In 1891 darker crowns, a low branch over the print's camera (`bough.js`), palm trunks pale and rough with cut stubs. Pines with twice the
  tufts and shorter needles. Cypress leaves had been cut and darkened by mistake like a filling: now whole, paler and finer near by.
- **Checked:** both states by day and night, desktop, phone (both states by day), about 35 pictures beside the photos and prints, from the air, the change of state (check-era-switch: no errors), two walks of 19 m, the console;
  times turn about with the version before: about half a millisecond less in the set views, 0.6 more from the air (README).
- **Reviewed by:** an independent Opus reviewer, blind, against the version before (reviews/2026-12-23-opus-pass4.md, SCORES.csv): better, whole 5.5/6 against 5/5.5; worse in one thing, the fillings show as balls inside some crowns
- **Left:** the review's findings 1 to 8, first the ball-shaped fillings in the crowns, the pines and the cypresses; the relief is smoother than real carving, its faces are guesses; leaves within 2 m show their six corners; from the air lawns show between crowns where the aerial view is closed; by day the avenue of 1891 is still
  brighter than the print; the tall wood of commons-45 is still thinner here (the number of tall trees is the plan's); mules; a night photo; the inside of the service building; a site map that follows the state (shared code).

## 2026-12-22 (4): light through the crowns, moonlight in 1891, palms, roses
- **Changed:** no bare crown shells: the filling stood out of the leaves by up to 14 % and bridged the folds; it is now a mesh of its own well inside, cut leaf by
  leaf at its rim, in gaps and within about 2 m of the eye (pines, cypresses, eucalypts and clipped bushes too), and casts no shadow, so sun patches fall on crowns and ground. The oranges of
  1891 are made of separate boughs with sky between them and leaves lit from behind. Night in 1891: stronger, paler moonlight on path, channel and crowns; the
  channel's water gives back the sky; two small oil lanterns (invented). Sixteen palms before the mansion, placed trunk by trunk from the print. Round oranges with a stalk's dimple, from yellow-green to
  deep orange. Rounder leaves near, truer ones at 10 to 16 m. Rose bushes in the beds by the pool. A clipped bush that stood in the middle of the avenue near the gate is gone.
- **Checked:** both states by day and night, desktop, phone (today by day, 1891 by day and night), about 35 pictures beside the photos, the change of state (check-era-switch), two walks of 18 m (from the
  gate down the avenue; to the mansion), the console; GPU and start-up times turn about with the version before (README).
- **Reviewed by:** independent Opus reviewer (reviews/2026-12-23-opus-review.md: publish; its finding 1, the map's print spot, and the spot's name done here, findings 2 to 10 open); Codex: unavailable
- **Left:** findings 2 to 10 of the review; today's opening view costs 0.5 ms more than before (5.9 of 6); the path of 1891 is still shadier than in the print; the pine behind the left cypress is thin; far crowns
  have large leaves from the air; the print's dark upper frame of leaves is thinner here; mules; a night photo; the inside of the service building; a site map that follows the state (shared code).

## 2026-12-22 (3): crowns, statue, wall, lawn
- **Changed:** citrus and broadleaf crowns rebuilt: dense to a clear edge, leaves in tufts, no black ball and no leaves loose in the sky; plot crowns widened so
  that from the air they nearly touch; leaves within 0.7 m of the eye are taken away; cheaper far levels pay for it. Cypresses slimmer and solid. The
  mansion: wide arched bay on the right, mats in five upper windows, higher great arch. The statue's hair, eyes, brow, beard and ribbed globe from shapur-2.
  The painted wall: stone king, bridge, ruin, thick columns, the rider's relief in the black panel. Lawn: thicker, brighter grass, worn patches.
  Nobody stands where the site map sets you down; oranges sit on the crown's edge; beds, bark and crowns are lit unevenly at night; more light from the sky in the shade.
  The era switch now names the old state «حدود ۱۸۹۱» / c. 1891.
- **Checked:** both states by day and night, desktop and phone, seven rounds of pictures beside the photos (two for the statue), three walks, the parts
  viewer, the console; GPU times against the version before (README).
- **Reviewed by:** independent Opus reviewer (reviews/2026-12-22-opus-review.md; its findings 3 to 10 done here, not reviewed again); Codex: unavailable
- **Left:** a second look by a reviewer; a Codex review; the frame time by the street gate (at the budget); closer palms before the mansion; mules; roses; a
  night photo; the inside of the service building; a site map that follows the state (shared code).

## 2026-12-22 (2): first fixes after an outside review
- **Changed:** the mansion of 1891 can be seen from where it was photographed (about 49 m before its door): the path runs straight to the door, the
  ground before the front carries only pomegranates and palms, two old oranges hang over the viewer as in the print, and the site map has that spot; its doors, the low
  wing's too, are shut. Paving slabs at their true 0.5 m with paler joints (they were drawn twice too big). The texts say "by most accounts" for
  the founder and the year. The mansion's place rises from grade D to C, by the ridge behind it. The site map draws the mansion as a flat
  outline in today's state and as a house in 1891.
- **Checked:** both states by day and night, desktop and phone, the site map in both, a walk from the avenue to the mansion's door, the console.
- **Reviewed by:** independent Opus reviewer (reviews/2026-12-22-opus-review.md); Codex: unavailable
- **Left:** findings 3 to 10 of that review: crowns too loose near and too open from the air, big leaves at the eye, the mansion's right-hand bays and blinds,
  the statue's hair and face, the painted wall, the cypresses' shape, the lawn. The site map does not redraw when the state is switched in the page (shared
  code), and still shows today's paths and buildings in 1891.

## 2026-12-22: first version
- **Changed:** the whole garden on its true plan, walkable, today and about 1891: 848 trees of seven species with levels of detail, the three slab
  patterns, star pool, statue of Shapur and its pool, painted wall, service building, playground, beds, lamps, walls, the town along its true streets,
  the mountains from SRTM; for 1891 the old orange avenues, the crossing platform, palms, pomegranates and the mansion. Fruit and blossom by the date.
  Site map with both states.
- **Reviewed by:** pending
- **Left:** a Codex review; a night photo; the inside of the service building; the painted wall's figures; roses; closed crowns from the air.

# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: the first picture sooner on a phone, the picture the same
- **Changed** (shared code, `src/who-is-seen.js`; no file of the scene): the shaders of things hidden behind others altogether come after the first picture. First picture about 1 s sooner (phone emulated, by turns, three rounds under two conditions: 13.9 to 12.8 s and 11.9 to 11.3 s), 81 to 75 shaders.
- **Checked:** the first pictures old against new, day and night: the same but for what moves. Nothing new was built, so no review.
- **Left:** the number of shaders in all.

## 2026-12-26: one shader for the arcades' lamps
The four lamp-lit surfaces of the arcades differed only in numbers written into the shader; they are uniforms now: 79 to 76 shaders at the opening, the same arithmetic. By night the East court differs as much between two runs of one build. Not merged: the four mirror works (numbers in a dear shader make every picture dearer, see Persepolis). No look was changed, no review needed.

## 2026-12-26: the build in steps, the picture the same
- **Changed:** the parts are made one after another with a stop between, so that the page goes on while it opens: longest step about 6.6 to 1.8 s with the processor slowed twice. The insides come one after another after the first picture, no longer all at once. The time to the first picture is not shorter for it.
- **Checked:** every shape equal by checksum. Nothing new was built, so no review.
- **Left:** that longest step is one part and could be cut inside; what was left in the pass before.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it followed the drawn sun, which is turned into the picture.
- Opens at the visitor's own hour, as before. Baked and left: the small mirror pictures in gold and tile (their sun stands still).
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: pass 5 of 7
- **Gold:** the hood of the iwan as one closed net of rims, blocks and ribs over amber hollows (a13), without stars and spikes; dome and minarets a little warmer; the sides of the raised middle in matt ochre render (a14), where they blew out to white.
- **Tomb chamber:** stone dark grey-olive (d11); squinches as shells of large mirror pyramids between ribs, three sizes of glass, dim olive-gold in the upper corners (d11, d13); turquoise fields low in the dome; the chandelier a pear with a long neck; two clocks.
- **Zarih:** two dark bands in the cornice with the lettering of d11, Quran 33:33 and 2:124; a grapevine in the hollow moulding (e23); heavier level rails, new capitals.
- **Riwaqs:** strapwork that reads as stars and bands (d02), with less contrast between pieces; marble ribs on the vaults; no cartouche cut by a pier.
- **Outside:** two bays and not three east of the side iwans, the great striped doorway at the corner, lined with mirror work and open to the riwaq (p01, a11); one composed scroll drawing over every arch (c08); Quran 67:28-30 on one stretch of the crowning band (c08); 62:10 on the southern minaret (e20); clock cornices of large niches; metal sheds south and east in place of tents, skylights on Sahn Fatimah (b08); paler platform stone; smaller umbrella medallions.
- **Night:** the tiled halls and arcades stay blue and cream; only the gold is lit warm (n13).
- **Library:** `mirror.js` `crisp`, `ornament.js` `spandrels()` (both new, nothing changes without them).
- **Reviewed by:** Opus 5.6 (`reviews/2026-12-22-pass5-opus.md`). **Codex: unavailable.**
- **The orchestrator's seven points:** all done.
- **The review's findings:** 1, 2, 4, 6, 9, 10, 11, 13, 15 and 16 done. In part: 3 (marble ribs; no thick piers, for p01 shows none in this ring), 5 (warmer, as the orchestrator asked, not paler), 7 (vine and urns; the bands follow d11), 8 (rails, capitals, shafts), 12 (corbel and horns; the canopy as it was), 14 (the figures belong to the shared people library; no denser rows at night, for the triangles). Not followed: a flag on the pole, for the brief wants no banners; the opening of Quran 76 on the zarih's lowest band, which now carries d11's text; 39:73 on a gate, whose gate is not known; plain enamel in the iwan's cartouches: scrolls are how every unread band is shown here.
- **Checks:** all 32 waypoints reached on foot, the two new doorways among them; every part looked at by day, the main views by night, the phone day and night; no script errors. GPU at 2560x1600, machine load 30-50, least value now / the live version, each measured twice in turn: set view 4.6 / 4.6 ms, before the iwan 4.4 / 4.5, tomb chamber 4.6 / 4.8, riwaq 5.1 / 4.8, south court 3.9 / 3.9. Triangles, in thousands: set view 843 (was 896), iwan 818 (847), tomb chamber 653 (690), riwaq 1098 (1158).
- **Left:** start-up (4.5 to 5.6 s at this load, the live version the same; budget 1.5 s): the painted sheets of the arcades, the court and the riwaqs take most of it; figures close by; thuluth; Sahn Fatimah's walls too bright at night from the air; the iwan's side cells near its mouth; what `PARTS.md` lists.

## 2026-12-22: pass 4 of 7
- **Inscriptions of the tomb chamber**, read on d08, d09, d11 and d13 and checked against the Quran's text: 76:1-31 over the east and north walls, 24:35-37 on the west wall, 78:1-40 round the ring under the drum; «السلام» and «العزيز» on one impost of the riwaq (d02); «الله» on the clock tower's finial (c01). What was read, what is ours, and which wall stays without letters because no photo shows it: `NOTES.md#inscriptions`.
- **Gold:** sheets nearly even with hairline joints, on the dome, the minarets and the front; the eave runs on down both sides of the raised middle; plain rows like a pyramid under the hood; shafts no longer white from the court.
- **Inside:** mirror walls in rows of raised stars with ribs, half the contrast; zarih with real metal contrast, three mouldings to each arch, flat flowers, urns, one rounded onyx foot; riwaqs with blind arches in further patterns and ribbed vaults; lighter onyx, twisted colonnettes, inner dome with turquoise fields.
- **Outside:** the shrine's east corners cut off with stacked panels; three designs of bay; striped doorways; clock tower 2.2 m higher (b10), new finial; umbrellas redrawn; blue carpets over the whole east court; many more visitors, half of them men, many in white; warmer roofs and town; palms and the Najaf sea in the west; a cross wing in Sahn Fatimah.
- **Night:** stars and rings of light on the finials, great iwans outlined in white, weaker green washes.
- **Reviewed by:** Opus 5.6 (`reviews/2026-12-22-pass4-opus.md`). **Codex: unavailable.** The orchestrator's points after pass 3 were done in the short passes; its speed point is still open for the start-up.
- **The review's findings:** 3, 4, 7, 9, 11, 12, 14 and 16 done. In part: 1 (the tomb chamber; the dome's band, the cornices and the courts are not confirmed word for word), 2 (glass and ribs, the squinches keep their form), 5 and 6 (tiers and mouldings; vines are still scrolls, bands without letters), 8 (ribs and side arches; the halls keep the plan's width), 10 (three designs and not four; the doorway stays where p01 has it, though a11 shows it nearer the corner), 13 (raised by 2.2 m; one photo), 15 (carpets, crowd and dress; the people library's faces and hands unchanged). The canopies east of the enclosure were built already.
- **Checks:** all 30 waypoints reached on foot; set view, iwan, court, tomb chamber day and night, the other views by day, phone day and night; no script errors. GPU at 2560x1600, machine load 60-85, least value now / the live version before, measured in turn: set view 4.9 / 4.6 ms, before the iwan 4.6 / 4.4, tomb chamber 5.2 / 4.4, riwaq 5.6 / 5.8. The medians swing up to twice as high at this load. Triangles went up: set view 0.75 to 0.89 million, riwaq 0.97 to 1.15.
- **Left:** start-up (6 to 9 s at this load, the live version the same; budget 1.5 s) and GPU on a quiet machine; the inscriptions named above, in thuluth; grapes and leaves on the zarih; squinches as kites; the riwaqs' thick piers; the striped doorway's place; the clock tower's height by a second photo; Bab al-Tusi and Bab al-Faraj were only walked through, not compared, in this pass.

## 2026-12-22, eighth short pass after pass 3 (9 minutes, three builders)
- Courtyard: spandrels in three colourings after a02 (white, cobalt, ochre; the order is read on the north side and carried on
  round the others), narrow panels in grey-blue knots on cream, a quieter band between the storeys, upright window bars (c12).
- Tomb chamber: light by place, bright near the great chandelier and in the lunettes, dark low down and in the corners (d11);
  mirror walls in fields of larger glass at their own angles in place of the repeated stars. Zarih: silver level rails through
  the rows of knobs, the green light kept.
- Clock tower after c01 and e04: two level bars in place of the uprights, eight round-headed belfry openings, a turned finial.
  Minarets: shafts as bright as the dome from afar, corbel cups with sharp ribs (e20).
- Reviewed by the orchestrator beside the frames of the passes before: eighteen views, day and night, desktop and phone; all 30
  waypoints reached on foot.
- GPU at 2560x1600, machine load about 10 (median): set view 4.5 ms, before the iwan 4.5, tomb chamber 4.3.
- Left: the soffits of the tomb chamber's recesses are flat (d11: deep star facets) and the glass
  near the eye reads as grey triangles; the order of the spandrels on the south, east and west sides; narrower corbel cups;
  a second bell in the clock tower (c01); inscriptions not yet confirmed.

## 2026-12-22, seventh short pass after pass 3 (8 minutes, two builders)
- Minarets, corbels and dome in the front's deep gold, silver-grey where the plates mirror the sky (a13); night unchanged.
- The passage from the gold iwan into the riwaq in the silver mirror of the walls instead of brown-gold.
- North riwaq: roofs and city seen through the doors had been hidden from inside; drawn again whenever a doorway shows them.
- Tried and not taken: silver level rails on the zarih's grille (they covered the green light).
- Reviewed by the orchestrator: the sixteen views of the last pass again, then four views of the final state; 30 waypoints reached.
- Left: as in the entry below, without its points on the minarets and the north riwaq; from the set view the shafts are
  a little darker than the dome; heavier rails for the zarih that keep the green (d13).

## 2026-12-22, sixth short pass after pass 3 (15 minutes, three builders)
- Gold iwan from near, after a13: deep glossy gold in the hood, pale blue-grey sheets towards the sky, a dark copper rope;
  the hood's cap in zigzag courses; the back wall in rising courses round a tall panel with a vase of flowers; twelve boards
  of thin cartouches under the eave; two gaps between hood and arch closed.
- Courtyard on foot, after c12, c08, a02: ground iwans in thin glazed brick with dark ribs and medallions, turned wooden
  rails on the galleries, timber doors, honey screens, veined marble dado, worn paving, carpets with edges; by night each
  bay lit by its own lamp, carpets and tents darker.
- Speed: near figures go to the light model sooner, and from inside the rooms the outside that no door shows is not drawn:
  platform 1.42 to 1.00 million triangles, before the iwan 1.08 to 0.76, riwaq 1.01 to 0.85, tomb chamber 0.74 to 0.55.
- The flicker on the gold front's parapet is gone; the floodlight shelves moved to lamps.js.
- Reviewed by the orchestrator against a13: sixteen views, day and night, desktop and phone; all 30 waypoints reached on foot. Codex
  review of the state before this pass: `reviews/2026-12-22-short6-codex.md`.
- Left: GPU times on a quiet machine; the minarets paler than the front; from (0,-14) in the north riwaq looking north-west the hiding
  changes a few pixels, not explained; every bay's spandrels alike (a02: they differ); inscriptions not yet confirmed.

## 2026-12-22, fifth short pass after pass 3 (17 minutes, three builders)
- Night: each floodlight its own pale pool on the dome and the minarets, darker gold between, lit finials, tiles less evenly
  lit. Day: the dome's dark belt is gone, plates vary more; flat plates on the ring over the minarets' cups.
- Iwan hood: cells scooped back into the hood with the pair of ribs on the middle of each lip, read again on a13 (they
  bulged the other way before); nine tiers as before; finer sheet joints; the pilasters' net of wavy lines.
- Zarih: turned bars and knobs before a deep recess lit from within. Riwaq: larger strapwork, silver vaults. Clock tower:
  staggered deeper cells, six wide niches in the lowest tier.
- Speed: closed rooms no longer work out the sun. GPU, least value, loaded machine: tomb chamber 4.7-4.9 ms, riwaq 5.1, before
  the iwan 4.9, set view 4.5 (budget 6); the 11 ms before the iwan noted below was not seen again.
- Reviewed by the orchestrator against a13, n02, d13, d02: fourteen views, day and night, desktop and phone; all 30 waypoints
  reached on foot.
- Left: the hood's and front's gold is matt and tan from near (a13: deep, glossy, dark between); the cap's zigzag rows; the
  riwaq's bands of teeth and gold-edged panels (d02); the near figures' triangles; the zarih's door panels.

## 2026-12-22, fourth short pass after pass 3 (25 minutes)
- Dome: fuller shoulders and a shorter tip, from a08 and b10 (16.6 m across and 32.65 m high as before). Minarets: three
  tiers of deep pointed cups under the galleries (e15). City: lower, grey-beige, dusty with distance.
- Tomb chamber: silver posts of the zarih thicker and brighter, openings a little wider (5 and 4 bays, 17 windows and the
  door, as before), arches in white on cobalt, shield cartouches in brighter lunettes, drum windows dark at night.
- Night: pools of light on the front, white light on the paving, green wash on the galleries. Roofs: irregular groups of
  machines, ducts, huts, patches.
- Reviewed by Codex (`reviews/2026-12-22-short4-codex.md`, its first review of this place) and Fable
  (`reviews/2026-12-22-short4-fable.md`), both of the state before this pass, and by the orchestrator: eleven views, day and
  night, desktop and phone; all 30 waypoints reached on foot.
- Not followed: Fable's coved hood for the zarih (d11 shows a cloth over it; d13 and e23 show the gold crown) and its count
  of bays (it saw two sides from the corner).
- GPU time of the state before this pass, 2560x1600, load 9-14: set view 4.7 ms, riwaq 6.1, tomb chamber 8.6, before the iwan
  11.2 (budget 6).
- Left: the dome's dark level belt and the dome and minarets evenly orange at night (context.js: flood, envNight; numbers in
  the build notes); tile walls evenly lit at night; the hood's cups (Codex 4); turned bars of the zarih; larger strapwork in the
  riwaq; the clock cornices' depth; the cost of the iwan view and the tomb chamber; one large hotel at the left of the set view;
  DOME.tip in plan.js is out of date (28.56, now 28.11).

## 2026-12-22, third short pass after pass 3 (20 minutes)
- Gates and roofs: the flicker of tile and stone under the clock tower is gone (the roof slab ended in the plane of the
  tiles); the courtyard floodlights sit on steel shelves; the tents have gores, seams, edge cables, masts and caps.
- Gold front: paler sheets towards the sky, deep amber in the iwan and beside the pilasters, visible joints (partly a
  painted light by day, held back near the wall).
- Inside: riwaq shafts and cornices drawn only where they can be seen, lighter far away and in the floor: tomb view 878,000
  to 735,000 triangles, riwaq 1.23 to 1.00 million. Whiter lunettes; riwaq mirrors silver with warm gold near the lamps.
- Reviewed by the orchestrator against a13: ten views, day and night, desktop and phone; all 30 waypoints reached on foot.
  Codex: unavailable.
- Left: GPU time on a quiet machine; the switch of the shafts at 5.5 m seen in motion; the gold's joints read a little like
  tiles and its pale is cream, not grey-white; minarets yellower than the front; the floodlight shelves belong in lamps.js;
  riwaq vaults still brown-gold; plus what the entries below leave open.

## 2026-12-22, second short pass after pass 3 (20 minutes)
- Clock tower: cobalt corners with vines and blossoms round the dials, both cornices as unbroken tiers of small tiled niches
  with a fringe. City: twelve kinds of front, varied heights and tints, parapets, water tanks, balconies.
- Tomb chamber: mirror walls of cool silver, warm gold near the great chandelier. Lighter zarih knobs and chandeliers: the
  tomb view from 1.25 to 0.88 million triangles (296 to 262 calls), the riwaq from 1.56 to 1.23 million (392 to 372 calls).
- Reviewed by the orchestrator against c01, e04, e15, d11: nine views, day and night, desktop and phone. Codex: unavailable.
- Left: GPU time on a quiet machine; the riwaq's shafts (heaviest now); tile and stone flicker on the parapet under the clock
  tower and three grey lumps beside it; the tents; brighter lunettes; plus what the entry below leaves open.

## 2026-12-22, short pass after pass 3 (20 minutes)
- Gold and minarets: the shafts' own satin gold (no more upright stripes), the corbel as three joined tiers of plates, the
  verse band (62:9, same text) fuller and brighter, the front in regular sheets, a pierced crest of leaves on the eaves.
- Mirrors: finer strapwork with dark gaps in the riwaqs, a milder form in the tomb chamber (library option `depth`); the sun
  patches on the riwaq's walls, which had no window, are gone.
- Reviewed by the orchestrator against a13, e15, d02, d11: nine views, day and night, desktop and phone. Codex: unavailable.
- Left: speed (GPU time not measured on a quiet machine; the riwaq was 8.4 ms before, budget 6), denser script on the band,
  sharper hollows in the corbel, the tomb chamber's mirrors a little brown, clock tower cornices, city.

## 2026-12-22: pass 3 of 7, materials
- **Changed:** every part gone over; part by part in `PARTS.md`. Gold: each sheet drawn by itself in the shader, with its own tilt, swell and tone and hair-thin joints; no grid, stripes or orange. The iwan's hood rebuilt as hanging cups that swell toward the court (a13); the minarets' muqarnas rebuilt after e15. Mirror work as real strapwork of stars, hexagons and triangles (d02). Tomb chamber: four-centred arches, one lobed shield in each recess, the blue rosette drawn right, fans of cups in the corners, the great chandelier at the height d11 gives. Riwaqs: the invented cobalt band along the walls removed, cartouches in the marble instead (e08). Clock tower repainted after e05 and e15, with heavy numerals, finer cornices, a pointed cupola and its night lamps. Side halls without the invented balusters. Carpets finer and varied. South and north faces after a11. The gates' vase panels, runners and lamps (c10). Faults found on the way and fixed: Bab Muslim's street portal stood 1.7 m beside its passage; Sahn Fatimah's paving lay under the street plane; the iwan's floor fought with the platform's.
- **Inscriptions, the first two:** Quran 62:9 on the minarets' bands and the two lines of the testimony on the clock tower. What was read, on which photos, and what is ours in the setting: `NOTES.md#inscriptions`. All other bands stay without letters.
- **Reviewed by:** Fable (`reviews/2026-12-22-pass3-fable.md`) and the orchestrator (`reviews/2026-12-22-after-pass2-orchestrator.md`). Codex: unavailable for this pass (it runs without Codex by the owner's choice); it reviews again from pass 4.
- **Orchestrator's points:** done: 2 iwan sheets, 3 clock tower, 4 tomb chamber walls, shield and chandelier, 5 inscriptions (the two named), 6 carpets, 7 roofs. 1 gold: done by our comparison with e15, a13 and b10; the silver-blue of a13 is still weaker. 8 speed: numbers in the README; the riwaqs are still over budget.
- **Fable's points:** done or mostly done: 1-4, 6-16, except as follows. **Not followed:** 5, a square gilt pier with enamel at the zarih's corners: in e24 the gilt posts are sharp in the foreground and the zarih blurred behind them, and d08 and d09 show a slender gold column; it is now chased finely, and the enamel strip is white. 4, "delete the blue squares": d08 shows the rosette on the corner wall; it is kept and drawn as there. 11, blue carpets throughout: a08 shows red ones on the north and south; blue stays on the east court (a02).
- **Checks:** all 30 waypoints reached on foot; views day and night, desktop and phone, without script errors; the full site builds; the shaders the library gives with its earlier options (what `akbarieh-garden` uses) are the same text as before.
- **Left:** the riwaqs' and the start-up's speed; thuluth letters, the other inscriptions; plain stepped rows behind the hood; colder, brighter lunettes; each arcade bay's own panels; crowds; warm lamps on the town's roofs; Sahn Fatimah's rooms.

## 2026-12-22: pass 2 of 6, parts and interiors
- **Changed:** every part gone over; part by part in `PARTS.md`. Gold as polished sheets with hairline seams and a slight tilt each, under a bluer sky (a13). The iwan's hood rebuilt as nine staggered tiers of half-round scoops. Tomb chamber: silvered glass that flashes, onyx dado in raised mouldings, carved doors under mirror muqarnas, cartouches and medallions, projecting casements, grey-blue carpets, a pear-shaped great chandelier, green glass ones with 48 cups each. Zarih rebuilt after d08, d09, e23, e24. Riwaqs: mirror cornices, onyx shafts, a floor that mirrors the hall. Clock tower: pale dials with black Roman numerals, scoop cornices, rail, lanterns. Shrine faces: blue lattices and fine panels for the red windows and big vases; tile finer and aged; turquoise cable mouldings; the northern iwan's timber window wall; courtyard furniture; a town of mixed blocks. Night: mast lamps light paving and carpets. The low sun no longer passes through the tomb chamber's walls into the riwaqs. Shared library: `scallops.js` and new options (`src/lib/shrine/README.md`).
- **Reviewed by:** Fable (`reviews/2026-12-22-pass2-fable.md`) and the orchestrator (`reviews/2026-12-22-after-pass1-orchestrator.md`). Codex: unavailable, still owed; the next pass must try again.
- **Orchestrator's points:** done: 2 mirror work, 3 zarih, 5 hood, 7 riwaq, 10 walk start (checked at noon and at 06:28). Partly: 1 gold (the silver-blue of a13 is weaker here), 4 tomb chamber (the light is still flatter than d11), 6 night (the sky comes from the shared library and is still brownish; the town's warm roof lamps are missing), 8 courtyard (rows of people, barriers, fans; far fewer people than a08), 9 speed (see below).
- **Not followed:** "no gold corner post" on the zarih and "keep the dark clock dials": d08 and d09 show a slender gold vine column at each corner, e15 and c01 show pale dials. The zarih stands with its crown uncovered (d08, d09); d11 and d12 show a cloth over it at another date. Fable's gilt post with two enamel cartouches in e24 stands in front of the zarih, out of its plane, so it is not built as its corner.
- **Checks:** all 30 waypoints reached on foot; 16 review views without script errors; the two other scenes that use the library shot with the old and the new version, day and night: only wind, birds and camera sway differ.
- **Left:** still over budget: 7.6-13.2 ms a frame and 2.5-3.0 s of scene build, on a machine under heavy load (load average about 70-110); the set view first grew to 0.96 M triangles in this pass and is back to 0.65 M (pass 1: 0.60 M), the tomb chamber draws 1.39 M (pass 1: 1.03 M), the riwaq 1.64 M. Then: inscriptions, each tile panel's own design, the relief strip under the iwan's eave, folded squinches and brighter lunettes in the tomb chamber, finer muqarnas under the minaret galleries, real crowds, warm lamps on the town's roofs. Rooms known only from the plan keep a plain finish (grade D).

## 2026-12-22: pass 1 of 4, shape and whole
- **Changed:** every part gone over; the full list, part by part, is in `PARTS.md`. The opening view stands at photo a08's own height, so the drum and the blue band show. Tile repainted at its true scale; gold front, hood, minaret galleries, clock tower, riwaqs, tomb chamber and zarih reworked against their photos. New: the upper rooms, al-Ra's mosque inside, the northern halls, every gate from the street with its passage, the outer wall, the roofs, the tents over the streets, Sahn Fatimah from outside. The insides are built just after the first frames. Shared library: `ornament.js`, girih mirror work, lamp spots on gold, sharper arches (`src/lib/shrine/README.md`).
- **Not followed:** the request to widen the iwan's arch to 0.39 of the minaret spacing on a block that stands forward. What a08, a07 and n13 (October 2023) show there is a printed cover on a scaffold during the re-gilding; its frame and legs can be seen. The CAD section p01, the shrine's own figure (8.20 m) and a13 (November 2026, cover gone) give 0.35, all in one plane, as built. Two review points were also set aside after checking: the "ring of lamps" on the dome in a08 is the string between the minarets passing in front of it, and the umbrellas are eight (b07: four a side).
- **Reviewed by:** Fable (`reviews/2026-12-22-pass1-fable.md`). Codex: unavailable, still owed; the next pass must try again.
- **Left:** inscriptions (still scrolls), each panel's own design, raised mirror muqarnas, the insides known only from the plan (finish grade D), Sahn Fatimah's rooms. The frame is over budget (set view 9.3 ms, tomb chamber 18.3 ms under heavy load) and the start-up too; the scene grew from 0.43 to 0.60 M triangles in the set view. The main parts were compared with their photos side by side; the smaller ones by eye against the photo, not from its solved standpoint.

## 2026-12-22: stage 1, the first walkable build
- **Changed:** 103 references gathered; the plan (33 graded measurements) in `PLAN.md`; the whole courtyard with its 45 rooms, gates and clock tower; the shrine block, gold iwan with a nine-tier hood, minarets and dome; inside, the four riwaqs, the tomb chamber and the zarih; side halls, umbrellas, floodlights, pilgrims, pigeons and a city backdrop; explore mode; the site map's data. New shared library `src/lib/shrine/`.
- **Heights:** the published 17 m wall, 35–38 m minarets and 42 m dome do not fit the CAD section, the shrine's own iwan figure or the photos; 12.3, 29.7 and 32.65 m are used instead (PLAN.md, "How the heights were settled").
- **Reviewed by:** Codex: nothing to review (first build). Own comparison with a08, a07, a02, a13, n13, d09, d11, d13.
- **Left:** see "Known gaps" in README.md; first of all the upper rooms, al-Ra's mosque inside, confirmed inscriptions, the panels' own designs, and a frame-time run on a quiet machine.

## 2026-12-22: place folder
- **Changed:** places/imam-ali-shrine/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs); history written from Wikipedia and other published sources, listed under "Other sources" in SOURCES.md.
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: on the map; placeholder (work in progress, not committed yet)
- **Changed:** The place entry (pin, names, country `IQ`, age) was added to `src/places.js` in `0d53188` ("The map: the region around Iran, filters, seas and the ages of every place"); not `built`. The shared placeholder `src/scenes/imam-ali-shrine.js` (a flat plane under the sky; file date 2026-12-16) and its loader in `src/view.js` were written; both are untracked or uncommitted (`git log -- src/scenes/imam-ali-shrine.js` gives nothing).
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: brief
- **Changed:** The task brief was written (`briefs/2026-12-15-task.md`): at least 40 photos, most not from Commons, and the real site plan; the classic viewpoint; compare frames with photos and fix the ten biggest differences. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.

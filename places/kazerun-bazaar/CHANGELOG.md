# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-28 23:25: fifty-sixth pass, the prayer hall at its true size, its front and Hazrati Street
- **Why:** the reader of the About text had doubted the hall's 52 m, and a second reading of the satellite image gave about 57. Measured now three times, each from the start and on two images of different dates: 57.0, 58.4 and 57.3 m, so the qibla side was about 4.5 m short, far more than the 0.5 m the rule allows. The same pictures showed three greater faults beside it: the street front stood at the edge of the hall's roof, 4 to 14 m behind its real line and skewed the other way; its two piers were 18.4 m apart, their shadows are 9.2; and Hazrati Street ran 20 m too far north-west, through the real forecourt. Moving the qibla wall alone would have left the front wrong, so all were done together.
- **Changed (today):**
  - Hall (`mosalla/frame.js`, `hall.js`): 52.45 → 57 m along the qibla axis, inner depth about 48 → 49 m; qibla edge -26.25 → -30.6 in its own frame; the four columns 9 → 9.6 m apart; lamps, pipes, carpets and the two texts went along.
  - Front (`mosalla/mosalla.js`): a porch of its own, 5 to 12 m deep, before the hall, instead of 4.6 m cut out of it; two wings with flat pale roofs at 7.2 m; piers 9.2 m apart and 12 m to the ledge (18.4 and 9.2 before); every bay filled with a bold lattice of six-pointed stars and hexagons with a pointed arch in it, instead of small octagons in a narrow arch; yellow doors, a blue band without words and tiled panels on the porch wall after the photo of May 2018; lamp light on the front by night (it was nearly black); a blue awning at the western corner.
  - Roof: one flat grey sheet → two slopes of pale green sheet with a ridge, and the band of windows under its edge on all four sides, outside too.
  - Hazrati Street (`layout.js`, `streets.js`): 20 m broad and straight → 26 m, on its real curve, with a planted strip and 28 trees between the two roadways; pavement of 7.6 m before the hall. The alley north-east of the hall and the end of the Shah Hamzeh lane moved 3 to 4 m outwards (in both states).
  - Found on the way (both states): every bar of the scene (`bar` in `geo.js`: beams, trusses, wires, rails) was drawn inside out, so one saw its far inner sides; turned round, beams now have solid faces and the right light. Trees seen from high above vanished but for their shadows: the light stand-in is now chosen by the true distance (`trees.js`).
- **Tried and dropped:** finer satellite tiles (zoom 19): not available for Kazerun; pictures of 2014 to 2022: only at half the sharpness; taking the roof's outline as it stands on one picture: the roof leans about 3 m between the two pictures, so the place taken lies between them.
- **Sources:** 1 new row, the satellite picture served on 18 Nov 2024; else none new, not searched; built from the satellite image of today, `mosalla-front-2018`, `mosalla-porch-2018`, `length-2022-DSC_0607`, `tomb-roof-2017`.
- **Checked:** the plan laid over the satellite image from straight above: hall, wings, alley, lane and kerbs lie on their edges within about 1.5 m; views before and after from the street, both lanes, the hall, from above, by day and night, on an emulated phone and in the 1920s, errors 0. Frame time (GPU, 2560x1600, middle of two rounds in turn with the live version, all mends in): opening 6.1 ms against 6.3, street front 5.0 against 4.9, hall 3.0 against 2.9, end of the Shah Hamzeh lane 2.8 against 2.4 (one sees farther down it now). Not checked: a real phone, the walking test through the shops (886 fronts, 888 before).
- **Reviewed by:** an independent Opus 5.6 (`reviews/2026-12-28-opus-pass-56.md`, 6 rows in SCORES.csv): plan 4 for realism and 6 for accuracy, front 4 and 4, hall 4 and 6 (4.5 and 6 in pass 53), qibla wall 3 and 5 (4.5 and 6), tomb 5 and 6 (5 and 6.5); judges differ by a point or more on like pictures. Mended after it: the lattice, the doors and tiles of the porch, the roof, the planted strip, the gap under the piers' ledge. These mends are not scored.
- **Left:** the photo of 2018 shows the hall's windows above the front, in the scene they are hidden from the pavement: the hall is too low or the front too high, to be worked out with a fitted camera; the front left of the piers is inferred (no photo). From the review: the painted pictures and the flatness of the qibla wall, the tomb's dome without its blue neck, the carpet's colour, light without glow or contact shadows.

## 2026-12-28 23:10: fifty-fifth pass, two texts of the prayer hall
- **Why:** the reviews of passes 47 and 49 blamed the plain scrolls where the photos show writing (`reviews/2026-12-28-opus.md`, `reviews/2026-12-28-opus-pass-49.md` finding 3), and the owner said on 28 Dec that the texts which can be read should be drawn. Only two can be read whole, or to their end: sura 106 on one face of the tomb, the end of sura 108 on the qibla wall. A first version was not published: a blind reader found all words right but dots buried under strokes, and in a sacred text a hidden dot is a fault.
- **Changed (today):**
  - Tomb: scrolls → sura 106 whole with its basmala, white on navy, 2.23 x 0.29 m, in the cartouche with stepped ends on a cream ground (`letters/texts.mjs`, `mosalla/texts.js`, `mosalla/tiles.js`).
  - Qibla wall: a plain blue band → 108:2 and 108:3 with «صدق الله العلي العظيم», 2.52 x 0.47 m, over the first text panel right of the picture of the Kaaba; the ground right of «فصل» stays plain, a banner hides it on the photo. The band under the picture of the Kaaba → plain brick, as on the photo (`mosalla/qibla.js`).
  - After the first reading: measured, the dots or hamzas of 29 of 52 letters were hidden, tight against a stroke or nearer to another letter's strokes than to their own; most were moved to a free place at their own letter, a few words by 5 to 50 of the photo's 280 or 390 rows, the arms of the first لا of «لإيلاف» are a little shorter. The first alif of «أطعمهم» stood left of the ط: a misreading of ours; on the photo it stands right of it, and now here too (about 7 cm to the right). Vowel signs that lay beside another word's letter are left out, 13 on purpose; 16 more found no free place.
- **Tried and dropped:** all vowel signs in smaller sizes by the outlines (`near`): about twice as many signs found no place, so the older way stayed; the shaddas of «الرحيم», «الشتاء» and «الذي»: no free place at their letters; dots moved by hand alone: slow and blind to neighbours, so a small tool measured the distance of every dot to every stroke; the first لا shortened further: it looked squashed.
- **Sources:** 1 new row, `qibla-2024-DSC_9301` (found earlier today, its row was missing), not searched further; read on `tomb-2024-DSC_9388-2`, `tomb-2024-DSC_9317-2` and `qibla-2024-DSC_9301`; words from the Tanzil text.
- **Checked:** `check-texts.mjs`: all 8 passages right, no wrong sign. Dot by dot: none covered, the narrowest gap to a foreign stroke about 4 mm on the wall. Both texts looked at in the scene by day and night and on an emulated phone, errors 0. Frame times read off while taking pictures: 4 to 7 ms, not a clean measurement. Not checked: a real phone, scores beside the photo.
- **Reviewed by:** four blind readers in turn (independent Opus 5.6, not told the text; `reviews/2026-12-28-opus-texts.md`). The first of tonight found the alif of «أطعمهم» and a dot not seen in «وآمنهم»; the last reads every word of both bands right, no dot missing. Doubtful to that one, by their place: the dots of ن in «الرحمن», ي in «قريش» and «إيلافهم» (over the ر of the row below) and ف in «والصيف»; and it calls the first ل of «لإيلاف» and the first alif of «الرحمن» weak, because other strokes cross them.
- **Left:** the strokes are the shared thuluth at the original's places, not drawn after the original: the band has only 25 to 50 pixels of height on the photos, a sharper one is being searched; fewer vowel signs than the original; all other texts of the hall (NOTES.md "Texts of the prayer hall"), not read or not sure.

## 2026-12-28: the account of the scene, with sources
- **Changed:** `about.js` written: every built area of the site map in 24 parts, five disputes, each claim with its source or called inferred or a guess. The scene itself is unchanged.
- **Sources:** new rows: 9 pictures of the prayer hall and tomb, 13 pages and posts, 4 books in LIBRARY.md (three of them seen only as sentences in the book search); 6 picture rows moved to the picture table with their addresses; full archive addresses for the seven `maleki-2009-*` rows and the series of 2008; the dead address of the elevation tiles replaced.
- **Reviewed by:** an independent reader who followed ten random claims to their sources: 7 hold, 3 only partly, none fails; what was worded too strongly is mended (`reviews/2026-12-28-about.md`).
- **Left:** on a second reading of the satellite image the prayer hall is about 57 m along the street, the scene has 52: the qibla side may be about 5 m short; the seminary is a skewed block, built as a rectangle, a strip of up to 5 m missing on the south-east.
- **Left:** the felt makers' lane stands in the south, the local news page puts it in North Shohada Street; the coppersmiths' square is less crooked than on the satellite image; the last stretch of the Shah Hamzeh lane has mats in 1927 while the notes speak of vaults.
- **Left:** not built of the old shrine: the second court with the well-house, the stone carvers' shops, the mill; NOTES.md says that a heritage officer dates the bazaar to the early Qajar time, but the page of 2011 says so in its own words.

## 2026-12-28: fifty-fourth pass, light and materials of the prayer hall
- **Why:** findings 2, 4 and 6 of the review of pass 53 (`reviews/2026-12-28-opus-pass-53.md`): light even everywhere and columns and people without shadow, against the glare of the high windows on `length-2022-DSC_0607`; the turquoise edge of the tomb standing out like a canopy, on the photos flush with the wall; a dark green carpet with thick outlines and columns of one flat plaster colour, on the photo a pale cream carpet and wood grain. Before this: hall 4.5 for realism and 6 for accuracy, tomb 5 and 6.5 (SCORES.csv).
- **Changed (today):** pools of light under the hanging lamps and more daylight towards the high windows on the carpet, a paler and calmer carpet, upright wood grain on the columns, finer tiles over the gallery's arches, the tomb's turquoise parapet flush with its wall.
- **Sources:** none new, not searched; built from `length-2022-DSC_0607`, `qibla-2024-DSC_9301` and `tomb-2024-DSC_9317-2`.
- **Tried and dropped:** not recorded.
- **Checked:** no review and no scores after this pass, no figures recorded; frame time not recorded.
- **Reviewed by:** an independent Opus 5.6 before these mends (`reviews/2026-12-28-opus-pass-53.md`, 3 rows in SCORES.csv: qibla wall 4.5/6, hall 4.5/6, tomb 5/6.5).
- **Left, from that review:** each painted panel of the qibla wall after its own photo, windows set back in their arches, clear glass with the zarih behind it, the ogee arch, the gallery's stair, contact shadows; the inscriptions.

## 2026-12-28: fifty-third pass, the qibla wall of the prayer hall bay by bay
- **Why:** finding 6 of the review of pass 51 (`reviews/2026-12-28-opus-pass-51.md`): the walls mostly plain brick with a few blue niches and empty roundels, where the photo shows tall tile panels and patterned arches; and the seven equal bays named below, which no photo shows.
- **Built anew (today, `mosalla/qibla.js`):** the wall had seven equal bays; the photos show narrow bays in two storeys in a fixed order, now followed from left to right: painted panel, yellow panel, three windows, the wide pulpit arch with its green curtain, window, painted panel, a stretch of brick with a studded green door under a roundel of tulips, then painted, yellow, yellow, painted, yellow, yellow; below them ultramarine panels, glazed openings and the mihrab right of the pulpit.
- **Ours:** the widths of the bays (counted on the photos, not measured), the pictures in the painted panels, the last bay on the right (hidden on every photo). White discs, bands and the lower panels carry no text yet.
- **Sources:** none new, not searched; built from `qibla-2018-57` to `59`, `qibla-2024-DSC_9301` and `qibla-left-2022-DSC_0600` in `searches/2026-12-28-prayer-hall-2.md`.
- **Frame time (2560x1600, side by side with the live version, before this pass):** hall 4.1 ms against 4.6, maker's shop 4.4 against 5.3.
- **Tried and dropped:** not recorded.
- **Checked:** beside the photos by the builder; the review of this pass gave the qibla wall 4.5 for realism and 6 for accuracy, its first scores (hall 4.5 and 5.5 before, 4.5 and 6 after; tomb 5 and 6 before, 5 and 6.5 after).
- **Reviewed by:** the builder beside the photos; the independent review follows.
- **Left:** its texts, the ogee of the middle arch, the stair of the gallery.

## 2026-12-28: fifty-second pass, the gallery behind the arches and the tomb after the photos of 2024
- **Why:** findings 1, 2, 3, 5 and 8 of the review of pass 51 (`reviews/2026-12-28-opus-pass-51.md`): a near, flat, orange wooden sheet behind the arches where `tomb-2024-DSC_9317-2` shows a deep gallery of brown brick columns; windows as flat pictures with a golden lattice, on the photo clear glass with the zarih behind; a dark grey ceiling with long lines, on the photo of 2022 small cream panels; a dome almost a whole ball without its blue neck; the two arches of the old shrine as pale niches, on `hamzeh-1` dark and deep.
- **Prayer hall (today):** behind the pointed arches now a deep gallery: two rows of square brown brick pillars on pale stone feet, a wall of broad brown and buff stripes, a low warm ceiling with light panels, instead of one flat wooden sheet; the hall's ceiling of small pressed panels with black louvres.
- **Tomb (today):** the dome drawn again (fuller, a soft point, a blue band at its foot), windows with an obscured upper pane and the zarih seen low behind clear glass, buff and grey-green bricks at the corners.
- **Old shrine (1920s):** the two arches on the right open into a dark, deep room as in the photo.
- **Sources:** none new, not searched; built from `tomb-2024-DSC_9317-2`, `tomb-2024-DSC_9388-2` and `hamzeh-1`. How many pillars stand in the gallery and how far apart is ours: the photos show at least two rows.
- **Tried and dropped:** not recorded.
- **Checked:** the review of pass 53 saw it: hall accuracy 5.5 before, 6 after, tomb 6 before, 6.5 after, realism the same (4.5 and 5). Frame time not recorded for this pass alone.
- **Reviewed by:** an independent Opus 5.6 before these mends (`reviews/2026-12-28-opus-pass-51.md`, 5 rows in SCORES.csv).
- **Left:** the ogee of the middle arch and the stair with its gilded rail, tall tile panels and filled roundels of the qibla wall, lamp glow and pools of light at night, contact shadows in the maker's shop, doors and windows on the houses near the old shrine; the inscriptions.

## 2026-12-28: fifty-first pass, the maker's shop, the prayer hall and the old court nearer to their photos
- **Why:** findings 3, 4, 5, 6 and 8 of the review of pass 49 (`reviews/2026-12-28-opus-pass-49.md`): the shop almost empty and new, its maker without an apron, the lidded tub a plain cylinder; the hall's carpet a coarse prayer-row pattern, its columns pinkish, its ceiling blotchy without panels; the tomb's corners in straight stripes and its edge far too broad; the old dome with a round top, coarse pegs, and gravestones like clean boards in rows.
- **Maleki shop of 2009 (today):** the maker's long cream cloth from the waist to the floor, a grey shirt, the lidded red tub, two cartons, two tubs, bags on nails, a yellow telephone, a bottle, small red boxes, loose wires (prints and names left out).
- **Prayer hall (today):** beige and grey-green carpets with borders and medallions in place of the plain prayer rows (the exact pattern is ours), wood-look columns with white strips and a dark foot, a ceiling of small panels that brightens towards the high windows; the tomb's corners of mixed grey-green, rust and buff bricks and a pierced turquoise parapet hardly wider than the wall.
- **Old court (1920s):** the dome's outline measured again (full to the shoulder, then almost straight to the point), smaller pegs and holes; gravestones askew, tilted, some broken across (the lie of each is ours); the two men talking wear different dress.
- **Sources:** none new, not searched; built from `maleki-2009-5191`, `maleki-2009-5197`, `hamzeh-1`, `tomb-2024-*` and the photo of 2022 listed in `searches/2026-12-28-prayer-hall-2.md`.
- **Tried and dropped:** not recorded.
- **Checked:** the review of this pass (`reviews/2026-12-28-opus-pass-51.md`), before and after, realism and accuracy: shops today 4.5 and 5, then 5 and 6.5; tomb 5 and 5.5, then 5 and 6; old court 5 and 4, then 5 and 5; hall 4.5 and 5.5, unchanged; old shrine 6 and 7.5, unchanged. Hills and palms behind the court, also finding 8, were not built in this pass.
- **Reviewed by:** the list came from the independent review of pass 49; the review of this pass follows.
- **Left:** the inscriptions of tomb and hall (read, not drawn), the inside of the old shrine (no evidence), the qibla wall's order of bays against the photos of 2018 to 2024.

## 2026-12-28: fiftieth pass, tomb and columns of the prayer hall
- **Why:** findings 4 and 5 of the review of pass 49 (`reviews/2026-12-28-opus-pass-49.md`): only a dark surface behind the tomb's doors and windows, where the photos of 2024 show the zarih; its edge standing out too far; pinkish stone-like columns, on the photo of 2022 brown and wood-like. The other findings needed longer work and came in pass 51.
- **Changed (today):** the zarih shows lit behind the tomb's glass (painted; its real form was not found on any photo, so its lattice is ours), a shallower eave, brown columns as on the photos of 2018 to 2024.
- **Sources:** none new, not searched; after `tomb-2024-*` and the photo of 2022 in `searches/2026-12-28-prayer-hall-2.md`.
- **Tried and dropped:** not recorded.
- **Checked:** no scores for this pass alone; the next review was made after pass 51. Frame time not recorded.
- **Reviewed by:** an independent Opus 5.6 before these mends (`reviews/2026-12-28-opus-pass-49.md`, 9 rows in SCORES.csv).
- **Left, from that review:** the inscriptions of tomb and hall, flat light and bare ceiling of the hall, clutter and an apron in the 2009 shop, fuller shoulder of the old dome, hills and palms behind the court, crooked gravestones, more kinds of dress.

## 2026-12-28: forty-ninth pass, people and vaults about 1927
- **Why:** finding 4 of the first review of the quarter (`reviews/2026-12-28-opus.md`): "people break the picture close up": a cap like a drum, wider than the head, and a face veil like a flat white board; and its worst point for the lane of the 1920s, "one repeated vault bay".
- **Changed (1920s):** the white face veil falls in folds round the body and is off-white, the round felt cap is lower and fits the head (shared `fars.js`); each bay of the old vaults has its own age of whitewash and soot (ours, not from a photo).
- **Sources:** none new, not searched; after `naser-divan-fighters` and the plates named in NOTES.md.
- **Tried and dropped:** not recorded.
- **Checked:** people of 1927 4.5 for realism and 5 for accuracy before, 5 and 5.5 after (review of pass 49). That review found a flat white sheet over the face of the woman in the old shrine still: the mend did not hold there. Frame time not recorded.
- **Reviewed by:** the builder only; the independent review follows.
- **Left:** two visitors in the court wear the same blue; a thin line of light in a corner of the old shrine's room; the read bands of tomb and hall.

## 2026-12-28: forty-eighth pass, the maleki shop of 2009, the lane's roof, people in the prayer hall
- **Why:** findings 2, 3 and 5 of the first review of the quarter (`reviews/2026-12-28-opus.md`): "the hall is an empty shell"; shops as "clean show rooms", evenly lit, floors empty, makers with empty hands; a lane whose ceiling "reads as orange sawn boards". The owner had also asked (28 Dec) for the most detail possible inside the bazaar and for maleki shops after real ones, not plain; the photos of a real shop in Kazerun (`maleki-2009-*`) had just been found, so the shop was made after them and no longer after shops in Shiraz.
- **Rebuilt (today):** the Kazerun maleki shop after eight photos of 2009: grey plaster, a case of six boxes stuffed with pairs, planks on blue-green brackets with paper tags, black scissors and coils of cord on nails, dark bench with soles, leather, whetstone and pestle, a low plank with shoes still on the wedge, a shoe in the maker's hands. A shoe of its own: low, ribbed, blunt toe, red-brown leather sole.
- **Shah Hamzeh lane (today):** the ceiling is of round peeled poles, no longer flat boards; a low gable on timber trusses lies over it (film of 2017); the plaster lost its pink tint.
- **Prayer hall (today):** men sitting towards the qibla wall, two small rings talking, women by the rail; how many come on a weekday is ours.
- **Maleki makers (1920s):** a shoe in each master's hands, strips of rag and scraps of hide on the floor, a heap waiting for heels (from the makers' own account, NOTES.md; the arrangement is ours).
- **Sources:** none new since the entry below; built from its rows (`maleki-2009-*`, `irib-1728482-t5`).
- **Frame time:** not measured cleanly: the computer was loaded (load 43). Side by side with the live version under the same load: lane at least 7.3 ms against 5.8, shop 7.2 against 7.1; triangles and draw calls about equal. To be measured again on a quiet machine.
- **Tried and dropped:** not recorded.
- **Checked:** against the photos of 2009 and the film of 2017; scores before and after (review of pass 49), realism and accuracy: shops today 5 and 5.5, then 4.5 and 5 (one of its two pictures showed a wall by a wrong camera spot); lane today 5.5 and 6, then 5 and 6; hall 4.5 and 5, then 4.5 and 5.5.
- **Reviewed by:** not yet by an independent reviewer; findings 2, 3 and 5 of `reviews/2026-12-28-opus.md` were the work list.
- **Left:** inside of the old shrine (inferred), heads, caps and veils of the 1927 people, bands of hall and tomb (texts read, to be checked), the 1927 lane's vault bays all alike, the town from above.

## 2026-12-28: films, archived news and the prayer hall, two more searches
- **Changed:** nothing in the scene yet.
- **Sources:** 8 new rows (seven photos of a maleki maker in his shop in Kazerun, 2009; one film frame of the lane, 2017), looked at; 2 reports with 24 addresses, their other pictures seen by the search workers only.
- **Reviewed by:** nobody (lists only).
- **Left:** to build from it: the shops after the shop of 2009, the lane's two-layer roof; the read bands of hall and tomb are to be checked before they are drawn.

## 2026-12-28: sources of the sixteen searches
- **Changed:** nothing in the scene; the search reports are now in `searches/`, linked from SOURCES.md. The entry of the forty-seventh pass said the finds were in NOTES.md: that was true only for the used ones.
- **Sources:** 537 addresses in 16 reports, seen by the search workers, not all looked at a second time.
- **Reviewed by:** nobody (lists only).
- **Left:** twenty more searches, at least one for each part of the scene.

## 2026-12-28: forty-seventh pass, Shah Hamzeh and its bazaar
- **New (1920s):** the old shrine of Shah Hamzeh after the photo of the 1950s: arched white front, egg-shaped dome with its rows of holes, two minarets with wooden lanterns, a court with gravestones, and an inferred inside (passage, room under the dome, the grave under its cloth).
- **New (today):** the Friday prayer hall in its place, with the tiled tomb inside it, after news photos.
- **New (both):** the Shah Hamzeh lane on its own line south-west of the shrine: vaults with light falling through the holes, a ceiling of poles, a gable, a long blank wall, stone paving; maleki workshops of the 1920s and three different maleki shops of today, after photos of real ones.
- **People:** the 1920s crowd wears the dress of Kazerun as its photographs show it (`src/lib/people/fars.js`, shared).
- **Corrected:** the north-eastern lane is no longer called Shah Hamzeh; its name is unknown.
- **Sources:** sixteen searches; what was found is in NOTES.md, closed ones in docs/CLOSED-SOURCES.md.
- **Reviewed by:** an independent Opus 5.6 (`reviews/2026-12-28-opus.md`), scores taken before the mends below. Mended after it, not scored again: today's tomb (dome turned after the photos' outline, large scrolls, white window frames with coloured fan lights), the tiles over the arches of the women's part, paler brick and columns, the orange tint of the pole ceiling, the corners of the shrine room.
- **Left:** the shrine's inside is inferred (no photo found), a thin light line stays in one of its corners; the inside of today's tomb; the hall has no people, light patches or curtains; maleki shops are too tidy (heaps, scraps, darker backs, a shoe in the maker's hands); caps, hair and face veils of the 1927 people close up; old arches and rubble in today's lane; the hall's roof and the 1927 town from above; the lettering bands of hall and tomb stay plain scrolls until read.

## 2026-12-26: opens in half the time on a phone, the picture the same
- **Changed:** the 31 drawn sheets of the walls and floors are made by workers beside the page (`sheets.js`, `src/beside.js`); the outline of the north street, the mall and the market and its box, which was made anew for every point asked about (2 s of the build), is made once (`ring` in `layout.js`); streets, goods and people are made in steps.
- **Measured** (emulated phone, processor slowed four times): first picture 18.3-19.8 to 8.1-10.7 s, longest stop 1.2-1.4 to 0.35-0.46 s, none over half a second. The second visit is not faster than the first: 8 to 16 of the 31 sheets come from the device, the rest is quicker drawn than read.
- **Checked:** all shapes and pictures of both states equal by checksum (one felt sheet varies by itself from run to run); nine views, computer by day and phone by night, equal within the noise of water, grain and light. Nothing new was built, so no review.
- **Left:** as below, without the two long steps.

## 2026-12-26: the build in steps, the picture the same
- **Changed:** the houses round the bazaar, the squares, the mosques and the malls are made one after another with a stop between (`blocks.js`, `kazerun-bazaar.js`), so that the page goes on while it opens: longest step 13.2 to 1.8 s with the processor slowed six times (the emulated phone).
- **Checked:** all shapes of both states equal by checksum; four views on a phone equal. Nothing new was built, so no review: Codex not asked.
- **Left:** two steps of 1.3 and 1.8 s near the end (cars and trees; goods and people); what was left in pass 46.

## 2026-12-23: forty-sixth pass, plaster that does not repeat
- **Changed (both eras):** the stains, patches and lost lime of the walls jump to another part of their sheet from patch to patch (`vary` in `mats.js`), so the same blots no longer come back on every pier; each rib of the old vaults wears in its own way (`vault.js`).
- **Changed (today):** in the metal-roofed lanes most lime is lost at the foot of the walls and under the roof, and an old pinkish wash lies over parts of the plaster (`negah-4`). Where exactly each patch lies is INFERRED. The cracks of the old plaster are fainter and fewer, in the 1920s too.
- **Not drawn:** the stencils of `negah-4`, which carry names and numbers.
- **Reviewed by:** answers most of finding 2 of the scoring of pass 41; checked by the builder, day, night, phone and 1920s, no page errors. The first check showed one brown patch at the same height on every rib of the vault, mended before publishing. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds side by side, this pass / pass 45: opening view 6.1 / 5.8 ms, main vault 8.6 / 7.7, metal-roofed lane 6.7 / 7.4, crossing 4.4 / 4.5; measured before the ribs were mended, which only moves their texture.
- **Left:** drips from the wall tops and damage tied to coolers and corners; hood and lattices of the Shohada mosque; cars' bodies and the empty roadway; goods on the ground before the gate.

## 2026-12-23: forty-fifth pass, the throng and the roof boards at the gate
- **Changed (today):** about 44 knots of one to three people stand before the main gate, close to its mouth (they were 26, spread wider), with fewer black chadors and more coloured scarves among them (`negah-2`); a way about a metre wide stays open through them.
- **Changed (today):** `posters.js` draws twelve different wordless roof boards (there were six): faded, creased, streaked with rust, some with the sheet torn off the tin behind (`com-shohada-square-of-kazerun-1, -2`). Pictures of persons in the photos are left out. The boards are of more uneven heights.
- **Changed (today):** more streaks of rust and rain under the blue mouldings; no two panes of the upper windows of one blue, here and there one is gone (`negah-2`).
- **Changed (both eras):** people are drawn in full detail within 5 m (it was 7 m), for the frame time.
- **Reviewed by:** answers finding 7 of the scoring of pass 41, with fewer people than it asks for (three to four times), because of the frame time; checked by the builder, day, night, phone and 1920s, no page errors. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds side by side, this pass / pass 44: opening view 5.8 / 5.9 ms, square towards the gate 5.9 / 5.3, before the bus shelter 6.2 / 8.0, among the people in the gate's mouth 15.8 / 11.7. The last is far over the 6 ms budget, before this pass as well: people who fill the picture are costly to shade.
- **Left:** goods on the ground before the gate; one plaster everywhere; hood and lattices of the Shohada mosque; cars' bodies and the empty roadway.

## 2026-12-23: forty-fourth pass, the shrine of Yahya, known as Abolfath
- **Added (today):** `abolfath.js`: the shrine between the Abafath lane and the lane to the Hosseiniyeh square, outside and inside, with its yard and the cars before it; on the map, where it was grey until now. Place, outline, yard and the raised cupola are from the satellite image and two map services; both fronts, all heights and the whole inside (the tomb behind a lattice under four arches, carpets, mihrab) are INFERRED. No photo was found, no lettering is drawn.
- **Changed:** NOTES and README said that nothing showed how it stands; the satellite image shows a block, a yard and one small raised oval with a shadow, taken here for the dome.
- **Reviewed by:** the builder, against the satellite image; day, night, phone and 1920s, no page errors. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds: before the shrine 6.1 ms, inside 5.6, opening view 6.9 (5.4 when pass 43 was measured, with 0.3 % fewer triangles; not measured side by side). Walking test: hall and yard are reached, 376 of 657 shops, as before.
- **Left:** the Shah Hamzeh shrine; how the Abolfath shrine stood in the 1920s is not known, so it is not shown there.

## 2026-12-23: forty-third pass, goods in heaps instead of rows
- **Added (today):** `goods/clutter.js`: cartons, open boxes, plastic carriers, sacks and bins of jumbled shoes on the floor of the shops of pots, cloth, clothes, shoes, spices and groceries. What lies where is INFERRED, by eye after `ava-1`.
- **Changed:** shelves stand at other heights and leave other gaps in each of the three layouts; rice bags are thrown on one another, jars come in several sizes with lids of several colours, shoeboxes stand among the shoes, pots are nested and of more than one colour.
- **Changed:** the scene takes the newer shared people library (finer hairlines).
- **Reviewed by:** answers finding 3 (goods in rows) of the scoring of pass 41; checked by the builder, day, night, phone and 1920s, no page errors. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of the rounds run, this pass / pass 42: opening view 5.4 / 5.8 ms, long petal-floored lane 6.7 / 6.6, cross lane 6.3 / 7.5, shoe shops 5.5 / 7.1; single rounds differ by up to 4 ms, so read this as no measurable change. Two lanes stay over the 6 ms budget. Walking test: 376 of 657 shops, as before.
- **Left:** one plaster everywhere; seven of the ten findings on pass 41; the Abafath and Shah Hamzeh shrines.

## 2026-12-23: forty-second pass, the opening view set against its photo, dim lanes and lit shops
- **Changed (today):** the opening view after `koj-3`: its framing, the wall that comes forward right of the mouth (it starts nearer the arch), the broken pier (broader, deeper, paler), pots, motorcycle, green pole and the woman beside the hung pan moved to where the photo has them; new in front, a great pan with its lid leaning on the rim.
- **Changed (both eras):** daylight falls off faster into the old vaulted lanes; open shade is brighter. Today the metal-roofed lanes are dimmer and the shops' own lamps stronger, so that lit shops glare against the lane as in `ava-1`, with a faint patch of light on the paving before them.
- **Changed:** the vaulted crossing has crisp folds, plaster that runs along the web instead of being stretched down it, smoke-brown patches, two round openings that no fold cuts, and more torn paper (`negah-5`). The red board of the fruit market has upright ends (`com-sang-farsh-fruit-and-vegetable-market`).
- **Reviewed by:** independent scoring of pass 41 by a claude-opus-5-6 worker that did not build it (`reviews/2026-12-23-opus-scores-pass-41.md`, rows in SCORES.csv): whole today 5.5 / 5.5, whole 1920s 5 / 4.5, no higher than at pass 37. This pass answers its findings 1, 9 (the web) and 10 (the board); checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds, this pass / pass 41: opening view 5.6 / 5.4 ms, long petal-floored lane 6.7 / 6.6, cross lane 6.9 / 6.1, crossing 3.3 / 4.0. The two lanes stay over the 6 ms budget. Walking test: 376 of 657 shops, as before.
- **Left:** the far end of the main vault opens on a lit lane where the photo is black; goods in even rows; one plaster everywhere; ribs of the whitewashed vaults too round; hood and lattices of the Shohada mosque.

## 2026-12-23: forty-first pass, the halls of Berlian furnished, the seminary's hall deeper
- **Added (today):** `berlian-life.js`: rails of clothes, tables of folded cloth, glass counters, dummies and steel benches down the middle of the two halls, granite feet and caps on the columns, frames, coolers and fire boxes on the end wall; 22 visitors who stand or sit and ten who walk. All of it is INFERRED: no photo of the inside was found.
- **Changed:** the arched recesses of the hall under the seminary's dome are 0.42 m deep (they were 0.22 and faded into the wall), with a plain moulding at their springing and under the bowl; cushions stand in the recesses. INFERRED as before.
- **Reviewed by:** answers finding 10 of the scoring of pass 37 in part; checked by the builder. Codex: unavailable.
- **Frame time:** GPU at 2560x1600, best of three rounds, this pass / pass 40: opening view 5.4 / 5.4 ms, hall of Berlian 4.7 / 4.4, seminary hall 5.1 / 5.1. Walking test: every place reached before is still reached, 376 of 657 shops.
- **Left:** upper shop fronts of Berlian are flat; the caravanserai's court, the town mosque and the telegraph rooms of the 1920s are still bare.

## 2026-12-23: fortieth pass, the monument at its size, traffic round Shohada Square
- **Added (today):** `traffic.js`: eleven saloons and taxis that drive on the right, round the garden anticlockwise and between South and North Shohada Street, and `rider.js`: five men on motorcycles, in a riding pose made for them. They wait for one another and for the visitor. Number, speeds and exact lines are INFERRED.
- **Changed:** the monument is about 19.5 m high above its steps and 9 to 10 m across (it was 14 and 7 m), its steps 12.2 m: an estimate from two photos, see NOTES. The nine cars that stood in the roadway round the island and the standing row in the driving lanes at the start of North Shohada Street are gone.
- **Reviewed by:** answers part of the findings of pass 37 on the monument, riders and moving traffic; checked by the builder. Twenty minutes of traffic simulated: no jam, two brushes of under half a second. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, this pass / pass 39: opening view 6.3 / 6.3 ms, square towards the bazaar 5.2 / 5.0, towards the monument 3.5 / 3.3, towards the market 3.4 / 3.4. Walking test unchanged (376 of 657 shops).
- **Left:** wheels do not turn and driving cars cast no sun shadow, only a soft dark below them; the ribbon of the monument should lie flush at the left shoulder; empty rooms of Berlian and the seminary; cars' bodies.

## 2026-12-23: thirty-ninth pass, shops of three layouts, layered plaster, light in the 1920s bath
- **Added (era 1920s):** `beams.js`: shafts of daylight under the glass eyes of the bath's domes and thin steam in its hot hall; its vaults are brighter round each eye and dim in the corners. The inside of the bath is INFERRED as before.
- **Changed:** each trade's goods come in three layouts instead of two, one of them the other way round; people in the lanes are spread evenly and keep about 0.9 m apart; on the walls of the metal-roofed lanes lost lime lies in clusters with a shaded upper and a lit lower lip, and patches of newer gypsum, in place of like brown blots (`ava-6`, `negah-4`, by eye).
- **Reviewed by:** answers findings 1 (spacing), 2 (in part), 4 (in part) and 10 (bath) of the scoring of pass 37 (`reviews/2026-12-23-opus-scores-pass-37.md`); checked by the builder. The faults of the figures themselves (hair, sleeves, wrists, faces) are in the shared library and were reported to the coordinator. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, this pass / pass 38: opening view 5.6 / 5.6 ms, cross lane 6.1 / 6.7, long petal-floored lane 6.8 / 6.9, shoe lane 5.4 / 5.5, bath 3.1 / 2.8; up to 40 more draw calls in the lanes. Two lanes are still over the 6 ms budget. Walking test: 376 of 657 shops can be entered (was 380).
- **Left:** the monument is too small (two photos give about 19 to 20 m, it stands 14 m high); riders and moving traffic; bottles and tins as full as in `ava-1`; empty rooms of Berlian and the seminary; the plaster of the vaulted lanes and the square.

## 2026-12-23: thirty-eighth pass, the vaulted crossing
- **Added:** `crossing.js`: the vaulted crossing of `negah-5` and `negah-6`, which was missing altogether: five-sided room under one folded web with two light openings, the cross wall with torn paper and a stone step, a narrow and a broad blind arch, the next lane leaving at an angle; on the site map. Its place in the bazaar is INFERRED (NOTES.md#crossing): the bend of the Shah Hamzeh lane, which was bent a little more to fit.
- **Changed:** the mouldings above and below the glass strip of the bazaar's front are blue and double (`negah-2`), not grey; the net in the Shohada mosque's windows is thinner.
- **Reviewed by:** independent scoring of pass 37 by a claude-opus-5-6 worker that did not build it (`reviews/2026-12-23-opus-scores-pass-37.md`, rows in SCORES.csv); this pass answers its findings 5, 6 (mouldings) and 3 (lattices, in part), checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds, this pass / pass 37: opening view 5.7 / 5.6 ms, crossing 3.6 / 3.5 (the lane that stood there before), main gate from the square 4.9 / 5.0, cross lane 6.5 / 6.9: level; the cross lane is still over the 6 ms budget. Walking test: 380 of 657 shops can be entered, as before; 358 of 587 in the 1920s.
- **Left:** people near the visitor; goods in even rows; the lattices still show a brick wall close behind; the monument seen from the mosque's roof is too narrow beside the minaret (`com-view-of-kazerun-19`); one kind of plaster stain everywhere; empty inferred rooms; riders and moving traffic.

## 2026-12-23: thirty-seventh pass, the muqarnas of the portal rebuilt; metal-roofed lanes out of line
- **Changed:** `muqarnas.js` written anew: hanging eight-sided pendants, tier over tier turned by half a side, before a lining with three deep hollows, stars on their undersides, white kites, broad ribs (`com-shohada-bazaar-mosque-of-kazerun-2`), in place of rows of scales. In the metal-roofed lanes each shop front stands up to 15 cm out of line and its wall up to 21 cm higher or lower (`negah-4`, amounts by eye), rafters are no longer quite straight.
- **Shared libraries:** taken as they are on main (people: the robe no longer comes through the cloak).
- **Reviewed by:** answers findings 2, 3 and 5 of the scoring of pass 33 (`reviews/2026-12-23-opus-scores-pass-33.md`); checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a very busy machine, best of three rounds, this pass / pass 36: opening view 6.6 / 6.1 ms, muqarnas 3.4 / 3.3, cross lane 7.9 / 7.0, shoe lane 5.5 / 5.8, with as many triangles; single rounds differed by up to a third, so to be measured again on a quiet machine. The cross lane is over the 6 ms budget in both. Walking test: one open shop fewer can be entered than before (380 of 660 shops, was 381).
- **Left:** muqarnas: the upper closing behind the front pendants is inferred, the painted panels are one motif in two colours; fuller, less even shops (`ava-1`); the oblique opening view of `koj-3`; light and wear in the inferred rooms.

## 2026-12-23: thirty-sixth pass, the cars after the photos and the roofs of the Shohada mosque
- **Added:** `mosque-roof.js`: the prayer hall's roof with its felt, flashing, stair house, two cooling units under shades and vents, the portal's bare brick back with two openings and a scaffold; `mosque-minaret.js`: the minarets on their own, with broad uprights, zigzag braces, a ladder and two horn loudspeakers (all `com-view-of-kazerun-19`, taken from that roof).
- **Changed:** the cars (`com-shohada-square-of-kazerun-1`, `com-north-shohada-street-of-kazerun-2`): the small white one short, tall and high-tailed with upright lamps round its corners, a black bumper and dark steel wheels; the long one with wide flat lamps and a body-coloured bumper with black strips; plates without a number, headrests behind the rear window, dust round the wheels.
- **Reviewed by:** answers finding 7 and the note on the mosque's roof in the scoring of pass 33 (`reviews/2026-12-23-opus-scores-pass-33.md`); checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, this pass / pass 35: opening view 5.6 / 5.6 ms, main gate from the square 4.8 / 4.5, mosque front 3.5 / 3.5, parked cars from close by 3.2 / 3.1; level.
- **Left:** car interiors are only a hint on the glass; the broken ribbed cupola at the roof's edge in the photo; the muqarnas; the ruled line of the metal-roofed lanes; the oblique opening view of `koj-3`.

## 2026-12-23: thirty-fifth pass, the main gate as in 2023, the ridge and the wooded hill
- **Added:** `skyline.js`: the hill with trees and a lattice mast east of the bazaar, a pair of banded brick minarets (`com-view-of-kazerun-18`, NOTES.md#skyline); before the main gate the long orange shelter, over it the picture board (`com-shohada-square-of-kazerun-1`), lettering left out.
- **Changed:** elevation data at 125 m in place of 250 m, cliffs, gullies and scrub on the slopes, more haze (`com-view-of-kazerun-19`); the gates' arches in one concave sweep to the point.
- **Reviewed by:** answers findings 8 and 9 of the scoring of pass 33 (`reviews/2026-12-23-opus-scores-pass-33.md`); checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, passes 34 and 35 together / pass 33: opening view 5.5 / 5.4 ms, main gate 6.4 / 6.9, gate from the square 4.8 / 4.8, North Shohada Street 3.8 / 3.8; level.
- **Left:** the unfinished floor and scaffolding beside the Shohada mosque, loudspeakers on its minaret; cars' true shapes; the muqarnas; the ruled line of the metal-roofed lanes; the oblique opening view of `koj-3`.

## 2026-12-23: thirty-fourth pass, the grocer and the shoemaker of the 1920s
- **Added (era 1920s):** the grocer has open bins on a stepped stand, palm-leaf baskets of dates, large clay jars, sugar cones, strings of dried limes, a hanging balance and higher piles of sacks (inferred, NOTES.md#trades); the shoemaker's canvas shoes hang by the heel on strings, toes down, with the leather strip up the heel the 1920s account names (before, they floated flat in the air), and he has a block, a last, hides and rolls of canvas.
- **Reviewed by:** answers finding 2 of the scoring of pass 29 (1920s part); checked by the builder. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 in the 1920s era on a very busy machine, best of three rounds, this pass / pass 33: matted lane 7.3 / 5.6 ms, shoe lane 5.7 / 4.2, vaulted lane 4.4 / 4.0, with nearly the same triangles (1.08 / 1.07 million) and 3 to 8 more draw calls. Slower in the best rounds, but single rounds differed by up to three times: to be measured again on a quiet machine.
- **Left:** the felt workshop's rough stone room open at the back; the muqarnas' big clusters; people in cars.

## 2026-12-23: thirty-third pass, clothes that hang
- **Changed:** hung clothes (`goods/kit.js` `garment`): body and sleeves run into each other, deep folds with dark hollows, uneven lengths, turned and hung as they come; prints on cloth about half as large (`fabrics.js`); slippers with round toes and heels, more of them black, six rows to a board with gaps (after `ava-1`, `com-kazerunhistoricalbazaar`).
- **Reviewed by:** answers finding 2 of the scoring of pass 29 in part; checked by the builder. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, this pass / pass 32: opening view 5.5 / 6.5 ms, metal-roofed lane with shoe shops 5.6 / 5.8, metal-roofed lane 6.9 / 6.0, vaulted lane 5.7 / 6.0; no clear difference, the lane at (23, 31) is still over 6 ms.
- **Left:** shoes on the shelves stand in straight rows; the 1920s grocer is thin and the felt workshop needs its rough stone room open at the back; the muqarnas' big clusters; people in cars.

## 2026-12-23: thirty-second pass, the town round Shohada Square and doors and windows on the houses
- **Added:** `west-corner.js`: the net-wrapped front, the tan brick block with its arched windows and the grey-white office front that stand behind the monument in `com-shohada-square-of-kazerun-10`; `radio-mast.js`: the lattice mast above them. Order, storeys and colours from the photo, places from its bearings (NOTES.md#west-corner). `house-wall.js`: doors with step and hood, barred windows, coolers, rain pipes and a coping on the house walls that look on the car park, the Abuzar car park and the hosseiniyeh square, windows on every upper floor; which wall has which is free, as the houses are not surveyed.
- **People:** drawn with the people library of 23 Dec (new heads, hands, chadors); those who stand in twos and threes before the gates talk, some shoppers hold plastic bags, some sellers fold their arms, nobody stands within 1.6 m of the opening view.
- **Reviewed by:** answers finding 8 of the scoring of pass 29; checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU at 2560x1600 on a busy machine, best of three rounds, this pass / pass 31 with the same people library: opening view 5.8 / 5.8 ms, main gate 7.2 / 6.3, metal-roofed lane 6.4 / 5.8, Shohada Square 3.8 / 3.7, west corner 2.8 / 2.6. The gate and the lane are over 6 ms and a little slower than before; rounds differed by up to a factor of two, so the difference is not certain.
- **Left:** walls that look on alleys and gaps are still plain; the muqarnas' big clusters; clothes and rows of goods; people (shared library).

## 2026-12-23: thirty-first pass, answers to the scoring of pass 29
- **Changed:** the gates on Shohada Square: the point of the ogee now reaches the blue glass strip, the slab ends 0.6 m above it, brown and blue moulding round the arch, a shuttered shop with its awning on each blank side wall (`com-shohada-square-of-kazerun-1`, `negah-2`; finding 5). Ribs of the old vault flat bands with an edge, the white ones shallower (`ava-6`, `com-kazerun-bazaar-5`; finding 3). Wires of one to three strands with eight segments a span, tied to a hook at every rib, some slack left in loops (finding 4). Inside today's shops seven kinds of wall and light: whitewash, painted dado, slats, veneer, tiles; the tints are a free choice, not read from a photo of each shop (finding 2, in part). Car and bus glass nearly black (finding 10). Leaves of the square's trees finer; bushy orange trees, leafy from knee height, on the kerbs of North Shohada Street (finding 7). The net of the glass block one colour with folds (finding 10).
- **Changed, muqarnas** of the Shohada mosque: every cell a hollow niche between two turquoise ribs whose feet hang free, dark inside (`com-shohada-bazaar-mosque-of-kazerun-2`; finding 6, in part: the big hanging clusters are still too shallow; seen from the forecourt by day and night, not yet from close below).
- **Reviewed by:** checked by the builder against the photos named; next independent scoring after the coming passes. Codex: unavailable.
- **Frame time:** GPU at 2560×1600, least of three rounds in turns on a busy machine, new / pass 29: opening view 6.0 / 5.8, main gate 5.2 / 5.3, shoe lane 5.2 / 5.0, old vault 5.9 / 5.7, North Shohada Street 4.6 / 4.3 ms. A first version with finer leaves and wires was 0.5 to 1.9 ms slower and was thinned out before publishing. Walk check (before the thinning, which touches nothing one walks on) 764,439 / 386,504 cells; no page errors.
- **Left:** goods in straight rows, clothes stiff; people (shared library); the muqarnas' big clusters; the town round Shohada Square; doors and windows on the blank blocks.

## 2026-12-23: thirtieth pass, the fruit market's greens and wet floor, fuller shoe shops
- **Changed:** fruit market: herbs as tied bunches of leaves laid across one another instead of brick-like bars, carrots and green peppers thinner and more of them on a mound, dull stained trays on worn legs, bulbs lit by day too, water along the gutter and in the trodden places that darkens the floor and shines at a low angle, trodden leaves (`negah-1`). Shoe shops: shelves a third fuller (`com-kazerunhistoricalbazaar`, `ava-1`).
- **Reviewed by:** answers the rest of findings 3 and 7 of the scoring of pass 24 (herbs, wet floor, shoes); checked by the builder against the photos. Pass 29 was scored by an independent reviewer (`reviews/2026-12-23-opus-scores-pass-29.md`): whole 5 / 6 today, 5 / 4.5 about 1927, so realism has not risen since pass 24; its finding 9 is what this pass had begun to answer. Codex: unavailable.
- **Frame time:** GPU at 2560×1600, least of the samples, new / pass 29, on a very busy machine (load above 20): opening view 5.8 to 7.3 / 5.9 to 6.5 over six rounds taken in turns, so level within the noise but not shown to be under 6 ms; fruit market 4.0 / 3.5, shoe shops 5.2 / 5.0, metal-roofed lane 6.0 / 5.7. To be measured again when the machine is quiet. Walk check 764,527 / 386,520 cells, no page errors.
- **Left:** crates with open sides under the tables, scales and bags at the stalls, more buyers; spice shops.

## 2026-12-23: twenty-ninth pass, the metal-roofed lanes worn and sooty
- **Changed:** walls of the metal-roofed lanes: soot below the roof, streaks, plaster fallen in patches to the mud coat, grease at the height of hands and wet dirt at the foot (`negah-4`, `ava-1`); roof sheets nearly black with a few rusty ones, more gaps between them, nail holes and slits that let the sky through by day; the timberwork a lighter rust-brown than the sheets; coolers faded, partly rusted and none quite straight; name boards of very different sizes; more old wooden posts before the shops.
- **Reviewed by:** answers finding 8 of the scoring of pass 24; checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU, best of two rounds in turns, load 15 to 22, new / live: opening view 5.8 / 6.0 ms, metal-roofed lanes 6.1 / 6.1 and 5.5 / 6.2, grocer 3.8 / 3.8.
- **Left:** the writing sprayed on walls and shutters in `negah-4` is left out (telephone numbers); goods hung out over the lane; spots of sun on the floor under the slits.

## 2026-12-23: twenty-eighth pass, the gate on Shohada Square, its crowd, cars and bus
- **Changed:** the bazaar's front turns a corner on both sides of each gate, the strip of blue glass going round with it, where gaps and bare house walls had been; awnings of one faded cloth instead of a chequer; under them bare bulbs, baskets, strings of garlic and plastic things on a wire; some 60 more people in twos and threes before the main gate and a few before the other gates; the tree that stood right before the main gate moved along the pavement (`negah-2` shows none there).
  Cars: glass that mirrors sky and walls instead of black panels, bumpers moulded round the corners to the wheels, a soft squarish shadow under the car; their sun shadow was hollow and is whole now. Bus: rounded body, window panes with frames, two glazed folding doors, mirrors, wheel arches (`com-shohada-square-of-kazerun-1`, `-2`).
- **Reviewed by:** answers findings 6 (cars and bus; no seats behind the glass) and 9 (front and crowd) of the scoring of pass 24; checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU, best of two rounds in turns, load 22 to 28, new / live: opening view 6.4 / 6.5 ms, before the main gate 5.3 / 6.1, square with the bus 5.5 / 5.8, fruit market 3.1 / 3.1: no slower than the live version; the opening view measured 5.6 on a quieter machine in the pass before.
- **Left:** seats and drivers in the cars, dust on them; people sitting on motorcycles and carrying bags; metal-roofed lanes; the shrines whose place is unknown.

## 2026-12-23: twenty-seventh pass, shops packed full, the kiosk and the house by the fruit market
- **Fixed:** the outer walls of Zeytoun, Berlian's north-eastern part and the free-standing block (pass 25) and of the house beside the fruit market (pass 24) had been built inside out, so that from outside one looked through them; they face outwards now, with their windows, doors and pipes.
- **Changed:** grocer: shelves crammed with touching packets in layers up to the next board, bottles in rows, bags of rice stacked higher with brown sacks on top (`ava-1`); cloth seller: lengths hang over two rails with a folded edge instead of a saw-tooth one, bolts closer together; shop floors of worn slabs instead of the lane's small bars.
  Fruit market: the kiosk's broken front, a narrow middle standing forward under a tall pale panel and a broad shutter in each wing falling back; the house's parapet of long dark brick panels between groups of short ribs instead of balusters (`com-sang-farsh-fruit-and-vegetable-market`).
- **Reviewed by:** answers findings 3 (grocer and cloth) and 7 (house and kiosk) of the scoring of pass 24; checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU, best of two rounds in turns, load 12 to 26, new / live: opening view 5.6 / 5.8 ms, metal-roofed lane 5.6 / 5.4, grocer 3.8 / 3.9, fruit market 2.8 / 3.0: within the budget of 6 ms, and no slower than pass 26, whose own measurement had been taken on a busier machine.
- **Left:** striped sacks and seated sellers before more shops, fuller shoe shelves; herbs as thin leaves and one wet floor in the market; cars, bazaar front and its crowd, metal-roofed lanes.

## 2026-12-23: twenty-sixth pass, the vaults' ribs, two floors, and the walls and wood of the 1920s
- **Fixed:** the undersides of all vault ribs had faced the wrong way since the first version and were never drawn; one saw thin sharp edges only. Rib and pier are now one skin from crown to floor, 0.54 to 0.58 m broad with edges rounded by hand, no two quite alike (`vault.js`; `com-kazerun-bazaar-5`, `negah-6`).
- **Changed:** the white vaults' floor: 300 mm tiles scored into small bars that run along the lane, with coarse dark chips (they lay across it before); the old vault's floor: grey-brown and dull-red tiles with pale lines round eight-sided fields (`negah-6`) instead of the square's scallops; cement round the drain covers; a little more light in the old vault.
  The 1920s: wood gone grey instead of orange, walls that change between fresh lime, stained plaster and mud, tightly woven mats, square floor bricks in the telegraph station (INFERRED) and posts under its handrail, which had hung in the air.
- **Reviewed by:** answers findings 4, 5 (floor only) and 10 (in part) of the scoring of pass 24; checked by the builder against the photos. Codex: unavailable.
- **Frame time:** GPU, best of two rounds in turns, load 40 to 60, new / live: opening view 7.7 / 5.8 ms, white vault 4.4 / 3.7, old vault 6.5 / 5.8. The new version measured slower each time, but with the same number of triangles (2.18 million) and draw calls, and the rounds differ by as much among themselves: too noisy to call, to be measured again on a quiet machine. The opening view and the old vault are over the budget of 6 ms in this measurement.
- **Left:** torn posters and flaked plaster in the old vault, forked posts at stalls; findings 1 to 3 and 6 to 9.

## 2026-12-23: twenty-fifth pass, Zeytoun and the rest of Berlian
- **Added:** `mall.js`: two shopping complexes one can walk into, Zeytoun (from the alley beside Berlian) and the north-eastern part of Berlian (from Bazar-e Now), each with two corridors of shops, a panelled ceiling with tube lights and a locked glass door at the blind end; the free-standing block west of the main lane, outside only. Their outlines are from the satellite image; corridors, entrances, heights, walls and shops are INFERRED, no photo was found. Nothing on the site map is greyed any more.
- **Reviewed by:** checked by the builder from above against the satellite image, inside by day and night, on a phone. The independent review of pass 24 (`reviews/2026-12-23-opus-scores-pass-24.md`, whole 5 / 5.5 today and 5 / 4.5 for the 1920s) is in SCORES.csv; its findings are the next passes. Codex: unavailable.
- **Frame time:** GPU, best of two rounds in turns on a very busy machine, new / live: opening view 6.3 / 6.2 ms, white vault 3.6 / 3.5, metal-roofed lane 6.3 / 5.8, Bazar-e Now by the new entrance 5.1 / 4.9, inside Zeytoun 4.6 (new). The opening view and the metal-roofed lane are just over the budget of 6 ms in this measurement.
- **Left:** two shrines whose place is not known, the inside of the Haj Taj mosque and of the Mir Abdollah shrine; the review's findings.

## 2026-12-23: twenty-fourth pass, true shapes on North Shohada Street and the fruit market inside
- **Changed:** the corner building: two flat wings with a hollow bay between them, folded back below and spanned by the curved top storey, sign box, recessed shutters, the metal band following every bend (it was one even curve 51 m long, which was wrong). The glass block: its real outline, two volumes with an open slot, the blunt white corner, torn net. Orange trees taller and closer. Black posts with chains on the island.
  Fruit market: dark underside of the roof, wet brick floor with a gutter, trays on thin legs heaped with cabbages, carrots, peppers, herbs and oranges, sellers' booths with cream tiles and teal posts. New: the house with a balustrade beside it, which stands in the photo and was missing.
- **Reviewed by:** answers findings 3 (in part), 6 and 8 of the scoring of pass 22; checked by the builder against the photos and the satellite image. Codex: unavailable.
- **Frame time:** not worse than the live version within the noise of a busy machine. GPU, best of two rounds in turns, load 20 to 30, new / live: opening view 7.0 / 8.9 ms, North Shohada Street 4.8 / 5.8, fruit market 3.2 / 4.5, square 7.9 / 6.8; medians 7.3 to 15.3 / 11.1 to 18.6. The opening view and the square are over the budget of 6 ms in this measurement. The opening view draws 2.12 million triangles, 0.14 million more than before.
- **Left:** both buildings and the house outside only; the lower part west of the corner building INFERRED; Zeytoun, the north-eastern part of Berlian, the free-standing block, two shrines; people (shared library), cars, blank town walls.

## 2026-12-23: twenty-third pass, the mosque's muqarnas and the telegraph station
- **Changed:** muqarnas of the Shohada mosque built anew after its two photos: rows of navy panels that curl forward to a point, white kites on their shoulders, clusters hanging from points, three deep hollows, a lobed crown. The ceiling beams behind the lattice windows are paler (they read as dark specks).
  1920s: the two-storey telegraph station near the caravanserai, which the written account names and the scene lacked: arched galleries, office with its instruments, stair, the operator's room, the line over the roofs. Both storeys can be walked (a grid of its own for the upper one). Plan, rooms and exact place INFERRED.
- **Reviewed by:** an independent Opus worker scored pass 22 (reviews/2026-12-23-opus-scores-pass-22.md, SCORES.csv: whole today 5 / 5.5, 1920s 5 / 4.5); this pass answers its finding 4 in part (the lettered bands still repeat) and the telegraph station of finding 10. Codex: unavailable.
- **Frame time:** as before. GPU, best of two rounds in turns with the live version, load 30 to 50, new / live: opening view 5.3 / 5.5 ms, the mosque 3.2 / 3.4 and 3.3 / 3.3; medians 3.9 to 8.2 / 3.6 to 8.4. The 1920s square was not measured beside the live version.
- **Left:** near the crown the muqarnas still reads a little like a fan; the bands; the true shapes of the corner building and the glass block, trees, fruit market, people (shared library), blank town walls; Zeytoun, the north-eastern part of Berlian, the free-standing block, two shrines.

## 2026-12-23: twenty-second pass, cars, clothes, shoes and worn lanes
- **Changed:** three car bodies (square saloon, short one, longer rounder one) with rimmed lamps, bowls and indicators. Clothes in the colours of the photos (black, denim, grey, pale pink), fuller, on dummies too; five kinds of shoe, some pairs askew, gaps on the shelves.
  Metal-roofed lanes: pipes, meters, bundles of cable, hanging bulbs, rope-bound posts and water stains under the coolers (`wear.js`), three kinds of cooler, doors and wall tops of uneven height, paler plaster. Kinds of fittings after `negah-4` and `ava-7`; where each one hangs is INFERRED.
- **Tried and dropped:** not drawing the lanes behind walls: 10 % fewer triangles on average, but visible things went missing in several lanes.
- **Reviewed by:** the builder, against the photos; the next independent scoring follows. Codex: unavailable.
- **Frame time:** still over the budget, and the opening view and the spice lane a little heavier (2 to 5 % more triangles). GPU, best of two rounds in turns with the version of pass 20, machine load about 20, new / pass 20: opening view 5.9 / 5.1 ms, spice lane 6.3 / 5.5, first passage 6.1 / 5.8, square 4.6 / 6.0, North Shohada Street 3.5 / 4.6; medians 3.9 to 14.2 / 7.1 to 11.8.
- **Left:** muqarnas and bands of the Shohada mosque, people (shared library, reported), lighter lanes, the balustraded building behind the fruit market; Zeytoun, the north-eastern part of Berlian, the free-standing block, two shrines.

## 2026-12-23: twenty-first pass, after the independent scores of pass 20
- **Changed:** fruit market: the canopies' posts stand under the canopies (a bug had put them before the kiosk), tables heaped with herbs, cabbages and fruit, bulbs, sellers and buyers, quieter crates. North Shohada Street: the corner building follows one smooth
  curve and rounds into the alley beside it, broad sliding windows with blinds, slabs of uneven colour, a band that hangs 1.5 m out; the alley between it and the glass block (seen on the satellite image, missed before); hoarding, catch-roof and torn net at the glass
  block instead of shops; the concrete frame and the lattice mast behind. White vaults: a pointed section with nearly straight flanks. Front on the square: nearly unbroken boards, rust stains, people along the whole pavement.
- **Reviewed by:** an independent Opus worker scored pass 20 (reviews/2026-12-23-opus-scores-pass-20.md, SCORES.csv); this pass answers its findings 1, 4, 5, 9 and 10. Its finding that the houses before the glass block were invented was checked on the image and the photos. Codex: unavailable.
- **Frame time:** no clear change, still over the budget; measured in turns with the live version on a machine with a load of 20, best of two rounds, new / live: opening view 5.6 / 6.9 ms, spice lane 6.2 / 5.5, first passage 8.7 / 7.3, square 4.6 / 4.8, North Shohada Street 3.6 / 3.7; medians 6.6 to 11.3 / 6.2 to 11.8.
- **Left:** people (shared library, reported), a second car, clothes and shoes, metal-roofed lanes, muqarnas, the balustraded building behind the fruit market; Zeytoun, the north-eastern part of Berlian, the free-standing block, two shrines.

## 2026-12-23: twentieth pass, passages and the Berlian halls
- **Changed:** three roofed passages between the western and the main lane, with their shops; the Berlian complex with its two skylit halls, gallery, stair and shops, and the passage that leads to it from Bazar-e Now and on to the middle alley; the metal
  roofs are pale from above, as on the satellite image. Outlines from the image; insides, doors and the use as passages INFERRED (NOTES.md).
- **Reviewed by:** the builder, against the image; the next independent scoring follows. Codex: unavailable.
- **Frame time:** over the budget as measured, on a machine with a load of 12 and without the live version beside it. GPU best / median: opening view 6.9 / 12, spice lane 7.1 / 12, new passage 7.9 / 12, Berlian 5.5 / 9.6, square 6.0 / 10. Trees far off and outside the picture are no longer drawn, which brings the opening view back to the triangles it had before (1.89 million). To be measured again on a quiet machine, and the passages made lighter.
- **Left:** Zeytoun, the north-eastern part of Berlian, the free-standing block, two shrines; photos of any of them.

## 2026-12-23: nineteenth pass, the start of North Shohada Street
- **Changed:** after three photos of 2023 and the satellite image: the corner building with its bent front and forecourt, the glass block in scaffolding, the low shops before it, two planted triangles, orange trees on both kerbs, poles, cables, strings of
  bulbs, the snack stand, dense traffic. The street bends as it really does and the square's north edge follows the houses; an invented row of shops that stood there is gone. The roof of the cars closes on the cabin.
- **Reviewed by:** the builder, against the photos and the image; the next independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median, one round on a busy machine, without the live version beside it: the new street 3.5 / 5.3 and 4.1 / 4.5 ms, square 4.9 / 8.6, opening view 6.8 / 11.4, spice lane 6.8 / 11.9 (5.4 / 7.3 and 5.4 / 7.4 the round before; they draw some 8 % more triangles now).
- **Left:** both buildings are closed (outside only); people on the pavements; the two shopping complexes, the unnamed block and roofs, two shrines.

## 2026-12-23: eighteenth pass, real shapes are crooked
- **Changed:** every lane, alley and square laid over the satellite image again. Mended: the Sang-farsh market (its front 31 degrees askew, the hall narrower at the back, the small nose of its roof, the slanting edge of the canopies, the second and third
  gable where they stand), the coppersmiths' square (no longer a rectangle), the alley north of it (an S-bend that had been drawn straight, and its way on to the north), the end of the southern lane, the edge of Shohada Square at the market.
- **Reviewed by:** the builder, against the image; the next independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median of two alternating rounds with the live version on a busy machine: spice lane 5.4 / 7.4 ms (live 5.6 / 8.0), seminary lane 3.7 / 4.7 (4.2 / 6.0), street front 4.9 / 5.5 (4.8 / 6.3), opening view 5.4 / 7.3 (5.4 / 7.2; its second round read 8.0, live's first 7.5); mosque 3.6, hosseiniyeh 4.3, its square 3.1. Medians still pass 6 ms.
- **Left:** houses between the lanes are still plain boxes set along the ways, not traced one by one; the lane east of the square does not show on the image.

## 2026-12-23: seventeenth pass, what was missing
- **Changed:** the place checked against the satellite image, OpenStreetMap and local pages, and against its own earlier versions (nothing lost). Everything missing is on the site map now, greyed; parts built only in part say so in their names.
  Built: the Bazaar Mosque north-east of the coppersmiths' square, outside and inside (dome on arches, qibla niche, pulpit, carpets, lamps), and the large hall beside it from outside; the hosseiniyeh of the bazaar with its yard, outside and inside, and the
  square before it with five broad trees and parked cars; the Abuzar car park with its rows of cars. All parked cars are now drawn by instances in three grades and the streets cut into tiles,
  which halves what is drawn. Places and outlines are from the image, all else INFERRED.
- **Reviewed by:** the builder; the next independent scoring follows. Codex: unavailable.
- **Frame time:** measured together with the eighteenth pass, above.
- **Left:** two shopping complexes, the unnamed block and roofs, two shrines; a photo of the Bazaar Mosque.

## 2026-12-23: sixteenth pass, the reviewer's list of pass 15
- **Changed:** cars with a rounded cabin, bowed ends and glass set in rubber; the floor of the white vault in running maroon and cream columns that swell and pinch, as in `com-kazerunhistoricalbazaar`; smoother vaults with rounded rib
  edges; a round stove pipe; fewer stains and patches on the old plaster, lighter first bays in the old mouth; half of the shopkeepers seated (stools today, cross-legged in the 1920s), more black chadors; seminary brick at about 200 x 56 mm
  with flat joints; stuffed cushions in its hall; corner shade that fades without steps; a brick gate frame, benches and rain spouts on the 1920s mosque (INFERRED, like the building).
- **Reviewed by:** an independent claude-opus-5-6 worker scored pass 15 part by part (`reviews/2026-12-23-opus-scores-pass-15.md`, `SCORES.csv`); this pass answers it and has not been scored yet.
- **Frame time:** measured together with the eighteenth pass, above.
- **Left:** the muqarnas (straight ridges instead of hanging clusters), fuller shops, coolers and bays that differ in the metal lanes, the street's crowd and bus, tree forms, blank walls of the halls, people (shared library).

## 2026-12-23: fifteenth pass, the white vault in use
- **Changed:** the white vault of the main lane as `com-kazerunhistoricalbazaar` shows such a lane at work: the yellow board of welcome (its words read off the photo), dresses hung before the piers, wall clocks, blank boards, a stove pipe,
  suitcases, a motorcycle, maroon and cream tiles in waving columns, most shops open; a soft dark under every shelf; daylight under the roofs less yellow; walkers no longer pass through one another or through those who stand.
- **Reviewed by:** the builder; the next independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median: white vault 4.5 / 6.6 and 5.2 / 9.1 ms, spice lane 5.7 / 7.5, opening view 5.3 / 6.5.
- **Left:** people (shared library), rounder cars, the phone's opening view, seminary hall and prayer hall without photos, visible lamps at the mosque by night.

## 2026-12-23: fourteenth pass, the opening view and the street
- **Changed:** the opening view from nearer the mouth, as `koj-3` and `ava-6` were taken; the closed shop and its broken pier right of the mouth stand forward at an angle (read off the photos, about 24 degrees), the pots, cartons and burners crowded
  before them; pack donkeys and camels in the 1920s, in the caravanserai's court, before the coffee-shop and by the coppersmiths' mouth, with straw and dung (their number and places inferred; the animals are those of the Bishapur scene);
  more taxis with their checked band, motorcycles at the kerb, more people before the gates; small trees with fine leaves in clumps.
- **Reviewed by:** the builder, against the findings of the scoring of the twelfth pass; the next independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median on a busy machine: opening view 5.8 / 7.9, spice lane 5.4 / 7.5, street 6.0 / 9.7, caravanserai 3.0 / 4.5.
- **Left:** people (shared library), rounder cars, the phone's opening view shows little of the wares, fuller shelves, visible lamps at the mosque by night.

## 2026-12-23: thirteenth pass, after the second part-by-part scores
- **Changed:** the rough timber roof of `negah-4` (crooked poles, close battens, patched sheet, stumps of the lost vault) over the lane by the Abafath shrine, by inference; true hollow niches with white kites in the mosque's muqarnas; whiter shop
  light that thins towards the floor; cloth, signs and plastics a quarter less bright; clothes without gaps at the sleeves; drums heaped with grain; more people before the gates; cars before the fruit market; dado, zigzag, puddles and
  light under the glass eyes in the 1920s bath (inferred); stone walls with uneven mortar and dirt at the foot; no daylight through the closed wooden shutters.
- **Reviewed by:** an independent scoring of the twelfth pass (`reviews/2026-12-23-opus-scores-pass-12.md`, SCORES.csv), whose findings this pass takes up; the pass itself by the builder. Codex: unavailable.
- **Frame time:** GPU best / median: timber lane 4.3 / 4.8 ms, spice lane 5.5 / 6.2, front 4.9 / 8.2, mosque 3.8 / 4.4, 1920s bath 3.1 / 7.4.
- **Left:** people (shared library), square and street still too empty, animals and loads in the 1920s, a flat opening view, small trees, rounder cars.

## 2026-12-23: twelfth pass
- **Changed:** the seminary in yellow brick with framed windows, curtains, panelled doors, plinth, coping, pipes and rose beds (still inferred); the 1920s mosque with four arches under its dome, shelf niches, a moulded niche towards the
  qibla, a stepped pulpit and rugs (inferred); rusty irons and paler paving in the white vault, after `com-kazerun-bazaar-5`; the Shohada mosque's night light thins out upwards.
- **Reviewed by:** the builder; an independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median: white vault 4.1 / 5.6 ms, seminary court 3.0 / 3.3, 1920s mosque 3.4 / 8.1.
- **Left:** people (shared library), rounder cars, seminary rooms, lettering that cannot be read, the town's 2 % slope.

## 2026-12-23: eleventh pass, the front on the square
- **Changed:** the monument rebuilt after its photo (three unequal slabs with half-round openings, a broad ribbon ending in a flame); the mosque's muqarnas as hanging clusters of ribbed facets; the bazaar's front in one cream render
  with peaked blue mouldings, rust-red awnings, wordless pictures on the roof boards, steel frames over the gates; stalls with parasols, sellers and buyers before the gates; a queue of taxis; drums of herbs, sacks, suitcases, cartons and
  rails of dresses put out in the lanes; trees without dark balls in the crown; two builds of each figure; walkers step round the visitor.
- **Reviewed by:** the builder, against the findings of the independent review of the ninth pass; the next independent scoring follows. Codex: unavailable.
- **Frame time:** GPU best / median: grocers' lane 5.6 / 6.6 ms, front with the stalls 4.8 / 5.4, monument 3.7 / 8.4, mosque 3.8 / 4.2.
- **Left:** faces, collars and chador folds of the people (shared library), rounder cars, lettering that cannot be read, night floodlights with fall-off, 1920s mosque details, seminary rooms.

## 2026-12-23: tenth pass, after the first part-by-part scores
- **Changed:** the felt workshop as `ava-4` and `koj-4` show it (round and square felts with toothed edges, rugs laid out in dyed wool on a striped sheet); spun metal with its own reflections, by day and under lamps;
  bolts of cloth with one pattern each and a rolled end; goods on shelves no longer in ruled rows; plaster with fewer, larger losses and few cracks; the old vaults dark in their depth, as in `koj-3`;
  rubble limestone in rough courses, beaten earth without flecks, smooth lime plaster in the 1920s bath and mosque; bedding rolls and a hollow trough in the caravanserai; the gap under the mosque's ceiling closed.
- **Reviewed by:** an independent Opus 5.6 review of the ninth pass, scored part by part (`reviews/2026-12-23-opus-scores.md`, `SCORES.csv`; whole: today 5 / 5.5, 1920s 5 / 4.5); this pass checked by the builder. Codex: unavailable.
- **Frame time:** GPU best / median: opening view 4.3 / 8.7 ms, felt workshop 4.4 / 6.5, 1920s square 3.9 / 4.5, bath 3.3 / 4.3.
- **Left:** muqarnas in deep clusters, the monument's ribbon and flame, awnings and stalls before the bazaar, more goods in the lanes, people (shared library), night lighting of the mosque.

## 2026-12-23: ninth pass, the seminary's hall, a tiled mihrab
- **Added:** the hall under the seminary's dome, open from the court and on the map (inside inferred, NOTES.md); a mihrab of painted tile in the Shohada mosque's prayer hall (scrolls, no lettering, inferred);
  soft shade in the corners and under the columns of both; garments cut finer.
- **Reviewed by:** the builder only, day and night, desktop and phone, walking test in both eras; an independent scoring review follows. Codex: unavailable.
- **Frame time:** GPU at best 4.4 ms in the opening view, 5.1 ms in the new hall, 3.9 ms in the prayer hall (medians 8 to 10.7 ms on a heavily loaded machine).
- **Left:** the seminary's rooms; animals in the caravanserai; the Haj Taj mosque's inside.

## 2026-12-23: eighth pass, the review's findings; the caravanserai and mosque of the 1920s
- **Fixed after the review:** the garden can be walked in and is on the map; the monument's steps are about 3.9 m in radius (were 6.3), estimated from the photo; thinner, closer light strings;
  kerb of upright tiles, wall of slabs; tree crowns of leafy twigs; transformers between pairs of poles; a raised pavement; car paint without stains, cars with a floor; goods kept off the next shop's pier;
  counters stop the visitor; dried herbs and jars; the prayer hall's floor without a gap; lime plaster and dressed stone in the 1920s in place of one rubble sheet; darker copper; README and NOTES corrected.
- **Added (inferred, NOTES.md):** the caravanserai's sixteen furnished rooms, gate, well and coffee-shop with samovars, water pipes and guests; the 1920s mosque's prayer room, and the mosque turned to the qibla.
- **Reviewed by:** an independent Opus 5.6 review of passes five to seven, 6 / 10 (`reviews/2026-12-23-opus-pass7.md`); this pass by the builder only. Codex: unavailable.
- **Frame time:** GPU at best 3.8 ms in the opening view, 3.5 ms in Shohada Square, 5.1 ms in the shoe shops' lane (machine heavily loaded); the 1920s not measured again.
- **Left:** garments' hems seen close; a drawn mihrab for the prayer hall; animals in the court; a way up to the raised round is its lawn side only.

## 2026-12-23: seventh pass, the 1920s from inside
- **Added:** the bath can be entered: vestibule, cold hall with benches, mats, clothes and a pool, bent passage, hot hall with a warm slab, basins and a tank, all
  under small domes with glass eyes. The writer of the 1920s gives only the rows of domes on the roof; **everything inside is inferred**.
- **Changed:** the open shops of the 1920s can be walked into (381 of 590 fronts; before, 1). No shopkeeper of the 1920s holds a telephone any more.
- **Changed:** goods from 9 m on are drawn with half the facets; the first switch between the eras stops for 0.14 to 0.30 s in the standard check (0.8 s before).
- **Reviewed by:** builder only. Codex: unavailable.
- **Frame time:** GPU at best 4.3 ms in the opening view, 5.9 ms in the shoe shops' lane, 6.9 ms in the bath, 6.4 ms in the 1920s square (machine loaded).
- **Left:** the bath is over the 6 ms budget; caravanserai rooms are empty; the site map does not tell the eras apart, so the bath is not on it.

## 2026-12-23: sixth pass, the goods seen close
- **Changed:** rice in bulging bags, each kind in its own pile; spices, pulses and dried herbs as real grains in drums, sacks and trays; counters with open trays and a
  scale; clothes with shoulders, necks, sleeves and folds; slippers with footbed and straps on the white boards; handled paint and plastic lightly scuffed.
- **Changed, inferred:** the goldsmiths have lit windows with necklaces on busts, bangles on rolls and trays of rings (no photo of these shops was found).
- **Reviewed by:** builder only, against `ava-1`. Codex: unavailable.
- **Frame time:** GPU at best 5.4 ms in the shoe shops' lane, the heaviest spot (median 8.7-10.9 ms, machine loaded).
- **Left:** goods of the coppersmiths and the felt makers seen close; the market's stalls.

## 2026-12-23: fifth pass, the garden of Shohada Square and the mosque's court and hall
- **Added:** the garden (`garden.js`): stone wall set back behind the painted kerb, lawn, stone walks, plots, benches, strings of lamps from the monument, the green
  island with lantern and chained bollards; bus shelters, power poles with transformers, a town bus (`square-street.js`); a broad evergreen tree (`broad-tree.js`).
- **Added, inferred:** the prayer hall of the Shohada mosque (`mosque-hall.js`), walk in; it has its own place on the site map.
- **Corrected:** the mosque's court is open and deeper and holds a round basin (satellite image). Before, the hall was a closed dark wall.
- **Changed:** the cars have rounded bodies, set-in glass and real wheels; triangles in the meshes are shaded rightly (wheels were black).
- **Reviewed by:** builder only, against the photos and the satellite image. Codex: unavailable.
- **Left:** wear on the goods; the species of the square's trees; the insides of the seminary, the shrine and the Haj Taj mosque; the lettering of the mosque.

## 2026-12-22: ready for switching eras without a stop
- **Changed:** the build runs in steps (`steps()` in `kazerun-bazaar.js`, `matsBySteps()` in `mats.js`); each era has its own lamp state, so both can be alive at once; the drawn
  sheets are shared by the eras. Nothing looks different.
- **Reviewed by:** builder only: pictures day and night, both eras; `tools/check-era-switch.mjs`.
- **Done since:** the engine takes the steps. `tools/check-era-switch.mjs`, 23 Dec, on a busy machine: longest stop 0.8 s at the first switch, 0.05 to 0.5 s after it (1.2 to 2.4 s before).

## 2026-12-22: fourth pass, Shohada Square set right, three neighbours
- **Corrected:** the Shohada mosque stood about 30 m too far north and turned wrongly; it, the round island, the garden north of it, the edge of the square and the
  two streets to the west now follow the satellite image.
- **Added:** the Sang-farsh fruit and vegetable market (walk in), the shrine of Sayyed Mir Abdollah (outside), the seminary (court; elevations inferred), the lanes to them;
  all three on the site map.
- **Reviewed by:** an independent Opus 5.6 review (`reviews/2026-12-22-opus-pass4.md`), 5.5/10 before the fixes below. Codex: unavailable.
- **Fixed after it:** the seminary's dome stands on its wing, no slit in the gateway, doors, shrubs and lit windows; fruit lit at night and about a fifth of the triangles; the red board fills the
  gable; the shop behind it with a shutter per bay; the third gable and longer canopies; light blue ribbed roofs; the drum whitewashed; calmer brick; trees in the square's garden;
  the market's true outline on the map.
- **Left:** benches and paths in the garden; the Abafath and Shah Hamzeh shrines (no evidence of their form); the insides of the new shrine and the seminary; real wear on the goods; the lettering of the mosque.

## 2026-12-22: third pass, the lanes and the shops
- **Changed:** metal-roofed lanes darker, with rusted trusses, rafters and purlins, chinks of light, stumps of the old vaults, stained and patched
  walls, coolers and worn slabs; the whitewashed vaults with deep ribs, domed webs and round light holes; shops filled: patterned clothes and cloth, goods
  hung up the piers, shoe boards, bales, drums, garlic, strung kettles, cartons up to the ceiling.
- **Reviewed by:** builder only, against `ava-1`, `negah-4` and `com-kazerun-bazaar-1` to `-5`; the independent review follows. Codex: unavailable.
- **Left:** the shrines and the seminary; real wear on the goods; the lettering of the mosque.

## 2026-12-22: the era switch
- **Changed:** the old state is labelled «حدود ۱۹۲۷» / c. 1927 on the switch, not «کامل» / Complete.
- **Left:** as below.

## 2026-12-22: second pass, the Shohada mosque
- **Changed:** the mosque on the west side of Shohada Square built from its three photos: tiled portal with its muqarnas hood, wings with lattice
  windows, turquoise doors, brick gallery, court, the unfinished minarets; open to walk into as far as the court; on the site map. The sheets of
  tile are painted when the visitor first comes near.
- **Reviewed by:** an independent Opus 5.6 review (`reviews/2026-12-22-opus-pass2.md`), 5.5/10 before the fixes below. Codex: unavailable.
- **Fixed after it:** muqarnas with hanging clusters and three recesses, clean corners; a connected lattice; deeper cobalt, larger scrolls, a finer star
  net; paving, bench and trees before the mosque; lamps that fall off up its face; real goods to 46 m in the lane seen through the mouth, so no plain blocks at the end of the lane;
  satin metal; the square's tiles redrawn as lobed diagonals; no blue trousers in the 1920s; map height; notes on what is inferred.
- **Left from it:** denser goods, rough timber and larger pavers in the metal-roofed lanes; thicker ribs and rounder light holes in the whitewashed vaults;
  stronger shop light on the ground at night; the lettering (unconfirmed); the prayer hall; the muqarnas is still simpler than the real one.

## 2026-12-22: second pass, the opening view
- **Changed:** checked against `koj-3` and `ava-6`: one great pan on a hook in place of the discs hung on the walls; walls with cracks, cement
  repairs, a dirt line, an uneven top, cables, a downpipe and a meter box; the crusted pier right of the shutter; the square's shops half dark
  by day with steel racks, kettles, sieves, stools; drawn cartons and packets (no lettering) in place of plain boxes; skirts on the burners and
  a barrow; spun, dulled metal; worn, patched, dusty paving; no sign boards on the square (the photos show none), framed and faded elsewhere.
- **Reviewed by:** the orchestrator's findings on the live first version.
- **Left:** see README, Known gaps.

## 2026-12-22: first version
- **Changed:** the whole bazaar at its plan from the satellite image: vaulted, metal-roofed and board-roofed lanes, about 620 shops with
  the goods of their trades, the coppersmiths' and dyers' squares, Shohada Square and the streets, houses round them, people, day and night,
  the site map; a second era, about 1927, from one traveller's account, largely inferred (see README, Eras).
- **Reviewed by:** an Opus 5.6 worker that did not build it (`reviews/2026-12-22-opus.md`). Codex: unavailable (usage limit).
  Score 5/10; after it: plaster with its own, unrepeated losses, taller vaults with deep ribs, maroon and cream waves on the floor,
  darker brushed metal, contact shadows, shop light on the paving, 1920s dress, a new monument and bazaar front on Shohada Square, the
  listed bugs and facts. Not yet done from it: denser goods and a timber-roofed variant.
- **Left:** see README, Known gaps.

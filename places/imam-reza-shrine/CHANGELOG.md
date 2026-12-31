# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.
Times are from the build logs in `briefs/`; which pass went into which commit is inferred from the commit times and
the files each commit adds. The scene had no uncommitted changes when this folder was made.

## 2026-12-31 05:40: the dear tiles are painted by workers on phones
- **Why:** the page itself drew the shrine's tile sheets while it was built, an estimated 6.5 s on a phone through `painter()` alone, and the phone's other cores stood idle.
- **Changed:** one line in `paint.js`: `painter()` and `normalCanvas()` go through `given()` (`src/painted.js`). On phones 20 drawings (28 calls, 52 sheets: the arcade, the gold iwan, the courts' iwans and bays) come from workers that carry out orders written down at home (679 KB); all others, and computers, draw as before. The first picture's shaders are asked for as the page opens (all scenes).
- **Tried and dropped:** see `docs/CHANGELOG.md` of the same day.
- **Sources:** none new, not searched (speed only)
- **Checked:** phone emulated, page slowed 4 times: the scene stands after 16.4 instead of 27.8 s, both changes together (medians of two). Seven spots, phone size, day and night: mean difference 0 to 1.1 of 255; the most different places enlarged: the same tiles.
- **Reviewed by:** none
- **Left:** not on a real phone. When a drawing here changes, `publish-part.sh` writes the orders anew (a few minutes); until then phones draw.

## 2026-12-27: the far courts are no longer drawn behind the walls
- **Changed:** when explore mode asked for the floors (on entering, and every 2 s after) every court and hall was shown and drawn for one picture, though walls hide them. Now they are shown for the asking alone (`showsAll: true` in `explore`, `src/explore.js`).
- **Measured** (phone emulated): after the first step into the Enghelab court 286 MB of sheets on the card instead of 509; 747 MB (counted before they are made small) are no longer sent there.
- **Checked:** Razavi, Goharshad and the tomb chamber, day and night on the phone, Razavi on the computer too, live against new: the same but for people and birds. Nothing new was built, so no review.
- **Left:** a jump to a far court flies over the others and still brings all their sheets (most at once 746 MB, limit 256). Letting them go again was not done: from the air, and in a jump, all courts are in the picture within a second, and nothing proves that they would be back in time.

## 2026-12-26: same shaders asked for once
Five shaders of the gold and the fronts had the text of another and only a name of their own: one key for one text now, 77 to 72 at the opening on a phone view. Every surface's shader text is the same as before; pictures equal within the noise. No look was changed, no review needed.

## 2026-12-26: sheets of numbers in half or a quarter of the memory
- **Changed:** glow, roughness and relief stood in pictures of four channels of which one or two are read; now only those are kept (`RedFormat`, `RGFormat`). Textures on the emulated phone 909 to 570 MB, at most 1008 to 700.
- **Checked:** the same views of both versions point by point, phone by day and desktop by night, six each: equal but for birds. Nothing new was built, so no review.
- **Left:** still far over 256 MB: the painted fronts, each a sheet of its own.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 13.5 to 1.3 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-25: rooms keep their own light
- The halls round the tomb, worked out from the plan's walls and doors; before sunset silver and marble turned orange, in the blue hour the people turned blue. The rooms and their openings: `rooms.js` in the scene's folder, used by the shared sky (`src/lib/sky/rooms.js`).
- Reviewed by: two blind Opus 5.6 judges, live beside new (light and colour only); the new one better in every pair, a court unchanged.
- Checked: noon, sun 3 degrees up, blue hour, night, inside, from the court and from the air; phone size; no console errors.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`). Before, it followed the drawn sun, which is turned into the picture: it stood in the south-south-west all morning.
- Baked and left: the small mirror pictures in the gold (their sun stands still).
- Checked: eight hours from sunrise to 22:00 beside the live version, on foot in the court, phone, the clock dragged through the day; no console errors.

## 2026-12-22: pass 16
- **Changed, from the Opus review of pass 14:** the stalactite half-domes of the Abbasi, Goharshad, Azadi and Razavi
  iwans are rings of tiled niches that lean in and close on a ribbed fan, instead of straight shelves under a flat slab
  (`kit/stalactite-hood.js`; photo holy-shrine-of-imam-reza-mashad); the Abbasi spandrels are cobalt and ochre on a pale
  ground (same photo); the Imam Khomeini hall's roof has its low eight-sided cream tents with small dark lights between
  them (satellite); the newer courts' paving no longer turns white against the sun from the air.
- **Checked, not changed:** the review took the small turquoise dome between the Quds and Razavi courts for a second
  copy of the Goharshad dome. The satellite image shows both; the dome in photo qud3 is Goharshad's, seen over the Quds
  court's north iwan (`PLAN.md#photo-details`).
- **Reviewed by:** Opus (`reviews/2026-12-22-whole-pass14-opus.md`), before these changes. Codex: unavailable (its usage
  limit is reached until 28 December); the next pass tries again.
- **Left, from that review:** tile fields need larger panels and calmer distance; night fronts want light from the
  parapets; the Azadi gold needs sheet-by-sheet variation; roofs outside the tomb's need more materials and plant; the
  golden minaret's height against photo c7; the chador cloth of near figures; mirror walls need framed panels.

## 2026-12-22: pass 15
- **Changed, from the reviews of pass 12:** the Imam Khomeini hall has its own great chandeliers, all of glass: a lit
  basin of bead chains in three steps and three tiers of arms with candle dishes (`kit/crystal-chandelier.js`, cei2);
  the tiled halls' vaults, ribs and panels carry real scrollwork on ochre and cobalt grounds instead of a grid of
  rosettes, and so do the kites of their domes (`kit/mosaic.js`, cei4); the mirror vaults reflect a paler, greyer hall;
  the Jomhouri fountain's flowers stand in fan-shaped stands of upright slats (jom0).
- **Reviewed by:** the session, against the photos. Codex: unavailable (its usage limit is reached until 28 December);
  the next pass tries again.
- **Left:** the tiled vaults' facets are still painted, not folded; the Jomhouri rugs; relief on the zarih; the gold
  vault's ribs.

## 2026-12-22: pass 14
- **Changed, from the reviews of pass 12:** the iwans' spandrels carry arabesque scrolls, mirrored about the arch and
  different from iwan to iwan, instead of a grid of rosettes (`kit/scrolls.js`; photos emam-reza-2020, jom6, qud3); the
  Azadi gold iwan has one arched panel each side of its door with a square of flowers over it, wider side panels, a white
  scroll band and a larger roundel (emam-reza-2020); the Goharshad dome's outline is read off photo air5: fuller
  shoulders, a short point; the outer brick walls are calmer.
- **Night:** the walls' light falls off with height and differs from bay to bay, the sky fill is weaker, the paving has
  uneven pools of light, the turquoise domes are darker (c5, qud1, the 2022 night photo).
- **Reviewed by:** Codex and Opus (the two `2026-12-22-whole-pass12` files), before these changes.
- **Left:** tiled vaults look flat; the Khomeini hall's gold facets and tiered chandeliers; the Jomhouri flower stands
  and rugs; the ribs of the gold vault are lighter and thinner than in the photo; relief on the zarih.

## 2026-12-22: pass 13
- **Changed, from the two reviews of pass 12:** the halls' mirror work is written anew: ordered square glass pyramids
  that reflect the red floor, the walls and the ten nearest chandeliers (`kit/aine.js`, photo cei1); the Jomhouri
  minarets have their own part, with the angular interlace, blue band, gilt pendants, open gallery and plain upper shaft
  of photos jom0 and jom6 (`kit/jomhouri-minaret.js`; the letters in jom6 are not confirmed, so the interlace is only a
  pattern); the Razavi courtyard's lamp posts are slim, with straight rising arms and flat heads (2020 photo); the outer
  and service walls are plain brick, without lattice tile (qud3); the Quds pavilion's cornice, imposts and step are
  slimmer.
- **Faster from the air:** meshes too small to see are left out above 40 m (`kit/far-cull.js`): about 17 to 10 ms at
  2560x1600.
- **Reviewed by:** Codex (`reviews/2026-12-22-whole-pass12-codex.md`) and Opus (`reviews/2026-12-22-whole-pass12-opus.md`),
  before these changes.
- **Left, from those reviews:** the Azadi door has two gilded panels beside it, not four; tiled vaults look flat;
  spandrels repeat rosettes where the photos show arabesque scrolls; the Goharshad dome is too conical; night light is
  even outside the first court; the Khomeini hall's gold facets and tiered chandeliers; the Jomhouri flower stands and
  rugs; relief on the zarih.

## 2026-12-22: pass 12 (short)
- **Changed, from the Codex review of pass 10:** the city's nearer roofs carry set-back storeys, stair heads, tanks and
  sheds, and its walls are paler (air5); the halls' mirror work is duller far off and silvery round the lamps (cei1).
- **Reviewed by:** the session, against the photos; Codex reviews this version at the start of the next pass.
- **Left:** what pass 11 left; the mirror work still shows fine bright lines close up; the air views are still over the
  frame budget (about 11 to 13 ms at 1280x800 in the test browser).

## 2026-12-22: pass 11 (short)
- **Changed, from the Codex reviews of passes 9 and 10:** the golden minaret's gallery is open between its posts, with a
  lattice core, a ribbed teal ceiling and a fringe of drops (c1, c7); the Azadi gold iwan has four graduated niches up
  each side, and its half-vault chased scrolls and finer rosettes (emam-reza-2020); deeper shade between the tiers of
  the other iwans' stalactites; the Jomhouri fountain's pool pale green and rippled, its bell jets clear sheets, its
  tall jet narrower (jom0).
- **Checked, not changed:** Codex asks again for a more pointed gold dome; its profile is measured on c2 and already
  a little more pointed than that photo gives.
- **Reviewed by:** Codex (`reviews/2026-12-22-whole-pass10-codex.md`), before these changes.
- **Left, from that review:** mirror work still reads as wallpaper in the great halls; tile fields repeat; night light
  too even; roofs and city too regular from the air (and that view is still over the frame budget); seams and veins on
  the Quds pavilion; more relief on the zarih.

## 2026-12-22: pass 10 (short)
- **Changed, from the Codex review of pass 9:** the tiled iwans' rear walls are no longer small arcades: a dado, panels
  round rosettes, a framed door, a band, and an upper storey that differs from court to court (`kit/recess.js`); the
  Azadi gold iwan's door is square-headed; the gold dome's crown a little straighter and more pointed; the mirror work
  calmer from afar, its glass laid in broad facets.
- **Reviewed by:** the session, against the photos; Codex reviews this version at the start of the next pass.
- **Left:** the rear walls follow two photos (holy-shrine-of-imam-reza-mashad, mashhad-imam-reza-shrine-2020); those of
  Goharshad, Jomhouri and Quds are estimates. The golden minaret's balcony still needs open bays; mirror work still busy
  in the great halls; what pass 9 left.

## 2026-12-22: pass 9 (short)
- **Changed:** the halls' floors: pools of light under the chandeliers and contact shade along walls and round pillars
  (`kit/floor-light.js`); the Quds pavilion's piers, stilted arches and spandrels in the proportions of photo qud0, its
  dome less orange by night; the courts' paving darker and more polished (mashhad 2020); smaller rugs in the Jomhouri
  court (jom6).
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass8-fable.md`), before these changes. Codex
  (`reviews/2026-12-22-whole-pass9-codex.md`), after them: nothing from it is done yet.
- **Left:** mirror work still reads as noise from afar; tile panels repeat too much from bay to bay; night light is too
  even in the newer courts; more strings of lamps in the Jomhouri court; what pass 8 left.
- **Next, from Codex:** a rear wall of its own for each great iwan; mirror work in larger coherent planes; a more pointed
  gold dome; the Azadi iwan's door is rectangular, not arched; open bays in the golden minaret's balcony.

## 2026-12-22: pass 8 (short)
- **Changed:** the roofs from the air (photo air5): a coped edge round every building, sheds of sheet metal, brick stair
  heads and ducts, the pale metal covers on the porticos west of the gold dome (`kit/roof-works.js`); the flat roofs no
  longer look like boards. From above, the halls' ceilings under their roofs are no longer drawn.
- **Reviewed by:** checked against the photos only. Codex: unavailable (usage limit).
- **Left:** a Codex look at passes 7 and 8; where the sheds and stair heads stand away from the dome is plausible, not
  mapped; what pass 7 left.

## 2026-12-22: pass 7
- **Changed:** the Quds pavilion's piers slim down to the ground, so its troughs show, and its dome is smooth sheet gold
  (qud0, qud3); the lapis medallion on the gold iwan's back wall (itto 2020). By night: floodlights on the new courts'
  iwans (`kit/roof-lamps.js`), the Jomhouri minarets lit and violet lamps under its jets (jom7), arcade bays of unequal
  brightness, brighter chandeliers, a deeper green in the zarih.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass7-fable.md`), before these changes. Codex: unavailable (usage limit).
- **Not followed:** strings of lamps stay fanned out from one iwan, as photo jom3 shows them; the Khomeini hall's shafts
  are already mirrored, only their feet are marble.
- **Left:** people close up (shared library); lettered bands of the Quds pavilion (texts not confirmed); deeper relief
  and the gallery band inside the gold iwan; more varied roofs in the precinct.

## 2026-12-22: pass 6
- **Changed:** the Imam Khomeini hall's roof rebuilt from its photo (cei2, which pass 5 had overlooked): folded mirror
  vaults edged in lapis and gilt, skylights, mirrored pillars that flare into the vault (`kit/mirror-vault.js`; the
  cream ceiling is gone). A ribbed half-vault with a sunburst crown in the Azadi gold iwan and the new courts' iwans
  (`kit/star-hood.js`, photos itto 2020 and jom5). Troughs, taps, star tile and warm lamps in the Quds pavilion
  (`kit/sabil.js`, qud1), broad gold sheets on its dome. Mirror work in finer pieces, the scattered flowers gone, lapis
  bunches in the arches' corners and framed fields above (cei1). Glass arms on the chandeliers. The zarih seen into:
  green light, a draped covering (zar5). The gold dome's crown runs to a clearer point under a taller finial (c7, c14).
  The city closes up to the precinct, in joined street fronts, with lamp-lit roads by night (air5, air6). From the Azadi
  and Goharshad courts the halls now show through their doors, where the sky used to.
- **Reviewed by:** Codex gpt-6.3-astra (`reviews/2026-12-22-whole-pass6-codex.md`), before these changes.
- **Left:** of its findings: people close up (shared library), more directional night light on the arcades, deeper relief
  on the zarih. The hall's heights and its pillars' feet are estimates: the photo shows only the roof.

## 2026-12-22: pass 5
- **Changed:** the Jomhouri court has its own small tiled water pavilion (`kit/kiosk-jomhouri.js`, photo jom6) and
  medallion rugs (jom3); the Quds pavilion's piers slimmer and pale (qud0, qud3); mirror work darker between brighter
  glints (cei1); the Imam Khomeini hall's wide arches no longer break through its ceiling, and it gained tiled bands and
  ribbed domes; a denser tall jet in the fountain; brighter courts and floodlit turquoise domes by night; true heights,
  domes and minarets on the 3D site map.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass5-fable.md`). Codex: unavailable (usage limit); tried again in the next entry.
- **Left:** the pavilion's lettered band and the lettering on the turquoise domes stay plain (texts not confirmed); no
  photo found of the Abbasi iwan's front, so its colours are estimated; faces seen very close.

## 2026-12-22: star ribs under the domes
- **Changed:** raised star ribs (rasmi-bandi, `kit/ribs.js`) under the domes and vaulted bays: turquoise edged in lapis
  in the tiled halls (photo cei4), gilt in the mirror halls (cei2); the tile on the corners under the domes no longer
  stretched. The tomb chamber's own ceiling is left without them. The mirror pieces were cut askew by a sign error in
  their grid; they are now true three-sided pyramids, as in photo cei1.
- **Reviewed by:** next review pass.
- **Left:** see Known gaps in README.md.

## 2026-12-22: the paving's reflection drawn only when needed
- **Changed:** `floor.js` keeps the reflection while the eye stands still: the opening view went from 20 to 8 ms at
  2560×1600 on the same busy machine. Nothing looks different (checked from two views, day and night).
- **Reviewed by:** none (speed only).
- **Left:** the view from the air is still 15 to 16 ms.

## 2026-12-22: pass 4 of the whole
- **Changed:** mirror work of regular three-sided pieces lit by the nearest chandeliers, which now glow; the vault tiles
  no longer stretched; the gold dome's plates evener by day and night; in the gold iwan a gilded band and muted tile
  round the door's head instead of flat blue (photos c5, c7); tile cartouches on the arcade piers; night light falling
  off from each bay's foot, warm pools and a sheen on the paving; Goharshad's minarets in a net of pale lozenges on
  blue-grey (air5), an ochre zigzag round the foot of the turquoise domes (qud3); the Quds pavilion with grey-pink marble
  piers and core and a true hemisphere; the Jomhouri basin knee-high with bell jets and flower baskets; the Jame Razavi
  iwans in blue-grey, white and turquoise; the city in mixed brick, concrete and render under metal, tar and brick roofs.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass4-fable.md`). Not followed: a smaller Saqqakhaneh dome (in photo
  c1 the dome is a quarter of the eave's width, as built). The dark lettering on the turquoise domes is left out until
  its text is confirmed. Codex: unavailable (usage limit).
- **Left:** see Known gaps in README.md; a Codex review.

## 2026-12-22: pass 3 of the whole
- **Changed:** the inside of the Azadi gold iwan built after its photo (marble dado, gilded sheets with enamel flowers in
  framed panels, the enamel roundel over the door, a lapis band; `kit/gold-recess.js`); the Jame Razavi courtyard's own
  arcades (buff brick, single tall arches, windows over niches, dark green star-tile dado; `kit/razavi-range.js`), its
  iwans taller with broad arched wings, the minarets behind the wings; one calm ground up the sides of every iwan screen
  instead of a ladder of colours; vaulted bays under the hall domes; the Imam Khomeini portico's ceiling in pale stucco;
  finer, whiter mirror work; pointed arches on the zarih; crimson carpets laid closer; a warmer city, clearer from the
  air; a flatter, smoother gold dome on the Quds pavilion.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass3-fable.md`). Codex: unavailable (usage limit).
- **Left:** its points on arcade relief, the Jomhouri basin's lobes and warm pools of light at night go to pass 4;
  see also Known gaps in README.md.

## 2026-12-22: pass 2 of the whole
- **Changed:** tile motifs at half their old size everywhere, quieter colours on the yellow iwan of the Enghelab court;
  mirror work in darker silver with sharp glints; the tomb chamber open to its dome again; the gold dome smoother, its
  inscription band narrower and darker; the Saqqakhaneh's dome lower (photo c1); the water pavilions rebuilt after the
  Quds photos (slim marble piers, green lozenges, white-on-lapis band, stepped diamonds on the drum, gilded alcoves);
  the Jomhouri fountain in pale granite with flowers and jets of drops; a regular grid of dark squares on the Quds and
  Jomhouri paving; darker marble; white and blue minarets in the Razavi court; brick masses with panels; a black night
  sky. Fewer draws: still meshes merged per court, the outside not drawn from inside a hall.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass2-fable.md`). Its finding that the Goharshad dome is too small was
  not followed: radius and height come from the satellite view and the published 41 m; from the court the tall iwan hides
  most of it. Codex: unavailable (usage limit).
- **Left:** see Known gaps in README.md.

## 2026-12-22: the whole complex, walkable (pass 1 of the whole)
- **Changed:** the one-view scene is replaced by the whole precinct at true scale, inside and out, on a measured plan
  (`plan.js`, `PLAN.md`): nine courtyards, the Goharshad Mosque with its dome chamber and prayer halls, fifteen halls
  round the tomb, the tomb chamber and the zarih, the approaches, the roofs, the outside of the museum, library and
  university, the city. Explore mode (walk, fly, go inside) and the site map. The hero front keeps its parts; the old
  sky and far domes are retired. After the review: halls rebuilt with arched walls, pointed arches between columns,
  pendentives, mirror work that glints, mosaic tile and crystal chandeliers; the zarih with chased gold and silver and a
  ball lattice; layered pishtaq tilework; the Razavi strapwork paving and gilt lamp standards; the Jomhouri fountain;
  octagonal water pavilions; roof materials; brighter night courts.
- **Reviewed by:** Fable (`reviews/2026-12-22-whole-pass1-fable.md`). Codex: unavailable (usage limit).
- **Left:** see Known gaps in README.md; the next passes.

## 2026-12-22: one thing per file, the part viewer
- **Changed:** the scene split into 19 parts, each a file with `meta` and `build(ctx)` (sky, arcades, sill plants,
  tomb window, portal, iwan, lamps, dome, lantern, minaret, far domes, roof rooms, floodlights, Saqqakhaneh, carpets,
  visitors, pigeons, floor, gold plate); `context.js` holds what they share; `imam-reza-shrine.js` only assembles them.
  Frames before and after the split (before the library swap) are the same within run-to-run noise (day mean 0.010,
  night 0.015 per channel, same triangles and draw calls). Then the pilgrims come from `src/lib/people.js` (same
  layout; the library got a night fill, `setFill`) and the pigeons from `src/lib/birds.js` (they roost at night,
  so none fly in the night frame now); the old `people.js` is gone. Fewer triangles (288k → 193-207k).
- **Reviewed by:** none yet
- **Left:** compare the library pilgrims with c2/c5 up close (more white chadors read in the crowd than before);
  decide whether pigeons should still circle under the floodlights at night (the library's rock pigeons roost).

## 2026-12-22: place folder
- **Changed:** places/imam-reza-shrine/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the open points of `reviews/2026-12-20-codex-codex.md` (see the next entry); fill the "unknown" page URLs
  and authors in SOURCES.md where they can be found again.

## 2026-12-20: pass 7, the architecture part by part (1dd75db)
- **Changed:** owner round 7, "build its building very, very accurately", each part against at least three close
  photos. Minaret rebuilt to ratios measured in D (concave soffit and two tiers of 16 pendants, 12-sided gilded
  parapet, gilded posts with blue lattice, brim, six-ball finial); the iwan's lower back wall as a new sculta part with
  door and niches, tympanum re-cut, gilded door lattice; dome profile re-laid to measured ratios, girdle grey-blue;
  Saqqakhaneh arches, panels, gilded zone, convex gores with proud ribs, smooth polished dome, inner faces; pishtaq
  checked and kept, new cresting; arcade wide-bay window rebuilt; far-left dome lantern round; one compare-and-fix loop
  (night back wall, minaret ring colour, Saqqakhaneh dome). Frame unchanged within noise. Log:
  `briefs/2026-12-20-progress.md`.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-codex.md`, realism 5, accuracy 6)
- **Left:** dome crown and drum height; iwan back-wall frieze and niches; Saqqakhaneh night colour, basin and eaves;
  arcade hoods and varied bays; crowd groups and poses; night floor reflection too complete; phone sky; leftover
  calligraphy-like strokes in `arcade.js` (should be plain).

## 2026-12-20: pass 6, heavy review round (75300e3)
- **Changed:** from orchestrator review 6 and a Codex review: dome measured in D, the white lantern on its grey cupola
  rebuilt (review 5 had wrongly called it clutter), gilded cartouches, larger gold plate texture, per-plate night
  sparkle; pishtaq relaid from c2 with one framed panel and the sculta frame rewritten; mirror-mosaic facets in the iwan;
  minaret lattice parapet and corbel; faceted Saqqakhaneh dome, railing, lanterns; 5 carpet runners; people mix;
  mirror-work hoods, gilded grilles, pots, per-bay night colours, roof lamps; far-left dome and roof rooms; phone camera
  re-aimed. Log: `briefs/2026-12-20-progress-pass6.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-20-orchestrator-review-6-20-dec-orchestrator-heavy-owner.md`, the
  brief); Codex (`reviews/2026-12-20-codex-3.md` before the pass, `reviews/2026-12-20-codex-4.md` after)
- **Left:** minaret and dome proportions, Saqqakhaneh, iwan back wall: taken up in pass 7.

## 2026-12-20: pass 5, only real inscriptions (6f38196, with the sculta trial)
- **Changed:** from orchestrator review 5 and the owner's "the text should be real everywhere": every unverified band
  made plain (no invented writing), the plaque word written once; lantern, floodlight poles, roof boxes and a far grey
  minaret removed; navy night sky with amber city glow; floodlight pools per bay; two new faience panel types; per-tile
  gold tint; smooth onion Saqqakhaneh dome; worn gilding on the iwan's back field; chadors rebuilt, prayer row,
  children. Frame day 5.3-5.9, night 6.5-6.6 ms. Log: `briefs/2026-12-20-progress-pass5.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-20-orchestrator-review-5-20-dec-orchestrator-owner-asked.md`,
  `reviews/2026-12-20-orchestrator-owner-20-dec-part-of-review-5-do-it-in-t.md`); Codex (`reviews/2026-12-20-codex-2.md`)
- **Left:** dome shape, lantern (wrongly removed), pishtaq layout, mirror mosaic, Saqqakhaneh, people: pass 6.

## 2026-12-20: sculta trial, the iwan's vault and muqarnas (6f38196)
- **Changed:** the iwan's vault, ribs, corner muqarnas, tympanum and pishtaq mouldings rebuilt as a solid model with
  the headless modeller sculta (`sculta/gen-hood.mjs`, `hood.sculta`, `frame.sculta.part`), converted with baked
  occlusion (`convert.mjs`) into a quantised mesh loaded lazily (`load.js`, `mesh.js`); the old iwan stays behind
  `?sculta=0`. Second pass: 8 ribs as 4 nested chevrons (counted on c2), darker vault, tympanum with window, compact
  corner clusters; mesh 104 KB raw / 63 KB gzip. Kept as default: clearly closer to c2. Log:
  `briefs/2026-12-20-progress-sculta.md`.
- **Reviewed by:** none
- **Left:** start-up slower with `?sculta=0` than with sculta (cause not found).

## 2026-12-20: pass 4, a lower, grander view (9341d7b)
- **Changed:** from orchestrator review 3: camera from 57 m to 47 m, eye 1.5 m, 19.5° up, lens 50°; tile motifs
  scaled up and desaturated; gold environment with a dark courtyard rim; night facade floodlit; pleated chadors;
  pale-bellied pigeons; grey dome pushed back. Log: `briefs/2026-12-20-progress-pass4.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-19-orchestrator-review-3-19-dec-14-50-orchestrator-the-r.md`, the
  brief); Codex (`reviews/2026-12-20-codex.md`, realism 5, accuracy 7)
- **Left:** iwan muqarnas (sculta trial), people, clutter, night sky, tile variety: pass 5.

## 2026-12-19: pass 3, owner round: majesty, real texts, sky, pigeons (9341d7b)
- **Changed:** own sky (`sky.js`), own pigeons (`pigeons.js`), first real texts in OFL fonts (`fonts.js`, `texts.js`:
  Maryam, Ya-Sin, the dome girdle's opening, the plaque), colours sampled from photos, hexagonal marble after c5,
  arcade bays rewritten after c2, lantern kiosk on a white dome, four gabled cartouches. Log:
  `briefs/2026-12-19-progress-pass3.md`; the later-polish list is `briefs/2026-12-19-later.md`.
- **Reviewed by:** Codex (`reviews/2026-12-19-codex-3.md`, realism 5, accuracy 6); orchestrator
  (`reviews/2026-12-19-orchestrator-review-3-19-dec-14-50-orchestrator-the-r.md`)
- **Left:** "not majestic", fine blue-noise tiles, pale gold, black cut-out visitors: pass 4.

## 2026-12-19: passes 1-2, the Enghelab courtyard by day and night (da0d6ec)
- **Changed:** new place. 58 reference photos; courtyard 104.5 × 64.5 m from a site plan; arcades, iwan, dome,
  minaret, other domes, Saqqakhaneh, reflecting floor and visitors modelled and measured against the best day and night
  photos (pass 1). Pass 2, from orchestrator review 1: deep navy tiles varied bay to bay with strapwork and per-tile
  glaze; gold with a sky environment; visitors rewritten; pavilion rebuilt; four-centred arch measured; minaret rebuilt;
  slabs with wet patches; carpets; steel-lattice window bay; white dome with lantern. Logs:
  `briefs/2026-12-19-progress-pass1.md`, `briefs/2026-12-19-progress-pass2.md`; brief `briefs/2026-12-20-task.md`.
- **Reviewed by:** Codex (`reviews/2026-12-19-codex.md`, realism 4, accuracy 5; `reviews/2026-12-19-codex-2.md`,
  realism 4, accuracy 6); orchestrator (`reviews/2026-12-19-orchestrator-review-1-19-dec-good-layout-and-frame-co.md`)
- **Left:** the owner's 19 Dec round: more realistic and majestic, real texts, sky, pigeons (pass 3).

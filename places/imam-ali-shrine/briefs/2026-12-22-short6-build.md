# Build notes of the sixth short pass, 2026-12-22

# m: the gold of the iwan (hood.js, front.js, gold-relief.js, the gold in context.js)

Compared with a13 (zoomed) and e12. Backup of the start: bak-m/; an intermediate state: bak-m2/.

1. **Gold from near: done by day, partly by night.** `burnish()` (context.js) grades the reflected light as gold mirrored in gold: red-brown
   hollows, amber middle, pale glints. It is a grading in the shader on top of the metal, not more reflections. On the hood, trim, net, leaf-work,
   wall. Sheets looked up at turn blue-grey, warm under the eave and by the pilasters. The rope has its own dark copper gold (`goldRope`) and
   finer, closer coils. By night the hood takes light from its chandelier (`byChandelier`). Set view by day: the front is amber, no longer peach.
   `goldTrim` is shared: the clock tower's, minarets', dome's and umbrellas' trim goes a little deeper too.
2. **Cap: done, coarser than a13.** Zigzag courses of folded lozenges in place of the pleated fan; cap 1.0 m high (0.62 before).
3. **Back wall: done.** Five flat courses that step up and narrow, each with a ledge and thin pointed lines; tall framed panel, pointed arch, vase
   with tulip, five-petalled flowers, carnations and lilies on a pierced dark blue ground. The chandelier hangs nearer the mouth (e12) and
   is a little smaller, so the panel is clear from the platform. The two small medallions beside the vase are gone (the courses are there now).
   The panel's border carries leaf-work: a13 has writing there, not confirmed in NOTES.md.
4. **Eave: done.** Twelve boards over the middle, each a thin lobed cartouche with leaf tips and a scroll ring; one long cartouche at each side.

Left: the pale sheets on the sun's side still go cream and end softly; the hood's sides near the mouth are broad plates where a13 has narrow
upright ones; the enamel band on the back wall under the panel was not checked against a photo; the shafts (goldShaft) are paler and pinker
than the front from the platform.

**Asymmetry left:** on the lowest course the end cell at the left stops with a small dull gap that the right side does not have (m-5-nback.jpg).
By night the panel's border and frame stay dull beside the lit vase and hood; the front's flat sheets are matt ochre, few glints.

**Numbers** (2560x1600, other builders at work, load 45-179): platform by day GPU 4.66 ms least, 5.71 median (budget 6; no GPU time taken
before the first edit, so no comparison). Triangles, whole scene, others' edits included: set view 749,000 -> 860,000, platform 1,387,000 ->
1,002,000 (much of that fall was there at the first shot after my first edit, which removed no geometry: not mine). Last build works, no script
error; one 404 in the console, there before the first edit too. One batch of four shots timed out at load ~150; the same code loaded after.

**Not checked:** phone; the court by day after the last three rounds (m-2-dcourt.jpg is the latest) and the court by night at all; the set view by
night after the chandelier light (m-3-nset.jpg is before it); the clock tower near by with the new trim; GPU time of the set view and by night;
the walk; the gates', side blocks' and tomb chamber's hoods, which share hoodGeometry (their own path was meant to stay as it was: not shot).

Shots: before m-0plat, m-0set; after m-5-dplat, m-4-dset, m-4-nplat, m-5-nback.

DONE m

# n: imam-ali-shrine.js, visitors.js, lamps.js, gates.js (furniture.js not changed)

## 1. Triangles: PARTLY
- visitors.js: people library option `lod: { near: 6, far: 30 }` (was the default 15 / 40). Figures at about 10 m look whole
  (n-1ppl.jpg). No shot at exactly 4 m; within 6 m (5 m when walking up) they are the full model as before.
- Platform view 1,416,324 -> about 1.0 million. Iwan view 1,080,715 -> 750,227 (before the others' later edits).
- Platform is still about 1.0 million: city 75,000, rawda-muq 43,000, balusters 36,000, side-cornice 33,000, minarets 32,000,
  and the zarih and tomb chamber, drawn because the door is on the axis.
- Pigeons NOT done: pigeons.js is not among my files. The option exists: `lod: { near: 12 }` in its `common` (the default
  is 32; 11-12 near birds make about 20,000 triangles).

## 2. Hide the outside from within: DONE for the tomb chamber, PARTLY for the riwaqs
- The scene works out whether any row of doorways leaves a line of sight from the eye, with 0.3 m to spare. If none does, the
  courts are not drawn; the gold front goes when its door is out of sight; the dome is never drawn from inside.
- Tomb view (5,2.6,5): 262 -> 190 calls, 753,858 -> 359,008 triangles.
- In the riwaqs the many north and south entries nearly always leave a line, so only the dome is newly hidden there.
- If the sun moves while the courts are hidden, its shadows are drawn again when they come back.
- Checked: 21 points inside, 8 directions each, hidden against everything shown, 480x300: 0-162 pixels differ, not looked
  into (glitter is my guess), except 0,-14 looking north-west: 1,187. There only the dome and one other part (I take it to
  be the roofs, hidden by the older rule) were off. NOT explained: look there. From the tomb's east door (n-3door.jpg) the
  court and clock tower stand as they should. Not checked in motion.

## 3. Night: PARTLY
- Hemisphere light 0.95 -> 0.5 at night; the glow of carpets x0.5 and tents x0.3 (set in the scene file after the parts).
  Tents and roofs clearly darker, carpets only a little: the pilgrims' carpets are still brighter than in n02. The rest comes
  from their material (court.js, not mine). Readable on a phone (n-3phone.jpg).
- The hemisphere light also reaches the rooms: NOT looked at inside by night.

## 4. Floodlight shelves: DONE
- Moved unchanged from gates.js to lamps.js.

## 5. Scribble on the parapet: DONE
- The roof slab of the gold front (front.js) ends in the plane of its gold sheets, and the two flickered. The scene file draws
  the slab in by 3 cm. Gone in the night set view. Better mended in front.js (roof boxes to z -0.03); then drop my line.

## 6. The 404: CAUSE LIKELY, not this scene's, not mended
- No request of the page itself showed a 404 in the listener; /favicon.ico gives 404 on this server and the page names no
  icon, so the browser asks for it. Mend in the page template (an icon link), for the orchestrator.

## GPU, least value, 2560x1600
- Before (load 44-58): platform 4.67, iwan 4.63, set day 4.43, set night 4.43, tomb 4.71, riwaq 4.26 ms.
- After: set night 4.71 (load 137, before the carpet and tent step), tomb 5.31 (load 203). Under such load no saving is
  shown; the 1.3 ms hoped for is NOT confirmed. Measure again on a quiet machine.
- Final build, four shots run at once at load 178-212: platform 8.25 (not comparable), iwan 4.71, riwaq 4.95, set day 4.75 ms.

## Calls / triangles, before -> after (final build; night: the build one step earlier)
- platform 405 / 1,416,324 -> 379 / 1,002,025; iwan 315 / 1,080,715 -> 290 / 759,465; riwaq 294 / 892,117 -> 265 / 645,706
- tomb 262 / 753,858 -> 190 / 359,008; set day 309 / 747,269 -> 310 / 754,259; set night 309 / 724,670 -> 310 / 730,251
  (one later night shot gave 391 / 834,005, probably with a shadow pass in it; not checked)

## Not checked
- Walking and the waypoints, the part viewer (gates and lamps alone), rooms by night, the last day shots by eye.
- `?debug=1` with alicam now also gives `window.__set([x,y,z,lx,ly,lz,fov])`, used by n-cmp.mjs.

DONE n

# o: the courtyard seen on foot (arcade.js, arcade-sheet.js, arcades.js, court.js)

Backups: `bak-o/` (before), `o-step1/`, `o-step2/`, `o-step3/` (final). Shots: `o-0*` before, `o-3v3`, `o-3v4` (day), `o-3n4` (night) after.

## 1. Arcades: mostly done
- Ground iwans (the flattest thing: white walls with a few loose lines): repainted after c12 and a02. White glazed brick in thin
  courses, dark pointed frames, tall drop medallions between two small cartouches, the vault's net of dark ribs with nested
  lozenges, a course of tan over a white marble dado. The lining has a sheet of its own, so nothing repeats inside a bay. It
  darkens toward the back (painted).
- Front: glazed-brick edge of the arches in pale tan (c08) instead of navy and cream stripes; scrolls larger (0.46 m, was 0.27);
  the strips between bays grey-blue, not bright blue; ochre bands tan, not mustard; the dado is veined white marble, its brown
  streaks gone.
- Galleries: a timber handrail and foot rail with turned balusters the whole height (c08) in place of a blank 0.4 m parapet
  with a stone rail; larger scrolls in the lining; a small lamp under the vault (c08).
- Doors: timber frames below. Closed bays: bright honey screens (a02), the fan with its joints, filling the arch (a ragged
  gap showed at its edge before).
- Not done: the spandrels differ from bay to bay in a02 (white, ochre, blue); here every bay has the same sheet. The cobalt band
  between the storeys is still brighter than in a02. The ground-floor windows have a square grid, c12 shows upright bars.

## 2. Paving and carpets: partly
- Paving: wear that does not repeat (dulled grey paths, cleaner polished patches; roughness follows it). It is slight.
- Carpets: a bound edge 2 cm high round each field, dark blue seams between carpets (a02), the east court's blue greyer.
- Not done: drains (none confirmed in the photos looked at or in NOTES.md, so none added). Joints are the library's, unchanged.
- The carpets' top lies 1.2 cm up and the edge 2 cm, so the edge stands slightly proud.

## 3. Night: done
- The even glow is gone: ground iwans brightest under the strip of light at the arch, dark at the foot, whiter; galleries a warm
  pool under the vault, dark at the foot. The strips are thinner, and greyer by day.
- The light falls off by height only, not sideways. The closed bays' screens are dark at night (n13 shows them lit).

## Numbers
- before, set view: GPU least 4.41, median 4.88 ms; 309 calls, 751065 triangles (load 180.3).
- before, 48,1.7,24 to the south-west: GPU least 3.06, median 3.81 ms; 131 calls, 422452 triangles (load 214.6).
- after, set view: GPU least 4.48, median 5.05 ms; 310 calls, 752850 triangles (load 168.6).
- after, 48,1.7,24: GPU least 3.13, median 3.68 ms; 132 calls, 425872 triangles (load 211.1).

## Not checked
- Walking: the parapet under the gallery rail is now 0.1 m, was 0.4 m; the rail at 0.94-1.02 m is still solid, but nobody walked
  against it, and the 30 waypoints were not walked again.
- Phone. The four sides' other bays beyond the views named above. The side gates' bays from near.
- Every shot's console shows one 404 for a file; it was there before the first edit too.
- `paintNiche` (gallery lining) and the ochre tone are shared with block.js, gates.js, gate-outer.js and sahn-fatimah.js: their
  scrolls are larger too. Seen only at Bab al-Sa'a from inside the court; good there.

DONE o

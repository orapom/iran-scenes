# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.3 to 0.36 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The key light stands where the real sun stands, by night the moon (`src/lib/sun-light.js`), and is drawn anew only when it has turned half a degree. Before, it followed the drawn sun, held between south-east and south: in the afternoon the kaluts now stand in the light from the south-west, by night the moon lights them from as high as it is. Nothing jumps as the moon takes over.
- The scene's own sky (sun and moon in the picture, dense stars) is as it was. Checked: eight hours beside the live version, on foot, phone, the clock dragged; no console errors.

## 2026-12-22 (third pass): the ground, the night and the frame cost
- **Added / changed:** the land's shader works out sand or silt only where each lies, and near detail only near: the set
  view costs about half of before, flying about a third; drifts lie in streaks along the wind (satellite picture, n31),
  ripples break off and fork (c15); level beds on the ledges no longer break into dashes; the night land is warm grey
  under the moon instead of blue (n49, n51).
- **Reviewed by:** own review against the photos; Codex: unavailable (usage limit at 07:43), the next pass must try again.
- **Added:** the ruined caravanserai 2.4 km up the road, inside and out: four ornamented towers, the walls and gate brick by brick,
  the half-fallen iwan and the vaulted room behind it, which can be walked into (its own explore level); the flat
  silt plain with low ledges round it (`src/scenes/lut-kaluts/caravanserai/`).
- **Added:** the road's asphalt with worn lines and drifted sand, parked cars, fallen silt blocks and pebbles; the site map:
  112 castles with their heights, 12 salt crusts, the road, the caravanserai wall by wall and its vaulted room, on the land's relief.
- **Left:** tamarisks and animals; dark specks on ledge faces under a low sun; frame time over 6 ms at night; the caravanserai's plan is from the satellite
  picture and photos only (no survey found), its tower chambers cannot be climbed to.

## 2026-12-22: the true plan
- **Changed:** the invented layout replaced by the real one round 30.80661 N 57.77786 E: 2.8 x 4.3 km traced from satellite
  pictures on SRTM heights, 112 castles with overhanging bedded walls, silt ramps with ledges, grey-brown rippled floors,
  salt, real land to 9 km and the real skyline. The opening view is still the low corridor view, now of a real corridor.
  Walk and fly over the whole traced ground at true scale (no more shrunken distance). 50 new photos with URLs.
- **Reviewed by:** Codex: unavailable (usage limit); own comparison with n28, n30, n32, c21, w5.
- **Left:** site map; caravanserai inside and out; road surface, cars, stones; tamarisks (the old simple ones taken out);
  frame cost, above all when flying; pass cut short by a usage limit, so the nine-part comparison was not done.

## 2026-12-22: the real sky in the desert's own look
- **Changed:** `lut-kaluts` out of `OWN_SKY`: it gets the time bar and the real sun, moon and phase, keeping its own
  look through a new shared option `sky: { keep: true }` (`src/lib/sky.js`, `sky/atmosphere.js`, `sky/stars.js`):
  navy night, dense stars and Milky Way under the moon, the old pale sun glow and soft clouds. The scene's light is
  aimed from the real sun/moon (heading 157°, SSE), fades at sunset, follows the moon's phase, overhead starlight on a
  moonless night. Old vs new at noon and 22:00 (22 Dec 2026): sky, ground and kaluts within ~5 levels (frame means);
  frame 6.5–8.5 ms (old 6.4–8.7 ms), start-up ~1.05 s. Frames in the worker folder (sky-desert/shots).
- **Reviewed by:** none yet (orchestrator to review)
- **Left:** at noon the real sun stands right of centre, so the tall right kalut is in shade and the left one lit (the
  hand-made look had them the other way round; the morning gives that again). The winter Milky Way at 22:00 is the faint
  anticentre part.

## 2026-12-22: place folder
- **Changed:** places/lut-kaluts/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** reference photo URLs are not recorded in SOURCES.md (all `unknown`); find and record them.

## 2026-12-22: own sky kept (work in progress, not committed yet)
- **Changed:** (seen in the working tree on 2026-12-22; when it was made is not recorded) outside the scene files,
  `src/pages/scene.js` lists `lut-kaluts` in `OWN_SKY`: the
  scene keeps its hand-made day/night sky and shows no time bar, until a gentler real sky is ready. No change to
  `src/scenes/lut-kaluts*`.
- **Reviewed by:** none
- **Left:** commit; a real sky for the desert.

## 2026-12-16: outside review and refine round briefed
- **Changed:** nothing in the scene. An outside review scored realism 5/10, accuracy 4/10 with six points (one broad
  canyon instead of parallel corridors; moulded cliffs; even ripple sheet; merged forms on the night phone frame; short
  day phone composition; flat wall/floor colour). A refine round was briefed (`briefs/2026-12-16-task.md`): check each
  point on the photos, fix confirmed ones, frame ≤ 10 ms at 2560×1600. No log or commit for it exists.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator note: not checked against the photos yet
  (`briefs/2026-12-16-later.md`).
- **Left:** the whole refine round.

## 2026-12-15: pass 1, new place (`4336d15`)
- **Changed:** 34 reference photos gathered; the kalut heightfield built (layout, fluted and benched walls, silt
  aprons, crusted tops, floor ripples, cracked clay, tyre tracks); shadow-mapped low sun placed where the sun is drawn;
  rows of kaluts to the horizon (miniaturised beyond 380 m); dense mesh rings 60–450 m; five far tamarisk clumps; phone
  pan 17° right to the lit kalut. Frame day 7.2–8.1 ms, night 9.9–10.3 ms, phone 5–6 ms (headless; resolution not
  recorded). Commit shared with Masuleh pass 2. Build log: `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** none in this round (reviewed on 16 Dec).
- **Left:** walls too smooth and regular, no overhangs or caves; tops a little rounded; far mountains faint; left kalut
  in shadow; shrubs simple blobs; night ~2 ms dearer than day, unexplained.

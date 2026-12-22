# Halls worker: progress log
- 03:34 started; read the briefs, scene, plan data
- 03:39 camera of g01-776144 solved from the OSM minarets, domes and the Kaaba (.work/halls/cam.py): OSM's mataf outline fits the foot of the Ottoman arcade; the expansion's roof edge stands ~11 m behind it (= OTTO.depth + RING.gap), roof ~30 m, King Fahd roof ~30 m above the mataf
- 03:39 PLAN FIXED: COURT = hx 70, hz 71, r 48, cz -1 (was 56, 82, 22, 4); RING unchanged; CAM_LOCAL unchanged (the real roof edge on the Mas'a side at that spot is x = 69). Every section's ground stays at y = 0 (the common brief's floors: 0 / 13.2 / 23.4)
- NEEDS (plan, for the scene's session): in reality the halls' ground floor and the plazas lie ~6-7 m above the mataf (OSM level -1 to 0; escalators with 14.3 m run). One datum y = 0 is kept, as the brief's floor heights ask; a later pass may raise everything outside the ring
- 03:43 50 reference photos saved (Commons and Openverse), rows added to SOURCES.md; contact sheets studied
- 03:45 COORDINATION (gates): agreed, the outer wall skin is yours; the halls' roofs, floors and an inner marble lining stop 1.2 m inside OSM's outer line. Roof deck 23.4 m (your parapet stands on it), first floor 13.2 m, floor slabs 0.9 m thick; upper block of the third expansion (set back behind the terrace, deck 36 m) and the four bridges over the court between the two buildings are mine
- NEEDS (ottoman.js): its back wall is closed all round, so nobody can walk from the mataf to the halls: leave the two back planes and the back of the collision out at the passages (see the patch at the end of this log)
- NEEDS (scene): explore.bounds must reach the outer walls (halls/outlines.js SITE_BOUNDS)
- 03:46 CORRECTION: the bridges (LINKS in gates/survey.js) are the gates worker's; the halls' first floor ends at the outer walls at 13.2 m
- 03:55 first build of everything: outlines, columns and arches (field.js, arcade.js), indoor materials, ceilings, carpets, lamps, furniture, people, roofs, domes, escalators; ring.js cut back to the ring itself. Checking views
- 04:23 the wells, domes, great arches, stairs, linings, gate porches (cut out as the gates worker asked: MAIN_1, NORTH_1) done; notes/halls.md written
- 04:23 checked in a scratch copy of the tree with the patch below applied (.work/halls/try.sh): flood fill of explore mode's grids and keys held down. Walked: mataf (-40,-3) under the arcade, through the King Fahd halls to its gate (-251,-3); ground to first floor by the south escalators, first floor to roof by the north ones, a third-expansion escalator; the third expansion is reached through the King Abdullah gate. Day and night looked at from 30 or so places; console clean
- 04:23 measured (machine load 170-320, so noisy; 2560x1600, halls shown minus hidden, least / median of 32 frames): set view -0.1 / +1.2 ms (77k tris of the halls); King Fahd hall +1.7 / +2.2, third expansion +1.5 / +2.8, older halls +1.0 / +2.3, first floor +1.4 / +2.3 ms; at most 770k tris of the halls in a view. A second run gave the set view +2.2 / +0.7 ms and the King Fahd axis +2.8 / -0.1 ms: the noise is as large as the budgets (+1.0 set, +2.5 inside), so they are not proven; to be measured again on a quiet machine

## NEEDS (files that are not this section's; without the first two nobody can walk out of the mataf ring)
1. ottoman.js: open the arcade's back wall at plan.js PASSAGES. 2. masjid-al-haram.js: explore.bounds = SITE_BOUNDS.
3. city.js: its random blocks stand inside the third expansion; keep them out. Patch for the three (tested; `patch -p0` from the repo's root):
```diff
--- src/scenes/masjid-al-haram/ottoman.js	2026-12-22 03:27:23
+++ src/scenes/masjid-al-haram/ottoman.js	2026-12-22 03:57:49
@@ -3,7 +3,7 @@
 // stone a warm cream with darker voussoirs; inside, the deep shade by day and lanterns and warm light at night
 // (g02-466514, f04-417630, h01-555897, g01-776144). Built as instanced modules along the court's outline (path.js).
 import { Group, InstancedMesh, Object3D, Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, Vector2, PlaneGeometry } from 'three';
-import { OTTO } from './plan.js';
+import { OTTO, PASSAGES } from './plan.js';
 import { frames } from './path.js';
 
 export const meta = {
@@ -64,6 +64,9 @@
   const ceil = new PlaneGeometry(bay, D); ceil.rotateX(Math.PI / 2); ceil.translate(0, H - 0.91, D / 2);
   ms.push(inst(ceil, M.plaster, false));
   placeAll(ms, F);
+  // the back wall is open where the gates' ways come in
+  const shut = F.filter((f) => !PASSAGES.some(([x, z]) => Math.hypot(f.x - x, f.z - z) < 7));
+  for (const m of [ms[2], ms[3]]) m.count = shut.length; placeAll([ms[2], ms[3]], shut);
   G.userData.frames = F;
   return G;
 }
--- src/scenes/masjid-al-haram/city.js	2026-12-22 03:27:23
+++ src/scenes/masjid-al-haram/city.js	2026-12-22 03:57:49
@@ -72,6 +72,7 @@
   for (let i = 0; i < 1900; i++) {
     const a = r() * Math.PI * 2, d = 290 + Math.pow(r(), 0.7) * 1500;
     const x = Math.cos(a) * d, z = Math.sin(a) * d;
+    if (x > -265 && x < 270 && z > -430 && z < -140) continue;   // the third expansion and its plazas
     const ground = Math.max(0, Math.min(1, (d - 420) / 900)) * (30 + Math.pow(fbm(nH, x / 700 + 20, z / 700 + 20, 5), 1.6) * 2.2 * 210) * (0.6 + 0.9 * Math.min(1, d / 4000));
     if (ground > 70) continue;   // the steep rock stays bare
     const h = (d < 600 ? 12 + r() * 32 : 8 + r() * 26) * (ground > 60 ? 0.6 : 1);
--- src/scenes/masjid-al-haram.js	2026-12-22 03:28:34
+++ src/scenes/masjid-al-haram.js	2026-12-22 03:57:49
@@ -21,7 +21,8 @@
 import { build as pilgrims } from './masjid-al-haram/pilgrims.js';
 import { build as tawafNear } from './masjid-al-haram/tawaf-near.js';
 import { buildSections, mergeLevels } from './masjid-al-haram/sections.js';
-import { polygon, frames } from './masjid-al-haram/path.js';
+import { SITE_BOUNDS } from './masjid-al-haram/halls/outlines.js';
+import { frames } from './masjid-al-haram/path.js';
 import { RING, KAABA, HIJR } from './masjid-al-haram/plan.js';
 
 const toWorld = ([x, y, z]) => new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), ROT);
@@ -119,7 +120,7 @@
       back.intensity *= 0.4; key.intensity = 0;
     },
     explore: {
-      bounds: polygon(G0 + RING.depth - 1.5).map(([x, z]) => { const v = toWorld([x, 0, z]); return [v.x, v.z]; }),
+      bounds: SITE_BOUNDS.map(([x, z]) => { const v = toWorld([x, 0, z]); return [v.x, v.z]; }),
       ground: [F.floor, ...SEC.flatMap((x) => x.ground)],
       solids: () => [K, H, Q, O, ...SEC.flatMap((x) => x.solids)],
       levels: mergeLevels(SEC.flatMap((x) => x.levels)), startLevel: 'g',
```
4. path.js: `outline()` can only draw a symmetric rounded rectangle; the true mataf edge is halls/outlines.js MATAF_EDGE (aslant along the Mas'a, no Ottoman arcade there). Changing it moves the arcade, the ring and the set view's foreground, so it wants its own round.
5. gates: open one bay of the outer wall at the two doors on the court, halls/outlines.js DOORS: (1, -172) and (2, -196), 10 m wide; the lining and collision are already open there, your closed doors stand in them. Until then the third expansion is entered by the King Abdullah gate only.
6. scene: the sun's shadow map covers 170 m round the Kaaba; people further out inside the halls get sunlight by day.
7. scene: no sitemap.js yet; MAIN, NORTH, FAHD_DOMES, STAIRS_* and DOORS in halls/outlines.js are ready for it.

## Left for a later pass
- Real level difference between the mataf and the halls (about 6-7 m; see above); upper floors of the third expansion's set-back block (23.4 m and up) are closed and its deck at 36 m cannot be walked on; mezzanines; the third expansion's great piers and double-height courts are drawn with the same arch module as the other halls, not their own.
- Column spacing: from published figures seen only in search summaries and from photos, not from a measured plan.
- The Quran bands and the roundels' names (left plain: no verified text yet); the older halls' grey-green marble piers; clocks, signs, loudspeakers.
- People: walkers keep to straight lines and may brush a column; the first opening of the inside takes 0.3-0.8 s (up to 4 s seen under heavy load).

## Summary
Built: src/scenes/masjid-al-haram/halls/ (index, outlines, field, arcade, indoor, ornament, interior, lamps, furniture, people, domes, stairs, shell, geo); ring.js cut back to the ring itself; plan.js COURT corrected and PASSAGES added. Notes: notes/halls.md; 50 photos in SOURCES.md.
The DONE test (mataf to an outer wall on foot, day and night) holds with NEEDS 1 and 2 applied, not without them.
DONE

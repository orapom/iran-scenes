// The mosque's half of the world: the building inside and out, its courts with their lamps, umbrellas and visitors, and the
// city; which of it is drawn depends on where the eye is (cull).
import { Vector3, Group } from 'three';
import { noiseTexture } from '../prophets-mosque/noise.js';
import { surface } from '../prophets-mosque/surface.js';
import { facade } from '../prophets-mosque/facade.js';
import { greenDome } from '../prophets-mosque/green-dome.js';
import { whiteDome } from '../prophets-mosque/white-dome.js';
import { minarets } from '../prophets-mosque/minarets.js';
import { saudiWalls } from '../prophets-mosque/saudi-walls.js';
import { saudiRoof } from '../prophets-mosque/saudi-roof.js';
import { inside as interior } from '../prophets-mosque/inside.js';
import { COURT_UMB } from '../prophets-mosque/plan-halls.js';
import { city } from '../prophets-mosque/city.js';
import { floor } from '../prophets-mosque/floor.js';
import { roof } from '../prophets-mosque/roof.js';
import { lamps } from '../prophets-mosque/lamps.js';
import { lampGlow } from '../prophets-mosque/lamp-glow.js';
import { umbrellas, mastFar } from '../prophets-mosque/umbrellas.js';
import { courtMast } from '../prophets-mosque/court-mast.js';
import { courtFront } from '../prophets-mosque/court-front.js';
import { carpets } from '../prophets-mosque/carpets.js';
import { barriers } from '../prophets-mosque/barriers.js';
import { life, steps as lifeSteps } from '../prophets-mosque/life.js';
import { OTT, CAM } from '../prophets-mosque/plan.js';
import { inside as inBaqi } from '../baqi/plan.js';

const low = (p) => p.y < 14 && inBaqi(p.x, p.z);

export function mosque(ctx, V, marble, umbs, late) {
  const { scene, renderer } = ctx, U = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 1 }, noise: noiseTexture(256) }; U.mat = surface(U);
  const m = U.mat, F = facade(m), GD = greenDome(m), WD = whiteDome(m), RF = roof(m), MN = minarets(m), WG = saudiWalls(m), SR = saudiRoof(m), IN = interior(U, late), CT = city(m), LP = lamps(m);
  const UM = umbrellas(U, umbs), UC = umbrellas(U, COURT_UMB.map(([x, z]) => [x, z, 0.66, 0.72]), courtMast()), BR = barriers(m), CF = courtFront(m), RG = carpets(m);
  scene.add(lampGlow(U), F, GD, WD, RF, WG, SR, IN, LP, BR, UM, UC, CF, RG, ...MN, ...CT);
  const UL = umbrellas(U, umbs, mastFar(), [32, 4]), far = [UL, SR.userData.far]; for (const o of far) { o.traverse((c) => { c.layers.disable(0); c.userData.noCollide = c.userData.noReflect = true; c.castShadow = false; }); scene.add(o); }
  const FL = floor(renderer, U, (sc) => { const L = []; sc.traverse((o) => { if (o.isSprite || o.isBatchedMesh || o.userData.noReflect) L.push(o); }); return L; }, marble); scene.add(FL.mesh);
  let LF = V.id === 'mosque' ? life(scene, V.camera.pos, ctx.STILL) : null;
  // what cannot be seen leaves layer 0 (not `visible`: explore mode still reads it for its floors). From the south court the
  // hall hides the roofs, the inner courts and the far walls; from Al-Baqi's ground also what is low, west or north;
  // over 90 m from its wall light umbrellas and roof domes stand in for the full ones.
  const wall = (re) => WG.children.filter((o) => re.test(o.name)), south = [SR, SR.userData.domes, UC, CF, ...RF.children.filter((o) => o.isInstancedMesh), ...wall(/^[new]\d/)], east = [UC, CF, RG, BR, ...wall(/^(n|w|sw)\d/)], out = [...east, LP, ...RF.children.filter((o) => o.isInstancedMesh), UM, SR.userData.domes], all = new Set([...south, ...out]);
  let zone = null;
  const crowd = (groups) => { for (const g of groups) { out.push(g); all.add(g); } zone = null; };
  // from Al-Baqi the court's visitors stand behind its wall: made after the first frame, shown all together
  if (LF) crowd(LF.groups); else { const g = new Group(); late.push([() => lifeSteps(g, new Vector3(...CAM.pos), ctx.STILL), (l) => { LF = l; crowd([g]); scene.add(g); }]); }
  return {
    U, floor: FL.mesh, get mirror() { return zone !== 'baqi' && zone !== 'graves'; }, posts: IN.userData.posts,
    solids: () => [F, WG, IN.userData.walls, BR, LP, UM.userData.masts, UC.userData.masts, ...MN, ...CT],
    roofLevel: { id: 'roof', ground: [SR.userData.deck], solids: () => [GD, WD, RF, SR, ...MN], cell: 0.25, bounds: [[-205, -308], [218, -308], [218, -62], [-205, -62]] },
    cull(cam) {
      const p = cam.position; IN.userData.update(cam);
      const z = low(p) ? (p.x > 330 ? 'graves' : 'baqi') : p.y < 5 && p.z > OTT.zS + 4 && p.x > -190 && p.x < 200 ? 'south' : 'all'; if (z === zone) return 0; zone = z;
      const off = new Set(z === 'graves' ? out : z === 'baqi' ? east : z === 'south' ? south : []); for (const o of all) o.traverse((c) => { if (off.has(o)) c.layers.disable(0); else c.layers.enable(0); });
      for (const o of far) o.traverse((c) => { if (z === 'graves') c.layers.enable(0); else c.layers.disable(0); }); FL.mirror(z !== 'baqi' && z !== 'graves'); return 1;
    },
    update(t, dt, camera) { UM.userData.update(); UL.userData.update(); UC.userData.update(); FL.update(); if (LF) LF.update(t, dt, camera); },
    applyColors(col, night) { if (LF) LF.applyColors(col, night); },
  };
}

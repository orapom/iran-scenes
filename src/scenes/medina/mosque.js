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
import { umbrellas, fields } from '../prophets-mosque/umbrellas.js';
import { courtMast } from '../prophets-mosque/court-mast.js';
import { courtFront } from '../prophets-mosque/court-front.js';
import { carpets } from '../prophets-mosque/carpets.js';
import { barriers } from '../prophets-mosque/barriers.js';
import { fence } from '../prophets-mosque/fence.js';
import { westSide } from '../prophets-mosque/west-side.js';
import { stairPavilions, wells } from '../prophets-mosque/stair-pavilion.js';
import { escalators } from '../prophets-mosque/escalator.js';
import { redBuildings } from '../prophets-mosque/red-buildings.js';
import { nearby } from './nearby/plaza.js';
import { streets } from './streets.js';
import { trees } from './trees.js';
import { openLand } from './open-land.js';
import { eastSite } from './east-site.js';
import { life, steps as lifeSteps } from '../prophets-mosque/life.js';
import { OTT, CAM, FOLDED, HALL } from '../prophets-mosque/plan.js';
import { westMasts } from './west-masts.js';
import { inside as inBaqi } from '../baqi/plan.js';

const low = (p) => p.y < 14 && inBaqi(p.x, p.z);
// umbrellas the mosque itself hides from an eye on the ground: from the south court the northern ones, and from its middle the west and east
// courts'; from Al-Baqi the western ones and the north court's western half
const fromEast = (u) => u[0] < -190 || (u.court === 'n' && u[0] < 100), HIDE = { south: (u, e) => (u.court === 'n' && Math.abs(e.x - 6) < 150) || ((u.court === 'w' || u.court === 'e') && Math.abs(e.x - 6) < 60), baqi: fromEast, graves: fromEast };

// some metres inside the old hall, or anywhere in it with the back to the court: carpets lie there, so the courts' marble need not draw its mirror picture (a third of the frame)
const DIR = new Vector3(), within = (p, cam) => p.y < 11 && p.x > HALL.x0 + 5 && p.x < HALL.x1 - 5 && p.z < HALL.z0 && p.z > HALL.z1 + (p.z < HALL.z1 + 5 && cam.getWorldDirection(DIR).z > 0.75 ? 0.4 : 5);
export function mosque(ctx, V, marble, umbs, late) {
  const { scene, renderer } = ctx, U = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 1 }, noise: noiseTexture(256) }; U.mat = surface(U);
  const m = U.mat, F = facade(m), GD = greenDome(m), WD = whiteDome(m), RF = roof(m), MN = minarets(m), WG = saudiWalls(m), SR = saudiRoof(m), IN = interior(U, late, ctx.STILL), CT = city(m), LP = lamps(m);
  const UM = fields(U, umbs), UF = umbrellas({ ...U, uOpen: { value: 0 } }, FOLDED), WM = westMasts(), FN = new Group(), ES = new Group(), UC = umbrellas(U, COURT_UMB.map(([x, z]) => [x, z, 0.66, 0.72]), courtMast()), BR = barriers(m), CF = courtFront(m), RG = carpets(m), SP = stairPavilions(m), WS = new Group(), EG = new Group(), RB = new Group(), FB = new Group(); let EC = null, NB = null, ST = null, FE = null;
  scene.add(lampGlow(U), F, GD, WD, RF, WG, SR, IN, LP, BR, UM, UF, WM.group, FN, ES, UC, CF, RG, SP, WS, EG, RB, FB, ...MN, ...CT);
  const far = [SR.userData.far]; for (const o of far) { o.traverse((c) => { c.layers.disable(0); c.userData.noCollide = c.userData.noReflect = true; c.castShadow = false; }); scene.add(o); }
  const FL = floor(renderer, U, (sc) => { const L = []; sc.traverse((o) => { if (o.isSprite || o.isBatchedMesh || o.userData.noReflect) L.push(o); }); return L; }, marble, wells); scene.add(FL.mesh);
  let LF = V.id === 'mosque' ? life(scene, V.camera.pos, ctx.STILL, 'near') : null, LA = null, lastNight = 0;
  // what cannot be seen leaves layer 0 (not `visible`: explore mode still reads it for its floors). From the south court the
  // hall hides the roofs, the inner courts and the far walls; from Al-Baqi's ground also what is low, west or north;
  // over 90 m from its wall light roof domes stand in for the full ones. The umbrellas choose for themselves (umbrellas.js, fields).
  const wall = (re) => WG.children.filter((o) => re.test(o.name)), south = [EG, SR, SR.userData.domes, UC, CF, ...RF.children.filter((o) => o.isInstancedMesh), ...wall(/^[new]\d/)], east = [UC, CF, RG, BR, WS, ...wall(/^(n|w|sw)\d/)], out = [...east, LP, EG, SP, FB, FN, ...RF.children.filter((o) => o.isInstancedMesh), SR.userData.domes], under = [GD, WD, SR.userData.domes, ...RF.children.filter((o) => o.isInstancedMesh)], all = new Set([...south, ...out, ...under]);   // under: the domes, from inside the old hall
  let zone = null, OL = null;
  // over 40 m up, light forms stand in for the walls, the pavilions, the red houses and the trees: [full, light]
  const PAIRS = [], pairs = (g, o) => { for (const [f, l] of o.userData.air || []) { l.castShadow = l.receiveShadow = true; l.userData.noReflect = l.userData.noCollide = true; l.layers.disable(0); g.add(l); PAIRS.push([f, l]); } }; pairs(scene, WG);
  // neither opening view shows the fence, the ground outside it or the eastern site: made after the first frame
  const add = (g, make) => late.push([function* () { return make(); }, (o) => { g.add(o); pairs(scene, o); zone = null; renderer.shadowMap.needsUpdate = true; }]);
  if (V.id === 'mosque') WS.add(westSide(m)); else add(WS, () => westSide(m));   // not seen from Al-Baqi's opening view
  add(EG, () => (EC = escalators(m))); add(RB, () => redBuildings(m)); add(FB, () => (NB = nearby(m))); add(FB, () => (ST = streets(m))); add(FB, () => trees()); add(ES, () => (OL = openLand(m))); add(FN, () => (FE = fence(U))); add(ES, () => eastSite(m));
  const crowd = (groups, away = []) => { for (const g of groups) { out.push(g); all.add(g); } south.push(...away); zone = null; };
  // from Al-Baqi the court's visitors stand behind its wall: made after the first frame, shown all together
  if (LF) { crowd(LF.groups, LF.away); const g = new Group(); late.push([() => lifeSteps(g, V.camera.pos, ctx.STILL, 'away'), (l) => { LA = l; crowd([g], [g]); scene.add(g); LA.applyColors(null, lastNight); renderer.shadowMap.needsUpdate = true; }]); } else { const g = new Group(); late.push([() => lifeSteps(g, new Vector3(...CAM.pos), ctx.STILL), (l) => { LF = l; crowd([g], l.away); scene.add(g); }]); }
  return {
    U, floor: FL.mesh, get land() { return OL; }, get stairs() { return [SP.userData.ground, EC && EC.userData.ground]; }, get mirror() { return zone !== 'baqi' && zone !== 'graves'; }, posts: [...IN.userData.posts, ...[...umbs, ...FOLDED].map(([x, z]) => [x, z, 0.98])],
    solids: () => [SP.userData.walls, EC && EC.userData.walls, RB, FB, F, WS, WG, IN.userData.walls, BR, LP, UC.userData.masts, FN, ES, ...MN, ...CT],
    // the plaza of the small mosques, beyond the west gates
    plazaLevel: { id: 'plaza', ground: () => [NB && NB.userData.ground, ST, OL], solids: () => [NB && NB.userData.walls, CT[1]], cell: 0.25, bounds: [[-500, 4], [-342, 4], [-342, 204], [-500, 204]] },
    roofLevel: { id: 'roof', ground: [SR.userData.deck], solids: () => [GD, WD, RF, SR, EC && EC.userData.walls, ...MN], cell: 0.25, bounds: [[-205, -308], [218, -308], [218, -62], [-205, -62]] },
    cull(cam) {
      const p = cam.position; IN.userData.update(cam);
      const z = low(p) ? (p.x > 330 ? 'graves' : 'baqi') : p.y < 5 && p.z > OTT.zS + 4 && p.x > -190 && p.x < 200 ? 'south' : p.y > 40 ? 'high' : p.y > 25 ? 'air' : within(p, cam) ? 'hall' : 'all'; const moved = [UM.userData.look(p, z, HIDE[z]), SP.userData.look(p, z === 'south' ? (h) => h.z < -320 || (h.z < -20 && Math.abs(p.x - 6) < 60) : null), FE && FE.userData.look(p)].some(Boolean); if (z === zone) return moved ? 1 : 0; zone = z;
      for (const [f] of PAIRS) f.layers.enable(0);
      const off = new Set(z === 'graves' ? out : z === 'baqi' ? east : z === 'south' ? south : z === 'hall' ? under : []); for (const o of all) o.traverse((c) => { if (off.has(o)) c.layers.disable(0); else c.layers.enable(0); });
      for (const c of [...SP.userData.walls.children, ...SP.userData.ground.children]) if (c.name === 'solid') c.layers.disable(0);
      if (FE) for (const c of FE.children) if (c.name === 'solid') c.layers.disable(0);
      const high = z === 'high'; for (const [f, l] of PAIRS) if (high) { f.layers.disable(0); l.layers.enable(0); } else l.layers.disable(0);
      if (high) SR.userData.domes.layers.disable(0); for (const o of far) o.traverse((c) => { if (z === 'graves' || high) c.layers.enable(0); else c.layers.disable(0); }); FL.mirror(z !== 'baqi' && z !== 'graves' && z !== 'air' && z !== 'high' && z !== 'hall'); return 1;
    },
    update(t, dt, camera) { UM.userData.update(); UC.userData.update(); FL.update(); if (LF) LF.update(t, dt, camera); if (LA) LA.update(t, dt, camera); IN.userData.life(t, dt, camera); },
    applyColors(col, night) { WM.lit(U.uLamp.value); lastNight = night; if (LF) LF.applyColors(col, night); if (LA) LA.applyColors(col, night); IN.userData.applyColors(col, night); },
  };
}

// The Apadana today (part 3, step 4): what visitors walk on and what keeps them off, terrace frame.
//
// From photographs (C; PLAN.md "Part 3"):
//  - in the east courtyard a low steel rail on short posts runs along the foot of the east stairway's facade, ~2.5 m
//    out, keeping people off the reliefs; a rope on short posts does the same before the north stairway;
//  - on the platform a raised timber walk leads from the head of the east stairway west into the hall, the ground
//    beside it gravel; a second short walk along the north portico;
//  - small brown sign boards on two posts at the stairways' feet and on the walk;
//  - at night floodlights low in the ground light the standing columns from below, warm and orange, and a row of
//    fittings under the shelter's edge washes the east facade; their fittings dark boxes by day. Each column's lamp
//    stands on the side the site's default view (from the west, on the plain) looks at, so that side is lit.
// The floodlights drive the Apadana's own lamp uniforms (apadana-stone.js apaLampU): 13 at the standing columns, 3
// for the east facade.
import { Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, ConeGeometry, PlaneGeometry, Object3D, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { terraceGroup, toSite } from './frame.js';
import { APA, STANDING, at, floorY, courtY, columnPlaces, rnd } from './apadana-plan.js';
import { apaLampU, NLAMP, apaComplete } from './apadana-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { lampU } from './stone.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fireGlow } from './complete-light.js';
import { hallBlocks, doorFrames } from './apadana-hall.js';

export function apadanaGround(era = 'today') {
  if (era === 'complete') return braziers();
  const site = terraceGroup('apadana-ground'), o = new Object3D(), r = rnd(4.4);
  const E = APA.edge, steel = new MeshStandardMaterial({ color: 0x8a8c8c, roughness: 0.55, metalness: 0.15 });

  // ---------------------------------------------------------------- rails before the stairways' facades
  {
    const posts = [], bars = [];
    // east: the facade's foot (the stair's front, u = edge + run); the rail 2.5 m out, along v
    const uE = E + APA.run + 2.5;
    for (let v = -43; v <= 43.01; v += 2.5) { const [tx, tz] = at(uE, v); posts.push([tx, courtY(uE, v), tz, 0.8]); }
    // north: before the north facade (v = -edge - run), a rope 2 m out, along u
    const vN = -E - 2 * APA.band - 2.0;   // pass 2: the facade is at 2 bands (14 m) out, not the flight run
    for (let u = -43; u <= 43.01; u += 3) { const [tx, tz] = at(u, vN); posts.push([tx, courtY(u, vN), tz, 0.6]); }
    const pm = new InstancedMesh(new CylinderGeometry(0.025, 0.025, 1, 8).translate(0, 0.5, 0), steel, posts.length);
    posts.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.scale.set(1, h, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); });
    pm.castShadow = true; site.add(pm);
    // the bars / ropes between posts (two runs: east rail at 0.8 and 0.45, north rope at 0.55 with a sag ignored)
    for (let i = 0; i < posts.length - 1; i++) {
      const a = posts[i], b = posts[i + 1]; if (a[3] !== b[3]) continue;
      const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
      for (const hh of a[3] > 0.7 ? [0.78] : [0.55]) bars.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + hh, (a[2] + b[2]) / 2, len, Math.atan2(-dz, dx), a[3] > 0.7 ? 0.018 : 0.012]);
    }
    o.scale.set(1, 1, 1);
    const bm = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6).rotateZ(Math.PI / 2), steel, bars.length);
    bars.forEach(([x, y, z, len, a, rr], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(len, rr, rr); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); });
    site.add(bm); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0);
  }

  // ---------------------------------------------------------------- the timber walks on the platform (planks across)
  {
    const deck = gateGroundMaterial('deck'), frame = gateGroundMaterial('steel');
    const walk = (u0, u1, v, w) => {   // a walk along u from u0 to u1 at v, w wide, 0.18 over the gravel
      const len = u1 - u0, [tx, tz] = at((u0 + u1) / 2, v), y = floorY((u0 + u1) / 2) + 0.18;
      const g = new PlaneGeometry(len, w).rotateX(-Math.PI / 2); g.translate(tx, y, tz);   // vOp = terrace frame: x along
      const m = new Mesh(g, deck); m.receiveShadow = true; site.add(m);
      for (const s of [-1, 1]) { const f = new Mesh(new BoxGeometry(len, 0.18, 0.06).translate(tx, y - 0.09, tz + s * (w / 2 - 0.03)), frame); f.receiveShadow = true; site.add(f); }
    };
    walk(-APA.half + 4, E - 1.0, 0, 2.4);   // from the east stairway's head west through the east portico into the hall
    walk(-30, 30, -APA.rowsP[0] + 4.3, 1.8); // along the north portico, between its inner columns and the hall's wall
  }

  // ---------------------------------------------------------------- sign boards (two posts, a brown panel)
  {
    const spots = [[E + APA.run + 4.5, -8, 1], [E + APA.run + 4.5, 8, 1], [6, -E - APA.run - 4, 0], [E - 6, 3.2, 2]];
    const panel = new MeshStandardMaterial({ color: 0x5a3d26, roughness: 0.7 });
    for (const [u, v, face] of spots) {
      const [tx, tz] = at(u, v), y = face === 2 ? floorY(u) : courtY(u, v), g = new Object3D();
      g.position.set(tx, y, tz); g.rotation.y = face === 0 ? 0 : Math.PI / 2;
      for (const s of [-0.45, 0.45]) { const p = new Mesh(new BoxGeometry(0.05, 1.3, 0.05).translate(s, 0.65, 0), steel); p.castShadow = true; g.add(p); }
      const b = new Mesh(new BoxGeometry(1.1, 0.7, 0.03).translate(0, 1.15, 0), panel); b.castShadow = true; g.add(b);
      site.add(g);
    }
  }

  // ---------------------------------------------------------------- floodlights (night)
  const LAMPS = [];   // [terrace position, aim, power, cone]
  // pass 2: each column's floodlight 9 m out on the ground, a wide beam aimed at the shaft's middle, so the light
  // runs up the whole shaft to the capital (the old lamps at 1.9 m lit only the lower half)
  for (const pl of columnPlaces()) {
    const st = STANDING[pl.id]; if (!st || st.h < 12) continue;
    const [px, pz] = at(pl.u, pl.v), dl = Math.hypot(-100 - px, 40 - pz), k = (r() - 0.5) * 0.5, ca = Math.cos(k), sa = Math.sin(k), ex = (-100 - px) / dl, ez = (40 - pz) / dl,
      du = (ex * ca - ez * sa) * 9, dv = (ex * sa + ez * ca) * 9, [tx, tz] = at(pl.u + du, pl.v + dv), [cx, cz] = at(pl.u, pl.v), y = floorY(pl.u);
    LAMPS.push([[tx, y + 0.3, tz], [cx, y + st.h * 0.5, cz], 110, 0.55]);
  }
  for (const v of [-30, 0, 30]) {   // the east facade, from fittings 9 m out in the courtyard
    const u = E + APA.run + 9, [tx, tz] = at(u, v), [ax, az] = at(E + APA.run - 1, v);
    LAMPS.push([[tx, courtY(u, v) + 0.4, tz], [ax, courtY(u, v) + 1.8, az], 14, 0.55]);
  }
  LAMPS.slice(0, NLAMP).forEach(([p, a, pw, cone], i) => {
    const P = toSite(...p), A = toSite(...a), D = A.clone().sub(P).normalize();
    apaLampU.aLampP.value[i].set(P.x, P.y, P.z, pw); apaLampU.aLampD.value[i].set(D.x, D.y, D.z, cone);
  });
  {
    const hm = new MeshBasicMaterial({ color: 0x2a2a2a }), h = new InstancedMesh(new BoxGeometry(0.32, 0.14, 0.26).translate(0, 0.07, 0), hm, LAMPS.length);
    LAMPS.forEach(([p], i) => { o.position.set(p[0], p[1] - (i >= LAMPS.length - 3 ? 0.4 : 0.25), p[2]); o.updateMatrix(); h.setMatrixAt(i, o.matrix); });
    site.add(h);
    h.onBeforeRender = () => { hm.color.setScalar(0.16 - 0.08 * lampU.lampK.value); };
  }
  site.userData = { lamps: LAMPS.length };
  return site;
}

// ------------------------------------------------------------------ the complete state: braziers, and the walk's walls
// As built there were no floodlights, rails or walks: sparse fire at night (A, low: no fitting survives; the gate's
// braziers and the stair's torches, complete-light.js, the same): a bronze bowl on a tripod 1.1 m high, 14 of them:
// on each stairway's long landing (two) and its central projection (one), in the porticoes before the hall's four
// main doorways, and four in the hall between its columns. Their light is the Apadana's lamp slots (apaLampU), a warm
// fire falling off with distance, flickering. The group also holds the walk's solids for the hall's walls, towers and
// doorways (apadana-hall.js; invisible, low boxes), as the scene's walk reads its solids from this part.
function braziers() {
  const site = terraceGroup('apadana-ground'), E = APA.edge, HO = APA.outer;
  const P = [[E + 3.15, -14], [E + 3.15, 14], [E + 9.8, 0], [-14, -E - 3.15], [14, -E - 3.15], [0, -E - 9.8],
    [-8.65, -HO - 3.2], [8.65, -HO - 3.2], [HO + 3.2, 0], [-HO - 3.2, 0], [-8.65, -8.65], [8.65, -8.65], [-8.65, 8.65], [8.65, 8.65]];
  const bronze = apaComplete(gateGroundMaterial('bronze', { metalness: 0.75 })), legs = [], bowls = [], flames = [], W = [];
  for (const [u, v] of P) {
    const [tx, tz] = at(u, v), y = floorY(u) - 0.05;
    for (let k = 0; k < 3; k++) { const a = k * 2.094; legs.push(new CylinderGeometry(0.025, 0.035, 1.0, 5).translate(0, 0.5, 0).rotateZ(0.12).rotateY(a).translate(tx + Math.cos(a) * 0.12, y, tz + Math.sin(a) * 0.12)); }
    bowls.push(new CylinderGeometry(0.42, 0.2, 0.26, 14, 1, true).translate(tx, y + 1.08, tz), new CylinderGeometry(0.44, 0.44, 0.03, 14).translate(tx, y + 1.22, tz), new CylinderGeometry(0.2, 0.2, 0.02, 14).translate(tx, y + 0.95, tz));
    flames.push(new ConeGeometry(0.3, 0.9, 9, 1, true).translate(tx, y + 1.65, tz), new ConeGeometry(0.18, 0.62, 7, 1, true).rotateY(0.8).translate(tx + 0.1, y + 1.55, tz - 0.06), new ConeGeometry(0.14, 0.5, 6, 1, true).rotateY(2).translate(tx - 0.1, y + 1.5, tz + 0.08));
    W.push(toSite(tx, y + 1.6, tz));
  }
  const ni = (g) => (g.index ? g.toNonIndexed() : g);
  const mb = new Mesh(mergeGeometries([...legs, ...bowls].map(ni)), bronze); mb.castShadow = true; mb.receiveShadow = true; mb.name = 'apadana-braziers'; site.add(mb);
  const fireM = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, fog: true, side: 2, blending: 2 });
  const fire = new Mesh(mergeGeometries(flames.map(ni)), fireM); fire.renderOrder = 3; fire.frustumCulled = false; site.add(fire);
  const POW = 11;   // ~0.5 of full light 4 m off, 0.15 at 8 m: a fire's pool that reaches the next columns, no hot spot at its foot
  for (let i = 0; i < NLAMP; i++) { const p = W[i]; if (p) apaLampU.aLampP.value[i].set(p.x, p.y, p.z, POW); else apaLampU.aLampP.value[i].set(0, -999, 0, 0); apaLampU.aLampD.value[i].set(0, -1, 0, -2); }
  fire.onBeforeRender = () => {
    const k = lampU.lampK.value, t = performance.now() / 1000; fireM.opacity = Math.min(1, k * 1.2) * 0.9;
    W.forEach((p, i) => { if (i < NLAMP) apaLampU.aLampP.value[i].w = POW * (1 + 0.12 * Math.sin(t * 8.1 + i * 2.3) + 0.07 * Math.sin(t * 19.3 + i * 4.1)); });
  };
  site.add(fireGlow(W.map((p) => p.clone().setY(p.y + 0.1)), 6.0));
  // the walk's solids: the walls, the towers, the jambs, the braziers (low boxes, never drawn)
  const inv = new MeshBasicMaterial({ visible: false }), sg = [];
  const bx = (u0, u1, v0, v1) => { const [x0, z0] = at(u0, v0), [x1, z1] = at(u1, v1); sg.push(new BoxGeometry(Math.abs(x1 - x0), 3, Math.abs(z1 - z0)).translate((x0 + x1) / 2, floorY((u0 + u1) / 2) + 1.4, (z0 + z1) / 2)); };
  for (const [u0, u1, v0, v1] of hallBlocks()) bx(u0, u1, v0, v1);
  for (const d of doorFrames()) for (const [a0, a1, b0, b1] of d.jambs) bx(a0, a1, b0, b1);
  for (const [u, v] of P) bx(u - 0.4, u + 0.4, v - 0.4, v + 0.4);
  const solid = new Mesh(mergeGeometries(sg.map(ni)), inv); solid.name = 'apadana-walls-solid'; site.add(solid);
  site.userData = { lamps: W.length, complete: true };
  return site;
}

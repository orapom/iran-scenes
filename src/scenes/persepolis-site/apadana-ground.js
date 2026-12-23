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
// The floodlights drive the Apadana's own lamp uniforms (apadana-stone.js apaLampU): 13 at the standing columns, and
// rows of small fittings along the two stairways' fronts.
import { Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, PlaneGeometry, Object3D, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three';
import { terraceGroup, toSite } from './frame.js';
import { APA, STANDING, at, floorY, courtY, columnPlaces, rnd } from './apadana-plan.js';
import { apaLampU, NLAMP, apaComplete } from './apadana-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { lampU } from './stone.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { siteGlow } from './complete-light.js';
import { fires } from './fire.js';
import { lampPool } from './lamp-pool.js';
import { hallBlocks, doorFrames, storeCells } from './apadana-hall.js';
import { shell } from './treasury-mass.js';
import { SB } from './tachara-geo.js';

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
    const spots = [[E + APA.run + 4.5, -(APA.front / 2 + 3), 1], [E + APA.run + 4.5, APA.front / 2 + 3, 1], [-(APA.front / 2 + 3), -E - APA.run - 4, 0], [E - 6, 3.2, 2]]   /* the boards stand at the stairways' ends, clear of the carving */;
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
    LAMPS.push([[tx, y + 0.3, tz], [cx, y + st.h * 0.5, cz], 30, 0.55]);
  }
  // the stairs' fronts: rows of small fittings on the ground close before them (2.2 m out), throwing their light up along the stone, so the
  // carving stands out by its own shadows (three floodlights 9 m out washed it flat and burnt it to a pale sheet)
  const FIT = [], rows = [];
  const row = (u0, v0, du, dv, half, gap, power) => {
    const [ax, az] = at(u0, v0), [bx, bz] = at(u0 + du, v0 + dv), y = courtY(u0, v0) + 0.22, A = toSite(ax, y, az), B = toSite(bx, y, bz); rows.push([A, B, gap, half, power]);
    for (let k = -Math.floor(half / gap); k <= half / gap; k++) { const [x, z] = at(u0 + du * k * gap, v0 + dv * k * gap); FIT.push([x, courtY(u0, v0) + 0.02, z, Math.atan2(dv, du)]); }
  };
  const O1 = E + 2 * APA.band + 2.2, O2 = E + APA.band + 2.2, WM = (APA.centre / 2 + APA.front / 2) / 2 + 0.6, WH = (APA.front - APA.centre) / 4 - 0.4;
  row(O1, 0, 0, 1, 13.2, 3.3, 3.6); row(O2, WM, 0, 1, WH, 3.3, 3.6); row(O2, -WM, 0, 1, WH, 3.3, 3.6);
  row(0, -O1, 1, 0, 13.2, 3.3, 2.5); row(WM, -O2, 1, 0, WH, 3.3, 2.5); row(-WM, -O2, 1, 0, WH, 3.3, 2.5);
  rows.forEach(([A, B, gap, half, power], i) => { apaLampU.aRowP.value[i].set(A.x, A.y, A.z, gap); apaLampU.aRowD.value[i].set(B.x - A.x, B.z - A.z, half, power); });
  LAMPS.slice(0, NLAMP).forEach(([p, a, pw, cone], i) => {
    const P = toSite(...p), A = toSite(...a), D = A.clone().sub(P).normalize();
    apaLampU.aLampP.value[i].set(P.x, P.y, P.z, pw); apaLampU.aLampD.value[i].set(D.x, D.y, D.z, cone);
  });
  {
    const hm = new MeshBasicMaterial({ color: 0x2a2a2a }), h = new InstancedMesh(new BoxGeometry(0.32, 0.14, 0.26).translate(0, 0.07, 0), hm, LAMPS.length + FIT.length);
    LAMPS.forEach(([p], i) => { o.position.set(p[0], p[1] - 0.25, p[2]); o.updateMatrix(); h.setMatrixAt(i, o.matrix); });
    FIT.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.scale.set(0.9, 0.9, 0.55); o.updateMatrix(); h.setMatrixAt(LAMPS.length + i, o.matrix); }); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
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
    [-8.65, -HO - 3.2], [8.65, -HO - 3.2], [HO + 3.2, 0], [-HO - 3.2, 0], [-8.65, -8.65], [8.65, -8.65], [-8.65, 8.65], [8.65, 8.65],
    // on the courts before the carved fronts of both stairways, 4 m off (pass of 23 December 2026): more fires than slots, the nearest are worked out (lamp-pool.js)
    ...[[73.6, 8.4], [73.6, -8.4], [66.8, 19], [66.8, -19], [66.8, 33], [66.8, -33]].flatMap(([u, v]) => [[u, v], [v, -u]])], court = 14;
  const bronze = apaComplete(gateGroundMaterial('bronze', { metalness: 0.75 })), legs = [], bowls = [], flames = [], W = [];
  for (const [i, [u, v]] of P.entries()) {
    const [tx, tz] = at(u, v), y = i < court ? floorY(u) - 0.05 : courtY(u, v) + 0.02;
    for (let k = 0; k < 3; k++) { const a = k * 2.094; legs.push(new CylinderGeometry(0.025, 0.035, 1.0, 5).translate(0, 0.5, 0).rotateZ(0.12).rotateY(a).translate(tx + Math.cos(a) * 0.12, y, tz + Math.sin(a) * 0.12)); }
    bowls.push(new CylinderGeometry(0.42, 0.2, 0.26, 14, 1, true).translate(tx, y + 1.08, tz), new CylinderGeometry(0.44, 0.44, 0.03, 14).translate(tx, y + 1.22, tz), new CylinderGeometry(0.2, 0.2, 0.02, 14).translate(tx, y + 0.95, tz));
    flames.push({ x: tx, y: y + 1.2, z: tz });
    W.push(toSite(tx, y + 1.6, tz));
  }
  const ni = (g) => (g.index ? g.toNonIndexed() : g);
  const mb = new Mesh(mergeGeometries([...legs, ...bowls].map(ni)), bronze); mb.castShadow = true; mb.receiveShadow = true; mb.name = 'apadana-braziers'; site.add(mb);
  const fire = fires(flames); site.add(fire);
  const POW = 11;   // ~0.5 of full light 4 m off, 0.15 at 8 m: a fire's pool that reaches the next columns, no hot spot at its foot
  const pool = lampPool(W.map((p, i) => ({ p, pw: i < court ? POW : 16 })), { P: apaLampU.aLampP.value, D: apaLampU.aLampD.value }), eye = new Vector3();
  for (const d of apaLampU.aRowD.value) d.w = 0;   // no fittings before the stairs
  fire.onBeforeRender = (r, s, cam) => { fire.tick(); pool(eye.setFromMatrixPosition(cam.matrixWorld), performance.now() / 1000); };
  site.add(siteGlow(W.map((p) => p.clone().setY(p.y + 0.1)), 6.0));
  // the walk's solids: the walls, the towers, the jambs, the braziers (low boxes, never drawn)
  const inv = new MeshBasicMaterial({ visible: false }), sg = [];
  const bx = (u0, u1, v0, v1) => { const [x0, z0] = at(u0, v0), [x1, z1] = at(u1, v1); sg.push(new BoxGeometry(Math.abs(x1 - x0), 3, Math.abs(z1 - z0)).translate((x0 + x1) / 2, floorY((u0 + u1) / 2) + 1.4, (z0 + z1) / 2)); };
  for (const [u0, u1, v0, v1] of hallBlocks()) bx(u0, u1, v0, v1);
  for (const d of doorFrames()) for (const [a0, a1, b0, b1] of d.jambs) bx(a0, a1, b0, b1);
  for (const [u, v] of P) bx(u - 0.4, u + 0.4, v - 0.4, v + 0.4);
  const solid = new Mesh(mergeGeometries(sg.map(ni)), inv); solid.name = 'apadana-walls-solid'; site.add(solid);
  { const b = new SB(), G = storeCells().grid; shell(b, { ...G, L: G.L.map((l) => (l.length && l[0] < 3 ? [2.5, 5.0] : [])) }, { skipUnder: 9 }); const q = new Mesh(b.build(), inv); q.position.set(APA.cx, 0, APA.cz); q.name = 'apadana-towers-solid'; site.add(q); }
  site.userData = { lamps: W.length, complete: true };
  return site;
}

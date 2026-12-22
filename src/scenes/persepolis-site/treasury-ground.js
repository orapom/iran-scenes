// The ground of the Treasury and the harem (part 8): the floors of every room and court on their level, 0.7 m under the street that runs below the Hall of a Hundred Columns, the streets on the four
// sides of the Treasury, the low cut in the terrace they all lie in, held in the west by a rough stone wall; and the night's lamps of both buildings. sinkTreasury() takes the terrace's own rough
// top, its southern wall and the neighbours' ground down under all this. Today: trodden earth, dry grass, pale gravel, the pines and cypresses round the museum, floodlights.
// As built: the Treasury's red floors, the harem's greenish-grey ones (the report), bronze braziers (analogy with the gate's; no fitting survives).
import { Mesh, MeshBasicMaterial, CylinderGeometry, LatheGeometry, Vector2, Vector3, BoxGeometry, AdditiveBlending, DoubleSide, MathUtils, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T_AT, T_ROOMS, T_COURTS, T_DOORS, H_ROOMS, H_COURTS, H_DOORS, MUSEUM, RELIEF, floorY, treasuryGroup, yT, yW } from './treasury-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { topH, toSite, toTerrace } from './frame.js';
import { lampU } from './stone.js';
import { groundH as hundredH } from './hundred-ground.js';
import { groundAt as tripylonH } from './tripylon-ground.js';
import { TP } from './tripylon-plan.js';
import { yS } from './hadish-plan.js';
import { ground, stone, gravel, roomSoil, mudCap, plasterWhole, lit, casts, hook, trU, NLR } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';
import { cells, shell, capped } from './treasury-mass.js';
import { trees3d } from './trees3d.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fireGlow } from './complete-light.js';

const ss = MathUtils.smoothstep, ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni)), Pt = (x, y, z) => toSite(x, y, z);
const EAST = 262.6, BANK = 270.5, southEdge = (x) => (x < 140 ? 345 + 3 * (x + 10) / 150 : 348 - 8 * (x - 140) / 135);
// the cut's western side, from north to south: [x, z0, z1]
const CUT = [[138.05, 199.3, 229.5], [132.95, 229.5, 256.0], [125.7, 256.0, 297.2], [129.5, 297.2, 349]];
const west = (z) => (CUT.find(([, a, b]) => z >= a && z < b) || CUT[CUT.length - 1])[0];
const FORT = -0.2;   // the head of the mud wall along the eastern street: it stands in for the eastern fortification until that is built
// the street's and the open ground's level at (x, z)
export function baseY(x, z) {
  let y = floorY(x, z) - 0.03; if (x > 171.1 || z < 199.4) y = MathUtils.lerp(hundredH(x, 199.0) + 0.02, y, ss(z, 199.8, 204.6)); if (x > EAST) y = MathUtils.lerp(FORT - 0.2, topH(x, z) + 0.03, Math.min(1, (x - EAST) / (BANK - EAST))); return y;
}
const upper = (x, z, C) => (z < 231 && x > 100 ? Math.max(tripylonH(Math.min(x - TP.cx, 20.4), Math.min(z - TP.cz, 33.4), C), -2.4) : topH(x, z)) + 0.04;   // the ground held up in the west
export function sinkTreasury(front, others) {
  const low = (x, z) => z > 199.5 && x > west(z) && x < BANK && z < southEdge(x) + 3;
  front?.traverse((o) => { const p = o.geometry?.attributes?.position; if (!p || o.userData.sunkR) return; o.userData.sunkR = true; let n = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (y < -19 || !(low(x, z) || (z < 297.2 && low(x + 6.5, z)))) continue; const wall = z > southEdge(x) - 4.5;
      if (wall) { const kh = ss(z, 294.2, 294.8) * (1 - ss(x, 126, 142)), done = kh * (topH(x, z) - yS + 0.35); p.setY(i, y - Math.max(0, (topH(x, z) - baseY(x, z) + 0.3) - done) * (1 - ss(x, 264, BANK))); } else p.setY(i, Math.min(y, Math.min(baseY(x, z), baseY(x - 1.5, z), baseY(x, z - 1.5)) - 0.35)); n++; }
    if (n) { p.needsUpdate = true; if (o.geometry.attributes.color) o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); } });
  const v = new Vector3(); for (const q of others) q?.traverse((o) => { const g = o.geometry?.attributes?.position, k = /^hundred-(floor-earth|street)$/.test(o.name) ? 1 : /^tripylon-court/.test(o.name) ? 2 : o.name === 'hadish-south-stone' ? 3 : 0; if (!g || !k || o.userData.sunkR) return; o.userData.sunkR = true; o.updateWorldMatrix(true, false); let n = 0;
    for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(o.matrixWorld); toTerrace(v.x, v.y, v.z, v); if (v.z < (k === 1 ? 199.9 : 199.3) || !low(v.x + (k === 2 ? 0.75 : k === 3 ? -1.5 : 0), v.z) || v.x < 131.2) continue; const t = baseY(v.x, v.z) - 0.45; if (v.y > t) { g.setY(i, g.getY(i) - (v.y - t)); n++; } }
    if (n) { g.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); } });
}
export function treasuryGround(era = 'today', SUN = null) {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-ground'), st = new SB(), rm = new SB(), red = new SB(), sb = new SB(), bank = new SB(), r = rnd(6.6);
  const bump = (x, z) => (C ? 0 : 0.07 * (vn(x * 0.31, z * 0.31, 3) - 0.5) + 0.02 * (vn(x * 1.3, z * 1.3, 2) - 0.5)), H = (x, z) => baseY(x, z) + bump(x, z) * (z > 200 ? 1 : 0);
  // ---------------------------------------------------------------- streets and open ground, in strips so that the cut's edges stay sharp
  const patch = (x0, x1, z0, z1, s = 1.3) => st.grid((a, b) => { const x = x0 + (x1 - x0) * a, z = z0 + (Math.min(z1, southEdge(x) - 0.4) - z0) * b; return [x, H(x, z), z]; }, Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s), [0, 1, 0], 0.5, 0);
  CUT.forEach(([x0, z0, z1]) => { patch(x0, 176.6, z0, Math.min(z1, 349), 1.4); }); patch(176.6, 254.2, 199.3, 205.1); patch(176.6, 254.2, 338.9, 349); patch(254.2, 261.9, 199.3, 349, 1.5); bank.grid((a, b) => { const x = 261.8 + 9.2 * a, z = 205.5 + (southEdge(x) - 1 - 205.5) * b; return [x, baseY(Math.max(x, EAST + 0.001), z) + bump(x, z) * 3, z]; }, 8, 90, [0, 1, 0], 0.5, 0); patch(261.9, 271, 199.3, 205.6, 1.2);
  st.grid((a, b) => { const x = -8.5 + 138.1 * a, z = 340.9 + (southEdge(x) - 341.3) * b; return [x, yW + 0.01 + bump(x, z), z]; }, 92, 4, [0, 1, 0], 0.5, 0);
  // ---------------------------------------------------------------- the rooms' and courts' floors
  const T = (q) => [q[0] + T_AT[0], q[1] + T_AT[0], q[2] + T_AT[1], q[3] + T_AT[1]], floor = (b, q, e = 0.06, up = 0.03) => { const [x0, x1, z0, z1] = [q[0] - e, q[1] + e, q[2] - e, q[3] + e], ramp = x1 > 129 && x0 < 134 && z1 > 296, s = C && !ramp ? 60 : ramp ? 0.7 : 1.5; b.grid((a, c) => { const x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * c; return [x, floorY(x, z) + up + bump(x, z), z]; }, Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s), [0, 1, 0], 0.5, 0); };
  for (const q of [...T_ROOMS, ...T_DOORS]) floor(C ? red : rm, T(q)); for (const q of T_COURTS) floor(C ? st : rm, T(q), 0, 0.01);
  if (C) for (const q of [[52.0, 64.87, 47.42, 52.1], [52.0, 64.87, 67.5, 72.16], [47.16, 52.0, 53.1, 66.53], [64.87, 69.57, 53.1, 66.53], [57.4, 61.83, 98.01, 111.34]]) floor(red, T(q), 0, 0.055);
  const inMuseum = (q) => q[0] > MUSEUM[0] - 1 && q[2] > MUSEUM[2] - 1; for (const q of [...H_ROOMS, ...H_DOORS]) { if (inMuseum(q)) continue; floor(rm, q, 0.06, q[1] < 129.5 && q[2] > 299 ? 0.1 : 0.03); } for (const q of H_COURTS) floor(C ? rm : st, q, 0, C ? 0.03 : 0.0);
  // the steps down from the street into the harem's first room, at the foot of the stair in the hall's corner
  for (let i = 0; i < 5; i++) { const y = -2.42 - 0.134 * (i + 1); sb.box(145.6, 148.75, yT - 0.3, y, 199.4 + i * 0.34, 199.76 + i * 0.34, { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }); }
  // ---------------------------------------------------------------- the wall that holds the higher ground in the west: rough courses
  const hold = (x0, z0, x1, z1, n) => { const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L; for (let s = 0; s < L - 0.05;) { const w = Math.min(L - s, 0.8 + r() * 1.3), x = x0 + ex * (s + w / 2), z = z0 + ez * (s + w / 2), top = upper(x - n[0] * 0.8, z - n[1] * 0.8, C), foot = baseY(x + n[0], z + n[1]) - 0.3; for (let y = foot; y < top - 0.02;) { const h = Math.min(top - y, 0.42 + r() * 0.35), h1 = top - y - h < 0.2 ? top - y : h; sb.at((a, b, d) => [x0 + ex * (s + a) - n[0] * d, b, z0 + ez * (s + a) - n[1] * d]);
    if (C) sb.box(0.004, w - 0.004, y, y + h1 - 0.006, 0, 0.7, { id: r(), fin: 0.4 }); else sb.rock(0.01, w - 0.01, y, y + h1 - 0.01, 0.02 + r() * 0.05, 0.75, { id: r(), fin: 1.1, amp: 0.06, wear: 0.03, step: 0.6, seed: s + y * 3, skip: '-y +d' }); y += h1; } s += w; } sb.at((a, b, d) => [a, b, d]); };
  hold(CUT[0][0], 200.0, CUT[0][0], 229.5, [1, 0]); hold(CUT[0][0], 229.5, CUT[1][0], 229.5, [0, 1]); hold(CUT[1][0], 229.5, CUT[1][0], 256, [1, 0]); hold(CUT[1][0], 256, CUT[2][0], 256, [0, 1]); hold(CUT[2][0], 256, CUT[2][0], 297.2, [1, 0]);
  // the eastern street's far side: a tall wall of mud brick in stretches set forward and back
  { const f = new SB(), A = []; for (const [z0, z1, x] of [[205.2, 226, 260.2], [226, 246, 260.9], [246, 270, 259.9], [270, 296, 260.9], [296, 318, 260.1], [318, 338.5, 260.8]]) A.push({ r: [x, 262.6, z0, z1], y0: 0, y1: 1 }); const q = cells(A, [], { tol: 0.05 }); if (C) shell(f, { ...q, L: q.L.map((l) => (l.length ? [yT - 0.5, FORT + 0.6] : [])) }); else capped(f, q, { h: FORT - yT - 0.35, floor: floorY, seed: 5, step: 1.1 }); const o = new Mesh(f.build(), C ? plasterWhole() : mudCap()); o.name = 'treasury-east-wall'; casts(o); hook(o); g.add(o); }
  // the higher ground's edge behind it
  st.grid((a, b) => { const x = 124.4 + 8.8 * a, z = 229.8 + 26 * b; return [x, upper(x, z, C) - (z > 254 ? 0.03 : 0), z]; }, 6, 18, [0, 1, 0], 0.5, 0); st.grid((a, b) => { const x = 118 + 7.9 * a, z = 256 + 40.4 * b; return [x, upper(x, z, C) - 0.02 - 0.3 * (1 - a), z]; }, 6, 28, [0, 1, 0], 0.5, 0);
  const M = (b, m, n) => { if (!b.tris) return; const o = new Mesh(b.build(), m); o.name = n; hook(o); g.add(o); return o; };
  M(st, C ? ground('plaster', { foot: -50, top: 90, color: 0xe2d6c2 }) : gravel(), 'treasury-streets'); M(rm, C ? ground('plaster', { foot: -50, top: 90, color: 0xc4c4ae }) : roomSoil(), 'treasury-rooms'); M(red, ground('plaster', { foot: -50, top: 90, color: 0xb87258 }), 'treasury-red-floor'); casts(M(sb, stone({ fresh: C, seed: 9.1, tint: [1.12, 1.03, 0.9] }), 'treasury-holding-wall'));
  M(bank, C ? ground('plaster', { foot: -50, top: 90, color: 0xcfc0a6 }) : roomSoil(), 'treasury-bank');
  for (let i = 0; i < NLR; i++) trU.taLp.value[i].set(0, -999, 0, 0);
  if (C) fires(g, site); else { fittings(g); if (SUN) grove(g, SUN); }
  return site;
}
// the pines and cypresses round the museum (satellite, photographs)
function grove(g, SUN) {
  const r = rnd(3.3), L = [], add = (kind, x, z, h) => L.push({ kind, x, y: baseY(x, z) - 0.1, z, h, tint: kind === 'cypress' ? [0.1, 0.14, 0.09] : [0.17 + r() * 0.04, 0.22 + r() * 0.04, 0.13], pad: 0.9 + r() * 0.35, branches: 4 + Math.floor(r() * 4) });
  for (const [x, z, h] of [[140.6, 234.6, 12.5], [141.6, 239.6, 13.5], [140.8, 243.6, 12], [145.6, 235.4, 11]]) add('eldar', x, z, h * 1.15); add('cypress', 162.2, 243.2, 13.5); add('cypress', 141.0, 246.0, 9.5); add('eldar', 160.4, 236.8, 11.5);
  for (const [x, z, h] of [[143.5, 336.4, 13], [147.8, 339.6, 14.5], [152.6, 336.8, 11], [156.5, 341.0, 12], [161.8, 337.4, 14.5], [166.4, 340.4, 15], [169.4, 336.0, 13], [173.6, 341.6, 12.5], [145.0, 343.6, 12], [151.2, 343.8, 10], [158.6, 344.6, 13], [138.2, 339.4, 12], [164.2, 334.6, 11]]) add(r() < 0.12 ? 'cypress' : 'eldar', x, z, h * 1.22);
  const T3 = trees3d(), s = toTerrace(SUN.x, SUN.y, SUN.z, new Vector3()).normalize(), q = new Group(); q.name = 'treasury-trees'; T3.plant(q, L, s, 741); g.add(q); let first = null; q.traverse((o) => { if (o.isMesh) { o.userData.noCollide = true; o.receiveShadow = false; first ??= o; } });
  if (first) { const own = first.onBeforeRender; first.onBeforeRender = (...a) => { if (T3.uniforms?.uTime) T3.uniforms.uTime.value = performance.now() / 1000; own?.apply(first, a); }; }
  const sh = L.map(({ x, y, z, h, kind }) => (kind === 'cypress' ? new CylinderGeometry(0.15, 0.95, h, 8).translate(x, y + h / 2, z) : new CylinderGeometry(1.9, 2.4, h * 0.34, 9).translate(x, y + h * 0.8, z))), m = new Mesh(merge(sh), new MeshBasicMaterial()); m.visible = false; m.userData.noCollide = true; casts(m); g.add(m);   // unseen: their shade
  const tr = new Mesh(merge(L.map(({ x, y, z }) => new CylinderGeometry(0.22, 0.25, 2.4, 7).translate(x, y + 1.2, z))), new MeshBasicMaterial({ visible: false })); tr.name = 'treasury-trunks'; g.add(tr);
}
function fittings(g) {
  const TX = T_AT[0], TZ = T_AT[1], post = [], rope = [], bx = [];
  // ropes on thin posts along the visitors' way by the relief and beside the great halls (photographs)
  const line = (P) => P.forEach(([x, z], i) => { const y = baseY(x, z); post.push(new CylinderGeometry(0.018, 0.022, 0.8, 6).translate(x, y + 0.4, z)); if (!i) return; const [a, b] = P[i - 1], L = Math.hypot(x - a, z - b); for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, s = (t) => 0.74 - 0.5 * t * (1 - t), dy = s(t1) - s(t0), l = Math.hypot(L / 4, dy); rope.push(new CylinderGeometry(0.007, 0.007, l, 4).rotateZ(Math.PI / 2 + Math.atan2(dy, L / 4)).rotateY(-Math.atan2(z - b, x - a)).translate(a + (x - a) * (t0 + t1) / 2, y + (s(t0) + s(t1)) / 2, b + (z - b) * (t0 + t1) / 2)); } });
  const run = (x0, z0, x1, z1, p = 2.8) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / p)); line(Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n])); };
  run(TX + 65.6, TZ + 55.6, TX + 65.6, TZ + 64.6, 1.8); run(176.0, 206, 176.0, 336); run(255.4, 208, 255.4, 336, 3.2); run(180, 340.2, 252, 340.2, 3.2);
  const T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = true; casts(o); hook(o); g.add(o); }; T(merge([...post, ...rope]), lit(taPlain(0x8d8a83, 0.6)), 'treasury-ropes');
  const R = RELIEF.east, L = [[[R.x - 1.3, yT + 0.3, R.z - 3.05], [R.x, yT + 1.3, R.z + 0.6], 2.3, 0.1], [[R.x - 5.5, yT + 0.3, R.z + 2.6], [R.x, yT + 1.5, R.z + 0.4], 1.2, 0.5], [[147.4, yT + 0.3, 242.6], [148.4, yT + 5, 249], 8, 0.45], [[156.2, yT + 0.3, 242.6], [155, yT + 5, 249], 8, 0.45], [[175.8, yT + 0.3, 262], [171.1, yT + 4, 268], 9, 0.1], [[175.8, yT + 0.3, 300], [171.1, yT + 4, 294], 9, 0.1],
    [[TX + 7.6, yT + 1.1, TZ + 8.4], [TX + 38, yT + 0.1, TZ + 20], 20, 0.45], [[TX + 7.9, yT + 1.1, TZ + 36.4], [TX + 28, yT + 0.1, TZ + 60], 20, 0.45], [[TX + 34.4, yT + 1.1, TZ + 94], [TX + 50, yT + 0.1, TZ + 110], 20, 0.4], [[125.6, yW + 1.3, 314], [96, yW, 316], 20, 0.3]];
  L.slice(0, NLR).forEach(([p, a, pw, cone], i) => { const P = Pt(...p), D = Pt(...a).sub(P).normalize(); trU.taLp.value[i].set(P.x, P.y, P.z, pw * 0.4); trU.taLd.value[i].set(D.x, D.y, D.z, cone); bx.push(new BoxGeometry(0.24, 0.16, 0.16).translate(p[0], p[1] - 0.2, p[2])); });
  trU.taLc.value.set(1.0, 0.56, 0.25); T(merge(bx), lit(taPlain(0x77756f, 0.6)), 'treasury-floodlights');
}
function fires(g, site) {
  const X = T_AT[0], Z = T_AT[1], S = 0.8, at = [[X + 54.6, yT, Z + 54.4], [X + 62.2, yT, Z + 65.2], [X + 23.6, yT, Z + 44.7], [X + 23.6, yT, Z + 59.6], [X + 20.2, yT, Z + 17.6], [X + 50.7, yT, Z + 17.6], [X + 45.4, yT, Z + 104.6], [147.2, yT, 246.2], [156.2, yT, 246.2], [148.4, yT, 267.7]].slice(0, NLR), met = [], fl = [], w = [];
  at.forEach(([x, y, z], i) => { for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(x + Math.cos(a) * 0.13, y, z - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.33, 0.14, 0.22, 16, 1, true).translate(x, y + S + 0.07, z), new CylinderGeometry(0.34, 0.34, 0.03, 16).translate(x, y + S + 0.16, z));
    for (const [k, h, dx, dz] of [[1, 1, 0, 0], [0.7, 0.72, 0.09, -0.05], [0.62, 0.6, -0.09, 0.06], [0.45, 0.62, 0.0, 0.01]]) fl.push(new LatheGeometry([[0.1, 0], [0.165, 0.09], [0.17, 0.18], [0.13, 0.32], [0.075, 0.46], [0.03, 0.6], [0, 0.7]].map(([q, e]) => new Vector2(q * k, e * h)), 12).translate(x + dx, y + S + 0.17, z + dz)); const p = Pt(x, y + S + 0.5, z); w.push(p); trU.taLp.value[i].set(p.x, p.y, p.z, 16); trU.taLd.value[i].set(0, 1, 0, -2); });
  trU.taLc.value.set(1.0, 0.52, 0.22); const m = new Mesh(merge(met), lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true }, 'complete')); casts(m); hook(m); m.name = 'treasury-braziers'; g.add(m);
  const fm = new MeshBasicMaterial({ color: 0xff7a26, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), f = new Mesh(merge(fl), fm); f.renderOrder = 3; f.userData.noCollide = true;
  f.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; fm.opacity = Math.min(1, k * 1.2) * 0.6; for (let i = 0; i < w.length; i++) trU.taLp.value[i].w = 16 * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }; g.add(f); site.add(fireGlow(w, 3.6));
}
export const meta = {
  id: 'persepolis-site/treasury-ground', name: { fa: 'زمین خزانه و حرم‌سرا', en: 'The ground of the Treasury and the harem' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 150, d: 148, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 70000 },
};
export function build(ctx = {}) { return treasuryGround(ctx.era); }

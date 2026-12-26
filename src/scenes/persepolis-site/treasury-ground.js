// The ground of the Treasury and the harem (part 8): the floors of every room and court on their level, 0.7 m under the street that runs below the Hall of a Hundred Columns, the streets on the four
// sides of the Treasury, the low cut in the terrace they all lie in, held in the west by a rough stone wall; and the night's lamps of both buildings. sinkTreasury() takes the terrace's own rough
// top, its southern wall and the neighbours' ground down under all this. Today: trodden earth, dry grass, pale gravel, the pines and cypresses round the museum, floodlights.
// As built: the Treasury's red floors, the harem's greenish-grey ones (the report), bronze braziers (analogy with the gate's; no fitting survives).
import { Mesh, MeshBasicMaterial, CylinderGeometry, Vector3, BoxGeometry, MathUtils, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T_AT, T_ROOMS, T_COURTS, T_DOORS, H_ROOMS, H_COURTS, H_DOORS, MUSEUM, RELIEF, floorY, treasuryGroup, yT, yW } from './treasury-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { southEdge, topH, toSite, toTerrace } from './frame.js';
import { houseY } from './east-fort-ground.js';
import { groundH as hundredH } from './hundred-ground.js';
import { groundAt as tripylonH } from './tripylon-ground.js';
import { TP } from './tripylon-plan.js';
import { yS } from './hadish-plan.js';
import { useMap, usedEarth } from './ground-used.js';
import { ground, stone, gravel, grassSoil, roomSoil, mudCap, plasterWhole, lit, casts, hook, trU, NLR } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';
import { cells, shell, capped } from './treasury-mass.js';
import { trees3d } from './trees3d.js';
import { gateGroundMaterial } from './gate-ground.js';
import { siteGlow } from './complete-light.js';
import { fires as flames } from './fire.js';
import { treasuryGrass } from './treasury-grass.js';
import { lampPool } from './lamp-pool.js';
import { haremTorches } from './harem-torches.js';
import { whole } from './slices.js';

const ss = MathUtils.smoothstep, ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni)), Pt = (x, y, z) => toSite(x, y, z);
const BANK = 270.5;
// the cut's western side, from north to south: [x, z0, z1]
const CUT = [[138.05, 199.3, 229.5], [132.95, 229.5, 256.0], [125.7, 256.0, 297.2], [129.5, 297.2, 363]];
const west = (z) => (CUT.find(([, a, b]) => z >= a && z < b) || CUT[CUT.length - 1])[0];
// the street's and the open ground's level at (x, z)
export function baseY(x, z, C = false) {
  let y = floorY(x, z) - 0.03; if (x > 171.1 || z < 199.4) y = MathUtils.lerp(hundredH(x, 199.0) + 0.02, y, ss(z, 199.8, 204.6)); if (x > 257.5) y = MathUtils.lerp(y, topH(x, z) + 0.03, Math.min(1, (x - 257.5) / (BANK - 257.5))); if (z > 205.6 && x > 258.4) y = houseY(x, z, topH(x, z) + 0.03, C); return y;
}
const upper = (x, z, C) => (z < 231 && x > 100 ? Math.max(tripylonH(Math.min(x - TP.cx, 20.4), Math.min(z - TP.cz, 33.4), C), -2.4) : topH(x, z)) + 0.04;   // the ground held up in the west
export const sinkTreasury = whole(function* sinkTreasury(front, others, C = false) {
  const low = (x, z) => z > 199.5 && x > west(z) && x < (z > 206 && z < 318 ? 276.6 : BANK) && z < Math.max(southEdge(x - 0.3), southEdge(x + 0.3)) + 3;
  for (const o of all(front)) { const p = o.geometry?.attributes?.position; if (!p || o.userData.sunkR) continue; o.userData.sunkR = true; let n = 0;
    for (let i = 0; i < p.count; i++) { if ((i & 1023) === 1023) yield; const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (y < -19 || !(low(x, z) || (z < 297.2 && low(x + 6.5, z)))) continue; const wall = z > Math.max(southEdge(x - 0.3), southEdge(x + 0.3)) - 4.5;
      if (wall) { const kh = ss(z, 294.2, 294.8) * (1 - ss(x, 126, 142)), done = kh * (topH(x, z) - yS + 0.35); p.setY(i, y - Math.max(0, (topH(x, z) - baseY(x, z) + 0.3) - done) * (1 - ss(x, 264, BANK))); } else p.setY(i, Math.min(y, Math.min(baseY(x, z, C), baseY(x - 1.5, z, C), baseY(x, z - 1.5, C)) - 0.35)); n++; }
    if (n) { p.needsUpdate = true; if (o.geometry.attributes.color) o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); yield; } }
  const v = new Vector3(); for (const q of others) for (const o of all(q)) { const g = o.geometry?.attributes?.position, k = /^hundred-(floor-earth|street)$/.test(o.name) ? 1 : /^tripylon-court/.test(o.name) ? 2 : o.name === 'hadish-south-stone' ? 3 : 0; if (!g || !k || o.userData.sunkR) continue; o.userData.sunkR = true; o.updateWorldMatrix(true, false); let n = 0;
    for (let i = 0; i < g.count; i++) { if ((i & 1023) === 1023) yield; v.fromBufferAttribute(g, i).applyMatrix4(o.matrixWorld); toTerrace(v.x, v.y, v.z, v); if (v.z < (k === 1 ? 199.9 : 199.3) || !low(v.x + (k === 2 ? 0.75 : k === 3 ? -1.5 : 0), v.z) || v.x < 131.2) continue; const t = baseY(v.x, v.z) - 0.45; if (v.y > t) { g.setY(i, g.getY(i) - (v.y - t)); n++; } }
    if (n) { g.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); yield; } }
});
const all = (o) => { const L = []; o?.traverse((m) => L.push(m)); return L; };
export const treasuryGround = whole(function* treasuryGround(era = 'today') {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-ground'), st = new SB(), rm = new SB(), gr = new SB(), red = new SB(), white = new SB(), sb = new SB(), bank = new SB(), r = rnd(6.6);
  const bump = (x, z) => (C ? 0 : 0.07 * (vn(x * 0.31, z * 0.31, 3) - 0.5) + 0.02 * (vn(x * 1.3, z * 1.3, 2) - 0.5)), H = (x, z) => baseY(x, z) + bump(x, z) * (z > 200 ? 1 : 0);
  // ---------------------------------------------------------------- streets and open ground, in strips so that the cut's edges stay sharp
  const patch = (x0, x1, z0, z1, s = 1.3) => st.grid((a, b) => { const x = x0 + (x1 - x0) * a, z = z0 + (Math.min(z1, southEdge(x) - 0.4) - z0) * b; return [x, H(x, z), z]; }, Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s), [0, 1, 0], 0.5, 0);
  CUT.forEach(([x0, z0, z1]) => { patch(x0, 176.6, z0, Math.min(z1, 363), 1.4); }); patch(176.6, 254.2, 199.3, 205.1); patch(176.6, 258.6, 338.9, 356); patch(254.2, 258.6, 199.3, 339, 1.5); patch(258.5, 262.0, 199.3, 205.7, 1.5); bank.grid((a, b) => { const x = 258.4 + 14 * a, z = 340.8 + (southEdge(x) - 1 - 340.8) * b; return [x, baseY(x, z) + bump(x, z) * 3, z]; }, 10, 8, [0, 1, 0], 0.5, 0); patch(261.9, 271, 199.3, 205.6, 1.2);
  st.grid((a, b) => { const x = 31.4 + 98.2 * a, z = 340.9 + (southEdge(x) - 341.3) * b; return [x, yW + 0.01 + bump(x, z), z]; }, 92, 4, [0, 1, 0], 0.5, 0);
  // ---------------------------------------------------------------- the rooms' and courts' floors
  const T = (q) => [q[0] + T_AT[0], q[1] + T_AT[0], q[2] + T_AT[1], q[3] + T_AT[1]], floor = (b, q, e = 0.06, up = 0.03) => { const [x0, x1, z0, z1] = [q[0] - e, q[1] + e, q[2] - e, q[3] + e], ramp = x1 > 129 && x0 < 134 && z1 > 296, s = C && !ramp ? 60 : ramp ? 0.7 : 1.5; b.grid((a, c) => { const x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * c; return [x, floorY(x, z) + up + bump(x, z), z]; }, Math.ceil((x1 - x0) / s), Math.ceil((z1 - z0) / s), [0, 1, 0], 0.5, 0); };
  for (const q of [...T_ROOMS, ...T_DOORS]) floor(C ? red : rm, T(q)); for (const q of T_COURTS) floor(C ? white : rm, T(q), 0, 0.01);
  if (C) for (const q of [[52.0, 64.87, 47.42, 52.1], [52.0, 64.87, 67.5, 72.16], [47.16, 52.0, 53.1, 66.53], [64.87, 69.57, 53.1, 66.53], [57.4, 61.83, 98.01, 111.34]]) floor(red, T(q), 0, 0.055);
  const inMuseum = (q) => q[0] > MUSEUM[0] - 1 && q[2] > MUSEUM[2] - 1; for (const q of [...H_ROOMS, ...H_DOORS]) { if (inMuseum(q)) continue; floor(C ? rm : gr, q, 0.06, q[1] < 129.5 && q[2] > 299 ? 0.1 : 0.03); } for (const q of H_COURTS) floor(C ? rm : st, q, 0, C ? 0.03 : 0.0);
  // the steps down from the street into the harem's first room, at the foot of the stair in the hall's corner
  for (let i = 0; i < 5; i++) { const y = -2.42 - 0.134 * (i + 1); sb.box(145.6, 148.75, yT - 0.3, y, 199.4 + i * 0.34, 199.76 + i * 0.34, { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }); }
  // ---------------------------------------------------------------- the wall that holds the higher ground in the west: rough courses
  const hold = (x0, z0, x1, z1, n) => { const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L; for (let s = 0; s < L - 0.05;) { const w = Math.min(L - s, 0.8 + r() * 1.3), x = x0 + ex * (s + w / 2), z = z0 + ez * (s + w / 2), top = upper(x - n[0] * 0.8, z - n[1] * 0.8, C), foot = baseY(x + n[0], z + n[1]) - 0.3; for (let y = foot; y < top - 0.02;) { const h = Math.min(top - y, 0.42 + r() * 0.35), h1 = top - y - h < 0.2 ? top - y : h; sb.at((a, b, d) => [x0 + ex * (s + a) - n[0] * d, b, z0 + ez * (s + a) - n[1] * d]);
    if (C) sb.box(0.004, w - 0.004, y, y + h1 - 0.006, 0, 0.7, { id: r(), fin: 0.4 }); else sb.rock(0.01, w - 0.01, y, y + h1 - 0.01, 0.02 + r() * 0.05, 0.75, { id: r(), fin: 1.1, amp: 0.06, wear: 0.03, step: 0.6, seed: s + y * 3, skip: '-y +d' }); y += h1; } s += w; } sb.at((a, b, d) => [a, b, d]); };
  yield;
  hold(CUT[0][0], 200.0, CUT[0][0], 229.5, [1, 0]); hold(CUT[0][0], 229.5, CUT[1][0], 229.5, [0, 1]); hold(CUT[1][0], 229.5, CUT[1][0], 256, [1, 0]); hold(CUT[1][0], 256, CUT[2][0], 256, [0, 1]); hold(CUT[2][0], 256, CUT[2][0], 297.2, [1, 0]);
  // beside the way up out of the street: the bank's cut side, in rough blocks
  for (let x = 262; x < 270.9; x += 0.9) { const t = baseY(x + 0.45, 203) + 0.02; if (t > -2.2) C ? sb.box(x, x + 0.9, -3.2, t, 205.2, 206.0, { id: r(), fin: 0.4, skip: '-y' }) : sb.rock(x + 0.01, x + 0.89, -3.2, t, 205.2, 206.0, { id: r(), fin: 1, amp: 0.06, wear: 0.05, step: 0.5, seed: x, skip: '-y -s +s -d' }); }
  // the higher ground's edge behind it
  st.grid((a, b) => { const x = 124.4 + 8.8 * a, z = 229.8 + 26 * b; return [x, upper(x, z, C) - (z > 254 ? 0.03 : 0), z]; }, 6, 18, [0, 1, 0], 0.5, 0); st.grid((a, b) => { const x = 118 + 7.9 * a, z = 256 + 40.4 * b; return [x, upper(x, z, C) - 0.02 - 0.3 * (1 - a), z]; }, 6, 28, [0, 1, 0], 0.5, 0);
  // as built: the open courts under worn lime, trodden from door to door and swept to the walls' feet; the streets of trodden earth, clean of grass (what was walked where: ours)
  const cL = (m) => lit(m, {}, 'complete'), mid = ([a, b, c, d]) => [(a + b) / 2, (c + d) / 2], courts = T_COURTS.map(T), ways = courts.flatMap((q) => { const m = mid(q); return [[[q[0], m[1]], [q[1], m[1]]], [[m[0], q[2]], [m[0], q[3]]]].map((line) => ({ line, w: 2.2, k: 0.9 })); });
  yield;
  const courtLime = () => usedEarth(cL, useMap(courts, { paths: ways, strip: 0.01, thick: 0, reach: 0.7 }), () => ground('plaster', { foot: -50, top: 90, color: 0xf6f3ea }), { kind: 'lime', tint: [1.6, 1.53, 1.41], worn: 0.2, dark: [0.8, 0.765, 0.7], green: 0, clean: 0.75 });
  const street = () => usedEarth(cL, useMap([[T_AT[0], T_AT[0] + 77.7, T_AT[1], T_AT[1] + 133]], { strip: 0.01, thick: 0, reach: 0.9, paths: [[[175, 203], [257, 203]], [[173.8, 203], [173.8, 338]], [[256.4, 203], [256.4, 338]], [[175, 340.6], [257, 340.6]]].map((line) => ({ line, w: 1.7, k: 0.9 })) }), () => ground('plaster', { foot: -50, top: 90, color: 0xe2d6c2 }), { tint: [1.28, 1.17, 1.0], green: 0 });
  const M = (b, m, n) => { if (!b.tris) return; const o = new Mesh(b.build(), m); o.name = n; hook(o); g.add(o); return o; };
  yield;
  M(white, C ? courtLime() : null, 'treasury-courts-white');   // the open courts' floor: coarse white plaster (OIC 21, 1939, pp. 17-20: M for Court 17)
  M(st, C ? street() : gravel(), 'treasury-streets'); M(rm, C ? ground('plaster', { foot: -50, top: 90, color: 0xc4c4ae }) : usedEarth((m) => lit(m, {}), useMap([...T_ROOMS, ...T_COURTS].map(T)), roomSoil), 'treasury-rooms'); M(gr, C ? null : grassSoil(), 'treasury-rooms-green'); M(red, ground('plaster', { foot: -50, top: 90, color: 0x8e604c }), 'treasury-red-floor'); casts(M(sb, stone({ fresh: C, seed: 9.1, tint: [1.12, 1.03, 0.9] }), 'treasury-holding-wall'));
  yield;
  M(bank, C ? ground('plaster', { foot: -50, top: 90, color: 0xcfc0a6 }) : roomSoil(), 'treasury-bank');
  for (let i = 0; i < NLR; i++) trU.taLp.value[i].set(0, -999, 0, 0);
  yield;
  if (C) fires(g, site); else { fittings(g); yield* treasuryGrass.steps(g, era); grove(g); }
  yield;
  return site;
});
// the pines and cypresses round the museum (satellite, photographs)
function grove(g) {
  const r = rnd(3.3), L = [], add = (kind, x, z, h) => L.push({ kind, x, y: baseY(x, z) - 0.1, z, h, tint: kind === 'cypress' ? [0.1, 0.14, 0.09] : [0.17 + r() * 0.04, 0.22 + r() * 0.04, 0.13], pad: 0.9 + r() * 0.35, branches: 4 + Math.floor(r() * 4) });
  for (const [x, z, h] of [[140.6, 234.6, 12.5], [141.6, 239.6, 13.5], [140.8, 243.6, 12], [145.6, 235.4, 11]]) add('eldar', x, z, h * 1.15); add('cypress', 162.2, 243.2, 13.5); add('cypress', 141.0, 246.0, 9.5); add('eldar', 160.4, 236.8, 11.5);
  for (const [x, z, h] of [[143.5, 336.4, 13], [147.8, 339.6, 14.5], [152.6, 336.8, 11], [156.5, 341.0, 12], [161.8, 337.4, 14.5], [166.4, 340.4, 15], [169.4, 336.0, 13], [173.6, 341.6, 12.5], [145.0, 343.6, 12], [151.2, 343.8, 10], [158.6, 344.6, 13], [138.2, 339.4, 12], [164.2, 334.6, 11]]) add(r() < 0.12 ? 'cypress' : 'eldar', x, z, h * 1.22);
  const T3 = trees3d(), q = new Group(); q.name = 'treasury-trees'; T3.plant(q, L, 741); g.add(q); let first = null; q.traverse((o) => { if (o.isMesh) { o.userData.noCollide = true; o.receiveShadow = false; first ??= o; } });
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
  const pool = L.map(([p, a, pw, cone]) => { const P = Pt(...p), D = Pt(...a).sub(P).normalize(); bx.push(new BoxGeometry(0.24, 0.16, 0.16).translate(p[0], p[1] - 0.2, p[2])); return { p: P, pw: pw * 0.4, d: [D.x, D.y, D.z, cone] }; });
  // the museum's own lamps under its ceilings (where they hang: A)
  const rooms = [[[147.5, 252.5], [155.7, 252.5]], [[147.5, 263.6], [155.7, 263.6], [151.6, 270.6]], [[140.7, 266]], [[162.8, 266]], [[167.6, 255]], [[167.6, 266]], [[167.6, 277]], [[136.1, 262]], [[136.1, 275]]], box = [[143, 160.5, 240, 257], [143, 160.6, 257, 274.4], [138.6, 142.9, 257, 274], [160.7, 165, 257, 274], [165.4, 169.9, 248, 282], [165.4, 169.9, 248, 282], [165.4, 169.9, 248, 282], [134, 138, 257, 282], [134, 138, 257, 282]]; rooms.forEach((q, i) => q.forEach(([x, z]) => pool.push({ p: Pt(x, yT + (i < 2 ? 5.6 : 3.5), z), pw: i < 2 ? 0.95 : 0.6, k: i < 2 ? 2 : 1, d: [0, -1, 0, -0.6], b: box[i] })));
  trU.taLc.value.set(1.0, 0.56, 0.25); T(merge(bx), lit(taPlain(0x77756f, 0.6)), 'treasury-floodlights'); drive(g.children[g.children.length - 1], lampPool(pool, SLOTS));
}
// the pool (lamp-pool.js) hung on a mesh that is drawn in every frame
const drive = (o, pool, also) => { const v = new Vector3(), own = o.onBeforeRender; o.frustumCulled = false; o.onBeforeRender = (r, s, c, ...a) => { own?.call(o, r, s, c, ...a); v.setFromMatrixPosition(c.matrixWorld); pool(v, performance.now() / 1000); also?.(); }; };
const SLOTS = { P: trU.taLp.value, D: trU.taLd.value, B: trU.trLb.value };
function fires(g, site) {
  const X = T_AT[0], Z = T_AT[1], S = 0.8, at = [[X + 54.6, yT, Z + 54.4], [X + 62.2, yT, Z + 65.2], [X + 23.6, yT, Z + 44.7], [X + 23.6, yT, Z + 59.6], [X + 20.2, yT, Z + 17.6], [X + 50.7, yT, Z + 17.6], [X + 45.4, yT, Z + 104.6], [X + 16, yT, Z + 90.5], [X + 16.5, yT, Z + 115.5], [146.4, yT, 245.6], [157.0, yT, 245.6], [145.0, yT, 267.65], [158.4, yT, 263.65], [155.2, yT, 254.6]], met = [], w = [], fl = [], hall = [143, 160.6, 257, 274.4], porch = [138, 166, 226, 257];
  at.forEach(([x, y, z], i) => { for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(x + Math.cos(a) * 0.13, y, z - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.33, 0.14, 0.22, 16, 1, true).translate(x, y + S + 0.07, z), new CylinderGeometry(0.34, 0.34, 0.03, 16).translate(x, y + S + 0.16, z));
    fl.push({ x, y: y + S + 0.14, z }); w.push({ p: Pt(x, y + S + 0.55, z), pw: 14, k: 2.2, b: i > 10 && i < 13 ? hall : i > 8 ? porch : null }); });
  trU.taLc.value.set(1.0, 0.52, 0.22); const m = new Mesh(merge(met), lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true }, 'complete')); casts(m); hook(m); m.name = 'treasury-braziers'; g.add(m);
  const f = flames(fl, { w: 0.72, h: 0.95 }); g.add(f); const t = haremTorches(g); drive(f, lampPool([...w, ...t.lamps], SLOTS)); site.add(siteGlow(w.map((q) => q.p), 3.6), t.glow);
}
export const meta = {
  id: 'persepolis-site/treasury-ground', name: { fa: 'زمین خزانه و حرم‌سرا', en: 'The ground of the Treasury and the harem' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 150, d: 148, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 70000 },
};
export function build(ctx = {}) { return treasuryGround(ctx.era); }

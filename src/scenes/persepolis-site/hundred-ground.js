// The ground of the Hall of a Hundred Columns, its court and the Unfinished Gate (part 5). The floor lies at the great stairway's level (the report: 11.64-11.71 m
// over the datum), the court a little higher, the street under the building's southern edge 2.4 m lower: levelTerrace() sinks the terrace's own rough top under it.
// Today: gravel and spring grass, paths of pale gravel, the timber walk into the portico, ropes on posts, floodlights, boards. As built: the court's
// trodden mud floor, bronze braziers (analogy with the gate's).
import { Mesh, MeshBasicMaterial, CylinderGeometry, BoxGeometry, ConeGeometry, AdditiveBlending, DoubleSide, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MathUtils } from 'three';
import { HC, hallGroup, yF, UG } from './hundred-plan.js';
import { topH, toSite } from './frame.js';
import { SB, vn } from './tachara-geo.js';
import { taGround, taPlain } from './tachara-ground.js';
import { gateGroundMaterial } from './gate-ground.js';
import { HALL, ROAD, NLH } from './hundred-stone.js';
import { lampU } from './stone.js';
import { fireGlow } from './complete-light.js';

const ss = MathUtils.smoothstep;
// how far this ground replaces the terrace's (0..1), and its height, at terrace (tx, tz)
const share = (x, z) => { const u = x - HC.cx, v = z - HC.cz; const w = v > -141 ? ss(u, -44.6, -43.6) : ss(u, -44.6, -36); return w * (1 - ss(u, 58, 74)) * ss(z, -21, -14) * (1 - ss(v, 51, 58)); };
const level = (x, z) => { const v = z - HC.cz, u = x - HC.cx; return v > HC.south - 0.6 || (u > -HC.cor && u < -34.4 && v > 34.9) ? HC.street : v > -HC.wing - 0.5 ? HC.y : HC.court; };
export function groundH(x, z) { const k = share(x, z), t = level(x, z), v = z - HC.cz, u = x - HC.cx, inner = v > -HC.wing && v < HC.south && Math.abs(u) < HC.out; return topH(x, z) * (1 - k) + t * k + 0.02 + (inner ? 0.02 : 0.07) * (vn(x * 0.3, z * 0.3, 2) - 0.5) * Math.min(1, k * 1.2); }
// sink the terrace's top mesh (terrace.js) under this ground, so it does not show through the floor
export function levelTerrace(front) {
  front.traverse((o) => { const p = o.geometry?.attributes?.position; if (!p || !o.geometry.attributes.color || o.userData.levelled) return; o.userData.levelled = true;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x < 138 || x > 262 || z < -24 || z > 216) continue; const k = share(x, z); if (k > 0.03) p.setY(i, Math.min(p.getY(i), level(x, z) + (1 - k) * (topH(x, z) - level(x, z)) - 0.12 - 0.3 * k)); }
    p.needsUpdate = true; o.geometry.computeVertexNormals(); });
}
// the palace gravel of the Tachara's court with the grass where it grows here: g(world) in the terrace's own metres
function meadow(light) {
  const m = taGround('floor'), prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { prev(sh, r); const a = sh.fragmentShader, b = a.replace(', south = 0.4;', `, gu = p.x, gv = p.y, inH = step(abs(gu), 36.0) * step(-61.0 + 4.0 * sin(gu * 0.11), gv) * step(gv, 36.0), gate = step(-10.0, gu) * step(gv, -106.0 + 3.0 * sin(gu * 0.2)) * step(gu, 30.0), way = max(1.0 - smoothstep(1.7, 2.6, abs(gu + 12.46 + 0.5 * sin(gv * 0.21))), (1.0 - smoothstep(1.5, 2.4, abs(gv - 12.6 + 0.4 * sin(gu * 0.3)))) * step(gu, -10.0)) * inH, wild = clamp(max(inH, gate) - way, 0.0, 1.0), south = mix(1.0, 0.1, wild);`).replace(' * 0.7, bl = ', ' * (0.04 + 0.8 * wild), bl = ').replace('diffuseColor.rgb *= c;', 'c = mix(c, vec3(0.5, 0.415, 0.315) * (0.8 + 0.35 * b.r + 0.3 * (d.g - 0.5)), clamp(smoothstep(0.985, 0.94, vWn.y) + smoothstep(42.0, 45.0, gu) * 0.7, 0.0, 1.0)); diffuseColor.rgb *= c;');
    if (a === b) throw new Error('hundred-ground: the shared ground has changed its shape'); sh.fragmentShader = b; };
  m.customProgramCacheKey = () => ck.call(m) + '-meadow'; return light.adopt(m);
}
const ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni));
export function hundredGround(era = 'today') {
  const C = era === 'complete', { site, g } = hallGroup('hundred-ground'), T = (geo, m, L, name) => { const o = new Mesh(geo, m); o.name = name; L.hook(o); g.add(o); return o; };
  // the floor (inside the building), the court and all round, on a 1.4 m grid; steps kept sharp at the building's edges
  const patch = (u0, u1, v0, v1, st) => { const b = new SB(); b.grid((s, t) => { const u = u0 + (u1 - u0) * s, v = v0 + (v1 - v0) * t; return [u, groundH(u + HC.cx, v + HC.cz) - (C && v > -HC.wing && v < HC.south && Math.abs(u) < HC.out ? 0.05 : 0), v]; }, Math.ceil((u1 - u0) / st), Math.ceil((v1 - v0) / st), [0, 1, 0]); return b.build(); };
  const E = 0.55, m1 = C ? HALL.ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : meadow(HALL), m2 = C ? ROAD.ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : meadow(ROAD);
  T(merge([patch(-44.6, 75, -62, 34.88, 1.4), patch(-34.38, 75, 34.88, HC.south - E - 0.1, 1.4), patch(-44.6, -HC.cor, 34.88, HC.south - E - 0.1, 1.4)]), m1, HALL, 'hundred-floor-earth');   // open over the corner stair
  T(patch(-44.6, 75, -178, -62, 1.4), m2, ROAD, 'hundred-court-earth'); T(patch(-44.6, 75, HC.south - E - 0.09, 60, 1.4), m1, HALL, 'hundred-street');
  // the scarp under the southern wall: rock dressed below, blocks above (photographs from the street)
  { const b = new SB(); let u = -HC.out; for (let k = 0; u < HC.out; k++) { const l = Math.min(HC.out - u, 1.2 + vn(k, 3, 1) * 1.6); if (u + l < -38.2 || u > -36.2) for (const [y0, y1] of [[-2.7, -1.3], [-1.29, yF + 0.02]]) C ? b.box(u + 0.003, u + l - 0.003, y0, y1, HC.south - E, HC.south + 0.05, { id: (k * 0.37 + y1) % 1, fin: 0.4, skip: '-y' }) : b.rock(u + 0.01, u + l - 0.01, y0, y1, HC.south - E - 0.1, HC.south + 0.04, { id: (k * 0.37 + y1 + 5) % 1, fin: 1, amp: 0.04, wear: 0.02, step: 0.45, seed: k * 3 + y0 }); u += l; }
    // the stone stair in the south-western corner: down to a landing, then out through the wall to the street
    const S = (u0, u1, v0, v1, y) => b.box(u0, u1, -2.6, y, v0, v1, { id: (u0 * 7.1 + v0 * 3.3 + 90) % 1, fin: C ? 0.1 : 0.6, skip: '-y' });
    for (let i = 0; i < 8; i++) { S(-HC.cor, -HC.w, 34.9 + i * 0.31, 35.21 + i * 0.31, yF - 0.15 * i); S(-34.7 - i * 0.31, -34.39 - i * 0.31, HC.w, 40.05, yF - 0.15 * i); } S(-HC.cor, -36.9, 37.38, 40.05, -1.2); for (let i = 0; i < 8; i++) S(-38.2, -36.2, 40.05 + i * 0.42, 40.47 + i * 0.42, -1.2 - 0.15 * (i + 1));
    const o = T(b.build(), HALL.stone({ fresh: C, seed: 3.8, tint: [0.98, 0.9, 0.8] }), HALL, 'hundred-scarp'); HALL.casts(o); }
  for (const L of [HALL, ROAD]) for (let i = 0; i < NLH; i++) L.u.taLp.value[i].set(0, -999, 0, 0);
  if (C) fires(g, site); else fittings(g, T);
  return site;
}
const Pt = (u, y, v) => toSite(HC.cx + u, y, HC.cz + v);
function lamp(L, i, p, a, pw, cone) { const A = Pt(...p), D = Pt(...a).sub(A).normalize(); L.u.taLp.value[i].set(A.x, A.y, A.z, pw); L.u.taLd.value[i].set(D.x, D.y, D.z, cone); }
// today's fittings: the timber walk, ropes on thin posts, glass before the reliefs, boards, bins, floodlights
function fittings(g, T) {
  const c = HC.court, deck = new SB(), W0 = -12.46;
  for (let v = -73; v < -34.5; v += 0.29) { const q = vn(v * 3, 1, 1); deck.box(W0 - 1.72, W0 + 1.72, c + 0.02, c + 0.17 - q * 0.012, v, v + 0.275, { id: q, skip: '-y' }); }
  const dm = taPlain(0xd6cdbd, 0.9); const d = T(deck.build(), HALL.lit(dm), HALL, 'hundred-deck'); HALL.casts(d);
  const posts = [], rope = [], line = (P) => { for (let i = 0; i < P.length; i++) { const [u, v] = P[i], y = groundH(u + HC.cx, v + HC.cz); posts.push(new CylinderGeometry(0.02, 0.025, 0.72, 6).translate(u, y + 0.36, v)); if (i) { const [a, b] = P[i - 1], L = Math.hypot(u - a, v - b); for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, s = (t) => 0.66 - 0.5 * t * (1 - t), dy = s(t1) - s(t0), l = Math.hypot(L / 4, dy); rope.push(new CylinderGeometry(0.006, 0.006, l, 4).rotateZ(Math.PI / 2 + Math.atan2(dy, L / 4)).rotateY(-Math.atan2(v - b, u - a)).translate(a + (u - a) * (t0 + t1) / 2, y + (s(t0) + s(t1)) / 2, b + (v - b) * (t0 + t1) / 2)); } } } };
  const run = (u0, v0, u1, v1, p = 3) => { const n = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / p)); line(Array.from({ length: n + 1 }, (_, i) => [u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n])); };
  run(W0 - 2.4, -73, W0 - 2.4, -39.5); run(W0 + 2.4, -73, W0 + 2.4, -39.5); run(W0 + 2.4, -33, W0 + 2.4, 33); run(W0 - 2.4, -33, W0 - 2.4, 10.4); run(W0 - 2.4, 14.8, W0 - 2.4, 33); run(W0 - 2.4, 10.4, -33, 10.4); run(W0 - 2.4, 14.8, -33, 14.8);
  run(-9.5, -106.5, 14, -106.5); run(-9.5, -106.5, -9.5, -138); run(14, -106.5, 14, -112);
  const mt = HALL.lit(taPlain(0x9aa0a2, 0.5)), o = T(merge([...posts, ...rope]), mt, HALL, 'hundred-ropes'); o.userData.noCollide = true;
  // glass before the carved jambs
  const gl = []; for (const [u, v, r, w] of [[-14.05, -36, 0, 3.0], [-10.85, -36, 0, 3.0], [-35.8, 11.5, 1, 3], [-35.8, 13.4, 1, 3], [-35.8, -13.4, 1, 3], [35.8, -13.4, 1, 3]]) gl.push(r ? new BoxGeometry(w, 1.35, 0.012).translate(u, yF + 0.85, v) : new BoxGeometry(0.012, 1.35, w).translate(u, yF + 0.85, v));
  const gm = new Mesh(merge(gl), new MeshStandardMaterial({ color: 0xa8c4b8, roughness: 0.06, transparent: true, opacity: 0.22, depthWrite: false })); gm.renderOrder = 2; g.add(gm);
  // two visitors' cases with tilted boards by the gate, a bench line west of the hall, the floodlights' housings
  const bx = [], cs = []; for (const [u, v] of [[-3, -104.8], [0.4, -104.8], [-19.5, -73.5]]) cs.push(new BoxGeometry(2.2, 0.02, 0.82).rotateX(0.2).translate(u, c + 0.52, v), new BoxGeometry(2.3, 0.42, 0.9).translate(u, c + 0.21, v)); for (const v of [-28, -18, -2, 6, 22, 31]) bx.push(new BoxGeometry(0.42, 0.09, 3.6).translate(-47.6, topH(HC.cx - 47.6, HC.cz + v) + 0.45, v), new BoxGeometry(0.3, 0.42, 0.14).translate(-47.6, topH(HC.cx - 47.6, HC.cz + v) + 0.2, v - 1.4), new BoxGeometry(0.3, 0.42, 0.14).translate(-47.6, topH(HC.cx - 47.6, HC.cz + v) + 0.2, v + 1.4));
  const HL = [[[-8, 0.3, -31], [-13, 6, -36.5], 34, 0.6], [[8, 0.3, -31], [13, 6, -36.5], 34, 0.6], [[-8, 0.3, 30], [-13, 6, 35.8], 30, 0.6], [[17, 0.3, 30], [12, 6, 35.8], 30, 0.6], [[-29, 0.3, -9], [-35.8, 4, -12.5], 24, 0.5], [[-29, 0.3, 9], [-35.8, 4, 12.5], 24, 0.5], [[29, 0.3, -9], [35.8, 4, -12.5], 24, 0.5], [[0, 0.3, 0], [0, 0.6, 24], 26, -0.2], [[-22, 0.3, -58.5], [-28, 4, -52], 26, 0.55], [[-19, 0.3, -53.5], [-15.6, 7, -50], 22, 0.6]];
  const RL = [[[-6, 0.4, -103], [-3, 4, -111], 36, 0.55], [[9, 0.4, -103], [5, 4, -111], 36, 0.55], [[2, 0.4, -120], [1, 3, -114], 20, 0.3], [[-28, 5, -96], [-32, 0, -90], 30, -0.2], [[24, 5, -96], [24, 0, -84], 40, -0.2]];
  HL.forEach(([p, a, w, k], i) => { lamp(HALL, i, [p[0], yF + p[1], p[2]], a, w * 0.3, k); bx.push(new BoxGeometry(0.34, 0.24, 0.24).translate(p[0], yF + 0.12, p[2])); }); RL.forEach(([p, a, w, k], i) => { lamp(ROAD, i, [p[0], c + p[1], p[2]], a, w * 0.3, k); if (p[1] < 1) bx.push(new BoxGeometry(0.34, 0.24, 0.24).translate(p[0], c + 0.12, p[2])); });
  const f = T(merge(bx), ROAD.lit(taPlain(0x5f5147, 0.75)), ROAD, 'hundred-fittings'), k = T(merge(cs), ROAD.lit(taPlain(0xaaa69a, 0.8)), ROAD, 'hundred-boards'); ROAD.casts(f); ROAD.casts(k);
}
function fires(g, site) {
  const at = [[-7.8, yF, -56.5, 0], [7.8, yF, -56.5, 0], [-9.3, yF, -40.6, 0], [9.3, yF, -40.6, 0], [-3.1, yF, -21.8, 0], [15.6, yF, -9.3, 0], [-15.6, yF, 3.1, 0], [3.1, yF, 15.6, 0], [-21.8, yF, 24.9, 0], [21.8, yF, 27, 0], [-7, HC.court, -106, 1], [6.8, HC.court, -105, 1], [-29, HC.court, -84, 1], [29, HC.court, -103, 1]], S = 0.9, met = [], fl = [], w = [], n = [0, 0];
  for (const [u, y, v, k] of at) {
    for (let q = 0; q < 3; q++) { const a = q * 2.094; met.push(new CylinderGeometry(0.022, 0.034, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(u + Math.cos(a) * 0.14, y, v - Math.sin(a) * 0.14)); }
    met.push(new CylinderGeometry(0.36, 0.15, 0.24, 16, 1, true).translate(u, y + S + 0.08, v), new CylinderGeometry(0.37, 0.37, 0.03, 16).translate(u, y + S + 0.18, v)); fl.push(new ConeGeometry(0.24, 0.75, 9, 1, true).translate(u, y + S + 0.56, v), new ConeGeometry(0.14, 0.5, 7, 1, true).translate(u + 0.08, y + S + 0.46, v - 0.05));
    const p = Pt(u, y + S + 0.55, v), L = k ? ROAD : HALL; L.u.taLp.value[n[k]].set(p.x, p.y, p.z, 20); L.u.taLd.value[n[k]].set(0, 1, 0, -2); w.push([p, L, n[k]++]);
  }
  for (const L of [HALL, ROAD]) L.u.taLc.value.set(1.0, 0.52, 0.22);
  const m = new Mesh(merge(met), HALL.lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true })); HALL.casts(m); m.name = 'hundred-braziers'; g.add(m);
  const fm = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), f = new Mesh(merge(fl), fm); f.renderOrder = 3; f.userData.noCollide = true;
  f.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; fm.opacity = Math.min(1, k * 1.2) * 0.85; w.forEach(([, L, i], j) => { L.u.taLp.value[i].w = 20 * (1 + 0.1 * Math.sin(t * 8.1 + j * 2.3) + 0.06 * Math.sin(t * 19.3 + j * 4.1)); }); };
  g.add(f); site.add(fireGlow(w.map((q) => q[0]), 4));
}
export const meta = {
  id: 'persepolis-site/hundred-ground', name: { fa: 'زمین تالار صدستون و حیاطش', en: 'The ground of the Hall of a Hundred Columns and its court' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 99, d: 238, h: 6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 70000 },
};
export function build(ctx = {}) { return hundredGround(ctx.era); }
void UG;

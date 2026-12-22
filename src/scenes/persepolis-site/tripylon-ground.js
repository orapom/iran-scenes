// The ground round the Tripylon (part 7) and its night lamps: the court before the northern stairway, the worn earth of its eastern side, the way down along it to the street by the harem.
// sinkTripylon() takes the terrace's own rough top down under all this. Today: gravel, a timber walk before the stairs, ropes on posts, floodlights. As built: trodden plaster, bronze
// braziers (analogy with the gate's; no fitting survives).
import { Mesh, MeshBasicMaterial, CylinderGeometry, LatheGeometry, Vector2, BoxGeometry, AdditiveBlending, DoubleSide, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TP, tripylonGroup, yF, yW } from './tripylon-plan.js';
import { SB, vn } from './tachara-geo.js';
import { topH, toSite } from './frame.js';
import { lampU } from './stone.js';
import { ground, soil, gravel, lit, casts, hook, tpU, NLT } from './tripylon-stone.js';
import { taPlain } from './tachara-ground.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fireGlow } from './complete-light.js';

const ss = MathUtils.smoothstep, mix = (a, b, t) => a + (b - a) * t, Pt = (u, y, v) => toSite(TP.cx + u, y, TP.cz + v), ni = (q) => (q.index ? q.toNonIndexed() : q), merge = (a) => mergeGeometries(a.map(ni));
const A = [-19.5, 20.6, -36, 33.6];   // this ground's own rectangle (u, v); its eastern edge meets the ground of the Hall of a Hundred Columns
const nextTo = (v) => mix(v > 3.3 ? TP.harem : 0.03, topH(TP.cx + 20.6, TP.cz + v), ss(v, 13.6, 20.6));   // that ground's level at the edge
const HF = 2.35;
// today a dry-stone wall holds the platform's eastern edge (photograph from the mountain): its line, its run and the ground at its foot
export const RUBBLE = { u: 11.3, v0: -8.6, v1: 13.2, foot: (v) => TP.y - mix(0.95, 2.15, ss(v, -8, 5)) };
export function groundAt(u, v, C = false) {
  const top = topH(TP.cx + u, TP.cz + v), way = mix(C ? mix(0.03, TP.harem, ss(v, -17.6, -7)) : mix(0.03, TP.harem, ss(v, -17, 6.5)), top, ss(v, 13.6, 20.6)), e = v > 17.9 ? 13 : 15;
  let y = v < TP.n ? TP.court : mix(HF, way, C ? ss(u, e, e + 0.6) : ss(u, e - 1.4, e + 2.6)); if (!C && u > 11 && v > -11 && v < 15.5) y = mix(y, mix(RUBBLE.foot(v), way, ss(u, 11.3, 16.6)), ss(v, -10.4, -8.4) * (1 - ss(v, 13, 15))); y = mix(y, nextTo(v), ss(u, 19.3, 20.6));
  if (v < TP.n) y = mix(y, top + 0.03, 1 - ss(v, -36, -31)); y = mix(top + 0.03, y, ss(u, -19.5, -17.6)); return y;
}
// the terrace's rough top (and the first row of the neighbouring ground, which climbs back to it) under this one
export function sinkTripylon(front, next, C = false) {
  front.traverse((o) => { const p = o.geometry?.attributes?.position; if (!p || !o.geometry.attributes.color || o.userData.sunkT) return; o.userData.sunkT = true;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) - TP.cx, v = p.getZ(i) - TP.cz; if (u < -46 || u > 22 || v < -35 || v > 32.5) continue; if (u < -18.4) { if (v > -17 && v < -3 || (v >= -3 && u > -33)) p.setY(i, Math.min(p.getY(i), 2.4)); continue; } p.setY(i, Math.min(p.getY(i), Math.min(groundAt(u - 1, v, C), groundAt(u + 1, v, C), groundAt(u, v - 1.5, C), groundAt(u, v + 1.5, C)) - 0.25)); }
    p.needsUpdate = true; o.geometry.computeVertexNormals(); });
  next?.traverse((o) => { if (!/^hundred-(floor-earth|street)$/.test(o.name) || o.userData.sunkT) return; o.userData.sunkT = true; o.updateWorldMatrix(true, false); const p = o.geometry.attributes.position, T = o.parent.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + T.x - TP.cx, v = p.getZ(i) + T.z - TP.cz; if (u > 21.0 || v < -19 || v > 33) continue; p.setY(i, Math.min(p.getY(i), nextTo(v) - 0.04)); }
    p.needsUpdate = true; o.geometry.computeVertexNormals(); });
  // the rope's posts that stood on the old level there come down with it; two benches stood on what is the slope: out of sight under it
  if (!C) next?.traverse((o) => { if (!/^hundred-(fittings|ropes)$/.test(o.name) || o.userData.sunkT) return; o.userData.sunkT = true; const p = o.geometry.attributes.position, T = o.parent.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + T.x, z = p.getZ(i) + T.z, u = x - TP.cx, v = z - TP.cz; if (u > 20.6 || v < TP.n - 2.5 || v > 33) continue; p.setY(i, o.name === 'hundred-fittings' ? groundAt(u, v) - 1.5 : p.getY(i) + Math.min(0, groundAt(u, v) - topH(x, z))); }
    p.needsUpdate = true; o.geometry.computeBoundingSphere(); });
}
export function tripylonGround(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-ground'), fl = new SB(), [u0, u1, v0, v1] = A, H = (u, v) => groundAt(u, v, C) + (C ? 0 : 0.05 * (vn(u * 0.4, v * 0.4, 3) - 0.5) + 0.018 * (vn(u * 1.4, v * 1.4, 2) - 0.5)) * Math.min(1, (20.6 - u) * 2);
  const yard = new SB(), patch = (a, c, d, e, n = 0.7, b = fl) => b.grid((s, t) => { const u = a + (c - a) * s, v = d + (e - d) * t; return [u, H(u, v), v]; }, Math.ceil((c - a) / n), Math.ceil((e - d) / n), [0, 1, 0], 0.5, 0);
  patch(u0, u1, v0, TP.n - 0.002, 0.9, C ? fl : yard);   // the court before the stairs is raked gravel today (photographs)
  patch(C ? 14.5 : 9, u1, TP.n, v1, 0.6); if (!C) patch(-19.5, 9, TP.n, v1, 1.6);
  const mk = (b, m, n) => { const f = new Mesh(b.build(), m); f.name = n; hook(f); g.add(f); }; mk(fl, C ? ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : soil(), 'tripylon-court'); if (yard.tris) mk(yard, gravel(), 'tripylon-court-gravel');
  for (let i = 0; i < NLT; i++) tpU.taLp.value[i].set(0, -999, 0, 0);
  if (C) fires(g, site); else fittings(g); return site;
}
function fittings(g) {
  const deck = new SB(), post = [], rope = [];
  // the timber walk along the stairway's foot and up to it (photographs), and the one through the southern doorway
  for (let u = -12.6; u < 12.6; u += 0.29) deck.box(u, u + 0.275, 0.02, 0.15 - 0.012 * vn(u * 3, 1, 1), -27.1, -25.15, { id: vn(u * 3, 1, 1), skip: '-y' });
  for (let v = 7.2; v < 11.4; v += 0.29) deck.box(-0.95, 0.95, yF + 0.02, yF + 0.13 - 0.01 * vn(v * 3, 2, 1), v, v + 0.275, { id: vn(v * 3, 2, 1), skip: '-y' });
  const line = (P, y) => P.forEach(([u, v], i) => { const yy = y ?? groundAt(u, v); post.push(new CylinderGeometry(0.02, 0.025, 0.78, 6).translate(u, yy + 0.39, v)); if (!i) return; const [a, b] = P[i - 1], y0 = y ?? groundAt(a, b), L = Math.hypot(u - a, v - b); for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5, s = (t) => y0 + (yy - y0) * t + 0.72 - 0.55 * t * (1 - t), dy = s(t1) - s(t0), l = Math.hypot(L / 5, dy); rope.push(new CylinderGeometry(0.008, 0.008, l, 4).rotateZ(Math.PI / 2 + Math.atan2(dy, L / 5)).rotateY(-Math.atan2(v - b, u - a)).translate(a + (u - a) * (t0 + t1) / 2, (s(t0) + s(t1)) / 2, b + (v - b) * (t0 + t1) / 2)); } });
  const along = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => [a + (c - a) * i / n, b + (d - b) * i / n]);
  line(along(-3.4, -25.0, 3.4, -25.0, 3)); line(along(-6.9, -6.7, -1.7, -6.7, 3), yF); line(along(1.7, -6.7, 6.9, -6.7, 3), yF); line(along(6.9, -6.7, 6.9, 6.7, 6), yF); line(along(-6.9, 6.7, -1.7, 6.7, 3), yF); line(along(16.9, -16, 16.9, 12, 13));
  const T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = n !== 'tripylon-deck'; casts(o); hook(o); g.add(o); };
  T(deck.build(), ground('deck'), 'tripylon-deck'); T(merge(post), lit(taPlain(0x6d6a64, 0.6)), 'tripylon-posts-today'); T(merge(rope), lit(taPlain(0x9a8a6a, 0.9)), 'tripylon-ropes');
  const L = [[[-8.6, 0.35, -28.4], [-1.5, 1.6, -21.3], 5.5, 0.3], [[8.6, 0.35, -28.4], [1.5, 1.6, -21.3], 5.5, 0.3], [[-15.6, 0.35, -28.6], [-8.4, 1.2, -24.7], 5, 0.3], [[15.6, 0.35, -28.6], [8.4, 1.2, -24.7], 5, 0.3], [[-3.4, yF + 0.3, -13.4], [-1.2, yF + 3.6, -9.6], 8, 0.4], [[4, yF + 0.3, 4.5], [0, yF + 4.0, 9.0], 8, 0.3], [[4.6, yF + 0.3, -4.2], [9.2, yF + 4, 0], 8, 0.35], [[-5.2, yF + 0.3, 3.6], [-10, yF + 1.6, -1], 7, 0.1], [[3.4, yF + 0.3, 22.4], [0, yF + 0.8, 27], 8, 0.3], [[-10, yF + 0.3, 19], [-13, yF + 1.2, 25], 7, 0]], fx = [];
  L.slice(0, NLT).forEach(([p, a, pw, cone], i) => { const P = Pt(...p), D = Pt(...a).sub(P).normalize(); tpU.taLp.value[i].set(P.x, P.y, P.z, pw * 0.42); tpU.taLd.value[i].set(D.x, D.y, D.z, cone); fx.push(new BoxGeometry(0.2, 0.13, 0.13).translate(p[0], p[1] - 0.24, p[2])); });
  tpU.taLc.value.set(1.0, 0.56, 0.25); T(merge(fx), lit(taPlain(0x8f8c84, 0.6)), 'tripylon-floodlights');
}
function fires(g, site) {
  const at = [[-4.9, TP.court, -27.4], [4.9, TP.court, -27.4], [-6.2, yF, -13.2], [6.2, yF, -13.2], [-5.6, yF, -5.6], [5.6, yF, 5.6], [5.6, yF, -5.6], [-5.6, yF, 5.6], [-5.4, yF, 21.0], [-22.4, yW, 22.8]].slice(0, NLT), S = 0.8, met = [], fl = [], w = [];
  at.forEach(([u, y, v], i) => { for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(u + Math.cos(a) * 0.13, y, v - Math.sin(a) * 0.13)); } met.push(new CylinderGeometry(0.33, 0.14, 0.22, 16, 1, true).translate(u, y + S + 0.07, v), new CylinderGeometry(0.34, 0.34, 0.03, 16).translate(u, y + S + 0.16, v));
    for (const [k, h, dx, dz] of [[1, 1, 0, 0], [0.7, 0.72, 0.09, -0.05], [0.62, 0.6, -0.09, 0.06], [0.45, 0.62, 0.0, 0.01]]) fl.push(new LatheGeometry([[0.1, 0], [0.165, 0.09], [0.17, 0.18], [0.13, 0.32], [0.075, 0.46], [0.03, 0.6], [0, 0.7]].map(([q, e]) => new Vector2(q * k, e * h)), 12).translate(u + dx, y + S + 0.17, v + dz)); const p = Pt(u, y + S + 0.5, v); w.push(p); tpU.taLp.value[i].set(p.x, p.y, p.z, 10); tpU.taLd.value[i].set(0, 1, 0, -2); });
  tpU.taLc.value.set(1.0, 0.52, 0.22); const m = new Mesh(merge(met), lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true })); casts(m); hook(m); m.name = 'tripylon-braziers'; g.add(m);
  const fm = new MeshBasicMaterial({ color: 0xff7a26, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), f = new Mesh(merge(fl), fm); f.renderOrder = 3; f.userData.noCollide = true;
  f.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; fm.opacity = Math.min(1, k * 1.2) * 0.6; for (let i = 0; i < w.length; i++) tpU.taLp.value[i].w = 10 * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }; g.add(f); site.add(fireGlow(w, 3.6));
}
export const meta = {
  id: 'persepolis-site/tripylon-ground', name: { fa: 'پیرامون کاخ سه‌دروازه', en: 'The ground round the Tripylon' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 40, d: 70, h: 5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 16000 },
};
export function build(ctx = {}) { return tripylonGround(ctx.era); }

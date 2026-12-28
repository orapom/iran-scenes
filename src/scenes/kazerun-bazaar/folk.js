// The people of the bazaar: shopkeepers in their shops, shoppers walking the lanes (steered along them here), a few standing
// about the square: the potseller on his stool and the woman at his wares (koj-3). In the 1920s robes, caps and chadors.
import { bathers } from './bath.js';
import { travellers } from './serai.js';
import { clerks } from './telegraph.js';
import { berlianFolk, berlianWays } from './berlian-life.js';
import { peopleSteps } from '../../lib/people.js';
import { LANES } from './layout.js';
import { mouth } from './square.js';
import { stalls, pavement, mouths } from './bazaar-front.js';
import { streetPosts } from './square-street.js';
import { marketStalls } from './market.js';
import { worshippers } from './mosalla/folk.js';
import { hzWorld, HZ } from './hamzeh/shrine.js';
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/people', name: { fa: 'مردم بازار', en: 'People of the bazaar' }, kind: 'person', place: 'kazerun-bazaar', made: 'code',
  size: { w: 28, d: 18, h: 1.8 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 200000 },
};
const TODAY = { chador: 0.45, manteau: 0.2, shirt: 0.24, tshirt: 0.09, jacket: 0.06, boy: 0.04, girlScarf: 0, robe: 0.01 }, OLD = { robe: 0.58, chador: 0.2, coat: 0.12 };
const pickMix = (r, m) => { let k = r() * Object.values(m).reduce((a, b) => a + b, 0); for (const [n, w] of Object.entries(m)) { k -= w; if (k <= 0) return n; } return 'shirt'; };

// the plastic stools the shopkeepers sit on (com-kazerunhistoricalbazaar: a yellow one)
const STOOL = [[0.62, 0.42, 0.03], [0.62, 0.42, 0.03], [0.05, 0.13, 0.3], [0.5, 0.5, 0.48]];
function stools(ctx, seats) {
  const B = new Bufs(), k = B.of('paint'), g = new Group();
  seats.forEach(([x, y, z, yaw], i) => { const o = { yaw, col: STOOL[i % 4], sky: 0.3, lamp: 0.8 }, c = Math.cos(yaw), s = Math.sin(yaw); k.box(x, y + 0.41, z, 0.36, 0.045, 0.34, { ...o, skip: '' }); for (const a of [-1, 1]) for (const b of [-1, 1]) { const f = (q, h) => [x + a * q * c + b * q * s, y + h, z - a * q * s + b * q * c]; k.bar(f(0.18, 0), f(0.14, 0.42), 0.035, o); } });
  if (seats.length) B.meshes(mats(ctx), g); g.traverse((m) => { m.userData.noCollide = true; }); return g;
}
// the thin plastic bags of a day's shopping, in the right hand of some who stand (negah-2)
const F0 = 0.16;
const BAG = [[0.02, 0.02, 0.022], [0.02, 0.02, 0.022], [0.55, 0.56, 0.55], [0.12, 0.3, 0.42], [0.5, 0.12, 0.14]];
function bags(ctx, people) {
  const B = new Bufs(), k = B.of('cloth'), g = new Group(); let i = 0;
  for (const p of people) { if (p.pose !== 'holdBag') continue; const c = Math.cos(p.rot), s = Math.sin(p.rot), at = (a, b) => [p.x - 0.27 * c + 0.05 * s + a * c + b * s, p.z + 0.27 * s + 0.05 * c - a * s + b * c], y = (p.y || 0) + 0.24, o = { sky: 0.45, lamp: 0.65 }, col = BAG[i++ % 5], h = 0.34 + (i % 3) * 0.05;
    k.sheet(9, 6, (u, v) => { const t = u * 6.2832, w = [0.05, 0.13, 0.145, 0.13, 0.09, 0.045, 0.02][Math.round(v * 6)] * (1 + 0.1 * Math.sin(t * 3 + i + v * 5)), q = at(Math.cos(t) * w * 0.55, Math.sin(t) * w); return { p: [q[0], y + v * h, q[1]], uv: [u, v], ...o }; }, { col, flip: true });
    for (const e of [-1, 1]) { const a = at(0, e * 0.015), b = at(0, 0); k.bar([a[0], y + h - 0.02, a[1]], [b[0], y + h + 0.16, b[1]], 0.014, { col, ...o }); } }
  if (i) B.meshes(mats(ctx), g); g.traverse((m) => { m.userData.noCollide = true; }); return g;
}
export function* folk(ctx, shops, old, camera) {
  const seats = [], r = rng(old ? 31 : 30), mix = old ? OLD : TODAY, walk = [], still = [], W = [], yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (const l of LANES) {
    const q = l.path, n = Math.round(q.len / 4.6);
    for (let i = 0; i < n; i++) { const s = 1 + (i + 0.1 + r() * 0.8) / n * (q.len - 2), dir = r() < 0.5 ? 1 : -1, t = dir * (0.3 + r() * (l.w / 2 - 1.15)), p = q.at(s, t), d = q.dir(s); walk.push({ x: p[0], y: 0, z: p[1], rot: Math.atan2(d[0] * dir, d[1] * dir), pose: 'walk', outfit: pickMix(r, mix) }); W.push({ q, t, dir }); }
  }
  for (const s of shops) {   // the shopkeeper; now and then someone looking at the goods
    const f = s.f, P = (a, b) => [f.x + f.R[0] * a - f.out[0] * b, f.z + f.R[1] * a - f.out[1] * b], k = r();
    if (old && s.D > 3 && ['shoes', 'clothes', 'maleki'].includes(s.trade || f.trade)) {   // the maleki maker on his stool at the mouth of the shop, turned to his low table (goods/maleki.js)
      const v = f.seed % 6, e = v % 2 ? 1 : -1, p = P(0.74 * e * Math.min(1.15, s.w / 2.5), 0.72 * s.D / 4.4); still.push({ x: p[0], y: 0.5, z: p[1], rot: s.yaw - e * 0.62, pose: 'sitLedge', outfit: 'robe', ...(v % 3 ? {} : { body: 'oldman' }) }); continue;
    }
    if (!old && s.D > 3 && f.trade === 'maleki') {   // the sellers of today (the last maker in the bazaar died in April 2024): on the bench, behind the bales, on a chair before the shop (goods/maleki-now.js)
      const v = f.seed % 3, K = Math.min(1.15, s.w / 2.5), E = s.D / 4.4, [a, b, y, t] = [[0.78, 1.0, F0 + 0.4, -1.1], [0.72, 0.85, F0 + 0.36, -0.7], [0.5, -0.2, 0.46, -0.25]][v], p = P(a * K, b * E); still.push({ x: p[0], y, z: p[1], rot: s.yaw + t, pose: 'sitLedge', outfit: 'shirt', body: 'oldman', ...(v ? {} : { colors: { top: '#8d8b80' } }) }); if (v === 2) seats.push([p[0], 0, p[1], s.yaw + t]); continue;
    }
    if (k < 0.8 && s.D > 3) { const p = P((r() - 0.5) * 0.5, !old && f.lane === 'square' ? 0.12 : old && (s.trade || f.trade) === 'cloth' ? 0.75 : 1.75 + r() * 0.7); const sit = r() < 0.48; if (sit && !old) seats.push([p[0], s.sill, p[1], s.yaw]); still.push({ x: p[0], y: s.sill + (sit && !old ? 0.46 : 0), z: p[1], rot: s.yaw + (r() - 0.5) * (sit ? 0.5 : 1), pose: sit ? (old ? 'sitCross' : 'sitLedge') : r() < 0.15 && !old ? 'phone' : r() < 0.3 ? 'armsFolded' : 'stand', outfit: old ? (r() < 0.65 ? 'robe' : 'coat') : r() < 0.55 ? 'shirt' : 'tshirt' }); }
    if (r() < 0.22) { const p = P((r() - 0.5) * 0.7, -1.25); if (s.f.lane !== 'square') still.push({ x: p[0], y: 0, z: p[1], rot: s.yaw + Math.PI + (r() - 0.5) * 0.6, pose: 'stand', outfit: pickMix(r, mix) }); }
  }
  const M = (x, z) => mouth(x, z), out = yawTo(M(0, 0), M(0, 1)), put = (x, z, turn, o) => { const p = M(x, z); still.push({ x: p[0], y: 0, z: p[1], rot: out + turn, ...o }); };
  put(-2.2, 1.0, 2.7, { pose: 'stand', outfit: 'chador' }); put(1.62, 0.95, 0.5, { pose: 'sitLedge', y: 0.46, outfit: old ? 'robe' : 'shirt', body: 'oldman', colors: old ? undefined : { top: '#a9bdd6', bottom: '#25272b' } });
  put(6.4, 6.5, 2.2, { pose: 'stand', outfit: old ? 'robe' : 'shirt' }); put(7.1, 6.1, -0.9, { pose: 'stand', outfit: old ? 'robe' : 'jacket' }); put(-5.6, 7.2, 1.2, { pose: 'walk', outfit: old ? 'robe' : 'manteau' });
  if (!old) for (const [x, z, yaw] of stalls) {   // the seller at the back, women and men at the table (negah-2)
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], add = (a, b, turn, outfit) => { const p = P(a, b); still.push({ x: p[0], y: 0.12, z: p[1], rot: yaw + turn, pose: 'stand', outfit }); };
    for (let i = 0; i < 8; i++) add(-4.2 + r() * 8.4, 1.8 + r() * 1.9, r() * 6.28, r() < 0.62 ? 'chador' : r() < 0.5 ? 'manteau' : 'shirt');
    add(0.55, -0.85, 0.1, 'shirt'); for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) add(-1.1 + i * 0.72 + r() * 0.2, 0.95 + r() * 0.25, Math.PI + (r() - 0.5) * 0.9, r() < 0.6 ? 'chador' : r() < 0.5 ? 'manteau' : 'shirt');
  }
  if (!old) for (const [x, z, a, b, hw, id] of mouths) {   // the throng before the gates, thickest at the main one: women in twos and threes, sellers and boys among them, half of them going in or coming out (negah-2)
    for (let i = 0, n = id === 'main-1' ? 44 : 12; i < n; i++) {
      const far = 0.6 + 5.6 * r() ** 0.8, u = (r() - 0.5) * 2 * (hw + far * 0.55), go = r(), face = go < 0.42 ? Math.atan2(-a, -b) : go < 0.7 ? Math.atan2(a, b) : r() * 6.28, m = r() < 0.55 ? 2 : r() < 0.5 ? 3 : 1;
      for (let j = 0; j < m; j++) { const e = u + (j - (m - 1) / 2) * 0.62, d = far + r() * 0.3, p = [x + b * e + a * d, z - a * e + b * d]; if (Math.abs(e - 0.4) < 0.55 || streetPosts.some((t) => Math.hypot(t[0] - p[0], t[1] - p[1]) < (t[2] || 0.3) + 0.35) || still.some((t) => Math.hypot(t.x - p[0], t.z - p[1]) < 0.5)) continue;
        still.push({ x: p[0], y: 0.12, z: p[1], rot: face + (m > 1 && go > 0.7 ? (j - (m - 1) / 2) * -1.1 : 0) + (r() - 0.5) * 0.4, pose: m > 1 && go > 0.7 ? 'talk' : r() < 0.05 ? 'phone' : 'stand', outfit: r() < 0.48 ? 'chador' : r() < 0.3 ? 'manteau' : pickMix(r, mix) }); }
    }
  }
  if (!old) for (const [x, z, a, b, w] of pavement) for (let i = 0, n = 1 + Math.floor(r() * 2.6); i < n; i++) {   // the crowd before the front, mostly women in black chadors (negah-2)
    const u = (r() - 0.5) * w, d = 1.9 + r() * 3, p = [x + b * u + a * d, z - a * u + b * d]; if (streetPosts.some((t) => Math.hypot(t[0] - p[0], t[1] - p[1]) < (t[2] || 0.3) + 0.35) || still.some((t) => Math.hypot(t.x - p[0], t.z - p[1]) < 0.62)) continue;
    const k = r(), way = r() < 0.5 ? 1 : -1; still.push({ x: p[0], y: 0.12, z: p[1], rot: k < 0.35 ? Math.atan2(-a, -b) + (r() - 0.5) : Math.atan2(b * way, -a * way) + (r() - 0.5) * 0.7, pose: r() < 0.07 ? 'phone' : 'stand', outfit: r() < 0.62 ? 'chador' : pickMix(r, mix) });
  }
  pavement.length = 0;
  if (!old) for (const [x, z, yaw] of marketStalls()) {   // a seller behind each stall that is open, buyers before some
    const c = Math.cos(yaw), s = Math.sin(yaw), add = (a, b, turn, outfit) => still.push({ x: x + a * c + b * s, y: 0.02, z: z - a * s + b * c, rot: yaw + turn, pose: 'stand', outfit });
    if (r() < 0.55) add((r() - 0.5) * 1.6, -1.25, (r() - 0.5) * 0.6, r() < 0.7 ? 'shirt' : 'tshirt'); for (let i = 0, n = Math.floor(r() * 2.4); i < n; i++) add(-0.9 + i * 0.95 + r() * 0.3, 1.5 + r() * 0.3, Math.PI + (r() - 0.5) * 0.7, r() < 0.6 ? 'chador' : pickMix(r, mix));
  }
  if (!old) { still.push(...berlianFolk()); for (const q of berlianWays()) for (let i = 0; i < 5; i++) { const s = 1.5 + i * (q.len - 3) / 5 + r(), dir = i % 2 ? 1 : -1, t = dir * 0.45, p = q.at(s, t), d = q.dir(s); walk.push({ x: p[0], y: 0.02, z: p[1], rot: Math.atan2(d[0] * dir, d[1] * dir), pose: 'walk', outfit: pickMix(r, mix) }); W.push({ q, t, dir }); } }   // in the halls of Berlian
  if (old) for (const [u, v, t, pose, outfit] of [[0.6, -1.9, 3.1, 'worship', 'robe'], [-0.5, -5.2, 1.57, 'sitCross', 'farsTurban'], [2.9, -7.0, -0.6, 'stand', 'chador'], [2.2, -1.5, 3.3, 'stand', 'chador'], [-2, 6.5, 0.4, 'talk', 'farsTownsman'], [-2.5, 7.3, 2.6, 'talk', 'farsWorker'], [6, 9, -1.2, 'walk', 'chador'], [9.2, 5, 2.4, 'sitCross', 'farsPeasant'], [-7.5, 11, 0.8, 'stand', 'farsTribeswoman'], [-6.8, 11.2, -0.6, 'stand', 'farsGirl']]) { const p = hzWorld(u, v); still.push({ x: p[0], y: 0.02, z: p[1], rot: HZ.yaw + t, pose, outfit, ...(v < -1 ? { indoors: 0.3 } : {}) }); }
  if (!old) still.push(...worshippers());
  if (old) still.push(...bathers(), ...travellers(), ...clerks());
  if (!old) still.forEach((p, i) => { if (p.pose === 'stand' && !p.body && p.outfit !== 'chador' && p.outfit !== 'boy' && i % 5 < 2) p.pose = 'holdBag'; });
  if (old) {   // the dress of Kazerun about 1919 to 1927 (lib/people/fars.js): felt caps, robes and sashes, the odd khan, soldier, tribeswoman; no two alike
    const M1 = { farsMan: 0.56, farsTownsman: 0.12, farsTurban: 0.07, farsWorker: 0.1, farsPeasant: 0.05, farsDriver: 0.04, farsSoldier: 0.02, farsKhan: 0.01, coat: 0.03 }, M2 = { farsWorker: 0.5, farsMan: 0.4, farsTownsman: 0.1 }, F1 = { chador: 0.45, farsRuband: 0.25, farsVillageWoman: 0.15, farsTribeswoman: 0.15 };
    for (const L of [walk, still]) L.forEach((p) => { if (p.body === 'oldman' && p.pose === 'sitLedge') delete p.body; p.outfit = p.outfit === 'chador' ? pickMix(r, F1) : p.outfit === 'robe' || p.outfit === 'coat' ? pickMix(r, L === walk ? M1 : p.pose === 'sitLedge' ? M2 : M1) : p.outfit; if (r() < 0.07 && L === walk) p.outfit = r() < 0.8 ? 'farsBoy' : 'farsGirl'; });
  } else still.forEach((p, i) => { if (p.outfit === 'chador' && i % 37 === 5) p.outfit = 'qashqaiWoman'; });
  const o = { palette: old ? 'fars1927' : 'city', camera, still: ctx.STILL, groups: {}, variants: 2, keepClear: camera ? { x: camera.x, z: camera.z, r: 1.6 } : undefined, lod: { near: 5, far: 17 } };
  let tick = 0;
  const A = yield* peopleSteps({ ...o, points: walk, seed: 5 }); yield; const B = yield* peopleSteps({ ...o, points: still, seed: 6, move: false }); yield;
  return {
    groups: [A.group, B.group, stools(ctx, seats), bags(ctx, still)], A, B,
    update(t, dt, cam) {
      const people = A.people; tick++; if (!ctx.STILL) for (let i = 0; i < people.length; i++) {
        const p = people[i], w = W[i]; if (!w) continue;
        if (i % 8 === tick % 8) { w.px = w.pz = 0; for (const L of [people, B.people]) for (const o2 of L) { const ax = p.x - o2.x, az = p.z - o2.z, a = ax * ax + az * az; if (o2 !== p && a < 0.85 && a > 1e-6) { const l = Math.sqrt(a); w.px += ax / l * (0.93 - l); w.pz += az / l * (0.93 - l); } } }   // nobody walks through another
        if (w.px || w.pz) { const e = Math.min(1, dt * 2.2); p.x += w.px * e; p.z += w.pz * e; } const ex = p.x - cam.x, ez = p.z - cam.z, near = Math.hypot(ex, ez); if (near < 1.1 && cam.y < 3) { const k = (1.1 - near) * Math.min(1, dt * 4) / Math.max(0.05, near); p.x += ex * k; p.z += ez * k; } const g = w.q.project(p.x, p.z);
        if (g.s > w.q.len - 1.2) w.dir = -1; else if (g.s < 1.2) w.dir = 1;
        const d = w.q.dir(g.s), t0 = Math.abs(w.t) * w.dir, off = Math.max(-0.5, Math.min(0.5, (t0 - g.t) * 0.5)), dx = d[0] * w.dir - d[1] * off, dz = d[1] * w.dir + d[0] * off, want = Math.atan2(dx, dz); let e = want - p.rot; e = Math.atan2(Math.sin(e), Math.cos(e)); p.rot += Math.max(-1.6 * dt, Math.min(1.6 * dt, e));
      }
      A.update(t, dt, cam); B.update(t, dt, cam);
    },
    applyColors(col, night, lamps) { A.applyColors(col, night); B.applyColors(col, night); const k = 0.1 + 0.34 * lamps; for (const c of [A, B]) c.setFill(0.55 * k, 0.47 * k, 0.36 * k); },
  };
}
export function build(ctx) { const c = peopleSteps({ count: 24, area: { x: [-12, 12], z: [-7, 7] }, palette: 'city', seed: 3, still: true }); c.group.userData.update = (t, dt, cam) => c.update(t, dt, cam); void ctx; return c.group; }

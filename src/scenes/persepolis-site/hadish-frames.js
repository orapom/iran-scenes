// The Hadish's stone doorways, windows and niches with their carved jambs, and the portico's two antae (part 6): each in its measured place (hadish-plan.js), built by
// hadish-frame.js, the reliefs from hadish-atlas.js. Today ten of the eleven doorways stand, whole or by one jamb, seven windows, two antae under their modern caps; as built all
// forty frames, whole and polished. Near: every flute and fascia, the reliefs displaced; beyond 70 m plain.
import { whole } from './slices.js';
import { Mesh, LOD, Group, MeshBasicMaterial } from 'three';
import { FRAMES, KIND, HD, halfW, hadishGroup, place, yF } from './hadish-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { hadishFrame } from './hadish-frame.js';
import { HadishPanel, hadishAtlas, PANEL } from './hadish-atlas.js';
import { stone, casts, hook } from './hadish-stone.js';

export const hadishFrames = whole(function* hadishFrames(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-frames'), atlas = hadishAtlas(era), near = new SB(), far = new SB(), rn = new HadishPanel(), rf = new HadishPanel();
  for (const f of FRAMES) {
    if (!C && f.now === 'gone') continue; yield;
    const m = place(f), at = (s, y, d) => m(s, y, d), K = KIND[f.k], w0 = K.w / 2, D = f.T / 2 - 0.04, win = f.k === 'W';
    hadishFrame(near.at(at), f, yF, { whole: C }); hadishFrame(far.at(at), f, yF, { whole: C, far: true });
    if (!C) brokenFlanks(near.at(at), f, K);
    if (!f.rel) continue;
    const [, , pw, ph] = PANEL[f.rel], u0 = Math.max(0, pw / 2 - D), base = win ? K.sillY : 0.4, top = (win ? K.sillY : 0.06) + K.h, hi = Math.min(ph, top - base);
    for (const k of [-1, 1]) {
      if (!C && ((f.now === 'one+' && k < 0) || (f.now === 'one-' && k > 0))) continue;
      const o = { O: [k * w0, yF + base, -f.face * pw / 2], T: [0, 0, f.face], N: [-k, 0, 0], u0, u1: pw - u0, lo: 0, hi, id: 0.3 + 0.05 * k };
      if (win) o.O[0] = k * (w0 - 0.042);   // (the windows' southern half is a little narrower: the carving stands clear of its step)
      rn.at(at).add(f.rel, { ...o, step: 0.035 }); rf.at(at).add(f.rel, { ...o, step: 3 });
      for (const b of [near, far]) { if (top - base > ph) b.at(at).q([k * w0, yF + base + ph, -D], [k * w0, yF + top, -D], [k * w0, yF + top, D], [k * w0, yF + base + ph, D], [-k, 0, 0], 0.3, 0);
        if (!win && D > pw / 2) for (const q of [-1, 1]) b.at(at).q([k * w0, yF + base, q * pw / 2], [k * w0, yF + base + hi, q * pw / 2], [k * w0, yF + base + hi, q * D], [k * w0, yF + base, q * D], [-k, 0, 0], 0.3, 0); }
    }
  }
  const id = (s, y, d) => [s, y, d]; antae(near.at(id), C, false); antae(far.at(id), C, true);
  const mS = stone({ fresh: C, coat: true, seed: 1.7 }), mR = stone({ fresh: C, seed: 1.7, relief: atlas }), lod = new LOD(), A = new Group(), B = new Group(), c = [0, yF, 0];
  yield; const n1 = new Mesh(near.build(), mS), n2 = new Mesh(rn.build(), mR), f1 = new Mesh(far.build(), mS), f2 = new Mesh(rf.build(), mR);
  A.add(n1, n2); B.add(f1, f2); for (const o of [A, B]) o.position.set(-c[0], -c[1], -c[2]); lod.position.set(...c); lod.addLevel(A, 0); lod.addLevel(B, 70); g.add(lod);
  casts(A); n2.castShadow = false; for (const o of [n1, n2, f1, f2]) o.userData.noCollide = true; n1.name = 'hadish-frames-near';
  { const q = new Mesh(f1.geometry, new MeshBasicMaterial({ visible: false })); q.name = 'hadish-frames-solid'; g.add(q); }   // the walk's own copy, whatever level is drawn
  if (!C) { const b = new SB(); for (const k of [-1, 1]) b.box(k * 13.6 - 0.62, k * 13.6 + 0.62, yF + 7.66, yF + 7.74, -25.32, -23.55, {}); const q = new Mesh(b.build(), stone({ tint: [0.5, 0.48, 0.45] })); casts(q); q.userData.noCollide = true; g.add(q); }   // the thin caps that keep the rain off
  hook(n1, () => atlas.start()); hook(f1, (r, s, cam) => { if (cam.position.distanceTo(lod.getWorldPosition(cam.position.clone())) < 110) atlas.start(); });
  site.userData = { atlas, tris: { near: near.tris + rn.i.length / 3, far: far.tris + rf.i.length / 3 } }; return site;
});
// today the outer edges, once bedded in the brick, stand torn: raw lumps along both flanks and on the top (photographs, in kind)
function brokenFlanks(b, f, K) {
  const W = halfW(f.k), win = f.k === 'W', H = (win ? K.sillY : 0) + K.h, r = rnd(f.c * 3.7 + f.t * 1.9 + 200), D = f.T / 2, jamb = f.now === 'one+' || f.now === 'one-' ? [f.now === 'one+' ? 1 : -1] : [-1, 1];
  for (const k of jamb) for (let y = win ? 0.4 : 0.1; y < H + 0.3;) {
    const h = (win ? 0.35 : 0.5) + r() * (win ? 0.4 : 1.1); if (r() < 0.62) { const x = 0.05 + r() * r() * 0.24, d0 = -D + 0.1 + r() * D * 0.7, d1 = D - 0.1 - r() * D * 0.7; b.rock(Math.min(k * (W - 0.16), k * (W + x)), Math.max(k * (W - 0.16), k * (W + x)), yF + y, yF + Math.min(y + h, H + 0.42), d0, d1, { id: r(), fin: 1.35, amp: 0.1, wear: 0.05, step: 0.22, seed: y * 5 + f.c, fq: 1.9, skip: k > 0 ? '-s' : '+s' }); } y += h * (0.8 + r() * 0.4); }
  if (!win && jamb.length < 2) b.rock(jamb[0] > 0 ? K.w / 2 + 0.2 : -W + 0.1, jamb[0] > 0 ? W - 0.1 : -K.w / 2 - 0.2, yF + H - 0.05, yF + H + 0.25 + r() * 0.3, -D * 0.7, D * 0.6, { id: r(), fin: 1.5, amp: 0.14, wear: 0.06, step: 0.22, seed: f.c + 3 });
}
// the portico's antae: slabs 7.14 m high on two steps of 0.26 m, three framed panels high on the inner face (text left plain); today their backs ragged
function antae(b, C, far) {
  for (const k of [-1, 1]) {
    const o = { id: 0.4 + 0.1 * k, fin: { all: C ? 0 : 0.15, '-d': C ? 0 : 0.6 }, amp: C ? 0 : 0.035, wear: C ? 0.004 : 0.03, step: far ? 3 : 0.45, seed: k * 5, skip: '-y', fq: 1.2 }, u = (a, c) => (k > 0 ? [a, c] : [-c, -a]);
    b.rock(...u(HD.h - 0.05, 13.95), yF + 0.52, yF + 7.66, -24.95, -23.9, { ...o, seed: k * 5 + 11 });
    b.box(...u(12.88, 14.1), yF, yF + 0.26, -25.25, -23.6, { id: 0.3, fin: C ? 0 : 0.4, skip: '-y' }); b.box(...u(13.03, 14.0), yF + 0.26, yF + 0.525, -25.1, -23.7, { id: 0.55, fin: C ? 0 : 0.4, skip: '-y' });
    if (far) continue; let p = 7.55; const x = u(HD.h - 0.075, HD.h - 0.05), a = -24.89, c = -23.96, w = 0.014;
    for (const h of [0.825, 0.53, 0.475]) { for (const [d0, d1, y0, y1] of [[a, c, p - w, p], [a, c, p - h, p - h + w], [a, a + w, p - h, p], [c - w, c, p - h, p]]) b.box(...x, yF + y0, yF + y1, d0, d1, { id: 0.4 }); p -= h + 0.08; }
  }
}
export const meta = {
  id: 'persepolis-site/hadish-frames', name: { fa: 'درگاه‌ها و پنجره‌های هدیش', en: 'The Hadish\'s doorways and windows' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 53, d: 42, h: 7.74 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 260000 },
};
export function build(ctx = {}) { return hadishFrames(ctx.era); }

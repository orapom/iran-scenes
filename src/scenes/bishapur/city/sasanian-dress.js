// What the people of ~270 AD wear that the shared people library has not: the bushy hair falling in locks to the neck, a rounded
// felt cap, the belt with its ribbon tied in a bow and the ends hanging, a woman's girdle below the bust and her hair bound at the
// nape. Laid over the library's standing, sitting and walking figures, one instanced mesh per piece, moved with them.
// Sources: NOTES.md, "People and animals" (men: belted knee-length tunic over loose trousers; women: a long tunic, some girdled below the
// bust, the veil only for noblewomen and court musicians). The hair follows the king's own statue and coins in form only, shorter and plainer.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, Color, Group } from 'three';
import { hideMat } from './animal.js';
import { strideAmp } from '../../../lib/people/gait.js';

export const meta = {
  id: 'bishapur/sasanian-dress', name: { fa: 'موی پرپشت، کلاه و کمربند ساسانی', en: 'Sasanian hair, cap and belt' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 0.42, d: 0.36, h: 0.95 }, sources: ['places/bishapur/NOTES.md#people-and-animals', 'b065', 'b092'], budget: { tris: 1100 },
};
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hsh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
let LITE = false;   // set while a piece is built for people seen from afar: about a fifth of the triangles
class Skin {   // smooth patches (indexed, their normals from the faces)
  constructor() { this.P = []; this.C = []; this.I = []; }
  patch(nu, nv, f, col, loop) { if (LITE) { nu = Math.max(Math.min(nu, 4), Math.round(nu * 0.4)); if (nv > 2) nv = Math.max(2, Math.round(nv * 0.42)); } const o = this.P.length / 3, w = loop ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const p = f(i / nu, j / nv); this.P.push(p[0], p[1], p[2]); const k = typeof col === 'function' ? col(i / nu, j / nv) : col; this.C.push(k, k, k); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * w + i, b = o + j * w + (i + 1) % w, c = a + w, d = b + w; this.I.push(a, b, d, a, d, c); } return this; }
  geo() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}
// all pieces stand as on the library's man of 1.75 m (woman 1.62 m), facing +z; head: the middle of the head
const HEAD = { m: [0, 1.632, 0.022], f: [0, 1.508, 0.02] };
// hair: t runs round the head from one temple over the nape to the other, s from the crown down; vol: how far it stands out; drop: how far below the middle of the head it ends
function hair(h, hw, hd, vol, drop, locks, nu = 26, nv = 10) {
  const K = new Skin(), T0 = 1.02;
  K.patch(nu, nv, (t, s) => {
    const a = T0 + (6.2832 - 2 * T0) * t, edge = sm(0, 0.1, t) * sm(1, 0.9, t), y = s < 0.001 ? 0.128 : 0.118 - (0.118 + drop) * Math.pow(s, 1.25), cap = Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, y) / 0.124, 2))), fall = sm(0.05, 0.6, s);
    const curl = 0.5 + 0.5 * Math.sin(a * locks + Math.sin(s * 9 + a * 2) * 1.1) * Math.cos(s * 13 + a * 3.1), r = (s < 0.001 ? 0.02 : cap) + (vol * (0.3 + 0.7 * fall) * (0.72 + 0.5 * curl) / 0.09) * edge * (1 - 0.55 * sm(0.86, 1, s)), q = r * (edge < 0.02 ? 0.9 : 1.03);
    return [Math.sin(a) * hw * q, h[1] + y + (s > 0.98 ? 0.006 * Math.sin(a * 5) : 0), h[2] + Math.cos(a) * hd * q - 0.012 * fall];
  }, (t, s) => { const a = T0 + (6.2832 - 2 * T0) * t, c = 0.5 + 0.5 * Math.sin(a * locks + Math.sin(s * 9 + a * 2) * 1.1) * Math.cos(s * 13 + a * 3.1); return (0.4 + 1.0 * c) * (1 - 0.35 * sm(0.75, 1, s)); });
  return K;
}
function manHair() { return hair(HEAD.m, 0.077, 0.1, 0.036, 0.118, 15, 44, 17).geo(); }
function womanHair() {   // combed back close to the head and bound at the nape, two locks before the ears
  const K = hair(HEAD.f, 0.073, 0.095, 0.02, 0.09, 13), h = HEAD.f;
  K.patch(12, 8, (t, s) => { const a = t * 6.2832, b = s * Math.PI, r = 0.056 * (1 + 0.1 * Math.sin(a * 5 + s * 8)); return [Math.sin(a) * Math.sin(b) * r, h[1] - 0.05 + Math.cos(b) * r * 0.85, h[2] - 0.115 - Math.cos(a) * Math.sin(b) * r * 0.8]; }, (t, s) => 0.7 + 0.4 * Math.sin(t * 31 + s * 9), true);
  return K.geo();
}
function feltCap() { const K = new Skin(), h = HEAD.m; K.patch(18, 8, (t, s) => { const a = t * 6.2832, r = s < 0.12 ? 1.13 : 1.1 * Math.pow(Math.max(0, Math.cos((s - 0.12) / 0.88 * 1.5708)), 0.62); return [Math.sin(a) * 0.082 * r, h[1] + 0.045 + s * 0.125 - 0.012 * Math.cos(a), h[2] - 0.004 + Math.cos(a) * 0.104 * r]; }, (t, s) => (s < 0.12 ? 0.72 : 1 - 0.12 * hsh(Math.floor(t * 18), Math.floor(s * 8))), true); return K.geo(); }
// a belt at y round the body (half axes a, b; its middle at z0), a bow in front and two ribbons hanging, widening, softly furrowed
function belt(y, a, b, z0, w, bow, len) {
  const K = new Skin(), up = (p) => [p[0], p[1], p[2]];
  K.patch(26, 3, (t, s) => { const g = t * 6.2832, k = 1 + [0, 0.022, 0.022, 0][Math.round(s * 3)], sq = 1 / Math.pow(Math.pow(Math.abs(Math.sin(g)), 2.3) + Math.pow(Math.abs(Math.cos(g)), 2.3), 1 / 2.3); return up([Math.sin(g) * a * k * sq, y + (s - 0.5) * w, z0 + Math.cos(g) * (Math.cos(g) < 0 ? b * 0.88 : b) * k * sq]); }, (t, s) => 0.8 + 0.2 * Math.sin(s * 3.14), true);
  const f = z0 + b * 1.02;
  if (bow) for (const g of [-1, 1]) {
    K.patch(8, 3, (t, s) => { const q = t * 6.2832; return [g * (0.008 + 0.036 * (1 - Math.cos(q)) / 1), y + 0.022 * Math.sin(q) - 0.02 * (1 - Math.cos(q)) / 2, f + 0.008 + 0.016 * s]; }, (t) => 0.75 + 0.3 * Math.sin(t * 6.28), true);
    for (const back of [0, 1]) K.patch(4, 7, (t, s) => { const x = back ? 1 - t : t, wd = 0.012 + 0.024 * s; return [g * (0.01 + 0.05 * s) + (x - 0.5) * 2 * wd, y - 0.012 - s * len, f + 0.012 + 0.012 * Math.sin(s * 5 + g) + 0.006 * Math.sin(x * 9) * s + 0.045 * s - back * 0.002]; }, (t, s) => 0.8 + 0.25 * Math.sin((back ? 1 - t : t) * 9) * s);
  }
  return K.geo();
}
// loads: a water jar on a woman's head, on a pad of cloth; a full sack or a bundle of brushwood on a man's back, roped over the shoulders
const turned = (K, prof, x, y, z, n = 16, c = (t, s) => 0.9 + 0.1 * Math.sin(t * 6.28 + s * 7)) => K.patch(n, prof.length - 1, (t, s) => { const [r, h] = prof[Math.round(s * (prof.length - 1))], a = t * 6.2832; return [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r]; }, c, true);
function jarHead() { const K = new Skin(), [, hy, hz] = HEAD.f, y = hy + 0.118; turned(K, [[0.03, 0.03], [0.085, 0.032], [0.1, 0.016], [0.085, 0]], 0, y, hz, 14, () => 0.62); return turned(K, [[0.05, 0.02], [0.1, 0.045], [0.145, 0.11], [0.158, 0.18], [0.14, 0.25], [0.085, 0.305], [0.055, 0.33], [0.055, 0.36], [0.075, 0.385], [0.06, 0.38], [0.045, 0.33]], 0, y, hz).geo(); }
function ropes(K) { for (const g of [-1, 1]) K.patch(2, 12, (t, s) => { const a = -0.5 + s * 4.1; return [g * (0.115 + 0.012 * Math.cos(a * 1.3)) + (t - 0.5) * 0.026, 1.3 + 0.178 * Math.cos(a - 0.35), 0.004 + 0.15 * Math.sin(a - 0.35)]; }, 0.45); }
function sackBack() { const K = new Skin(); K.patch(28, 18, (t, s) => { const a = t * 6.2832, b = s * Math.PI, neck = s < 0.12 ? 0.55 + 0.45 * Math.abs(s - 0.06) / 0.06 : 1, q = Math.pow(Math.sin(Math.max(0.12, b)), 0.45) * neck, k = 1 + 0.07 * Math.sin(a * 3 + s * 6) + 0.05 * Math.sin(a * 9 + 2) * (1 - s) + 0.03 * Math.sin(s * 23 + a * 2); return [Math.sin(a) * q * 0.2 * k * (0.86 + 0.22 * s), 1.25 + Math.cos(b) * 0.27 + (s < 0.1 ? 0.06 : 0), -0.27 + Math.cos(a) * q * 0.135 * k * (0.8 + 0.3 * s)]; }, (t, s) => 0.78 + 0.22 * Math.sin(t * 19 + s * 6) * Math.sin(s * 3.14), true); ropes(K); return K.geo(); }
function woodBack() { const K = new Skin(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + 0.125 * Math.sqrt(i / 26), y = 1.24 + r * Math.cos(a), z = -0.3 + r * Math.sin(a) * 0.9, L = 0.42 + 0.13 * hsh(i, 3), o = (hsh(i, 5) - 0.5) * 0.12, w = 0.011 + 0.009 * hsh(i, 7), tl = (hsh(i, 9) - 0.5) * 0.07, c = 0.6 + 0.6 * hsh(i, 11); K.patch(5, 1, (t, s) => [o + (s * 2 - 1) * L, y + Math.cos(t * 6.28) * w + (s - 0.5) * tl, z + Math.sin(t * 6.28) * w], c, true); } for (const x of [-0.17, 0.17]) K.patch(14, 1, (t, s) => [x + (s - 0.5) * 0.025, 1.24 + Math.cos(t * 6.28) * 0.172, -0.3 + Math.sin(t * 6.28) * 0.158], 0.5, true); ropes(K); return K.geo(); }
export const PIECES = {
  jarF: jarHead, sackM: sackBack, woodM: woodBack,
  hairM: manHair, hairF: womanHair, cap: feltCap,
  beltM: () => belt(1.065, 0.192, 0.146, 0, 0.04, true, 0.26),
  beltF: () => belt(1.13, 0.166, 0.14, 0.008, 0.03, true, 0.34),
};
const pc = {}, piece = (k, lite) => { const id = k + (lite ? '-far' : ''); if (!pc[id]) { LITE = !!lite; pc[id] = PIECES[k](); LITE = false; } return pc[id]; }, NEAR = 16;
// recs: the library's people (crowd.people); wear[i]: { hair?, cap?, belt?, load?: 'jarF' | 'sackM' | 'woodM', loadCol } with colours, [dx, dy, dz] headOff (how far this pose moves the head)
export function attire(recs, wear, mat = hideMat()) {
  const root = new Group(), sets = [], o = new Object3D(), c = new Color(); root.name = 'sasanian-dress'; root.rotation.order = 'YXZ';
  const put = (key, list) => { if (!list.length) return; const ms = [0, 1].map((far) => { const m = new InstancedMesh(piece(key, far), mat, list.length); m.name = key + (far ? '-far' : ''); m.frustumCulled = false; m.userData.noCollide = true; m.count = 0; m.setColorAt(0, c.set('#fff')); root.add(m); return m; }); sets.push([ms, list, key, [[], list]]); };
  const L = recs.map((r, i) => ({ r, w: wear[i] || {}, f: r.body === 'woman' || r.body === 'girl', kid: r.body === 'boy' || r.body === 'girl' ? 0.745 : 1 }));
  put('hairM', L.filter((e) => e.w.hair && !e.f).map((e) => [e, e.w.hair])); put('hairF', L.filter((e) => e.w.hair && e.f).map((e) => [e, e.w.hair]));
  put('cap', L.filter((e) => e.w.cap).map((e) => [e, e.w.cap])); put('beltM', L.filter((e) => e.w.belt && !e.f).map((e) => [e, e.w.belt])); put('beltF', L.filter((e) => e.w.belt && e.f).map((e) => [e, e.w.belt]));
  for (const k of ['jarF', 'sackM', 'woodM']) put(k, L.filter((e) => e.w.load === k).map((e) => [e, e.w.loadCol]));
  // near by the full pieces, further off the light ones; checked a few times a second. True when somebody changed over
  function sort(cam) { let ch = false; for (const S of sets) { const near = [], far = []; for (const e of S[1]) { const { r } = e[0]; (cam && Math.hypot(r.x - cam.x, r.y + 1 - cam.y, r.z - cam.z) < NEAR + (e.near ? 1 : -1) ? near : far).push(e); } for (const [on, l] of [[true, near], [false, far]]) for (const e of l) { if (!!e.near !== on) ch = true; e.near = on; } S[3] = [near, far]; } return ch; }
  const dye = () => { for (const [ms, , , part] of sets) ms.forEach((m, k) => { m.count = part[k].length; part[k].forEach(([, col], i) => m.setColorAt(i, c.set(col))); m.instanceColor.needsUpdate = true; }); };
  function write(t, all) {
    for (const [ms, , key, part] of sets) for (const k of [0, 1]) { const m = ms[k], list = part[k]; if (!list.length) continue; let ch = all; list.forEach(([e], i) => {
      const { r, w, kid } = e; if (!all && !r.walking) return; ch = true;
      const s = r.scale * kid, off = key[0] === 'b' ? w.waistOff : w.headOff, [dx, dy, dz] = off || [0, 0, 0], C = Math.cos(r.rot), S = Math.sin(r.rot), A = r.walking ? strideAmp(r.speed || 1, r.legLen) : 0, H = r.legLen || 0.87, bob = A ? -0.4 * H * (1 - Math.cos(A)) * (0.5 + 0.5 * Math.cos(2 * (r.phase + t * (r.rate || 0)) - 0.6)) + 0.01 * H : 0;
      o.position.set(r.x + (dx * C + dz * S) * s, r.y + (dy + bob) * s, r.z + (dz * C - dx * S) * s); o.rotation.set(0, r.rot, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); if (ch) m.instanceMatrix.needsUpdate = true; }
  }
  dye(); write(0, true); let clock = -1;
  let moved = false; return { group: root, material: mat, moved() { moved = true; }, update: (t, cam) => { let all = moved; moved = false; if (cam && Math.abs(t - clock) > 0.25) { clock = t; if (sort(cam.position)) { dye(); all = true; } } write(t, all); } };
}
export function build() { const at = (x, body) => ({ x, y: 0, z: 0, rot: 0, scale: 1, body }), a = attire([at(-0.3, 'man'), at(0.3, 'woman')], [{ hair: '#2a1d14', cap: '#8a6f4e', belt: '#6b3a2a' }, { hair: '#2a1d14', belt: '#c9b48a' }]); return a.group; }

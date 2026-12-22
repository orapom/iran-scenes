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
class Skin {   // smooth patches (indexed, their normals from the faces)
  constructor() { this.P = []; this.C = []; this.I = []; }
  patch(nu, nv, f, col, loop) { const o = this.P.length / 3, w = loop ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const p = f(i / nu, j / nv); this.P.push(p[0], p[1], p[2]); const k = typeof col === 'function' ? col(i / nu, j / nv) : col; this.C.push(k, k, k); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * w + i, b = o + j * w + (i + 1) % w, c = a + w, d = b + w; this.I.push(a, b, d, a, d, c); } return this; }
  geo() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}
// all pieces stand as on the library's man of 1.75 m (woman 1.62 m), facing +z; head: the middle of the head
const HEAD = { m: [0, 1.632, 0.022], f: [0, 1.508, 0.02] };
// hair: t runs round the head from one temple over the nape to the other, s from the crown down; vol: how far it stands out; drop: how far below the middle of the head it ends
function hair(h, hw, hd, vol, drop, locks) {
  const K = new Skin(), T0 = 1.02, nu = 26, nv = 10;
  K.patch(nu, nv, (t, s) => {
    const a = T0 + (6.2832 - 2 * T0) * t, edge = sm(0, 0.1, t) * sm(1, 0.9, t), y = s < 0.001 ? 0.128 : 0.118 - (0.118 + drop) * Math.pow(s, 1.25), cap = Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, y) / 0.124, 2))), fall = sm(0.05, 0.6, s);
    const curl = 0.5 + 0.5 * Math.sin(a * locks + Math.sin(s * 9 + a * 2) * 1.1) * Math.cos(s * 13 + a * 3.1), r = (s < 0.001 ? 0.02 : cap) + (vol * (0.3 + 0.7 * fall) * (0.72 + 0.5 * curl) / 0.09) * edge * (1 - 0.55 * sm(0.86, 1, s)), q = r * (edge < 0.02 ? 0.9 : 1.03);
    return [Math.sin(a) * hw * q, h[1] + y + (s > 0.98 ? 0.012 * Math.sin(a * locks) : 0), h[2] + Math.cos(a) * hd * q - 0.012 * fall];
  }, (t, s) => { const a = T0 + (6.2832 - 2 * T0) * t, c = 0.5 + 0.5 * Math.sin(a * locks + Math.sin(s * 9 + a * 2) * 1.1) * Math.cos(s * 13 + a * 3.1); return (0.4 + 1.0 * c) * (1 - 0.35 * sm(0.75, 1, s)); });
  return K;
}
function manHair() { return hair(HEAD.m, 0.077, 0.1, 0.041, 0.155, 11).geo(); }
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
    for (const back of [0, 1]) K.patch(4, 7, (t, s) => { const x = back ? 1 - t : t, wd = 0.012 + 0.024 * s; return [g * (0.01 + 0.05 * s) + (x - 0.5) * 2 * wd, y - 0.012 - s * len, f + 0.012 + 0.012 * Math.sin(s * 5 + g) + 0.006 * Math.sin(x * 9) * s + 0.02 * s - back * 0.002]; }, (t, s) => 0.8 + 0.25 * Math.sin((back ? 1 - t : t) * 9) * s);
  }
  return K.geo();
}
export const PIECES = {
  hairM: manHair, hairF: womanHair, cap: feltCap,
  beltM: () => belt(1.065, 0.192, 0.146, 0, 0.04, true, 0.26),
  beltF: () => belt(1.13, 0.166, 0.14, 0.008, 0.03, true, 0.34),
};
const pc = {}, piece = (k) => (pc[k] ||= PIECES[k]());
// recs: the library's people (crowd.people); wear[i]: { hair?, cap?, belt? } with colours, [dx, dy, dz] headOff (how far this pose moves the head)
export function attire(recs, wear, mat = hideMat()) {
  const root = new Group(), sets = [], o = new Object3D(), c = new Color(); root.name = 'sasanian-dress'; root.rotation.order = 'YXZ';
  const put = (key, list) => { if (!list.length) return; const m = new InstancedMesh(piece(key), mat, list.length); m.name = key; m.frustumCulled = false; m.userData.noCollide = true; list.forEach(([, col], i) => m.setColorAt(i, c.set(col))); root.add(m); sets.push([m, list, key]); };
  const L = recs.map((r, i) => ({ r, w: wear[i] || {}, f: r.body === 'woman' || r.body === 'girl', kid: r.body === 'boy' || r.body === 'girl' ? 0.745 : 1 }));
  put('hairM', L.filter((e) => e.w.hair && !e.f).map((e) => [e, e.w.hair])); put('hairF', L.filter((e) => e.w.hair && e.f).map((e) => [e, e.w.hair]));
  put('cap', L.filter((e) => e.w.cap).map((e) => [e, e.w.cap])); put('beltM', L.filter((e) => e.w.belt && !e.f).map((e) => [e, e.w.belt])); put('beltF', L.filter((e) => e.w.belt && e.f).map((e) => [e, e.w.belt]));
  function write(t, all) {
    for (const [m, list, key] of sets) { let ch = all; list.forEach(([e], i) => {
      const { r, w, kid } = e; if (!all && !r.walking) return; ch = true;
      const s = r.scale * kid, off = key[0] === 'b' ? w.waistOff : w.headOff, [dx, dy, dz] = off || [0, 0, 0], C = Math.cos(r.rot), S = Math.sin(r.rot), A = r.walking ? strideAmp(r.speed || 1, r.legLen) : 0, H = r.legLen || 0.87, bob = A ? -0.4 * H * (1 - Math.cos(A)) * (0.5 + 0.5 * Math.cos(2 * (r.phase + t * (r.rate || 0)) - 0.6)) + 0.01 * H : 0;
      o.position.set(r.x + (dx * C + dz * S) * s, r.y + (dy + bob) * s, r.z + (dz * C - dx * S) * s); o.rotation.set(0, r.rot, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); if (ch) m.instanceMatrix.needsUpdate = true; }
  }
  write(0, true);
  return { group: root, update: (t) => write(t, false), material: mat };
}
export function build() { const at = (x, body) => ({ x, y: 0, z: 0, rot: 0, scale: 1, body }), a = attire([at(-0.3, 'man'), at(0.3, 'woman')], [{ hair: '#2a1d14', cap: '#8a6f4e', belt: '#6b3a2a' }, { hair: '#2a1d14', belt: '#c9b48a' }]); return a.group; }

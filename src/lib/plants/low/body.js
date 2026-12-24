// A plant as a list of small bodies: a leaf, a piece of stem, a blade, a petal, a berry; each with its foot, its way, its face and its size. No pictures.
// pack() writes them into numbers the shader reads (32 bytes a body): in an order in which any first part of the list is the whole plant, only thinner, and
// with how much sun (from above and from six sides) and sky reaches each one through the others: the plant's own shade.
import { Matrix4, Quaternion, Vector3, DataUtils } from 'three';
import { rng } from '../../../tex.js';
const half = (v) => DataUtils.toHalfFloat(Math.max(-60000, Math.min(60000, v))), M = new Matrix4(), Q = new Quaternion(), X = new Vector3(), Y = new Vector3(), Z = new Vector3();
const s16 = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767) & 0xffff, byte = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
// the seven ways the shade is known for: straight up and six round the horizon at 35 degrees
const WAYS = [[0, 1, 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI; WAYS.push([Math.cos(a) * 0.819, 0.574, Math.sin(a) * 0.819]); }

export class Body {
  constructor(seed, types) { this.r = rng(seed); this.types = Object.keys(types); this.open = Object.values(types).map((t) => !!t.open); this.list = []; }
  // p foot, d way, n face (the upper side), l length, w width; bend: radians by which it curves down over its length; tint 0..1 between the type's two colours;
  // taper: width at its end over that at its foot (stems); keep: how long it stays when the plant thins with distance
  add(type, p, d, n, l, w, { bend = 0, tint = this.r(), taper = 1, keep = 1, order = this.r(), key = null, under = 1 } = {}) {
    const t = this.types.indexOf(type); if (t < 0) throw new Error(`no type ${type}`);
    this.list.push({ t, p: p.clone(), d: d.clone().normalize(), n: n.clone(), l, w, bend, tint, taper, order, key: Math.min(under * 0.9999, key ?? Math.pow(this.r(), 1 / keep)) }); return this;
  }
  // under: the key of the stem it grows on: it never outlives that, so nothing hangs in the air when the plant thins
  // a stem through points, thick r0 at its foot and r1 at its end
  stem(type, P, r0, r1, o = {}) { const key = Math.min((o.under ?? 1) * 0.9999, Math.pow(this.r(), 1 / (o.keep ?? 1))), n = P.length - 1, at = (i) => r0 + (r1 - r0) * i / n; for (let i = 0; i < n; i++) { const d = P[i + 1].clone().sub(P[i]), l = d.length(); this.add(type, P[i], d, V(0.3, 0.2, 1), l * 1.04, at(i) * 2, { taper: at(i + 1) / at(i), ...o, key, under: 1 }); } return key; }
  // (a type marked `open`, a trunk, casts its shade only through the shadow map) solid: how much light a body stops for its size (thin blades less)
  pack({ solid = 0.55, cells = 18 } = {}) {
    const L = this.list.sort((a, b) => b.key - a.key), n = L.length, D = new Uint32Array(n * 8), lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9), mid = L.map((e) => e.p.clone().addScaledVector(e.d, e.l * 0.5));
    for (const m of mid) { lo.min(m); hi.max(m); } const size = Math.max(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z, 0.02), c = size / cells, N = [0, 1, 2].map((k) => Math.max(1, Math.ceil((hi.getComponent(k) - lo.getComponent(k)) / c) + 1)), G = new Float32Array(N[0] * N[1] * N[2]);
    const cell = (x, y, z) => { const i = Math.floor((x - lo.x) / c), j = Math.floor((y - lo.y) / c), k = Math.floor((z - lo.z) / c); return i < 0 || j < 0 || k < 0 || i >= N[0] || j >= N[1] || k >= N[2] ? -1 : i + N[0] * (j + N[1] * k); };
    L.forEach((e) => { if (this.open[e.t]) return; const parts = Math.max(1, Math.min(6, Math.ceil(e.l / c))); for (let q = 0; q < parts; q++) { const s = (q + 0.5) / parts * e.l, k = cell(e.p.x + e.d.x * s, e.p.y + e.d.y * s, e.p.z + e.d.z * s); if (k >= 0) G[k] += e.l * e.w / parts * solid / (c * c); } });
    const through = (m, w) => { let t = 0; for (let s = 0.9; s < cells * 1.8; s += 1) { const x = m.x + w[0] * c * s, y = m.y + w[1] * c * s, z = m.z + w[2] * c * s, k = cell(x, y, z); if (k < 0) { if (y > hi.y || x < lo.x - c || x > hi.x + c || z < lo.z - c || z > hi.z + c) break; continue; } t += G[k]; } return Math.exp(-t); };
    let r = 0; L.forEach((e, i) => {
      Y.copy(e.d); Z.copy(e.n).addScaledVector(Y, -e.n.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(1, 0, 0).addScaledVector(Y, -Y.x); Z.normalize(); X.crossVectors(Y, Z); Q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); r = Math.max(r, Math.hypot(mid[i].x, mid[i].z));
      const T = WAYS.map((w) => through(mid[i], w)), sky = (T[0] * 2 + T[1] + T[2] + T[3] + T[4] + T[5] + T[6]) / 8, b = [...T, sky].map(byte), o = i * 8;
      D[o] = half(e.p.x) | half(e.p.y) << 16; D[o + 1] = half(e.p.z) | half(e.l) << 16; D[o + 2] = s16(Q.x) | s16(Q.y) << 16; D[o + 3] = s16(Q.z) | s16(Q.w) << 16;
      D[o + 4] = half(e.w) | half(e.bend) << 16; D[o + 5] = e.t | byte(e.tint) << 8 | byte(e.taper) << 16 | byte(e.order) << 24; D[o + 6] = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24; D[o + 7] = b[4] | b[5] << 8 | b[6] << 16 | b[7] << 24;
    });
    this.list = null; return { data: D, count: n, h: hi.y, r, lo: lo.toArray(), hi: hi.toArray() };
  }
}
// ways of growing used by several kinds
export const turned = (d, by, r) => { const s = V(r() - 0.5, r() - 0.5, r() - 0.5); s.addScaledVector(d, -s.dot(d)).normalize(); return d.clone().multiplyScalar(Math.cos(by)).addScaledVector(s, Math.sin(by)).normalize(); };
// a wandering way from p along d: n pieces, l long in all, pulled up by `rise` and shaken by `gnarl`
export function way(r, p, d, l, n, { rise = 0, gnarl = 0.1 } = {}) { const P = [p.clone()], q = p.clone(), v = d.clone().normalize(); for (let i = 0; i < n; i++) { v.x += (r() - 0.5) * gnarl; v.z += (r() - 0.5) * gnarl; v.y += (r() - 0.5) * gnarl + rise; v.normalize(); q.addScaledVector(v, l / n); P.push(q.clone()); } P.end = v; return P; }
export const across = (d, r) => { const a = r() * 6.2832, u = Math.abs(d.y) < 0.95 ? V(0, 1, 0) : V(1, 0, 0), s = V().crossVectors(d, u).normalize(), t = V().crossVectors(d, s); return s.multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)); };
// one side of d, at angle a round it
export const side = (d, a) => { const u = Math.abs(d.y) < 0.95 ? V(0, 1, 0) : V(1, 0, 0), s = V().crossVectors(d, u).normalize(), t = V().crossVectors(d, s); return s.multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)); };

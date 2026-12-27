// What the fittings of the halls as built have in common: a hall's inside file (apadana-inside.js and the others) puts furniture, carpets, hangings, painted bands and stores into a Fit; the Fit makes a few
// meshes of them in the hall's own light, left out when the eye is far off, and an unseen copy of what the walk goes round.
import { BoxGeometry, Float32BufferAttribute, Group, LOD, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FURNITURE, carpetMap, rug } from './harem-furniture.js';
import { Bands, bandMap, cutsOf } from './hall-bands.js';
import { clothMap, hanging } from './hall-cloth.js';
import { throne, canopy, dais } from './hall-throne.js';
import { taPlain } from './tachara-ground.js';
import { rnd } from './tachara-geo.js';

let DIM = null;
export class Fit {
  // lit(material) puts a material into the hall's light; fall(x): how far the floor lies over y there; hook(mesh): its shadow picture's hook, if it has one; y: the floor
  constructor({ lit, hook = null, y = 0, seed = 1, fall = () => 0 }) { Object.assign(this, { lit, hook, y, fall, r: rnd(seed), loose: [], cloths: [[], [], [], []], rugs: [[], []], bands: { frame: new Bands(), lotus: new Bands(), beam: new Bands() }, solid: [], dim: [] }); }
  put(geo, x, z, a = 0, y = 0, body = null) { this.loose.push(geo.rotateY(a).translate(x, this.y + this.fall(x) + y, z)); if (body) this.block(x, z, body[0], body[1], body[2] ?? 1, a); return this; }
  block(x, z, w, d, h = 1, a = 0) { this.solid.push(new BoxGeometry(w, h, d).rotateY(a).translate(x, this.y + h / 2, z)); return this; }
  // the dimness on the floor under and round a thing w by d: soft, nothing at e beyond it
  shade(x, z, w, d, a = 0, k = 0.5, e = 0.22) { const g = new PlaneGeometry(w + 2 * e, d + 2 * e, 6, 6).rotateX(-Math.PI / 2), p = g.attributes.position, C = [], X = [-w / 2 - e, -w / 2, -w / 4, 0, w / 4, w / 2, w / 2 + e], Z = [-d / 2 - e, -d / 2, -d / 4, 0, d / 4, d / 2, d / 2 + e]; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const q = j * 7 + i, m = Math.min(i, 6 - i, 1) * Math.min(j, 6 - j, 1), n = Math.min(i, 6 - i, 2) * Math.min(j, 6 - j, 2) / 4; p.setX(q, X[i]); p.setZ(q, Z[j]); C.push(0, 0, 0, k * m * (0.55 + 0.45 * n)); } g.setAttribute('color', new Float32BufferAttribute(C, 4)); g.deleteAttribute('uv'); this.dim.push(g.rotateY(a).translate(x, this.y + this.fall(x) + 0.012, z)); return this; }
  rug(k, w, l, x, z, a = 0, y = 0) { this.rugs[k].push(rug(w, l).rotateY(a).translate(x, this.y + this.fall(x) + y + 0.006, z)); return this; }
  hang(k, w, h, x, y, z, a = 0, o = {}) { this.cloths[k].push(hanging(w, h, { seed: 1 + this.r() * 50, ...o }).rotateY(a).translate(x, this.y + y, z)); return this; }
  // hangings on a room's walls in the stretches between its stone frames: one in every `skip`, foot at y0, h high, at most `max` wide
  wallCloths([u0, u1, v0, v1], cuts, { y0, h, max = 3.4, min = 1.5, skip = 2, walls = 'nsew' }) {
    let n = 0, q = Math.floor(this.r() * 4); for (const [k, a0, a1, at, turn] of [['n', u0, u1, (s) => [s, v0 + 0.07], 0], ['s', u0, u1, (s) => [s, v1 - 0.07], Math.PI], ['w', v0, v1, (s) => [u0 + 0.07, s], Math.PI / 2], ['e', v0, v1, (s) => [u1 - 0.07, s], -Math.PI / 2]]) {
      if (!walls.includes(k)) continue; const C = [...(cuts[k] || []), [a1 - 0.3, a1 + 9]].sort((p, q) => p[0] - q[0]); let a = a0 + 0.3;
      for (const [c, d] of C) { const L = c - a; if (L > min + 0.5) { const m = Math.max(1, Math.round(L / (max * 1.7))); for (let i = 0; i < m; i++) if (n++ % skip === 0) { const w = Math.min(max, L / m - 0.5), [x, z] = at(a + (i + 0.5) * L / m); this.hang((q = (q + 1 + Math.floor(this.r() * 3)) % 4), w, h, x, y0, z, turn); } } a = Math.max(a, d); } }
    return this;
  }
  // a painted band round the room, broken by its frames
  band(kind, room, y, w, frames = null, half, span) { this.bands[kind].ring(room, this.y + y, w, frames ? cutsOf(frames, room, half, span, y - w / 2, y + w / 2) : {}); return this; }
  // a beam's painted underside and sides: from (a) to (b) along u or v, its foot at y, half its width bw, its height bh
  beam([ax, az], [bx, bz], y, bw, bh = 0) {
    const u = Math.abs(bx - ax) > Math.abs(bz - az), e = 0.008, B = this.bands.beam, Y = this.y + y; B.add([ax, Y - e, az], [bx, Y - e, bz], [0, -1, 0], bw * 1.3, u ? [0, 0, 1] : [1, 0, 0]);
    if (bh) for (const s of [-1, 1]) u ? B.add([ax, Y + bh / 2, az + s * (bw + e)], [bx, Y + bh / 2, bz + s * (bw + e)], [0, 0, s], bh * 0.6) : B.add([ax + s * (bw + e), Y + bh / 2, az], [bx + s * (bw + e), Y + bh / 2, bz], [s, 0, 0], bh * 0.6); return this;
  }
  // the seat of state: a dais with a carpet, the throne, its canopy and cloths, two censers before it; it looks along `a` (0: +z)
  seat(x, z, a, { w = 4.6, d = 4.2, h = 0.34, top = 3.5 } = {}) {
    const c = Math.cos(a), s = Math.sin(a), at = (p, q) => [x + p * c + q * s, z - p * s + q * c], P = (g, p, q, y, t = 0) => this.put(g, ...at(p, q), a + t, y);
    P(dais(w, d, h), 0, 0, 0); this.block(x, z, w, d, h, a); P(throne(), 0, -0.5, h); { const [i, j] = at(0, -0.4); this.block(i, j, 0.9, 1.6, 2, a); } P(canopy(w - 1.4, d - 1.2, top), 0, -0.2, h);
    { const [i, j] = at(0, 0.45); this.rug(0, 2.0, 2.4, i, j, a, h); } const W = w - 1.4, D = d - 1.2; { const [i, j] = at(0, -0.2 - D / 2 - 0.05); this.hang(1, W, top - 0.1, i, h, j, a, { full: 1.15 }); }
    for (const k of [-1, 1]) { const [i, j] = at(k * (W / 2 - 0.02), -0.2 - D * 0.24); this.hang(0, D * 0.5, top - 0.1, i, h, j, a + Math.PI / 2, { full: 1.9, tie: 0.45, side: 1 }); }
    { const [i, j] = at(0, -0.2 + D / 2); this.hang(1, W, 0.42, i, h + top - 0.45, j, a, { full: 1.05 }); } for (const k of [-1, 1]) P(FURNITURE.censer().scale(1.25, 1.25, 1.25), k * 0.75, d / 2 + 0.7, 0); return this;
  }
  build(...a) { const it = this.steps(...a); for (;;) { const r = it.next(); if (r.done) return r.value; } }
  *steps(name, { far = 90, at = [0, 0] } = {}) {   // (with pauses between its materials)
    const g = new Group(), lod = new LOD(), c = [at[0], this.y, at[1]], T = (geo, m, n) => { const o = new Mesh(geo, this.lit(m)); o.name = `${name}-${n}`; o.userData.noCollide = true; o.castShadow = false; o.receiveShadow = true; o.position.set(-c[0], -c[1], -c[2]); this.hook?.(o); g.add(o); return o; };
    const L = this.loose.map((q) => (q.index ? q.toNonIndexed() : q)); for (const q of L) if (q.attributes.uv) q.deleteAttribute('uv'); yield;
    if (L.length) { const m = taPlain(0xffffff, 0.68); m.vertexColors = true; T(mergeGeometries(L), m, 'furniture'); yield; }
    for (const [i, q] of this.cloths.entries()) { if (!q.length) continue; const m = taPlain(0xffffff, 0.97); m.map = clothMap(i); m.side = 2; T(mergeGeometries(q), m, 'cloth-' + i); yield; }
    for (const [i, q] of this.rugs.entries()) { if (!q.length) continue; const m = taPlain(0xffffff, 0.97); m.map = carpetMap(3 + i, i ? '#26405a' : '#7c2a20'); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; T(mergeGeometries(q), m, 'carpets-' + i); yield; }
    for (const [k, b] of Object.entries(this.bands)) if (b.size) { const m = taPlain(0xffffff, 0.95); m.map = bandMap(k); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; T(b.build(), m, 'band-' + k); yield; }
    if (this.dim.length) { const o = new Mesh(mergeGeometries(this.dim), DIM ??= new MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.name = name + '-dimness'; o.userData.noCollide = true; o.position.set(-c[0], -c[1], -c[2]); o.renderOrder = 1; g.add(o); }
    lod.name = name; lod.position.set(...c); lod.addLevel(g, 0); lod.addLevel(new Group(), far); const out = new Group(); out.add(lod);
    if (this.solid.length) { const o = new Mesh(mergeGeometries(this.solid), new MeshBasicMaterial({ visible: false })); o.name = name + '-solid'; out.add(o); } return out;
  }
}
export const spanOf = (KIND, fullTop) => (f) => [(KIND[f.k].sillY ?? KIND[f.k].sill ?? 0) > 0.5 ? 0.35 : 0, fullTop(f.k)];
export const meta = {
  id: 'persepolis-site/hall-fit', name: { fa: 'جایگاه شاه با فرش و پرده', en: 'The seat of state, furnished' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 5, d: 6, h: 4 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 40000 },
};
export function build() { return new Fit({ lit: (m) => m }).seat(0, 0, 0).build('seat'); }

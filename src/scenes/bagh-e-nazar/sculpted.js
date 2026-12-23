// Sculpted meshes as they are shipped (sculpt/pack.py): int16 positions, int8 normals, uint8 shade in the hollows, optional colour index, base64 in a
// module, one or more levels. Fetched when first asked for, unpacked in a few milliseconds, set as levels by distance; nothing is meshed at run time.
import { BoxGeometry, BufferAttribute, BufferGeometry, Group, LOD, Mesh, MeshBasicMaterial } from 'three';

export const meta = {
  id: 'bagh-e-nazar/sculpted', name: { fa: 'بارگذار پیکره‌ها', en: 'Loader of the sculpted meshes' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['src/scenes/bagh-e-nazar/sculpt/pack.py'], budget: { tris: 1 },
};
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
// tint(shade 0..1, tone index): the vertex colour [r, g, b]
export function unpack(L, tint) {
  const g = new BufferGeometry(), p = new Int16Array(bytes(L.p).buffer), n = new Int8Array(bytes(L.n).buffer), a = bytes(L.a), t = L.t ? bytes(L.t) : null, N = p.length / 3, P = new Float32Array(p.length), c = new Uint8Array(N * 3);
  for (let i = 0; i < p.length; i++) P[i] = p[i] / 32767 * L.s; for (let i = 0; i < N; i++) { const k = tint(a[i] / 255, t ? t[i] : 0); for (let j = 0; j < 3; j++) c[i * 3 + j] = Math.max(0, Math.min(255, k[j] * 255)); }
  const ix = bytes(L.i).buffer; g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(n, 3, true)); g.setAttribute('color', new BufferAttribute(c, 3, true)); g.setAttribute('uv', new BufferAttribute(new Float32Array(N * 2), 2)); g.setIndex(new BufferAttribute(L.w === 4 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); return g;
}
// data: a promise of the module; dist: where each level begins, metres
export function sculpted(S, data, mat, tint, dist = [0, 12], { name = 'sculpted', cast = true, room = null } = {}) {
  // room: the space it will fill, held by an unseen box until it is there, so that the part viewer can frame it
  const G = new Group(); if (room) { const [a, b, c, d, e, f] = room, m = new Mesh(new BoxGeometry(b - a, d - c, f - e), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.set((a + b) / 2, (c + d) / 2, (e + f) / 2); m.userData.noCollide = true; G.add(m); G.userData.room = m; }
  G.userData.ready = data.then(({ LEVELS }) => { const l = new LOD(); (S.phone ? LEVELS.slice(1) : LEVELS).forEach((L, i) => { const m = new Mesh(unpack(L, tint), mat); m.castShadow = cast; m.receiveShadow = true; m.name = name; l.addLevel(m, S.phone ? (i ? 1e3 : 0) : dist[i], 0.08); }); G.add(l); G.userData.room?.removeFromParent(); S.shadowDirty = true; return l; }); return G;
}
export function build() { return new Group(); }

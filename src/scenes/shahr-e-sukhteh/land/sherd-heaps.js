// Heaps of sorted sherds: what the diggers have counted lies in low heaps beside the digs, four or five together, the pieces 5-15 cm, thick and thin, buff, pink and red,
// a few of them strewn round about (photos c2016-26, c2019-13, c2019-18). That they lie beside digs is on the photos; which digs is ours.
import { Color, Group, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from './light.js';
import { sherd } from './sherds.js';
import { rng } from '../../../tex.js';
export const meta = { id: 'shahr-e-sukhteh/sherd-heaps', name: { fa: 'توده‌های سفال جداشده', en: 'Heaps of sorted sherds' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 5, d: 4, h: 0.2 }, sources: ['places/shahr-e-sukhteh/SOURCES.md#c2016-26', 'places/shahr-e-sukhteh/SOURCES.md#c2019-13'], budget: { tris: 110000 } };
// [x, z] of each group
export const GROUPS = [[297.5, -437], [152, -661], [563, 40], [-118, -452], [34, -118]];
const TINT = ['#d3bb94', '#cbb089', '#dcc8a4', '#c39c7e', '#b98a70', '#ab7560', '#a99a80', '#d2bd98', '#978b78', '#cfab85'];
export function heaps(H, x0, z0, seed, clear = () => true) {
  const r = rng(seed), n = 4 + (r() * 2 | 0), at = [], kinds = [3, 4, 5, 9].map(sherd), G = new Group(), o = new Object3D(), c = new Color(), L = [[], [], [], []];
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = i ? 1.3 + r() * 1.5 : 0; at.push([x0 + Math.cos(a) * d * 1.3, z0 + Math.sin(a) * d, 0.3 + r() * 0.42, 0.09 + r() * 0.1, r() * 3]); }
  for (const [hx, hz, R, h, turn] of at) { const m = Math.round(720 * R * R + 90), sx = 0.8 + 0.35 * Math.sin(turn);
    for (let k = 0; k < m; k++) {
      const out = r() < 0.07, q = out ? 1 + r() * 0.9 : Math.sqrt(r()), a = r() * 6.28, x = hx + Math.cos(a) * q * R * 1.15, z = hz + Math.sin(a) * q * R * sx; if (!clear(x, z)) continue; const top = out ? 0 : h * (1 - q * q) * (0.7 + 0.5 * r()), size = 0.06 + Math.pow(r(), 2) * 0.09, tilt = out ? 0.12 : 0.75;
      L[k & 3].push([x, H(x, z) + top + 0.008, z, (r() - 0.5) * tilt + (r() < 0.45 ? Math.PI : 0), r() * 6.28, (r() - 0.5) * tilt, size * 1.1, size * (0.9 + r() * 0.5), size * (0.65 + r() * 0.5), TINT[(r() * TINT.length) | 0], 0.78 + r() * 0.35]); } }
  const mat = bounced(new MeshLambertMaterial({ vertexColors: true }));
  L.forEach((l, k) => { if (!l.length) return; const m = new InstancedMesh(kinds[k], mat, l.length); l.forEach(([x, y, z, a, b, d, u, v, w, t, s], i) => { o.position.set(x, y, z); o.rotation.set(a, b, d); o.scale.set(u, v, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(t).multiplyScalar(s)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); });
  G.name = 'sherd-heaps'; return G;
}
export function sherdHeaps(G) {   // all of them; each group is drawn only from near by
  const A = new Group(), L = GROUPS.map(([x, z], i) => { const rd = G.reader(x - 12, z - 12, x + 12, z + 12), g = heaps(G.height, x, z, 611 + i * 37, (u, v) => { const s = rd(u, v, true); return s.coat < 0.3 && s.torn < 0.3 && s.way < 0.4; }); g.visible = false; A.add(g); return [g, x, z]; });
  A.name = 'sherd-heaps-all'; A.userData.follow = (p) => { let ch = false; for (const [g, x, z] of L) { const v = Math.hypot(p.x - x, p.z - z) < 70; if (v !== g.visible) { g.visible = v; ch = true; } } return ch; }; return A;
}
export function build() { return heaps(() => 0, 0, 0, 611); }

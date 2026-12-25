// What stands before the reliefs today: the slanting information panels (f153, f158), the white board on a post and two stub posts before
// III (b101), the light fence that closes the path past VI (b101). The panels carry no text. Relief I had a pale railing about 2022 (b073); in October 2024 it was gone and a panel stood there (rel1-hd4).
import { MeshStandardMaterial, Mesh, Group, BoxGeometry, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY } from '../site.js';
import { RELIEFS, along, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-furniture', name: { fa: 'تابلوها و نرده‌های تنگ چوگان', en: 'Gorge signs and railings' },
  kind: 'prop', place: 'bishapur', made: 'code', size: { w: 130, d: 240, h: 1.6 }, sources: ['b073', 'b101', 'rel1-hd4', 'f153', 'f158'], budget: { tris: 4000 },
};
export function build(ctx = {}) {
  const G = new Group(); G.name = 'gorge-furniture'; G.userData.posts = []; if (ctx.era === 'complete') return G;
  const pale = new MeshStandardMaterial({ color: 0xe2ded2, roughness: 0.6 }), dark = new MeshStandardMaterial({ color: 0x4a5356, roughness: 0.35, metalness: 0.2 }), P = [], D = [];
  const put = (L, g, x, y, z, turn = 0, tilt = 0) => { if (tilt) g.rotateX(tilt); g.rotateY(turn); g.translate(x, y, z); g.deleteAttribute('uv'); L.push(g.index ? g.toNonIndexed() : g); };
  const spot = (r, u, o) => { const t = along(r); return [r.at[0] + t[0] * u + r.n[0] * o, r.at[1] + t[1] * u + r.n[1] * o]; }, face = (r) => Math.atan2(r.n[0], r.n[1]);
  for (const [i, u, o] of [[1, -0.6, 6.6], [4, 7.5, 4.2], [5, 7, 6.5], [2, -8.5, 6], [6, 5, 8.2]]) {   // a dark plate (I: white in a dark frame, rel1-hd4) leaning back on two short legs
    const r = RELIEFS[i - 1], [x, z] = spot(r, u, o), y = groundY(x, z), a = face(r), c = Math.cos(a), s = Math.sin(a); put(i === 1 ? P : D, new BoxGeometry(1.15, 0.05, 0.75), x, y + 0.62, z, a, 0.62); put(i === 1 ? D : P, new BoxGeometry(1.21, 0.035, 0.81), x, y + 0.585, z, a, 0.62);
    for (const k of [-0.45, 0.45]) put(D, new BoxGeometry(0.06, 0.66, 0.06), x + c * k, y + 0.28, z - s * k, a); G.userData.posts.push([x, z, 0.7]);
  }
  { const r = RELIEFS[2], a = face(r); let [x, z] = spot(r, 6.6, 4.6), y = groundY(x, z); put(D, new CylinderGeometry(0.03, 0.03, 1.5, 8), x, y + 0.75, z); put(P, new BoxGeometry(0.9, 0.55, 0.04), x, y + 1.55, z, a); G.userData.posts.push([x, z, 0.3]);
    for (const [u, o] of [[3.2, 4.4], [8.6, 4.8]]) { [x, z] = spot(r, u, o); y = groundY(x, z); put(P, new CylinderGeometry(0.17, 0.2, 1.05, 14), x, y + 0.6, z); put(P, new BoxGeometry(1.1, 0.16, 1.1), x, y + 0.06, z, a); G.userData.posts.push([x, z, 0.6]); } }
  const rail = (a, b, h, bars) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 2.1), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let i = 0; i <= n; i++) { const x = mix(a[0], b[0], i / n), z = mix(a[1], b[1], i / n), y = groundY(x, z); put(P, new BoxGeometry(0.08, h, 0.08), x, y + h / 2, z, t); for (let k = 0; k < l / 0.4; k += 1) { const q = k * 0.4 / l; if (q <= 1) G.userData.posts.push([mix(a[0], b[0], q), mix(a[1], b[1], q), 0.22]); } if (i < n) { const x1 = mix(a[0], b[0], (i + 1) / n), z1 = mix(a[1], b[1], (i + 1) / n), y1 = groundY(x1, z1), w = l / n; for (const k of [h - 0.04, 0.2]) { const g = new BoxGeometry(w, 0.06, 0.05); g.rotateZ(Math.atan2(y1 - y, w)); put(P, g, (x + x1) / 2, (y + y1) / 2 + k, (z + z1) / 2, t); } for (let k = 1; k < bars; k++) { const e = k / bars; put(P, new BoxGeometry(0.018, h - 0.28, 0.018), mix(x, x1, e), mix(y, y1, e) + h / 2 + 0.07, mix(z, z1, e), t); } } } };
  rail(spot(RELIEFS[5], 9, 1.5), spot(RELIEFS[5], 9, 9), 1.3, 10);
  for (const [L, m] of [[P, pale], [D, dark]]) { const o = new Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = true; G.add(o); } return G;
}

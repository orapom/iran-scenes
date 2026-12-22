// What stands in the garden's rooms (r57-r60): carpets, a carved red velvet sofa and chairs, a low table with a printed
// cloth, floor cushions against the walls, brass wall lamps with glass chimneys, jars. Simple, true-sized, instanced nowhere:
// a room has a handful of each.
import { Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, PlaneGeometry, Vector2, CapsuleGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';
import { indoor, carpet } from './indoors.js';

export const meta = {
  id: 'shazdeh-garden/furniture', name: { fa: 'اسباب اتاق‌ها', en: 'Furnishings of the rooms' }, kind: 'prop', place: 'shazdeh-garden', made: 'code',
  size: { w: 4.5, d: 4.2, h: 2.1 }, sources: ['places/shazdeh-garden/NOTES.md#rooms'], budget: { tris: 10000 },
};
export function furnishing(S) {
  if (S.furn) return S.furn;
  const I = (c, key, o = {}) => indoor(S, { color: c, roughness: 0.8, ...o }, { key: 'f' + key, day: 0.9, night: 0.8 });
  const M = { wood: I(0x5a3018, 'wood', { roughness: 0.45 }), velvet: I(0xa01820, 'velvet'), brass: I(0xb8892e, 'brass', { roughness: 0.35 }), cloth: I(0x9c5a3c, 'cloth'), blue: I(0x2aa0b4, 'blue', { roughness: 0.3 }), green: I(0x1e6a3c, 'green', { roughness: 0.3 }),
    bulb: I(0xfff0d0, 'bulb', { emissive: 0xffd090, emissiveIntensity: 0.6 }), rugs: [carpet(3), carpet(4, false), carpet(5)].map((map, i) => indoor(S, { map }, { key: 'rug' + i, day: 0.95, night: 0.75 })) };
  const mesh = (m, ...g) => { const q = new Mesh(mergeGeometries(g.map((x) => { const n = x.index ? x.toNonIndexed() : x; return n; })), M[m]); return q; };
  const bx = (w, h, d, x, y, z, ry = 0) => { const g = new BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); return g; };
  const cy = (a, b, h, x, y, z, n = 10) => { const g = new CylinderGeometry(a, b, h, n); g.translate(x, y, z); return g; };
  const pad = (w, h, d, x, y, z) => { const g = new SphereGeometry(0.5, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * Math.pow(Math.abs(v * 2), 0.45) / 2; p.setXYZ(i, f(p.getX(i)) * w, f(p.getY(i)) * h, f(p.getZ(i)) * d); } g.computeVertexNormals(); g.translate(x, y, z); return g; };
  const at = (g, x, y, z, ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; return g; };
  const F = {
    rug: (w, d, i = 0) => { const g = new PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const m = new Mesh(g, M.rugs[i % 3]); m.userData.noCollide = true; const q = new Group(); q.add(m); m.position.y = 0.012 + 0.002 * i; return q; },
    // seats: an oval back in a carved frame, sprung seat, turned legs; n backs side by side
    seat: (n = 1) => { const g = new Group(), w = 0.6 * n, W = [], V = [pad(w, 0.17, 0.56, 0, 0.43, 0)]; W.push(bx(w + 0.06, 0.07, 0.58, 0, 0.34, 0));
      for (const x of [-w / 2, w / 2]) for (const z of [-0.24, 0.24]) W.push(cy(0.03, 0.018, 0.34, x, 0.17, z));
      for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 0.56, r = new SphereGeometry(0.29, 18, 12); r.scale(0.86, 1.15, 0.14); r.translate(x, 0.85, -0.29); W.push(r); const v = new SphereGeometry(0.235, 18, 12); v.scale(0.86, 1.18, 0.26); v.translate(x, 0.85, -0.26); V.push(v); const c = new SphereGeometry(0.1, 10, 8); c.scale(1.4, 0.7, 0.4); c.translate(x, 1.21, -0.29); W.push(c); }
      if (n > 1) for (const s of [-1, 1]) { W.push(cy(0.03, 0.03, 0.26, s * w / 2, 0.55, 0.2)); const c = new CapsuleGeometry(0.055, 0.42, 4, 10); c.rotateX(Math.PI / 2); c.translate(s * w / 2, 0.68, -0.02); V.push(c); }
      g.add(mesh('wood', ...W), mesh('velvet', ...V)); return g; },
    table: () => { const g = new Group(); g.add(mesh('wood', cy(0.48, 0.48, 0.04, 0, 0.42, 0, 20), ...[0, 1, 2, 3].map((k) => cy(0.03, 0.02, 0.4, Math.cos(k * 1.57 + 0.8) * 0.36, 0.2, Math.sin(k * 1.57 + 0.8) * 0.36))), mesh('cloth', cy(0.5, 0.56, 0.12, 0, 0.395, 0, 20)), mesh('blue', jar(0.07, 0.2, 0.12, 0.46, 0.05)), mesh('brass', jar(0.06, 0.3, -0.15, 0.46, -0.06))); return g; },
    cushions: (n) => { const g = new Group(), V = [], C = []; for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 0.92; C.push(pad(0.9, 0.1, 0.68, x, 0.07, 0.38)); const p = pad(0.82, 0.5, 0.16, 0, 0, 0); p.rotateX(-0.16); p.translate(x, 0.36, 0.1); V.push(p); } g.add(mesh('velvet', ...V), mesh('cloth', ...C)); return g; },
    lamp: () => { const g = new Group(); g.add(mesh('brass', cy(0.05, 0.05, 0.02, 0, 0, 0), bx(0.02, 0.02, 0.16, 0, 0, 0.08), cy(0.045, 0.02, 0.06, 0, 0.03, 0.16)), mesh('bulb', jar(0.045, 0.2, 0, 0.06, 0.16))); return g; },
    jar: (m = 'green', s = 1) => { const g = new Group(); g.add(mesh(m, jar(0.16 * s, 0.5 * s, 0, 0, 0))); return g; }, at,
  };
  function jar(r, h, x, y, z) { const g = new LatheGeometry([[0, 0], [r * 0.6, 0], [r, h * 0.35], [r * 0.85, h * 0.6], [r * 0.4, h * 0.8], [r * 0.6, h]].map(([a, b]) => new Vector2(a, b)), 14); g.translate(x, y, z); return g; }
  return S.furn = F;
}
export function build(ctx) {
  const F = furnishing(shared(ctx)), g = new Group();
  g.add(F.rug(3, 4.2), F.at(F.seat(4), 0, 0, -1.4), F.at(F.seat(1), -1.5, 0, 0, 1.2), F.at(F.seat(1), 1.5, 0, 0, -1.2), F.at(F.table(), 0, 0, 0), F.at(F.cushions(3), 0, 0, 1.6, Math.PI), F.at(F.jar(), 1.7, 0, -1.4), F.at(F.lamp(), -1.9, 1.7, -1.6)); return g;
}

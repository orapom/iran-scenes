// The Mas'a from outside: the long walls with their bays (barred windows, trefoil niches, the great striped arch, small
// windows above), grey marble pilasters, cornices and the parapet; the open arcade over the mosque's roof terrace; the
// higher blocks over the escalator halls; the round dome over Safa and the eight-sided one over Marwa (masa-24..27).
// Always there, and cheap; `fills` close the openings while the inside is not drawn.
import { Group, MeshStandardMaterial, LatheGeometry, Vector2, Color, SphereGeometry } from 'three';
import { FLOORS, ROOF_Y, BLOCK_Y, SAFA, MARWA, LIFTS, BAY, RING, runs } from './survey.js';
import { OUT, wells } from './floors.js';
import { walls, merge, box, mesh, slab, repeat, rect, flat } from './geo.js';
import { archPanel } from '../ottoman.js';

export const meta = {
  id: 'masjid-al-haram/masa-shell', name: { fa: 'نمای بیرونی مسعی و گنبدهایش', en: "The Mas'a from outside, with its domes" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 78, h: 47 }, sources: ['places/masjid-al-haram/notes/masa.md#outside'], budget: { tris: 30000 },
};
const lathe = (P, n, s, y, t, ry = 0) => { const g = new LatheGeometry(P.map(([r, h]) => new Vector2(r, h)), n); if (ry) g.rotateY(ry); g.translate(s, y, t); return g; };

export function build({ M }, tex) {
  const G = new Group(); G.name = 'masa-shell'; const fills = new Group(); fills.name = 'masa-fills'; G.add(fills);
  const F = tex.facade, face = new MeshStandardMaterial({ map: F.map, emissiveMap: F.mask, emissive: new Color(1, 0.93, 0.8), emissiveIntensity: 0, roughness: 0.72, envMap: M.env.day, envMapIntensity: 0.55 }); M.envMats.push(face);
  const grey = new MeshStandardMaterial({ color: 0x9a9b9c, roughness: 0.5, envMap: M.env.day, envMapIntensity: 0.5, emissive: new Color(0.62, 0.6, 0.55), emissiveIntensity: 0 }); M.envMats.push(grey);
  const L = [], fill = [], trim = [], pil = [], top = FLOORS[2].y;
  for (const r of runs(0)) {
    const along = Math.abs(r.b[0] - r.a[0]) > Math.abs(r.b[1] - r.a[1]), u = (p, d) => (along ? p[0] / BAY : (r.u0 + d) / BAY);
    const dx = (r.b[0] - r.a[0]) / r.len, dt = (r.b[1] - r.a[1]) / r.len, ry = -Math.atan2(dt, dx), mid = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2];
    const strip = (y0, y1, out) => { const g = box(-r.len / 2 - out, r.len / 2 + out, y0, y1, -out, 0.1); g.rotateY(ry); g.translate(mid[0], 0, mid[1]); trim.push(g); };
    strip(29.75, 30.95, 0.3);
    if (r.open) { fill.push([[r.a[0], 1.75], [r.b[0], 1.75], 0, top - 0.95, 0, 1], [[r.a[0], 1.75], [r.b[0], 1.75], top, 29.1, 0, 1]); strip(top - 0.4, top + 0.12, 0.35); continue; }
    const y0 = r.door ? 4.3 : 0;
    L.push([r.a, r.b, y0, ROOF_Y, u(r.a, 0), u(r.b, r.len), y0 / 30, 1]);
    if (r.door) { fill.push([r.a, r.b, 0, 4.3, 0, 1]); strip(4.3, 5.0, 0.5); }
    strip(22.6, 23.3, 0.35); strip(12.6, 13.0, 0.22); if (!r.door) strip(0, 0.7, 0.25);
    if (r.len > 12) { const n0 = along ? Math.ceil(Math.min(r.a[0], r.b[0]) / BAY) * BAY : 0; for (let k = 0; k < 60; k++) { let s, t; if (along) { s = n0 + k * BAY; if (s > Math.max(r.a[0], r.b[0])) break; t = r.a[1] + (s - r.a[0]) * dt / dx; } else { const d = k * BAY; if (d > r.len) break; s = r.a[0] + dx * d; t = r.a[1] + dt * d; } pil.push([s, 0, t, ry]); } }
  }
  G.add(mesh(walls(L, true), face, 'facade', { receive: true }), mesh(merge(trim), M.stoneW, 'cornices', { receive: true }));
  G.add(repeat(merge([box(-0.6, 0.6, 0, 22.6, -0.45, 0.1), box(-0.8, 0.8, 11.6, 12.6, -0.62, 0.1), box(-0.72, 0.72, 0, 1.4, -0.58, 0.1)]), grey, pil, 'pilasters', { receive: true }));
  fills.add(mesh(walls(fill, true), M.openingW, 'openings'));
  // the arcade over the terrace of the mosque's roof (masa-24)
  const A = archPanel(BAY, ROOF_Y - top, 3.4, 5.4, 1.2, 0.9); A.translate(BAY / 2, top, 0.45);
  G.add(repeat(A, M.stoneW, Array.from({ length: 22 }, (_, i) => [i * BAY, 0, 0]), 'terrace-arches', { receive: true }), mesh(box(198, 205, top, ROOF_Y, 0, 0.9), M.stoneW, 'terrace-end'));
  // the roof and the higher blocks
  G.add(mesh(slab(OUT, wells(), 29.1, ROOF_Y), M.stoneW, 'roof', { cast: true, receive: true }));
  const bl = [], blr = [], i0 = RING.findIndex(([x, y]) => x === 304.1 && y === -1.7), i1 = RING.findIndex(([x, y]) => x === 304.2 && y === 42.4);
  for (const P of [...LIFTS.slice(0, 2).map(({ block: [a, b, c, d] }) => rect(a, b, c, d)), RING.slice(i0, i1 + 1)]) {
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.3) bl.push([p, q, ROOF_Y, BLOCK_Y, 0, Math.max(0.2, l > 7 ? Math.round(l / BAY) : l / BAY), 23.7 / 30, 28.3 / 30]); });
    blr.push(flat(P, P.length > 4 ? [wells()[1]] : [], BLOCK_Y));
  }
  G.add(mesh(walls(bl, true), face, 'blocks', { receive: true }), mesh(merge(blr), M.stoneW, 'block-roofs', { receive: true }));
  // the dome over Safa: a wide sloping shell, a drum with paired grilles, a low dome, a gilt finial (masa-27)
  const S = SAFA, Mw = MARWA, white = M.plaster;
  G.add(mesh(merge([lathe([[S.dome, 0], [S.dome, 1.6], [S.dome - 0.6, 2.3], [10.4, 3.4]], 24, S.s, ROOF_Y, S.t), lathe([[9.4, 3.2], [9.4, 7.4], [9.75, 7.5], [9.75, 8.2], [9.2, 8.25]], 48, S.s, ROOF_Y, S.t)]), white, 'safa-drum', { cast: true }));
  G.add(mesh(lathe([[9.3, 8.2], [8.2, 8.75], [6.2, 9.35], [3.6, 9.8], [0.02, 10.0]], 48, S.s, ROOF_Y, S.t), M.stone, 'safa-cap', { cast: true }));
  const win = Array.from({ length: 24 }, (_, i) => { const a = (Math.floor(i / 2) + (i % 2 ? 0.62 : 0.38)) / 12 * Math.PI * 2; return [S.s + Math.cos(a) * 9.4, ROOF_Y + 5.3, S.t + Math.sin(a) * 9.4, -a]; });
  G.add(repeat(box(-0.03, 0.06, -1.3, 1.3, -0.52, 0.52), M.glass, win, 'safa-windows'));
  // over Marwa: an eight-sided drum with arched windows and a low pyramid
  const o8 = Math.PI / 8, Rm = 17.7 / Math.cos(o8), oct = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return [Mw.s + Math.cos(a) * Rm, Mw.t + Math.sin(a) * Rm]; });
  G.add(mesh(walls(oct.map((p, i) => [p, oct[(i + 1) % 8], BLOCK_Y, 39, 0, 1.4, 23.5 / 30, 28.5 / 30]), true), face, 'marwa-drum'));
  G.add(mesh(lathe([[Rm + 0.7, 5], [Rm + 0.7, 5.5], [2.6, 10], [2.4, 11.2], [0.02, 11.6]], 8, Mw.s, BLOCK_Y, Mw.t, o8 + Math.PI / 2 - Math.PI / 2), M.stoneDark, 'marwa-roof', { cast: true }));
  const fin = (s, y, t) => { const b = (r, h) => { const g = new SphereGeometry(r, 12, 8); g.translate(s, y + h, t); return g; }; return [lathe([[0.7, 0], [0.35, 0.4], [0.2, 0.9]], 12, s, y, t), b(0.5, 1.2), b(0.36, 2.0), lathe([[0.16, 2.2], [0.26, 2.5], [0.05, 4.4], [0, 4.4]], 10, s, y, t)]; };
  G.add(mesh(merge([...fin(S.s, ROOF_Y + 9.9, S.t), ...fin(Mw.s, BLOCK_Y + 11.4, Mw.t)]), M.gold, 'finials'));
  G.userData = { fills, setLamp(l) { face.emissiveIntensity = 0.95 * l; grey.emissiveIntensity = 0.3 * l; } };
  return G;
}

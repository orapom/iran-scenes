// What was carved on the smoothed west wall in 1958 (today only): a framed panel with a small crown over it, a second one and a short third.
// The second is the Persian account of Shapur I: its title is drawn after the photo (panel-title.js), its twelve lines of text are read and noted (places/bishapur/NOTES.md, "Inscriptions") but not drawn
// yet; the first names officers of the last century, so its lines stay blank. Blank lines are plain ruled stone: nothing here looks like letters that is not one.
import { BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng as mk } from '../../tex.js';
import { lit } from './shared.js';
import { STATUE } from './plan.js';
import { cutMap, written } from '../bishapur/letters/strokes.js';
import * as title from './panel-title.js';
export const meta = {
  id: 'shapur-cave/panels', name: { fa: 'لوح‌های دیوار باختری', en: 'Panels of the west wall' }, kind: 'relief', place: 'shapur-cave', made: 'code',
  size: { w: 0.4, d: 11.5, h: 3 }, sources: ['places/shapur-cave/NOTES.md#inscriptions', 'places/bishapur/NOTES.md#inscriptions'], budget: { tris: 4000 },
};
// The stone of a panel: brownish marble with veins, darker where water ran. No writing: what is cut in it comes from `cuts`
function face(seed) {
  const c = document.createElement('canvas'), r = mk(seed); c.width = 512; c.height = 660; const x = c.getContext('2d'); x.fillStyle = '#d3c8ba'; x.fillRect(0, 0, 512, 660);
  for (let i = 0; i < 900; i++) { const v = 140 + r() * 85 | 0, w = r(); x.fillStyle = w < 0.25 ? `rgba(${v + 22},${v},${v - 22},.1)` : `rgba(${v},${v - 5},${v - 9},.1)`; const s = 6 + r() * 46; x.beginPath(); x.ellipse(r() * 512, r() * 660, s * 1.4, s * 0.6, -0.5 + r() * 0.4, 0, 6.3); x.fill(); }
  for (let i = 0; i < 46; i++) { x.strokeStyle = r() < 0.4 ? `rgba(206,196,182,${0.15 + r() * 0.3})` : `rgba(92,72,62,${0.1 + r() * 0.25})`; x.lineWidth = 0.6 + r() * 1.6; let u = r() * 512, v = r() * 660, a = -0.6 + r() * 0.5; x.beginPath(); x.moveTo(u, v); for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 0.7; u += Math.cos(a) * 13; v += Math.sin(a) * 13; x.lineTo(u, v); } x.stroke(); }
  for (let i = 0; i < 9000; i++) { const v = 110 + r() * 125 | 0; x.fillStyle = `rgba(${v},${v - 5},${v - 10},.14)`; x.fillRect(r() * 512, r() * 660, 1 + r() * 2, 1 + r() * 2); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// The cuts of a panel, w x h metres: the frame line, the ruling between the lines of writing, a cartouche, and the title. Lines of writing not drawn yet are left as plain stone between their rules
function cuts(w, h, { rules, box, title, drips }) {
  const k = w / 2000, line = (g, a, b, c, d, br) => { for (let i = 0; i < 4; i++) { const v = 45 * (i + 1); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = br * (1 - i / 4); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } };
  return cutMap([], [0, 0, w, h], { px: w > 1.2 ? 1150 : 900,
    rub: (g) => { g.globalCompositeOperation = 'lighten'; const e = 0.012, W = w - 2 * e;
      if (!rules.length) return;
      line(g, e, e, w - e, e, 0.005); line(g, e, h - e, w - e, h - e, 0.005); line(g, e, e, e, h - e, 0.005); line(g, w - e, e, w - e, h - e, 0.005);
      for (const y of rules) line(g, e, y * h, w - e, y * h + 0.004, 0.0035);
      if (box) { const [a, b, c, d] = box; line(g, e + a * W, b * h, e + c * W, b * h, 0.004); line(g, e + a * W, d * h, e + c * W, d * h, 0.004); line(g, e + a * W, b * h, e + a * W, d * h, 0.004); line(g, e + c * W, b * h, e + c * W, d * h, 0.004); }
      if (!title) return;
      const N = 7, P = title.STROKES.trim().split('\n').map((l) => l.split(' ').map((q) => q.split(',').map((v) => v * k))), cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
      for (let i = 0; i < N; i++) for (const p of P) for (let j = 0; j < p.length - 1; j++) { const q = [p[Math.max(0, j - 1)], p[j], p[j + 1], p[Math.min(p.length - 1, j + 2)]], at = (t, m) => (m < 2 ? cr(q[0][m], q[1][m], q[2][m], q[3][m], t) : q[1][2] + (q[2][2] - q[1][2]) * t);
        for (let t = 0; t < 1; t += 0.1) { const b = at(t + 0.05, 2), v = Math.round(255 * Math.min(1, 0.35 + b / 0.014) * (i + 1) / N); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = Math.max(0.0008, b * (1 - i / N)); g.beginPath(); g.moveTo(at(t, 0), at(t, 1)); g.lineTo(at(t + 0.1, 0), at(t + 0.1, 1)); g.stroke(); } }
      for (const [x, y, r] of title.DOTS) for (let i = 0; i < 12; i++) { const v = Math.round(255 * (i + 1) / 12), q = r * k * (1 - i / 12); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x * k, y * k - q); g.lineTo(x * k + q * 0.9, y * k - q * 0.1); g.lineTo(x * k, y * k + q); g.lineTo(x * k - q * 0.9, y * k + q * 0.1); g.fill(); } },
    marks: (g) => { const r = mk(31);       // dark water stains that ran down from the upper edge (c57)
      for (const [x, y0, y1, b] of drips) for (let y = y0, u = x, s = 0; y < y1; y += 0.0015) { s += (r() - 0.5) * 0.0004 - s * 0.05; u += s; const t = (y - y0) / (y1 - y0), w2 = b * (0.75 + 0.22 * Math.sin(y * 61 + x * 40) + 0.12 * Math.sin(y * 173)) * (1 - 0.6 * t), v = 175 - 70 * t | 0; g.globalCompositeOperation = 'lighten'; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(u, y, w2, 0.004, 0, 0, 6.3); g.fill(); } } });
}
function crown() {
  const s = new Shape(); s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0.26, 0.3); s.lineTo(0.16, 0.27); s.lineTo(0.15, 0.36); s.quadraticCurveTo(0, 0.5, -0.15, 0.36); s.lineTo(-0.16, 0.27); s.lineTo(-0.26, 0.3); s.closePath();
  const L = [new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 })]; for (let i = 0; i < 8; i++) { const p = new CylinderGeometry(0.02, 0.02, 0.02, 8); p.scale(1, 1, 2.1); p.rotateX(Math.PI / 2); p.rotateZ(0); const a = i * Math.PI / 4; p.rotateZ(a); p.translate(Math.sin(a) * 0.055, 0.22 + Math.cos(a) * 0.055, 0.075); L.push(p); } L.push(new BoxGeometry(0.36, 0.05, 0.03).translate(0, 0.05, 0.07));
  return mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
}
export function build(ctx) {
  const g = new Group(), X = ctx.wallX || (() => -13.7); g.name = 'panels';
  // [y of the middle above the statue's feet, z from the statue, width, height, seed, kind, what is cut in it]
  const evenly = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  for (const [y, z, w, h, sd, k, cut] of [
    [3.42, 6.05, 1.32, 2.1, 5, 1, { rules: evenly(0.115, 0.875, 13), box: [0.2, 0.892, 0.8, 0.962], drips: [[0.98, 0.62, 0.95, 0.02], [0.96, 0.95, 1.25, 0.006]] }],
    [2.05, -3.3, 1.3, 1.67, 9, 0, { rules: evenly(0.141, 0.925, 12), title, drips: [[0.812, 0.012, 0.16, 0.024], [0.806, 0.15, 0.62, 0.007], [0.9, 0.012, 0.13, 0.016], [0.902, 0.12, 0.34, 0.006], [1.095, 0.13, 0.24, 0.02], [1.06, 0.22, 0.4, 0.007], [1.11, 0.22, 0.75, 0.005]] }],
    [2.2, -5, 1.5, 1.4, 13, 2, { rules: [], drips: [] }]]) {
    const x = X(y + STATUE[1], z + STATUE[2], h / 2 + 0.05, w / 2 + 0.05) + (title === cut.title ? 0.13 : 0.03), p = new Group(), ff = (v) => v.toFixed(4), st = written(new MeshStandardMaterial({ map: face(sd), roughness: 0.85 }), { field: [0, 0, w, h], key: 'panel' + ff(w), depth: 0.006, tone: [0.42, 0.4, 0.4], mark: [0.2, 0.19, 0.14], grain: 0.5,
      where: `wS = vWP.x + ${ff(w / 2)}; wY = ${ff(h / 2)} - vWP.y; wOn = 1.0;`, side: 'vec3(1.0, 0.0, 0.0)' }), f = new Mesh(new PlaneGeometry(w, h), st.material); st.set(cuts(w, h, cut)); p.add(f);
    if (k !== 2) { const e = 0.09, fm = new MeshStandardMaterial({ color: 0xbab0a0, roughness: 1 }), fr = mergeGeometries([new BoxGeometry(w + 2 * e, e, 0.12).translate(0, h / 2 + e / 2, 0), new BoxGeometry(w + 2 * e, e, 0.12).translate(0, -h / 2 - e / 2, 0), new BoxGeometry(e, h, 0.12).translate(-w / 2 - e / 2, 0, 0), new BoxGeometry(e, h, 0.12).translate(w / 2 + e / 2, 0, 0)]); p.add(new Mesh(fr, fm)); if (k === 1) { const c = new Mesh(crown(), fm); c.position.set(0, h / 2 + 0.16, 0.14); p.add(c); } }
    p.rotation.y = Math.PI / 2; p.position.set(x, y + STATUE[1], z + STATUE[2]); g.add(p);
  }
  return lit(ctx, g);
}

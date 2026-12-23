// What was carved on the smoothed west wall in 1958 (today only): a framed panel with a small crown over it, a second one and a short third.
// The first names living and dead officers, so none of them is written out: the rows are strokes that spell nothing.
import { BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng as mk } from '../../tex.js';
import { lit } from './shared.js';
import { STATUE } from './plan.js';
export const meta = {
  id: 'shapur-cave/panels', name: { fa: 'لوح‌های دیوار باختری', en: 'Panels of the west wall' }, kind: 'relief', place: 'shapur-cave', made: 'code',
  size: { w: 0.4, d: 11.5, h: 3 }, sources: ['places/shapur-cave/NOTES.md#inscriptions'], budget: { tris: 4000 },
};
function rows(n, seed, big) {      // rows of worn cursive strokes without letters
  const c = document.createElement('canvas'), r = mk(seed); c.width = 512; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#beb4a4'; x.fillRect(0, 0, 512, 800);
  for (let i = 0; i < 2600; i++) { const v = 135 + r() * 75 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 16},${0.05 + r() * 0.12})`; const s = 2 + r() * 26; x.fillRect(r() * 512, r() * 800, s, s * (0.3 + r())); }
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(48,46,42,${0.05 + r() * 0.12})`; const u = r() * 512; x.fillRect(u, r() * 500, 2 + r() * 9, 80 + r() * 300); }
  x.lineCap = 'round'; const h = 720 / n;
  for (let k = 0; k < n; k++) { const y = 46 + k * h + h * 0.55; if (big !== 2) { x.strokeStyle = 'rgba(70,66,60,.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(26, y + h * 0.42); x.lineTo(486, y + h * 0.42); x.stroke(); }
    let u = 486 - (big && k < 2 ? 40 : 6); const end = big && k < 2 ? 70 : 30, f = big && k < 2 ? 1.5 : 1;
    while (u > end) { const w = (10 + r() * 26) * f, a = h * 0.3 * f; x.strokeStyle = `rgba(52,48,43,${0.55 + r() * 0.3})`; x.lineWidth = (2.2 + r() * 1.6) * f; x.beginPath(); x.moveTo(u, y - a * r()); x.quadraticCurveTo(u - w * 0.4, y + a * (0.4 + r() * 0.6), u - w, y - a * (r() * 0.5 - 0.1)); x.stroke(); if (r() < 0.45) x.fillRect(u - w * 0.5, y - a * (0.7 + r() * 0.5), 3, 3); u -= w + (r() < 0.35 ? 9 : 1.5); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function crown() {
  const s = new Shape(); s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0.26, 0.3); s.lineTo(0.16, 0.27); s.lineTo(0.15, 0.36); s.quadraticCurveTo(0, 0.5, -0.15, 0.36); s.lineTo(-0.16, 0.27); s.lineTo(-0.26, 0.3); s.closePath();
  const L = [new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 })]; for (let i = 0; i < 8; i++) { const p = new CylinderGeometry(0.02, 0.02, 0.02, 8); p.scale(1, 1, 2.1); p.rotateX(Math.PI / 2); p.rotateZ(0); const a = i * Math.PI / 4; p.rotateZ(a); p.translate(Math.sin(a) * 0.055, 0.22 + Math.cos(a) * 0.055, 0.075); L.push(p); } L.push(new BoxGeometry(0.36, 0.05, 0.03).translate(0, 0.05, 0.07));
  return mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
}
export function build(ctx) {
  const g = new Group(), X = ctx.wallX || (() => -13.7); g.name = 'panels';
  // [y of the middle above the statue's feet, z from the statue, width, height, rows, seed, kind]
  for (const [y, z, w, h, n, sd, k] of [[3.42, 6.05, 1.32, 2.1, 17, 5, 1], [2.05, -3.3, 1.3, 1.95, 15, 9, 0], [2.2, -5, 1.5, 1.4, 5, 13, 2]]) {
    const x = X(y + STATUE[1], z + STATUE[2], h / 2 + 0.05, w / 2 + 0.05) + 0.03, p = new Group(), f = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: rows(n, sd, k), roughness: 1 })); p.add(f);
    if (k !== 2) { const e = 0.09, fm = new MeshStandardMaterial({ color: 0xbab0a0, roughness: 1 }), fr = mergeGeometries([new BoxGeometry(w + 2 * e, e, 0.12).translate(0, h / 2 + e / 2, 0), new BoxGeometry(w + 2 * e, e, 0.12).translate(0, -h / 2 - e / 2, 0), new BoxGeometry(e, h, 0.12).translate(-w / 2 - e / 2, 0, 0), new BoxGeometry(e, h, 0.12).translate(w / 2 + e / 2, 0, 0)]); p.add(new Mesh(fr, fm)); if (k === 1) { const c = new Mesh(crown(), fm); c.position.set(0, h / 2 + 0.2, 0); p.add(c); } }
    p.rotation.y = Math.PI / 2; p.position.set(x, y + STATUE[1], z + STATUE[2]); g.add(p);
  }
  return lit(ctx, g);
}

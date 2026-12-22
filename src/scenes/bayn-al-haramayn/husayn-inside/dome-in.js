// The old dome from inside, as one still sees it under today's gold shell (hi05, hi65, hi82): a ring of round dark-hearted lamps in mirror frames, a drum with
// twelve pointed windows in gold frames with green lattice (1.30 m wide, 1.25 m apart, 9.73 m across: BOOK pp. 9-10), a pale band under and over them, a silver
// mirror shell with ten round dark medallions about a many-pointed rose. Heights over the floor are fitted between the roof and the outer shell (NOTES.md, 17).
import { BufferGeometry, CanvasTexture, CircleGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Mesh, Object3D, SRGBColorSpace, TorusGeometry, Vector2 } from 'three';
import { flower, sheet } from '../front-tiles.js';
import { archP, join, plate, rectP, ribbon } from './geo.js';
import { glossy } from './light.js';
import { DOME, Y } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-dome', name: { fa: 'گنبد از درون', en: 'The dome from inside' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 10.1, d: 10.1, h: 8.6 }, sources: ['refs hi05, hi65, hi82', 'NOTES.md'], budget: { tris: 30000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), R = DOME.r, y0 = Y.ring, b0 = 8.75, w0 = 9.0, w1 = 10.9, s0 = 11.55; g.name = 'sanct-dome';
  const lathe = (l, m, n = 96) => { const q = new LatheGeometry(l.map(([r, y]) => new Vector2(r, y)), n), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 * Math.PI * R, p.getY(i)); const e = new Mesh(q, m); g.add(e); return e; };
  lathe([[R + 0.02, y0], [R + 0.02, y0 + 0.02], [R - 0.2, y0 - 0.05], [R - 0.26, y0 + 0.05], [R - 0.26, y0 + 0.42], [R - 0.12, y0 + 0.5], [R, y0 + 0.5]].reverse(), M.trim); lathe([[R + 0.15, y0 - 0.06], [R - 0.2, y0 - 0.05]], M.goldy); const bandAt = (a, b) => { const e = lathe([[R - 0.02, b], [R - 0.02, a]], M.rim), u = e.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (u.getY(i) - a) / (b - a) * 0.5); }; bandAt(y0 + 0.5, w0 - 0.05); bandAt(w1 + 0.1, w1 + 0.55); yield;
  // the drum's wall with twelve windows, bent from a flat strip
  const N = 12, W = 2 * Math.PI * R / N, one = [], fr = [], pa = [], bend = (q, off, k) => { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = (k + p.getX(i) / W) / N * 6.28318, r = R + off - p.getZ(i); p.setXYZ(i, Math.sin(a) * r, p.getY(i), Math.cos(a) * r); } const ix = q.index ? q.toNonIndexed() : q; ix.computeVertexNormals(); return ix; };
  for (let k = 0; k < N; k++) { const a = archP(0, 1.2, w0 + 0.12, w0 + 1.1, w1 - 0.1, 8); for (const s of [-1, 1]) for (const [p, q] of [[0.68, 0.98], [0.98, W / 2]]) one.push(bend(plate(rectP(Math.min(s * p, s * q), Math.max(s * p, s * q), w0 - 0.05, w1 + 0.1)), 0, k)); one.push(bend(plate(rectP(-0.68, 0.68, w0 - 0.05, w1 + 0.1), [a]), 0, k)); fr.push(bend(ribbon(a, 0.12, -0.02, 0.05), 0, k)); pa.push(bend(plate(a), 0.12, k)); }
  g.add(new Mesh(join(one), M.mirrorPlain), new Mesh(join(fr), M.goldy)); { const q = join(pa), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 1.2 + 0.5, (u.getY(i) - w0) / 1.9); g.add(new Mesh(q, M.pane)); } yield;
  // the shell
  const L = [], n = 30; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; L.push([Math.max(0.01, R * Math.pow(Math.cos(t), 0.86)), s0 - 0.1 + (DOME.apex - s0 + 0.1) * Math.sin(t)]); } lathe(L.reverse(), M.mirror);
  const c = new CanvasTexture(sheet(1024, 1024, (x) => { x.clearRect(0, 0, 1024, 1024); for (const [r, k, a, b] of [[470, 32, '#6f7f9c', '#b98a3c'], [360, 24, '#8a94a4', '#a8443a'], [240, 16, '#4f6fa8', '#c9a24c']]) for (let i = 0; i < k; i++) { const t = i / k * 6.2832; x.strokeStyle = i % 2 ? a : b; x.lineWidth = 6; x.beginPath(); x.ellipse(512 + Math.cos(t) * r * 0.78, 512 + Math.sin(t) * r * 0.78, r * 0.2, r * 0.075, t, 0, 7); x.stroke(); } flower(x, 512, 512, 130, '#c9ccd2', '#d9a63c', 16); })); c.colorSpace = SRGBColorSpace;
  const cap = new LatheGeometry(L.filter(([r]) => r < 2.9).map(([r, y]) => new Vector2(r, y - 0.03)), 48), q = cap.attributes.position, u = cap.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, 0.5 + q.getX(i) / 5.8, 0.5 + q.getZ(i) / 5.8); g.add(new Mesh(cap, glossy(ctx, { map: c, alphaTest: 0.5, env: 0.8, roughness: 0.2, side: 2 })));
  const put = (geo, m, list) => { const e = new InstancedMesh(geo, m, list.length); list.forEach(([r, y, a, look], i) => { o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.lookAt(look ? 0 : o.position.x, look ? y - 3 : y - 1, look ? 0 : o.position.z); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); };
  const med = new CanvasTexture(sheet(128, 128, (x) => { x.fillStyle = '#23262e'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = '#c9ccd2'; x.lineWidth = 6; x.stroke(); flower(x, 64, 64, 46, '#aeb4c0', '#c9a24c', 12); })); med.colorSpace = SRGBColorSpace; put(new CircleGeometry(0.36, 24), glossy(ctx, { map: med, env: 0.6 }), Array.from({ length: 10 }, (_, i) => [3.62, 14.93, i / 10 * 6.2832, 1]));
  const K = 44, ringL = Array.from({ length: K }, (_, i) => [R - 0.285, y0 + 0.235, i / K * 6.2832]), up = (geo, m, off) => { const e = new InstancedMesh(geo, m, K); ringL.forEach(([r, y, a], i) => { o.position.set(Math.sin(a) * (r - off), y, Math.cos(a) * (r - off)); o.rotation.set(0, a + Math.PI, 0); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); }; o.rotation.set(0, 0, 0); up(new TorusGeometry(0.13, 0.03, 6, 18), M.goldy, 0); up(new CircleGeometry(0.12, 16), M.dark, 0.0); up(new CircleGeometry(0.05, 10), M.lamp, 0.015);
  void BufferGeometry; void Float32BufferAttribute; g.traverse((e) => { e.userData.noCollide = true; }); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }

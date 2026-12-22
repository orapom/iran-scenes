// The tile panels of the Nasir al-Mulk Mosque as pieces for Parts (arch.js): each spandrel, pier strip, niche wall and square
// has its own drawing, made at its true size (tex/panels.js) and laid on by uvs (mat/panel.js). Sizes are rounded to 5 cm so
// that equal panels share a picture. In a front's local frame (u along, y up, v into the wall).
import { Mesh } from 'three';
import { bayGeo, box } from './arch.js';
import * as panelMat from './mat/panel.js';
import { spandrelHalf, stripTex, wallPanel, squarePanel } from './tex/panels.js';

export const meta = {
  id: 'nasir-al-mulk/panel', name: { fa: 'قاب‌های کاشی', en: 'Tile panels' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 1.35, d: 0.04, h: 1.35 }, sources: ['SOURCES.md r14 r19 r23 r30 r35 r37 r38', 'NOTES.md#tiles'], budget: { tris: 12 },
};
const r5 = (v) => Math.round(v * 20) / 20;
// uvs from the position: u from u0 over w, y from y0 over h
function fit(g, u0, w, y0, h) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - u0) / w, (p.getY(i) - y0) / h); return g; }

// a spandrel over the arch a { u, w, spring, crown }, from u - hw to u + hw, y0 to y1, `t` thick, standing before the wall (v from -t to 0)
export function spandrel(P, a, hw, y0, y1, ground = 'lav', t = 0.03) {
  const key = ['sp', ground, r5(a.w), r5(hw), r5(a.crown - a.spring), r5(y1 - a.spring), r5(y0 - a.spring)].join();
  const m = panelMat.build({}, key, () => spandrelHalf({ ...a, u: 0 }, hw, y0, y1, ground), { mirror: true });
  P.add(m, fit(bayGeo(a.u - hw, a.u + hw, y0, y1, t, a, 20).translate(0, 0, -t), a.u, hw, y0, y1 - y0));
}
// a pier strip w wide, its middle at u, from y0 to y1
export function strip(P, u, w, y0, y1, t = 0.035) { P.add(panelMat.build({}, 'strip', stripTex), fit(box(w, y1 - y0, t, u, y0, -t / 2), u - w / 2, w, y0, 1.1 * Math.max(0.6, w / 0.42))); }
// a wall panel w x h as a box t deep, its face toward -v at v; M: a matrix to place it (the panel's own frame: u centred)
export function wall(P, w, h, u, y, v, { ground = 'lav', t = 0.04, M = null, sky = 0.95, n = 1 } = {}) {
  const pw = w / n, m = panelMat.build({}, ['wp', ground, r5(pw), r5(h)].join(), () => wallPanel(pw, h, ground), { sky });
  for (let i = 0; i < n; i++) { const g = fit(box(pw, h, t, 0, 0, t / 2), -pw / 2, pw, 0, h).translate(u - w / 2 + (i + 0.5) * pw, y, v); P.add(m, M ? g.applyMatrix4(M) : g); }
}
export function square(P, w, h, u, y, ground = 'gold', t = 0.04) { P.add(panelMat.build({}, ['sq', ground, r5(w), r5(h)].join(), () => squarePanel(w, h, ground)), fit(box(w, h, t, u, y, -t / 2), u - w / 2, w, y, h)); }

// standalone: the square panel
export function build() { return new Mesh(fit(box(1.35, 1.35, 0.04, 0, 0, 0), -0.675, 1.35, 0, 1.35), panelMat.build({}, 'sq-sample', () => squarePanel(1.35, 1.35))); }

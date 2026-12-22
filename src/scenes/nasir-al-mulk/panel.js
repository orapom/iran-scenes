// The tile panels of the Nasir al-Mulk Mosque as pieces for Parts (arch.js): each spandrel, pier strip, niche wall and square
// has its own drawing, made at its true size (tex/panels.js) and laid on by uvs (mat/panel.js). Sizes are rounded to 5 cm so
// that equal panels share a picture. In a front's local frame (u along, y up, v into the wall).
import { Mesh } from 'three';
import { bayGeo, box } from './arch.js';
import * as panelMat from './mat/panel.js';
import { spandrelHalf, squarePanel } from './tex/panels.js';
import { stripTex, STRIP } from './tex/strips.js';
import { wallPanel, DESIGNS } from './tex/wall-panels.js';
import { goldSpandrel } from './tex/portal-panels.js';
import { iwanPanel } from './tex/iwan-panels.js';
import { southStrip, paleSpandrel } from './tex/south-tiles.js';
import { bandText } from './tex/facade.js';
import { dadoTex } from './tex/dado.js';

export const meta = {
  id: 'nasir-al-mulk/panel', name: { fa: 'قاب‌های کاشی', en: 'Tile panels' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 1.35, d: 0.04, h: 1.35 }, sources: ['SOURCES.md r14 r19 r23 r30 r35 r37 r38', 'NOTES.md#tiles'], budget: { tris: 12 },
};
const r5 = (v) => Math.round(v * 20) / 20;
// uvs from the position: u from u0 over w, y from y0 over h
export function fit(g, u0, w, y0, h) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - u0) / w, (p.getY(i) - y0) / h); return g; }

// a spandrel over the arch a { u, w, spring, crown }, from u - hw to u + hw, y0 to y1, `t` thick, standing before the wall (v from -t to 0); its
// edge is hidden in the brick band round the arch, never flush with the arch's own soffit
export function spandrel(P, a, hw, y0, y1, ground = 'lav', t = 0.03) {
  const key = ['sp', ground, r5(a.w), r5(hw), r5(a.crown - a.spring), r5(y1 - a.spring), r5(y0 - a.spring)].join();
  const m = panelMat.build({}, key, () => spandrelHalf({ ...a, u: 0 }, hw, y0, y1, ground), { mirror: true });
  P.add(m, fit(bayGeo(a.u - hw, a.u + hw, y0, y1, t, { ...a, w: a.w + 0.08, crown: a.crown + 0.05 }, 20).translate(0, 0, -t), a.u, hw, y0, y1 - y0));
}
// the spandrel of a great arch (the iwans'): bold gold scrolls, k times the portal's, or k 'pale': the south iwan's fine vines on pale rose (r38); M moves it (then a.u is 0)
export function greatSpandrel(P, a, hw, y0, y1, k = 1.8, M = null) {
  const q = bayGeo(a.u - hw, a.u + hw, y0, y1, 0.03, { ...a, w: a.w + 0.1, crown: a.crown + 0.06 }, 20).translate(0, 0, -0.03);
  if (k === 'pale') return picture(P, ['psp', r5(a.w), r5(hw), r5(y1 - a.spring)].join(), () => paleSpandrel({ ...a, u: 0 }, hw, y0, y1), q, a.u, hw, y0, y1 - y0, { mirror: true, M });
  picture(P, ['gsp', r5(a.w), r5(hw), r5(y1 - a.spring), k].join(), () => goldSpandrel({ ...a, u: 0 }, hw, y0, y1, { k, pal: 'lilac' }), q, a.u, hw, y0, y1 - y0, { mirror: true, M });
}
// one great framed picture for a whole wall of the north iwan (r19)
export function great(P, w, h, kind, y, v, M = null) { picture(P, ['iwan', kind, r5(w), r5(h)].join(), () => iwanPanel(w, h, kind), box(w, h, 0.04, 0, y, v), -w / 2, w, y, h, { sky: 0.95, M }); }
// a pier strip w wide, its middle at u, from y0 to y1; kind: the ochre chain of cartouches or the pale one (tex/strips.js), 'roses' or 'rosettes' (the south iwan's, tex/south-tiles.js)
export function strip(P, u, w, y0, y1, t = 0.035, kind = 'gold', v = 0) { P.add(panelMat.build({}, 'strip-' + kind, () => (kind === 'roses' || kind === 'rosettes' ? southStrip(kind) : stripTex(kind))), fit(box(w, y1 - y0, t, u, y0, v - t / 2), u - w / 2, w, y0, STRIP.h * Math.max(0.7, w / STRIP.w))); }
// any drawing of its own on a piece: `key` names it, `draw` makes it, laid from (u0, y0) over w x h; mirror: drawn half, mirrored about u0
export function picture(P, key, draw, geo, u0, w, y0, h, { mirror = false, sky = 0.95, M = null } = {}) { const g = fit(geo, u0, w, y0, h); P.add(panelMat.build({}, key, draw, { mirror, sky }), M ? g.applyMatrix4(M) : g); }
// wall panels, w x h in all, as boxes t deep, their faces toward -v at v; n: so many side by side, mirrored about the middle one;
// design: the first one's composition (tex/wall-panels.js), the next ones follow; M: a matrix to place them (their own frame: u centred)
export function wall(P, w, h, u, y, v, { ground = 'lav', t = 0.04, M = null, sky = 0.95, n = 1, design = null } = {}) {
  const pw = w / n, d0 = design ?? (r5(w) * 20 + r5(h) * 60 + ground.length * 5) % DESIGNS;
  for (let i = 0; i < n; i++) {
    const k = Math.round(d0 + Math.min(i, n - 1 - i) * 2) % DESIGNS, m = panelMat.build({}, ['wp', ground, r5(pw), r5(h), k].join(), () => wallPanel(pw, h, ground, k), { sky });
    const g = fit(box(pw, h, t, 0, 0, t / 2), -pw / 2, pw, 0, h).translate(u - w / 2 + (i + 0.5) * pw, y, v); P.add(m, M ? g.applyMatrix4(M) : g);
  }
}
export function square(P, w, h, u, y, ground = 'gold', t = 0.04) { P.add(panelMat.build({}, ['sq', ground, r5(w), r5(h)].join(), () => squarePanel(w, h, ground)), fit(box(w, h, t, u, y, -t / 2), u - w / 2, w, y, h)); }

// an inscription band from u0 to u1 at y, 0.66 m high (u runs to the left as one faces a front, so the picture is turned)
export function inscription(P, name, u0, u1, y, t = 0.05) { const w = u1 - u0; P.add(panelMat.build({}, 'ins-' + name, () => bandText(name, w)), fit(box(w, 0.66, t, (u0 + u1) / 2, y, -t / 2), u1, -w, y, 0.66)); }
// a pier's foot of pale stone carved in low relief: a cusped niche full of flowers and leaves (r14, r38)
export function dado(P, w, y0, y1, u, t = 0.09) { P.add(panelMat.build({}, 'dado', dadoTex, { bump: true }), fit(box(w, y1 - y0, t, u, y0, -t / 2), u - w / 2, w, y0, y1 - y0)); }

// standalone: the square panel
export function build() { return new Mesh(fit(box(1.35, 1.35, 0.04, 0, 0, 0), -0.675, 1.35, 0, 1.35), panelMat.build({}, 'sq-sample', () => squarePanel(1.35, 1.35))); }

// The underside of the side iwans' great arch (the shrine's own film of October 2025, 28 to 31 s: sharp, from below): bricks on edge along both rims, two borders of turquoise green with a chain of
// yellow eight-petalled stars, pairs of small red-brown discs and dark lozenges in a white ring, small rosy flowers between; in the middle the navy field of the great band, parted by one white line. Across: u, 0 at the
// wall's face; along: v, 0 at the arch's tip, where a star stands in both borders. On both sides the band's words, the basmala, sura 85 and the closing formula, drawn after the original (letters/buruj.draw, its two ends buruj-ends.py), laid from facet to facet.
// Its measures come from the opening's 5.36 m: the field 0.76 m broad, the whole 1.75 m deep (NOTES.md, "The side iwans' great band").
import { rng } from '../../tex.js';
import { arch, face, reveal } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { Group, Matrix4, Mesh, Vector3 } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import FAR from './letters/buruj2.far.js';
import { SIDE } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-jamb', name: { fa: 'زیر طاق ایوان‌های کناری', en: "The underside of the side iwans' arch" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.82, d: 1.75, h: 10.1 },
  sources: ['film site-2025-10-20 (LIBRARY.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-great-band'], budget: { tris: 140, textures: 2 },
};
const K = 1.4583, RAW = { deep: 1.2, field: [0.34, 0.86], step: 0.86 };   // the sheet is drawn at two thirds, as it was first measured
export const JAMB = { deep: 1.75, field: RAW.field.map((x) => x * K), step: RAW.step * K };   // the navy field across, 0.76 m; one turn of the chain along
const TAU = Math.PI * 2, IV = '#e9e6da';
export function jambSheet(k = 1) {
  const w = RAW.deep, h = RAW.step, px = 760 * k, [c, g] = canvas(Math.round(w * px), Math.round(h * px)), R = rng(12), [f0, f1] = RAW.field; g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height);
  g.fillStyle = '#c9b48a'; g.fillRect(0, 0, w, h); for (const x of [0, w - 0.09]) for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c09a6a' : '#d9c49a'; g.fillRect(x, i * h / 16, 0.09, h / 16 - 0.005); g.fillStyle = 'rgba(60,40,24,0.5)'; g.fillRect(x, (i + 1) * h / 16 - 0.005, 0.09, 0.005); }
  const band = (a, b) => { g.fillStyle = '#1f3f40'; g.fillRect(a, 0, b - a, h); g.fillStyle = '#4d948a'; g.fillRect(a + 0.006, 0, b - a - 0.012, h); const m = (a + b) / 2; g.fillStyle = '#2b6a63'; g.fillRect(a + 0.022, 0, b - a - 0.044, h); for (const x of [a + 0.022, b - 0.022]) { g.fillStyle = IV; g.fillRect(x - 0.0018, 0, 0.0036, h); }
    for (let i = 0; i < 60; i++) { g.fillStyle = R() < 0.6 ? '#3f8078' : '#24564f'; g.beginPath(); g.arc(a + 0.03 + R() * (b - a - 0.06), R() * h, 0.004 + R() * 0.005, 0, TAU); g.fill(); }
    const star = (y) => { for (const [r, q, col] of [[0.056, 0.026, '#d8b24c'], [0.045, 0.018, '#5a2c2a'], [0.026, 0.012, '#e2c468']]) { for (let i = 0; i < 8; i++) { const t = i * TAU / 8; g.save(); g.translate(m + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.62); g.rotate(t); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r * 0.42, q * 0.5, 0, 0, TAU); g.fill(); g.restore(); } } g.fillStyle = IV; g.beginPath(); g.arc(m, y, 0.007, 0, TAU); g.fill(); };
    const discs = (y) => { for (const s of [-1, 1]) { const x = m + s * 0.024; for (const [r, col] of [[0.024, '#1b2a2c'], [0.019, '#e0b0a0'], [0.012, '#a04a3c'], [0.005, IV]]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = IV; g.beginPath(); g.arc(m + s * 0.055, y, 0.004, 0, TAU); g.fill(); } g.fillStyle = '#b4503c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(m, y + s * 0.02, 0.013, 0.008, 0, 0, TAU); g.fill(); } };
    const loz = (y) => { const P = (r) => { g.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, C = Math.cos(t), S = Math.sin(t), q = 1 + 0.05 * Math.cos(t * 12); g.lineTo(m + Math.sign(C) * Math.abs(C) ** 1.25 * 0.056 * r * q, y + Math.sign(S) * Math.abs(S) ** 1.25 * 0.085 * r * q); } g.closePath(); }; P(1.22); g.fillStyle = '#1b2a2c'; g.fill(); P(1.12); g.fillStyle = IV; g.fill(); for (let i = 0; i < 18; i++) { const t = i / 18 * TAU; g.fillStyle = '#4a3a44'; g.beginPath(); g.arc(m + Math.cos(t) * 0.054, y + Math.sin(t) * 0.08, 0.0045, 0, TAU); g.fill(); } P(0.8); g.fillStyle = '#3a2c2a'; g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#6a5a48' : '#4f6a5c'; g.beginPath(); g.arc(m + (R() - 0.5) * 0.05, y + (R() - 0.5) * 0.08, 0.005, 0, TAU); g.fill(); } };
    const rosy = (x, y) => { for (let i = 0; i < 5; i++) { g.fillStyle = '#d08a92'; g.beginPath(); g.arc(x + Math.cos(i * TAU / 5) * 0.008, y + Math.sin(i * TAU / 5) * 0.008, 0.0062, 0, TAU); g.fill(); } g.fillStyle = IV; g.beginPath(); g.arc(x, y, 0.004, 0, TAU); g.fill(); };
    star(0); star(h); discs(h * 0.235); discs(h * 0.765); loz(h / 2); for (const y of [h * 0.33, h * 0.67]) for (const s of [-1, 1]) rosy(m + s * 0.045, y); for (const y of [h * 0.12, h * 0.88]) for (const s of [-1, 1]) { g.fillStyle = '#8fc0b0'; g.beginPath(); g.arc(m + s * 0.03, y, 0.0065, 0, TAU); g.fill(); } };
  band(0.095, f0 - 0.012); band(f1 + 0.012, w - 0.095); g.fillStyle = '#25254a'; g.fillRect(f0 - 0.012, 0, f1 - f0 + 0.024, h); g.lineCap = 'round';
  for (let i = 0; i < 44; i++) { const x = f0 + 0.02 + R() * (f1 - f0 - 0.04), y = R() * h, r = 0.012 + R() * 0.02, a = R() * 7, s = R() < 0.5 ? 1 : -1; g.strokeStyle = i % 3 ? '#2f3260' : '#3a2c48'; g.lineWidth = 0.003; for (const Y of [y - h, y, y + h]) { g.beginPath(); for (let q = 0; q <= 14; q++) { const t = q / 14; g.lineTo(x + Math.cos(a + s * t * 5) * r * (1 - 0.7 * t), Y + Math.sin(a + s * t * 5) * r * (1 - 0.7 * t)); } g.stroke(); } }   // thin scrolls under the writing
  const t = tex(c); t.repeat.set(1 / JAMB.deep, 1 / JAMB.step); return t;
}
// where the band ends over the stone dado (the west side in the picture of 2026, west-face-commons-2026; the east alike): the navy field closes in a round lobe, under it yellow scrolls, and the turquoise border runs across from side to side
export const FOOT = 1.36;
export function footSheet(k = 1) {
  const w = JAMB.deep, h = FOOT, px = 420 * k, strip = jambSheet(k).image, [c, g] = canvas(Math.round(w * px), Math.round(h * px)), [f0, f1] = JAMB.field, R = rng(15), W = c.width, H = c.height, u = W / w, b = CROSS; g.drawImage(strip, 0, H - JAMB.step * u, W, JAMB.step * u); g.drawImage(strip, 0, H - 2 * JAMB.step * u, W, JAMB.step * u);
  // the cross border: the upright one laid down
  g.save(); g.beginPath(); g.moveTo(0.139 * u, H); g.lineTo((0.139 + b) * u, H - b * u); g.lineTo(W - (0.139 + b) * u, H - b * u); g.lineTo(W - 0.139 * u, H); g.closePath(); g.clip(); g.translate(W / 2 - 0.5 * JAMB.step * u, H - 0.01 * u); g.rotate(-Math.PI / 2); const s0 = 0.139 / w * strip.width, sw = 0.352 / w * strip.width; for (let i = -1; i < 2; i++) g.drawImage(strip, s0, 0, sw, strip.height, 0, i * JAMB.step * u, b * u, JAMB.step * u); g.restore();
  g.setTransform(u, 0, 0, -u, 0, H); const a = f0 - 0.012, z = f1 + 0.012, m = (a + z) / 2; g.fillStyle = '#25254a'; g.fillRect(a, b, z - a, h - b); g.save(); g.beginPath(); g.rect(a, b, z - a, LOBE.y); g.moveTo(a + 0.03, b + LOBE.y); for (let i = 0; i <= 40; i++) { const t = Math.PI + i / 40 * Math.PI, q = 1 + 0.04 * Math.abs(Math.sin(t * 4)); g.lineTo(m + Math.cos(t) * (z - a - 0.06) / 2 * q, b + LOBE.y + Math.sin(t) * LOBE.d * q); } g.closePath(); g.clip('evenodd'); g.fillStyle = '#c0a03e'; g.fillRect(a, b, z - a, LOBE.y); g.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const x = a + R() * (z - a), y = b + R() * LOBE.y, r = 0.03 + R() * 0.05, t0 = R() * 7, d = R() < 0.5 ? 1 : -1; g.strokeStyle = i % 3 ? '#4a3620' : '#f0e6c4'; g.lineWidth = 0.007; g.beginPath(); for (let j = 0; j <= 16; j++) { const t = j / 16; g.lineTo(x + Math.cos(t0 + d * t * 6) * r * (1 - 0.8 * t), y + Math.sin(t0 + d * t * 6) * r * (1 - 0.8 * t)); } g.stroke(); if (i % 2) { g.fillStyle = ['#efe9da', '#8a3f4a', '#3f8a86'][i % 3]; g.beginPath(); g.arc(x, y, 0.012, 0, TAU); g.fill(); } } g.restore();
  g.strokeStyle = IV; g.lineWidth = 0.012; g.beginPath(); g.moveTo(a + 0.03, b + LOBE.y); for (let i = 0; i <= 40; i++) { const t = Math.PI + i / 40 * Math.PI, q = 1 + 0.04 * Math.abs(Math.sin(t * 4)); g.lineTo(m + Math.cos(t) * (z - a - 0.06) / 2 * q, b + LOBE.y + Math.sin(t) * LOBE.d * q); } g.stroke(); return tex(c, false);
}
// on both legs of the arch o, over the dado's top y; in the wall's own frame
export function feet(o, y) {
  const [a, z] = [JAMB.field[0] - 0.012, JAMB.field[1] + 0.012], m = (a + z) / 2, b = CROSS, edge = Array.from({ length: 21 }, (_, i) => { const t = Math.PI * (1 + i / 40), q = 1 + 0.04 * Math.abs(Math.sin(t * 4)); return [m + Math.cos(t) * (z - a - 0.06) / 2 * q, y + b + LOBE.y + Math.sin(t) * LOBE.d * q]; });
  const half = [[a, y + b], [m, y + b], ...edge.reverse(), [a, y + b + LOBE.y]], other = half.map(([x, v]) => [2 * m - x, v]).reverse(), all = [[0, y], [JAMB.deep, y], [JAMB.deep, y + FOOT], [0, y + FOOT]];   // the yellow corners once more, before the words' ground, which ends square
  return [-1, 1].flatMap((s) => [[all, 0.006], [half, 0.0135], [other, 0.0135]].map(([p, d]) => face(p.map((v) => v), [], { u0: s < 0 ? 0 : JAMB.deep, su: s < 0 ? JAMB.deep : -JAMB.deep, v0: y, sv: FOOT }).rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2).translate(o.x + s * (o.w / 2 - d), 0, s < 0 ? 0 : -JAMB.deep)));
}
// the arch's underside, o: the arch as kit.js has it, T deep; v runs from the tip, to the right as one looks in from outside
export function jamb(o, T, n = 10) { const L = arch(o, n), g = reveal(L, 0, -T, false), u = g.attributes.uv; let len = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) - len / 2); return { g, len }; }
// the words along the same arch (o as in jamb), in the wall's own frame: the strip runs from 85:1 at the right foot over the tip to 85:22 at the left; its middle lies a hand left of the tip
const TEXT = { ends: 11.56, tip: 11.5 };   // in heights of the field from the arch's tip: the sheet's half length, and where the lobes' tips lie on it (2381-5)
const LOBE = { y: 0.79, d: 0.36 }, CROSS = 0.4;   // over the dado: the cross border, the yellow field up to the lobe's shoulders, the lobe's depth (2381-5: 0.42 m of yellow under the tip)
export function words(ctx, o, n = 10) {
  const G = new Group(), L = arch(o, n), [f0, f1] = JAMB.field, h = f1 - f0, S = [0], Y = SIDE.tile0 + CROSS + LOBE.y - LOBE.d; G.name = 'iwan-band'; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const mid = S[S.length - 1] / 2, w = 2 * (mid - (Y - (o.y0 ?? 0))) * TEXT.ends / TEXT.tip, a = -w / 2;
  for (let i = 1; i < L.length; i++) { const s0 = Math.max(S[i - 1] - mid, a), s1 = Math.min(S[i] - mid, a + w); if (s1 - s0 < 0.01) continue; const l = S[i] - S[i - 1], d = [(L[i][0] - L[i - 1][0]) / l, (L[i][1] - L[i - 1][1]) / l], q = (s0 + s1) / 2 + mid - S[i - 1], N = new Vector3(d[1], -d[0], 0);
    const m = inscription(ctx, { from: () => import('./letters/buruj2.js'), far: FAR, id: 'buruj', look: 'tile', part: [(s0 - a) / w, (s1 - a) / w], width: s1 - s0, height: h, ink: '#eceae4', under: { red: '#a8322c' }, ground: '#1c1c3c', edge: ['#141430', 0.0012], frame: [], near: 26, calm: 0.16, rough: 0.34, env: 0.6, lit: { from: 'below', color: '#ffe6bc', strength: 0.75 } });
    m.applyMatrix4(new Matrix4().makeBasis(new Vector3(d[0], d[1], 0), new Vector3(0, 0, 1), N).setPosition(L[i - 1][0] + d[0] * q + N.x * 0.0098, L[i - 1][1] + d[1] * q + N.y * 0.0098, -(f0 + f1) / 2)); G.add(m); }
  return G;
}
export function build(ctx) { return new Mesh(jamb({ x: 0, w: SIDE.iwan.hw * 2, y0: 0.02, spring: SIDE.iwan.spring, apex: SIDE.iwan.apex }, JAMB.deep).g, shared(ctx).M.jamb); }

// The half-vault over an iwan's recess as the gold iwan of the Azadi court and the new courts have it (photos itto
// emam-reza-holy-shrine-mashad-2020, jom5): a smooth curved shell that starts from the front arch, crossed by ribs that
// make a star round a sunburst crown, with a flat upright field left at the back wall.
import { BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { persianArch } from '../paint.js';
import { mats } from './mats.js';
import { ribMaterial } from './ribs.js';
export const meta = {
  id: 'imam-reza-shrine/star-hood', name: { fa: 'نیم‌گنبد رسمی‌بندی ایوان', en: 'Ribbed half-vault of an iwan' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 9, d: 6, h: 8 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 6000 },
};
const PI = Math.PI, clamp = (v) => Math.max(0, Math.min(1, v)), geo = (P, U, C) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); if (C) g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
// W, D: the recess; st: the walls' top; sp, rise: the front arch. Front edge at z = 0, back wall at z = -D
export function starHood({ W, D, st, sp, rise, n = 10, span = 5 }) {
  const half = W / 2, deep = D * 1.5, crown = 0.24, arch = persianArch(-half, half, 0, sp, rise).filter(([x, y]) => x >= -1e-6 && y >= sp - 1e-6).map(([x, y]) => [Math.min(1, x / half), y]).sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const Y = (t) => { if (t >= 1) return st; let i = 1; while (i < arch.length - 1 && arch[i][0] < t) i++; const [a, b] = [arch[i - 1], arch[i]], k = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); return a[1] + (b[1] - a[1]) * k; };
  const S = (th, t, lift = 0) => { const c = Math.cos(th), s = Math.sin(th), rect = Math.min(half / Math.max(1e-6, Math.abs(c)), deep / Math.max(1e-6, s)), ell = 1 / Math.hypot(c / half, s / deep), q = t * (rect + (ell - rect) * clamp((1 - t) / 0.4)), x = c * q, z = -s * q, flat = z < -D; const p = [x, Y(t), Math.max(z, -D)];
    if (lift) { const d = [-p[0], st - p[1], -D * 0.35 - p[2]], l = Math.hypot(...d) || 1; for (let i = 0; i < 3; i++) p[i] += d[i] / l * lift; } p.flat = flat; return p; };
  const corner = Math.atan2(D, half), ths = [...Array.from({ length: 49 }, (_, i) => i / 48 * PI), corner, PI - corner].sort((a, b) => a - b), ts = [0.001, 0.06, 0.12, 0.18, crown, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8, 0.87, 0.93, 0.97, 0.9999, 1];
  const patch = (list, uv, shade) => { const P = [], U = [], C = []; for (let i = 0; i < ths.length - 1; i++) for (let j = 0; j < list.length - 1; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const p = S(ths[a], list[b]); return { p, u: uv(ths[a], list[b], p), c: 0.62 + 0.38 * clamp((p[2] + D) / D) * (0.6 + 0.4 * list[b]) }; }); for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k].p); U.push(...q[k].u); C.push(q[k].c, q[k].c, q[k].c); } } return geo(P, U, shade && C); };
  const skin = patch(ts.filter((t) => t >= crown), (th, t, p) => (p.flat ? [p[0] / 1.6, p[1] / 1.6] : [th * half / 1.6, t * half * 1.35 / 1.6]), true), sun = patch(ts.filter((t) => t <= crown), (th, t) => [0.5 + Math.cos(th) * t / crown * 0.49, 0.5 + Math.sin(th) * t / crown * 0.49], false);
  // the ribs: each springs from the walls' top, climbs past the crown's edge and comes down k springings on
  const RP = [], RU = [], w = Math.max(0.16, W * 0.026), band = (f, m) => { let run = 0, last = null, prev = null; for (let i = 0; i <= m; i++) { const [th, t] = f(i / m), p = S(th, t, 0.09), q = S(...f(Math.min(1, i / m + 0.01)), 0.09), o = S(...f(Math.max(0, i / m - 0.01)), 0.09), d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], c = [-p[0], st - p[1], -D * 0.35 - p[2]], x = [d[1] * c[2] - d[2] * c[1], d[2] * c[0] - d[0] * c[2], d[0] * c[1] - d[1] * c[0]], l = Math.hypot(...x) || 1; if (last) run += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); last = p; const row = p.flat ? null : { a: p.map((v, k) => v - x[k] / l * w / 2), b: p.map((v, k) => v + x[k] / l * w / 2), u: run / (w * 4) }; if (row && prev) for (const [r, s] of [[prev, 'a'], [prev, 'b'], [row, 'b'], [prev, 'a'], [row, 'b'], [row, 'a']]) { RP.push(...r[s].slice(0, 3)); RU.push(r.u, s === 'a' ? 0 : 1); } prev = row; } };
  for (let i = -span + 1; i < n; i++) band((s) => { const th = (i + s * span) / n * PI; return [Math.max(0.004, Math.min(PI - 0.004, th)), 1 - (1 - crown) * Math.sin(s * PI) ** 0.8]; }, 28);
  band((s) => [0.02 + s * (PI - 0.04), crown], 32);
  // small star medallions in the fields between the ribs
  const MP = [], MU = []; for (const [t, k, r] of [[0.5, 5, 0.3], [0.74, 6, 0.26]]) for (let i = 0; i < k; i++) { const th = (i + 0.5) / k * PI, c = S(th, t, 0.05), R = r * W / 9; if (c.flat) continue; const e = S(th + 0.02, t, 0.05), f = S(th, t + 0.02, 0.05), A = e.map((v, j) => v - c[j]), F = f.map((v, j) => v - c[j]), a = Math.hypot(...A), b = Math.hypot(...F), at = (q) => { const s = R * (q % 2 ? 0.74 : 1), an = q * PI / 8; return c.map((v, j) => v + A[j] / a * Math.cos(an) * s + F[j] / b * Math.sin(an) * s); }; for (let q = 0; q < 16; q++) { MP.push(...c.slice(0, 3), ...at(q).slice(0, 3), ...at(q + 1).slice(0, 3)); MU.push(0.5, 0.5, 0.5 + Math.cos(q * PI / 8) * 0.2, 0.5 + Math.sin(q * PI / 8) * 0.2, 0.5 + Math.cos((q + 1) * PI / 8) * 0.2, 0.5 + Math.sin((q + 1) * PI / 8) * 0.2); } }
  // the lapis medallion and its pendant on the flat field of the gold iwan (photo itto 2020)
  const TP = [], TU = [], rise0 = Y(0) - st, lobe = (y, a, b) => { for (let q = 0; q < 24; q++) for (const k of [null, q, q + 1]) { const t = (k ?? 0) * PI / 12, r = k === null ? 0 : 1 + 0.12 * Math.cos(t * 8); TP.push(Math.cos(t) * a * r, y + Math.sin(t) * b * r, -D + 0.04); TU.push(0.5 + Math.cos(t) * r * (k === null ? 0 : 0.2), 0.5 + Math.sin(t) * r * (k === null ? 0 : 0.2)); } };
  lobe(st + rise0 * 0.36, W * 0.115, W * 0.085); lobe(st + rise0 * 0.36 - W * 0.125, W * 0.07, W * 0.03);
  return { toranj: geo(TP, TU), skin, sun, ribs: geo(RP, RU), stars: geo(MP, MU) };
}
// the sunburst crown (its middle also serves the medallions)
export function sunMaterial(K, gold) {
  return K.memo('sun-' + !!gold, () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), [ground, ray, dark, pale] = gold ? ['#d9a441', '#f3cf7c', '#26336b', '#f7e6b8'] : ['#24386f', '#2f8fa6', '#1a2857', '#e4c98a']; g.fillStyle = ground; g.fillRect(0, 0, 512, 512); g.translate(256, 256);
    for (let i = 0; i < 32; i++) { g.save(); g.rotate(i * PI / 16); g.fillStyle = i % 2 ? ray : dark; g.beginPath(); g.moveTo(108, 0); g.lineTo(180, -15); g.lineTo(244, 0); g.lineTo(180, 15); g.fill(); g.strokeStyle = pale; g.lineWidth = 3; g.stroke(); g.restore(); }
    g.fillStyle = dark; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fill(); g.strokeStyle = pale; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); g.fillStyle = i % 2 ? pale : ray; g.beginPath(); g.ellipse(58, 0, 30, 10, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = pale; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return K.lit(new MeshStandardMaterial({ map: t, roughness: 0.38, metalness: gold ? 0.35 : 0, envMap: K.S.env.room, envMapIntensity: 0.6, side: DoubleSide }), 0.5); });
}
export function build(ctx) { const K = mats(ctx), G = new Group(), s = starHood({ W: 9, D: 5.5, st: 7.4, sp: 8.6, rise: 4 }); G.add(new Mesh(s.skin, new MeshStandardMaterial({ map: K.hoodTile('pale'), vertexColors: true, side: DoubleSide })), new Mesh(s.sun, sunMaterial(K)), new Mesh(s.stars, sunMaterial(K)), new Mesh(s.ribs, ribMaterial(K))); G.name = meta.id; return G; }

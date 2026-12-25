// The woven curtain in the gilt doorway at the end of either portico (ls27): two flaps of dark navy kilim hung from the lintel and drawn aside, so that each ends in a point by the
// jamb and falls narrow behind the turned column: great stepped lozenges in green and amber on a slanting net of white lines, small rose-hearted lozenges at the crossings, dots
// along the lines, a border with a row of spots.
import { PlaneGeometry } from 'three';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { inside } from './inside.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/portico-curtain', name: { fa: 'پردهٔ سرمه‌ای درِ رواق', en: "The porticos' navy curtain" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.3, d: 0.2, h: 1.9 },
  sources: ['reference photo ls27 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#pass-25'], budget: { tris: 1300, textures: 1 },
};
export function curtainSheet(k = 1) {   // 1.2 x 1.2 m, u from the inner hem to the jamb
  const N = Math.round(768 * k), [c, g] = canvas(N, N), R = rng(9), s = N / 1.2, d = 0.4, loz = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }, step = (x, y, r, col) => { g.fillStyle = col; const n = 9; for (let i = -n; i <= n; i++) { const w = r * (1 - Math.abs(i) / (n + 1)); g.fillRect(x - w, y + (i - 0.5) * r / n, 2 * w, r / n + 0.001); } };
  g.fillStyle = '#1b1f4e'; g.fillRect(0, 0, N, N); g.scale(s, s);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + 0.5) * d, y = (j + 0.5) * d, a = (i + j) % 2; step(x, y, 0.145, a ? '#2f8a46' : '#c08a34'); step(x, y, 0.105, a ? '#8fb84a' : '#7d3a34'); step(x, y, 0.062, a ? '#1f5a3a' : '#e0b95c'); loz(x, y, 0.022, '#e9e4d6'); }
  g.strokeStyle = '#d8dcd0'; g.lineWidth = 0.0075; for (let i = -4; i < 8; i++) for (const q of [1, -1]) { g.beginPath(); g.moveTo(i * d, 0); g.lineTo(i * d + q * 1.2, 1.2); g.stroke(); }
  for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++) { if ((i + j) % 2) continue; const x = i * d / 2, y = j * d / 2; if (i % 2 === 0) { loz(x, y, 0.046, '#e4e0d2'); loz(x, y, 0.034, '#1b1f4e'); loz(x, y, 0.02, '#b0525a'); } }
  g.fillStyle = '#e9e6da'; for (let i = -4; i < 8; i++) for (const q of [1, -1]) for (let t = 0; t < 1.2; t += 0.045) { const x = i * d + q * t; g.fillRect(x + 0.028, t - 0.006, 0.013, 0.012); }
  g.fillStyle = '#161a42'; g.fillRect(1.08, 0, 0.12, 1.2); for (let y = 0.03; y < 1.2; y += 0.075) loz(1.14, y, 0.017, '#d6a24a'); g.fillStyle = '#a3323c'; g.fillRect(0, 0, 0.022, 1.2); g.fillStyle = '#e4e0d2'; g.fillRect(0.022, 0, 0.01, 1.2);
  g.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < N; y += 3) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + R() * 0.06})`; g.fillRect(0, y, N, 1.5); } return tex(c, false);
}
// into the bag: the opening's middle x, its half width, the lintel's underside, the plane it hangs in
export function curtain(S, M, x, hw, top, z) {
  for (const s of [-1, 1]) { const g = new PlaneGeometry(1, 1, 18, 18).toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv; const L = 1.85, W = (v) => { const y = v * L; return y < 1.02 ? 0.1 + hw * 0.7 * Math.pow(1 - y / 1.02, 0.9) : 0.1 + 0.035 * Math.sin((y - 1.02) * 3.4); };
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), w = W(v), sag = Math.max(0, 1 - v * 1.8); p.setXYZ(i, x + s * (hw - w * (1 - u) - 0.0), top - v * L - 0.07 * sag * Math.sin(v * 5) * (1 - u), z + Math.sin(u * 15 + v * 3 + s) * 0.03 * (0.4 + v) - 0.05 * u); uv.setXY(i, 1 - (1 - u) * Math.max(0.5, w / 1.2 * 1.05), 1 - v * L / 1.2 - (1 - u) * 0.1); }
    if (s < 0) for (const a of [p, uv]) { const n = a.itemSize, q = a.array; for (let i = 0; i < a.count; i += 3) for (let e = 0; e < n; e++) { const t = q[(i + 1) * n + e]; q[(i + 1) * n + e] = q[(i + 2) * n + e]; q[(i + 2) * n + e] = t; } }
    g.computeVertexNormals(); S.add(M.navyKilim, g); }
}
export function build(ctx) { const { M } = inside(ctx), S = new Bag('portico-curtain'); curtain(S, M, 0, 1.0, 2.7, 0); return S.group(false); }

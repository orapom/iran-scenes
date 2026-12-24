// The column base of building H's two great houses, a kind of its own at Persepolis: a bell of hanging leaves, round at the foot; in the hall f 4 above them a chain of lotus flowers and buds by turns (Tajvidi 1976, pp. 167-170, figs 116 and 117: M; looked at only). On it a
// cushion (some bore Xerxes' name: not shown), a wooden shaft wrapped in matting under two coats of plaster (p. 180). Size off the 10 cm staff in the pictures: about 72 cm across the foot, 45 cm high (ours); 26 leaves (ours, by the picture's half).
const T = Math.PI * 2, LEAVES = 26;
export function lotusBase(b, x, y, z, { lotus = true, id = 0.5, worn = 0, h = 0.45, seg = 6 } = {}) {
  const S = LEAVES * seg, bell = (t, a) => { const q = a / T * LEAVES, w = Math.abs(2 * (q - Math.floor(q)) - 1), R = 0.355 - 0.055 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) - 0.03 * Math.max(0, (t - 0.88) / 0.12) ** 2, foot = 0.04 + 0.1 * (1 - Math.sqrt(1 - Math.min(1, w) ** 2)); if (t < foot) return R - 0.014;
    if (lotus && t > 0.7) { const p = a / T * LEAVES / 2, u = 2 * (p - Math.floor(p)) - 1, fl = Math.floor(p) % 2 ? 0.92 : 0.6, v = (t - 0.82) / 0.1, r2 = (u / fl) ** 2 + v * v; return R - 0.012 + 0.03 * Math.sqrt(Math.max(0, 1 - r2)) + (Math.abs(t - 0.73) < 0.02 ? 0.012 : 0); }
    return R - 0.016 * (1 - w * w) + 0.01 * Math.exp(-(((w - 0.8) / 0.12) ** 2)) - (w > 0.93 ? 0.014 : 0); };
  b.grid((s, t) => { const a = -s * T, r = bell(t, a); return [x + Math.cos(a) * r, y + h * t, z + Math.sin(a) * r]; }, S, lotus ? 26 : 16, [0, 0, 0], id, worn);
  b.grid((s, t) => { const a = -s * T, r = 0.27 * (1 - t); return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, 24, 1, [0, 1, 0], id, worn);
  b.grid((s, t) => { const a = -s * T, k = 2 * t - 1, r = 0.235 + 0.05 * Math.sqrt(Math.max(0, 1 - k * k)); return [x + Math.cos(a) * r, y + h + 0.16 * t, z + Math.sin(a) * r]; }, 32, 6, [0, 0, 0], id, worn); b.grid((s, t) => { const a = -s * T, r = 0.24 * (1 - t); return [x + Math.cos(a) * r, y + h + 0.16, z + Math.sin(a) * r]; }, 24, 1, [0, 1, 0], id, worn); return h + 0.16;
}
export const meta = {
  id: 'persepolis-site/lotus-base', name: { fa: 'پایه‌ستون با زنجیرهٔ نیلوفر', en: 'Column base with a chain of lotus' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 0.72, d: 0.72, h: 0.61 }, sources: ['places/persepolis-site/NOTES.md#the-southern-quarter'], budget: { tris: 9000 },
};
export async function build(ctx = {}) { const [{ Mesh }, { SB }, { SOUTH }] = await Promise.all([import('three'), import('./tachara-geo.js'), import('./edge-light.js')]), b = new SB(); lotusBase(b, 0, 0, 0); return new Mesh(b.build(), SOUTH.stone({ fresh: ctx.era !== 'today' })); }

// Cut mosaic is laid piece by piece: no two pieces of one colour are quite alike, and a fine seam runs round each. A drawn sheet has flat, even colours; pieces() goes over it once: every patch of one colour gets its own small step of
// tone and warmth, and the seams between the patches are darkened (dh-permission-frame, dh-porch-tile, dh-gold-door). The sheet still repeats without a cut: patches that run over its edge are one.
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tile-pieces', name: { fa: 'کاشی معرق، تکه به تکه', en: 'Cut mosaic, piece by piece' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1, d: 0, h: 1 },
  sources: ['reference photos dh-permission-frame, dh-porch-tile, dh-gold-door (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md (P28-3)'], budget: { tris: 0, textures: 1 },
};
// Worked in runs, not in points: a run is a stretch of one colour in one row; runs that touch from row to row are one patch (a phone draws these sheets while the visitor waits).
export function pieces(t, { tone = 0.13, seam = 0.3, small = 10, seed = 5 } = {}) {
  const c = t.image, g = c?.getContext?.('2d'); if (!g) return t; const W = c.width, H = c.height, n = W * H, I = g.getImageData(0, 0, W, H), D = I.data, P = new Uint32Array(D.buffer);
  const from = new Int32Array(n + 1), key = new Int32Array(n), up = new Int32Array(n), row = new Int32Array(H + 1); let m = 0;
  const find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, join = (a, b) => { a = find(a); b = find(b); if (a < b) up[b] = a; else up[a] = b; };
  const touch = (a, a1, b, b1, off) => { while (a < a1 && b < b1) { if (key[a] === key[b]) join(a, b); const p = from[a + 1], q = from[b + 1] + off; if (p <= q) a++; if (q <= p) b++; } };
  for (let y = 0, i = 0; y < H; y++) { row[y] = m; let k = -1; for (const e = i + W; i < e; i++) { const q = P[i] & 0xf0f0f0; if (q !== k) { from[m] = i; key[m] = k = q; up[m] = m++; } } from[m] = i; if (y) touch(row[y], m, row[y - 1], row[y], W); if (key[row[y]] === k) join(row[y], m - 1); }
  row[H] = m; touch(row[H - 1], m, row[0], row[1], n - W);
  const size = new Int32Array(m); for (let r = 0; r < m; r++) size[find(r)] += from[r + 1] - from[r];
  const R = rng(seed), V = Float32Array.from({ length: 1024 }, () => R() - 0.5);
  for (let r = 0; r < m; r++) { const a = up[r] === r ? r : find(r); let s, w = 0; if (size[a] < small) s = 1 - seam; else { const h = Math.imul(from[a] + 1, 2654435761) >>> 22; s = 1 + V[h] * 2 * tone; w = V[(h * 7 + 3) & 1023] * 0.07; if (size[a] > n * 0.08) s = 1 + (s - 1) * 0.3; }
    const kr = s * (1 + w), kb = s * (1 - w); for (let j = from[r] * 4, e = from[r + 1] * 4; j < e; j += 4) { D[j] *= kr; D[j + 1] *= s; D[j + 2] *= kb; } }
  g.putImageData(I, 0, 0); t.needsUpdate = true; return t;
}

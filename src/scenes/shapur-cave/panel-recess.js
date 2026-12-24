// The place a written panel stands in: not a slab set on the rock but the rock itself, broken back, dressed with a toothed chisel to a level field, and in it the panel's face sunk behind four
// slanting edges (c56, c57). The cave's measured skin is pushed back where the field stands, and the broken rim runs out into it with the skin's own colour and light.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';
import { noise2, rng as mk } from '../../tex.js';
import { build as rock } from './rock.js';
import { carvedLit } from './light.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/panel-recess', name: { fa: 'قاب تراشیدهٔ لوح‌ها در سنگ', en: 'Dressed recess of the panels in the rock' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 2.6, d: 0.3, h: 3.2 }, sources: ['places/shapur-cave/NOTES.md#inscriptions', 'c56', 'c57'], budget: { tris: 26000 },
};
const BEV = 0.045, DEEP = 0.055, N = noise2(77, 64), nz = (x, y) => N(x, y) * 2 - 1;
let tool = null;
function tooled() {      // rows of small dents, as a toothed chisel leaves them; 0.42 m a tile
  if (tool) return tool; const S = 512, mkc = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); }, a = mkc(), h = mkc(), r = mk(12); a.fillStyle = '#cdc4b8'; a.fillRect(0, 0, S, S); h.fillStyle = '#909090'; h.fillRect(0, 0, S, S);
  const wrap = (fn) => { for (const x of [-S, 0, S]) for (const y of [-S, 0, S]) fn(x, y); };
  for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, s = 3 + r() * 22, v = r() < 0.55 ? '112,100,90' : '232,224,212', al = 0.04 + r() * 0.08; wrap((p, q) => { a.fillStyle = `rgba(${v},${al})`; a.beginPath(); a.ellipse(x + p, y + q, s, s * (0.5 + 0.4 * Math.sin(i)), i, 0, 6.3); a.fill(); }); }
  // strokes of some ten teeth, a hand's breadth at a time, each a little askew
  for (let i = 0; i < 2300; i++) { const x = r() * S, y = r() * S, t = (r() - 0.5) * 0.24, n = 6 + r() * 7 | 0, st = 4.6 + r() * 1.2, l = 3 + r() * 4, dp = r(); wrap((p, q) => { if (x + p < -80 || x + p > S + 80 || y + q < -30 || y + q > S + 30) return; h.strokeStyle = `rgba(24,24,24,${0.1 + dp * dp * 0.42})`; h.lineWidth = 2; a.strokeStyle = `rgba(74,62,54,${0.04 + dp * 0.12})`; a.lineWidth = 1.4; for (const c of [h, a]) { c.beginPath(); for (let k = 0; k < n; k++) { const X = x + p + k * st, Y = y + q + k * st * t + Math.sin(k * 2.7 + i) * 0.7; c.moveTo(X, Y - l / 2); c.lineTo(X + 1.2, Y + l / 2); } c.stroke(); } }); }
  for (let i = 0; i < 170; i++) { const x = r() * S, y = r() * S, s = 1.5 + r() ** 3 * 9; wrap((p, q) => { h.fillStyle = 'rgba(20,20,20,.35)'; h.beginPath(); h.ellipse(x + p, y + q, s, s * 0.6, i, 0, 6.3); h.fill(); a.fillStyle = 'rgba(80,68,58,.25)'; a.beginPath(); a.ellipse(x + p, y + q, s, s * 0.6, i, 0, 6.3); a.fill(); }); }
  const D = h.getImageData(0, 0, S, S), d = D.data, z = new Float32Array(S * S); for (let i = 0; i < S * S; i++) z[i] = d[i * 4]; const g = (x, y) => z[((y + S) % S) * S + (x + S) % S]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, p = (g(x - 1, y) - g(x + 1, y)) * 0.011, q = (g(x, y + 1) - g(x, y - 1)) * 0.011, l = Math.hypot(p, q, 1); d[i] = 127.5 + 127.5 * p / l; d[i + 1] = 127.5 + 127.5 * q / l; d[i + 2] = 127.5 + 127.5 / l; d[i + 3] = 255; } h.putImageData(D, 0, 0);
  const t = (c, cs) => { const x = new CanvasTexture(c.canvas); x.wrapS = x.wrapT = RepeatWrapping; x.colorSpace = cs; x.anisotropy = 8; return x; }; return (tool = { map: t(a, SRGBColorSpace), normalMap: t(h, NoColorSpace) });
}
// the skin near a panel whose middle stands at y, z (cave metres), looked at from the cave: u to the right, v up -> depth x, colour, light
function near(skin, y, z, w, h) {
  if (!skin) return { at: () => ({ x: -13.7, c: [150, 142, 132], b: [150, 60, 128] }), push() {} };
  const p = skin.attributes.position, c = skin.attributes.color, b = skin.attributes.aBake, L = []; for (let i = 0; i < p.count; i++) { const u = z - p.getZ(i), v = p.getY(i) - y; if (p.getX(i) < -8 && Math.abs(u) < w && Math.abs(v) < h) L.push([u, v, p.getX(i), i]); }
  return {
    at(u, v) { let s = 0, x = 0; const C = [0, 0, 0], B = [0, 0, 0]; for (const [a, d, X, i] of L) { const q = (a - u) ** 2 + (d - v) ** 2, k = 1 / (q * q * q + 1e-5); s += k; x += X * k; for (let j = 0; j < 3; j++) { C[j] += c.array[i * 3 + j] * k; B[j] += b.array[i * 4 + j] * k; } } return { x: x / s, c: C.map((q) => q / s), b: B.map((q) => q / s) }; },
    push(l, r, t, o, d) { for (const [u, v, , i] of L) if (u > -l && u < r && v < t && v > -o) p.setX(i, p.getX(i) - d); p.needsUpdate = true; },
  };
}
// w, h: the panel; band: how far the dressed field goes on beyond its slanting edges: [left, right, top, bottom]; niche: half its breadth, its height. -> a group whose z = 0 is the panel's face
export function build(ctx, { y = 0, z = 0, w = 1.32, h = 2.18, band = [0.17, 0.2, 0.26, 0.12], rim = 0.52, niche = null, seed = 1 } = {}) {
  const S = shared(ctx), G = new Group(), Q = near(ctx.skin, y, z, w / 2 + 2, h / 2 + 1.8), [bl, br, bt, bb] = band, all = []; G.name = 'recess';
  for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) all.push(Q.at(i / 3 * (w / 2 + 0.1), j / 4 * (h / 2 + 0.1)).x); all.sort((a, b) => a - b); const X0 = all[Math.floor(all.length * 0.25)] - DEEP - 0.07;
  // the ways round: n points on each side, the same shares on every ring
  const nx = S.phone ? 60 : 120, ny = S.phone ? 40 : 80, T = []; for (let i = 0; i < nx; i++) T.push([-1 + 2 * i / nx, 1, 0]); for (let i = 0; i < ny; i++) T.push([1, 1 - 2 * i / ny, 1]); for (let i = 0; i < nx; i++) T.push([1 - 2 * i / nx, -1, 2]); for (let i = 0; i < ny; i++) T.push([-1, -1 + 2 * i / ny, 3]); const M = T.length;
  const ring = (l, r, t, b) => T.map(([a, c]) => [a < 0 ? a * (w / 2 + l) : a * (w / 2 + r), c < 0 ? c * (h / 2 + b) : c * (h / 2 + t)]);
  const ragged = (u, v, k) => k * (nz(u * 1.7 + seed * 9, v * 1.7 + 5) * 0.06 + nz(u * 4.3 + 3, v * 4.3 + seed * 7) * 0.035 + Math.abs(nz(u * 8 + 1, v * 8 + seed)) * 0.03 + nz(u * 17 + 3, v * 17) * 0.012), edge = ring(BEV + bl, BEV + br, BEV + bt, BEV + bb).map(([u, v], i) => { const [a, c] = T[i], k = 1, d = ragged(u, v, k), n = Math.hypot(a * (Math.abs(a) > 0.98), c * (Math.abs(c) > 0.98)) || 1; return [u + (Math.abs(a) > 0.98 ? a : 0) * d / n, v + (Math.abs(c) > 0.98 ? c : 0) * d / n]; });
  const inNiche = (u, v) => { if (!niche) return 0; const [a, t] = niche, k = (v - h / 2) / t; if (k < -0.02 || k > 1) return 0; const half = a * (0.86 + 0.2 * k); return Math.min(1, Math.max(0, (half - Math.abs(u)) / 0.012 + 0.5)) * Math.min(1, Math.max(0, (1 - k) * t / 0.014)); };
  const mesh = (R, uvK, mat, deco) => { const n = R.length, P = new Float32Array(n * M * 3), U = new Float32Array(n * M * 2), I = []; R.forEach((q, j) => q.forEach(([u, v, d], i) => { const k = j * M + i; P.set([u, v, d], k * 3); U.set([u * uvK + 0.16 * nz(u * 1.9 + 7, v * 1.9), v * uvK + 0.22 * nz(u * 1.6, v * 1.6 + 4) + 0.05 * nz(u * 5, v * 5)], k * 2); })); for (let j = 0; j < n - 1; j++) for (let i = 0; i < M; i++) { const a = j * M + i, b = j * M + (i + 1) % M, c = a + M, e = b + M; I.push(a, b, c, b, e, c); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); deco?.(g, R); g.setIndex(I); g.computeVertexNormals(); const m = new Mesh(g, mat); m.userData.noCollide = true; G.add(m); return m; };
  // the slanting edges and the dressed field
  const e0 = ring(0, 0, 0, 0), e1 = ring(BEV, BEV, BEV, BEV), wob = (u, v) => nz(u * 14, v * 14) * 0.0035 + nz(u * 4 + 9, v * 4) * 0.008, tone = (g, R) => { const c = new Float32Array(R.length * M * 3); R.forEach((q, j) => q.forEach(([u, v], i) => { const s = 0.5 + 0.5 * nz(u * 2.3 + seed, v * 1.1), low = Math.max(0, -v / h - 0.25), run = Math.max(0, nz(u * 15 + 3, v * 1.1 + seed) - 0.12), k = 1.06 - 0.32 * low - 0.26 * s * s - 0.4 * run * (0.4 + 0.6 * s) + 0.1 * nz(u * 9, v * 7), n = inNiche(u, v); const e = R.length > 5 ? Math.max(0, (j - 8 - 4 * nz(u * 4, v * 4)) / 9) : 0, q = k * (1 - 0.55 * Math.min(1, e)); c.set([q * (1 - 0.08 * n), q * (0.99 - 0.012 * s - 0.07 * n), q * (0.985 - 0.02 * s + 0.05 * low - 0.08 * n)], (j * M + i) * 3); })); g.setAttribute('color', new BufferAttribute(c, 3)); }, tx = tooled(), stone = carvedLit(new MeshStandardMaterial({ vertexColors: true, roughness: 1, ...tx }), S.light);
  mesh([e0.map(([u, v]) => [u, v, -0.004]), e0.map(([u, v], i) => [(u * 0.5 + e1[i][0] * 0.5), (v * 0.5 + e1[i][1] * 0.5), DEEP / 2 + wob(u, v) * 0.5]), e1.map(([u, v]) => [u, v, DEEP + wob(u, v) - DEEP * 1.02 * inNiche(u, v)])], 1 / 0.42, stone, tone);
  const F = []; for (let j = 0; j <= 16; j++) { const t = j / 16; F.push(e1.map(([u, v], i) => { const a = u + (edge[i][0] - u) * t, b = v + (edge[i][1] - v) * t; return [a, b, DEEP + wob(a, b) - DEEP * 1.02 * inNiche(a, b)]; })); } mesh(F, 1 / 0.42, stone, tone);
  // the broken rim: up over the field's edge, more above than below, then out into the skin
  const out = ring(BEV + bl + rim, BEV + br + rim, BEV + bt + rim, BEV + bb + rim), J = S.phone ? 9 : 18, C = [], B = [], H = []; for (let j = 0; j <= J; j++) { const t = j / J, row = []; edge.forEach(([a, b], i) => {
    const e = t * t * 0.6 + t * 0.4, u = a + (out[i][0] - a) * e, v = b + (out[i][1] - b) * e, q = Q.at(u, v), W = q.x - X0, up = 0.5 + 0.5 * Math.max(-1, Math.min(1, v / (h / 2 + 0.2))), lip = DEEP + (0.05 + 0.24 * up * up + 0.035 * nz(u * 5 + 2, v * 5 + seed)) * Math.min(1, t * 14), s = Math.min(1, t * 1.15), k = s * s * (3 - 2 * s), rough = (nz(u * 6, v * 7) * 0.035 + nz(u * 15 + 4, v * 17) * 0.018 + Math.abs(nz(u * 31, v * 29)) * 0.012) * Math.min(1, t * 6) * (1 - k * 0.8); let d = lip * (1 - k) + Math.max(W, W * k) * k + rough + 0.012 * (1 - t); if (j === 0) d = DEEP - 0.012; if (j === J) d = W - 0.05; row.push([u, v, d]);
    const sh = 0.72 + 0.28 * Math.min(1, t * 3.5) - 0.12 * (nz(u * 8, v * 8) > 0.35); C.push(...q.c.map((x) => x * sh)); B.push(...q.b, 0); }); H.push(row); }
  mesh(H, 1, rock(ctx, { kind: 'shell' }), (g) => { g.setAttribute('color', new BufferAttribute(new Uint8Array(C), 3, true)); g.setAttribute('aBake', new BufferAttribute(new Uint8Array(B), 4, true)); });
  const m = 0.36; Q.push(w / 2 + BEV + bl + rim - m, w / 2 + BEV + br + rim - m, h / 2 + BEV + bt + rim - m, h / 2 + BEV + bb + rim - m, 0.7);
  G.rotation.y = Math.PI / 2; G.position.set(X0, y, z); return G;
}

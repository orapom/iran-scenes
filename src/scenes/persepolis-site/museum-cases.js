// The museum's furniture today: wall cases with a white lit inside over a cream plinth, glass cases with white edges standing free, the storage jars on a grey step under the light roof of the small court (photographs:
// treasury/cm/39 to 66). What stands in them: museum-finds.js. Which case holds what, and where each stands, is not known here (A).
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FINDS, SETS } from './museum-finds.js';
import { yT } from './treasury-plan.js';
import { lit, casts, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

// [x, z, length, how the front looks: 0 free (glass all round), else the turn of its front, set]
const wallRow = (x, zs, a, k0) => zs.map((z, i) => [x, z, 1.9, a, k0 + i]);
export const PLACES = [[148.4, 267.7, 1.3, 0, 4], [155, 267.7, 1.3, 0, 8], [151.6, 271.6, 1.7, 0, 5], [145.0, 265.0, 1.3, Math.PI / 2, 0], [158.6, 265.0, 1.3, -Math.PI / 2, 6],
  ...wallRow(166.5, [251, 255.6, 260.2, 264.8, 269.4, 274, 278.6], Math.PI / 2, 1), ...wallRow(135.1, [262, 268.5, 275], Math.PI / 2, 6)];
// the finds' own look: their colours, and a little of the case's light on them
export function findsLook() { const m = taPlain(0xffffff, 0.6); m.vertexColors = true; const q = lit(m, { roof: true }); q.emissive.set(0xffffff); const own = q.onBeforeCompile; q.onBeforeCompile = (s, r) => { own(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb * 0.22;'); }; const ck = q.customProgramCacheKey; q.customProgramCacheKey = () => ck.call(q) + '-case'; return q; }
export function museumCases(g, places = PLACES, jars = true) {
  const base = [], white = [], pane = [], finds = [], edge = [];
  for (const [x, z, w, a, k] of places) {
    const free = !a, d = free ? 0.8 : 0.6, h = 1.15, y0 = 0.82, put = (L, x0, x1, ya, yb, z0, z1) => L.push(new BoxGeometry(x1 - x0, yb - ya, z1 - z0).translate((x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2).rotateY(a).translate(x, yT + 0.02, z)), W = w / 2, D = d / 2;
    put(base, -W, W, 0, y0 - 0.04, -D, D); put(base, -W + 0.03, W - 0.03, -0.01, 0.001, -D, D); put(white, -W + 0.01, W - 0.01, y0 - 0.04, y0, -D + 0.01, D - 0.01);
    if (free) { put(pane, -W, W, y0, y0 + h, -D, D); for (const s of [-1, 1]) for (const q of [-1, 1]) put(edge, s * W - 0.015, s * W + 0.015, y0, y0 + h, q * D - 0.015, q * D + 0.015); put(edge, -W - 0.015, W + 0.015, y0 + h, y0 + h + 0.035, -D - 0.015, D + 0.015); }
    else { put(white, -W + 0.02, W - 0.02, y0, y0 + h, -D + 0.01, -D + 0.03); for (const s of [-1, 1]) put(white, s * (W - 0.03) - 0.01, s * (W - 0.03) + 0.01, y0, y0 + h, -D + 0.02, D - 0.03); put(pane, -W + 0.03, W - 0.03, y0, y0 + h, D - 0.02, D - 0.012); put(base, -W, W, y0 + h, y0 + h + 0.16, -D, D); for (const s of [-1, 1]) put(edge, s * W - 0.02, s * W + 0.02, y0, y0 + h, D - 0.03, D); put(edge, -W, W, y0 - 0.02, y0 + 0.01, D - 0.03, D + 0.004); }
    const S = SETS[k % SETS.length]; S.forEach((n, i) => finds.push(FINDS[n]().translate((i - (S.length - 1) / 2) * (w - 0.25) / S.length, y0, free ? 0 : 0.02).rotateY(a).translate(x, yT + 0.02, z)));
  }
  if (jars) { const st = (x0, x1, h, z0, z1) => base.push(new BoxGeometry(x1 - x0, h, z1 - z0).translate((x0 + x1) / 2, yT + 0.02 + h / 2, (z0 + z1) / 2)); st(145.4, 153.2, 0.42, 276.0, 277.1); for (let i = 0; i < 9; i++) finds.push(FINDS.jar([0, 1, 0, 3, 1, 4, 0, 3, 1][i]).translate(145.9 + i * 0.85, yT + 0.44, 276.5)); for (let i = 0; i < 5; i++) finds.push(FINDS.jar(i === 2 ? 5 : 2).translate(146.6 + i * 1.2, yT + 0.02, 277.6)); }
  const T = (L, m, n, o = {}) => { if (!L.length) return; const q = new Mesh(mergeGeometries(L.map((b) => (b.index ? b.toNonIndexed() : b))), m); q.name = n; if (o.order) q.renderOrder = o.order; else { if (o.cast !== false) casts(q); hook(q); } if (o.free) q.userData.noCollide = true; g.add(q); };
  T(base, lit(taPlain(0xd6cfc0, 0.6), { roof: true }), 'museum-cases'); { const m = lit(taPlain(0xdfe2de, 0.8), { roof: true }); m.emissive.set(0xdce8e4); m.emissiveIntensity = 0.3; T(white, m, 'museum-cases-inside', { free: true }); } T(edge, lit(taPlain(0xe4e4e0, 0.4), { roof: true }), 'museum-case-edges', { free: true });
  T(finds, findsLook(), 'museum-finds', { free: true, cast: false });
  T(pane, new MeshStandardMaterial({ color: 0xc4d8d2, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }), 'museum-case-glass', { order: 2 });
}
export const meta = {
  id: 'persepolis-site/museum-cases', name: { fa: 'ویترین‌های موزه', en: 'The museum\'s cases' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 1.9, d: 0.6, h: 2.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 60000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); museumCases(g, [[0, 0, 1.9, 1e-6, 1], [2.4, 0, 1.9, 1e-6, 0], [4.6, 0, 1.3, 0, 4]], false); return g; }

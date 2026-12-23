// The garden's lamps as they stand: white glass globes on rusting white posts (commons-01, -04, -45), grey four-sided lanterns with a
// dark cap (commons-03, -20, -30), a tall concrete floodlight mast by the pool (commons-03). At night warm, some of them out.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, MeshBasicMaterial, Points, PointsMaterial, Color } from 'three';
import { rng, glowTexture } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { PATHS, resampleLine } from './lamps-plan.js';

export const meta = {
  id: 'bagh-e-nazar/lamps', name: { fa: 'چراغ‌های باغ', en: 'Garden lamps' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.4, d: 0.4, h: 3.5 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 30000 },
};
export const MAST = { x: 12.6, z: 5.6, h: 14 };
// where they stand: [x, z, kind, lit]
export function plan() {
  const r = rng(88), L = [[33.2, -68.55, 'globe', 1], [6.7, 7.9, 'lantern', 1], [-6.8, 7.9, 'lantern', 1], [3.05, 11.4, 'globe', 1], [-3.2, 12.2, 'globe', 0], [8.3, -8.2, 'lantern', 1], [-7.9, -7.0, 'lantern', 1]];
  for (const p of PATHS) if (p.id !== 'avenue-mouth') { let s = 1; for (const [x, z, nx, nz] of resampleLine(p.line, p.id.includes('avenue') ? 15 : 17)) { s = -s; if (Math.hypot(x, z) < 15) continue; const o = p.w / 2 + 0.42; L.push([x + nx * o * s, z + nz * o * s, p.pat === 'strap' && r() < 0.45 ? 'lantern' : 'globe', r() < 0.82 ? 1 : 0]); } }
  // where two paths meet, one lamp serves both
  return L.filter(([x, z], i) => !L.some(([a, b], j) => j < i && Math.hypot(a - x, b - z) < 2.6));
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), glass = new Mould(), r = rng(89), P = [], posts = [], L = plan(), pane = '#d9d6c8';
  for (const [x, z, k, on] of L) {
    const w = r(), white = w < 0.6 ? '#cfcdc4' : '#a9b0a6'; posts.push([x, z, 0.1]); M.box(x - 0.16, x + 0.16, -0.5, 0.06, z - 0.16, z + 0.16, '#8d8a80');
    if (k === 'globe') { const h = 2.75 + r() * 0.3; M.lathe(x, z, [[0.05, 0.04], [0.05, 0.9], [0.036, 0.94], [0.034, h - 0.1], [0.09, h - 0.06], [0.1, h]], white, 9); if (w < 0.7) M.lathe(x, z, [[0.054, 0.1 + r() * 0.3], [0.054, 0.5 + r() * 0.35]], '#7a4a2c', 9); glass.lathe(x, z, [[0.09, h - 0.01], [0.17, h + 0.06], [0.205, h + 0.18], [0.17, h + 0.31], [0.09, h + 0.37], [0.001, h + 0.39]], on ? '#f2efe2' : pane, 14); P.push([x, h + 0.18, z, on, 1]); S.lamps.push({ x, z, r: 9.5, k: on * 0.85 }); }
    else { const h = 3.05; M.lathe(x, z, [[0.055, 0.04], [0.05, 1.2], [0.04, 1.24], [0.04, h], [0.075, h + 0.03], [0.05, h + 0.12], [0.1, h + 0.16]], '#a5aca9', 9).lathe(x, z, [[0.31, h + 0.56], [0.33, h + 0.6], [0.2, h + 0.7], [0.05, h + 0.75], [0.001, h + 0.8]], '#53585a', 4).lathe(x, z, [[0.1, h + 0.13], [0.13, h + 0.17], [0.1, h + 0.19]], '#53585a', 4); glass.lathe(x, z, [[0.1, h + 0.17], [0.29, h + 0.56]], on ? '#efe6cf' : pane, 4); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; M.tube([[x + Math.sin(a) * 0.11, h + 0.17, z + Math.cos(a) * 0.11, 0.012], [x + Math.sin(a) * 0.3, h + 0.57, z + Math.cos(a) * 0.3, 0.012]], 4, '#53585a'); } P.push([x, h + 0.4, z, on, 1.1]); S.lamps.push({ x, z, r: 10.5, k: on * 0.95 }); }
  }
  // the mast: octagonal grey concrete, a ring of floodlights
  { const { x, z, h } = MAST; M.lathe(x, z, [[0.3, -0.4], [0.29, 0.12], [0.19, 0.14], [0.12, h - 0.4], [0.1, h]], '#a3a49d', 8).lathe(x, z, [[0.12, h - 0.32], [0.42, h - 0.3], [0.42, h - 0.26], [0.1, h - 0.24]], '#6d7072', 12); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5, X = x + Math.sin(a) * 0.46, Z = z + Math.cos(a) * 0.46; M.turned(X, Z, -a, 0.34, 0.2, h - 0.3, h - 0.02, '#4b4f52'); glass.turned(x + Math.sin(a) * 0.57, z + Math.cos(a) * 0.57, -a, 0.29, 0.03, h - 0.28, h - 0.05, '#fff6e0'); P.push([X, h - 0.2, Z, 1, 2.6]); } posts.push([x, z, 0.32]); S.lamps.push({ x: x - 4, z: z - 3, r: 26, k: 0.55 }); }
  G.add(M.mesh(matt(S, 'lampposts', { grain: 0.25, size: 0.6, stain: 0.3, lamp: 0.6, high: 1 }), { name: 'posts' }));
  const gm = matt(S, 'glass', { grain: 0.04, size: 0.4, lamp: 0, map: 'diffuseColor.rgb *= mix(1.0, 0.25, uNight);' }, {}), old = gm.onBeforeCompile; gm.onBeforeCompile = (sh, q) => { old(sh, q); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += uGlowCol * vec3(1.0, 1.08, 1.25) * uLamp * 2.6 * smoothstep(0.76, 0.84, vColor.r);\n#include <opaque_fragment>'); }; G.add(glass.mesh(gm, { cast: false, name: 'glass' }));
  const lit = P.filter((p) => p[3]), g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(lit.flatMap((p) => p.slice(0, 3)), 3)); const pm = new PointsMaterial({ map: glowTexture(), size: 2.6, transparent: true, depthWrite: false, blending: AdditiveBlending, color: new Color('#ffb868'), fog: false }), halo = new Points(g, pm); halo.name = 'halos'; halo.visible = false; G.add(halo);
  G.userData.posts = posts; G.userData.applyColors = () => { const l = S.U.uLamp.value; halo.visible = l > 0.02; pm.opacity = 0.42 * l; }; G.userData.halo = halo; return G;
}

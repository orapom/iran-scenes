// The basin that fed the temple, near its W corner and on the level of the town, in 270 (second report, 1938, in pp. 12-19, and pl. X, 1): well-fitted squared stone, filled by a pipe of baked clay that ends in a
// channel cut in the slabs; at its N corner stood a very large jar of red clay, "perhaps for preparing some special liquid". Its size is not given and the plate has not been seen: size, place to the metre
// and the jar's form are assumed (D). Whether anything of it still lies there is not known: not shown today.
import { SplineCurve, Group, Mesh, LatheGeometry, Vector2, MeshStandardMaterial, PlaneGeometry, CylinderGeometry } from 'three';
import { TER, plan, mulberry } from './plan.js';
import { frame, makeBuf, tone, defaultStone } from './geom.js';
import { gyL } from './outside.js';

export const meta = {
  id: 'bishapur/temple-basin', name: { fa: 'حوض و خمرهٔ معبد آناهیتا در ۲۷۰ م', en: 'Temple of Anahita: basin and great jar in AD 270' },
  kind: 'prop', place: 'bishapur', made: 'code', size: { w: 5.6, d: 3.4, h: 1.5 },
  sources: ['second report on Shapur, 1938, pp. 12-19', 'places/bishapur/NOTES.md#what-the-official-drawings-say'], budget: { tris: 6000 },
};
const C = [-13.1, -7.2], W = 1.45, D = 1.15, T = 0.34, H = 0.62;   // its middle, half its inside, its wall, its height

export function build(ctx = {}) {
  const P = ctx.plan || plan(ctx.era || 'complete'); if (!P.complete) return null;
  const G = new Group(), B = makeBuf(), r = mulberry(3317), g0 = Math.max(gyL(C[0], C[1]), gyL(C[0] + 2, C[1] - 2), gyL(C[0] - 2, C[1] + 2), TER - 0.4), y1 = g0 + H, o = { rnd: r, rough: 0.08, chip: 0.04, ch: 0.014 }; G.name = 'temple-basin';
  const top = frame([C[0], 0, C[1]], [1, 0, 0], [0, 0, 1], [0, 1, 0]), row = (u0, u1, v0, v1) => { const X = u1 - u0 > v1 - v0; for (let a = X ? u0 : v0, e = X ? u1 : v1; a < e - 0.05;) { const l = e - a < 1.2 ? e - a : 0.6 + r() * 0.4; if (X) B.block(top, a + 0.003, a + l - 0.003, v0, v1, H + 0.5, y1, tone(r, true), o); else B.block(top, u0, u1, a + 0.003, a + l - 0.003, H + 0.5, y1, tone(r, true), o); a += l; } };
  row(-W - T, W + T, -D - T, -D); row(-W - T, W + T, D, D + T); row(-W - T, -W, -D, D); row(W, W + T, -D, D);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B.block(top, -W + i * W / 2 + 0.003, -W + (i + 1) * W / 2 - 0.003, -D + j * D * 2 / 3 + 0.003, -D + (j + 1) * D * 2 / 3 - 0.003, 0.2, g0 - 0.12, tone(r, true).map((v) => v * 0.8), o);
  // the slabs with the channel, from the pipe's mouth to the basin's SW side
  for (let k = 0; k < 3; k++) { const a = -W - T - 0.02 - (k + 1) * 0.72, b = a + 0.715; B.block(top, a, b, -0.42, -0.07, 0.5, y1 + 0.02, tone(r, true), o); B.block(top, a, b, 0.07, 0.42, 0.5, y1 + 0.02, tone(r, true), o); B.block(top, a, b, -0.08, 0.08, 0.4, y1 - 0.09, tone(r, true).map((v) => v * 0.7), o); }
  const m = B.mesh(ctx.mat || defaultStone()); G.add(m);
  const clay = new MeshStandardMaterial({ color: 0x9c7862, roughness: 0.92, side: 2 }), pr = [[0, 0], [0.2, 0.01], [0.36, 0.2], [0.55, 0.5], [0.62, 0.8], [0.56, 1.08], [0.4, 1.28], [0.29, 1.36], [0.28, 1.42], [0.36, 1.48], [0.35, 1.52], [0.27, 1.5], [0.24, 1.4], [0.33, 1.26]].map(([a, b]) => new Vector2(a, b));
  const jx = C[0] + W + T + 0.7, jz = C[1] - D - T - 0.35, jar = new Mesh(new LatheGeometry(new SplineCurve(pr).getPoints(48), 40), clay); jar.position.set(jx, gyL(jx, jz) - 0.12, jz); const pipe = new Mesh(new CylinderGeometry(0.09, 0.09, 1.6, 16, 1, true).rotateZ(Math.PI / 2), clay); pipe.position.set(C[0] - W - T - 2.8, y1 - 0.02, C[1]);
  const water = new Mesh(new PlaneGeometry(2 * W, 2 * D).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: 0x3f5450, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 })); water.position.set(C[0], y1 - 0.14, C[1]); const run = new Mesh(new PlaneGeometry(2.16, 0.13).rotateX(-Math.PI / 2), water.material); run.position.set(C[0] - W - T - 1.08, y1 - 0.05, C[1]);
  for (const q of [jar, pipe]) q.castShadow = q.receiveShadow = true; for (const q of [water, run]) q.userData.noCollide = true; G.add(jar, pipe, water, run); return G;
}

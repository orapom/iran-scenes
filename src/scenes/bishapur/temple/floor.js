// The court's floor (u-map-54, 56, 57; f104, b088, b066, b078): along the walls a ledge 1.36-1.41 m wide and 0.34 m high, whose slabs run on into the doorways, with a small water outlet
// under each door; inside it the sunken field of big slabs, about 0.90 x 0.90 m (report of 1938), 10.9 m a side. Complete: the field a shallow pool with the ledge round it (Livius: "an undeep pool,
// surrounded by sidewalks"; the gutters and outlets were found, that the court held water is an interpretation). The walls' shadow is baked into the slabs' colours.
import { Mesh, PlaneGeometry, MeshStandardMaterial, Color } from 'three';
import { IN, BENCH, FIELD, plan, sunShadeOf } from './plan.js';
import { frame, mix, tone, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-floor', name: { fa: 'کف حیاط و حوض معبد آناهیتا', en: 'Temple of Anahita: the court floor and pool' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 13.7, d: 13.7, h: 0.34 },
  sources: ['u-map-54', 'u-map-57', 'f104', 'b088', 'b066', 'b078', 'Livius: Bishapur, "Temple of Anahita"'],
  budget: { tris: 25000 },
};

function lay(B, P, r) {
  const fresh = P.complete, shade = sunShadeOf(P);
  const flC = (rr) => { let c = mix(tone(rr, fresh), [0.9, 0.86, 0.78], 0.45); if (!fresh && rr() < 0.14) c = mix(c, [0.62, 0.59, 0.52], 0.3 + rr() * 0.3); return c; };
  const topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]), E = IN + 0.02, slab = (x0, x1, z0, z1, d, top) => B.block(topF, x0 + 0.004, x1 - 0.004, z0 + 0.004, z1 - 0.004, d, top + (r() - 0.5) * (fresh ? 0.003 : 0.012), flC(r), { rnd: r, shade, chip: fresh ? 0.02 : 0.3, rough: 0.05, ch: fresh ? 0.01 : 0.025 });
  // the ledge: one row of long slabs to its edge, a second against the wall here and there (b078, b088)
  const run = (a0, a1, f) => { for (let u = a0; u < a1 - 0.05;) { const L = Math.min(a1 - u, 0.8 + r() * 0.7); f(u, u + (a1 - u - L < 0.3 ? a1 - u : L)); u += L; if (a1 - u < 0.3) break; } };
  for (const sg of [-1, 1]) {
    run(-E, E, (u0, u1) => { const m = FIELD + (E - FIELD) * (0.5 + r() * 0.14), two = r() < 0.6, z = (a, b) => (sg > 0 ? [a, b] : [-b, -a]); for (const [a, b] of two ? [[FIELD, m], [m, E]] : [[FIELD, E]]) slab(u0, u1, ...z(a, b), 0.36, BENCH.h); });
    run(-FIELD, FIELD, (u0, u1) => { const m = FIELD + (E - FIELD) * (0.5 + r() * 0.14), two = r() < 0.6, x = (a, b) => (sg > 0 ? [a, b] : [-b, -a]); for (const [a, b] of two ? [[FIELD, m], [m, E]] : [[FIELD, E]]) slab(...x(a, b), u0, u1, 0.36, BENCH.h); });
    // the outlets under the doors: dark square holes in the ledge's face (f272, b088)
    for (const [x, z] of [[sg * (FIELD - 0.004), 0.1], [0.1, sg * (FIELD - 0.004)]]) { const w = 0.1; if (Math.abs(x) > 1) B.box(x - 0.001, 0.03, z - w, x + 0.001, 0.21, z + w, [0.05, 0.045, 0.04], sg > 0 ? 'nx' : 'px'); else B.box(x - w, 0.03, z - 0.001, x + w, 0.21, z + 0.001, [0.05, 0.045, 0.04], sg > 0 ? 'nz' : 'pz'); }
  }
  // the field: rows of slabs, not quite even
  for (let x = -FIELD; x < FIELD - 0.05;) { const W = FIELD - x < 1.25 ? FIELD - x : 0.8 + r() * 0.22; run(-FIELD, FIELD, (z0, z1) => slab(x, x + W, z0, z1, 0.15, 0)); x += W; }
  B.box(-IN, -0.2, -IN, IN, -0.07, IN, [0.17, 0.16, 0.14], 'py');   // under the paving: the joints read dark
}

// the pool's water (complete): a still sheet over the field, a hand under the ledge, reflecting the sky
export function pool() {
  const g = new PlaneGeometry(2 * FIELD - 0.01, 2 * FIELD - 0.01); g.rotateX(-Math.PI / 2);
  const m = new Mesh(g, new MeshStandardMaterial({ color: new Color('#5d7d80'), roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.5 }));
  m.position.y = 0.19; m.name = 'temple-pool'; m.userData.noCollide = true;
  return m;
}

export const build = standalone(lay, plan, 6203);
export { lay };

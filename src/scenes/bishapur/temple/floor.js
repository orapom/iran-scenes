// The court's floor (f104, b088, b066, b078): a low bench 0.45 x 0.30 m round the wall foot, a raised band of slabs
// (+7 cm) out to 5.35 m from the centre (the walks), and the field paved in rows inside a dark gap. Complete: the field
// a shallow pool with the walks round it (Livius: "an undeep pool, surrounded by sidewalks"); its water level just
// under the walks' edge. The walls' shadow is baked into the slabs' colours.
import { Mesh, PlaneGeometry, MeshStandardMaterial, Color } from 'three';
import { IN, BENCH, BAND, plan, sunShadeOf } from './plan.js';
import { frame, mix, tone, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-floor', name: { fa: 'کف حیاط و حوض معبد آناهیتا', en: 'Temple of Anahita: the court floor and pool' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 14, d: 14, h: 0.3 },
  sources: ['f104', 'b088', 'b066', 'b078', 'Livius: Bishapur, "Temple of Anahita"'],
  budget: { tris: 25000 },
};

function lay(B, P, r) {
  const fresh = P.complete, shade = sunShadeOf(P);
  const flC = (rr) => { let c = mix(tone(rr, fresh), [0.87, 0.85, 0.8], 0.45); if (!fresh && rr() < 0.1) c = mix(c, [0.62, 0.59, 0.52], 0.3 + rr() * 0.2); return c; };
  const benchF = [
    frame([IN - BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), frame([-IN + BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]),
    frame([0, 0, IN - BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, -1]), frame([0, 0, -IN + BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, 1]),
  ];
  for (const [i, F] of benchF.entries()) {
    const e = i < 2 ? IN : IN - BENCH.d;
    for (let u = -e; u < e - 0.05; ) { const L = Math.min(e - u, 0.7 + r() * 0.8); B.block(F, u + 0.006, u + L - 0.006, 0, BENCH.h, BENCH.d, 0, flC(r), { rnd: r, shade, chip: fresh ? 0.02 : 0.25, rough: 0.12 }); u += L; }
  }
  const topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  const layRows = (x0, x1, z0, z1, top, rowW) => {   // rows along x of slabs along z
    for (let x = x0; x < x1 - 0.05; ) {
      const W = Math.min(x1 - x, rowW[0] + r() * rowW[1]);
      for (let z = z0; z < z1 - 0.05; ) {
        const L = Math.min(z1 - z, 0.8 + r() * 0.8), g1 = 0.005 + r() * 0.012, g2 = 0.005 + r() * 0.012;
        B.block(topF, x + g1, x + W - g1, z + g2, z + L - g2, 0.15, top + (r() - 0.5) * (fresh ? 0.004 : 0.014), flC(r), { rnd: r, shade, chip: fresh ? 0.02 : 0.2, rough: 0.04 });
        z += L;
      }
      x += W;
    }
  };
  const E = IN - BENCH.d;
  layRows(-E, E, -E, -BAND, 0.07, [0.6, 0.5]); layRows(-E, E, BAND, E, 0.07, [0.6, 0.5]);
  layRows(-E, -BAND, -BAND, BAND, 0.07, [0.6, 0.5]); layRows(BAND, E, -BAND, BAND, 0.07, [0.6, 0.5]);
  layRows(-BAND + 0.06, BAND - 0.06, -BAND + 0.06, BAND - 0.06, 0.0, [0.7, 0.35]);   // the field, inside a dark gap (b078)
  B.box(-IN, -0.2, -IN, IN, -0.07, IN, [0.17, 0.16, 0.14], 'py');   // under the paving: the joints and the gap read dark
}

// the pool's water (complete): a still sheet over the field, reflecting the sky
export function pool() {
  const g = new PlaneGeometry(2 * BAND - 0.1, 2 * BAND - 0.1); g.rotateX(-Math.PI / 2);
  const m = new Mesh(g, new MeshStandardMaterial({ color: new Color('#5d7378'), roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.82 }));
  m.position.y = 0.055; m.name = 'temple-pool'; m.userData.noCollide = true;
  return m;
}

export const build = standalone(lay, plan, 6203);
export { lay };

// The shape of one species at one level of detail (its numbers: no colour table is a texture yet). Called on the page (flock.js) or in a worker (shapes.job.js, src/shapes-ahead.js): the same numbers.
import { SPECIES } from './species.js';
import { birdGeometry } from './geometry.js';
import { realGeometry } from './real/build.js';

export const LODS = ['close', 'near', 'far'];
// A species with colour forms (morphs) is one mesh: the forms' vertex colours (top and underside) sit in a float texture,
// one row each, that the vertex shader reads by gl_VertexID and the instance's form.
export function birdShape(name, lod) {
  const S = SPECIES[name];
  if (S.plan) return realGeometry(name, S, lod);   // a measured bird (real/)
  if (!S.morphs) return birdGeometry(S, S.paint, lod);
  const gs = Object.values(S.morphs).map((m) => birdGeometry(S, m.paint, lod)), g0 = gs[0], nv = g0.attributes.position.count;
  const data = new Float32Array(nv * gs.length * 2 * 4);
  gs.forEach((g, m) => {
    for (const [k, row] of [['color', m * 2], ['aCol2', m * 2 + 1]]) {
      const a = g.attributes[k].array;
      for (let i = 0; i < nv; i++) { const o = (row * nv + i) * 4; data[o] = a[i * 3]; data[o + 1] = a[i * 3 + 1]; data[o + 2] = a[i * 3 + 2]; data[o + 3] = 1; }
    }
  });
  g0.userData.morphData = { data, w: nv, h: gs.length * 2 };
  return g0;
}

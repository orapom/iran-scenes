// The back of a picker's tunic, hanging over the seat of someone squatting or kneeling: the people library cuts a seated
// figure's skirt as two sleeves for the thighs, and leaves a slit behind. One curved piece on the body's own frame.
import { Mesh, Color, Vector3, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, DoubleSide } from 'three';
import { BODIES } from '../../lib/people.js';
import { torsoSec } from '../../lib/people/body.js';
import { skeleton } from '../../lib/people/pose.js';
import { smooth } from './shade.js';

export const meta = {
  id: 'saffron-fields/tunic-tail', name: { fa: 'پشت پیراهن', en: 'Back of the tunic' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.44, d: 0.25, h: 0.25 }, sources: ['NOTES.md'], budget: { tris: 700 },
};
// its points and triangles, for clothes.js, which makes it one with the tunic of someone near
export function tail({ body = 'woman', pose = 'stand', len = 0.12, seed = 1 } = {}) {
  const b = BODIES[body], sk = skeleton(b, pose), I = 26, J = 12, P = [], ix = [], p = new Vector3(), down = new Vector3();
  for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) {
    const v = j / J, u = i / I * 2 - 1, th = Math.PI + u * 1.75, t = 0.2 - 0.34 * v, f = sk.spine(Math.max(t, -0.02)), r = Math.max(torsoSec(b, Math.max(t, 0))(th), torsoSec(b, 0)(th) * smooth(0.2, 0, t));
    const ease = 0.006 + 0.062 * smooth(0.2, -0.02, t) - 0.022 * smooth(-0.02, -0.14, t) + 0.007 * Math.sin(th * 7 + seed) * v * v;
    p.set(Math.sin(th) * (r + ease), 0, Math.cos(th) * (r + ease)).applyQuaternion(f.q).add(f.c);
    const over = Math.max(0, -0.02 - t) / 0.12; down.set(0, -1, 0).applyQuaternion(f.q).lerp(new Vector3(0, -1, 0), 0.35 * over).normalize();   // past the seat it hangs
    p.addScaledVector(down, over * len * (1 - 0.35 * u * u)); if (p.y < 0.025) p.y = 0.025; P.push(p.x, p.y, p.z);
  }
  for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const a = j * (I + 1) + i; ix.push(a, a + I + 1, a + 1, a + 1, a + I + 1, a + I + 2); }
  return { P, ix };
}
export function build({ color = '#7a4a50', ...spec } = {}) {
  const { P, ix } = tail(spec), g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new Mesh(g, new MeshStandardMaterial({ color, roughness: 0.8, side: DoubleSide, emissive: new Color(color).multiply(new Color(0.22, 0.2, 0.185)) })); m.name = 'tunic-tail'; m.castShadow = m.receiveShadow = true; return m;
}

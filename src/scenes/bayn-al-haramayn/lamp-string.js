// The string of lamps that joins the two minarets of each shrine at their galleries (p02, p04; ab70, p01).
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Points, PointsMaterial, TubeGeometry, Vector3 } from 'three';
import { onNight } from './night.js';
import { ABBAS, ABBAS_MINARET, HUSAYN, HUSAYN_MINARET } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/lamp-string', name: { fa: 'ریسهٔ میان دو مناره', en: 'String of lamps between the minarets' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 25, d: 0.2, h: 2 }, sources: ['refs p02, p04, ab70'], budget: { tris: 2000 },
};
export function build() {
  const g = new Group(); g.name = 'lamp-strings'; const cord = new MeshStandardMaterial({ color: '#6b675e', emissive: '#e9ecff', emissiveIntensity: 0 }), dots = new PointsMaterial({ color: '#dcd8cc', size: 0.22 }); onNight('lamp-string', (k) => { cord.emissiveIntensity = 0.5 * k; dots.color.set('#dcd8cc').lerp(dots.userData.lit ??= dots.color.clone().set('#f3f0ff').multiplyScalar(1.8), k); });
  for (const [S, T] of [[HUSAYN, HUSAYN_MINARET], [ABBAS, ABBAS_MINARET]]) {
    const [a, b] = S.minarets.map((m) => m.c), y = T.eave - 0.4, d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = T.eaveR / d, P = []; for (let i = 0; i <= 24; i++) { const t = i / 24, u = e + (1 - 2 * e) * t; P.push(new Vector3(a[0] + (b[0] - a[0]) * u, y - 1.3 * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * u)); }
    const c = new CatmullRomCurve3(P), v = []; g.add(new Mesh(new TubeGeometry(c, 48, 0.035, 5), cord)); for (let i = 0; i <= 90; i++) { const q = c.getPoint(i / 90); v.push(q.x, q.y - 0.12, q.z); } g.add(new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(v, 3)), dots));
  }
  g.traverse((o) => { o.userData.noCollide = true; }); return g;
}

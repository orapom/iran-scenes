// All the castles of the field, each at its real place, at a level of detail that suits its distance: made again finer
// when the visitor comes near. Those far from everything stay light.
import { Group, Mesh } from 'three';
import { castleGeometry, castleShape } from './castle.js';

export const meta = {
  id: 'lut-kaluts/castles', name: { fa: 'ردیف کلوت‌ها', en: 'The rows of Kaluts' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  size: { w: 2700, d: 4200, h: 45 }, sources: ['places/lut-kaluts/NOTES.md#the-castles'], budget: { tris: 700000 },
};
const stepFor = (d, phone) => (d < 170 ? 0.45 : d < 320 ? 0.95 : d < 620 ? 1.9 : 4.2) * (phone ? 1.4 : 1);

export function makeCastles(P, ground, material, { phone = false } = {}) {
  const group = new Group(); group.name = 'castles';
  for (const k of P.K) { k.cx = k.p.reduce((s, q) => s + q[0], 0) / k.p.length; k.cz = k.p.reduce((s, q) => s + q[1], 0) / k.p.length; k.r = Math.max(...k.p.map((q) => Math.hypot(q[0] - k.cx, q[1] - k.cz))); k.step = 0; }
  function set(k, step) {
    const g = castleGeometry(k, ground, step); k.step = step;
    if (k.mesh) { k.mesh.geometry.dispose(); k.mesh.geometry = g; } else { k.mesh = new Mesh(g, material); k.mesh.castShadow = k.mesh.receiveShadow = true; group.add(k.mesh); }
  }
  const dist = (k, e) => Math.max(0, Math.hypot(k.cx - e.x, k.cz - e.z) - k.r);
  // `front`: at the start, those behind the set view are made light
  function start(eye, front) { for (const k of P.K) set(k, front(k) ? stepFor(dist(k, eye), phone) : 4.2); }
  let turn = 0;
  function follow(eye) {   // one castle a frame at most
    for (let n = 0; n < 8; n++) { const k = P.K[turn = (turn + 1) % P.K.length], s = stepFor(dist(k, eye), phone); if (s < k.step * 0.9 || s > k.step * 2.5) { set(k, s); return true; } }
    return false;
  }
  // for walking and flying: the top of a castle over (x, z), or -Infinity; is the body in a wall?
  const NEAR = (x, z) => { const id = P.castleDist(x, z) < 6 ? P.castleId(x, z) : -1; return id < 0 ? null : P.K[id]; };
  return { group, start, follow, tris: () => P.K.reduce((s, k) => s + k.mesh.geometry.index.count / 3, 0),
    top(x, z) { const k = NEAR(x, z); if (!k) return -Infinity; const S = castleShape(k, ground); return S.sd(x, z) > -Math.min(2.2, k.H * 0.16) ? S.cap(x, z) : -Infinity; } };
}
export { build } from './castle.js';

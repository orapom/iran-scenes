// The wire fence on the mountain behind the terrace, today only: strands of wire on steel posts, a thousand metres of it since 2017 (the base's newsletter 7, p. 11: M). Its line is not told: here it runs along the outer foot of the old
// fortification's bank (mountain-wall.js) as far as our land reaches, about 440 m; posts 3 m apart and 1.8 m high, five strands: ours.
import { CylinderGeometry, Float32BufferAttribute, BufferGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Object3D } from 'three';
import { terraceGroup } from './frame.js';
import { RIDGE } from './mountain-wall.js';
import { landY } from './kit.js';
import { EAST } from './edge-light.js';
import { taPlain } from './tachara-ground.js';
import { lampU } from './stone.js';

export function mountainFence(era = 'today') {
  const site = terraceGroup('mount-fence'); if (era === 'complete') return site; const P = [], OFF = -8.5; let left = 0;   // toward the outside: north and east of the bank
  for (let k = 1; k < RIDGE.length; k++) { const [a, c] = RIDGE[k - 1], [d, e] = RIDGE[k], L = Math.hypot(d - a, e - c), nx = -(e - c) / L, nz = (d - a) / L; let s = left; for (; s < L; s += 3) { const x = a + (d - a) * s / L + nx * OFF, z = c + (e - c) * s / L + nz * OFF; P.push([x, landY(x, z), z]); } left = s - L; }
  const o = new Object3D(), m = new InstancedMesh(new CylinderGeometry(0.028, 0.028, 2.2, 5).translate(0, 0.7, 0), EAST.lit(taPlain(0x7e8280, 0.5)), P.length); P.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = 'mount-fence-posts'; m.userData.noCollide = true; m.computeBoundingSphere(); EAST.hook(m); site.add(m);
  const v = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 6) continue; for (const h of [0.35, 0.7, 1.05, 1.4, 1.72]) v.push(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2]); }
  const w = new LineSegments(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(v, 3)), new LineBasicMaterial({ color: 0x5c605e, transparent: true, opacity: 0.45 })); w.name = 'mount-fence-wire'; w.userData.noCollide = true; w.onBeforeRender = () => w.material.color.setHex(0x5c605e).multiplyScalar(1 - 0.97 * lampU.lampK.value);   // a line takes no light: it goes dark with the hour
  site.add(w); return site;
}
export const meta = {
  id: 'persepolis-site/mountain-fence', name: { fa: 'حصار سیمی کوه', en: 'The wire fence on the mountain' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 285, d: 295, h: 1.8 }, sources: ['places/persepolis-site/NOTES.md#small-things-of-today'], budget: { tris: 3000 },
};
export function build(ctx = {}) { return mountainFence(ctx.era ?? 'today'); }

// The town on the plain, seen from the terrace in the haze: Marvdasht, 9-13 km to the south-west, a low spread of
// flat-roofed houses of pale brick and render (one and two storeys), a few taller blocks and a water tower; and the
// villages nearer by, a few dozen houses each among their orchards. Far away, so boxes are enough: each its own
// size, turn and tone, one instanced draw. Site frame.
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Object3D, Color, Group } from 'three';
import { landH } from './ground.js';
import { toTerrace } from './frame.js';
import { rng } from '../../tex.js';

export function town() {
  const g = new Group(); g.name = 'town';
  const r = rng(907), o = new Object3D(), t = { x: 0, z: 0 }, list = [];
  const ground = (x, z) => { const p = toTerrace(x, 0, z); return landH(p.x, p.z); };
  const place = (cx, cz, rad, n, tall) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * d * 1.3, z = cz + Math.sin(a) * d;
      const big = r() < tall, w = big ? 18 + r() * 30 : 7 + r() * 12, dd = big ? 14 + r() * 20 : 7 + r() * 12, h = big ? 12 + r() * 22 : 3.5 + r() * (r() < 0.35 ? 4 : 1);
      list.push([x, z, w, dd, h, r()]);
    }
  };
  // the town (its middle ~11 km at bearing ~228)
  { const b = 228 * Math.PI / 180, D = 11000; place(Math.sin(b) * D, -Math.cos(b) * D, 2200, 1700, 0.03); }
  // villages on the plain
  for (const [bear, D, n] of [[250, 3200, 60], [205, 4600, 80], [290, 5200, 70], [180, 7000, 90], [265, 7500, 110]]) { const b = bear * Math.PI / 180; place(Math.sin(b) * D, -Math.cos(b) * D, 260 + n * 2, n, 0.01); }
  const geo = new BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const m = new InstancedMesh(geo, new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), list.length), col = new Color();
  list.forEach(([x, z, w, d, h, q], i) => {
    o.position.set(x, ground(x, z) - 0.5, z); o.rotation.set(0, (q - 0.5) * 0.5 + 0.37, 0); o.scale.set(w, h + 0.5, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    col.setHSL(0.09 + q * 0.03, 0.12 + q * 0.12, 0.55 + ((q * 7.3) % 1) * 0.25); m.setColorAt(i, col);
  });
  void t; g.add(m);
  return g;
}

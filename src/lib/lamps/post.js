// The ordinary garden and pavement lamp: a turned iron post on a plinth with a frosted globe, scaled to each lamp's height. Instanced, one draw each for iron and glass.
import { Group, InstancedMesh, LatheGeometry, MeshStandardMaterial, Object3D, SphereGeometry, Vector2 } from 'three';
export function posts(lamps, { iron = '#1f2622', globe = 0.17 } = {}) {
  const G = new Group(); if (!lamps.length) return G; const prof = [[0.17, 0], [0.17, 0.05], [0.13, 0.09], [0.12, 0.3], [0.085, 0.36], [0.07, 0.42], [0.048, 0.5], [0.042, 0.9], [0.036, 0.93], [0.06, 0.945], [0.036, 0.96], [0.09, 0.985], [0.1, 1], [0.0, 1.002]].map(([r, y]) => new Vector2(r, y));
  const a = new InstancedMesh(new LatheGeometry(prof, 14), new MeshStandardMaterial({ color: iron, roughness: 0.55, metalness: 0.5 }), lamps.length), b = new InstancedMesh(new SphereGeometry(1, 20, 14), new MeshStandardMaterial({ color: '#e9e6dc', roughness: 0.35 }), lamps.length), o = new Object3D();
  lamps.forEach((l, i) => { const y0 = l.foot ?? 0; o.position.set(l.x, y0, l.z); o.scale.set(1, l.y - y0 - globe * 0.9, 1); o.updateMatrix(); a.setMatrixAt(i, o.matrix); o.position.y = l.y; o.scale.setScalar(globe); o.updateMatrix(); b.setMatrixAt(i, o.matrix); }); a.castShadow = b.castShadow = true; a.name = 'lamp-posts'; b.name = 'lamp-globes'; G.add(a, b); return G;
}
export const meta = { id: 'shared/lamp-post', name: { fa: 'تیر چراغ باغ', en: 'Garden lamp post' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 0.34, d: 0.34, h: 3.8 }, sources: ['src/lib/lamps/README.md'], budget: { tris: 1000 } };
export const build = () => posts([{ x: 0, y: 3.6, z: 0 }]);

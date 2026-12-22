// One part of the castle shown alone (the part viewer, /parts/): its geometry stores with the scene's own materials.
import { Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, DoubleSide } from 'three';
import { Geo } from './geo.js';
import { courseTextures, paverTextures, latticeTexture } from './textures.js';

let T = null;
export function show(...outs) {
  if (!T) { const b = courseTextures(), p = paverTextures(); for (const k of ['map', 'normalMap']) b[k].repeat.set(2, 2); T = { b, p, l: latticeTexture() }; }
  const std = (o) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide, ...o });
  const mat = (k) => (/pane/.test(k) ? new MeshBasicMaterial({ map: T.l }) : /glass/.test(k) ? new MeshBasicMaterial({ color: 0xbfd6dd, transparent: true, opacity: 0.15, depthWrite: false })
    : /brick|wall/i.test(k) ? std({ map: T.b.map, normalMap: T.b.normalMap }) : /floor|pave|roof|stair|steps|stone/i.test(k) ? std({ map: T.p.map, normalMap: T.p.normalMap }) : std({}));
  const g = new Group();
  for (const out of outs) for (const k in out) if (out[k] instanceof Geo && out[k].vc) { const m = new Mesh(out[k].build(), mat(k)); m.name = k; g.add(m); }
  return g;
}
export const random = (s = 7) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

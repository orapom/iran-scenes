// The figure for scale beside a thing: a visitor from our own people library, 1.75 m tall; for what is small a hand.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Box3, Vector3 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makePerson } from '../lib/people.js';

const clay = () => new MeshStandardMaterial({ color: '#d9b396', roughness: 0.7, metalness: 0 });
export async function scaleFigure(kind = 'person') {
  if (kind === 'person') { const V = makePerson({ body: 'man', outfit: 'shirt', pose: 'stand', lod: 'near', seed: 8, palette: 'city' }), b = new Box3().setFromObject(V.group), k = 1.75 / (b.max.y - b.min.y), G = new Group(); V.group.scale.setScalar(k); V.group.position.y = -b.min.y * k; G.add(V.group); return G; }
  const P = makePerson({ body: 'man', outfit: 'shirt', pose: 'stand', lod: 'close', seed: 4 }), G = new Group(); let src = null; P.group.updateMatrixWorld(true);
  P.group.traverse((o) => { if (o.isMesh && !src && o.geometry.attributes.position.count > 500) src = o; }); const g = src.geometry, b = new Box3().setFromBufferAttribute(g.attributes.position), h = b.max.y - b.min.y, k = 1.75 / h;
  // the hand: the bare skin that hangs below one wrist (the slot of its colour tells it from the clothes), turned upright
  const p = g.attributes.position, ix = g.index, sl = g.attributes.aSlot, n = ix ? ix.count : p.count, v = new Vector3(), out = [], tri = [], y = (f) => b.min.y + h * f; let skin = null;
  for (let i = 0; i < p.count && skin == null; i++) if (p.getX(i) > b.max.x * 0.72 && p.getY(i) > y(0.4) && p.getY(i) < y(0.425)) skin = Math.round(sl.getX(i));
  for (let i = 0; i < n; i += 3) { let ok = true; tri.length = 0; for (let j = 0; j < 3; j++) { const q = ix ? ix.getX(i + j) : i + j; v.fromBufferAttribute(p, q); if (Math.round(sl.getX(q)) !== skin || v.x < b.max.x * 0.55 || v.y > y(0.5) || v.y < y(0.36)) ok = false; tri.push(v.x, v.y, v.z); } if (ok) out.push(...tri); }
  let c = new BufferGeometry(); c.setAttribute('position', new Float32BufferAttribute(out, 3)); c.scale(k, k, k); c.rotateX(Math.PI); c = mergeVertices(c, 1e-4); c.computeVertexNormals(); c.computeBoundingBox(); const q = c.boundingBox; c.translate(-(q.min.x + q.max.x) / 2, -q.min.y, -(q.min.z + q.max.z) / 2); G.add(new Mesh(c, clay())); return G;
}

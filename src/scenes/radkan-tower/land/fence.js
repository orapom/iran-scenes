// The chain-link fence on the open sides, east, south-east and along the road: square iron posts every 3 m with a top rail, the mesh as
// one see-through sheet (photos c05, c12, c47, c16). Its gap at the path is where visitors walk in.
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, DoubleSide } from 'three';
import { FENCE, FENCE2, along, lengthOf } from './plan.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/fence', name: { fa: 'حصار توری', en: 'Chain-link fence' }, kind: 'prop', place: 'radkan-tower', made: 'code',
  size: { w: 82, d: 129, h: 1.8 }, sources: ['places/radkan-tower/NOTES.md#the-enclosure', 'photos c05, c12, c47, c16'], budget: { tris: 4000 },
};
export const FENCE_H = 1.7;
export function build() {
  const g = new Group(); g.name = 'fence'; const B = new Boxes(), P = [], N = [], U = [], I = [], posts = [];
  for (const L of [FENCE, FENCE2]) {
    const len = lengthOf(L), n = Math.round(len / 3); let last = null;
    for (let i = 0; i <= n; i++) { const [x, z, a] = along(L, len * i / n), lean = Math.sin(i * 12.9) * 0.02, top = [x + lean, FENCE_H + Math.sin(i * 7.7) * 0.02, z + lean]; B.box(x, -0.1, z, 0.026, FENCE_H + 0.14, 0.026, a, i % 5 ? 0x6e7780 : 0x7d5a44); if (i % 9 === 0) B.tube([x, 1.2, z], [x + Math.cos(a) * 0.9, 0, z - Math.sin(a) * 0.9], 0.018, 0.018, 0x6e7780, 4); posts.push([x, z, 0.06]);
      if (last) { B.tube(last, top, 0.02, 0.02, 0x74645a, 5); const q = P.length / 3, w = len / n, nx = Math.cos(a), nz = -Math.sin(a); P.push(last[0], 0, last[2], x, 0, z, top[0], top[1] - 0.02, top[2], last[0], last[1] - 0.02, last[2]); for (let k = 0; k < 4; k++) N.push(nx, 0, nz); U.push(0, 0, w / 0.56, 0, w / 0.56, FENCE_H / 0.56, 0, FENCE_H / 0.56); I.push(q, q + 1, q + 2, q, q + 2, q + 3); } last = top; }
  }
  const iron = landMaterial({ key: 'paint', wrap: 0.02 }, { vertexColors: true }), o = new Mesh(B.geometry(), iron); o.name = 'fence posts'; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; g.add(o);
  // the mesh: diamonds of thin wire; far off it is only a faint veil
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 2.1; for (let k = -8; k <= 16; k++) { x.beginPath(); x.moveTo(k * 16 - 4, -4); x.lineTo(k * 16 + S + 4, S + 4); x.moveTo(k * 16 + 4, -4); x.lineTo(k * 16 - S - 4, S + 4); x.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8;
  const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('normal', new Float32BufferAttribute(N, 3)); b.setAttribute('uv', new Float32BufferAttribute(U, 2)); b.setIndex(I);
  const w = new Mesh(b, landMaterial({ key: 'mesh', wrap: 0.4 }, { color: 0x6f6a62, alphaMap: t, transparent: true, depthWrite: false, side: DoubleSide })); w.name = 'wire mesh'; w.renderOrder = 2; w.matrixAutoUpdate = false; g.add(w);
  g.userData.posts = posts; return g;
}

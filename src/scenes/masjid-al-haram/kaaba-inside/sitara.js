// The door curtain (sitara): 3.3 x 6.3 m, black silk almost hidden in gold and silver embroidery, hung over the door
// from under the belt, slit up the middle from the foot to the door's lintel; the two flaps hang a little apart, so a
// tall narrow triangle of the gold door shows. When a visitor flies up to the door they are drawn further aside.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { BODY, CURTAIN as C, DOOR } from './dims.js';
import { asM } from './context.js';
import { sitara, CLOTH } from './sitara-tex.js';
import { thread } from './thread.js';

export const meta = {
  id: 'masjid-al-haram/sitara', name: { fa: 'پردهٔ در کعبه', en: 'The curtain of the Kaaba door' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.3, d: 3.3, h: 6.3 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#sitara', 'places/masjid-al-haram/notes/kiswa.md'], budget: { tris: 3500 },
};

const SMALL = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export function build(M) {
  M = asM(M);
  const G = new Group(); G.name = 'sitara';
  const nx = 14, ny = 48, APEX = C.y1 - CLOTH.apex, hw = C.w / 2, H = C.y1 - C.y0, pos = new Float32Array((nx + 1) * (ny + 1) * 6), uv = new Float32Array((nx + 1) * (ny + 1) * 4), idx = [];
  for (const s of [0, 1]) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = s * (nx + 1) * (ny + 1) + j * (nx + 1) + i, b = a + nx + 1; if (s) idx.push(a, a + 1, b + 1, a, b + 1, b); else idx.push(a, b + 1, a + 1, a, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const P = g.attributes.position, U = g.attributes.uv;
  let last = -1;
  function setOpen(o) {
    if (Math.abs(o - last) < 1e-3) return; last = o;
    let k = 0;
    for (const sg of [-1, 1]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) {
      const y = C.y0 + H * j / ny, t = Math.max(0, (APEX - y) / (APEX - C.y0));
      // the slit's half width at this height: at rest a narrow triangle; drawn aside it opens the whole doorway
      const rest = t * (sg < 0 ? CLOTH.left : CLOTH.right), slit = rest + (1.12 * Math.pow(t, 0.34) - t * 0.545) * o * (t > 0 ? 1 : 0), u = i / nx, x = slit + (hw - slit) * u;
      const roll = Math.exp(-(u * (hw - slit)) / 0.09) * (t > 0 ? 1 : 0);
      const wave = Math.sin(x * 7 + y * 0.8) * 0.012 + Math.sin(x * 19) * 0.022 * o * t + Math.sin(y * 1.7 + sg * Math.min(1, t * 4)) * 0.006;
      P.setXYZ(k, sg * x, y - 0.05 * o * t * (1 - u), 0.115 + wave * (0.3 + t) + roll * 0.05 + t * 0.05 + Math.max(0, 1 - (C.y1 - y) / 1.2) * -0.03);
      U.setXY(k, 0.5 + sg * (rest + (hw - rest) * u) / C.w, j / ny);   // the picture goes with the cloth
    }
    P.needsUpdate = U.needsUpdate = true; g.computeVertexNormals();
  }
  setOpen(0);
  const m = new Mesh(g, thread(M, sitara(SMALL ? 860 : 1440), { side: DoubleSide })); m.frustumCulled = true; g.computeBoundingSphere(); m.receiveShadow = true;
  m.position.set(BODY.hx, 0, DOOR.z); m.rotation.y = Math.PI / 2; G.add(m);
  G.userData.setOpen = setOpen; return G;
}

// The lantern (kolah-farangi) over the hall's dome: eight ribs of kahgel meeting in a point, a tall pointed opening of
// lattice between each two (c34, c36, c20; from inside, w15). 3.7 m across, 2.7 m high, standing on the low dome.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, LinearMipmapLinearFilter } from 'three';
import { CZ } from './layout.js';
import { finish, merge, WORLD } from './geom.js';
import { litPatch } from './kahgel.js';
import { shared } from './context.js';

export const meta = {
  id: 'dowlatabad-garden/lantern', name: { fa: 'کلاه‌فرنگی گنبد', en: 'Lantern of the dome' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 3.8, d: 3.8, h: 2.8 }, sources: ['refs c34, c36, c20, w15'], budget: { tris: 3000 },
};
const Y0 = 9.5, H = 2.75, R = 1.88;
const prof = (t) => [R * Math.pow(Math.max(0, 1 - t ** 2.1), 0.62), Y0 + H * t];   // radius, height up a rib
const open = (t) => (t < 0.04 || t > 0.8 ? 0 : t < 0.42 ? 0.36 : 0.36 * Math.sqrt(Math.max(0, 1 - ((t - 0.42) / 0.38) ** 1.7)));   // half the opening's share of a gore

// one gore k: strips between share sa(t) and sb(t) of its width, moved in by d
function strip(k, sa, sb, t0, t1, n, d = 0) {
  const pos = [], uv = [], P = (t, s) => { const [r, y] = prof(t), a = (k + s) * Math.PI / 4, rr = Math.max(0, r - d) * (Math.cos(Math.PI / 8) / Math.cos((s - 0.5) * Math.PI / 4)); return [Math.sin(a) * rr, y, CZ + Math.cos(a) * rr]; };
  for (let i = 0; i < n; i++) {
    const ta = t0 + (t1 - t0) * i / n, tb = t0 + (t1 - t0) * (i + 1) / n, q = [[ta, sa(ta)], [ta, sb(ta)], [tb, sb(tb)], [tb, sa(tb)]];
    for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...P(...q[j])); uv.push(q[j][1] * 1.45, q[j][0] * 2.9); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function lattice() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.strokeStyle = '#c9ab86'; g.lineWidth = 13;
  for (let k = -2; k <= 4; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(k * S / 2 - s * S, -S / 2); g.lineTo(k * S / 2 + s * S, S * 1.5); g.stroke(); }
  g.lineWidth = 9; for (const x of [0, S / 2, S]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(2.2, 1.6); t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
export function build(ctx) {
  const { U, mat } = shared(ctx);
  const G = new Group(), solid = [], lat = [];
  for (let k = 0; k < 8; k++) {
    for (const d of [0, 0.16]) solid.push(strip(k, () => 0, (t) => 0.5 - open(t), 0, 1, 14, d), strip(k, (t) => 0.5 + open(t), () => 1, 0, 1, 14, d));
    lat.push(strip(k, (t) => 0.5 - open(t), (t) => 0.5 + open(t), 0.04, 0.8, 10, 0.1));
  }
  // both sides of a rib are seen (outside and from the hall): the same shell once more, turned
  const g = merge(solid.map((x) => { x.deleteAttribute('uv'); return finish(x, WORLD, 1); })), m2 = mat.clone(); m2.onBeforeCompile = mat.onBeforeCompile; m2.customProgramCacheKey = () => 'dg-lantern'; m2.side = DoubleSide;
  const ribs = new Mesh(g, m2); ribs.castShadow = ribs.receiveShadow = true; G.add(ribs);
  const lm = new MeshStandardMaterial({ map: lattice(), alphaTest: 0.5, side: DoubleSide, roughness: 0.95 }); litPatch(lm, U, 'lantern', 0.9);
  const w = new Mesh(merge(lat), lm); w.castShadow = true; G.add(w);
  return G;
}

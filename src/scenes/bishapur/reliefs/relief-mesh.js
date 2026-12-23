// From a relief's data module to a mesh in its panel: unpacks the grey picture (slopes across, slopes up, open sky, height, one under
// another), draws the face at 16 mm a point near by and 9 cm from afar. Used by gorge/relief-2.js; made for the other reliefs to share.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group, DataTexture, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, Texture, LinearSRGBColorSpace } from 'three';
import { reliefMat } from './relief-material.js';

export const meta = {
  id: 'bishapur/relief-mesh', name: { fa: 'رویهٔ تراشیدهٔ نقش‌برجسته', en: 'Carved face of a relief' }, kind: 'building-part', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/sculpt/build.py',
  size: { w: 12.46, d: 0.65, h: 4.52 }, sources: ['places/bishapur/NOTES.md#relief-ii'], budget: { tris: 440000 },
};
const picture = async (url) => { const im = new Image(); im.src = url; await im.decode(); return im; };
export async function unpack(D, pause = () => {}) {
  const [w, h] = D.size, im = await picture(D.map), c = document.createElement('canvas'); c.width = w; c.height = h * 4; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const px = new Uint8Array(w * h * 4), H = new Uint8Array(w * h);
  for (let k = 0; k < 4; k++) { const q = g.getImageData(0, h * k, w, h).data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = q[(j * w + i) * 4]; if (k < 3) px[((h - 1 - j) * w + i) * 4 + k] = v; else H[(h - 1 - j) * w + i] = v; } await pause(); }
  for (let i = 0; i < w * h; i++) px[i * 4 + 3] = 255; c.width = c.height = 1;
  const form = new DataTexture(px, w, h, RGBAFormat); form.magFilter = LinearFilter; form.minFilter = LinearMipmapLinearFilter; form.generateMipmaps = true; form.anisotropy = 8; form.needsUpdate = true;
  let tint = null; if (D.tint) { tint = new Texture(await picture(D.tint)); tint.colorSpace = LinearSRGBColorSpace; tint.anisotropy = 4; tint.needsUpdate = true; }
  const height = (u, v) => { const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5)), y = Math.min(h - 1.001, Math.max(0, v * h - 0.5)), i = x | 0, j = y | 0, a = x - i, b = y - j, o = j * w + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + w] * (1 - a) + H[o + w + 1] * a) * b) / 255 * 0.7 - 0.3; };
  return { form, tint, height, w, h };
}
// turn(a): on a hollow panel the way to the right at the share a of its width (else T holds everywhere)
// place(u, v, d): the world point u metres from the left as one looks, v up, d out; T, N as in relief-material.js
export function carved(D, { w, h, place, T, N, detail, noise, whole, name, turn }) {
  const G = new Group(), mat = reliefMat(D, detail, noise, T, N, whole, !!turn);
  const grid = (step) => {
    const nu = Math.round(w / step), nv = Math.round(h / step), P = new Float32Array((nu + 1) * (nv + 1) * 3), U = new Float32Array((nu + 1) * (nv + 1) * 2), M = new Float32Array(U.length), Q = new Float32Array(P.length), I = new Uint32Array(nu * nv * 6), W = turn ? new Float32Array(U.length) : null, Z = turn ? new Float32Array(U.length / 2) : null; let o = 0, k = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, o++) { const a = i / nu, b = j / nv, edge = i === 0 || j === 0 || i === nu || j === nv; P.set(place(a * w, b * h, edge ? 0 : D.height(a, b)), o * 3); if (turn) { W.set(turn(a), o * 2); Z[o] = edge ? 0 : D.height(a, b); } U[o * 2] = a; U[o * 2 + 1] = b; M[o * 2] = a * w; M[o * 2 + 1] = b * h; }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; }
    // the slope of the face itself, point by point: the material softens its grain on steep sides by it
    { const n = nu + 1, d = (o, c) => P[o * 3 + c]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const l = j * n + Math.max(0, i - 1), r = j * n + Math.min(nu, i + 1), b = Math.max(0, j - 1) * n + i, t = Math.min(nv, j + 1) * n + i, ax = d(r, 0) - d(l, 0), ay = d(r, 1) - d(l, 1), az = d(r, 2) - d(l, 2), bx = d(t, 0) - d(b, 0), by = d(t, 1) - d(b, 1), bz = d(t, 2) - d(b, 2), x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, q = Math.hypot(x, y, z) || 1; Q.set([x / q, y / q, z / q], (j * n + i) * 3); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('aM', new Float32BufferAttribute(M, 2)); if (turn) { g.setAttribute('aT', new Float32BufferAttribute(W, 2)); g.setAttribute('aD', new Float32BufferAttribute(Z, 1)); } g.setIndex(new Uint32BufferAttribute(I, 1)); const m = new Mesh(g, mat); m.receiveShadow = true; return m;
  };
  const near = grid(0.016), far = grid(0.09); near.name = name + '-face'; far.name = name + '-face-far'; near.castShadow = far.castShadow = true; G.add(near, far); const mid = place(w / 2, h / 2, 0); far.visible = false;
  G.userData = { mat, near(cam) { const d = Math.hypot(cam.position.x - mid[0], cam.position.y - mid[1], cam.position.z - mid[2]), n = d < (near.visible ? 34 : 30); near.visible = n; far.visible = !n; } }; return G;
}

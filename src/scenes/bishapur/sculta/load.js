// Unpacks mesh.js (made by convert.mjs from cols.sculta) into three.js geometries: the capitals and attic bases of
// the votive columns, each on the column's axis with its foot at y = 0 (sculta works Z-up; its glTF export is Y-up).
// mesh.js is imported lazily (await loadSculta() first). Normals are recomputed with the part's crease angle; the
// baked ambient occlusion becomes a grey vertex colour (multiplied by the stone's own colour in the material). No uvs:
// the stone material is laid on in world space from three sides.
import { BufferGeometry, BufferAttribute } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

let PARTS = null, TPARTS = null;
export async function loadSculta() { if (!PARTS) PARTS = { ...(await import('./mesh.js')).PARTS, ...(TPARTS || {}) }; return PARTS; }
// the temple's parts (temple-mesh.js, from temple.sculta) join the same table
export async function loadTempleSculta() { if (!TPARTS) { TPARTS = (await import('./temple-mesh.js')).PARTS; if (PARTS) Object.assign(PARTS, TPARTS); } return TPARTS; }
// the columns' capital and base before any damage (whole-mesh.js, from whole.sculta): the complete state only
export async function loadWhole() { const m = await import('./whole-mesh.js'); await loadSculta(); if (!PARTS.capW) Object.assign(PARTS, m.PARTS); return PARTS; }
export const hasWhole = () => !!PARTS?.capW;
// the king's statue (statue-mesh.js, from gen-statue.mjs): the complete state only
export async function loadStatue() { const m = await import('./statue-mesh.js'); await loadSculta(); if (!PARTS.statue) Object.assign(PARTS, m.PARTS); return PARTS; }
export const hasStatue = () => !!PARTS?.statue;

// the pack animals of the complete city (animals-mesh.js, from gen-animals.mjs)
export async function loadAnimals() { const m = await import('./animals-mesh.js'); await loadSculta(); if (!PARTS.donkey) Object.assign(PARTS, m.PARTS); return PARTS; }

function unvarint(s, n) {
  const b = atob(s), out = new Int32Array(n); let k = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length && k < n; i++) {
    const c = b.charCodeAt(i); v += (c & 127) * sh;
    if (c & 128) sh *= 128; else { out[k++] = v & 1 ? -(v + 1) / 2 : v / 2; v = 0; sh = 1; }
  }
  return out;
}

// o.aoMin: the darkest the AO goes, o.aoPow: its curve, o.tint: an rgb factor (the capitals' grey crust)
export function scultaGeometry(name, o = {}) {
  const P = (PARTS && PARTS[name]) || TPARTS[name], n = P.n, nt = P.tris * 3;
  const dq = unvarint(P.p, n * 3), da = unvarint(P.a, n), di = unvarint(P.i, nt);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(nt);
  const [lo0, lo1, lo2] = P.lo, [s0, s1, s2] = P.sz, aoMin = o.aoMin ?? 0.3, aoPow = o.aoPow ?? 1.2, tint = o.tint ?? [1, 1, 1];
  let qx = 0, qy = 0, qz = 0, a = 0;
  for (let i = 0; i < n; i++) {
    qx += dq[i * 3]; qy += dq[i * 3 + 1]; qz += dq[i * 3 + 2]; a += da[i];
    pos[i * 3] = lo0 + qx / 32767 * s0; pos[i * 3 + 1] = lo1 + qy / 32767 * s1; pos[i * 3 + 2] = lo2 + qz / 32767 * s2;
    const ao = aoMin + (1 - aoMin) * Math.pow(a / 255, aoPow); col[i * 3] = ao * tint[0]; col[i * 3 + 1] = ao * tint[1]; col[i * 3 + 2] = ao * tint[2];
  }
  let hw = 0;
  for (let t = 0; t < nt; t++) { const v = hw - di[t]; idx[t] = v; if (v === hw) hw++; }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(idx, 1));
  return toCreasedNormals(g, P.crease * Math.PI / 180);
}

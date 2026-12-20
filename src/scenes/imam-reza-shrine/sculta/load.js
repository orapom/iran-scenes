// Unpacks mesh.js (made by convert.mjs from hood.sculta) into three.js geometries in the iwan's frame. mesh.js is
// loaded lazily, only when the sculta iwan is shown (?sculta=0 never fetches it): call `await loadSculta()` first.
// sculta works Z-up with y the depth into the iwan; its glTF export is Y-up (x, height, -depth), so only the
// pishtaq's face (z = ZP) is added. Normals are recomputed with the part's crease angle (sharp cell edges, smooth
// vault); the baked ambient occlusion becomes a grey vertex colour; uvs:
//   'plane' – a painted atlas laid flat on the wall (x, height): x0, w, h
//   'box'   – a box projection (each vertex by its normal's main axis), `m` metres to one repeat, for the gilded net
import { BufferGeometry, BufferAttribute } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

let PARTS = null;
export async function loadSculta() { if (!PARTS) PARTS = (await import('./mesh.js')).PARTS; return PARTS; }

function unvarint(s, n) {
  const b = atob(s), out = new Int32Array(n); let k = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length && k < n; i++) {
    const c = b.charCodeAt(i); v += (c & 127) * sh;
    if (c & 128) sh *= 128; else { out[k++] = v & 1 ? -(v + 1) / 2 : v / 2; v = 0; sh = 1; }
  }
  return out;
}

export function scultaGeometry(name, zp, uvMode, o = {}) {
  const P = PARTS[name], n = P.n, nt = P.tris * 3;
  const dq = unvarint(P.p, n * 3), da = unvarint(P.a, n), di = unvarint(P.i, nt);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(nt);
  const [lo0, lo1, lo2] = P.lo, [s0, s1, s2] = P.sz, aoMin = o.aoMin ?? 0.15, aoPow = o.aoPow ?? 1.4, k = o.k ?? 1;
  let qx = 0, qy = 0, qz = 0, a = 0;
  for (let i = 0; i < n; i++) {
    qx += dq[i * 3]; qy += dq[i * 3 + 1]; qz += dq[i * 3 + 2]; a += da[i];
    pos[i * 3] = lo0 + qx / 32767 * s0; pos[i * 3 + 1] = lo1 + qy / 32767 * s1; pos[i * 3 + 2] = lo2 + qz / 32767 * s2 + zp;
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = (aoMin + (1 - aoMin) * Math.pow(a / 255, aoPow)) * k;
  }
  let hw = 0;
  for (let t = 0; t < nt; t++) { const v = hw - di[t]; idx[t] = v; if (v === hw) hw++; }
  let g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(idx, 1));
  g = toCreasedNormals(g, P.crease * Math.PI / 180);
  const p = g.attributes.position, nr = g.attributes.normal, m = o.m ?? 3.4, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (uvMode === 'plane') { uv[i * 2] = (x - o.x0) / o.w; uv[i * 2 + 1] = y / o.h; continue; }
    const ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
    if (ax >= ay && ax >= az) { uv[i * 2] = z / m; uv[i * 2 + 1] = y / m; }
    else if (ay >= az) { uv[i * 2] = x / m; uv[i * 2 + 1] = z / m; }
    else { uv[i * 2] = x / m; uv[i * 2 + 1] = y / m; }
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}

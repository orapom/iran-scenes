// Unpacks column-mesh.js and hall-mesh.js (made by convert.mjs from column.sculta and hall.sculta) into three.js
// geometries. The glTF export is already Y-up (x, height, -y of the generators), so positions are used as they are.
// Normals are recomputed with each part's crease angle; the baked ambient occlusion becomes a grey vertex colour
// (aoMin..1, raised to aoPow); uvs:
//   'box'  – a box projection by the normal's main axis, `m` metres to one repeat (tiles, brick)
//   'cyl'  – round the y axis (u = angle / 2π * k, v = height / m), for the columns
import { BufferGeometry, BufferAttribute } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const PARTS = { ...(await import('./column-mesh.js')).PARTS, ...(await import('./hall-mesh.js')).PARTS,
  ...(await import('./muq-arm-mesh.js')).PARTS, ...(await import('./muq-niche-mesh.js')).PARTS, ...(await import('./muq-south-mesh.js')).PARTS, ...(await import('./muq-portal-mesh.js')).PARTS, ...(await import('./muq-mihrab-mesh.js')).PARTS };

function unvarint(s, n) {
  const b = atob(s), out = new Int32Array(n); let k = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length && k < n; i++) {
    const c = b.charCodeAt(i); v += (c & 127) * sh;
    if (c & 128) sh *= 128; else { out[k++] = v & 1 ? -(v + 1) / 2 : v / 2; v = 0; sh = 1; }
  }
  return out;
}

export function scultaGeometry(name, uvMode = 'box', o = {}) {
  const P = PARTS[name], n = P.n, nt = P.tris * 3;
  const dq = unvarint(P.p, n * 3), da = unvarint(P.a, n), di = unvarint(P.i, nt);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(nt);
  const [lo0, lo1, lo2] = P.lo, [s0, s1, s2] = P.sz, aoMin = o.aoMin ?? 0.2, aoPow = o.aoPow ?? 1.3;
  let qx = 0, qy = 0, qz = 0, a = 0;
  for (let i = 0; i < n; i++) {
    qx += dq[i * 3]; qy += dq[i * 3 + 1]; qz += dq[i * 3 + 2]; a += da[i];
    pos[i * 3] = lo0 + qx / 32767 * s0; pos[i * 3 + 1] = lo1 + qy / 32767 * s1; pos[i * 3 + 2] = lo2 + qz / 32767 * s2;
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = aoMin + (1 - aoMin) * Math.pow(a / 255, aoPow);
  }
  let hw = 0;
  for (let t = 0; t < nt; t++) { const v = hw - di[t]; idx[t] = v; if (v === hw) hw++; }
  let g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3));
  g.setIndex(new BufferAttribute(idx, 1));
  g = toCreasedNormals(g, P.crease * Math.PI / 180);
  const p = g.attributes.position, nr = g.attributes.normal, m = o.m ?? 1, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (uvMode === 'cyl') { uv[i * 2] = (Math.atan2(z, x) / (2 * Math.PI) + 0.5) * (o.k ?? 1); uv[i * 2 + 1] = y / m; continue; }
    const ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
    if (ax >= ay && ax >= az) { uv[i * 2] = z / m; uv[i * 2 + 1] = y / m; }
    else if (ay >= az) { uv[i * 2] = x / m; uv[i * 2 + 1] = z / m; }
    else { uv[i * 2] = x / m; uv[i * 2 + 1] = y / m; }
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}

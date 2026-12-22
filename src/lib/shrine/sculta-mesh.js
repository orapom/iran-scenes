// Unpacks the modules that sculta/convert.mjs writes into three.js geometry: flat-shaded faces (hard edges stay hard),
// the baked ambient occlusion as a grey vertex colour, uvs in metres (x, y). The .glb of sculta is Y up already:
// a model made with z up and y the depth comes out as x, height, -depth, which is this library's iwan frame.
//   import { PARTS } from './sculta/hood-mesh.js';
//   const geo = scultaGeometry(PARTS.hood, { aoMin: 0.2, aoPow: 1.3 });
import { BufferGeometry, Float32BufferAttribute } from 'three';

const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export function scultaGeometry(P, o = {}) {
  const q = new Uint16Array(bytes(P.p)), ix = P.n < 65536 ? new Uint16Array(bytes(P.i)) : new Uint32Array(bytes(P.i)), ao = new Uint8Array(bytes(P.a)), n = ix.length;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), lo = o.aoMin ?? 0.2, pw = o.aoPow ?? 1.3;
  for (let k = 0; k < n; k++) {
    const i = ix[k], c = lo + (1 - lo) * Math.pow(ao[i] / 255, pw);
    for (let a = 0; a < 3; a++) { pos[k * 3 + a] = P.lo[a] + q[i * 3 + a] / 65535 * P.sz[a]; col[k * 3 + a] = c; }
    uv[k * 2] = pos[k * 3]; uv[k * 2 + 1] = pos[k * 3 + 1];
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

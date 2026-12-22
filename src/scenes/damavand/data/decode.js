// Unpacks the elevation grids (dem.js) and the lines (lines.js): zigzag varints in base64.
function varints(b64) {
  const s = atob(b64), n = s.length, out = new Int32Array(n); let k = 0, v = 0, sh = 0;
  for (let i = 0; i < n; i++) { const b = s.charCodeAt(i); v |= (b & 127) << sh; if (b & 128) sh += 7; else { out[k++] = (v >>> 1) ^ -(v & 1); v = 0; sh = 0; } }
  return out.subarray(0, k);
}
// a grid's heights in metres (Float32Array, row by row): each cell was stored as its difference from left + above - above left
export function grid({ nx, nz, b64 }) {
  const r = varints(b64), h = new Float32Array(nx * nz); let k = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) h[k] = r[k] + (i && j ? h[k - 1] + h[k - nx] - h[k - nx - 1] : i ? h[k - 1] : j ? h[k - nx] : 0);
  for (k = 0; k < h.length; k++) h[k] /= 4;
  return h;
}
// a line's points, `dim` numbers each, scaled
export function line(b64, dim, scale) {
  const d = varints(b64), n = d.length / dim, P = new Float32Array(d.length), a = new Int32Array(dim);
  for (let i = 0, k = 0; i < n; i++) for (let q = 0; q < dim; q++, k++) { a[q] += d[k]; P[k] = a[q] * scale[q]; }
  return P;
}

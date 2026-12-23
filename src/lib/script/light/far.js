// What a band shows until its letters have come: its own small far picture (bake/far.mjs, a few KB that ship with the scene) laid out in the band's colours, on the frame and pad it will have.
//   farSheet(pic, o, { W, H, rim, part })  -> a DataTexture for uv 0..1 of the whole panel; the colours are mixed as look.js mixes them, so that the sharp band takes over without a flash
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { core } from './core.js';
let C = null; const OPEN = new WeakMap(), at = (c) => new Color(c?.color ?? c);
export const fits = (pic, w, h) => !!pic && Math.abs(pic.w / pic.h / (w / h) - 1) < 0.07;      // the same stretch of text, not another file's
export function farSheet(pic, o, { W, H, rim, part }) {
  let v = OPEN.get(pic); if (!v) { C ||= core(); OPEN.set(pic, v = C.grey(pic)); }
  const cut = o.look === 'carved' || o.look === 'raised', p0 = part?.[0] ?? 0, p1 = part?.[1] ?? 1, w = W - 2 * rim, h = H - 2 * rim, k = pic.ny / h, nx = Math.min(4096, Math.max(4, Math.round(W * k))), ny = Math.max(4, Math.round(H * k)), D = new Uint8Array(nx * ny * 4);
  const G = at(o.ground ?? (cut ? '#cfc6b4' : '#1d2560')), I = at(o.ink ?? '#f3efe2'), E = o.edge ? at(o.edge[0]) : null, F = o.frame ?? [], q = new Color(), c = new Color(), deep = o.deep, back = [];
  if (!cut) {      // the layers behind the letters by their mean; an old glaze's two tones and its sunken layers as look.js has them on the average
    if (deep?.tones) G.lerp(at(deep.tones[0]).lerp(at(deep.tones[1]), 0.3), deep.share ?? 0);
for (const [p, col] of Object.entries(o.under ?? {})) if (pic.mean?.[p]) back.push([at(col), pic.mean[p]]);
  }
  const cs = F.map(([, col]) => at(col)), share = o.look === 'carved' ? 0.4 * (o.shade ?? 0.5) * 2 : 0.12;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i + 0.5) / nx * W, y = (j + 0.5) / ny * H, u = p0 + (x - rim) / w * (p1 - p0), t = (y - rim) / h; let a = 0;
    if (u > 0 && u < 1 && t > 0 && t < 1) { const fx = Math.max(0, u * pic.nx - 0.5), fy = Math.max(0, t * pic.ny - 0.5), i0 = Math.floor(fx), j0 = Math.floor(fy), i1 = Math.min(pic.nx - 1, i0 + 1), j1 = Math.min(pic.ny - 1, j0 + 1), g = fx - i0, b = fy - j0; a = ((v[j0 * pic.nx + i0] * (1 - g) + v[j0 * pic.nx + i1] * g) * (1 - b) + (v[j1 * pic.nx + i0] * (1 - g) + v[j1 * pic.nx + i1] * g) * b) / 7; }
    q.copy(G); for (const [col, m] of back) { const f = Math.min(8.999, Math.max(0, t * 10 - 0.5)), n = Math.floor(f); if (t > 0 && t < 1) q.lerp(col, (m[n] * (1 - f + n) + m[n + 1] * (f - n)) * (1 - 0.55 * (deep?.sink ?? 0))); } if (cut) { if (o.ink) q.lerp(I, a * (o.ink.share ?? 1)); q.multiplyScalar(1 - share * a); } else { if (E) q.lerp(E, Math.min(1, a * 1.12)); q.lerp(I, a); }
    let e = Math.min(x, W - x, y, H - y), d = 0; const px = H / ny; for (let n = 0; n < F.length; n++) { d += F[n][0]; const s = Math.min(1, Math.max(0, (d - e) / px + 0.5)) - Math.min(1, Math.max(0, (d - F[n][0] - e) / px + 0.5)); if (s > 0) q.lerp(cs[n], s); }
    c.copy(q).convertLinearToSRGB(); const z = ((ny - 1 - j) * nx + i) * 4; D[z] = c.r * 255 + 0.5; D[z + 1] = c.g * 255 + 0.5; D[z + 2] = c.b * 255 + 0.5; D[z + 3] = 255;
  }
  const t = new DataTexture(D, nx, ny); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// From afar: one sheet a bay, painted from the very same layout (3 cm a pixel), so that a wall keeps its stones when one walks away. Alpha holds the stains, which the near level reads too.
import { BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';
import { FRAG, STRIDE } from './body.js';
import { BAY, cl, hash, mix, sm, wave } from './layout.js';
export const CELL = 1 / 32, TILE = BAY / CELL, ACROSS = 32;

export function farMap(bays, high) { const w = TILE * Math.min(ACROSS, bays), h = Math.ceil(high / CELL) + 4, rows = Math.ceil(bays / ACROSS), d = new Uint8Array(w * h * rows * 4); for (let i = 0; i < d.length; i += 4) { d[i] = 150; d[i + 1] = 130; d[i + 2] = 104; }
  const t = new DataTexture(d, w, h * rows, RGBAFormat, UnsignedByteType); t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.onUpdate = () => { t.userData.sent = true; }; t.needsUpdate = true;   // (sent at once: a wall not painted yet stands there in its mean colour, not black)
  return { tex: t, w, h, rows }; }
export const farAt = (m, face, bay, low) => [Math.floor(bay / ACROSS) * ACROSS * face.bay, low - Math.floor(bay / ACROSS) * m.h * CELL, TILE / (m.w * face.bay), 1 / (m.h * m.rows * CELL)];   // s0, y0, 1/width, 1/height in metres

// where the water comes from: the low places of the top, now and then; it runs down, wavers and dries up. And the damp, dusty foot.
export function stains(face, kind) {
  const src = []; for (let i = -1; i <= face.len / 0.8 + 1; i++) { if (hash(face.seed, i, 61) > kind.streak) continue; let s = (i + hash(face.seed, i, 62)) * 0.8, best = face.top(s); for (let d = -0.4; d <= 0.4; d += 0.1) { const t = face.top(s + d); if (t < best - 0.02) { best = t; s += d; break; } } src.push([s, best, 0.03 + 0.13 * hash(face.seed, i, 63) ** 2, 0.4 + 2.2 * hash(face.seed, i, 64), 0.25 + 0.6 * hash(face.seed, i, 65)]); }
  for (const p of face.water || []) src.push(p);
  return (s, y) => { let v = 0; for (const [a, t, w, l, k] of src) { if (Math.abs(s - a) > 0.7 || y > t) continue; const d = t - y, c = a + 0.05 * wave(face.seed + 71, d * 1.3, a), e = Math.abs(s - c) / (w * (1 + 0.5 * d / l) * (0.7 + 0.5 * hash(Math.floor(s * 40), 3))); v = Math.max(v, k * cl(1.3 - e) * cl(1.25 - d / l)); }
    const f = y - face.foot(s), q = kind.foot * (0.6 + 0.8 * wave(face.seed + 72, s * 1.1)); return Math.min(1, Math.max(v, 0.85 * sm(q, 0, f) + 0.25 * sm(1.1, 0.2, f), 0.45 * cl(wave(face.seed + 73, s / 1.6, y / 1.2, 4) * 2 - 0.35))); };
}
export function* paint(m, face, kind, bay, list, count, stain) {
  const N = 2, w = TILE * N, h = m.h * N, buf = new Float32Array(w * h * 3), d = m.tex.image.data, c0 = bay * face.bay, col = kind.bed.col, e = CELL / N, f = face.bay / w;
  for (let j = 0; j < h; j += 2) { if (!(j & 7)) yield; for (let i = 0; i < w; i += 2) { const s = c0 + i * f, y = face.low + j * e, c = col(s, y), dark = mix(0.42, 1.05, kind.bed.flush ? kind.bed.flush(s, y) : 0); for (let k = 0; k < 4; k++) { const o = ((j + (k >> 1)) * w + i + (k & 1)) * 3; buf[o] = c[0] * dark; buf[o + 1] = c[1] * dark; buf[o + 2] = c[2] * dark; } } }
  for (let b = 0; b < count; b++) {
    if (!(b & 31)) yield;
    const a = b * STRIDE, x = list[a + 30], y = list[a + 31]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let k = 7; k < 23; k += 2) { x0 = Math.min(x0, list[a + k]); x1 = Math.max(x1, list[a + k]); y0 = Math.min(y0, list[a + k + 1]); y1 = Math.max(y1, list[a + k + 1]); }
    for (let j = Math.max(0, Math.ceil((y + y0 - face.low) / e)); j < Math.min(h, (y + y1 - face.low) / e); j++) for (let i = Math.max(0, Math.ceil((x + x0 - c0) / f)); i < Math.min(w, (x + x1 - c0) / f); i++) {
      const px = c0 + i * f - x, py = face.low + j * e - y; let inside = true; for (let k = 0, l = 14; k < 16 && inside; l = k, k += 2) { const ax = list[a + 7 + l], ay = list[a + 8 + l]; if ((list[a + 7 + k] - ax) * (py - ay) - (list[a + 8 + k] - ay) * (px - ax) < 0) inside = false; }
      if (!inside) continue; const o = (j * w + i) * 3, s = mix(0.68, 1.0, cl((py - y0) / (y1 - y0) * 3)); buf[o] = list[a + 33] * s; buf[o + 1] = list[a + 34] * s; buf[o + 2] = list[a + 35] * s;
    }
  }
  if (kind.coats.length) for (let j = 0; j < h; j += 2) { if (!(j & 7)) yield; for (let i = 0; i < w; i += 2) { const s = c0 + (i + 0.5) * f, y = face.low + (j + 0.5) * e; for (const c of kind.coats) { const v = c.inside(s, y), q = v > 0 ? c.col(s, y) : null; if (v > -0.03) for (let k = 0; k < 4; k++) { const o = ((j + (k >> 1)) * w + i + (k & 1)) * 3; for (let b = 0; b < 3; b++) buf[o + b] = q ? q[b] : buf[o + b] * 0.6; } } } }
  const X = bay % ACROSS * TILE, Y = Math.floor(bay / ACROSS) * m.h;
  for (let j = 0; j < m.h; j++) { if (!(j & 7)) yield; for (let i = 0; i < TILE; i++) { const o = ((Y + j) * m.w + X + i) * 4; for (let k = 0; k < 3; k++) { let v = 0; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) v += buf[((j * N + b) * w + i * N + a) * 3 + k]; d[o + k] = Math.min(255, v / N / N * 255); } d[o + 3] = 255 * stain(c0 + i * f * N, face.low + j * CELL); } }
  if (m.tex.userData.sent) for (let j = 0; j < m.h; j++) m.tex.addUpdateRange(((Y + j) * m.w + X) * 4, TILE * 4);   // only this bay's tile goes to the graphics card
  m.tex.needsUpdate = true;
}
// one mesh a face; the indices of a bay lie together, so that it can be taken out while its stones stand there: bay.from, bay.count
export function farSheet(face, m, bays) {
  const P = [], Q = [], U = [], I = []; for (const B of bays) { const { a: s0, b: s1, at } = B, from = I.length;
  const n = Math.max(1, Math.round((s1 - s0) / 0.25)), v = P.length / 3; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, [x, z, a, b] = face.at(s); for (const y of [face.low, face.top(s) - 0.02]) { P.push(x, y, z); Q.push(a, 0, b); U.push((s - at[0]) * at[2], (y - at[1]) * at[3]); } if (i) { const k = v + i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } }
  if (face.wide) { const b0 = P.length / 3; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, [x, z, a, b] = face.at(s), y = face.top(s) - 0.02; for (const d of [0, face.wide]) { P.push(x - a * d, y, z - b * d); Q.push(0, 1, 0); U.push((s - at[0]) * at[2], (y - 0.3 - d * 0.6 - at[1]) * at[3]); } if (i) { const k = b0 + i * 2; I.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); } } }
  B.from = from; B.idx = I.slice(from); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
export function farMaterial(st, map) {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0, map });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, st.uniforms); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG}`)
    .replace('#include <map_fragment>', 'vec4 far = texture2D(map, vMapUv); diffuseColor.rgb = mix(far.rgb, uDirt, far.a * uDamp * 0.75) * 0.92; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), diffuseColor.rgb, uGrey) + uSheen * 0.8;'); };
  m.customProgramCacheKey = () => 'wall-far'; return m;
}

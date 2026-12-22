// The round paved apron at the tower's foot, 29.6 m across: courses of buff paving bricks next to the plinth, cobbles outside them, a
// low stone kerb (photos o03, o08, c06; measured on the satellite view).
import { Mesh, BufferGeometry, Float32BufferAttribute, Group, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { landMaterial, tex } from './shade.js';

export const meta = {
  id: 'radkan-tower/apron', name: { fa: 'سکوی گرد سنگ‌فرش', en: 'Round paved apron' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 29.6, d: 29.6, h: 0.1 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos o03, o08, c06'], budget: { tris: 3200 },
};
const R0 = 5.9, R1 = 9.5, R2 = 14.62, R3 = 14.8, TILE = 2.4;
function paving(cobble) { // a tile of paving: bricks 0.24 x 0.12 in courses, or cobbles
  const S = 512, r = rng(cobble ? 5 : 6), h = new Float32Array(S * S), c = new Uint8Array(S * S * 4), N = new Uint8Array(S * S * 4), px = S / TILE;
  for (let i = 0; i < S * S; i++) { const n = r(), v = cobble ? 122 : 128; h[i] = 0.1 + n * 0.12; c[i * 4] = v * (0.94 + n * 0.12) * 1.05; c[i * 4 + 1] = v * (0.94 + n * 0.12) * 0.95; c[i * 4 + 2] = v * (0.94 + n * 0.12) * 0.8; c[i * 4 + 3] = 255; }
  const put = (x, y, z, v, w) => { const i = ((y | 0) & (S - 1)) * S + ((x | 0) & (S - 1)); if (z < h[i]) return; h[i] = z; const k = v * (0.95 + r() * 0.1); c[i * 4] = Math.min(255, k * (1.05 + w)); c[i * 4 + 1] = Math.min(255, k * 0.94); c[i * 4 + 2] = Math.min(255, k * (0.8 - w)); };
  if (cobble) for (let j = 0; j < 42; j++) for (let i = 0; i < 36; i++) { const x0 = (i + (j & 1) * 0.5 + (r() - 0.5) * 0.8) * S / 36, y0 = (j + (r() - 0.5) * 0.7) * S / 42, a = (0.024 + r() * 0.02) * px, b = (0.02 + r() * 0.013) * px, t = r() * 3, C = Math.cos(t), Q = Math.sin(t), v = 138 + r() * 66, w = (r() - 0.6) * 0.1; for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot((x * C + y * Q) / a, (y * C - x * Q) / b); if (d < 1) put(x0 + x, y0 + y, 0.3 + 0.45 * Math.sqrt(1 - d * d), v * (0.7 + 0.35 * (1 - d * d)), w); } }
  else for (let j = 0; j < 20; j++) for (let i = 0; i < 10; i++) { const x0 = (i + (j & 1) * 0.5) * S / 10, y0 = j * S / 20, w = S / 10 - 3, q = S / 20 - 3, v = 150 + r() * 46, k = (r() - 0.5) * 0.1, up = 0.75 + r() * 0.2, tx = (r() - 0.5) * 0.12, ty = (r() - 0.5) * 0.12; for (let y = 0; y < q; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, q - 1 - y); put(x0 + x, y0 + y, (up + tx * (x / w - 0.5) + ty * (y / q - 0.5)) * Math.min(1, 0.55 + e * 0.25), v * (0.78 + 0.22 * Math.min(1, e / 3)), k); } }
  const s = 0.012 * px / 2; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, nx = (h[y * S + ((x - 1) & (S - 1))] - h[y * S + ((x + 1) & (S - 1))]) * s * 2, ny = (h[((y - 1) & (S - 1)) * S + x] - h[((y + 1) & (S - 1)) * S + x]) * s * 2, l = 127 / Math.sqrt(nx * nx + ny * ny + 1); N[i * 4] = 128 + nx * l; N[i * 4 + 1] = 128 + ny * l; N[i * 4 + 2] = 128 + l; N[i * 4 + 3] = 255; }
  return { map: tex(c, S, S, SRGBColorSpace), normalMap: tex(N, S, S) };
}
export function build() {
  const g = new Group(); g.name = 'apron';
  const ring = (r0, r1, y0, y1, n, rows) => { const p = [], u = [], q = [], id = [], turns = Math.round(2 * Math.PI * (r0 + r1) / 2 / TILE); for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, r = r0 + (r1 - r0) * j / rows; p.push(Math.sin(a) * r, y0 + (y1 - y0) * j / rows, -Math.cos(a) * r); u.push(i / n * turns, r / TILE); q.push(0, 1, 0); if (i < n && j < rows) { const k = j * (n + 1) + i; id.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } }
    const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setAttribute('normal', new Float32BufferAttribute(q, 3)); b.setAttribute('uv', new Float32BufferAttribute(u, 2)); b.setIndex(id); return b; };
  const mat = (cob) => landMaterial({ key: 'apron', std: true, wrap: 0.055, color: '{ vec4 n = texture2D(uNoise, vP.xz * 0.043), f = texture2D(uNoise, vP.xz * 0.31); diffuseColor.rgb *= 0.74 + 0.34 * n.g + 0.24 * f.b; float dust = smoothstep(0.5, 0.75, n.r * 0.6 + f.g * 0.45); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.33, 0.265, 0.19), dust * 0.55); }' }, { ...paving(cob), roughness: 0.84 });
  const flat = (geo, m, name) => { const o = new Mesh(geo, m); o.name = name; o.receiveShadow = true; o.matrixAutoUpdate = false; g.add(o); return o; };
  const A = mat(false), C = mat(true);
  flat(ring(R0, R1, 0.012, 0.014, 180, 2), A, 'paving'); flat(ring(R1, R2, 0.014, 0.016, 180, 3), C, 'cobbles');
  const K = ring(R2, R3, 0.05, 0.05, 180, 1); flat(K, A, 'kerb');
  // the kerb's two upright edges
  for (const [r, s] of [[R2, -1], [R3, 1]]) { const p = [], q = [], u = [], id = []; for (let i = 0; i <= 180; i++) { const a = i / 90 * Math.PI, x = Math.sin(a), z = -Math.cos(a); for (const y of [-0.02, 0.05]) { p.push(x * r, y, z * r); q.push(x * s, 0, z * s); u.push(i * 0.2, y); } if (i < 180) { const k = i * 2; id.push(...(s > 0 ? [k, k + 1, k + 2, k + 1, k + 3, k + 2] : [k, k + 2, k + 1, k + 1, k + 2, k + 3])); } } const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setAttribute('normal', new Float32BufferAttribute(q, 3)); b.setAttribute('uv', new Float32BufferAttribute(u, 2)); b.setIndex(id); flat(b, A, 'kerb edge'); }
  return g;
}

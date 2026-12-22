// The patch of broken ground the bronze boots stand on (boots-statue-018, 027, 029): a bare, stained screed, with the
// asphalt round it ending in a ragged edge a few centimetres high. Metres, in the statue's own frame.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, DataTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { noise2 } from '../../tex.js';
import { Soup } from './white-palace/geo.js';
import { materials } from './white-palace/stone.js';
import { XC } from './white-palace/plan.js';

const n = noise2(31, 64), n8 = noise2(32, 8), n32 = noise2(33, 32), N = 120, EDGE = 0.034, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the broken edge: a rough four-sided patch, 2.1 m along the toes, 2.2 m across
const edge = (i) => { const a = (i % N) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / (Math.abs(c / 1.02) ** 5 + Math.abs(s / 1.10) ** 5) ** (1 / 5), r = k * (1 + 0.10 * (n8(i % N / N * 8, 2.5) - 0.5)) + 0.07 * (n32(i % N / N * 32, 5.5) - 0.5) + 0.035 * (n(i % N / N * 64, 8.5) - 0.5); return [0.24 + c * r, s * r, c, s]; };
export function ground() {
  const W = 512, D = new Uint8Array(W * W * 4), R = 1.35, E = Array.from({ length: N }, (_, i) => { const e = edge(i); return Math.hypot(e[0] - 0.24, e[1]); });
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const X = (x / W * 2 - 1) * R, Z = (y / W * 2 - 1) * R, i = Math.atan2(Z, X) / (Math.PI * 2) * N, r = E[((Math.floor(i) % N) + N) % N], in_ = r - Math.hypot(X, Z);
    const g = n(x * 0.5, y * 0.5), f = n(x * 0.013 + 3, y * 0.013 + 9), m = n(x * 0.05 + 20, y * 0.05), t = (0.86 + 0.26 * (g - 0.5) + 0.14 * (m - 0.5)) * (0.5 + 0.5 * ss(-0.01, 0.10, in_)), rust = ss(0.45, 0.8, f) * 0.45, c = [158 - 8 * rust, 153 - 26 * rust, 144 - 48 * rust], moss = ss(0.60, 0.8, n(i * 0.33 + 40, 3.3)) * (1 - ss(0.0, 0.05, in_)) * 0.8;
    D.set([...c.map((v, k) => Math.min(255, v * t * (1 - moss) + [92, 100, 58][k] * moss)), 255], (y * W + x) * 4); }
  const tex = new DataTexture(D, W, W); tex.colorSpace = SRGBColorSpace; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  const P = [0.24, 0.004, 0], T = [0.5, 0.5], I = []; for (let i = 0; i < N; i++) { const e = edge(i); P.push(e[0], 0.004, e[1]); T.push((e[0] - 0.24) / R / 2 + 0.5, e[1] / R / 2 + 0.5); I.push(0, 1 + (i + 1) % N, 1 + i); }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('normal', new Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); G.setAttribute('uv', new Float32BufferAttribute(T, 2)); G.setIndex(I);
  const pad = new Mesh(G, new MeshStandardMaterial({ map: tex, emissiveMap: tex, roughness: 0.9 })); pad.name = 'boots-pad'; pad.receiveShadow = true;
  return pad;
}
// the asphalt rising to its broken edge, in the building's frame so that its grain runs on from the forecourt's; at(x, z) -> building [x, z]
export function lip(at, y) {
  const S = new Soup(); const p = (i, d, h) => { const e = edge(i), [x, z] = at(e[0] + e[2] * d, e[1] + e[3] * d); return [x, y + h, z]; }, uv = (a) => [a[0], a[2]];
  const H = (i) => EDGE * (0.35 + 0.9 * n32(i % N / N * 32, 14.5));
  for (let i = 0; i < N; i++) for (const [d0, h0, d1, h1] of [[0, 0, 0.012, 1], [0.012, 1, 0.13, 0.75], [0.13, 0.75, 0.42, -0.06]]) { const a = p(i, d0, h0 * H(i)), b = p(i + 1, d0, h0 * H(i + 1)), c = p(i + 1, d1, h1 * H(i + 1)), d = p(i, d1, h1 * H(i)); S.wash = 0.7 * Math.exp(-Math.max(0, a[0] - XC - 6) / 13);   /* as the forecourt's */ S.ao = h0 ? 1 : 0.45; S.quad(a, b, c, d, [a, b, c, d].map(uv)); }
  const m = S.mesh(materials().asphalt, 'boots-asphalt-edge'); m.castShadow = true; return m;
}

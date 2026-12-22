// A tree for a kilometre away: two crossed cards with a tree drawn by rule, bare twigs in winter, a leafy crown from April.
import { CanvasTexture, SRGBColorSpace, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { landMaterial } from './shade.js';
import { now } from './season.js';

export function cardGeometry() {
  const P = [], U = [], N = [], I = [];
  for (const a of [0.3, 1.87]) for (const s of [0, 1]) { const q = P.length / 3, c = Math.cos(a) * 0.36, d = Math.sin(a) * 0.36; P.push(-c, 0, -d, c, 0, d, c, 1, d, -c, 1, -d); const u0 = s * 0.5; if (s) { P.length -= 12; continue; } U.push(u0, 0, u0 + 0.5, 0, u0 + 0.5, 1, u0, 1); for (let k = 0; k < 4; k++) N.push(-d, 0.8, c); I.push(q, q + 1, q + 2, q, q + 2, q + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
export function cardMaterial() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(31);
  x.lineCap = 'round'; const twig = (a, b, t, l, w, n) => { const e = a + Math.cos(t) * l, f = b - Math.sin(t) * l; x.lineWidth = w; x.strokeStyle = `rgb(${88 + r() * 30},${74 + r() * 24},${60 + r() * 18})`; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); if (n) for (let i = 0; i < 3; i++) twig(a + (e - a) * (0.5 + 0.5 * r()), b + (f - b) * (0.5 + 0.5 * r()), t + (r() - 0.5) * 1.5, l * (0.6 + r() * 0.25), Math.max(1.5, w * 0.62), n - 1); };
  twig(128, 256, 1.57, 84, 9, 5);
  for (let i = 0; i < 620; i++) { const a = r() * 6.28, d = Math.sqrt(r()), px = 384 + Math.cos(a) * d * 98 * (0.8 + 0.2 * Math.sin(a * 5)), py = 118 + Math.sin(a) * d * 100, v = 110 + r() * 90 - (py - 118) * 0.35; x.fillStyle = `rgb(${v * 0.62},${v * 0.78},${v * 0.36})`; x.beginPath(); x.arc(px, py, 6 + r() * 8, 0, 7); x.fill(); } x.fillStyle = 'rgb(80,66,50)'; x.fillRect(379, 200, 10, 56);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return landMaterial({ key: 'card', wrap: 0.4, uniforms: { uLeafT: now.leaf, uGoldT: now.gold }, pars: 'uniform float uLeafT, uGoldT;', color: 'diffuseColor = vec4(diffuse, opacity) * texture2D(map, vMapUv + vec2(step(0.3, uLeafT) * 0.5, 0.0)); diffuseColor.rgb *= vec3(1.0) + uGoldT * step(0.3, uLeafT) * vec3(1.3, 0.35, -0.3);\n#ifdef USE_INSTANCING_COLOR\ndiffuseColor.rgb *= vColor;\n#endif' }, { map: t, alphaTest: 0.38, side: DoubleSide });
}

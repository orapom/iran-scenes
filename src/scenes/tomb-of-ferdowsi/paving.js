// The plaza's paving (s143, s134, r139, r034): long slabs of pale marble, crossed by zigzag bands of small beige river
// cobbles edged with thin marble strips, and round cobble medallions with twelve spokes in the slabs between them.
// The tile spans PLAZA_M metres. Walks further out use plain slabs (./tex.js, pavingTexture).
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter, MeshStandardMaterial, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { normalCanvas } from './tex.js';
import { shared } from './context.js';
import { LAMPS, TER, POND, STATUE } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/paving', name: { fa: 'سنگ‌فرش میدان', en: 'Plaza paving' }, kind: 'material', place: 'tomb-of-ferdowsi', made: 'code',
  sources: ['places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'],
};
export const PLAZA_M = 8;
function texture() {
  const S = 2048, M = PLAZA_M, P = S / M, r = rng(143), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  const wrap = (x0, x1, y0, y1, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x1 + ox < 0 || x0 + ox > S || y1 + oy < 0 || y0 + oy > S) continue; for (const g of [a, d]) { g.save(); g.translate(ox, oy); } fn(); a.restore(); d.restore(); } };
  a.fillStyle = '#a39d90'; a.fillRect(0, 0, S, S); d.fillStyle = 'rgb(0,0,110)'; d.fillRect(0, 0, S, S);
  // the slabs: 0.5 m rows, 0.8 to 1.6 m long
  for (let j = 0; j < 16; j++) { let x = R(0, 0.7); const x0 = x; while (x < x0 + M - 0.3) { const w = Math.min(R(0.8, 1.6), x0 + M - x), L = R(196, 222), t = r(), c = t < 0.16 ? [L + 4, L - 8, L - 20] : t < 0.34 ? [L - 12, L - 11, L - 12] : [L, L - 4, L - 13];
    const X = x * P, y = j * 0.5 * P, W = w * P; const v = [R(0, W), R(-14, 14), R(0.05, 0.2), R(0.8, 2)];
    wrap(X, X + W, y, y + P / 2, () => { a.fillStyle = `rgb(${c.map(Math.round)})`; a.fillRect(X + 1, y + 1, W - 2, P / 2 - 2); d.fillStyle = 'rgb(0,0,205)'; d.fillRect(X + 1.5, y + 1.5, W - 3, P / 2 - 3);
      a.strokeStyle = `rgba(120,114,106,${v[2]})`; a.lineWidth = v[3]; a.beginPath(); a.moveTo(X + v[0], y + 2); a.bezierCurveTo(X + v[0] + v[1], y + 40, X + v[0] - v[1], y + 80, X + v[0] + v[1] * 2, y + P / 2 - 2); a.stroke(); }); x += w; } }
  // the zigzag bands: a path of 2 m teeth, 1.05 m wide, one every 4 m; inside it cobbles, marble strips along its edges
  const zig = (y0, o) => { const L = []; for (let k = -1; k <= 5; k++) L.push([k * 2 * P, (y0 + (k % 2 ? 0.5 : -0.5) + o) * P]); return L; };
  const cob = (x, y, s) => { const L = R(140, 196), t = r(), c = t < 0.3 ? [L, L - 14, L - 30] : t < 0.45 ? [L + 6, L - 18, L - 28] : [L - 6, L - 10, L - 18]; const an = R(0, 3), rx = s * R(0.8, 1.15), ry = s * R(0.62, 0.95);
    wrap(x - s * 2, x + s * 2, y - s * 2, y + s * 2, () => { d.fillStyle = 'rgb(0,0,235)'; d.beginPath(); d.ellipse(x, y, rx, ry, an, 0, 6.3); d.fill(); a.fillStyle = `rgb(${c.map(Math.round)})`; a.beginPath(); a.ellipse(x, y, rx, ry, an, 0, 6.3); a.fill(); a.fillStyle = 'rgba(255,250,240,.16)'; a.beginPath(); a.ellipse(x - rx * 0.2, y - ry * 0.25, rx * 0.5, ry * 0.4, an, 0, 6.3); a.fill(); }); };
  for (const y0 of [1, 5]) {
    const A = zig(y0, -0.52), B = zig(y0, 0.52).reverse();
    for (const [g, st] of [[a, '#8d8371'], [d, 'rgb(0,0,60)']]) { g.fillStyle = st; g.beginPath(); for (const [x, y] of [...A, ...B]) g.lineTo(x, y); g.closePath(); g.fill(); }
    const yMid = (x) => { const u = x / (2 * P), k = Math.floor(u), f = u - k, ya = k % 2 ? 0.5 : -0.5; return (y0 + ya + (-2 * ya) * f) * P; };
    for (let x = 0; x < S; x += 0.088 * P) for (let v = -0.46; v < 0.47; v += 0.08) cob(x + R(-4, 4), yMid(Math.min(S - 1, x)) + v * P + R(-4, 4), 0.043 * P);
    for (const L of [A, B]) for (const [g, st, lw] of [[a, '#dcd7cb', 0.09 * P], [d, 'rgb(0,0,215)', 0.09 * P]]) { g.strokeStyle = st; g.lineWidth = lw; g.lineJoin = 'miter'; g.beginPath(); for (const [x, y] of L) g.lineTo(x, y); g.stroke(); }
  }
  // the medallions
  for (const [x, y] of [[2, 3.2], [6, 3.2], [0, 7.2], [4, 7.2]]) {
    const X = x * P, Y = y * P, Q = 0.66 * P;
    wrap(X - Q, X + Q, Y - Q, Y + Q, () => { for (const [g, st] of [[a, '#8d8371'], [d, 'rgb(0,0,60)']]) { g.fillStyle = st; g.beginPath(); g.arc(X, Y, Q, 0, 6.3); g.fill(); } });
    for (let q = 0.05; q < 0.63; q += 0.075) { const n = Math.max(1, Math.round(q * 6.28 / 0.078)); for (let k = 0; k < n; k++) cob(X + Math.cos(k / n * 6.283 + q * 5) * q * P, Y + Math.sin(k / n * 6.283 + q * 5) * q * P, 0.037 * P); }
    wrap(X - Q, X + Q, Y - Q, Y + Q, () => { for (const [g, st] of [[a, '#d8d2c4'], [d, 'rgb(0,0,220)']]) { g.strokeStyle = st; g.lineWidth = 0.045 * P; for (let k = 0; k < 6; k++) { const q = k * Math.PI / 6; g.beginPath(); g.moveTo(X - Math.cos(q) * Q, Y - Math.sin(q) * Q); g.lineTo(X + Math.cos(q) * Q, Y + Math.sin(q) * Q); g.stroke(); } g.beginPath(); g.arc(X, Y, Q, 0, 6.3); g.stroke(); } });
  }
  for (let k = 0; k < 200; k++) { const x = R(0, S), y = R(0, S), q = R(20, 150); a.fillStyle = `rgba(96,88,74,${R(0.015, 0.05)})`; wrap(x - q, x + q, y - q, y + q, () => { a.beginPath(); a.ellipse(x, y, q, q * 0.5, 0.4, 0, 6.3); a.fill(); }); }
  const T = (c, srgb) => { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.repeat.set(1 / M, 1 / M); if (srgb) t.colorSpace = SRGBColorSpace; return t; };
  return { map: T(ca, true), normalMap: T(normalCanvas(cd, 1.8)) };
}

// by night: a warm pool under every lamp standard, the glow of the floodlit tomb round the terrace, the statue's lamp
export function lampPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvec4 wq4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwq4 = instanceMatrix * wq4;\n#endif\nvWq = (modelMatrix * wq4).xyz;');
    const xs = LAMPS.map(([x, z]) => `l += exp(-(pow(vWq.x - ${x.toFixed(1)}, 2.0) + pow(vWq.z - ${z.toFixed(1)}, 2.0)) / 30.0);`).join(' ');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (uLamp > 0.01) {
          float l = 0.0; ${xs}
          float tomb = exp(-max(max(abs(vWq.x), abs(vWq.z)) - ${(TER.half + 3).toFixed(1)}, 0.0) / 9.0);
          float st = exp(-(pow(vWq.x - ${(STATUE.x - 1).toFixed(1)}, 2.0) + pow(vWq.z - ${STATUE.z.toFixed(1)}, 2.0)) / 60.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.6 * k).toFixed(3)} * (l * 0.9 + tomb * 0.5 + st * 0.3 + 0.05);
        }`);
  };
  m.customProgramCacheKey = () => 'tf-lamp-' + key;
  return m;
}
export function build(ctx) {
  const { U } = shared(ctx), t = texture();
  return lampPatch(new MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.78, metalness: 0, normalScale: new Vector2(0.6, 0.6) }), U, 'plaza');
}

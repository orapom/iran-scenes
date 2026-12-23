// Leaves for every plant here, drawn once on a canvas (no photographs): thirteen sprays in one picture, and the material that sways them,
// lets the sun through and lights them by the park's lamps.
import { CanvasTexture, SRGBColorSpace, MeshLambertMaterial, DoubleSide, LinearMipmapLinearFilter } from 'three';
import { patch, shared, U } from './light.js';
export const meta = {
  id: 'tang-e-tikab/foliage', name: { fa: 'برگ درختان و گیاهان', en: 'Foliage of the park' }, kind: 'material', place: 'tang-e-tikab', made: 'code', sources: ['places/tang-e-tikab/research.md#trees-in-the-photos'],
};
// cells of the picture, 4 across by 4 down: [column, row]
export const CELL = { pepper: [0, 0], euca: [1, 0], citrus: [2, 0], fine: [3, 0], grass: [0, 1], turf: [1, 1], twigs: [2, 1], cypress: [3, 1], frond: [0, 2], weed: [1, 2], sprig: [2, 2], bent: [3, 2], needles: [0, 3] };
export const uvOf = (cell, u, v) => { const [c, r] = CELL[cell]; return [(c + 0.02 + u * 0.96) / 4, 1 - (r + 1 - (0.02 + v * 0.96)) / 4]; };
let tex = null;
function picture(rng) {
  const S = 512, c = document.createElement('canvas'); c.width = S * 4; c.height = S * 4; const g = c.getContext('2d'), r = rng(515); g.lineCap = 'round';
  const leaf = (x, y, a, l, w, light, hue = 0) => { g.save(); g.translate(x, y); g.rotate(a); const L = Math.round(light); g.fillStyle = `rgb(${L + hue},${L + 4},${Math.round(L * 0.86)})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.35, -w, l, 0); g.quadraticCurveTo(l * 0.35, w, 0, 0); g.fill(); g.strokeStyle = `rgba(255,255,240,.16)`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };
  const stem = (P, w, k) => { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  const at = (name, f) => { const [a, b] = CELL[name]; g.save(); g.beginPath(); g.rect(a * S, b * S, S, S); g.clip(); g.translate(a * S, b * S); f(); g.restore(); };
  at('pepper', () => { for (let s = 0; s < 6; s++) { let x = 50 + s * 76 + r() * 34, y = 4 + r() * 210, d = (r() - 0.5) * 0.25; const l = 27, n = Math.min(5 + Math.floor(r() * 14), Math.floor((395 + r() * 60 - y) / l)), P = [[x, y]]; for (let i = 0; i < n; i++) { x += Math.sin(d) * l; y += Math.cos(d) * l; d += (r() - 0.5) * 0.12; if (y > S - 30) break; P.push([x, y]); const lt = 150 + r() * 95; for (const e of [-1, 1]) { const a = Math.PI / 2 + e * (0.62 + r() * 0.25), L = 50 + r() * 18; stem([[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 1.4, 'rgb(150,150,110)'); for (let q = 0.12; q < 1; q += 0.125) for (const f of [-1, 1]) leaf(x + Math.cos(a) * L * q, y + Math.sin(a) * L * q, a + f * 0.72, 19 * (1.05 - q * 0.35), 2.9, lt + r() * 20); } } stem(P, 2.4, 'rgb(120,110,80)'); } });
  at('euca', () => { for (let s = 0; s < 8; s++) { let x = S * 0.5 + (r() - 0.5) * 120, y = 14 + r() * 40, a = Math.PI / 2 + (s - 3.5) * 0.19; const P = [[x, y]]; for (let i = 0; i < 12; i++) { x += Math.cos(a) * 34; y += Math.sin(a) * 34; a += (Math.PI / 2 - a) * 0.12 + (r() - 0.5) * 0.2; P.push([x, y]); for (let q = 0; q < 2; q++) leaf(x, y, Math.PI / 2 + (r() - 0.5) * 1.5, 70 + r() * 36, 6.5, 145 + r() * 95, 6); } stem(P, 3, 'rgb(140,110,80)'); } });
  at('citrus', () => { for (let i = 0; i < 210; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 205; leaf(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, a + (r() - 0.5) * 1.9, 46 + r() * 22, 12, 105 + r() * 130 * (0.4 + 0.6 * (i / 210))); } });
  at('fine', () => { for (let s = 0; s < 15; s++) { let a = -Math.PI / 2 + (s - 7) * 0.19 + (r() - 0.5) * 0.12, x = 256 + (s - 7) * 7, y = 500; const P = [[x, y]]; for (let i = 0; i < 19; i++) { x += Math.cos(a) * 24; y += Math.sin(a) * 24; a += (r() - 0.5) * 0.16 + (s - 7) * 0.007; P.push([x, y]); if (i > 1) for (const e of [-1, 1]) leaf(x, y, a + e * (0.5 + r() * 0.5), 34 + r() * 14, 4, 140 + r() * 100); } stem(P, 2.4, 'rgb(125,110,85)'); } });
  at('grass', () => { for (let i = 0; i < 150; i++) { const x = 256 + (r() - 0.5) * 130, b = (x - 256) / 65 * 0.26 + (r() - 0.5) * 0.34, h = 250 + r() * 240, w = 1.8 + r() * 1.7, L = 120 + r() * 120; g.fillStyle = `rgb(${L + 10},${L + 8},${L * 0.72 | 0})`; const tx = x + b * h, ty = 508 - h, cx = x + b * h * 0.3, cy = 508 - h * 0.62; g.beginPath(); g.moveTo(x - w, 510); g.quadraticCurveTo(cx - w, cy, tx, ty); g.quadraticCurveTo(cx + w, cy, x + w, 510); g.fill(); if (r() < 0.2) { g.fillStyle = `rgb(215,205,150)`; g.beginPath(); g.ellipse(tx, ty + 8, 4, 18, b * 0.6, 0, 7); g.fill(); } } });
  // mown turf: blades of uneven height side by side over the whole width
  at('turf', () => { for (let i = 0; i < 230; i++) { const x = r() * S, h = (150 + r() * 330) * (0.55 + 0.45 * Math.sin(x / S * 3.14)), b = (r() - 0.5) * 0.8, w = 5 + r() * 4, L = 105 + r() * 130; g.fillStyle = `rgb(${L + 6},${L + 8},${L * 0.72 | 0})`; const tx = Math.max(4, Math.min(S - 4, x + b * h * 0.6)); g.beginPath(); g.moveTo(x - w, 512); g.quadraticCurveTo(x + b * 20 - w, 512 - h * 0.6, tx, 512 - h); g.quadraticCurveTo(x + b * 20 + w, 512 - h * 0.6, x + w, 512); g.fill(); } });
  at('twigs', () => { const go = (x, y, a, l, w, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, L = 130 + r() * 60; stem([[x, y], [(x + X) / 2 + (r() - 0.5) * 8, (y + Y) / 2], [X, Y]], w, `rgb(${L + 8},${L},${L - 14})`); if (n) for (let i = 0; i < 3; i++) go(X, Y, a + (r() - 0.5) * 1.25, l * (0.66 + r() * 0.2), w * 0.66, n - 1); }; for (let s = 0; s < 4; s++) go(256 + (s - 1.5) * 20, 505, -Math.PI / 2 + (s - 1.5) * 0.35, 120, 6, 4); });
  at('cypress', () => { for (let i = 0; i < 620; i++) { const y = 505 - r() * 480, w = 40 + 150 * Math.sin(Math.min(1, (510 - y) / 480 + 0.12) * 2.6), x = 256 + (r() - 0.5) * w * 2, a = -Math.PI / 2 + (x - 256) / 300 + (r() - 0.5) * 0.5; leaf(x, y, a, 34 + r() * 22, 5, 95 + r() * 125); } });
  // a light, feathery spray that fans out and hangs at its tips, every leaf ending where it will
  at('frond', () => { for (let s = 0; s < 9; s++) { let a = -Math.PI / 2 + (s - 4) * 0.30 + (r() - 0.5) * 0.2, x = 256 + (s - 4) * 5, y = 492; const P = [[x, y]], n = 9 + Math.floor(r() * 7), side = Math.sign(Math.cos(a)) || 1; for (let i = 0; i < n; i++) { x += Math.cos(a) * 25; y += Math.sin(a) * 25; a += side * (0.05 + 0.012 * i) + (r() - 0.5) * 0.16; if (x < 48 || x > 464 || y < 44 || y > 490) break; P.push([x, y]); if (i > 1) for (const e of [-1, 1]) { const b = a + e * (0.75 + r() * 0.4), L = (32 + r() * 22) * (1.1 - i / n * 0.4), lt = 145 + r() * 95; stem([[x, y], [x + Math.cos(b) * L, y + Math.sin(b) * L]], 1, 'rgb(150,150,112)'); for (let q = 0.15; q < 1; q += 0.16) for (const f of [-1, 1]) leaf(x + Math.cos(b) * L * q, y + Math.sin(b) * L * q, b + f * 0.75, 13 * (1.1 - q * 0.4), 2.3, lt + r() * 20); } } stem(P, 2, 'rgb(120,108,80)'); } });
  // a low weed seen from the side: ragged lobed leaves on short stalks
  at('weed', () => { for (let s = 0; s < 26; s++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.5, l = 90 + r() * 260 * (0.35 + 0.65 * Math.sin(-a)), x0 = 256 + (r() - 0.5) * 120, x = x0 + Math.cos(a) * l, y = 505 + Math.sin(a) * l, L = 95 + r() * 130; stem([[x0, 508], [(x0 + x) / 2, (508 + y) / 2 - 14], [x, y]], 2, 'rgb(118,126,80)'); for (let q = 0; q < 7; q++) { const t = 0.35 + q / 9.5, cx = x0 + (x - x0) * t, cy = 508 + (y - 508) * t, e = q % 2 ? 1 : -1; leaf(cx, cy, a + e * (0.7 + r() * 0.5), 38 + r() * 26, 9 + r() * 5, L + r() * 30); } leaf(x, y, a, 46, 13, L + 20); } });
  // small round-tipped leaves close along thin twigs: shrubs of the rock
  at('sprig', () => { for (let s = 0; s < 13; s++) { let a = -Math.PI / 2 + (s - 6) * 0.2 + (r() - 0.5) * 0.3, x = 256 + (s - 6) * 8, y = 505; const P = [[x, y]], n = 8 + Math.floor(r() * 8); for (let i = 0; i < n; i++) { x += Math.cos(a) * 26; y += Math.sin(a) * 26; a += (r() - 0.5) * 0.35; if (x < 30 || x > 482 || y < 34) break; P.push([x, y]); if (i > 1) for (let q = 0; q < 5; q++) leaf(x + (r() - 0.5) * 14, y + (r() - 0.5) * 14, a + (r() - 0.5) * 2.6, 20 + r() * 13, 6, 110 + r() * 120); } stem(P, 2.4, 'rgb(130,112,88)'); } });
  // a loose tussock: long thin blades bending outward, some dry
  at('bent', () => { for (let i = 0; i < 150; i++) { const k = (r() + r() - 1) * 1.05, x = 256 + k * 34 + (r() - 0.5) * 26, h = (230 + r() * 240) * (1 - 0.6 * Math.abs(k) ** 1.4), tx = Math.max(12, Math.min(500, x + k * 255 * (0.6 + r() * 0.4))), ty = 508 - h, w = 1.2 + r() * 1.3, L = 100 + r() * 130, dry = r() < 0.4 ? 26 : 0; g.fillStyle = `rgb(${L + 8 + dry},${L + 6 + dry * 0.7 | 0},${L * 0.78 | 0})`; g.beginPath(); g.moveTo(x - w, 510); g.quadraticCurveTo(x + k * 40 - w, 508 - h * 1.05, tx, ty); g.quadraticCurveTo(x + k * 40 + w, 508 - h * 1.05, x + w, 510); g.fill(); } });
  // tufts of long needles along forking twigs
  at('needles', () => { for (let s = 0; s < 9; s++) { let a = -Math.PI / 2 + (s - 4) * 0.33 + (r() - 0.5) * 0.2, x = 256 + (s - 4) * 6, y = 500; const P = [[x, y]], n = 9 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { x += Math.cos(a) * 27; y += Math.sin(a) * 27; a += (r() - 0.5) * 0.3 - Math.cos(a) * 0.03; if (x < 60 || x > 452 || y < 60) break; P.push([x, y]); if (i > 1) for (let q = 0; q < 15; q++) { const b = a + (r() - 0.5) * 2.1, L = 34 + r() * 26, t = 85 + r() * 140; stem([[x, y], [x + Math.cos(b) * L, y + Math.sin(b) * L]], 2.1, `rgb(${t},${t + 5},${t * 0.86 | 0})`); } } stem(P, 3, 'rgb(118,96,72)'); } });
  // bleed the leaf colour under the clear parts, so distant sizes keep no dark rims
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 165; d[i + 1] = 168; d[i + 2] = 140; d[i + 3] = 0; } else if (d[i + 3] < 255) { const k = d[i + 3] / 255; d[i] = d[i] * k + 165 * (1 - k); d[i + 1] = d[i + 1] * k + 168 * (1 - k); d[i + 2] = d[i + 2] * k + 140 * (1 - k); }
  const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; c2.getContext('2d').putImageData(im, 0, 0);
  const t = new CanvasTexture(c2); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter; t.premultiplyAlpha = false; return t;
}
const SETS = new WeakMap(), SHORT = new WeakMap();
// short: the turf round the visitor, which sinks into the ground at its edge
export function foliage(ctx, short = false) {
  shared(ctx); const K = short ? SHORT : SETS; let m = K.get(ctx); if (m) return m; tex ||= picture(ctx.rng);
  m = patch(new MeshLambertMaterial({ map: tex, alphaTest: 0.3, alphaToCoverage: true, side: DoubleSide, vertexColors: true, color: 0xffffff }), {
    key: short ? 'turf' : 'leaf', fine: true, vHead: 'attribute float aSway; uniform float uTime, uWind; varying float vS;',
    vert: `{ vec3 o = vec3(0.0);
      #ifdef USE_INSTANCING
        o = instanceMatrix[3].xyz;
      #endif
      float g = sin(uTime * 0.5 + o.x * 0.07 + o.z * 0.05) * 0.5 + 0.5; g = (0.25 + 0.75 * g * g) * uWind; float p = o.x * 1.7 + o.z * 2.3 + position.x * 1.3 + position.z * 1.1;
      transformed.xz += aSway * g * (vec2(0.10, 0.05) + 0.055 * vec2(sin(uTime * 1.9 + p), cos(uTime * 1.55 + p * 1.2)) + 0.018 * vec2(sin(uTime * 5.3 + p * 4.0), sin(uTime * 4.7 + p * 5.0))); vS = aSway;${short ? ' transformed.y *= smoothstep(9.3, 6.0, distance(o, cameraPosition));' : ''} }`,
    head: 'uniform vec3 uSunDir, uSunCol; varying float vS;',
    // the card's own side does not matter: the crown's normal lights it; the sun shines through from behind
    normal: '#ifdef DOUBLE_SIDED\n normal *= faceDirection; wn = inverseTransformDirection(normal, viewMatrix);\n#endif\n',
    light: '{ vec3 V = normalize(vWP - cameraPosition); float b = pow(max(dot(V, uSunDir), 0.0), 3.0) * 0.9 + 0.28; reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.05, 1.1, 0.6) * uSunCol * b * 0.2 * vColor.r; }',
  });
  K.set(ctx, m); return m;
}
export const build = foliage;

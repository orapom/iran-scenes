// The floor of the mosaic iwan in 270 (report II, plan IV and pp. 26-55): along its two sides and its front a band of mosaic that follows every pilaster and niche: before each pilaster a long narrow panel with
// heads, four to a panel, in each niche a figure (ladies, dancers, a harpist, a weaver of garlands), between them small panels of chevrons, lozenges and nets; towards the middle a kerb of polished
// black stones, inside it a floor of polished slabs, whose pattern is lost. Places, sizes and subjects are the excavator's; the heads and figures are plain drawings of our own, not copies of the panels, which are in
// museums in Tehran and Paris. Two of the drawn strips are canvases of small stones, about 1.3 cm each.
import { Group, Mesh, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, PlaneGeometry } from 'three';
import { HALL270 as H, mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-mosaic-floor', name: { fa: 'کف موزاییک ایوان در ۲۷۰ م', en: 'The iwan\'s mosaic floor in AD 270' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 15, d: 19.4, h: 0.02 },
  sources: ['g2-plan4', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 20 },
};

const PX = 84, K = 2.75,   // the drawing's units to a metre; how many points of the canvas each is
   CREAM = '#e4d8bd', DARK = '#3a322e', RED = '#9c4a36', OCHRE = '#c99a55', GREY = '#8c8c84', FLESH = '#d9a981', FL2 = '#c08a66', GREEN = '#7d8464', HAIR = '#33261f';
const PATTERN = {   // the small panels between niche and pilaster
  chevron: (g, w, h) => { for (let y = -w; y < h + w; y += 9) for (const [o, c] of [[0, DARK], [3, RED], [6, OCHRE]]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, y + o); g.lineTo(w / 2, y + o + w * 0.3); g.lineTo(w, y + o); g.stroke(); } },
  lozenge: (g, w, h) => { const n = Math.max(1, Math.round(w / h)), s = w / n; for (let i = 0; i < n; i++) for (const [k, c] of [[1, DARK], [0.72, OCHRE], [0.42, RED]]) { g.fillStyle = c; g.beginPath(); g.moveTo((i + 0.5) * s, h / 2 - h / 2 * k); g.lineTo((i + 0.5 + k / 2) * s, h / 2); g.lineTo((i + 0.5) * s, h / 2 + h / 2 * k); g.lineTo((i + 0.5 - k / 2) * s, h / 2); g.fill(); } },
  net: (g, w, h) => { g.fillStyle = DARK; for (let y = 1; y < h; y += 7) for (let x = (Math.round(y / 7) % 2) * 3.5 + 1; x < w; x += 7) g.fillRect(x, y, 3.4, 3.4); },
};
// a head three quarters to one side, on the pale ground
function head(g, x, y, s, r, turn) {
  g.save(); g.translate(x, y); g.scale(s * turn, s); const q = r();
  g.fillStyle = q < 0.6 ? HAIR : '#5b3a26'; g.beginPath(); g.ellipse(-0.04, -0.12, 0.4, 0.43, 0, 0, 7); g.fill(); if (q > 0.35) { g.beginPath(); g.ellipse(-0.3, 0.16, 0.16, 0.26, 0.2, 0, 7); g.fill(); }
  g.fillStyle = FL2; g.fillRect(-0.15, 0.24, 0.26, 0.26); g.fillStyle = FLESH; g.beginPath(); g.ellipse(0.04, 0.02, 0.27, 0.35, 0, 0, 7); g.fill(); g.fillStyle = FL2; g.beginPath(); g.ellipse(-0.13, 0.08, 0.1, 0.24, 0, 0, 7); g.fill();
  g.strokeStyle = DARK; g.lineWidth = 0.05; for (const a of [-0.07, 0.17]) { g.beginPath(); g.moveTo(a - 0.08, -0.1); g.lineTo(a + 0.07, -0.12); g.stroke(); g.fillStyle = '#f0e8d6'; g.fillRect(a - 0.07, -0.05, 0.14, 0.07); g.fillStyle = DARK; g.fillRect(a - 0.01, -0.05, 0.06, 0.07); }
  g.beginPath(); g.moveTo(0.09, -0.06); g.lineTo(0.13, 0.12); g.lineTo(0.06, 0.13); g.stroke(); g.strokeStyle = RED; g.beginPath(); g.moveTo(-0.02, 0.22); g.lineTo(0.13, 0.22); g.stroke();
  if (q < 0.3) { g.fillStyle = HAIR; g.beginPath(); g.ellipse(0.05, 0.33, 0.2, 0.13, 0, 0, 7); g.fill(); } else { g.strokeStyle = q < 0.7 ? RED : GREEN; g.lineWidth = 0.07; g.beginPath(); g.arc(-0.02, -0.06, 0.33, 3.5, 6); g.stroke(); }
  g.restore();
}
// a robed figure, standing or seated, its feet to the wall's side
function figure(g, w, h, r, kind) {
  g.save(); g.translate(w / 2, h / 2); const s = Math.min(w * 1.3, h * 1.04); g.scale(s, s); const dress = [GREY, OCHRE, RED, GREEN][Math.floor(r() * 4)], t = r() < 0.5 ? -1 : 1; g.scale(t, 1);
  g.fillStyle = dress; g.beginPath(); g.moveTo(-0.1, -0.26); g.lineTo(0.1, -0.26); g.quadraticCurveTo(0.16, 0.05, kind === 1 ? 0.34 : 0.22, 0.42); g.lineTo(-0.22, 0.46); g.quadraticCurveTo(-0.14, 0.05, -0.1, -0.26); g.fill();
  g.strokeStyle = DARK; g.lineWidth = 0.018; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-0.06 + i * 0.03, -0.1); g.quadraticCurveTo(-0.08 + i * 0.05, 0.2, -0.17 + i * 0.09, 0.43); g.stroke(); }
  g.strokeStyle = FLESH; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.08, -0.2); g.lineTo(0.22, kind === 2 ? -0.02 : -0.3); g.moveTo(-0.08, -0.2); g.lineTo(-0.2, -0.02); g.lineTo(kind === 2 ? 0.1 : -0.26, 0.06); g.stroke();
  if (kind === 2) { g.strokeStyle = HAIR; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0.1, 0.16); g.quadraticCurveTo(0.42, 0.0, 0.3, -0.34); g.stroke(); g.lineWidth = 0.01; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0.13 + i * 0.03, 0.12 - i * 0.03); g.lineTo(0.31, -0.26 + i * 0.05); g.stroke(); } }
  g.restore(); head(g, w / 2 + t * s * 0.02, h / 2 - s * 0.36, s * 0.27, r, t);
}
// the band as small stones: every 1.3 cm takes the colour under its middle, a dark joint round it
function tesserae(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, src = g.getImageData(0, 0, w, h), o = g.createImageData(w, h), q = 3, S = src.data, D = o.data, r = mulberry(71);
  for (let y = 0; y < h; y += q) for (let x = 0; x < w; x += q) { const k = (Math.min(h - 1, y + 1) * w + Math.min(w - 1, x + 1)) * 4, v = 0.88 + r() * 0.2; for (let b = 0; b < q && y + b < h; b++) for (let a = 0; a < q && x + a < w; a++) { const i = ((y + b) * w + x + a) * 4, j = a === 2 || b === 2 ? 0.8 : 1; D[i] = S[k] * v * j; D[i + 1] = S[k + 1] * v * j; D[i + 2] = S[k + 2] * v * j; D[i + 3] = 255; } }
  g.putImageData(o, 0, 0); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * PX * K); c.height = Math.round(h * PX * K); const g = c.getContext('2d'); g.scale(K, K); g.fillStyle = CREAM; g.fillRect(0, 0, c.width, c.height); return [c, g]; };
const framed = (g, x, y, w, h, f) => { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.strokeStyle = DARK; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.restore(); };

const BAND = 0.42, KERB = 0.32, IN2 = 2 * H.step;   // the band before the pilasters, the black kerb inside it, the depth of a niche

export function build() {
  const G = new Group(); G.name = 'palace-mosaic-floor'; const len = H.z1 - H.z0, W = BAND + IN2;
  const add = (tex, w, d, x, z, y, ry = 0, rough = 0.6) => { const g = new PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.rotateY(ry); const m = new Mesh(g, new MeshStandardMaterial({ map: tex, roughness: rough, color: 0xffe2bd, emissive: 0xffe6c8, emissiveMap: tex, emissiveIntensity: 0 })); m.position.set(x, y, z); m.name = 'mosaic'; m.receiveShadow = true; m.userData.noCollide = true; G.add(m); };
  for (const side of [0, 1]) {   // the two long bands: along u the hall's length, v = 0 at the niches' backs
    const r = mulberry(300 + side), [c, g] = canvas(len, W), P = PX; let from = 0;
    H.niches.forEach(([a, b], i) => {
      const u0 = (a - H.z0) * P, u1 = (b - H.z0) * P, st = 0.23 * P; if (u0 - st - from > 20) panel(from, u0 - st);
      const names = ['chevron', 'net', 'lozenge']; framed(g, u0 - st, H.step * P, st, (W - H.step) * P, PATTERN[names[Math.floor(r() * 3)]]); framed(g, u1, H.step * P, st, (W - H.step) * P, PATTERN[names[Math.floor(r() * 3)]]);
      framed(g, u0, 0, u1 - u0, W * P, (q, w, h) => { const n = w > h * 1.4 ? 3 : 1; for (let k = 0; k < n; k++) { q.save(); q.translate(w * k / n, 0); figure(q, w / n, h, r, (i + side) % 3 === 2 ? 2 : n > 1 ? 1 : 0); q.restore(); } }); from = u1 + st;
    });
    panel(from, len * P);
    function panel(a, b) { framed(g, a, IN2 * P, b - a, BAND * P, (q, w, h) => { const n = Math.max(1, Math.min(4, Math.round(w / h / 0.72))); for (let k = 0; k < n; k++) head(q, w * (k + 0.5) / n, h * 0.5, Math.min(h * 0.86, w / n), r, r() < 0.5 ? 1 : -1); }); }
    const x = side ? H.x1 + IN2 - W / 2 : H.x0 - IN2 + W / 2; add(tesserae(c), len, W, x, (H.z0 + H.z1) / 2, 0.012, side ? -Math.PI / 2 : Math.PI / 2); if (!side) { G.children.at(-1).geometry.attributes.uv.array.forEach((v, i, A) => { if (i % 2 === 0) A[i] = 1 - v; }); }
  }
  {   // the front: birds on branches (one end of it was found), closed by the kerb
    const w = H.x1 - H.x0 - 2 * BAND, r = mulberry(77), [c, g] = canvas(w, BAND), WW = w * PX, HH = BAND * PX; g.fillStyle = '#d8c391'; g.fillRect(0, 0, WW, HH);
    for (let x = 20; x < WW - 20; x += 62) { g.strokeStyle = DARK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 26, 30); g.quadraticCurveTo(x, 20, x + 30, 27); g.stroke(); g.fillStyle = '#efe7d2'; for (let k = -2; k < 3; k++) { g.beginPath(); g.ellipse(x + k * 11, 24 - (k % 2) * 4, 5, 2.4, k, 0, 7); g.fill(); } const t = r() < 0.5 ? 1 : -1; g.fillStyle = [GREY, RED, GREEN][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(x, 14, 10, 5.5, -0.25 * t, 0, 7); g.fill(); g.beginPath(); g.arc(x + 9 * t, 9, 3.6, 0, 7); g.fill(); g.fillStyle = DARK; g.fillRect(x + 9 * t, 8, 2, 2); g.fillRect(x - 1, 19, 2, 5); }
    g.strokeStyle = DARK; g.lineWidth = 6; g.strokeRect(0, 0, WW, HH); add(tesserae(c), w, BAND, (H.x0 + H.x1) / 2, H.z1 - BAND / 2, 0.013);
  }
  {   // inside: the kerb of black stones, and the slabs
    const x0 = H.x0 + BAND, x1 = H.x1 - BAND, z1 = H.z1 - BAND, c = document.createElement('canvas'), g = c.getContext('2d'), P = 112, w = x1 - x0, d = z1 - H.z0, r = mulberry(91); c.width = Math.round(w * P); c.height = Math.round(d * P);
    // cut and polished stone, each piece with its own tone, veins and a thin joint; black is what was found, "perhaps of different colours" the excavator's guess, the pattern of squares and lozenges ours
    const TONE = { black: [66, 63, 61], cream: [206, 192, 166], grey: [139, 136, 129], red: [126, 72, 56] };
    const piece = (pts, k) => { const v = 0.88 + r() * 0.24, q = TONE[k].map((a) => Math.min(255, a * v)), X = pts.map((p) => p[0] * P), Y = pts.map((p) => p[1] * P); g.save(); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X[i], Y[i])); g.closePath(); g.fillStyle = `rgb(${q.map(Math.round).join()})`; g.fill(); g.clip();
      const a0 = Math.min(...X), a1 = Math.max(...X), b0 = Math.min(...Y), b1 = Math.max(...Y), n = 3 + Math.floor((a1 - a0) * (b1 - b0) / 5200), dir = r() * 6.3; for (let i = 0; i < n; i++) { let x = a0 + r() * (a1 - a0), y = b0 + r() * (b1 - b0), a = dir + (r() - 0.5) * 0.9; g.strokeStyle = r() < 0.5 ? `rgba(255,248,232,${0.05 + r() * 0.14})` : `rgba(20,16,12,${0.05 + r() * 0.13})`; g.lineWidth = 0.6 + r() * r() * 9; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); } g.stroke(); }
      if (r() < 0.12) { g.strokeStyle = 'rgba(18,14,10,.55)'; g.lineWidth = 1.2; let x = a0 + r() * (a1 - a0), y = b0; g.beginPath(); g.moveTo(x, y); while (y < b1) { y += 9; x += (r() - 0.5) * 11; g.lineTo(x, y); } g.stroke(); } g.restore(); g.strokeStyle = 'rgba(24,20,16,.8)'; g.lineWidth = 1.5; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X[i], Y[i])); g.closePath(); g.stroke(); };
    const rect = (x, y, a, b, k) => piece([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], k); g.fillStyle = '#1e1b19'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < d;) { const l = 0.7 + r() * 0.6; rect(0, y, KERB, l, 'black'); rect(w - KERB, y, KERB, l, 'black'); y += l; } for (let x = 0; x < w;) { const l = 0.7 + r() * 0.6; rect(x, d - KERB, l, KERB, 'black'); x += l; }
    const nx = Math.round((w - 2 * KERB) / 1.75), nz = Math.round((d - KERB) / 1.75), a = (w - 2 * KERB) / nx, b = (d - KERB) / nz, e = 0.11;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = KERB + i * a, y = j * b, X = x + e, Y = y + e, A = a - 2 * e, Bb = b - 2 * e, m = [x + a / 2, y + b / 2]; rect(x, y, a, e, 'black'); rect(x, y + b - e, a, e, 'black'); rect(x, Y, e, Bb, 'black'); rect(x + a - e, Y, e, Bb, 'black');
      if ((i + j) % 2) { const L = [[m[0], Y], [X + A, m[1]], [m[0], Y + Bb], [X, m[1]]], q = [[X, Y], [X + A, Y], [X + A, Y + Bb], [X, Y + Bb]]; q.forEach((p, k) => piece([p, L[k], L[(k + 3) % 4]], 'cream')); piece(L, 'grey'); piece(L.map(([u, v]) => [m[0] + (u - m[0]) * 0.5, m[1] + (v - m[1]) * 0.5]), 'red'); }
      else { rect(X, Y, A / 2, Bb / 2, 'cream'); rect(X + A / 2, Y, A / 2, Bb / 2, 'grey'); rect(X, Y + Bb / 2, A / 2, Bb / 2, 'grey'); rect(X + A / 2, Y + Bb / 2, A / 2, Bb / 2, 'cream'); } }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; add(t, w, d, (x0 + x1) / 2, (H.z0 + z1) / 2, 0.01, 0, 0.36);
  }
  // the light thrown back by the pale walls and vault, which the lamps of the scene do not give
  G.userData.applyColors = (col, night) => { for (const m of G.children) m.material.emissiveIntensity = 0.3 * (1 - night); };
  return G;
}

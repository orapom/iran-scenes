// The painted sheets of the Shohada mosque (com-shohada-bazaar-mosque-of-kazerun-1, -2, -3), in metres: the portal's face, a wing,
// the inside of the portal, the cells of its muqarnas, yellow brick and the lattice of doors and windows. The real bands carry
// lettering that has not been confirmed; here they are scrolls. They are painted when the visitor first comes near.
import { CanvasTexture, MeshStandardMaterial, DoubleSide, RepeatWrapping, SRGBColorSpace } from 'three';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { arab, band, spandrels, brickEdge, shamsa } from '../../lib/shrine/ornament.js';
import { archPts } from '../../lib/shrine/arch.js';
import { patch } from './mats.js';
import { envOf } from './env.js';

export const meta = {
  id: 'kazerun-bazaar/mosque-tiles', name: { fa: 'کاشی‌های مسجد شهدا', en: 'Tiles of the Shohada mosque' }, kind: 'material', place: 'kazerun-bazaar', made: 'code', sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'],
};
// the measures both the sheets and the walls use (metres; estimated from the photos against a passer-by and the traced plan)
export const Q = { pw: 7.4, ph: 10.2, dado: 1.25, hw: 2.3, spring: 5.5, apex: 8.0, d: 2.6, floor: 0.15, start: 4.45, tall: 4.0, th: 8.1, low: 4.6, lh: 6.1, base: 1.1,
  win: { x: 2.0, hw: 1.3, spring: 4.9, apex: 6.7 }, small: [{ x: 5.2, hw: 0.78, spring: 3.3, apex: 4.4 }, { x: 7.35, hw: 0.78, spring: 3.3, apex: 4.4 }], door: { hw: 1.15, spring: 2.5, apex: 3.75 }, side: { hw: 0.62, spring: 1.95, apex: 2.75 } };
const CREAM = ['#e9dfa6', '#5f5a3a'], TURQ = '#1f9aa6', SKY = '#4fb3c4', NAVY = '#142078';
const arch = (a, y0, g = 0) => archPts(a.x - a.hw - g, a.x + a.hw + g, y0, a.spring, a.apex + g * 1.3, 14);

const urn = (P, x, y, h) => {   // a white vase, its mouth and foot, on two turquoise leaves
  shamsa(P, x, y + h * 0.12, h * 0.26, h * 0.1, { ground: SKY, line: '#24368f', edge: '#e3bd55', cols: ['#24368f', '#f1ecdc'], rep: 0.2 }); shamsa(P, x, y + h * 0.42, h * 0.2, h * 0.26, { ground: '#f1ecdc', line: '#24368f', edge: '#24368f', cols: [TURQ, '#c98a3a', NAVY], rep: 0.24 });
  P.fill(P.rect(x - h * 0.055, y + h * 0.66, x + h * 0.055, y + h * 0.78), '#f1ecdc'); P.fill(P.rect(x - h * 0.1, y + h * 0.77, x + h * 0.1, y + h * 0.8), '#e3bd55'); shamsa(P, x, y + h * 0.95, h * 0.15, h * 0.12, { ground: SKY, line: '#f1ecdc', edge: '#e3bd55', cols: ['#24368f', '#f1ecdc'], rep: 0.18 });
};
const scroll = { ground: NAVY, line: '#f1ecdc', line2: '#5f86d8', cols: ['#f4efe0', '#e3bd55', SKY], rep: 0.62 };
const paint = {
  front() {   // x 0..7.4, y from the top of the marble
    const h = Q.ph - Q.dado, w = Q.pw, P = tilePainter({ W: 1536, H: 1856, w, h, seed: 3 }), R = P.rect, c = w / 2, A = { x: c, hw: Q.hw, spring: Q.spring - Q.dado, apex: Q.apex - Q.dado };
    P.fill(R(0, 0, w, h), CREAM[0]);
    const f0 = 0.12, bw = 0.92, f1 = f0 + bw, bd = { ground: NAVY, guard: 0.09, gcol: '#e3bd55', gdot: NAVY, line2: '#3450b8', cols: ['#f4efe0', '#3450b8', '#e3bd55'], rep: 0.74, weight: 1.5 };
    band(P, R(f0, 0.05, f1, h - f0), bd); band(P, R(w - f1, 0.05, w - f0, h - f0), bd); band(P, R(f0, h - f0 - bw, w - f0, h - f0), bd);
    for (const x of [(f0 + f1) / 2, w - (f0 + f1) / 2]) { arab(P, R(x - bw / 2 + 0.09, 0.05, x + bw / 2 - 0.09, 2.0), { ...scroll, rep: 0.3 }); urn(P, x, 0.25, 1.5); }
    const x0 = f1 + 0.1, x1 = w - x0, t1 = h - f1 - 0.1, t0 = t1 - 0.5;   // the second band: a dark cartouche on turquoise
    arab(P, R(x0, t0, x1, t1), { ...scroll, ground: SKY, rep: 0.3 }); const k = R(x0 + 0.85, t0 + 0.07, x1 - 0.85, t1 - 0.07); arab(P, k, { ...scroll, rep: 0.26 }); P.outline([[k.x0, k.y0], [k.x0 - 0.2, (k.y0 + k.y1) / 2], [k.x0, k.y1], [k.x1, k.y1], [k.x1 + 0.2, (k.y0 + k.y1) / 2], [k.x1, k.y0]], CREAM[0], 0.03);
    for (const x of [x0 + 0.36, x1 - 0.36]) shamsa(P, x, (t0 + t1) / 2, 0.2, 0.16, { ground: NAVY, edge: '#e3bd55' });
    arab(P, R(x0, 0.05, x1, t0 - 0.1), { ground: SKY, line: '#24368f', line2: '#d8c36a', cols: ['#24368f', '#f1ecdc', '#24368f'], rep: 0.5 }); spandrels(P, c, x1 - c, t0 - 0.1, { line: '#23338a', cols: ['#23338a', '#f1ecdc', '#e3bd55'], w: 0.028 });
    for (const [a, b] of [[[f1 + 0.05, 0], [f1 + 0.05, h - f1 - 0.05]], [[w - f1 - 0.05, 0], [w - f1 - 0.05, h - f1 - 0.05]], [[f1, h - f1 - 0.05], [w - f1, h - f1 - 0.05]], [[x0, t0 - 0.05], [x1, t0 - 0.05]], [[0.06, 0], [0.06, h]], [[w - 0.06, 0], [w - 0.06, h]], [[0, h - 0.06], [w, h - 0.06]]]) brickEdge(P, [a, b], 0.1, CREAM);
    brickEdge(P, arch(A, 0, 0.27), 0.08, CREAM); P.outline(arch(A, 0, 0.12), '#15707c', 0.24); return P;
  },
  wing() {   // x 0..8.6 away from the portal, y from the ground
    const w = Q.tall + Q.low, h = Q.th, P = tilePainter({ W: 1792, H: 1664, w, h, seed: 5 }), R = P.rect, { g, X, Y } = P; P.fill(R(0, 0, w, h), CREAM[0]);
    const net = (r, s = 0.29) => {   // ten-pointed stars in a pale net, turquoise and orange between
      P.fill(r, '#ece6d2'); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); const u = X(1) - X(0), v = Y(0) - Y(1), star = (x, y, q, n, m, col, line) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i % 2 ? q * m : q; g.lineTo(X(x) + Math.cos(a) * k * u, Y(y) + Math.sin(a) * k * v); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = u * 0.012; g.strokeStyle = line; g.stroke(); };
      for (let i = -1; i < (r.x1 - r.x0) / s + 1; i++) for (let j = -1; j < (r.y1 - r.y0) / s + 1; j++) { const x = r.x0 + (i + 0.5 * (j & 1)) * s, y = r.y0 + j * s; for (let a = 0; a < 10; a++) { const t = a * Math.PI / 5; g.strokeStyle = a % 2 ? '#2a8fa0' : '#34479a'; g.lineWidth = u * 0.016; g.beginPath(); g.moveTo(X(x + Math.cos(t) * s * 0.2), Y(y + Math.sin(t) * s * 0.2)); g.lineTo(X(x + Math.cos(t + 0.31) * s * 0.52), Y(y + Math.sin(t + 0.31) * s * 0.52)); g.lineTo(X(x + Math.cos(t + 0.63) * s * 0.2), Y(y + Math.sin(t + 0.63) * s * 0.2)); g.stroke(); } star(x, y, s * 0.27, 10, 0.66, (i + j) % 3 ? '#4fa9b8' : '#d9925a', '#f4efe0'); star(x + s / 2, y, s * 0.15, 5, 0.5, '#d9a24a', '#34479a'); star(x, y + s / 2, s * 0.15, 5, 0.5, '#3f9fb0', '#34479a'); }
      g.restore(); P.tileGrid(r, 0.2); };
    const part = (x0, x1, top, bh, holes) => {
      net(R(x0 + 0.1, Q.base, x1 - 0.1, top - 0.1 - bh)); band(P, R(x0 + 0.1, top - 0.1 - bh, x1 - 0.1, top - 0.1), { ground: NAVY, guard: 0.05, gcol: '#e3bd55', gdot: NAVY, line2: '#3450b8', cols: ['#f4efe0', '#3450b8', '#e3bd55'], rep: 0.5, weight: 1.5 });
      for (const x of [x0 + 0.1, x1 - 0.1 - 0.75]) arab(P, R(x, top - 0.1 - bh, x + 0.75, top - 0.1), { ...scroll, ground: '#a9a07f', line: '#24368f', rep: 0.3 });
      brickEdge(P, [[x0, top - 0.15 - bh], [x1, top - 0.15 - bh]], 0.08, CREAM);
      for (const a of holes) { const ya = a.apex + 0.52; for (const e of [-1, 1]) shamsa(P, a.x + e * (a.hw * 0.92), ya, a.hw * 0.2, a.hw * 0.2, { ground: '#d9925a', edge: NAVY }); const q = R(a.x - a.hw * 0.55, ya - 0.11, a.x + a.hw * 0.55, ya + 0.11); arab(P, q, { ...scroll, rep: 0.2 }); P.outline([[q.x0, q.y0], [q.x0 - 0.1, ya], [q.x0, q.y1], [q.x1, q.y1], [q.x1 + 0.1, ya], [q.x1, q.y0]], '#e3bd55', 0.02); brickEdge(P, arch(a, Q.base, 0.17), 0.08, CREAM); P.outline(arch(a, Q.base, 0.07), TURQ, 0.12); }
      for (const x of [x0 + 0.05, x1 - 0.05]) brickEdge(P, [[x, Q.base], [x, top]], 0.1, CREAM); brickEdge(P, [[x0, top - 0.05], [x1, top - 0.05]], 0.1, CREAM);
    };
    part(0, Q.tall, Q.th, 0.62, [Q.win]); part(Q.tall, w, Q.lh, 0.46, Q.small); brickEdge(P, [[(Q.small[0].x + Q.small[1].x) / 2, Q.base], [(Q.small[0].x + Q.small[1].x) / 2, Q.lh - 0.6]], 0.08, CREAM);
    // the dark stone below, with pale engraved panels
    P.fill(R(0, 0, w, Q.base), '#5b5a57'); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(150,146,138,.16)' : 'rgba(24,24,26,.2)'; g.fillRect(X(P.R() * w), Y(P.R() * Q.base), 30 * P.R() + 4, 5 * P.R() + 2); }
    for (let i = 0; i < 6; i++) { const x = i * w / 6 + 0.3, W = w / 6 - 0.36, r = R(x, 0.3, x + W, 0.92); P.fill(r, '#77746d'); shamsa(P, x + W / 2, 0.61, W * 0.3, 0.2, { ground: '#b9b4a8', line: '#66635c', cols: ['#d6d1c4', '#8c887e'], edge: '#d6d1c4', rep: 0.24 }); for (const e of [x + 0.12, x + W - 0.12]) for (const y of [0.4, 0.82]) shamsa(P, e, y, 0.1, 0.07, { ground: '#b9b4a8', line: '#66635c', cols: ['#d6d1c4'], edge: '#d6d1c4', rep: 0.2 }); arab(P, R(x - 0.27, 0.12, x - 0.07, 1.0), { ground: '#6b6963', line: '#cfcabd', cols: ['#cfcabd', '#a9a497'], rep: 0.2, grid: false }); P.outline([[r.x0, r.y0], [r.x0, r.y1], [r.x1, r.y1], [r.x1, r.y0]], '#3d3c3a', 0.012); }
    return P;
  },
  iwan() {   // the three walls unfolded: left side, back, right side; y from the marble to the foot of the muqarnas
    const w = Q.d * 2 + Q.hw * 2, h = Q.start - Q.dado, P = tilePainter({ W: 2048, H: 672, w, h, seed: 7 }), R = P.rect, T = 0.1, wall = (x0, x1, a, side) => {
      const c = (x0 + x1) / 2, pw = side ? 0 : 0.8, top = side ? h - 0.62 : h; if (side) { arab(P, R(x0, h - 0.62, x1, h), { ...scroll, ground: '#17206a', rep: 0.3 }); const q = R(x0 + 0.45, h - 0.46, x1 - 0.45, h - 0.16); arab(P, q, { ...scroll, ground: '#efe9d8', line: NAVY, cols: [NAVY, TURQ], rep: 0.24 }); }
      arab(P, R(x0 + pw, 0, x1 - pw, top), { ...scroll, ground: side ? '#1f8f92' : NAVY, rep: 0.62 }); spandrels(P, c, (x1 - x0) / 2 - pw, top, { cols: ['#f1ecdc', '#e3bd55', SKY], w: 0.03, at: [[0.4, 0.4, 0.3, 3.9, 1], [0.95, 0.25, 0.2, 3.0, -1], [0.25, 1.0, 0.2, 4.6, -1]] });
      if (!side) for (const x of [x0 + pw / 2, x1 - pw / 2]) { arab(P, R(x - pw / 2, 0, x + pw / 2, h), { ...scroll, ground: '#1f8f92', rep: 0.3 }); const p = [[-0.27, 0.12], [-0.27, h - 0.95], [-0.16, h - 0.72], [-0.2, h - 0.5], [0, h - 0.22], [0.2, h - 0.5], [0.16, h - 0.72], [0.27, h - 0.95], [0.27, 0.12]].map(([a2, b]) => [x + a2, b]); arab(P, R(x - 0.3, 0, x + 0.3, h), { ...scroll, rep: 0.28, pts: p, grid: false }); P.outline(p, '#e3bd55', 0.02); shamsa(P, x, h * 0.52, 0.2, 0.34, { ground: '#1f9aa6', edge: '#e3bd55', core: '#f1ecdc' }); urn(P, x, 0.2, 0.72); brickEdge(P, [[x + (x < c ? 1 : -1) * pw / 2, 0], [x + (x < c ? 1 : -1) * pw / 2, h]], T, CREAM); }
      brickEdge(P, [[x0, h - T / 2], [x1, h - T / 2]], T, CREAM); if (side) brickEdge(P, [[x0, h - 0.62], [x1, h - 0.62]], T, CREAM); for (const x of [x0 + T / 2, x1 - T / 2]) brickEdge(P, [[x, 0], [x, h]], T, CREAM);
      const A = { ...a, x: c, spring: a.spring - Q.dado, apex: a.apex - Q.dado }; brickEdge(P, arch(A, 0, 0.2), 0.08, CREAM); P.outline(arch(A, 0, 0.08), '#17808a', 0.15);
    };
    wall(0, Q.d, Q.side, true); wall(Q.d, w - Q.d, Q.door, false); wall(w - Q.d, w, Q.side, true); return P;
  },
  cell() {   // left half: a facet with its point; right half: the white kites between
    const P = tilePainter({ W: 1024, H: 512, w: 2, h: 1, seed: 9 }), R = P.rect; P.fill(R(0, 0, 2, 1), '#1b8c8e'); for (const [e, q] of [[0.035, 0.42], [0.965, 0.58]]) P.fill([[e, 0.67], [e, 0.985], [q, 0.985]], '#f3eedd');   // white corners beside the point
    { const x0 = 0.03, x1 = 0.97, c = 0.5, p = [[x0, 0.02], [x0, 0.62], [c, 0.97], [x1, 0.62], [x1, 0.02]]; arab(P, R(0, 0, 1, 1), { ...scroll, ground: '#141d7a', line: '#d8d6cc', line2: '#2a7fa0', cols: ['#f1ecdc', '#e3bd55', '#2a9aa0'], rep: 0.62, grid: false }); P.outline(p, '#12171f', 0.045); P.outline(p, '#e6cf7a', 0.016); }
    shamsa(P, 0.5, 0.45, 0.16, 0.24, { ground: '#1b8c8e', line: '#f1ecdc', cols: ['#f1ecdc', '#e3bd55'], edge: '#f1ecdc' });
    arab(P, R(1.04, 0.04, 1.96, 0.96), { ...scroll, ground: '#f0ebda', line: '#24368f', line2: '#d9c9a0', cols: ['#24368f', '#c98a3a', '#2a9aa0'], rep: 0.7, grid: false }); return P;
  },
  mihrab() {   // x 0..3: the face round the niche; 3..5: the niche unrolled; plain scrolls, no lettering (inferred)
    const w = 5, h = 3.9, P = tilePainter({ W: 1280, H: 1000, w, h, seed: 13 }), R = P.rect, A = { x: 1.5, hw: 0.95, spring: 2.1, apex: 3.3 }; P.fill(R(0, 0, w, h), CREAM[0]);
    const bd = { ground: NAVY, guard: 0.045, gcol: '#e3bd55', gdot: NAVY, line2: '#3450b8', cols: ['#f4efe0', '#3450b8', '#e3bd55'], rep: 0.42, weight: 1.5 }; band(P, R(0.04, 0, 0.4, h - 0.04), bd); band(P, R(2.6, 0, 2.96, h - 0.04), bd); band(P, R(0.04, h - 0.4, 2.96, h - 0.04), bd);
    arab(P, R(0.44, 0, 2.56, h - 0.44), { ground: '#1f8f92', line: '#f1ecdc', line2: '#24368f', cols: ['#f1ecdc', '#24368f', '#e3bd55'], rep: 0.34 }); spandrels(P, 1.5, 1.06, h - 0.44, { line: '#f1ecdc', cols: ['#f1ecdc', '#e3bd55', SKY], w: 0.018 });
    brickEdge(P, arch(A, 0, 0.09), 0.05, CREAM); P.outline(arch(A, 0, 0.03), '#15707c', 0.06);
    arab(P, R(3, 0, 5, h), { ...scroll, rep: 0.36 }); for (const y of [0.9, 1.9]) shamsa(P, 4, y, 0.3, 0.36, { ground: '#1f8f92', line: '#f1ecdc', edge: '#e3bd55', cols: ['#f1ecdc', '#e3bd55'] }); band(P, R(3, 0, 5, 0.3), { ...bd, ground: '#1f8f92', gdot: '#1f8f92' }); return P;
  },
  brick() { const P = tilePainter({ W: 512, H: 512, w: 1, h: 0.975, seed: 2 }); P.brick(P.rect(0, 0, 1, 0.975), '#d2bf92'); const { g, X, Y } = P; g.strokeStyle = 'rgba(96,74,44,.75)'; g.lineWidth = 3; for (let j = 0; j < 15; j++) { const y = Y(j * 0.065); g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let i = 0; i < 4; i++) { const x = X((i + (j % 2 ? 0.5 : 0)) * 0.25); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34); g.stroke(); } } return P; },
};
function lattice() {   // a cut-out net of ten-rayed stars, one metre a side
  const n = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; g.clearRect(0, 0, n, n); g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineJoin = 'round';
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) for (const [r0, r1] of [[0, 0.1], [0.1, 0.23]]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 12, e = a + Math.PI / 6, P = (t, r) => [(x + Math.cos(t) * r) * n, (y + Math.sin(t) * r) * n]; g.beginPath(); if (r0 === 0) { g.moveTo(...P(a, 0)); g.lineTo(...P(a, r1)); } else { g.moveTo(...P(a, r0)); g.lineTo(...P(b, r1)); g.lineTo(...P(e, r0)); } g.moveTo(...P(b, 0.23)); g.lineTo(...P(b, 0.3536)); g.moveTo(...P(b - Math.PI / 12, 0.29)); g.lineTo(...P(b, 0.33)); g.lineTo(...P(b + Math.PI / 12, 0.29)); g.moveTo(...P(b, 0.23)); g.lineTo(...P(b - Math.PI / 12, 0.29)); g.moveTo(...P(b, 0.23)); g.lineTo(...P(b + Math.PI / 12, 0.29)); g.stroke(); }
  g.beginPath(); for (const [x, y] of [[0.5, 0], [0, 0.5], [1, 0.5], [0.5, 1]]) { for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4; g[i ? 'lineTo' : 'moveTo']((x + Math.cos(a) * 0.14) * n, (y + Math.sin(a) * 0.14) * n); } } g.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
// adds the mosque's materials to the scene's (M.mq...); paintNext() makes one sheet at a time and says whether any are left
export function mosqueMats(M, renderer) {
  const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#7fa0ae'; x.fillRect(0, 0, 4, 4); const blank = new CanvasTexture(c); blank.colorSpace = SRGBColorSpace; const env = envOf(renderer), todo = [];
  for (const k of Object.keys(paint)) {
    const m = (M[`mq-${k}`] = patch(new MeshStandardMaterial({ map: blank, vertexColors: true, roughness: k === 'brick' ? 0.9 : 0.34, side: k === 'cell' || k === 'brick' ? DoubleSide : 0 }))); if (env && k !== 'brick') { m.envMap = env; m.envMapIntensity = 0.3; }
    todo.push(() => { m.map = paint[k]().texture(k === 'brick'); });
  }
  M['mq-glaze'] = patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMap: env, envMapIntensity: 0.35 }));
  M['mq-net'] = patch(new MeshStandardMaterial({ map: lattice(), vertexColors: true, roughness: 0.5, alphaTest: 0.2, side: DoubleSide })); M['mq-net'].alphaToCoverage = true;
  return () => { const f = todo.shift(); if (f) f(); return todo.length; };
}
export function build() { return new MeshStandardMaterial({ map: paint.wing().texture(), roughness: 0.34 }); }
void TILE;

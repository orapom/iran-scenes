// The dark green marble ornament on the plaza's middle axis: three green strips between bands of pink-beige and white marble, crossing in a small
// interlace half way (p10d), and every 28.9 m a large nested lozenge (seven on the satellite picture; form from p45 and p12d).
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { materials } from './mats.js';
import { ORNAMENT as O, RY, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/ornament', name: { fa: 'نقش سبز کف بین‌الحرمین', en: 'Green floor ornament' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 9.6, d: 202, h: 0.01 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 2, textures: 1 },
};

const GREEN = '#1d443c', BAND = [[0.47, '#8d7a6c'], [0.45, '#cdb9a6'], [0.17, '#eae7e0']];
// one repeat on a canvas in metres: x along the axis, 0 to 28.9 with the lozenge in the middle; y across, 0 on the axis
function draw() {
  const c = document.createElement('canvas'), k = 4096 / O.step, W = O.step, m = W / 2; c.width = 4096; c.height = Math.round(O.big * k); const x = c.getContext('2d');
  x.setTransform(k, 0, 0, k, 0, c.height / 2); x.lineJoin = 'miter'; x.miterLimit = 6;
  const path = (p, close) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); if (close) x.closePath(); };
  const fill = (p, col) => { path(p, true); x.fillStyle = col; x.fill(); }, band = (p, close) => { for (const [w, col] of BAND) { path(p, close); x.strokeStyle = col; x.lineWidth = w; x.stroke(); } };
  const dia = (cx, r) => [[cx - r, 0], [cx, -r], [cx + r, 0], [cx, r]];
  for (const s of [0, 1]) {                                  // the runs, on both sides of the lozenge; mirrored
    const X = (a) => (s ? W - a : a), run = [[0, 0], [2, -1.95], [9.2, -1.95], [11.2, 0], [9.2, 1.95], [2, 1.95]].map(([a, b]) => [X(a), b]), mid = [[1.5, 0], [2.4, -0.86], [8.9, -0.86], [9.75, 0], [8.9, 0.86], [2.4, 0.86]].map(([a, b]) => [X(a), b]);
    fill(run, GREEN); band(mid, true); band(run, true);
  }
  for (const e of [0, W]) { fill(dia(e, 1.05), GREEN); band(dia(e, 1.05), true); }
  fill(dia(m, 4.45), '#e4e1da'); fill(dia(m, 4.3), GREEN);                           // the lozenge: green, white and green again
  for (const s of [-1, 1]) for (const q of [-1, 1]) band([[m + s * 4.3, q * 1.2], [m + s * 1.2, q * 4.3]]);
  band(dia(m, 4.2), true); band(dia(m, 2.9), true); fill(dia(m, 2.5), '#dedbd3'); band(dia(m, 1.5), true); fill(dia(m, 1.05), GREEN);
  x.globalCompositeOperation = 'source-atop'; let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;      // stone joints and cloudy veins, on the ornament only
  for (let i = 0; i < 420; i++) { const a = R() * W, b = (R() - 0.5) * 9, q = 0.25 + 0.7 * R(), g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, R() < 0.5 ? 'rgba(120,160,145,0.10)' : 'rgba(10,26,22,0.14)'); g.addColorStop(1, 'rgba(60,90,80,0)'); x.fillStyle = g; x.fillRect(a - q, b - q, 2 * q, 2 * q); }      // clouds in the stone
  for (let i = 0; i < 1500; i++) { x.strokeStyle = R() < 0.75 ? `rgba(196,216,206,${0.10 + 0.22 * R()})` : 'rgba(60,66,62,0.16)'; x.lineWidth = 0.004 + 0.012 * R(); let a = R() * W, b = (R() - 0.5) * 9, h = R() * 6.28; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 6; k++) { h += (R() - 0.5) * 1.1; a += 0.13 * Math.cos(h); b += 0.13 * Math.sin(h); x.lineTo(a, b); } x.stroke(); }      // thin crooked veins
  x.strokeStyle = 'rgba(20,24,22,0.35)'; x.lineWidth = 0.012; for (let a = 0; a < W; a += 0.6) { x.beginPath(); x.moveTo(a, -5); x.lineTo(a, 5); x.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 16; return t;
}

// the solid inside of the pattern once more, without its soft edge: it is drawn before the floor, and hides from it (and from the soft-edged
// sheet) every pixel it covers, so the costly marble is worked out once there and not three times
function inner(L, M, t) {
  const P = [], N = [], U = [], O2 = O.big / 2, W = O.step, run = [[0, 0], [2, -1.95], [9.2, -1.95], [11.2, 0], [9.2, 1.95], [2, 1.95]], r = 4.2, dia = [[W / 2 - r, 0], [W / 2, -r], [W / 2 + r, 0], [W / 2, r]];
  for (let i = 0; i < O.n; i++) for (const f of [run, run.map(([a, b]) => [W - a, -b]), dia]) for (let k = 1; k < f.length - 1; k++) for (const [a, b] of [f[0], f[k + 1], f[k]]) { P.push(i * W + a - L / 2, 0.002, b); N.push(0, 1, 0); U.push((i * W + a) / L, 0.5 - b / (2 * O2)); }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('normal', new Float32BufferAttribute(N, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2));
  M.ornamentIn.map = t; M.ornamentIn.needsUpdate = true; const m = new Mesh(g, M.ornamentIn); m.name = 'ornament-inside'; m.renderOrder = 4; m.receiveShadow = true; m.userData.noCollide = true; return m;
}

export function build(ctx) {
  const { M } = materials(ctx), t = draw(), L = O.n * O.step; t.repeat.set(O.n, 1); M.ornament.map = t; M.ornament.needsUpdate = true;
  const m = new Mesh(new PlaneGeometry(L, O.big).rotateX(-Math.PI / 2), M.ornament), [x, z] = uv(O.first + (O.n - 1) * O.step / 2, 0);
  m.position.set(x, 0.012, z); m.rotation.y = RY; m.receiveShadow = true; m.add(inner(L, M, t)); m.name = 'ornament'; m.userData.noCollide = true; return m;
}

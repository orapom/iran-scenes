// A spray of Persian oak: one leafy shoot as it is seen from a few metres off, drawn once in code. A slim grey twig
// with side shoots, the leaves crowded toward each shoot's end as oak leaves are, each an oblong leaf 6-10 cm long with
// bristle-tipped teeth and a pale midrib, turned every way (some face-on, some edge-on, foreshortened), each its own
// shade. Channels: R = brightness, G = 1 on leaves (0 on the twig), alpha = outline. Four variants side by side.
// The geometry: two crossed, gently cupped panels through the shoot, so from any side it reads as a bunch of leaves.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, BufferGeometry, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';

export const SPRAY_M = 0.55;    // panel size, m
const NV = 6;                   // variants across the atlas

function leafPath(g, L, W, teeth, r) {
  // an oblong leaf along +y from (0,0) to (0,L), widest a little above the middle, teeth along both sides
  const pts = [];
  const half = (t) => W * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.04)), 0.75) * (t < 0.45 ? 0.75 + 0.55 * t : 1);
  for (const side of [1, -1]) {
    const row = [];
    for (let i = 0; i <= teeth * 3; i++) {
      const t = i / (teeth * 3), ph = (t * teeth) % 1;
      const tooth = t > 0.1 && t < 0.95 ? (ph < 0.65 ? ph / 0.65 : (1 - ph) / 0.35) * W * 0.09 : 0;
      row.push([side * (half(t) + tooth), t * L]);
    }
    pts.push(side > 0 ? row : row.reverse());
  }
  g.beginPath(); g.moveTo(0, -L * 0.04);
  for (const [x, y] of pts[0]) g.lineTo(x, y);
  g.lineTo(0, L * 1.03);
  for (const [x, y] of pts[1]) g.lineTo(x, y);
  g.closePath();
}

export function sprayTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = S * NV; c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const px = S / SPRAY_M;    // pixels per metre
  for (let v = 0; v < NV; v++) {
    const r = rng(900 + v * 17);
    const ox = v * S;
    g.save(); g.beginPath(); g.rect(ox, 0, S, S); g.clip();
    // the shoots: a main twig up the middle, side shoots off it
    const shoots = [];
    const main = { x0: ox + S * 0.5 + (r() - 0.5) * 30, y0: S - 4, a: -Math.PI / 2 + (r() - 0.5) * 0.3, len: S * (0.62 + r() * 0.15), w: 5 };
    shoots.push(main);
    const nS = 4 + Math.floor(r() * 3);
    for (let k = 0; k < nS; k++) {
      const t = 0.2 + 0.65 * (k / nS) + r() * 0.06, side = k % 2 ? 1 : -1;
      const x0 = main.x0 + Math.cos(main.a) * main.len * t, y0 = main.y0 + Math.sin(main.a) * main.len * t;
      shoots.push({ x0, y0, a: main.a + side * (0.5 + r() * 0.5), len: S * (0.18 + r() * 0.2) * (1.1 - t * 0.4), w: 3 });
    }
    // twigs first (behind the leaves)
    for (const s of shoots) {
      g.strokeStyle = 'rgb(120,0,0)'; g.lineCap = 'round'; g.lineWidth = s.w;
      const bend = (r() - 0.5) * 0.5;
      s.x1 = s.x0 + Math.cos(s.a + bend * 0.5) * s.len; s.y1 = s.y0 + Math.sin(s.a + bend * 0.5) * s.len; s.end = s.a + bend;
      g.beginPath(); g.moveTo(s.x0, s.y0);
      g.quadraticCurveTo(s.x0 + Math.cos(s.a) * s.len * 0.5, s.y0 + Math.sin(s.a) * s.len * 0.5, s.x1, s.y1); g.stroke();
    }
    // leaves: a rosette at each shoot's end, a few along it
    const leaves = [];
    for (const s of shoots) {
      // a loose rosette: fewer leaves, splayed apart, so sky and shade show between them
      const n = 4 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) leaves.push({ x: s.x1 + (r() - 0.5) * 14, y: s.y1 + (r() - 0.5) * 14, a: s.end + (i / n - 0.5) * 4.2 + (r() - 0.5) * 0.7 });
      for (let i = 0; i < 2; i++) { const t = 0.3 + r() * 0.55; leaves.push({ x: s.x0 + (s.x1 - s.x0) * t, y: s.y0 + (s.y1 - s.y0) * t, a: s.a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.7) }); }
    }
    // far ones first: draw in random order so leaves overlap every way
    leaves.sort(() => r() - 0.5);
    for (const lf of leaves) {
      const L = (0.06 + r() * 0.045) * px, fore = 0.3 + 0.7 * Math.pow(r(), 0.6), W = L * 0.42 * fore, Lf = L * (0.7 + 0.3 * r());
      const shade = 110 + r() * 120;
      g.save(); g.translate(lf.x, lf.y); g.rotate(lf.a + Math.PI / 2 + Math.PI);
      leafPath(g, Lf, W, 9, r);
      const gr = g.createLinearGradient(-W / 2, 0, W / 2, 0);
      const s0 = Math.round(shade * 0.82), s1 = Math.round(Math.min(255, shade * 1.06));
      gr.addColorStop(0, `rgb(${s0},255,0)`); gr.addColorStop(0.5, `rgb(${s1},255,0)`); gr.addColorStop(1, `rgb(${s0},255,0)`);
      g.fillStyle = gr; g.fill();
      g.strokeStyle = `rgba(${Math.round(shade * 0.6)},255,0,0.7)`; g.lineWidth = 1; g.stroke();
      // midrib and a few side veins
      g.strokeStyle = `rgb(${Math.min(255, Math.round(shade * 1.25))},255,0)`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, Lf * 0.95); g.stroke();
      g.lineWidth = 0.6;
      for (let k = 1; k < 7; k++) { const y = Lf * k / 7.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W * 0.42, y + Lf * 0.06); g.moveTo(0, y); g.lineTo(-W * 0.42, y + Lf * 0.06); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

// two crossed panels along the shoot (local +y, from 0 to SPRAY_M), cupped a little; variant v picks the atlas cell
export function sprayGeometry(v) {
  const pos = [], nor = [], uv = [], aL = [], idx = [];
  const s = SPRAY_M, N = 3;
  for (let p = 0; p < 2; p++) {
    const base = pos.length / 3, ang = p * Math.PI / 2 + 0.25;
    const ax = Math.cos(ang), az = Math.sin(ang), nx = -az, nz = ax;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const u = i / N, w = j / N, x = (u - 0.5) * s;
      const cup = 0.08 * s * (Math.pow((u - 0.5) * 2, 2) - 0.5) + 0.05 * s * w * w;   // edges and tip curl forward
      pos.push(ax * x + nx * cup, w * s, az * x + nz * cup);
      nor.push(nx, 0.3, nz);
      uv.push((v + u) / NV, w);
      aL.push(w, (p + 1) * 0.5);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = base + j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aLeaf', new Float32BufferAttribute(aL, 2));
  g.setIndex(idx);
  return g;
}
export const SPRAY_VARIANTS = NV;

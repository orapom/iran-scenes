// The orsis of the hashti pavilion: the great sash windows at the ends of the three shahneshins, 4.5 m wide under a
// blunt pointed arch to 7.4 m. Outside (w22, c34): a frame of weathered timber, two mullions, a rail at half height of the
// upper lights, an inner pointed arch with a strip of lattice round it, a band of small panels at the transom, three
// framed sashes below, all filled with fine star lattice, dark behind by day. Inside (w09, w12, w49): the same window as
// coloured glass: great wheels ringed with amber, red six-petalled flowers and cobalt squares above, a border of
// red rosettes on white, small red wheels on cobalt below. By night the upper lights glow outward (w47).
import { ShapeGeometry, ExtrudeGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, BackSide, Color } from 'three';
import { rng } from '../../tex.js';
import { OR } from './layout.js';
import { persianArch, archY, shapeOf, box, merge } from './geom.js';
import { litPatch } from './kahgel.js';
import { shared } from './context.js';

export const meta = {
  id: 'dowlatabad-garden/orsi', name: { fa: 'ارسی شاه‌نشین', en: 'Orsi (sash window) of a shahneshin' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 4.5, d: 0.3, h: 6.6 }, sources: ['refs w22, c34 (outside), w09, w12, w49 (inside), w47 (night)', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 4000 },
};
const { w: W, base: B, spring: SP, apex: AP, transom: TR } = OR, H = AP - B, M = W * 0.173, PX = 200;
const SASH = [[-W / 2 + 0.1, -M - 0.05], [-M + 0.05, M - 0.05], [M + 0.05, W / 2 - 0.1]];
const X = (u) => (u + W / 2) * PX, Y = (y) => (AP - y) * PX;
const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * PX); c.height = Math.round(H * PX); return c; };
const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

function glassCanvas() {
  const c = mk(), g = c.getContext('2d'), r = rng(49), disc = (u, y, d, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(u), Y(y), d * PX, 0, 6.29); g.fill(); };
  const red = ['#e01c1c', '#c81420', '#f03a24'], blue = ['#1420c8', '#2030e0', '#1a50d8'], pale = ['#bcd8d8', '#e8f0ec', '#8fb8a8'], amb = ['#f0941c', '#f8b430', '#f8e040'], grn = ['#4a8a68', '#2a7a50'];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lead = (w = 0.008) => { g.strokeStyle = '#070504'; g.lineWidth = w * PX; };
  const wheel = (u, y, R, n, cols, rim) => {   // wedges round a hub inside a ring of beads
    if (rim) { const m = Math.round(n * 1.7), a0 = r(); for (let k = 0; k < m; k++) { const a = (k + a0) / m * 6.2832, b = (k + 1 + a0) / m * 6.2832; g.fillStyle = pick(rim); g.beginPath(); g.arc(X(u), Y(y), R * PX, a, b); g.arc(X(u), Y(y), R * 0.72 * PX, b, a, true); g.closePath(); g.fill(); lead(); g.stroke(); } }
    const q = rim ? R * 0.72 : R; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; g.fillStyle = pick(cols[k % cols.length]); g.beginPath(); g.moveTo(X(u), Y(y)); g.arc(X(u), Y(y), q * PX, a, b); g.closePath(); g.fill(); lead(); g.stroke(); }
  };
  const flower = (u, y, R, col) => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; wheel(u + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.36, 6, [col]); } disc(u, y, R * 0.3, pick(red)); lead(); g.beginPath(); g.arc(X(u), Y(y), R * 0.3 * PX, 0, 6.29); g.stroke(); };
  g.fillStyle = '#100a07'; g.fillRect(0, 0, c.width, c.height);
  const arch = (ins, foot) => { const p = persianArch(-W / 2 + ins, W / 2 - ins, foot, SP, AP - SP - ins * 0.8, 16); g.beginPath(); p.forEach(([u, y], i) => (i ? g.lineTo(X(u), Y(y)) : g.moveTo(X(u), Y(y)))); g.closePath(); };
  // the border of the upper lights: red rosettes on white, green between
  const rosette = (u, y) => { disc(u, y, 0.105, '#e8ead8'); wheel(u, y, 0.085, 8, [red, pale]); disc(u, y, 0.028, '#7a0c14'); };
  g.save(); arch(0.12, TR + 0.1); g.clip(); g.fillStyle = '#6a8a5a'; g.fillRect(0, 0, c.width, c.height);
  for (let u = -W / 2 + 0.24; u < W / 2 - 0.1; u += 0.224) rosette(u, TR + 0.24);
  for (let y = TR + 0.46; y < SP; y += 0.22) for (const s of [-1, 1]) rosette(s * (W / 2 - 0.24), y);
  for (let u = -W / 2 + 0.24; u < W / 2 - 0.2; u += 0.13) rosette(u, archY(u, W, SP, AP - SP) - 0.24 - Math.abs(u) * 0.03);
  g.restore();
  // the field: wheels in columns, flowers between them, cobalt squares in the gaps
  g.save(); arch(0.36, TR + 0.36); g.clip(); g.fillStyle = '#1622c4'; g.fillRect(0, 0, c.width, c.height);
  const DX = 0.62, DY = 0.49;
  for (let j = -1; j < 9; j++) for (let i = -4; i <= 4; i++) { const u = i * DX, y = TR + 0.4 + j * DY; if ((i + j) % 2) { g.fillStyle = pick(blue); g.fillRect(X(u - 0.1), Y(y + 0.1), 0.2 * PX, 0.2 * PX); lead(); g.strokeRect(X(u - 0.1), Y(y + 0.1), 0.2 * PX, 0.2 * PX); flower(u, y, 0.29, r() < 0.7 ? red : grn.concat(pale)); } }
  for (let j = -1; j < 9; j++) for (let i = -4; i <= 4; i++) if (!((i + j) % 2)) wheel(i * DX, TR + 0.4 + j * DY, 0.34, 12, [red, blue, pale], j % 4 ? amb : [amb[2], pale[1]]);
  g.restore();
  // the sashes: small red wheels on cobalt, a border of cobalt squares on orange
  for (const [a, b] of SASH) {
    const u0 = a + 0.12, u1 = b - 0.12, y0 = B + 0.16, y1 = TR - 0.12; g.fillStyle = '#b8642a'; g.fillRect(X(u0), Y(y1), (u1 - u0) * PX, (y1 - y0) * PX);
    const n = Math.round((u1 - u0) / 0.09), m = Math.round((y1 - y0) / 0.09); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (!i || !j || i === n - 1 || j === m - 1) { g.fillStyle = pick(blue); g.fillRect(X(u0 + (i + 0.18) * (u1 - u0) / n), Y(y0 + (j + 0.82) * (y1 - y0) / m), 0.055 * PX, 0.055 * PX); }
    const A = u0 + 0.12, C = u1 - 0.12, D = y0 + 0.12, E = y1 - 0.12; g.save(); g.beginPath(); g.rect(X(A), Y(E), (C - A) * PX, (E - D) * PX); g.clip(); g.fillStyle = '#1c22b4'; g.fillRect(0, 0, c.width, c.height);
    const s = (C - A) / 3; for (let j = -1; j < 12; j++) for (let i = -1; i < 5; i++) { const u = A + (i + 0.5) * s, y = D + (j + 0.5) * s; disc(u + s / 2, y + s / 2, 0.035, '#f0d848'); if ((i + j) % 2) wheel(u, y, s * 0.42, 8, [red, amb.slice(0, 1).concat(red)], [pale[1], amb[2], grn[0]]); else flower(u, y, s * 0.4, blue.concat(red)); }
    g.restore();
  }
  return c;
}
function latticeCanvas() {
  const c = mk(), g = c.getContext('2d'), r = rng(22); g.fillStyle = '#120c08'; g.fillRect(0, 0, c.width, c.height);
  const star = (u, y, S, lw) => {   // a square of strapwork: an eight-point star, its points run on to the corners and sides
    g.lineWidth = lw * PX; const q = (a, R) => [X(u + Math.cos(a) * R), Y(y + Math.sin(a) * R)];
    g.beginPath(); for (let k = 0; k <= 16; k++) g[k ? 'lineTo' : 'moveTo'](...q(k * Math.PI / 8, S * (k % 2 ? 0.17 : 0.3))); g.stroke();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, e = S * (k % 2 ? 0.7 : 0.5); g.beginPath(); g.moveTo(...q(a, S * 0.3)); g.lineTo(...q(a - 0.16, S * 0.42)); g.lineTo(...q(a, e)); g.lineTo(...q(a + 0.16, S * 0.42)); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(...q(a + 0.16, S * 0.42)); g.lineTo(...q(a + Math.PI / 4 - 0.16, S * 0.42)); g.stroke(); }
    g.strokeRect(X(u - S / 2), Y(y + S / 2), S * PX, S * PX);
  };
  for (const [col, lw] of [['#2c1d12', 0.03], ['#80603f', 0.0165]]) {
    g.strokeStyle = col;
    for (let i = -5; i <= 5; i++) for (let j = 0; j < 9; j++) star(i * 0.44, TR + 0.55 + j * 0.44, 0.44, lw);
    for (const [a, b] of SASH) for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const S = (b - a - 0.4) / 2; star(a + 0.2 + (i + 0.5) * S, B + 0.42 + (j + 0.5) * S, S, lw * 0.85); }
    // the fine strips: round the inner arch, at the transom, round the sashes
    g.lineWidth = lw * PX * 0.8; for (let u = -W / 2; u < W / 2; u += 0.07) for (const y of [TR + 0.08, ...[0, 1, 2, 3, 4].map((k) => B + 0.14 + k * 0.07), TR - 0.2]) { g.beginPath(); g.moveTo(X(u), Y(y)); g.lineTo(X(u + 0.07), Y(y + 0.16)); g.moveTo(X(u + 0.07), Y(y)); g.lineTo(X(u), Y(y + 0.16)); g.stroke(); }
  }
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '190,150,105' : '10,6,4'},${0.04 + r() * 0.05})`; g.fillRect(r() * c.width, r() * c.height, 1 + r() * 2, 5 + r() * 30); }
  return c;
}
const band = (ins, t, foot, w0, w1) => {   // a strip of timber along the arch
  const mkp = (d) => persianArch(-W / 2 + d, W / 2 - d, foot, SP, AP - SP - d * 0.8, 14), s = shapeOf([...mkp(ins), ...mkp(ins + t).reverse()]);
  const g = new ExtrudeGeometry(s, { depth: w1 - w0, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, w0); const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q;
};
function timber() {
  const P = [], a = -0.36, f = -0.24, rail = (y, h, d = 0) => P.push(box(-W / 2 + 0.05, W / 2 - 0.05, y - h / 2, y + h / 2, a, f + d));
  P.push(band(0, 0.13, B, a, f + 0.03), band(0.33, 0.07, TR + 0.3, a, f), box(-W / 2 + 0.33, W / 2 - 0.33, TR + 0.27, TR + 0.34, a, f));
  rail(TR, 0.12, 0.03); rail(TR + 0.27, 0.05); rail(B + 0.05, 0.12, 0.04);
  for (const m of [-M, M]) P.push(box(m - 0.055, m + 0.055, B, archY(m, W, SP, AP - SP) - 0.06, a, f + 0.02));
  const y2 = 5.15; P.push(box(-W / 2 + 0.1, W / 2 - 0.1, y2 - 0.035, y2 + 0.035, a, f + 0.01));
  for (const [u, v] of SASH) {   // each sash: a frame, an inner frame, a cross rail
    for (const [q0, q1, y0, y1] of [[u, u + 0.09, B, TR], [v - 0.09, v, B, TR], [u, v, B + 0.08, B + 0.17], [u, v, TR - 0.12, TR - 0.05], [u + 0.17, u + 0.21, B + 0.17, TR - 0.1], [v - 0.21, v - 0.17, B + 0.17, TR - 0.1], [u + 0.09, v - 0.09, B + 0.36, B + 0.4], [u + 0.09, v - 0.09, TR - 0.3, TR - 0.26], [u + 0.17, v - 0.17, (B + TR) / 2 - 0.02, (B + TR) / 2 + 0.02]]) P.push(box(q0, q1, y0, y1, a, f - 0.02));
  }
  return merge(P);
}
export function build(ctx) {
  const { U } = shared(ctx), glassT = tex(glassCanvas()), latT = tex(latticeCanvas());
  const face = new ShapeGeometry(shapeOf(persianArch(-W / 2, W / 2, B, SP, AP - SP, 14))), p = face.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + W / 2) / W; uv[i * 2 + 1] = (p.getY(i) - B) / H; }
  face.setAttribute('uv', new Float32BufferAttribute(uv, 2)); face.translate(0, 0, -0.33);
  const outMat = new MeshStandardMaterial({ map: latT, emissiveMap: glassT, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7 });
  // by night the glass glows from the lamps inside: strong above, fainter through the sashes (w47)
  outMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `vec4 eC = texture2D(emissiveMap, vEmissiveMapUv); float latW = smoothstep(0.05, 0.13, diffuseColor.r + diffuseColor.g);
    totalEmissiveRadiance *= eC.rgb * mix(0.2, 1.0, smoothstep(${((TR - B) / H - 0.01).toFixed(3)}, ${((TR - B) / H + 0.02).toFixed(3)}, vEmissiveMapUv.y)) * (1.0 - 0.8 * latW);`); };
  const inMat = new MeshBasicMaterial({ map: glassT, side: BackSide });
  const wood = new MeshStandardMaterial({ color: 0x6b4d31, roughness: 0.8 }); litPatch(wood, U, 'orsi-wood', 0.45);
  const tg = timber(), day = new Color(1.25, 1.2, 1.15), nightC = new Color(0.1, 0.09, 0.09), G = new Group();
  const make = () => { const g = new Group(), t = new Mesh(tg, wood); t.castShadow = t.receiveShadow = true; const o = new Mesh(face, outMat); o.castShadow = o.receiveShadow = true; g.add(t, o, new Mesh(face, inMat)); return g; };
  G.add(make()); G.userData.applyColors = (col, night) => { outMat.emissiveIntensity = 0.62 * U.uLamp.value; inMat.color.copy(day).lerp(nightC, night); };
  G.make = make; G.glass = glassT; return G;
}

// The orsi of the hashti pavilion: the great sash window in the middle arch of the south front (refs c37 frontal,
// w22 close, w47 night). A blunt pointed (four-centred) arch 6.1 m wide, springing at 6.6 m with its apex at 8.9 m
// (c37, measured on the 17 m face); inside it a timber frame: a moulded arch band, an inner pointed arch, two
// mullions running the full height, a transom at 4.4 m with a strip of small panels over it; above the transom three
// lights of girih (eight-point star) lattice with coloured glass behind; below it three sashes of the same lattice in
// framed panels (w22). By day the glass is near black behind dark brown wood; by night it glows warm, the upper lights
// in muted red, blue and amber rosettes, the lower ones amber (w47).
// Local frame: u along the face (x), y up, w out of the face; the pavilion places the group on the front face.
import {
  Shape, ShapeGeometry, ExtrudeGeometry, BoxGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial,
  CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'dowlatabad-garden/orsi', name: { fa: 'ارسی تالار هشتی', en: 'The orsi (sash window) of the pavilion' },
  kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 6.1, d: 0.3, h: 8.9 },
  sources: ['refs c37 (frontal, measured), w22 (close, the frame and lattice), w47 (night glow)'],
  budget: { tris: 3000 },
};

export const ORSI = { w: 6.1, base: 0.35, spring: 6.6, apex: 8.9, transom: 4.4, glassW: -0.6 };

// a blunt pointed arch: two elliptic arcs, vertical at the springing, meeting in a point at the apex; points run
// clockwise like archPts in pavilion.js: up the left jamb, over, down the right jamb
export function persianArch(xa, xb, yb, spring, rise, seg = 14, k = 0.22) {
  const w = xb - xa, a = (0.5 + k) * w;
  const ct = (0.5 * w - a) / a, st = Math.sqrt(1 - ct * ct), b = rise / st, th = Math.acos(ct);
  const pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (th - Math.PI) * i / seg; pts.push([xa + a + a * Math.cos(t), spring + b * Math.sin(t)]); }
  for (let i = seg - 1; i >= 1; i--) { const t = Math.PI + (th - Math.PI) * i / seg; pts.push([xb - a - a * Math.cos(t), spring + b * Math.sin(t)]); }
  pts.push([xb, spring], [xb, yb]);
  return pts;
}

// the y of the arch's intrados at u (for clipping the lattice and fitting the frame)
function archY(u, W, spring, rise, k = 0.22) {
  const a = (0.5 + k) * W, x = W / 2 - Math.abs(u);           // distance in from the jamb
  const ct = (x - a) / a, st = Math.sqrt(Math.max(0, 1 - ct * ct)), th0 = Math.acos((0.5 * W - a) / a);
  return spring + rise / Math.sin(th0) * st;
}

// the lattice: one canvas for the day colour (wood over dark glass) and one for the night glow
function latticeTextures(W, H) {
  const PX = 150, CW = Math.round(W * PX), CH = Math.round(H * PX);
  const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
  const ca = mk(), cg = mk(), a = ca.getContext('2d'), g = cg.getContext('2d'), r = rng(718);
  const X = (u) => (u + W / 2) * PX, Y = (y) => (H - y) * PX;
  // glass: day near black with a tint; night the glow colours (muted, w47)
  const dayGlass = ['#1d0f0b', '#0e1018', '#231a0d', '#0f140f', '#1a1714'];
  const upGlow = ['#c8402c', '#3a5ccc', '#e0a038', '#d06a2c', '#e8c070', '#4a8a50'];
  const loGlow = ['#d89040', '#c87a34', '#e0a850', '#b85a30'];
  a.fillStyle = '#16100c'; a.fillRect(0, 0, CW, CH); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
  const T = ORSI.transom - ORSI.base;
  // glass cells: a grid of 0.3 m, each cell's colour by its star; upper lights get rosettes of colour
  const S = 0.3;
  for (let y = 0; y < H; y += S / 2) for (let u = -W / 2; u < W / 2; u += S / 2) {
    const up = y > T, ci = Math.floor((u + W / 2) / S), cj = Math.floor(y / S);
    const ring = (ci + cj) % 3;
    a.fillStyle = dayGlass[(ci * 7 + cj * 3) % dayGlass.length]; a.fillRect(X(u), Y(y + S / 2), S / 2 * PX + 1, S / 2 * PX + 1);
    const L = up ? upGlow[(ring * 2 + (cj % 2)) % upGlow.length] : loGlow[(ci + cj) % loGlow.length];
    g.globalAlpha = 0.55 + r() * 0.35; g.fillStyle = L; g.fillRect(X(u), Y(y + S / 2), S / 2 * PX + 1, S / 2 * PX + 1);
  }
  g.globalAlpha = 1;
  // the girih: in every 0.3 m cell an eight-point star (two squares) and the lines joining stars across the cells
  const line = (ctx, w) => { ctx.lineWidth = w; ctx.lineJoin = 'miter'; };
  for (const [ctx, col, lw] of [[a, '#4a3020', 0.024], [g, '#000', 0.03]]) {
    ctx.strokeStyle = col; line(ctx, lw * PX);
    for (let cy = S / 2; cy < H + S; cy += S) for (let cu = -W / 2 + S / 2; cu < W / 2 + S; cu += S) {
      const R = S * 0.33, ri = R * 0.55;
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) { const t = k * Math.PI / 8 + Math.PI / 8, rr = k % 2 ? ri : R; const px = X(cu + Math.cos(t) * rr), py = Y(cy + Math.sin(t) * rr); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
      // the four arms out to the cell's edges (the strapwork between the stars)
      for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.moveTo(X(cu + Math.cos(t) * R * 1.05), Y(cy + Math.sin(t) * R * 1.05)); ctx.lineTo(X(cu + Math.cos(t) * S * 0.7071), Y(cy + Math.sin(t) * S * 0.7071)); ctx.stroke(); }
    }
  }
  // wear: the wood a little paler and dusty in streaks
  for (let k = 0; k < 500; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '170,130,90' : '10,6,4'},${0.04 + r() * 0.05})`; a.fillRect(r() * CW, r() * CH, 1 + r() * 2, 5 + r() * 30); }
  const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: tex(ca), glow: tex(cg) };
}

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
// a band of timber following an arch outline (outer pts, inset by t), w from w0 to w1
function archBand(W, spring, rise, base, t, w0, w1, inset = 0) {
  const o = persianArch(-W / 2 + inset, W / 2 - inset, base, spring, rise - inset * 0.4, 16);
  const i = persianArch(-W / 2 + inset + t, W / 2 - inset - t, base, spring, rise - inset * 0.4 - t * 0.85, 16);
  const s = new Shape(); o.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y)));
  // close along the inner outline backwards so the band is a horseshoe strip
  for (let k = i.length - 1; k >= 0; k--) s.lineTo(i[k][0], i[k][1]);
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: w1 - w0, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, w0);
  return g.toNonIndexed();
}

export function build({ U, litPatch } = {}) {
  const { w: W, base, spring, apex, transom: TR, glassW } = ORSI, rise = apex - spring, H = apex - base;
  const G = new Group();
  // ---- the glazed lattice: one shape the size of the arch, its uv over the canvases
  const tx = latticeTextures(W, H);
  const pts = persianArch(-W / 2, W / 2, base, spring, rise);
  const sh = new Shape(); pts.forEach(([x, y], k) => (k ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
  const sg = new ShapeGeometry(sh).toNonIndexed(), p = sg.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + W / 2) / W; uv[i * 2 + 1] = (p.getY(i) - base) / H; }
  sg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); sg.translate(0, 0, glassW);
  const glassMat = new MeshStandardMaterial({ map: tx.map, emissiveMap: tx.glow, emissive: 0xffffff, emissiveIntensity: 0.0, roughness: 0.3, metalness: 0.0, side: DoubleSide });   // seen from the talar too
  const glass = new Mesh(sg, glassMat); glass.receiveShadow = true; G.add(glass);

  // ---- the timber: arch band, inner arch, mullions, transom and its strip of little panels, the sash frames
  const wf = glassW + 0.005, wt = glassW + 0.13, parts = [];
  parts.push(archBand(W, spring, rise, base, 0.2, wf, wt + 0.04));                 // the outer moulded band
  parts.push(archBand(W, spring, rise, TR + 0.4, 0.09, wf, wt, 0.55));              // the inner pointed arch
  const m1 = -W / 6, m2 = W / 6;
  for (const m of [m1, m2]) parts.push(box(m - 0.07, m + 0.07, base, archY(m, W, spring, rise) - 0.05, wf, wt));
  parts.push(box(-W / 2 + 0.1, W / 2 - 0.1, TR - 0.08, TR + 0.08, wf, wt + 0.02));                  // the transom
  parts.push(box(-W / 2 + 0.1, W / 2 - 0.1, TR + 0.36, TR + 0.44, wf, wt));                         // the strip's top rail
  for (let u = -W / 2 + 0.2; u < W / 2 - 0.15; u += 0.32) parts.push(box(u - 0.025, u + 0.025, TR + 0.08, TR + 0.36, wf, wt - 0.03));
  // the lower sashes: each a frame with a middle rail; the bottom rail and a sill
  for (const [u0, u1] of [[-W / 2 + 0.1, m1 - 0.07], [m1 + 0.07, m2 - 0.07], [m2 + 0.07, W / 2 - 0.1]]) {
    const t = 0.08;
    parts.push(box(u0, u0 + t, base, TR, wf, wt - 0.02), box(u1 - t, u1, base, TR, wf, wt - 0.02));
    parts.push(box(u0, u1, base + 0.55, base + 0.65, wf, wt - 0.02), box(u0, u1, 2.35, 2.43, wf, wt - 0.03));
    parts.push(box(u0 + 0.12, u1 - 0.12, base + 0.15, base + 0.5, wf, wf + 0.05));                   // the solid kick panel
  }
  // the upper lights' vertical bars between the mullions and the arch (two in each light)
  for (const u of [-W / 2 + W / 9 * 0.5 + W / 18, 0 - W / 18, W / 18, W / 2 - W / 9 * 0.5 - W / 18]) parts.push(box(u - 0.03, u + 0.03, TR + 0.44, archY(u, W, spring, rise) - 0.1, wf, wt - 0.05));
  parts.push(box(-W / 2 - 0.05, W / 2 + 0.05, base - 0.05, base + 0.04, wf, wt + 0.08));             // the sill
  const wood = new MeshStandardMaterial({ color: 0x3e2717, roughness: 0.75, metalness: 0 });
  if (litPatch) litPatch(wood, U, 'orsi-wood', 0.5);
  const tg = mergeGeometries(parts.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; }));
  const timber = new Mesh(tg, wood); timber.castShadow = timber.receiveShadow = true; G.add(timber);
  return { group: G, glassMat, pts };
}
export { archY };

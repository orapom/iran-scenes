// The mirror hall of the Marble Throne, open to the garden: dark, sparkling walls of mirror mosaic with tall mirror
// panels and arched windows of brown wooden lattice, a mirrored frieze and cornice, a ceiling of big dark mirrors in
// thin orange wooden bars, gilt spandrels, and in the back wall a pointed arch 1.4 m deep whose lattice window is a dark
// field with a few thin white ogee strips and one eight-pointed star (refs/m09, m13, m14, m16, refs3/flickr_f29).
import { PlaneGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial, MeshPhysicalMaterial, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, archPts } from './paint.js';
import { plate, rect, quad } from './geo.js';
import { litPatch, mirrorMaterial } from './materials.js';
import { D, ZF } from './facade.js';
import { alone } from './alone.js';

export const meta = {
  id: 'golestan-palace/hall', name: { fa: 'ایوان آینه‌کاری تخت مرمر', en: 'Mirror hall of the Marble Throne' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 14, d: 8.5, h: 9.3 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 400 },
};
const { OPEN, PLAT, EAVE, WALL_D } = D, ARCH_SP = 4.5, ARCH_SH = 0.2, AW = 3.3;
const DEEP = 7.1, RD = 1.4, y0 = PLAT, y1 = EAVE - 0.6;

function paintWalls() {
  // an atlas 28 x 14 m: the back wall (14 x 9.3) on the left half; a side wall (7 x 9.3) and the ceiling on the right
  const p = painter(2048, 1024, 28, 14, 0, 2711), { fill, stroke, rectPts, R, r, pick } = p, sy = 14 / (y1 - y0);
  const mirrors = (xa, xb, ya, yb, c = 0.2) => {
    fill(rectPts(xa, xb, ya * sy, yb * sy), '#2b2824', 0, 0.2, 0.5);
    for (let y = ya, j = 0; y < yb; y += c, j++) for (let x = xa; x < xb - 0.01; x += c) {
      const cx = x + c / 2, cy = (y + c / 2) * sy, q = c * 0.5, k = r(), pts = (j + Math.round(x / c)) % 2 ? [[cx - q, cy - q * sy], [cx + q, cy - q * sy], [cx + q, cy + q * sy], [cx - q, cy + q * sy]] : [[cx, cy - q * sy], [cx + q, cy], [cx, cy + q * sy], [cx - q, cy]];
      fill(pts, k < 0.1 ? '#a08a58' : k < 0.28 ? '#a3a7a2' : k < 0.6 ? '#7d827d' : '#565954', 1, k, 0.7); stroke(pts, '#2a241c', 0.014);
    }
  };
  const band = (xa, xb, y, h, col) => { fill(rectPts(xa, xb, y * sy, (y + h) * sy), col, 0.2, 0.4, 0.75); for (let x = xa; x < xb; x += 0.18) fill([[x + 0.02, (y + 0.02) * sy], [x + 0.16, (y + 0.02) * sy], [x + 0.09, (y + h - 0.02) * sy]], '#8f8560', 0.6, r(), 0.7); };
  // tall single mirrors: grey-green glass that holds the garden's light, in a carved dark frame
  const glass = (xa, xb, ya, yb) => { fill(rectPts(xa, xb, ya * sy, yb * sy), '#c9cdc4', 1, 0.5, 0.6); for (let k = 0; k < 8; k++) fill(rectPts(xa, xb, (ya + (yb - ya) * k / 8) * sy, (ya + (yb - ya) * (k + 1) / 8) * sy), pick(['#bfc6bc', '#d8dad0', '#a4aba0']), 1, 0.45 + 0.1 * r(), 0.6); stroke(rectPts(xa, xb, ya * sy, yb * sy), '#241d16', 0.1, 0.8); stroke(rectPts(xa, xb, ya * sy, yb * sy), '#8f7b4a', 0.03); };
  const lattice = (c, w, ya, sp) => { // an arched window of wooden lattice
    const n = archPts(c - w / 2, c + w / 2, ya * sy, sp * sy, 12, 0.2); fill(n, '#5a4434', 0, 0.5, 0.45);
    p.clip(n, () => { for (let y = ya, j = 0; y < sp + w; y += 0.16, j++) for (let x = c - w / 2 + (j % 2) * 0.12; x < c + w / 2; x += 0.24) fill([[x, (y - 0.06) * sy], [x + 0.08, y * sy], [x, (y + 0.06) * sy], [x - 0.08, y * sy]], pick(['#c9b998', '#8a7a62', '#2a2622', '#a1503a']), 0.3, 0.4, 0.6); });
    stroke(n, '#b7ad93', 0.07); stroke(n, '#241d16', 0.025);
  };
  mirrors(0, 14, 0, 9.3);
  band(0, 14, 7.0, 0.35, '#1f1a15'); band(0, 14, 8.75, 0.5, '#241d16'); band(0, 14, 0, 0.22, '#1f1a15');
  // gilt spandrels over the arch
  const sp0 = rectPts(3.1, 10.9, ARCH_SP * sy, 6.95 * sy); fill(sp0, '#7f6334', 0.45, 0.4, 0.6);
  p.clip(sp0, () => { for (let k = 0; k < 420; k++) { const x = R(3.1, 10.9), y = R(ARCH_SP, 7) * sy; fill([[x, y - 0.09], [x + 0.08, y], [x, y + 0.09], [x - 0.08, y]], pick(['#c39a4a', '#5a4a34', '#b06a3a', '#d6c9a0', '#3a3a40']), 0.5, r(), 0.7); } });
  const arch = (e) => { const w = 7 - AW - e, pts = archPts(w, 14 - w, 0, 1, 16, ARCH_SH); return pts.map(([x, y]) => [x, y <= 0 ? 0 : (ARCH_SP + (y - 1)) * sy]); };
  stroke(arch(0.32), '#17130f', 0.5); stroke(arch(0.12), '#b8b09a', 0.09); stroke(arch(0.55), '#8f7b4a', 0.05);
  for (const s of [-1, 1]) { glass(7 + s * 4.55 - 0.55, 7 + s * 4.55 + 0.55, 1.5, 5.2); lattice(7 + s * 6.1, 1.0, 1.9, 4.6); mirrors(7 + s * 6.1 - 0.6, 7 + s * 6.1 + 0.6, 0.3, 1.6, 0.1); }
  // the side wall: windows of lattice and tall mirrors over low doors
  mirrors(14, 21, 0, 9.3); band(14, 21, 7.0, 0.35, '#1f1a15'); band(14, 21, 8.75, 0.5, '#241d16');
  for (const c of [15.6, 19.4]) { glass(c - 0.55, c + 0.55, 3.1, 6.4); const d = archPts(c - 0.6, c + 0.6, 0, 2.0 * sy, 10, 0.2); fill(d, '#1c1916', 0, 0.5, 0.4); stroke(d, '#8f7b4a', 0.05); }
  lattice(17.5, 1.2, 1.8, 5.2);
  // the ceiling: long dark mirrors in thin orange bars
  fill(rectPts(21, 28, 0, 14), '#7a3f1a', 0, 0.5, 0.7);
  for (let y = 0; y < 14; y += 0.875) for (let x = 21; x < 28; x += 0.5) fill(rectPts(x + 0.025, x + 0.475, y + 0.04, y + 0.835), pick(['#3a3d3b', '#4b4f4c', '#5f645f', '#2c2e2d']), 1, 0.4 + 0.2 * r(), 0.6);
  return p;
}

// the lattice window of the arch
function paintLattice(w, h) {
  const p = painter(1024, Math.round(1024 * h / w), w, h, -w / 2, 3911), { fill, stroke, rectPts } = p;
  fill(rectPts(-w / 2, w / 2, 0, h), '#0f0d0b', 0.2, 0.3, 0.4);
  for (let y = 0, j = 0; y < h + 0.3; y += 0.15, j++) for (let x = -w / 2 + (j % 2) * 0.13; x < w / 2 + 0.2; x += 0.26) stroke([[x, y - 0.13], [x + 0.115, y], [x, y + 0.13], [x - 0.115, y]], '#2f2419', 0.024, 0.55);
  const W = '#f4f1e6', strip = (pts, open = true) => { stroke(pts, '#15110c', 0.14, 0.6, open); stroke(pts, W, 0.085, 0.8, open); };
  const cy = 3.0, sq = (rot, q) => [0, 1, 2, 3].map((k) => { const t = rot + k * Math.PI / 2; return [Math.cos(t) * q, cy + Math.sin(t) * q]; });
  strip(sq(0, 0.62), false); strip(sq(Math.PI / 4, 0.62), false);
  const og = (x0, s, y0b, len) => { const L = []; for (let k = 0; k <= 30; k++) { const t = k / 30; L.push([x0 + s * 0.72 * Math.sin(t * Math.PI) ** 1.6, y0b + len * t]); } return L; };
  for (const s of [-1, 1]) { for (const x of [0, s * 1.44, s * 2.88]) for (let k = -1; k < 3; k++) strip(og(x, s, cy + 0.62 + (k - (x ? 0.5 : 0)) * 2.4 - (x ? 0 : k < 0 ? 1.24 : 0), x ? 2.4 : 1.7)); }
  strip([[-w / 2, 1.25], [w / 2, 1.25]]);
  for (let x = -w / 2 + 0.5; x < w / 2; x += 0.95) { const q = archPts(x - 0.33, x + 0.33, 0.12, 0.7, 8, 0.2); fill(q, '#221c17', 0.5, 0.4, 0.5); stroke(q, '#a79f8c', 0.03); }
  return p;
}

export function hall(U, stoneTex) {
  const G = new Group(), tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  const I = paintWalls(), zf = ZF - WALL_D, zb = zf - DEEP, archH = archPts(-AW, AW, y0, y0 + ARCH_SP, 16, ARCH_SH), g = [];
  { const b = plate(rect(-OPEN, OPEN, y0, y1), [archH], zb), p = b.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + OPEN) / (2 * OPEN) * 0.5; uv[i * 2 + 1] = (p.getY(i) - y0) / (y1 - y0); }
    b.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.push(b); }
  { // the arch's soffit and jambs
    const pos = [], uv = []; let sA = 0;
    for (let i = 0; i < archH.length - 1; i++) { const [xa, ya] = archH[i], [xb, yb] = archH[i + 1], dl = Math.hypot(xb - xa, yb - ya), v0 = 0.18 + (sA % 9) / 16, v1 = v0 + dl / 16; sA += dl;
      pos.push(xa, ya, zb, xb, yb, zb - RD, xb, yb, zb, xa, ya, zb, xa, ya, zb - RD, xb, yb, zb - RD); uv.push(0.5, v0, 0.55, v1, 0.5, v1, 0.5, v0, 0.55, v0, 0.55, v1); }
    const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(pos, 3)); b.setAttribute('uv', new Float32BufferAttribute(uv, 2)); b.computeVertexNormals(); g.push(b); }
  g.push(quad([[-OPEN, y0, zf], [-OPEN, y0, zb], [-OPEN, y1, zb], [-OPEN, y1, zf]], [[0.5, 0], [0.75, 0], [0.75, 1], [0.5, 1]]));
  g.push(quad([[OPEN, y0, zb], [OPEN, y0, zf], [OPEN, y1, zf], [OPEN, y1, zb]], [[0.75, 0], [0.5, 0], [0.5, 1], [0.75, 1]]));
  g.push(quad([[-OPEN, y1, zb], [OPEN, y1, zb], [OPEN, y1, zf], [-OPEN, y1, zf]], [[0.75, 0], [0.75, 1], [1, 1], [1, 0]]));
  const mat = mirrorMaterial(tex(I.ca, true), tex(I.cd, false), U); mat.side = DoubleSide;
  const walls = new Mesh(mergeGeometries(g.map((q) => (q.index ? q.toNonIndexed() : q))), mat); walls.receiveShadow = true; G.add(walls);
  const LH = 8.2, lp = paintLattice(2 * AW, LH), lm = mirrorMaterial(tex(lp.ca, true), tex(lp.cd, false), U);
  G.add(new Mesh(new PlaneGeometry(2 * AW, LH).translate(0, y0 + LH / 2, zb - RD), lm));
  const fm = new MeshStandardMaterial({ color: 0xb9ad9c, roughness: 0.35, map: stoneTex?.map || null }); litPatch(fm, U, 'hallfloor', 0.6);
  const f = new Mesh(new PlaneGeometry(2 * OPEN, DEEP + RD).rotateX(-Math.PI / 2).translate(0, PLAT + 0.005, zf - (DEEP + RD) / 2), fm); f.receiveShadow = true; G.add(f);
  // the low glass screen across the front
  const glass = new Mesh(new PlaneGeometry(2 * OPEN - 0.6, 1.15), new MeshPhysicalMaterial({ color: 0xcfe0e0, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.2, side: DoubleSide, depthWrite: false }));
  glass.position.set(0, PLAT + 0.6, ZF - 0.9); G.add(glass);
  return { group: G, mats: [mat, lm], back: zb };
}
export function build() { return alone((U, stone) => hall(U, stone).group.translateZ(-ZF)); }

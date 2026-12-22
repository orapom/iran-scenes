// The tile front of the Marble Throne building, one half of it (the other is its mirror image): from the iwan's stone
// pier a recessed door up a short stair under a tall pointed tile panel; a brick pier with a downpipe; a wide bay of
// three round-headed timber windows on each floor, the lower three under one great tiled arch (blue border, yellow
// scrolls and roses on turquoise, an oval vent, two landscapes, lion roundels); another narrow bay; and then the lower
// outer wing of square-headed windows in pale tile (refs/m09, m10, m15, refs3/flickr_f29). One painted sheet, 28.4 x
// 13.2 m, is laid on by x and y; x 21 to 28.2 of the sheet is one bay of the outer wing, repeated.
import { Mesh, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painter, archPts, normalCanvas } from './paint.js';
import { slab, plate, box, rect, mirrorX } from './geo.js';
import { facadeMaterial } from './materials.js';
import { alone } from './alone.js';

export const meta = {
  id: 'golestan-palace/facade', name: { fa: 'نمای کاشی عمارت تخت مرمر', en: 'Tile front of the Marble Throne building' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 70.2, d: 1.8, h: 12.8 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 9000 },
};

export const ZF = -74;
export const D = { OPEN: 7, PIER: 8.6, PLAT: 1.3, LINTEL: 9.6, EAVE: 11.2, WALLTOP: 12.1, CORN: 12.55, COPE: 12.78, MAIN: 20.7, WINGTOP: 10.8, BAY: 7.2, WINGS: 2, WALL_D: 0.32 };
const { OPEN, PIER, PLAT, LINTEL, EAVE, WALLTOP, CORN, COPE, MAIN, WINGTOP, BAY, WALL_D } = D;
const WF = 28.4, HF = 13.2, WX = 21;                    // the sheet's width and height in metres; where the wing's bay starts
const DOOR = 1.6, DOOR_Y = 1.0, DOOR_SP = 3.9;          // the doors beside the piers: width, sill (top of the stair), springing
const TW = 1.08, TGAP = 1.6;                            // triple windows: width, centre spacing
const UP_Y = 6.7, UP_SP = 8.35, LO_Y = 1.25, LO_SP = 3.15;   // upper and lower windows: sill, springing (round heads)
const DOORS = [{ c: 9.85, w: DOOR }, { c: 18.95, w: 1.4 }], TRI = 14.35;

const niche = (b) => archPts(b.c - b.w / 2, b.c + b.w / 2, DOOR_Y, DOOR_SP, 14, 0.12);
const heads = (c, y, sp) => [-TGAP, 0, TGAP].map((e) => archPts(c + e - TW / 2, c + e + TW / 2, y, sp, 10, 0));
const WINW = 1.15, WSP = 2.0, WC = WX + 3.3;             // the wing's square windows
const squares = (x0 = 0) => [-WSP, 0, WSP].flatMap((e) => [[6.3, 8.7], [1.35, 3.8]].map(([a, b]) => rect(x0 + WC + e - WINW / 2, x0 + WC + e + WINW / 2, a, b)));

const PALE = { bg: '#b4cbd6', scrolls: ['#efe6c6', '#e6d08e', '#e9d3c6', '#d2e0e2'], line: '#93aecb', roses: [['#d08aa0', '#f0d3d6'], ['#b77fae', '#e9d5e4'], ['#d9a08a', '#f3dfd0']], leaves: ['#6f9d92', '#7f9cc4', '#5f8a6a'], buds: ['#f3eee0', '#6f8fc4', '#e7a7a8', '#d9b85a'] };
const RICH = { bg: '#74b9c9', scrolls: ['#ecc53a', '#e6bb34', '#f0d058'], line: '#5c7f9a', roses: [['#a8568c', '#e0b4cc'], ['#c86a86', '#f0c6c8'], ['#7f5aa0', '#cdb6da']], leaves: ['#3f7f8a', '#3a62a4', '#4f8a5a'], buds: ['#f3eee0', '#22479a', '#d47f8c'] };
const TALL = { ...RICH, bg: '#93bcd2', scrolls: ['#ecd06a', '#f2e8cc', '#e6c04c'] };
const MAUVE = { bg: '#a3a8c6', scrolls: ['#d9d9e4', '#c0c6d8', '#e2d2d2', '#dcc88e'], line: '#7f86b0', roses: [['#a8689c', '#dcc0d8']], leaves: ['#5f7fb8', '#7a6aa8'], buds: ['#f3eee0', '#d9b85a', '#e7a7a8'] };

function paint() {
  const p = painter(4096, Math.round(4096 * HF / WF), WF, HF, 0, 1711), { fill, stroke, rectPts, brick, stone, dado, sash, floral, vent, landscape, medallion, lozenges, PAL, R } = p;
  brick(0, WF, 0, HF);
  dado(PIER, WX, 0, DOOR_Y); dado(0, PIER + 0.1, 0, PLAT + 0.02, 1.07); dado(WX, WF, 0, DOOR_Y, 0.9);
  // a moulding of darker brick between the floors
  fill(rectPts(PIER, WX, 6.02, 6.12), '#7a5a40', 0, 0.8, 0.8); fill(rectPts(PIER, WX, 6.12, 6.34), '#cdb28c', 0, 0.8, 0.7); fill(rectPts(PIER, WX, 6.34, 6.4), '#6d503a', 0, 0.8, 0.8);
  for (const b of DOORS) {
    const c = b.c, hw = b.w / 2 + 0.14;
    // the tall pointed panel above, in a frame of brick and a cobalt band: a lion roundel in the middle, a vase below
    floral(archPts(c - hw, c + hw, 6.65, 9.75, 14, 0.24), { ...TALL, bw: 0.13, sp: 0.44, fillK: 0.7 });
    medallion({ x: c, y: 8.35, w: 0.95, h: 0.72, kind: 'lion' }); medallion({ x: c, y: 9.9, w: 0.42, h: 0.42, kind: 'rose' });
    // below: a deep pointed niche, a net of lozenges in its head, patterned jambs, a dark wooden door
    floral(rectPts(c - hw, c + hw, DOOR_Y, 5.9), { ...MAUVE, bw: 0.06, sp: 0.34 });
    const n = niche(b); lozenges(n, 0.24);
    fill(rectPts(c - b.w / 2, c + b.w / 2, DOOR_Y, 3.45), '#6b5a48', 0, 0.6, 0.55); lozenges(rectPts(c - b.w / 2, c - b.w / 2 + 0.24, DOOR_Y, 3.4), 0.12); lozenges(rectPts(c + b.w / 2 - 0.24, c + b.w / 2, DOOR_Y, 3.4), 0.12);
    fill(rectPts(c - b.w / 2 + 0.24, c + b.w / 2 - 0.24, DOOR_Y, 3.3), '#6e3312', 0, 0.55, 0.5);
    for (const e of [-1, 1]) for (const [ya, yb] of [[1.15, 2.05], [2.15, 3.15]]) { const xa = c + (e < 0 ? -b.w / 2 + 0.32 : 0.05), xb = xa + b.w / 2 - 0.37; fill(rectPts(xa, xb, ya, yb), '#4a200b', 0, 0.5, 0.42); stroke(rectPts(xa, xb, ya, yb), '#93491c', 0.025, 0.6); }
    fill(rectPts(c - b.w / 2, c + b.w / 2, 3.3, 3.45), '#d9b34a', 0, 0.4, 0.66); stroke(n, '#c9a878', 0.07);
  }
  { // the wide bay
    const c = TRI, X0 = c - 2.82, X1 = c + 2.82;
    floral(rectPts(X0, X1, 6.5, 11.55), { ...PALE, bw: 0.14, borderCol: '#6a8db8', sp: 0.5 });
    for (const e of [-1.75, 0, 1.75]) vent(c + e, 10.85, 0.52, 0.5);
    floral(rectPts(X0, X1, DOOR_Y, 5.95), { ...MAUVE, bw: 0.08, sp: 0.4 });
    const big = archPts(X0 + 0.12, X1 - 0.12, DOOR_Y, 3.1, 24, 0.0);
    floral(big, { ...RICH, bw: 0.24, borderCol: '#4a80b4', sp: 0.56, big: 1.35, fillK: 1 });
    vent(c, 5.02, 0.86, 0.46); for (const e of [-1, 1]) landscape(c + e * 1.18, 4.62, 0.8, 0.46);
    for (const e of [-0.8, 0.8]) for (const y of [2.75]) medallion({ x: c + e, y, w: 0.42, h: 0.34, kind: 'lion' });
    for (const [y, sp] of [[UP_Y, UP_SP], [LO_Y, LO_SP]]) heads(c, y, sp).forEach((h, k) => {
      const e = (k - 1) * TGAP, f = archPts(c + e - TW / 2 - 0.09, c + e + TW / 2 + 0.09, y - 0.05, sp, 12, 0);
      stroke(f, PAL.white, 0.2, 0.55); stroke(f, '#2f5fa8', 0.15, 0.55); stroke(f, '#a9794a', 0.07, 0.7); sash(c + e - TW / 2, c + e + TW / 2, y, sp, 0); void h;
    });
  }
  { // one bay of the lower outer wing: three square windows on each floor, pale blue and yellow tile between, a frieze
    floral(rectPts(WC - 3.05, WC + 3.05, 6.0, 9.1), { ...PALE, bw: 0.1, sp: 0.42 }); floral(rectPts(WC - 3.05, WC + 3.05, 9.25, 10.35), { ...PALE, scrolls: ['#dfc05a', '#e9e0bd'], bw: 0.1, sp: 0.46 });
    floral(rectPts(WC - 3.05, WC + 3.05, DOOR_Y + 0.05, 5.1), { ...PALE, bg: '#8fb2c6', bw: 0.1, sp: 0.42 });
    for (const w of squares()) { const xa = w[0][0], xb = w[1][0], ya = w[0][1], yb = w[2][1]; fill(rectPts(xa - 0.12, xb + 0.12, ya - 0.12, yb + 0.12), '#c9ab82', 0, 0.8, 0.66); p.sashRect(xa, xb, ya, yb); }
    fill(rectPts(WX, WF, WINGTOP - 0.3, WINGTOP + 0.3), '#d9c8a8', 0, 0.7, 0.7);
  }
  // the iwan's stone pier: big plain slabs of greenish-grey stone, rust-streaked
  stone(rectPts(OPEN - 0.02, PIER + 0.02, PLAT, EAVE + 0.05), '#cfc6ac', 1.35);
  for (let k = 0; k < 26; k++) { p.a.fillStyle = `rgba(${p.pick(['170,110,50', '110,120,100', '235,228,205'])},${R(0.08, 0.2)})`; p.a.fillRect(p.X(R(OPEN, PIER - 0.2)), p.Y(R(3, EAVE)), R(0.05, 0.3) * p.P, R(0.6, 2.6) * p.P); }
  // the lintel over the iwan: four rows of small grey glazed panes in dark wooden bars, a pale rosette in each
  fill(rectPts(0, OPEN, LINTEL, EAVE + 0.05), '#2c2520', 0, 0.5, 0.5);
  { const nx = 13, ny = 4, w = OPEN / nx, h = (EAVE - LINTEL - 0.1) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * w, y = LINTEL + 0.06 + j * h, cx = x + w / 2, cy = y + h / 2;
      fill(rectPts(x + 0.045, x + w - 0.045, y + 0.035, y + h - 0.035), p.pick(['#8f948c', '#9a9c90', '#868d88']), 0, 0.22, 0.62);
      medallion({ x: cx, y: cy, w: w * 0.5, h: h * 0.62, kind: 'rose' }); stroke([[x + 0.05, cy], [cx, y + 0.04], [x + w - 0.05, cy], [cx, y + h - 0.04]], 'rgba(230,222,196,.7)', 0.02);
    } }
  fill(rectPts(0, OPEN, LINTEL - 0.06, LINTEL + 0.05), '#6e4a2a', 0, 0.5, 0.7);
  // the cornice: boards between wooden brackets, a black star cut in each, and the thin sheet-metal edge
  fill(rectPts(0, WX, WALLTOP - 0.02, CORN), '#d8c49a', 0, 0.75, 0.7);
  for (let x = 0; x < WX; x += 0.42) { fill(rectPts(x - 0.05, x + 0.05, WALLTOP, CORN), '#6a5238', 0, 0.8, 0.85); const s = []; for (let k = 0; k < 16; k++) { const t = k / 16 * 6.28, q = k % 2 ? 0.06 : 0.13; s.push([x + 0.21 + Math.cos(t) * q, (WALLTOP + CORN) / 2 + Math.sin(t) * q]); } fill(s, '#3a2f24', 0, 0.8, 0.4); }
  fill(rectPts(0, WX, CORN, HF), '#dedcd2', 0, 0.5, 0.6);
  // grime: rain streaks from the cornice, dust settled low
  const { a } = p, L = p.P;
  for (let k = 0; k < 420; k++) { a.fillStyle = `rgba(60,48,36,${R(0.02, 0.07)})`; a.fillRect(p.X(R(PIER, WF)), p.Y(R(8, WALLTOP)), R(0.02, 0.07) * L, R(0.4, 3) * L); }
  const gr = a.createLinearGradient(0, p.Y(2), 0, p.Y(0)); gr.addColorStop(0, 'rgba(120,100,70,0)'); gr.addColorStop(1, 'rgba(120,100,70,0.25)'); a.fillStyle = gr; a.fillRect(0, p.Y(2), 4096, 2 * L);
  return p;
}

const uvs = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / WF; uv[i * 2 + 1] = p.getY(i) / HF; } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
const deepNiche = (n, deep) => { const xs = n.map((q) => q[0]), top = Math.max(...n.map((q) => q[1])) + 0.05, bb = rect(Math.min(...xs) - 0.05, Math.max(...xs) + 0.05, DOOR_Y - 0.05, top); return [slab(bb, [n], ZF - WALL_D, deep), plate(bb, [], ZF - WALL_D - deep)]; };

// the front, its piers, platform, cornice and coping, all from the one sheet
export function facade(U) {
  const P = paint();
  const half = document.createElement('canvas'); half.width = 2048; half.height = Math.round(2048 * HF / WF); half.getContext('2d', { willReadFrequently: true }).drawImage(P.cd, 0, 0, half.width, half.height);
  const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  const mat = facadeMaterial(tex(P.ca, true), tex(normalCanvas(half, 3.0), false), tex(half, false), U);
  const wins = [...heads(TRI, UP_Y, UP_SP), ...heads(TRI, LO_Y, LO_SP)], doors = DOORS.map(niche), H = [];
  H.push(slab(rect(OPEN, MAIN, -0.3, WALLTOP), [...wins, ...doors], ZF, WALL_D), plate(rect(OPEN, MAIN, -0.3, WALLTOP), doors, ZF - WALL_D));
  for (const n of doors) H.push(...deepNiche(n, 0.75));
  H.push(box(0, OPEN, LINTEL, WALLTOP, ZF - WALL_D, ZF - 0.02), box(OPEN, PIER, 0, EAVE, ZF - WALL_D, ZF + 0.4), box(0, PIER + 0.1, 0, PLAT, ZF - 8.8, ZF + 0.9));
  H.push(box(0, MAIN, WALLTOP, CORN, ZF - 1, ZF + 0.12), box(0, MAIN + 0.25, CORN + 0.06, COPE, ZF - 1, ZF + 0.62));
  for (let x = 0.42; x < MAIN; x += 0.42) H.push(box(x - 0.05, x + 0.05, CORN - 0.26, CORN + 0.06, ZF, ZF + 0.55));
  const main = H.map(uvs);
  // the outer wing's bays, cut once and set side by side
  const W0 = [slab(rect(WX, WX + BAY, -0.3, WINGTOP), squares(), ZF - 0.25, WALL_D), plate(rect(WX, WX + BAY, -0.3, WINGTOP), [], ZF - 0.25 - WALL_D), box(WX, WX + BAY, WINGTOP, WINGTOP + 0.22, ZF - 1, ZF + 0.1)].map(uvs);
  for (let k = 0; k < D.WINGS; k++) for (const g of W0) main.push(g.clone().translate(MAIN - WX + k * BAY, 0, 0));
  const east = mergeGeometries(main), front = new Mesh(mergeGeometries([east, mirrorX(east)]), mat);
  front.castShadow = front.receiveShadow = true;
  return { front, mat, doors: DOORS, DOOR_Y, pipes: [11.28, 17.42] };
}
export function build() { return alone((U) => facade(U).front.translateZ(-ZF)); }

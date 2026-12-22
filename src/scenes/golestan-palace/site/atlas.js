// One painted atlas (64 x 36 m at 64 px/m) for the fronts of the other buildings of the grounds, each front cell drawn from
// close photos: the main palace's two kinds of bay and its portico, the Karim Khani nook, the arcade wall and
// Shams-ol-Emareh. CELL gives each cell's corner in the atlas and the local x, y that corner stands for; put() lays a
// geometry on its cell. The real portico and nook carry inscriptions: their bands are left plain here.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Float32BufferAttribute } from 'three';
import { painter, archPts, normalCanvas } from '../paint.js';
import { siteMaterial } from '../materials.js';
import { sharedUniforms } from '../alone.js';

export const meta = {
  id: 'golestan-palace/site-atlas', name: { fa: 'نقشهٔ کاشی عمارت‌های باغ', en: 'Tile atlas of the garden buildings' }, kind: 'material', place: 'golestan-palace', made: 'code',
  size: { w: 64, d: 0, h: 36 }, sources: ['places/golestan-palace/NOTES.md'],
};
const AW = 64, AH = 36;
export const CELL = {   // [atlas x, atlas y, local x0, local y0]
  plain: [0.1, 0.1, 0, 0], arch: [4.9, 0.1, 0, 0], portUp: [10.5, 0.1, 0, 5.4], portLow: [10.5, 8.7, 0, 0], nook: [24.8, 0.1, 0, 0], nookS: [42.7, 0.1, 0, 0], arcade: [51, 0.1, 0, 0],
  shams: [0.1, 15.2, 0, 0], tower: [20.4, 15.2, 0, 11.3], mid: [33, 15.2, 0, 11.3], side: [48, 15.2, 0, 11.3], back: [33, 19.7, 0, 0], vault: [18.2, 28, 0, 0], panel: [26.4, 28.2, 0, 0], mirror: [33, 24, 0, 0], ceil: [0.1, 28.2, 0, 0], portBack: [49.9, 28.2, 0, 0],  clock: [61.4, 28.2, 0, 0],
};
export function put(g, name) {
  const [ax, ay, x0, y0] = CELL[name], p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (ax + (p.getX(i) - x0)) / AW; uv[i * 2 + 1] = (ay + p.getY(i) - y0) / AH; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
const FL = { bg: '#c9b98e', scrolls: ['#e8dcb2', '#8fb4a8', '#d9c06a'], line: '#86a0b4', roses: [['#c98a94', '#eed3d0'], ['#a884a8', '#e2d2e0']], leaves: ['#6f9a8a', '#5f86a8'], buds: ['#f3eee0', '#d9b34a', '#4a7aa4'] };
const BLUE = { bg: '#3f6cb0', scrolls: ['#e2bf48', '#9fc6d8', '#dfe4dc'], line: '#1f3a7c', roses: [['#c97a90', '#f0d0d2'], ['#e8e2d0', '#ffffff']], leaves: ['#3f8f86', '#7fb8c8'], buds: ['#f3eee0', '#e2bf48', '#d47f8c'] };
const YEL = { bg: '#e0bd48', scrolls: ['#5fa6b4', '#3f6fae', '#e9dcae'], line: '#7a6a3a', roses: [['#b45a86', '#e6bccc'], ['#c96a6a', '#f0c8c0'], ['#6f5a9c', '#cbb8da']], leaves: ['#3f7f5a', '#3a62a4', '#4a9a9a'], buds: ['#f3eee0', '#22479a', '#d47f8c'] };
const GOLD = { bg: '#a98a5c', scrolls: ['#e0bd58', '#6f9a9c', '#d9c69a'], line: '#5a4a34', roses: [['#a85a5a', '#e2b8a8'], ['#7f6a9a', '#cbbcd6']], leaves: ['#4f7f6a', '#4a6a94'], buds: ['#efe4c4', '#e2bf48', '#3f5f94'] };
const LILAC = { bg: '#a7a0c4', scrolls: ['#dcc67c', '#cfd2e2', '#d9b8c4'], line: '#5a5490', roses: [['#b06a94', '#e4c4d6'], ['#e0c45a', '#f4e8b8']], leaves: ['#5f9a90', '#5f78b0'], buds: ['#f3eee0', '#d9b34a', '#7f5a9a'] };

function paint() {
  const p = painter(4096, Math.round(4096 * AH / AW), AW, AH, 0, 4177), { fill, stroke, rectPts, clip, brick, stone, dado, sash, sashRect, floral, vent, lozenges, medallion, a, R, r, pick, PAL } = p;
  let ox = 0, oy = 0; const at = (name) => { const c = CELL[name]; ox = c[0] - c[2]; oy = c[1] - c[3]; };
  const Rc = (xa, xb, ya, yb) => rectPts(ox + xa, ox + xb, oy + ya, oy + yb), Ar = (xa, xb, ya, sp, sh = 0, n = 16) => archPts(ox + xa, ox + xb, oy + ya, oy + sp, n, sh);
  // the glazed-brick nets of the main palace: small lozenges of turquoise, yellow, white and black on a slant
  const net = (pts, s, cols = ['#3f9c98', '#d9b648', '#e9e6d6'], ground = '#4c5a52') => {
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of pts) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); }
    const cx = (xa + xb) / 2; fill(pts, ground, 0, 0.45, 0.6);
    clip(pts, () => { for (let j = 0, y = ya; y < yb + s; y += s / 2, j++) for (let i = -Math.ceil((cx - xa) / s) - 1; cx + i * s < xb + s; i++) { const x = cx + (i + (j % 2) / 2) * s, q = s * 0.42, k = Math.abs(i + (j >> 1)) + j;
      fill([[x, y - q], [x + q, y], [x, y + q], [x - q, y]], cols[(j + Math.abs(2 * i + (j % 2))) % cols.length], 0, 0.35, 0.66); fill([[x, y - q * 0.4], [x + q * 0.4, y], [x, y + q * 0.4], [x - q * 0.4, y]], k % 2 ? '#f0ecdc' : '#2f4c74', 0, 0.35, 0.7); } });
    stroke(pts, '#e9e2cc', 0.05, 0.6); stroke(pts, '#3a7f8c', 0.025);
  };
  const win = (xa, xb, ya, sp) => { const f = Ar(xa - 0.1, xb + 0.1, ya - 0.05, sp); stroke(f, '#e6dcc4', 0.16, 0.6); stroke(f, '#4a8a9a', 0.06, 0.6); sash(ox + xa, ox + xb, oy + ya, oy + sp, 0); };
  // the main palace's casements: orange-brown joinery, pale curtains behind the panes, a fan of crossing ribs in the head
  const casement = (xa, xb, ya, sp, door = false) => {
    const w = xb - xa, c = (xa + xb) / 2, q = Ar(xa, xb, ya, sp), wd = '#a85c2a', dk = '#6e3a1a';
    stroke(Ar(xa - 0.1, xb + 0.1, ya - 0.05, sp), '#dccfae', 0.16, 0.62); fill(q, '#4a5358', 0.8, 0.25, 0.42);
    fill(Rc(xa + 0.1, xb - 0.1, ya + (door ? 0.7 : 0.1), sp - 0.1), '#c4c8c6', 0.9, 0.6, 0.42); for (let x = xa + 0.16; x < xb - 0.1; x += 0.11) stroke([[ox + x, oy + ya + (door ? 0.7 : 0.1)], [ox + x, oy + sp - 0.1]], 'rgba(120,128,130,.5)', 0.03, 0.42, true);
    if (door) fill(Rc(xa, xb, ya, ya + 0.7), wd, 0, 0.55, 0.52);
    clip(q, () => { for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) { const b = c + k * w / 6, L = []; for (let i = 0; i <= 8; i++) { const t = i / 8; L.push([ox + b + s * w * 0.34 * t * t, oy + sp + t * w * 0.55]); } stroke(L, wd, 0.05, 0.52, true); } });
    stroke(q, wd, 0.2, 0.55); stroke(q, dk, 0.03, 0.5); fill(Rc(xa, xb, sp - 0.08, sp + 0.08), wd, 0, 0.55, 0.56);
    for (const x of w > 3 ? [c - w / 6, c + w / 6] : [c]) fill(Rc(x - 0.07, x + 0.07, ya, sp), wd, 0, 0.55, 0.56);
    for (let x = xa + w / 4; x < xb; x += w / 2) fill(Rc(x - 0.025, x + 0.025, ya, sp), wd, 0, 0.55, 0.5); for (let y = ya + (door ? 0.7 : 0.55); y < sp - 0.2; y += 0.55) fill(Rc(xa, xb, y - 0.022, y + 0.022), wd, 0, 0.55, 0.5);
  };
  const cornice = (w, y0, y1) => { fill(Rc(0, w, y0, y1), '#d5c39c', 0, 0.75, 0.7); for (let x = 0.2; x < w; x += 0.42) fill(Rc(x, x + 0.1, y0, y1), '#6a5238', 0, 0.8, 0.85); };

  { // ---- the main palace: a bay with one arched window on each floor
    at('plain'); const w = 4.6, c = 2; brick(ox, ox + w, oy, oy + 12.9, '#cdb490'); dado(ox, ox + w, oy, oy + 0.9, 1.1);
    floral(Rc(0.1, 3.9, 0.95, 5.2), { ...FL, bw: 0.08, sp: 0.4 }); floral(Rc(0.1, 3.9, 6.05, 10.2), { ...FL, bw: 0.08, sp: 0.4 });
    net(Rc(0.1, 3.9, 5.3, 5.95), 0.34); net(Rc(0.1, 3.9, 10.4, 12.0), 0.62, ['#3f9c98', '#3f9c98', '#d9b648']);
    casement(c - 1.12, c + 1.12, 0.35, 2.75, true); casement(c - 1.15, c + 1.15, 6.3, 8.6);
    for (const [ya, yb, k] of [[1, 3, 0], [3.1, 4.1, 1], [4.2, 5.9, 0], [6.1, 7.5, 1], [7.6, 9.2, 0], [9.3, 10.2, 1], [10.4, 12, 0]]) { if (k) floral(Rc(4.0, 4.5, ya, yb), { ...BLUE, bw: 0.04, sp: 0.26 }); else net(Rc(4.0, 4.5, ya, yb), 0.24); }
    cornice(w, 12.2, 12.9);
  }
  { // ---- a bay with the window in a wide arch of glazed nets
    at('arch'); const w = 5.4, c = 2.35; brick(ox, ox + w, oy, oy + 12.9, '#cdb490'); dado(ox, ox + w, oy, oy + 0.9, 1.1);
    net(Ar(c - 2.1, c + 2.1, 0.95, 2.7), 0.36); floral(Rc(0.15, 4.55, 4.95, 5.9), { ...FL, bw: 0.06, sp: 0.36 }); floral(Rc(0.12, 4.6, 6.0, 10.6), { ...FL, bw: 0.06, sp: 0.36 }); net(Ar(c - 2.05, c + 2.05, 6.1, 8.4), 0.36);
    fill(Ar(c - 1.35, c + 1.35, 0.95, 2.7), '#cdb490', 0, 0.8, 0.66); fill(Ar(c - 1.3, c + 1.3, 6.1, 8.3), '#cdb490', 0, 0.8, 0.66);
    casement(c - 1.08, c + 1.08, 0.35, 2.6, true); casement(c - 1.08, c + 1.08, 6.3, 8.35);
    net(Rc(0.15, 1.5, 10.75, 12), 0.5, ['#3f9c98', '#3f9c98', '#d9b648']); net(Rc(3.2, 4.55, 10.75, 12), 0.5, ['#3f9c98', '#3f9c98', '#d9b648']); fill(Rc(1.7, 3, 10.85, 11.8), '#3a2c22', 0, 0.8, 0.4); for (let x = 1.7; x < 3; x += 0.12) stroke([[ox + x, oy + 10.85], [ox + x, oy + 11.8]], '#6b5440', 0.03, 0.6, true);
    for (const [ya, yb, k] of [[1, 3.4, 0], [3.5, 5.9, 1], [6.1, 7.4, 0], [7.5, 9.3, 1], [9.4, 12, 0]]) { if (k) floral(Rc(4.75, 5.3, ya, yb), { ...YEL, bw: 0.04, sp: 0.28 }); else net(Rc(4.75, 5.3, ya, yb), 0.27); }
    cornice(w, 12.2, 12.9);
  }
  { // ---- the portico's upper floor: three great arched windows, tall blue panels between, a frieze of nets
    at('portUp'); const W = 14; brick(ox, ox + W, oy + 5.4, oy + 13.7, '#cdb490');
    floral(Rc(1.0, 13, 6.1, 11.75), { ...FL, bg: '#c3c4c8', bw: 0.1, sp: 0.46 });
    for (const x of [0.1, 3.75, 9.35, 13.0]) { const xb = x + 0.9; net(Rc(x, xb, 6.1, 7.0), 0.28); floral(Rc(x, xb, 7.05, 8.75), { ...BLUE, bw: 0.05, sp: 0.36 }); net(Rc(x, xb, 8.85, 9.65), 0.28, ['#d9b648', '#e9e6d6']); floral(Rc(x, xb, 9.75, 11.7), { ...BLUE, bw: 0.05, sp: 0.36 }); }
    casement(4.9, 9.1, 6.35, 9.3); casement(1.25, 3.55, 6.35, 9.2); casement(10.45, 12.75, 6.35, 9.2);
    fill(Rc(0, W, 11.8, 12.0), '#d6c39e', 0, 0.8, 0.7); for (const [xa, xb] of [[1.1, 4.0], [10, 12.9]]) net(Rc(xa, xb, 12.05, 12.85), 0.4, ['#3f9c98', '#3f9c98', '#e9e6d6']);
    fill(Rc(4.75, 9.25, 12.05, 12.85), '#2f5aa0', 0, 0.3, 0.6); stroke(Rc(4.75, 9.25, 12.05, 12.85), '#7fc0c8', 0.08, 0.7); for (const xa of [0.1, 4.12, 9.35, 13.05]) net(Rc(xa, xa + 0.8, 12.05, 12.85), 0.2, ['#7fb2c4', '#e9e6d6']);
    cornice(W, 12.95, 13.65);
  }
  { // ---- the portico's lower arcade: pale carved brick arches, coloured bosses over the columns
    at('portLow'); brick(ox, ox + 14, oy, oy + 5.5, '#d8c6a4'); fill(Rc(0, 14, 5.0, 5.5), '#d9cdb0', 0, 0.7, 0.72);
    for (const [c, w] of [[2.75, 1.5], [7, 2.0], [11.25, 1.5]]) for (let k = 0; k < 3; k++) stroke(Ar(c - w - 0.08 - k * 0.11, c + w + 0.08 + k * 0.11, 0, 3.05), k % 2 ? '#9fb0a8' : '#e9dfc6', 0.05, 0.74);
    for (const c of [0.65, 4.65, 9.35, 13.35]) { a.save(); floral(Array.from({ length: 24 }, (_, k) => [ox + c + Math.cos(k / 24 * 6.28) * 0.52, oy + 4.35 + Math.sin(k / 24 * 6.28) * 0.42]), { ...FL, bg: '#7fae9c', bw: 0.09, sp: 0.24, borderCol: '#c9a84a' }); a.restore(); }
  }
  // the nook's upper row of blind arches and its plain brick and cornice
  const upperRow = (w) => { net(Rc(0, w, 5.9, 8.45), 0.24, ['#d9b648', '#3f8f94', '#2f3a3a'], '#cdb27c'); const n = Math.round(w / 1.42), s = w / n; for (let k = 0; k < n; k++) { const q = Ar((k + 0.5) * s - 0.56, (k + 0.5) * s + 0.56, 6.0, 7.75); stroke(q, '#d8c09a', 0.16, 0.7); fill(q, k % 3 === 1 ? '#5a7cb8' : '#8f8cb8', 0, 0.35, 0.6);
    clip(q, () => { for (let y = 6; y < 8.6; y += 0.16) for (let x = -0.6; x < 0.6; x += 0.16) { const X = ox + (k + 0.5) * s + x, Y = oy + y; stroke([[X, Y - 0.07], [X + 0.07, Y], [X, Y + 0.07], [X - 0.07, Y]], 'rgba(235,232,240,.55)', 0.016); } }); medallion({ x: ox + (k + 0.5) * s, y: oy + 7.2, w: 0.34, h: 0.34, kind: 'rose' }); }
    fill(Rc(0, w, 5.72, 5.88), '#c9ab80', 0, 0.8, 0.8); fill(Rc(0, w, 8.5, 8.66), '#c9ab80', 0, 0.8, 0.8); cornice(w, 9.4, 10.1); };
  const nookBay = (c) => { floral(Rc(c - 2.3, c + 2.3, 1.4, 5.65), { ...LILAC, bg: '#c9b88c', bw: 0.1, sp: 0.34 }); floral(Ar(c - 2.12, c + 2.12, 1.35, 3.3), { ...BLUE, bg: '#5a74b4', bw: 0.16, borderCol: '#c9a24a', sp: 0.34 }); vent(ox + c, oy + 4.72, 0.8, 0.5);
    for (const e of [-1.36, 0, 1.36]) { stroke(Ar(c + e - 0.62, c + e + 0.62, 1.35, 3.0), '#dcc7a2', 0.14, 0.72); } };
  { at('nook'); brick(ox, ox + 17.7, oy, oy + 10.1, '#cda874'); stone(Rc(0, 17.7, 0, 1.35), '#cdb795', 0.45); upperRow(17.7);
    floral(Rc(0.3, 1.9, 1.5, 5.6), { ...BLUE, bw: 0.12, sp: 0.4 }); for (const c of [4.8, 9.97, 15.1]) nookBay(c); for (const x of [2.05, 7.2, 12.35, 17.42]) floral(Rc(x, x + 0.27, 1.45, 5.6), { ...BLUE, bw: 0.04, sp: 0.2 }); }
  { at('nookS'); brick(ox, ox + 8, oy, oy + 10.1, '#d9bd8e'); stone(Rc(0, 8, 0, 1.35), '#b9b6ac', 0.34); upperRow(8); nookBay(4); for (const x of [0.2, 6.5]) floral(Rc(x, x + 1.3, 1.5, 5.6), { ...BLUE, bw: 0.14, sp: 0.5 }); }
  { // ---- one bay of the arcade wall: a deep round niche below, two tall pointed panels with vases above
    at('arcade'); const w = 4.12; brick(ox, ox + w, oy, oy + 8.5, '#c9a468'); floral(Rc(0.35, 3.77, 0.4, 4.45), { ...YEL, bw: 0.08, sp: 0.4 }); stone(Rc(0, w, 0, 0.4), '#c9b896', 0);
    const n = Ar(0.72, 3.4, 0, 2.35, 0.06); floral(n, { ...YEL, bg: '#c9c8a0', bw: 0.06, sp: 0.46 }); stroke(n, '#c39a5e', 0.42, 0.72);
    for (const c of [1.08, 3.04]) { const q = Ar(c - 0.68, c + 0.68, 4.95, 6.9, 0.16); stroke(q, '#d9b57c', 0.18, 0.72); floral(q, { ...(c < 2 ? LILAC : BLUE), bg: c < 2 ? '#8f9ac8' : '#7fa8c0', bw: 0.07, sp: 0.36 }); fill([[ox + c - 0.2, oy + 5.2], [ox + c + 0.2, oy + 5.2], [ox + c + 0.32, oy + 5.75], [ox + c - 0.32, oy + 5.75]], '#e2bd46', 0, 0.3, 0.7); }
    fill(Rc(0, w, 4.55, 4.75), '#b08a56', 0, 0.8, 0.8); fill(Rc(0, w, 8.0, 8.5), '#cfae78', 0, 0.8, 0.8); }
  { // ---- Shams-ol-Emareh, one half of the front from its end (x 0) to the middle of the iwan (x 20)
    at('shams'); brick(ox, ox + 20, oy, oy + 11.4, '#c8a678'); stone(Rc(0, 20, 0, 1.1), '#c6c2ae', 0.55);
    for (const [xa, xb] of [[0.3, 3.2], [5.2, 6.8], [11.2, 12.4]]) floral(Rc(xa, xb, 1.2, 2.7), { ...BLUE, bg: '#7fb0b8', bw: 0.08, sp: 0.4 });
    for (const [xa, xb] of [[15.6, 17.2], [17.4, 20]]) { fill(Rc(xa, xb, 1.2, 2.7), '#6f9fae', 0, 0.3, 0.62); fill(Rc(xa, xb, 1.2, 1.55), '#7f9a4a', 0, 0.3, 0.62); for (let x = xa + 0.3; x < xb - 0.1; x += 0.36) { fill([[ox + x - 0.1, oy + 1.4], [ox + x + 0.1, oy + 1.4], [ox + x + 0.08, oy + 2.15], [ox + x - 0.08, oy + 2.15]], pick(['#2a3a5c', '#26282e', '#6a2a2a']), 0, 0.3, 0.64); medallion({ x: ox + x, y: oy + 2.28, w: 0.13, h: 0.17, kind: 'none' }); } stroke(Rc(xa, xb, 1.2, 2.7), PAL.yellow[0], 0.08, 0.66); }
    for (const c of [4.2, 14.1]) { const d = Ar(c - 0.7, c + 0.7, 0, 1.75, 0.1); stroke(d, '#d6c8a8', 0.24, 0.7); fill(d, '#33241a', 0, 0.6, 0.4); for (let x = c - 0.6; x < c + 0.7; x += 0.17) stroke([[ox + x, oy], [ox + x, oy + 2.4]], '#5a4030', 0.03, 0.55, true); }
    floral(Rc(0.3, 8.0, 3.3, 10.6), { ...GOLD, bw: 0.12, sp: 0.42 });
    floral(Rc(0.5, 2.2, 3.5, 8.1), { ...GOLD, bg: '#c29a4a', bw: 0.07, sp: 0.42 }); floral(Rc(6.2, 7.8, 3.5, 8.1), { ...GOLD, bg: '#c29a4a', bw: 0.07, sp: 0.42 });
    stroke(Ar(2.6, 5.8, 3.6, 6.2), '#e2cc9c', 0.26, 0.7); sash(ox + 2.65, ox + 5.75, oy + 3.6, oy + 6.2, 0);
    fill(Rc(2.4, 6.0, 8.4, 10.2), '#3f9aa8', 0, 0.3, 0.6); medallion({ x: ox + 4.2, y: oy + 9.3, w: 2.3, h: 1.5, kind: 'lion' }); stroke(Rc(2.4, 6.0, 8.4, 10.2), '#e2bd46', 0.1, 0.66); for (const x of [0.6, 6.3]) floral(Rc(x, x + 1.4, 8.4, 10.2), { ...GOLD, bg: '#c29a4a', bw: 0.07, sp: 0.4 });
    floral(Rc(8.4, 12.2, 3.3, 10.6), { ...GOLD, bg: '#8f7f86', bw: 0.16, sp: 0.44 }); stroke(Rc(9.6, 11, 3.5, 10.4), '#e2cc9c', 0.12, 0.7);
    fill(Rc(12.4, 20, 9.7, 11.1), '#d9cba4', 0, 0.6, 0.66); for (let y = 9.9; y < 11; y += 0.24) for (let x = 12.6; x < 20; x += 0.24) fill([[ox + x, oy + y - 0.06], [ox + x + 0.06, oy + y], [ox + x, oy + y + 0.06], [ox + x - 0.06, oy + y]], pick(['#6f8f94', '#b89a5a', '#8f7a94']), 0, 0.4, 0.7);
    fill(Rc(12.4, 20, 2.9, 3.3), '#cfc6ac', 0, 0.6, 0.72); }
  const roundVent = (x, y, d, col) => { fill(Array.from({ length: 20 }, (_, k) => [ox + x + Math.cos(k / 20 * 6.28) * d / 2, oy + y + Math.sin(k / 20 * 6.28) * d / 2]), '#2a2622', 0.3, 0.6, 0.4); for (let k = 0; k < 8; k++) { const t = k / 8 * 6.28; stroke([[ox + x, oy + y], [ox + x + Math.cos(t) * d / 2, oy + y + Math.sin(t) * d / 2]], col, 0.05, 0.7, true); } stroke(Array.from({ length: 20 }, (_, k) => [ox + x + Math.cos(k / 20 * 6.28) * d * 0.5, oy + y + Math.sin(k / 20 * 6.28) * d * 0.5]), col, 0.09, 0.7); stroke(Array.from({ length: 14 }, (_, k) => [ox + x + Math.cos(k / 14 * 6.28) * d * 0.27, oy + y + Math.sin(k / 14 * 6.28) * d * 0.27]), col, 0.05, 0.7); };
  const lattice = (q, col, dark = '#1f2a2c') => { fill(q, dark, 0.6, 0.5, 0.4); clip(q, () => { let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of q) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); } for (let y = ya, j = 0; y < yb; y += 0.13, j++) for (let x = xa + (j % 2) * 0.075; x < xb; x += 0.15) stroke([[x, y - 0.075], [x + 0.065, y - 0.035], [x + 0.065, y + 0.035], [x, y + 0.075], [x - 0.065, y + 0.035], [x - 0.065, y - 0.035]], col, 0.03, 0.66); }); stroke(q, '#d9c49a', 0.14, 0.7); };
  { at('tower'); brick(ox, ox + 12.4, oy + 11.3, oy + 23.8, '#cfae82');
    floral(Rc(1, 11.4, 11.5, 14.9), { ...FL, bw: 0.1, sp: 0.42 }); lattice(Ar(4.6, 7.8, 11.6, 12.6, 0.12), '#7f6a9a', '#3a2030'); for (const c of [2.5, 9.9]) { const q = Ar(c - 0.75, c + 0.75, 11.6, 13.4, 0.2); fill(q, '#d2b98e', 0, 0.8, 0.45); stroke(q, '#8fa6b4', 0.1, 0.66); }
    fill(Rc(1.3, 11.1, 15.4, 23.0), '#d2b98e', 0, 0.8, 0.55); for (const y of [15.6, 19.6]) { lattice(Ar(4.9, 7.5, y + 0.1, y + 1.3, 0.12), '#a8583a', '#2a1a16'); for (const c of [2.6, 9.8]) lattice(Ar(c - 0.6, c + 0.6, y + 0.1, y + 1.6, 0.1), '#8a5a40', '#2a1a16'); floral(Rc(1.4, 11, y + 3.0, y + 3.3), { ...FL, bw: 0.04, sp: 0.2 }); }
    for (const y of [14.95, 23.1]) { fill(Rc(0.1, 12.3, y, y + 0.36), '#d9dcd2', 0, 0.4, 0.66); for (let x = 0.3; x < 12.2; x += 0.3) fill([[ox + x, oy + y + 0.05], [ox + x + 0.12, oy + y + 0.18], [ox + x, oy + y + 0.31], [ox + x - 0.12, oy + y + 0.18]], pick(['#5f8fae', '#c9a24a', '#9a7aa0']), 0, 0.4, 0.7); } for (const x of [0.65, 11.75]) for (const y of [16.2, 18.2, 20.2, 22]) floral(Rc(x - 0.4, x + 0.4, y - 0.4, y + 0.5), { ...FL, bw: 0.05, sp: 0.24 }); }
  { at('mid'); brick(ox, ox + 14.6, oy + 11.3, oy + 15.4, '#cfae82'); floral(Rc(0.2, 14.4, 11.5, 14.3), { ...FL, bg: '#cdbd98', bw: 0.1, sp: 0.44 }); for (const c of [4.6, 10]) lattice(Ar(c - 1.35, c + 1.35, 11.5, 12.6), '#3f9a9c'); roundVent(7.3, 12.7, 1.0, '#a05a7a'); for (const x of [2.2, 12.4]) roundVent(x, 12.7, 0.9, '#c9a43a'); for (const c of [0.95, 13.65]) { const q = Ar(c - 0.5, c + 0.5, 11.5, 13.0, 0.2); fill(q, '#d2b98e', 0, 0.8, 0.45); stroke(q, '#8fa6b4', 0.08, 0.66); } fill(Rc(0, 14.6, 14.6, 15.0), '#d9dcd2', 0, 0.4, 0.66); }
  { at('side'); brick(ox, ox + 9.6, oy + 11.3, oy + 23.8, '#cfae82'); for (const y of [12, 16, 20]) { lattice(Ar(3.5, 6.1, y, y + 1.2), '#9a4a34', '#2a1c18'); roundVent(1.7, y + 2.2, 0.6, '#3f9aa0'); roundVent(7.9, y + 2.2, 0.6, '#3f9aa0'); roundVent(1.7, y + 0.6, 0.6, '#c9a43a'); roundVent(7.9, y + 0.6, 0.6, '#c9a43a'); fill(Rc(0, 9.6, y + 2.85, y + 3.15), '#d9dcd2', 0, 0.4, 0.66); } }
  { at('back'); fill(Rc(0, 10.6, 0, 3.6), '#d8c6a2', 0, 0.8, 0.6); lattice(Ar(4, 6.6, 0.1, 1.5), '#7f8a94', '#2a2622'); for (const x of [2.6, 8]) roundVent(x, 2.0, 0.8, '#6f5a44'); for (const x of [0.9, 9.0]) { fill(Rc(x, x + 0.9, 0.1, 2.2), '#5a2e1c', 0, 0.6, 0.45); } }
  { // the vault of the nook: a rosette in the middle, wedges of glazed lozenges running out from it
    at('vault'); const cx = ox + 3.9, cy = oy + 3.9; fill(Rc(0, 7.8, 0, 7.8), '#2a2622', 0, 0.35, 0.5);
    for (let ring = 2; ring < 20; ring++) { const n = 48, q = ring * 0.29; for (let k = 0; k < n; k++) { if (k % 6 === 0 && ring % 2 === 0 && ring > 4) continue; const t = (k + (ring % 2) / 2) / n * 6.283, w = q * 0.0625, h = 0.143, c = Math.cos(t), s = Math.sin(t), P = (u, v) => [cx + c * (q + v) - s * u, cy + s * (q + v) + c * u]; fill([P(0, -h), P(w, 0), P(0, h), P(-w, 0)], ['#2f9a9c', '#e2c040', '#e9ecf2'][(k + ring + (Math.floor(k / 6) % 2)) % 3], 0, 0.3, 0.66); } }
    medallion({ x: cx, y: cy, w: 0.9, h: 0.9, kind: 'rose' }); }
  { // the wall inside the portico, the right half from its middle: pale brick, the entrance's joinery, one small window
    at('portBack'); brick(ox, ox + 7, oy, oy + 5.4, '#d6c3a0'); for (let k = 0; k < 3; k++) stroke(Ar(-1.6 - k * 0.12, 1.6 + k * 0.12, 0, 2.3), k % 2 ? '#a08a68' : '#e9dfc6', 0.05, 0.74); casement(4.05, 4.75, 1.0, 2.3); stroke(Ar(3.0, 5.8, 0.1, 2.9), '#e6d9ba', 0.08, 0.74); }
  { // the iwan's ceiling: a dark gilt lattice of crossed battens over small mirrors, painted flowers in the panels
    at('ceil'); fill(Rc(0, 7.8, 0, 7.4), '#6b4a2a', 0, 0.5, 0.5); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const x = 0.15 + i * 1.08, y = 0.1 + j * 1.04, q = Rc(x, x + 0.94, y, y + 0.9); fill(q, (i + j) % 2 ? '#8f9a98' : '#a98a4e', 0, 0.25, 0.42); floral(q, { ...GOLD, bg: (i + j) % 2 ? '#93a5a6' : '#8a6234', bw: 0.05, sp: 0.2 }); stroke(q, '#c9a04a', 0.06, 0.66); medallion({ x: ox + x + 0.47, y: oy + y + 0.45, w: 0.3, h: 0.3, kind: 'rose' }); } }
  { at('panel'); brick(ox, ox + 6, oy, oy + 6, '#c9a468'); floral(Ar(0.5, 5.5, 0.9, 2.6), { ...YEL, bg: '#6f78b8', bw: 0.2, sp: 0.5 }); stone(Rc(0, 6, 0, 0.85), '#d2c2a0', 0); }
  { at('mirror'); fill(Rc(0, 14, 0, 4), '#857d6c', 0, 0.25, 0.5); for (let y = 0; y < 4; y += 0.16) for (let x = 0; x < 14; x += 0.16) { const k = r(); fill([[ox + x + 0.08, oy + y], [ox + x + 0.16, oy + y + 0.08], [ox + x + 0.08, oy + y + 0.16], [ox + x, oy + y + 0.08]], k < 0.2 ? '#f0ece0' : k < 0.5 ? '#b8b0a0' : k < 0.62 ? '#b8954e' : '#8f8878', k < 0.2 ? 0.5 : 0.15, 0.12, 0.6); } for (const x of [1.6, 12.4]) stroke(Ar(x - 0.7, x + 0.7, 0.1, 2.4), '#d9d3bc', 0.08, 0.7); sash(ox + 5.6, ox + 8.4, oy + 0.05, oy + 1.5, 0); for (const c of [3.6, 10.4]) sash(ox + c - 0.65, ox + c + 0.65, oy + 0.05, oy + 2.0, 0); }
  { at('clock'); fill(Rc(0, 2.4, 0, 2.4), '#cfae82', 0, 0.7, 0.6); const cx = ox + 1.2, cy = oy + 1.2, disc = (q, c, h) => fill(Array.from({ length: 32 }, (_, k) => [cx + Math.cos(k / 32 * 6.283) * q, cy + Math.sin(k / 32 * 6.283) * q]), c, 0.2, 0.4, h); disc(1.02, '#3a332c', 0.7); disc(0.92, '#ece8da', 0.62); for (let k = 0; k < 12; k++) { const t = k / 12 * 6.283; stroke([[cx + Math.cos(t) * 0.7, cy + Math.sin(t) * 0.7], [cx + Math.cos(t) * 0.86, cy + Math.sin(t) * 0.86]], '#23201c', 0.05, 0.6, true); } stroke([[cx, cy], [cx + 0.28, cy + 0.36]], '#23201c', 0.06, 0.66, true); stroke([[cx, cy], [cx - 0.3, cy + 0.62]], '#23201c', 0.045, 0.66, true); }
  void lozenges; void sashRect;
  return p;
}
export function siteAtlas(U) {
  const P = paint(), hw = 2048, hh = Math.round(hw * AH / AW), half = document.createElement('canvas'); half.width = hw; half.height = hh; half.getContext('2d', { willReadFrequently: true }).drawImage(P.cd, 0, 0, hw, hh);
  const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  return siteMaterial(tex(P.ca, true), tex(normalCanvas(half, 2.5), false), tex(half, false), U);
}
export function build() { return siteAtlas(sharedUniforms()); }

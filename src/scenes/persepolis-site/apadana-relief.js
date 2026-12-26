// The Apadana stairways' reliefs (part 3), drawn once at start-up into a height atlas and carved from it.
//
// Nothing is taken from a photograph: every figure is drawn here as shapes (relief-people.js, relief-beasts.js), after what the photographs
// of the eastern stairway show, and sculpted in the workers (relief-raster.js); this module says who stands where, stamps them
// into the atlas and breaks off what time has broken.
//
// The atlas: ATLAS_MX x ATLAS_M metres (16 x 10) at PPM px a metre (256, 3.9 mm):
//   0 the long rows of guards in cap and cord or crown, robe, bow and quiver (cm-03, cm-04): Persians and Medes alternating
//   1 the other wing's registers: guards of the long rows at the outer end, then nobles walking, turning back, flowers in hand
//   2 the king's horses and chariots with their grooms (the board in cm-01: the north wing's top register)
//   3-5 the twenty-three delegations in their order (cm-01's board: "to the left of the central panel", each led by
//      a Persian or Median usher, parted by trees), numbered by columns from the middle: row 3 the top register
//      (1, 4, 7 .. 22), row 4 the middle (2, 5 .. 23), row 5 the bottom (3, 6 .. 21); each row's first delegation at
//      its +x end (the figures face +x, toward the middle)
//   6-8 (u 0-8) the central panel in its frame: eight guards facing a blank middle slab (lv-central_frieze01); (u 8-11.6) the lion on the
//      bull at 0.75 of its size, its tall end at +x; (u 12-16) the rosette band, plain dressed ground
//   8-9.3 (u 0-8) the rows of trees that fill the rest of the corner, at 0.75, growing with the slope toward +x; (u 8-12) the panel over
//      the middle: the winged ring between two seated sphinxes and palms
//   9.3-10 (u 0-16) the trees on the parapets, at 0.7
// Height (R): 0 the relief's ground, 1 DEPTH metres proud; G 1 where a break is fresh. The bodies stand 2.4-3.5 cm out of the stone, the
// lion and bull up to 5.
import { DataTexture, DataUtils, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, BufferGeometry, Float32BufferAttribute } from 'three';
import { rnd } from './apadana-plan.js';
import { solidsOf, figKey } from './apadana-figures.js';
import { sphinxSeated } from './tripylon-beasts.js';
import { sculptHeight } from './apadana-sculpt.js';
import { feed } from './ahead.js';
import { Paint, whoIs, BLANK } from './relief-paint.js';
import { whole } from './slices.js';

export let FIGS = [];   // the placements of the atlas being drawn: { kind, o | k, x, foot, dir, s, v0, v1 } (each atlas keeps its own list: atlas.figs)

export const ATLAS_M = 10, ATLAS_MX = 16, PPM = 256, ATLAS_PX = ATLAS_M * PPM, ATLAS_PXX = ATLAS_MX * PPM, DEPTH = 0.055;
// the atlas regions in metres: [u0, v0 (from the atlas top), w, h]
export const REG = {
  guards: [0, 0, 16, 1], dign: [0, 1, 16, 1], royal: [0, 2, 16, 1], delegA: [0, 3, 16, 1], delegB: [0, 4, 16, 1], delegC: [0, 5, 16, 1],
  centre: [0, 6, 8, 2], lion: [8, 6, 3.6, 2], rosette: [12, 6, 2, 0.25], plain: [12, 6.5, 2, 1], corner: [0, 8, 8, 1.3], over: [8, 8, 4, 1.3], parapet: [0, 9.3, 16, 0.7],
};

// ------------------------------------------------------------------ drawing helpers (metres, y up, origin at the foot)
let ctx = null;
const P = PPM;
const g = (v) => `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`;
function rosettes(x0, y0, w, h) {
  const d = h * 0.82, step = h;
  for (let x = x0 + step / 2; x < x0 + w; x += step) {
    const cx = x * P, cy = y0 * P;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d * 0.27 * P, cy + Math.sin(a) * d * 0.27 * P, d * 0.2 * P, d * 0.07 * P, a, 0, Math.PI * 2); ctx.fillStyle = g(0.62); ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, d * 0.1 * P, 0, Math.PI * 2); ctx.fillStyle = g(0.75); ctx.fill();
  }
}
// ------------------------------------------------------------------ the delegations: who, what they wear, what they bring
// the twenty-three of the east stairway in their order (cm-01's board; the numbering by columns from the middle,
// three registers a column): [hat, dress, kandys, [members' holds, led beasts (B:) or a chariot (C:), front to back]]
const DELEG = [
  ['cap', 'tunic', true, ['jar', 'cloth', 'bowl', 'none']],                 // 1 Medes: vessels, a coat, a sword
  ['fillet', 'long', false, ['bow', 'cub', 'B:lioness', 'cub']],            // 2 Elamites: bows, the lioness and her cubs
  ['phryg', 'tunic', false, ['B:horse', 'amphora']],                        // 3 Armenians: a horse, an amphora
  ['hood', 'tunic', false, ['bowl', 'B:camel']],                            // 4 Areians: bowls, a camel
  ['tassel', 'long', false, ['bowl', 'cloth', 'B:zebu']],                   // 5 Babylonians: bowls, cloth, a humped bull
  ['turban', 'long', false, ['amphora', 'jar', 'C:chariot']],               // 6 Lydians: vessels, armlets, a chariot
  ['hood', 'tunic', true, ['bowl', 'cloth', 'B:camel']],                    // 7 Arachosians: vessels, a skin, a camel
  ['tassel', 'long', false, ['jar', 'cloth', 'B:ram', 'B:ram']],            // 8 Syrians: vessels, cloth, rams
  ['phryg', 'tunic', true, ['cloth', 'B:horse']],                           // 9 Cappadocians: coats, a horse
  ['bare', 'long', false, ['cloth', 'B:bull']],                             // 10 Egyptians (mostly lost): cloth, a bull
  ['pointed', 'tunic', false, ['bowl', 'cloth', 'B:horse']],                // 11 Scythians with pointed caps: a horse, coats
  ['hood', 'long', false, ['cloth', 'bowl', 'cloth', 'bowl']],              // 12 Ionians: cloth, bowls, skeins of wool
  ['bare', 'tunic', false, ['bowl', 'B:camel']],                            // 13 Bactrians: bowls, a camel
  ['fillet', 'long', false, ['spear', 'B:zebu']],                           // 14 Gandarans: a spear, a shield, a humped bull
  ['hood', 'tunic', true, ['bowl', 'B:camel', 'none']],                     // 15 Parthians: bowls, a camel
  ['hood', 'tunic', true, ['cloth', 'B:horse']],                            // 16 Sagartians: coats, a horse
  ['pointed', 'tunic', false, ['bowl', 'B:horse']],                         // 17 Saka: a horse, bracelets
  ['bare', 'dhoti', false, ['yoke', 'none', 'B:donkey']],                   // 18 Indians: baskets on a yoke, a donkey
  ['phryg', 'tunic', false, ['spear', 'spear', 'B:horse']],                 // 19 Skudrians: spears, shields, a horse
  ['fillet', 'long', false, ['cloth', 'B:dromedary']],                      // 20 Arabs: cloth, a dromedary
  ['bare', 'tunic', false, ['spear', 'B:bull']],                            // 21 Drangians: a spear, a shield, a bull
  ['curly', 'long', false, ['spear', 'B:ram', 'C:chariot']],                // 22 Libyans: a spear, a goat, a chariot
  ['curly', 'long', false, ['tusk', 'jar', 'B:okapi']],                     // 23 Kushites: a tusk, a vessel, an okapi
];
const BW = { horse: 0.66, bull: 0.66, zebu: 0.64, camel: 0.76, dromedary: 0.76, okapi: 0.62, donkey: 0.54, ram: 0.46, lioness: 0.5 };

// ------------------------------------------------------------------ the rows
const put = (kind, k, x, foot, dir, s, v0, v1, more) => FIGS.push({ kind, ...(kind === 'p' ? { o: k } : { k }), x, foot, dir, s, v0, v1, ...more });
const persian = (i, o = {}) => ({ hat: 'fluted', dress: 'robe', v: i % 6, ...o }), mede = (i, o = {}) => ({ hat: 'cap', dress: 'tunic', v: i % 6, ...o });
function drawRow(y0, kind) {
  const foot = y0 + 0.965, P = (x, o, dir = 1) => put('p', o, x, foot, dir, 1, y0, y0 + 1), B = (x, k, s = 1) => put('b', k, x, foot, 1, s, y0, y0 + 1), T = (x, k, s = 1) => put('o', k, x, foot, 1, s, y0, y0 + 1);
  const PICK = [0, 3, 1, 5, 2, 4, 1, 0, 4, 2, 5, 3];   // the poses in no plain order
  if (kind === 'guards') for (let x = 0.2, i = 0; x < 15.8; x += 0.4457, i++) P(x, i % 2 ? mede(PICK[i % 12] % 4, { hold: 'spear' }) : persian(PICK[(i + 5) % 12] % 4, { hold: 'spear' }));
  else if (kind === 'dign') {
    let x = 0.2, i = 0;
    for (; x < 5.7; x += 0.4, i++) P(x, { hat: 'cord', dress: 'robe', hold: 'spear', quiver: true, v: PICK[i % 12] % 3 });   // the long row of guards at the outer end (cm-03)
    T(x + 0.02, 'tree', 1); x += 0.3;
    for (i = 0; x < 15.75; x += 0.42, i++) {
      if (i === 12) { T(x, 'tree', 1); continue; }
      const h = ['flower', 'none', 'flower', 'none', 'none', 'flower', 'none'][i % 7], v = PICK[(i * 5) % 12], o = { hold: h, back: i % 5 === 3 && h === 'none' };
      P(x, i % 2 ? mede(v, { ...o, kandys: i % 4 === 1 }) : persian(v, o), i % 7 === 4 ? -1 : 1);   // now and then one turns back to talk
    }
  } else if (kind === 'royal') {
    // the king's horses led by grooms, then his chariots, each a groom at the horses' heads
    let x = 15.55, i = 0;
    while (x > 0.9) {
      if (i % 4 === 3 && x > 1.9) { P(x - 0.02, { hat: 'fillet', dress: 'long', hold: 'none', lead: true, v: i % 6 }); B(x - 0.66, 'horse'); T(x - 1.24, 'chariot'); x -= 1.75; }
      else { P(x, i % 2 ? mede(i, { lead: true, kandys: true }) : persian(i, { lead: true })); B(x - 0.62, 'horse'); x -= 1.12; }
      i++;
    }
  } else {
    // a register of delegations, the first at the +x end: a tree, the usher (who leads by the hand), the members
    const k = { delegA: 0, delegB: 1, delegC: 2 }[kind], list = DELEG.filter((_, i) => i % 3 === k), items = [];
    list.forEach(([hat, dress, kandys, its], n) => {
      items.push({ t: 'cy', w: 0.22 }, { t: 'p', w: 0.36, o: n % 2 ? mede(n, { lead: true }) : persian(n, { lead: true }) });
      its.forEach((it, j) => {
        if (it.startsWith('B:')) items.push({ t: 'b', k: it.slice(2), w: BW[it.slice(2)] });
        else if (it.startsWith('C:')) items.push({ t: 'c', w: 1.25 });
        else items.push({ t: 'p', w: 0.36, o: { hat, dress, kandys, hold: it, back: it === 'none', shield: it === 'spear' && hat !== 'curly', v: (n + j * 2) % 6 } });
      });
    });
    const tot = items.reduce((q, it) => q + it.w, 0), f = Math.min(1, 15.75 / tot);
    let x = 15.92;
    for (const it of items) {
      const w = it.w * f;
      if (it.t === 'cy') T(x - w * 0.5, 'tree');
      else if (it.t === 'p') P(x - 0.22 * Math.min(1, f + 0.15), it.o);
      else if (it.t === 'b') B(x - w + 0.24 * (it.w / 0.66), it.k);
      else if (it.t === 'c') { B(x - 0.44, 'horse', 0.95); T(x - w + 0.24, 'chariot'); }
      x -= w;
    }
  }
}
// the corner under a flight: its low tip lies at u = TIP in the row of trees, the slope rises SLOPE a metre toward +x
export const TIP = 2.35, SLOPE = 0.2166;
// everything that is not a register: the panel of the guards, the lion on the bull, the rows of trees, the ring and the sphinxes
function drawRest() {
  const foot = 7.93;
  for (let i = 0; i < 4; i++) {   // lv-central_frieze01: the left four end in a Persian, the right four begin with one behind his shield
    put('p', i % 2 ? persian(i, { hold: 'spear', short: true, quiver: i === 1 }) : mede(i, { hold: 'spear', short: true }), 1.12 + i * 0.66, foot, 1, 1.72, 6, 8);
    put('p', i % 2 ? mede(i + 2, { hold: 'spear', short: true, gorytos: false }) : persian(i + 2, { hold: 'spear', short: true, quiver: false, shield: true }), 6.88 - (3 - i) * 0.66, foot, -1, 1.72, 6, 8);
  }
  put('o', 'lionBull', 8.19, 7.96, 1, 0.75, 6, 8);
  // the corner's trees: as tall as the slope leaves (the band of rosettes over them), closer where they are small
  for (let x = 7.86; ;) { const h = Math.round(((x - 0.12 - TIP) * SLOPE - 0.05) * 50) / 50; if (h < 0.14) break; const w = h * 0.28 + 0.012; put('o', 'rowTree', x - w / 2, 9.275, 1, h, 8, 9.3); x -= w; }
  put('o', 'wingedRing', 10, 8.5, 1, 1.0, 8, 9.3);
  for (const d of [-1, 1]) { put('o', 'sphinx', 10 + d * 1.5, 9.2, -d, 1.15, 8, 9.3, { sol: sphinxSeated }); put('o', 'rowTree', 10 + d * 1.9, 9.24, 1, 0.98, 8, 9.3); }
  for (let x = 0.2; x < 15.9; x += 0.3137) put('o', 'parapetTree', x, 9.96, 1, 0.8, 9.3, 10);
}

const ATLASES = {};   // one atlas per era: 'today' (worn and broken) and 'complete' (as carved: no losses, pits or cracks)
// the atlas: { tex (R height, G fresh break), data (Uint8 heights, ATLAS_PXX x ATLAS_PX), sample(u, v [, blur]) -> 0..1
// (u, v in atlas metres from its top-left; blur: a box of that many metres, for the coarser meshes) }
export const reliefAtlas = whole(function* (era = 'today') {
  if (ATLASES[era]) return ATLASES[era];
  const COMPLETE = era === 'complete';
  let ATLAS = null;
  const W = ATLAS_PXX, Hh = ATLAS_PX, N = W * Hh;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh);
  const r = rnd(7.3);
  FIGS = [];
  const rows = [[0, 'guards'], [1, 'dign'], [2, 'royal'], [3, 'delegA'], [4, 'delegB'], [5, 'delegC']];
  for (const [y0, k] of rows) { drawRow(y0, k); yield; }
  drawRest(); yield;
  rosettes(12, 6 + 0.125, 2, 0.25);
  // the masses as flat levels -> a cut at the outline and a rounding over its first 4 cm (chamfer distance to the ground)
  {
    const img = ctx.getImageData(0, 0, W, Hh), d = img.data, dist = new Float32Array(N), BIG = 1e4;
    for (let i = 0; i < N; i++) dist[i] = d[i * 4] < 8 ? 0 : BIG;
    const a = 1, b = 1.414;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = dist[i]; if (!v) continue;
      if (x > 0) v = Math.min(v, dist[i - 1] + a); if (y > 0) { v = Math.min(v, dist[i - W] + a); if (x > 0) v = Math.min(v, dist[i - W - 1] + b); if (x < W - 1) v = Math.min(v, dist[i - W + 1] + b); } dist[i] = v; }
    yield;
    for (let y = Hh - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = dist[i]; if (!v) continue;
      if (x < W - 1) v = Math.min(v, dist[i + 1] + a); if (y < Hh - 1) { v = Math.min(v, dist[i + W] + a); if (x < W - 1) v = Math.min(v, dist[i + W + 1] + b); if (x > 0) v = Math.min(v, dist[i + W - 1] + b); } dist[i] = v; }
    yield;
    for (let i = 0; i < N; i++) { const t = Math.min(1, dist[i] / 26), e = t * (2 - t); const v = d[i * 4] * (0.58 + 0.42 * e); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; }
    ctx.putImageData(img, 0, 0);
  }
  yield;
  { ctx.filter = 'blur(0.8px)'; ctx.drawImage(ctx.canvas, 0, 0); ctx.filter = 'none'; }   // only the anti-aliasing: the cut stays one texel wide
  ctx.fillStyle = g(0.4);
  for (let k = 0; k < 6; k++) { ctx.fillRect(0, (k + 0.965) * P, W, 0.035 * P); ctx.fillRect(0, k * P, W, 0.015 * P); }
  // the rosette band's raised edges, the frames of the middle panel and of the one over it
  ctx.fillRect(12 * P, 6 * P, 2 * P, 0.018 * P); ctx.fillRect(12 * P, 6.232 * P, 2 * P, 0.018 * P);
  const frame = (x, y, w, h, t, v) => { ctx.fillStyle = g(v); ctx.fillRect(x * P, y * P, w * P, t * P); ctx.fillRect(x * P, (y + h - t * 0.6) * P, w * P, t * 0.6 * P); ctx.fillRect(x * P, y * P, t * P, h * P); ctx.fillRect((x + w - t) * P, y * P, t * P, h * P); };
  frame(0.85, 6, 6.3, 2, 0.085, 0.8); frame(0.935, 6.085, 6.13, 1.864, 0.03, 0.42); frame(8, 8, 4, 1.3, 0.06, 0.7);
  ctx.fillStyle = g(0.35); ctx.fillRect(0, 9.96 * P, W, 0.04 * P); ctx.fillRect(0, 9.28 * P, 8 * P, 0.02 * P);
  // the weathering: pits
  if (!COMPLETE) for (let i = 0; i < 7000; i++) { const x = r() * W, y = r() * Hh, rr = 0.5 + r() * r() * 2.0; ctx.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.25})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
  yield;
  // everything drawn: the base heights (R). finish() makes the atlas from them: the sculpted figures stamped in (when
  // their height maps are in), then the losses: chips and flakes off the figures' edges and faces (photos: pale fresh
  // breaks, the carving's face gone to a rough lower level), a face lost here and there, and the long hairline cracks
  const base = new Uint8Array(N), data = new Uint8Array(N), fid = new Uint16Array(N); let px = ctx.getImageData(0, 0, W, Hh).data, brk = new Uint8Array(N), fine = new Uint16Array(N);
  yield;
  // the texture: R the height, G a fresh break, as half floats (the sculpted bodies' smooth slopes need more than 8 bits:
  // 8-bit heights read as contour terraces in raking light), its mipmaps made here (no float render target needed)
  const ENC = new Uint16Array(65536), DEC = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) { ENC[i] = DataUtils.toHalfFloat(i / 65535); DEC[i] = DataUtils.fromHalfFloat(i); }
  const mips = []; for (let w = W, h = Hh; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { mips.push({ data: new Uint16Array(w * h * 2), width: w, height: h }); if (w === 1 && h === 1) break; }
  const tex = new DataTexture(mips[0].data, W, Hh, RGFormat, HalfFloatType);
  tex.mipmaps = mips; tex.generateMipmaps = false;
  tex.wrapS = RepeatWrapping; tex.wrapT = ClampToEdgeWrapping; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 8;
  // finish() and its upload are generators: at start-up run through at once, when the height maps land run a slice a
  // frame (no long stall on the main thread)
  function* upload() {
    const L0 = mips[0].data;
    for (let y = 0; y < Hh; y++) { if (y % 256 === 255) yield; const row = (Hh - 1 - y) * W; for (let x = 0; x < W; x++) {
      const q = y * W + x, f = fine[q], d = data[q] * 257;
      L0[(row + x) * 2] = ENC[f && !brk[q] && Math.abs(f - d) <= 300 ? f : d]; L0[(row + x) * 2 + 1] = ENC[brk[q] * 257]; } }
    for (let k = 1; k < mips.length; k++) {
      yield;
      const A = mips[k - 1], B = mips[k], sw = A.width, sh = A.height, a = A.data, b = B.data;
      for (let y = 0; y < B.height; y++) { if (y % 192 === 191) yield; for (let x = 0; x < B.width; x++) {
        const x0 = Math.min(sw - 1, x * 2), x1 = Math.min(sw - 1, x * 2 + 1), y0 = Math.min(sh - 1, y * 2), y1 = Math.min(sh - 1, y * 2 + 1);
        for (let c = 0; c < 2; c++) { const v = (DEC[a[(y0 * sw + x0) * 2 + c]] + DEC[a[(y0 * sw + x1) * 2 + c]] + DEC[a[(y1 * sw + x0) * 2 + c]] + DEC[a[(y1 * sw + x1) * 2 + c]]) * 0.25; b[(y * B.width + x) * 2 + c] = ENC[Math.min(65535, Math.round(v * 65535))]; }
      } }
    }
    tex.needsUpdate = true;
  }
  for (let i = 0; i < N; i++) base[i] = px[i * 4] * 0.4; px = null;   // what is drawn (bands, frames) stands up to 2 cm proud
  const FL = FIGS;   // this atlas' own figures (another era's atlas may be drawn meanwhile)
  function* finish(maps) {
    const r = rnd(9.1);
    data.set(base); brk.fill(0); fid.fill(0); fine.fill(0);
    for (let fi = 0; fi < FL.length; fi++) {
      const f = FL[fi];
      f.flakes = []; if (fi % 40 === 39) yield;
      const m = maps && maps.get(f.key); if (!m) continue;
      const sP = f.s * P, xb = f.x * P + f.dir * m.o[0] * sP, yb = f.foot * P - m.o[1] * sP, ya = f.v0 * P, yz = f.v1 * P, k = 255 / DEPTH;
      for (let j = 0; j < m.ny; j++) {
        const Y = Math.floor(yb - (j + 0.5)); if (Y < ya || Y >= yz) continue;
        for (let i = 0; i < m.nx; i++) {
          const hv = m.h[j * m.nx + i]; if (hv <= 0.0004) continue;
          const X = ((Math.floor(xb + f.dir * (i + 0.5)) % W) + W) % W, q = Y * W + X, val = Math.min(255, hv * k);
          if (val > data[q]) data[q] = Math.round(val);
          if (val * 257 > fine[q]) fine[q] = Math.round(val * 257);
          if (val >= base[q] - 1) fid[q] = fi + 1;
        }
      }
    }
    yield;
    const flake = (cx, cy, rad, floor) => {
      const n = 9, rs = Array.from({ length: n }, () => 0.45 + r() * 0.7);
      const x0 = Math.max(0, cx - rad * 1.2 | 0), x1 = Math.min(W - 1, cx + rad * 1.2 | 0), y0 = Math.max(0, cy - rad * 1.2 | 0), y1 = Math.min(Hh - 1, cy + rad * 1.2 | 0);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy, an = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * n, i0 = Math.floor(an) % n, ft = an - Math.floor(an);
        const lim = rad * (rs[i0] * (1 - ft) + rs[(i0 + 1) % n] * ft);
        if (dx * dx + dy * dy < lim * lim) { const i = y * W + x; if (data[i] > floor) { data[i] = floor; brk[i] = 255; } }
      }
      // the same break on the sculpted figure under it (its mesh near the camera), in the figure's frame
      const id = fid[(cy | 0) * W + (cx | 0)];
      if (id) { const f = FL[id - 1]; f.flakes.push({ t: 'flk', c: [(cx / P - f.x) / (f.dir * f.s), (f.foot - cy / P) / f.s], R: rad / P / f.s, rs, fl: floor / 255 * DEPTH, dir: f.dir }); }
    };
    if (COMPLETE) { yield; yield* upload(); return; }   // as carved: none of the losses below
    // a face lost (photos: here and there a face or a hand broken away)
    // pass 5c: a nose broken off here and there (photos: the tip gone to a pale break, the face kept)
    if (maps) FL.forEach((f, i) => { if (f.kind === 'p' && ((i * 2654435761) >>> 0) % 100 < 9) flake(f.x * P + f.dir * 0.08 * f.s * P | 0, (f.foot - 0.772 * f.s) * P | 0, 0.011 * f.s * P, 255 * 0.5); });
    if (maps) FL.forEach((f) => { if (f.kind === 'p' && r() < 0.09) flake(f.x * P + f.dir * 0.042 * f.s * P | 0, (f.foot - 0.8 * f.s) * P | 0, (0.032 + r() * 0.02) * f.s * P, 255 * (0.25 + r() * 0.2)); });
    // pass 5: chips along the carving's edges and the slab joints (the scans and photos), none in the middle of a body
    const edgeAt = (x, y) => { const h = data[y * W + x]; if (h < 40) return false; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < Hh && data[yy * W + xx] < h * 0.5) return true; } return false; };
    for (let i = 0; i < 520; i++) {
      let x = 0, y = 0, tries = 0;
      do { x = r() * W | 0; y = r() * Hh | 0; tries++; } while (!edgeAt(x, y) && tries < 60);
      if (tries >= 60) continue;
      const rad = (0.004 + r() * r() * 0.022) * P, h = data[y * W + x];
      flake(x, y, rad, h * (0.3 + r() * 0.4));
    }
    for (let i = 0; i < 70; i++) {   // cracks: a jagged line wandering down (and along) through a register
      let x = r() * W, y = Math.floor(r() * 6) * P + r() * 0.3 * P, ang = Math.PI / 2 + (r() - 0.5) * 0.8;
      const L = (0.3 + r() * 1.0) * P;
      for (let t = 0; t < L; t += 1) {
        ang += (r() - 0.5) * 0.25; x += Math.cos(ang); y += Math.sin(ang);
        const xi = x | 0, yi = y | 0; if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= Hh - 1) break;
        for (const o of [0, 1]) { const j = yi * W + xi + o; data[j] = Math.max(0, data[j] - 14); brk[j] = Math.max(brk[j], 90); }
        if (r() < 0.04 && edgeAt(xi, yi)) flake(xi, yi, (0.008 + r() * 0.02) * P, data[yi * W + xi] * 0.4);   // a chip where the crack meets an edge (pass 5b: only there; on a body they read as round holes)
      }
    }
    yield;
    yield* upload();
  }
  for (const _ of finish(null)) ;   // eslint-disable-line no-unused-vars
  const tapA = (arr, u, v) => {   // bilinear, u wraps across the atlas
    const x = ((u * PPM) % W + W) % W, y = Math.min(Hh - 1.001, Math.max(0, v * PPM));
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x1 = (xi + 1) % W;
    const a = arr(yi * W + xi), b = arr(yi * W + x1), c = arr((yi + 1) * W + xi), d = arr((yi + 1) * W + x1);
    return (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) / 255;
  };
  const full = (i) => data[i];
  const sample = (u, v, blur = 0) => blur ? (tapA(full, u, v) * 2 + tapA(full, u - blur, v) + tapA(full, u + blur, v) + tapA(full, u, v - blur) + tapA(full, u, v + blur)) / 6 : tapA(full, u, v);
  // the same with the figures in `present` (figure index + 1) taken out: the ground under the sculpted meshes
  const sampleG = (u, v, blur, present) => {
    const ar = (i) => { const id = fid[i]; return id && present.has(id) ? base[i] : data[i]; };
    return blur ? (tapA(ar, u, v) * 2 + tapA(ar, u - blur, v) + tapA(ar, u + blur, v) + tapA(ar, u, v - blur) + tapA(ar, u, v + blur)) / 6 : tapA(ar, u, v);
  };
  ctx = null;
  // as built, painted: the ground Egyptian blue (attested on these fronts, NOTES.md), the middle slab under a thin coat of the same (a guess: left without text and colour by the masons, bare it stood out like a hole), the frames bare
  const paint = COMPLETE ? new Paint(ATLAS_MX, ATLAS_M, { ground: ['blue', 0.92], wrap: true }) : null;
  if (paint) paint.by = (t) => feed(t, era, true);
  const colour = async () => {
    const O = paint.begin(); O.ground(3.55, 4.45, 6.25, 7.95, 'blue', BLANK); O.ground(12, 14, 6.4, 7.6, 'blue', 0); O.band(12, 14, 6, 6.25, 8);
    for (let k = 0; k < 6; k++) O.area(0, 16, k + 0.965, k + 1, () => ['cream', 0.5]).area(0, 16, k, k + 0.015, () => ['cream', 0.5]);
    for (const [x, y, w, h, t] of [[0.85, 6, 6.3, 2, 0.115], [8, 8, 4, 1.3, 0.06]]) O.area(x, x + w, y, y + h, (u, v) => (Math.min(u - x, x + w - u, v - y, y + h - v) < t ? ['red', 0.7] : null));
    for (let i = 0; i < FL.length; i++) { const f = FL[i], w = f.kind === 'p' ? whoIs('', f.o) : whoIs(f.k); O.fig(f.key, solidsOf(f), { x: f.x, foot: f.foot, d: f.dir, s: f.s, n: f.kind === 'p' && f.o.hold !== 'spear' ? (i >> 2) * 3 : i, ...w }, [-1, 17, f.v0, f.v1]); if (i % 12 === 11) await new Promise((r) => setTimeout(r, 0)); }
    O.done();
  };
  // the height maps of every kind of figure, in the workers; then the atlas made again with them stamped in
  const maps = new Map(), t0 = performance.now();
  for (const f of FL) { f.key = figKey(f); if (!maps.has(f.key)) maps.set(f.key, f); }
  const jobs = [...maps.entries()].map(([key, f]) => sculptHeight(solidsOf(f), 1 / (PPM * f.s), 'apadana').then((m) => maps.set(key, m)));
  const ready = Promise.all(jobs).then(async () => { performance.mark('reliefs-apadana-heights'); for (const _ of finish(maps)) await new Promise((r) => setTimeout(r, 0)); brk = fine = null; ATLAS.stamped = true; performance.mark('reliefs-apadana-ready'); if (paint) colour(); ATLAS.stampMs = performance.now() - t0; ATLAS.kinds = maps.size; return ATLAS; });
  // 1 where a figure in `present` lies within ~1.6 cm (the fine mesh's vertices there drop the atlas' drawn cut, which the
  // sculpted mesh replaces; its halo would stick out past the mesh's outline as a pixel comb)
  const nearG = (u, v, present) => {
    const x0 = Math.floor(((u * PPM) % W + W) % W), y0 = Math.floor(v * PPM);
    for (let dy = -4; dy <= 4; dy += 2) { const y = y0 + dy; if (y < 0 || y >= Hh) continue;
      for (let dx = -4; dx <= 4; dx += 2) { const id = fid[y * W + ((x0 + dx) % W + W) % W]; if (id && present.has(id)) return 1; } }
    return 0;
  };
  ATLAS = ATLASES[era] = { tex, data, sample, sampleG, nearG, canvas: cv, ready, stamped: false, figs: FL, fid, era, paint };
  return ATLAS;
});

// ------------------------------------------------------------------ carving a face from the atlas
// A relief panel on a vertical plane: origin O (terrace frame, the panel's bottom-left as seen from the front), T the
// unit vector along it (to the viewer's right), N its outward normal; the panel spans `len` metres along T, from
// bottom(a) to top(a) metres up (a = 0..len). The atlas region reg = [u0, v0, w, h] is laid on it from uOff (metres
// into the region, wrapping across the atlas' width) with `scale` atlas metres per metre; the atlas row's foot sits
// at the panel's bottom line (shear: each column follows bottom(a), so figures stay upright on a sloping band).
// flip: mirror along (figures face the other way). step: the grid (m); 0 = flat (far level). a0..a1: build only that
// stretch along (the near window). blur: the heights averaged over that many atlas metres (the coarse meshes, so the
// crisp cuts do not alias into a saw on a 5 cm grid; the shader draws the cut at every pixel).
export class ReliefBuilder {
  constructor(atlas) { this.A = atlas; this.p = []; this.n = []; this.uv = []; this.t = []; this.k = []; this.sc = []; this.tp = []; }
  panel({ O, T, N, len, bottom, top, reg, uOff = 0, scale = 1, flip = false, step = 0.04, depth = DEPTH, worn = 0, a0 = 0, a1 = null, blur = 0, samp = null, hide = null, ny: nyF = 0, crown = null }) {
    const A1 = a1 ?? len, span = A1 - a0;
    if (span <= 1e-4) return;
    const cx = step ? Math.max(1, Math.ceil(span / step)) : 1;
    const ny = (a) => step ? Math.max(1, Math.ceil((top(a) - bottom(a)) / step)) : 1;
    const NY = nyF || (step ? Math.max(...Array.from({ length: 9 }, (_, i) => ny(a0 + span * i / 8))) : 1);
    const [ru0, rv0, rw, rh] = reg;
    const vert = (a, f) => {   // a along, f 0..1 up
      const yb = bottom(a), yt = top(a), y = yb + (yt - yb) * f, hgt = y - yb;
      const ua = flip ? (len - a) : a;
      const au = ru0 + ((uOff + ua * scale) % rw + rw) % rw, av = rv0 + rh - Math.min(rh, hgt * scale);   // atlas metres from the top
      const inside = hgt * scale <= rh + 1e-6;
      let h = step && inside ? (samp ? samp(au, av, blur) : this.A.sample(au, av, blur)) : 0;
      h *= depth * (1 - worn * 0.5);
      const x = O[0] + T[0] * a + N[0] * h, z = O[2] + T[2] * a + N[2] * h;
      this.p.push(x, y, z); this.n.push(N[0], 0, N[2]); this.uv.push(au / ATLAS_MX, 1 - (inside ? av : rv0) / ATLAS_M);
      const td = flip ? -1 : 1; this.t.push(T[0] * td, 0, T[2] * td); this.k.push(hide && inside ? -hide(au, av) : 0); this.sc.push(scale); this.tp.push(crown ? crown(a) : top(a));
    };
    const base = this.p.length / 3, W = cx + 1;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= cx; i++) vert(a0 + span * i / cx, j / NY);
    const idx = this.idx || (this.idx = []);
    for (let j = 0; j < NY; j++) for (let i = 0; i < cx; i++) {
      const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1;
      // wind so the face looks along N
      idx.push(a, b, d, a, d, c);
    }
  }
  build() {
    const g2 = new BufferGeometry();
    g2.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g2.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g2.setAttribute('aUv', new Float32BufferAttribute(this.uv, 2)); g2.setAttribute('aT', new Float32BufferAttribute(this.t, 3)); g2.setAttribute('aK', new Float32BufferAttribute(this.k, 1)); g2.setAttribute('aSc', new Float32BufferAttribute(this.sc, 1)); g2.setAttribute('aTop', new Float32BufferAttribute(this.tp, 1));
    g2.setIndex(this.idx || []); g2.computeBoundingSphere();
    return g2;
  }
}

// The four royal tombs. They are alike, so one carved height field serves all four (the report, Fig. 32): a cross cut
// into the cliff with a dressed border; the blank bottom register; the middle register as a palace front (antae at
// the ends, a porch with four engaged columns on stepped bases with addorsed-bull capitals, the entablature of plain
// bands and dentils, the doorway with its banded frame, fluted cornice, the sham-door slab above and the black
// opening below); the top register framed, with the throne carried by two rows of the empire's peoples, the king on
// his three-step pedestal facing the fire altar, the winged figure in its ring above, the moon at the corner, and
// three figures stacked in each side frame.
// The field is turned into a displaced grid (true relief silhouettes under raking light) plus a normal map of its
// fine detail; each tomb gets its own weathering in vertex colours.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial, Mesh, Group } from 'three';
import { kit, cavity, normalPx, pxTex, dressedDetail } from './tex.js';
import { REG, TOMBS } from './site.js';
import { hex, mix3, sm } from './util.js';
import { crossDist } from './rock.js';
import { rng, noise2, fbm } from '../../tex.js';

const U0 = REG.wMid / 2 + 1.4, V0 = -1.4, V1 = REG.low + REG.mid + REG.top + 1.4, PPM = 44;
const B1 = REG.low, B2 = REG.low + REG.mid, B3 = B2 + REG.top;   // 6.8, 14.5, 23.0
const HW = REG.wTop / 2, HM = REG.wMid / 2, ANT = HM - REG.antae;
export const COLS = [-1.5, -0.5, 0.5, 1.5].map((k) => k * REG.colStep);
const ZB = -1.25;                 // the porch's back wall
const DOOR = { w: 2.45, h: 4.25, cor: 0.63, ow: 1.4, oh: 3.65, open: 1.6 };

// ------------------------------------------------------------------ drawings (canvas kits)
// a standing figure in profile facing right; s = height in metres; opts: crown, bow, raise, spear, hands to face
function profileFigure(K, x, y, s, o = {}) {
  const v = o.v ?? 0.85, w = s * 0.3;
  // robe: wide sleeves, the hem flaring a little, a fold line down the front
  K.poly([[x - w * 0.55, y + 0.03 * s], [x + w * 0.6, y + 0.03 * s], [x + w * 0.42, y + 0.55 * s], [x + w * 0.3, y + 0.8 * s], [x - w * 0.35, y + 0.8 * s], [x - w * 0.5, y + 0.55 * s]], v * 0.8, 0.015 * s);
  K.dome(x, y + 0.5 * s, w * 0.45, 0.3 * s, v * 0.7, v * 0.9, 0, 0.02 * s);
  K.groove([[x + w * 0.05, y + 0.75 * s], [x + w * 0.2, y + 0.08 * s]], 0.012 * s, v * 0.55);
  K.groove([[x - w * 0.15, y + 0.6 * s], [x - w * 0.25, y + 0.1 * s]], 0.01 * s, v * 0.6);
  // feet
  K.limb(x - w * 0.1, y + 0.02 * s, x + w * 0.45, y + 0.02 * s, 0.03 * s, 0.025 * s, v * 0.7, v * 0.8);
  // head, beard, hair at the nape
  K.dome(x + w * 0.05, y + 0.885 * s, 0.065 * s, 0.075 * s, v * 0.75, v, 0, 0.01 * s);
  K.poly([[x + w * 0.08, y + 0.86 * s], [x + w * 0.32, y + 0.86 * s], [x + w * 0.3, y + 0.79 * s], [x + w * 0.05, y + 0.78 * s]], v * 0.85, 0.008 * s);
  K.dome(x - w * 0.18, y + 0.84 * s, 0.05 * s, 0.045 * s, v * 0.7, v * 0.85, 0, 0.01 * s);
  if (o.crown) K.poly([[x - w * 0.15, y + 0.93 * s], [x + w * 0.25, y + 0.93 * s], [x + w * 0.22, y + 1.0 * s], [x - w * 0.12, y + 1.0 * s]], v * 0.9, 0.008 * s);
  if (o.raise) { // the right hand raised, palm out
    K.limb(x + w * 0.2, y + 0.74 * s, x + w * 0.75, y + 0.68 * s, 0.045 * s, 0.035 * s, v * 0.75, v * 0.95);
    K.limb(x + w * 0.75, y + 0.68 * s, x + w * 0.85, y + 0.82 * s, 0.035 * s, 0.03 * s, v * 0.75, v * 0.95);
  }
  if (o.bow) { // the left hand holds the bow whose tip rests on the ground ahead
    K.limb(x + w * 0.1, y + 0.7 * s, x + w * 0.7, y + 0.45 * s, 0.045 * s, 0.035 * s, v * 0.7, v * 0.9);
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([x + w * (0.95 + Math.sin(t * Math.PI) * 0.18), y + (0.02 + t * 0.6) * s]); }
    for (let i = 0; i < 12; i++) K.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.014 * s, 0.014 * s, v * 0.7, v * 0.8);
  }
  if (o.spear) K.limb(x + w * 0.5, y + 0.02 * s, x + w * 0.5, y + 1.08 * s, 0.012 * s, 0.01 * s, v * 0.7, v * 0.8);
  if (o.mourn) K.limb(x + w * 0.2, y + 0.72 * s, x + w * 0.28, y + 0.87 * s, 0.04 * s, 0.03 * s, v * 0.75, v * 0.9);
}
// a throne-bearer: a small figure facing out, both arms raised to the beam above
function bearer(K, x, y, s, r) {
  const v = 0.8 + r() * 0.15, w = s * 0.3;
  K.poly([[x - w * 0.5, y + 0.02 * s], [x + w * 0.5, y + 0.02 * s], [x + w * 0.4, y + 0.62 * s], [x - w * 0.4, y + 0.62 * s]], v * 0.8, 0.02 * s);
  K.dome(x, y + 0.45 * s, w * 0.38, 0.2 * s, v * 0.7, v * 0.92, 0, 0.02 * s);
  K.limb(x - w * 0.18, y + 0.05 * s, x - w * 0.12, y + 0.35 * s, 0.05 * s, 0.05 * s, v * 0.6, v * 0.8);
  K.limb(x + w * 0.18, y + 0.05 * s, x + w * 0.12, y + 0.35 * s, 0.05 * s, 0.05 * s, v * 0.6, v * 0.8);
  K.dome(x, y + 0.72 * s, 0.075 * s, 0.085 * s, v * 0.75, v, 0, 0.01 * s);
  const hat = r(); if (hat < 0.35) K.poly([[x - 0.06 * s, y + 0.78 * s], [x + 0.06 * s, y + 0.78 * s], [x + 0.02 * s, y + 0.93 * s]], v * 0.85, 0.01 * s);
  else if (hat < 0.6) K.dome(x, y + 0.8 * s, 0.08 * s, 0.04 * s, v * 0.7, v * 0.85, 0, 0.01 * s);
  K.limb(x - w * 0.35, y + 0.58 * s, x - w * 0.42, y + 0.98 * s, 0.035 * s, 0.03 * s, v * 0.65, v * 0.85);
  K.limb(x + w * 0.35, y + 0.58 * s, x + w * 0.42, y + 0.98 * s, 0.035 * s, 0.03 * s, v * 0.65, v * 0.85);
}

// the top register's picture: 10.9 x 8.5 m (frame and inner panel), relief height 0..1 = 0..0.38 m
function topDrawing(seed) {
  const K = kit(REG.wTop, REG.top, 60, seed), r = K.r, cx = REG.wTop / 2;
  K.fill(0);
  const p0 = 0.53, pw = REG.wTop - 2 * p0, base = p0;   // the inner panel: x from p0, y from p0
  const X = (u) => cx + u;
  // the throne: base, two tiers of bearers, middle beam, the platform with its cornice; the legs at the ends
  K.rect(X(-4.6), base, X(4.6), base + 0.25, 0.6, 0.01);
  K.rect(X(-4.45), base + 1.95, X(4.45), base + 2.25, 0.6, 0.01);
  K.rect(X(-4.7), base + 3.95, X(4.7), base + 4.18, 0.62, 0.01);
  K.rect(X(-4.8), base + 4.18, X(4.8), base + 4.35, 0.72, 0.01);
  for (let i = 0; i < 46; i++) { const x = X(-4.6 + i * 0.2); K.rect(x, base + 4.0, x + 0.1, base + 4.14, 0.7, 0.004); }
  for (const sgn of [-1, 1]) {
    const lx = X(sgn * 4.55);
    K.rect(lx - 0.17, base, lx + 0.17, base + 4.3, 0.55, 0.01);
    for (const yy of [0.6, 1.5, 2.6, 3.5]) K.dome(lx, base + yy, 0.2, 0.12, 0.55, 0.75, 0, 0.01);
    K.dome(lx + sgn * 0.08, base + 0.12, 0.26, 0.14, 0.6, 0.8, 0, 0.01);   // the lion's paw
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 14; i++) bearer(K, X(-4.1 + i * (8.2 / 13)), base + 0.27 + row * 2.0, 1.68, r);
  // above: the king on his pedestal, the altar, the winged figure, the moon
  const py = base + 4.35;
  K.rect(X(-3.0), py, X(-1.6), py + 0.14, 0.7); K.rect(X(-2.88), py + 0.14, X(-1.72), py + 0.28, 0.72); K.rect(X(-2.76), py + 0.28, X(-1.84), py + 0.42, 0.74);
  profileFigure(K, X(-2.45), py + 0.42, 2.55, { crown: true, raise: true, bow: true, v: 0.95 });
  K.rect(X(2.0), py, X(2.9), py + 0.18, 0.7); K.rect(X(2.1), py + 0.18, X(2.8), py + 0.32, 0.72);
  K.rect(X(2.22), py + 0.32, X(2.68), py + 1.35, 0.68);
  K.rect(X(2.1), py + 1.35, X(2.8), py + 1.5, 0.72); K.rect(X(2.0), py + 1.5, X(2.9), py + 1.68, 0.74);
  K.poly([[X(2.15), py + 1.68], [X(2.75), py + 1.68], [X(2.62), py + 2.05], [X(2.5), py + 1.9], [X(2.45), py + 2.2], [X(2.35), py + 1.92], [X(2.25), py + 2.1]], 0.65, 0.02);
  const wy = base + 6.15, wx = X(0.15);
  for (const sgn of [-1, 1]) for (let t = 0; t < 3; t++) {
    const yy = wy + 0.12 - t * 0.12, len = 1.45 - t * 0.18;
    K.poly([[wx + sgn * 0.3, yy + 0.07], [wx + sgn * (0.3 + len), yy + 0.1 - t * 0.02], [wx + sgn * (0.3 + len * 0.96), yy - 0.06], [wx + sgn * 0.3, yy - 0.05]], 0.6 + t * 0.06, 0.012);
    for (let f = 0; f < 9; f++) K.groove([[wx + sgn * (0.35 + f * len / 9), yy + 0.08], [wx + sgn * (0.33 + f * len / 9), yy - 0.05]], 0.012, 0.45);
  }
  K.poly([[wx - 0.25, wy - 0.25], [wx + 0.25, wy - 0.25], [wx + 0.42, wy - 0.75], [wx - 0.42, wy - 0.75]], 0.6, 0.012);   // the tail
  K.g.save(); K.g.globalCompositeOperation = 'lighten'; K.g.filter = 'blur(1px)'; K.g.strokeStyle = K.grey(0.8); K.g.lineWidth = 0.07 * K.ppm;
  K.g.beginPath(); K.g.arc(K.X(wx), K.Y(wy), 0.3 * K.ppm, 0, Math.PI * 2); K.g.stroke(); K.g.restore();
  K.dome(wx, wy + 0.08, 0.1, 0.11, 0.7, 0.95, 0, 0.01); K.dome(wx, wy - 0.12, 0.16, 0.12, 0.65, 0.85, 0, 0.01);
  K.limb(wx + 0.1, wy - 0.08, wx + 0.32, wy + 0.18, 0.03, 0.025, 0.7, 0.85);
  K.dome(X(4.0), base + 6.55, 0.3, 0.3, 0.55, 0.75, 0, 0.01); K.dome(X(4.06), base + 6.6, 0.22, 0.22, 0.4, 0.5, 0, 0.005);
  // the side frames: three figures stacked on each side (guards on the left, mourners on the right)
  for (let k = 0; k < 3; k++) {
    const y0 = 0.25 + k * 2.75;
    profileFigure(K, 0.22, y0, 2.35, { spear: true, v: 0.75 });
    profileFigure(K, REG.wTop - 0.3, y0, 2.35, { mourn: true, v: 0.75 });
  }
  return K;
}

// one capital: two kneeling bull foreparts back to back carrying the beam, 2.4 x 1.05 m
function capitalDrawing(seed) {
  const K = kit(2.4, 1.05, 60, seed), c = 1.2;
  K.fill(0);
  K.rect(c - 0.3, 0.55, c + 0.3, 1.05, 0.62, 0.01);   // the beam's seat between the necks
  for (const sgn of [-1, 1]) {
    K.dome(c + sgn * 0.42, 0.55, 0.42, 0.3, 0.55, 0.95, 0, 0.02);                 // shoulders and chest
    K.dome(c + sgn * 0.85, 0.72, 0.2, 0.2, 0.6, 1.0, 0, 0.015);                  // the head
    K.dome(c + sgn * 1.04, 0.66, 0.1, 0.09, 0.6, 0.9, 0, 0.01);                  // the muzzle
    K.limb(c + sgn * 0.85, 0.86, c + sgn * 0.98, 1.0, 0.03, 0.015, 0.6, 0.85);   // the horn
    K.limb(c + sgn * 0.72, 0.85, c + sgn * 0.62, 0.93, 0.03, 0.02, 0.55, 0.75);  // the ear
    K.limb(c + sgn * 0.6, 0.35, c + sgn * 0.88, 0.22, 0.07, 0.05, 0.55, 0.8);    // folded foreleg
    K.limb(c + sgn * 0.88, 0.22, c + sgn * 0.7, 0.08, 0.05, 0.04, 0.55, 0.75);
    for (let i = 0; i < 4; i++) K.groove([[c + sgn * (0.22 + i * 0.08), 0.75], [c + sgn * (0.3 + i * 0.08), 0.36]], 0.015, 0.5);   // the curls on the chest
  }
  K.rect(c - 0.22, 0.0, c + 0.22, 0.3, 0.45, 0.01);   // the block on the shaft
  return K;
}

// ------------------------------------------------------------------ the field
// z (m) of the tomb front at (u, v), in front of the top register's plane; null outside the drawn area
function buildField(era) {
  const W = Math.round(2 * U0 * PPM), H = Math.round((V1 - V0) * PPM), z = new Float32Array(W * H);
  const crisp = era === 'complete';
  const top = topDrawing(3301), topH = top.read(crisp ? 1.0 : 1.6, crisp ? 0 : 0.05, 11);
  const cap = capitalDrawing(3302), capH = cap.read(crisp ? 1.0 : 1.4, crisp ? 0 : 0.04, 12);
  const sample = (arr, Kw, Kh, x, y) => { // bilinear, x/y in px of that kit; y down
    if (x < 0 || y < 0 || x > Kw - 1.001 || y > Kh - 1.001) return 0;
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, i = yi * Kw + xi;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) + (arr[i + Kw] * (1 - fx) + arr[i + Kw + 1] * fx) * fy;
  };
  const cornice = (u, v) => { // the Egyptian cornice: a cavetto with 38 flutes
    const t = (v - (B1 + DOOR.h)) / DOOR.cor, half = DOOR.w / 2 + 0.12 + t * 0.12;
    if (Math.abs(u) > half) return null;
    const flute = Math.abs(u) < half - 0.05 && t < 0.78 ? Math.cos((u / (2 * half)) * 38 * Math.PI * 2) * 0.012 : 0;
    return ZB + 0.3 + Math.sin(t * Math.PI * 0.9) * 0.12 + (t > 0.78 ? 0.16 : 0) + flute;
  };
  for (let j = 0; j < H; j++) {
    const v = V1 - (j + 0.5) / PPM;
    for (let i = 0; i < W; i++) {
      const u = -U0 + (i + 0.5) / PPM, au = Math.abs(u);
      let zz = v >= B1 && v < B2 ? 0.1 : 0.05;   // outside the cross nothing shows (the cliff's collar takes over)
      if (v >= 0 && v < B1 && au < HW) zz = 0.05;                       // bottom register: blank
      else if (v >= B1 && v < B2 && au < HM) {                           // the palace front
        if (au > ANT) zz = 0.1;                                          // antae
        else {
          zz = ZB;
          const ev = v - B2;   // entablature from the top down: fillet, dentils, three bands
          if (ev > -0.52) zz = -0.22;
          else if (ev > -0.98) { zz = -0.62; const ph = ((u + 20) / 0.27) % 1; if (ph < 0.6 && ev < -0.58 && ev > -0.94) zz = -0.42; }
          else if (ev > -1.12) zz = -0.66; else if (ev > -1.26) zz = -0.76; else if (ev > -1.4) zz = -0.86;
          else {
            // columns: base (two-step plinth, torus), tapering shaft, the capital drawing
            for (const cu of COLS) {
              const du = Math.abs(u - cu), cv = v - B1;
              let cz = -99;
              if (cv < 0.12 && du < 0.5) cz = ZB + 0.38; else if (cv < 0.25 && du < 0.42) cz = ZB + 0.34;
              else if (cv < 0.42 && du < 0.33) { const rr = 0.33 - Math.abs(cv - 0.335) * 0.6; if (du < rr) cz = ZB + Math.sqrt(rr * rr - du * du); }
              else if (cv < 6.22 - 1.05) { const rr = 0.235 - (cv - 0.42) / (5.17 - 0.42) * 0.0475; if (du < rr) cz = ZB + 0.08 + Math.sqrt(rr * rr - du * du); }
              if (cv >= 6.22 - 1.05 && cv < 6.22 && du < 1.2) { const h = sample(capH, cap.W, cap.H, (u - cu + 1.2) * 60, (6.22 - cv) * 60); if (h > 0.02) cz = Math.max(cz, ZB + h * 0.75); }
              if (cz > zz) zz = cz;
            }
            // the doorway: banded frame, cornice, sham-door slab, the opening
            const dv = v - B1;
            if (au < DOOR.w / 2 && dv < DOOR.h) {
              zz = ZB + 0.25; if (au < DOOR.w / 2 - 0.13) zz = ZB + 0.19; if (au < DOOR.w / 2 - 0.26) zz = ZB + 0.13;
              if (au < DOOR.ow / 2 && dv < DOOR.oh) {
                if (dv < DOOR.open) zz = crisp ? ZB - 0.22 + (Math.abs(au - DOOR.ow / 4) < 0.27 && Math.abs(dv - 0.8) < 0.7 ? 0.04 : 0) : -1.75;
                else { zz = ZB - 0.18; const pu = au < 0.06 || (au > 0.6) || Math.abs(dv - 2.6) < 0.05 || Math.abs(dv - 3.15) < 0.05 || dv > DOOR.oh - 0.06 || dv < DOOR.open + 0.06; if (pu) zz = ZB - 0.12; }
              }
            } else if (au < DOOR.w / 2 + 0.3 && dv >= DOOR.h && dv < DOOR.h + DOOR.cor) { const c = cornice(u, v); if (c !== null) zz = Math.max(zz, c); }
          }
        }
      } else if (v >= B2 && v < B3 && au < HW) {                          // the top register: frame and picture
        const iu = u + HW, iv = v - B2;
        const inner = au < HW - 0.53 && iv > 0.53 && iv < REG.top - 0.53;
        zz = inner ? -0.3 : 0.0;
        zz += sample(topH, top.W, top.H, iu * 60, (REG.top - iv) * 60) * 0.38;
      }
      z[j * W + i] = zz;
    }
  }
  return { z, W, H };
}

// ------------------------------------------------------------------ geometry and materials
export const meta = {
  id: 'naqsh-e-rostam/tomb-facade', name: { fa: 'نمای صلیبی آرامگاه', en: 'Cross-shaped tomb facade' }, kind: 'building-part', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 18.72, d: 1.4, h: 23 }, sources: ['NOTES.md#tombs'], budget: { tris: 60000 },
};
export const build = (ctx = {}) => { const g = tombs(ctx.era || 'today', dressedDetail(256), null, (m) => m).group, m = g.children[2]; m.position.set(0, 0, 0); m.rotation.y = 0; const o = new Group(); o.add(m); return o; };
let FIELD = null;
export function tombs(era, dressed, U, patch) {
  const t0 = performance.now();
  const F = FIELD && FIELD.era === era ? FIELD : (FIELD = { era, ...buildField(era) });
  const { z, W, H } = F;
  const cav = cavity(z, W, H, 0.35 * PPM);
  // fine detail only for the normal map (the mesh carries the big forms)
  const blur = cavity(z, W, H, 3), det = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) det[i] = Math.max(-0.08, Math.min(0.08, blur[i]));
  const nmap = pxTex(normalPx(det, W, H, PPM * 0.5 * 1.4, false), W, H, false, false);
  const at = (arr, u, v) => {
    const x = (u + U0) * PPM - 0.5, y = (V1 - v) * PPM - 0.5, xi = Math.max(0, Math.min(W - 2, Math.floor(x))), yi = Math.max(0, Math.min(H - 2, Math.floor(y)));
    const fx = Math.min(1, Math.max(0, x - xi)), fy = Math.min(1, Math.max(0, y - yi)), i = yi * W + xi;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) + (arr[i + W] * (1 - fx) + arr[i + W + 1] * fx) * fy;
  };
  // the grid: fine over the middle and top registers, coarser on the blank bottom register
  const run = (stops, df) => { const o = []; for (let q = 0; q < stops.length - 1; q++) { const a = stops[q], b = stops[q + 1], n = Math.max(1, Math.round((b - a) / df)); for (let i = 0; i < n; i++) o.push(a + (b - a) * i / n); } o.push(stops[stops.length - 1]); return o; };
  const us = run([-HM, -ANT, -HW, HW, ANT, HM], 0.1), vs = [...run([0, B1 - 0.02], 0.22), ...run([B1, B2 - 1.42, B2, B3], 0.088)];
  const nu = us.length, nv = vs.length, N = nu * nv;
  const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2), base = new Float32Array(N * 4);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * nu + i, u = us[i], v = vs[j];
    pos[k * 3] = u; pos[k * 3 + 1] = v; pos[k * 3 + 2] = at(z, u, v);
    uv[k * 2] = (u + U0) / (2 * U0); uv[k * 2 + 1] = (v - V0) / (V1 - V0);
    uv1[k * 2] = u / 3; uv1[k * 2 + 1] = v / 3;
    base[k * 4] = at(cav, u, v); base[k * 4 + 1] = crossDist(u, v); base[k * 4 + 2] = u; base[k * 4 + 3] = v;
  }
  const idx = [];
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
    const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1;
    if (crossDist((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2) > 0) continue;
    idx.push(a, b, d, a, d, c);
  }
  const index = new Uint32BufferAttribute(new Uint32Array(idx), 1);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, map: dressed.map, normalMap: nmap });
  mat.map = dressed.map.clone(); mat.map.channel = 1; mat.map.needsUpdate = true;
  mat.color.setRGB(1.5, 1.45, 1.34);
  patch(mat, 'tomb');
  const C = { stone: hex(0xe2c7a4), warm: hex(0xdbb68e), grey: hex(0xc6b39c), streak: hex(0x6e5a48), black: hex(0x0d0b0a), blue: hex(0x5a7f9c), red: hex(0xa0563f), green: hex(0x7c8c63), bronze: hex(0x5a4a34), dust: hex(0xd6bb98), rock: hex(0xc9ab8c), rockG: hex(0xb3a493) };
  const group = new Group();
  for (const T of TOMBS) {
    const r = rng(T.id.length * 977 + Math.round(T.x)), nS = noise2(Math.round(T.x * 7 + 900), 64), nG = noise2(Math.round(T.x * 7 + 901), 64);
    const col = new Float32Array(N * 3), P = pos.slice();
    for (let k = 0; k < N; k++) {
      const cv = base[k * 4], u = base[k * 4 + 2], v = base[k * 4 + 3], zz = P[k * 3 + 2], dd = base[k * 4 + 1];
      let c = mix3(C.stone, C.warm, sm(0.4, 0.7, fbm(nG, u * 0.15, v * 0.12, 3)) * 0.6);
      c = mix3(c, C.grey, sm(0.5, 0.7, fbm(nG, u * 0.3 + 7, v * 0.2, 3)) * 0.5 * T.wear);
      if (era === 'today') {
        // water: dark streaks down from the top register's upper edge and from the ledges, and a dirty lower edge
        const st = sm(0.56, 0.78, fbm(nS, u * 0.7, v * 0.02, 3)) * (sm(B3 + 0.5, B3 - 1, v) * 0.6 + 0.4) * T.wear;
        c = mix3(c, C.streak, Math.min(0.5, st * 0.6));
        c = mix3(c, C.dust, sm(0.0, -0.4, zz - (v < B2 ? ZB : -0.3)) * 0);
        c = mix3(c, C.streak, sm(1.5, 0, v) * 0.35);
      }
      // occlusion in the hollows
      const ao = Math.min(1, Math.max(0.22, 1 + cv * 3.0));
      let lum = ao;
      // the portico's back wall: the shade itself comes from the sun's shadow; a little dirt and less sky under the beam
      if (v > B1 && v < B1 + 6.3 && Math.abs(u) < ANT && zz < ZB + 0.14) lum *= 0.62 + 0.3 * sm(B1 + 6, B1 + 2.5, v);
      if (v > B1 && v < B2 && zz < ZB - 0.02 && Math.abs(u) < 1) { // the opening (today) / the door (complete)
        if (era === 'today' && zz < -1.6) { c = C.black; lum = 1; }
        else if (era === 'complete' && v - B1 < DOOR.open) c = C.bronze;
      }
      if (era === 'complete') {
        // traces of paint: blue on the capitals (blue pigment was found on them), red and blue on the robes and the
        // throne, faded; the winged figure's ring and the altar's flame warmer
        const capZone = v > B1 + 6.22 - 1.05 && v < B1 + 6.22 && zz > ZB + 0.05 && Math.abs(u) < ANT;
        if (capZone) c = mix3(c, C.blue, 0.45);
        if (v > B2 + 0.53 && v < B3 - 0.53 && Math.abs(u) < HW - 0.53 && zz > -0.26) {
          const pr = fbm(nG, u * 1.6, v * 1.6, 2);
          c = mix3(c, pr > 0.55 ? C.red : pr < 0.42 ? C.blue : C.green, 0.28);
        }
        if (v > B2 - 1.4 && v < B2 && Math.abs(u) < ANT && zz > -0.7) c = mix3(c, C.red, 0.18);
      }
      if (dd > -0.12) lum *= 0.9;
      col[k * 3] = c[0] * lum; col[k * 3 + 1] = c[1] * lum; col[k * 3 + 2] = c[2] * lum;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('uv1', new Float32BufferAttribute(uv1, 2));
    g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(index); g.computeVertexNormals();
    const m = new Mesh(g, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.rot; m.castShadow = m.receiveShadow = true; m.name = T.id;
    group.add(m);
  }
    return { group, ms: Math.round(performance.now() - t0) };
}

// The Sasanian rock reliefs cut at the foot of the cliff (3rd-4th c. AD): Ardashir I's investiture (two horsemen
// facing, the fallen under the hooves), Bahram II among his court, the jousts under Darius II's, Artaxerxes I's and
// Darius I's tombs, Shapur I's triumph (the king on horseback, the Roman emperor kneeling before him, the other held by
// the wrist, the high priest at the side), Narseh's investiture by Anahita, and the great framed panel left blank.
// Each is a carved height field turned into a displaced grid (high relief: horses stand out ~0.45 m), weathered.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial, Mesh, Group } from 'three';
import { kit, cavity, normalPx, pxTex, dressedDetail } from './tex.js';
import { PANELS } from './site.js';
import { hex, mix3, sm } from './util.js';
import { panelDist } from './rock.js';
import { noise2, fbm } from '../../tex.js';

// a horse in profile; dir = 1 faces right; s = height at the withers (m); gait 0 standing, 1 galloping
function horse(K, x, y, s, dir, gait = 0, v = 0.8) {
  const X = (u) => x + dir * u * s, Yh = (w) => y + w * s;
  K.dome(X(0), Yh(1.0), 0.95 * s, 0.38 * s, v * 0.55, v, 0, 0.03 * s);            // barrel
  K.dome(X(0.62), Yh(1.05), 0.42 * s, 0.4 * s, v * 0.6, v * 0.98, 0, 0.03 * s);   // chest and shoulder
  K.dome(X(-0.7), Yh(1.05), 0.4 * s, 0.38 * s, v * 0.6, v * 0.95, 0, 0.03 * s);   // rump
  K.limb(X(0.75), Yh(1.25), X(1.05), Yh(1.75), 0.2 * s, 0.13 * s, v * 0.6, v * 0.92);   // neck
  K.limb(X(1.05), Yh(1.75), X(1.35), Yh(1.45), 0.13 * s, 0.08 * s, v * 0.6, v * 0.9);    // head
  K.limb(X(1.0), Yh(1.85), X(0.98), Yh(2.0), 0.04 * s, 0.02 * s, v * 0.6, v * 0.8);      // ear
  for (let i = 0; i < 5; i++) K.groove([[X(0.82 + i * 0.05), Yh(1.62 + i * 0.05)], [X(0.72 + i * 0.05), Yh(1.5 + i * 0.05)]], 0.025 * s, v * 0.5);   // mane locks
  const leg = (hx, hy, kx, ky, fx, fy) => { K.limb(X(hx), Yh(hy), X(kx), Yh(ky), 0.09 * s, 0.055 * s, v * 0.55, v * 0.85); K.limb(X(kx), Yh(ky), X(fx), Yh(fy), 0.055 * s, 0.045 * s, v * 0.55, v * 0.8); };
  if (gait) { leg(0.6, 0.8, 1.1, 0.55, 1.35, 0.35); leg(0.5, 0.8, 0.95, 0.45, 1.2, 0.2); leg(-0.7, 0.8, -1.2, 0.55, -1.55, 0.35); leg(-0.6, 0.8, -1.05, 0.4, -1.35, 0.15); }
  else { leg(0.6, 0.8, 0.65, 0.4, 0.62, 0.02); leg(0.45, 0.8, 0.4, 0.4, 0.42, 0.02); leg(-0.65, 0.8, -0.75, 0.4, -0.7, 0.02); leg(-0.5, 0.8, -0.5, 0.4, -0.45, 0.02); }
  K.limb(X(-1.05), Yh(1.15), X(-1.25), Yh(0.55), 0.07 * s, 0.1 * s, v * 0.55, v * 0.8);   // tail, knotted
}
// a rider on the horse at (x, y, s): torso, head with crown and globe, ribbons, the leg, a lance or a held hand
function rider(K, x, y, s, dir, o = {}) {
  const X = (u) => x + dir * u * s, Yh = (w) => y + w * s, v = o.v ?? 0.95;
  K.limb(X(0.05), Yh(1.25), X(0.25), Yh(0.75), 0.13 * s, 0.09 * s, v * 0.7, v);          // thigh
  K.limb(X(0.25), Yh(0.75), X(0.2), Yh(0.42), 0.08 * s, 0.06 * s, v * 0.7, v * 0.95);     // shin
  K.limb(X(0.0), Yh(1.3), X(0.05), Yh(1.95), 0.19 * s, 0.16 * s, v * 0.7, v);             // torso
  K.dome(X(0.08), Yh(2.12), 0.12 * s, 0.14 * s, v * 0.75, v, 0, 0.01 * s);                // head
  if (o.globe) { K.rect(X(-0.02) - 0.09 * s, Yh(2.24), X(-0.02) + 0.09 * s, Yh(2.38), v * 0.85, 0.01 * s); K.dome(X(0.0), Yh(2.56), 0.18 * s, 0.2 * s, v * 0.7, v * 0.95, 0, 0.015 * s); }
  K.limb(X(-0.12), Yh(2.0), X(-0.55), Yh(1.85), 0.04 * s, 0.03 * s, v * 0.55, v * 0.7);   // ribbons streaming
  K.limb(X(-0.12), Yh(1.95), X(-0.6), Yh(1.65), 0.035 * s, 0.025 * s, v * 0.55, v * 0.7);
  if (o.lance) { K.limb(X(0.1), Yh(1.7), X(0.35), Yh(1.5), 0.06 * s, 0.05 * s, v * 0.7, v * 0.9); K.limb(X(-0.4), Yh(1.62), X(2.2), Yh(1.4), 0.025 * s, 0.025 * s, v * 0.65, v * 0.8); }
  if (o.hold) { K.limb(X(0.1), Yh(1.75), X(0.45), Yh(1.55), 0.06 * s, 0.05 * s, v * 0.7, v * 0.9); }
  if (o.ring) { K.limb(X(0.1), Yh(1.75), X(0.75), Yh(1.75), 0.06 * s, 0.05 * s, v * 0.7, v * 0.9); K.dome(X(0.85), Yh(1.75), 0.09 * s, 0.09 * s, v * 0.7, v * 0.9, 0, 0.01 * s); }
}
// a standing figure seen from the front with the head turned (Sasanian court style); s = height
function standing(K, x, y, s, o = {}) {
  const v = o.v ?? 0.85, w = s * 0.28;
  K.poly([[x - w * 0.55, y], [x + w * 0.55, y], [x + w * 0.45, y + 0.5 * s], [x + w * 0.5, y + 0.78 * s], [x - w * 0.5, y + 0.78 * s], [x - w * 0.45, y + 0.5 * s]], v * 0.75, 0.02 * s);
  K.dome(x, y + 0.55 * s, w * 0.45, 0.25 * s, v * 0.65, v * 0.9, 0, 0.02 * s);
  for (let i = -2; i <= 2; i++) K.groove([[x + i * w * 0.18, y + 0.45 * s], [x + i * w * 0.22, y + 0.03 * s]], 0.012 * s, v * 0.55);
  K.dome(x, y + 0.88 * s, 0.07 * s, 0.085 * s, v * 0.75, v, 0, 0.01 * s);
  if (o.crown) K.rect(x - 0.07 * s, y + 0.95 * s, x + 0.07 * s, y + 1.02 * s, v * 0.85, 0.01 * s);
  if (o.globe) K.dome(x, y + 1.08 * s, 0.09 * s, 0.1 * s, v * 0.7, v * 0.95, 0, 0.01 * s);
  K.limb(x - w * 0.45, y + 0.75 * s, x - w * 0.55, y + 0.45 * s, 0.04 * s, 0.035 * s, v * 0.65, v * 0.85);
  K.limb(x + w * 0.45, y + 0.75 * s, x + w * (o.reach ? 1.2 : 0.55), y + (o.reach ? 0.65 : 0.45) * s, 0.04 * s, 0.035 * s, v * 0.65, v * 0.85);
}
// a Roman in profile facing right (dir 1): tunic to the knee, cloak, short hair; kneel = Philip the Arab on one knee
// with arms held out to the king and the cloak flying back; else Valerian standing, his wrist held by the king
function roman(K, x, y, s, dir, kneel, v = 0.92) {
  const X = (u) => x + dir * u * s, Yh = (w) => y + w * s;
  if (kneel) {
    K.limb(X(-0.62), Yh(0.05), X(-0.12), Yh(0.06), 0.075 * s, 0.065 * s, v * 0.6, v * 0.85);        // the shin flat on the ground
    K.limb(X(-0.12), Yh(0.08), X(0.18), Yh(0.42), 0.12 * s, 0.1 * s, v * 0.65, v * 0.92);            // thigh of the kneeling leg
    K.limb(X(0.18), Yh(0.44), X(0.36), Yh(0.42), 0.1 * s, 0.09 * s, v * 0.65, v * 0.9);              // the forward thigh
    K.limb(X(0.36), Yh(0.42), X(0.38), Yh(0.04), 0.08 * s, 0.06 * s, v * 0.6, v * 0.88);             // its shin
    K.limb(X(0.0), Yh(0.42), X(0.22), Yh(0.86), 0.2 * s, 0.15 * s, v * 0.7, v);                      // body leaning forward
    K.poly([[X(-0.14), Yh(0.28)], [X(0.3), Yh(0.3)], [X(0.32), Yh(0.5)], [X(-0.1), Yh(0.52)]], v * 0.8, 0.02 * s);   // tunic skirt
    for (let i = 0; i < 5; i++) K.groove([[X(-0.08 + i * 0.08), Yh(0.5)], [X(-0.1 + i * 0.09), Yh(0.3)]], 0.012 * s, v * 0.6);
    K.dome(X(0.3), Yh(0.99), 0.085 * s, 0.1 * s, v * 0.75, v, 0, 0.01 * s);                          // head
    K.limb(X(0.22), Yh(0.82), X(0.55), Yh(0.7), 0.055 * s, 0.045 * s, v * 0.7, v * 0.95);            // arms out
    K.limb(X(0.55), Yh(0.7), X(0.66), Yh(0.76), 0.045 * s, 0.035 * s, v * 0.7, v * 0.95);
    const cl = [[X(0.08), Yh(0.86)], [X(-0.2), Yh(0.8)], [X(-0.55), Yh(0.62)], [X(-0.72), Yh(0.4)], [X(-0.58), Yh(0.3)], [X(-0.3), Yh(0.46)], [X(0.0), Yh(0.6)]];
    K.poly(cl, v * 0.72, 0.03 * s);                                                                   // the cloak flying back
    for (let i = 0; i < 6; i++) K.groove([[X(0.0 - i * 0.05), Yh(0.8 - i * 0.02)], [X(-0.45 - i * 0.05), Yh(0.55 - i * 0.04)]], 0.014 * s, v * 0.55);
  } else {
    K.limb(X(-0.05), Yh(0.02), X(0.0), Yh(0.42), 0.07 * s, 0.075 * s, v * 0.6, v * 0.85);            // legs
    K.limb(X(0.12), Yh(0.02), X(0.08), Yh(0.42), 0.07 * s, 0.075 * s, v * 0.6, v * 0.85);
    K.poly([[X(-0.16), Yh(0.38)], [X(0.22), Yh(0.38)], [X(0.18), Yh(0.8)], [X(-0.12), Yh(0.8)]], v * 0.82, 0.02 * s);   // tunic
    K.dome(X(0.03), Yh(0.6), 0.13 * s, 0.22 * s, v * 0.7, v, 0, 0.02 * s);
    K.poly([[X(-0.1), Yh(0.82)], [X(-0.3), Yh(0.6)], [X(-0.26), Yh(0.3)], [X(-0.12), Yh(0.45)]], v * 0.72, 0.02 * s);   // cloak behind
    K.dome(X(0.06), Yh(0.9), 0.065 * s, 0.075 * s, v * 0.75, v, 0, 0.01 * s);                        // head
    K.limb(X(0.08), Yh(0.76), X(0.36), Yh(0.72), 0.045 * s, 0.035 * s, v * 0.7, v * 0.95);           // arm reaching to the king
  }
}
// the high priest's bust behind the king, hands raised in reverence; the inscription below him
function priestBust(K, x, y, s, v = 0.8) {
  K.dome(x, y + 0.2 * s, 0.3 * s, 0.25 * s, v * 0.6, v * 0.9, 0, 0.02 * s);
  K.dome(x - 0.03 * s, y + 0.55 * s, 0.13 * s, 0.15 * s, v * 0.7, v, 0, 0.01 * s);
  K.rect(x - 0.12 * s, y + 0.66 * s, x + 0.08 * s, y + 0.8 * s, v * 0.85, 0.01 * s);
  K.limb(x - 0.2 * s, y + 0.25 * s, x - 0.32 * s, y + 0.5 * s, 0.05 * s, 0.04 * s, v * 0.7, v * 0.9);
}
function fallen(K, x, y, s, v = 0.75) {
  K.limb(x - 0.8 * s, y + 0.12 * s, x + 0.6 * s, y + 0.2 * s, 0.14 * s, 0.12 * s, v * 0.55, v * 0.85);
  K.dome(x + 0.75 * s, y + 0.25 * s, 0.09 * s, 0.09 * s, v * 0.6, v * 0.9, 0, 0.01 * s);
}

const DRAW = {
  ardashir(K) { const w = K.w, q = 1.4; horse(K, w * 0.27, 0.12, q, 1, 0); rider(K, w * 0.27 - 0.15, 0.12, q, 1, { globe: true, ring: true }); horse(K, w * 0.75, 0.12, q, -1, 0); rider(K, w * 0.75 + 0.15, 0.12, q, -1, { crown: true, ring: true }); fallen(K, w * 0.32, 0.12, 0.9); fallen(K, w * 0.68, 0.12, 0.9); },
  bahram2(K) { const w = K.w; for (let i = 0; i < 7; i++) { const x = 0.6 + i * (w - 1.2) / 6, s = i === 3 ? 2.1 : 1.65; standing(K, x, 0.15, s, { crown: i === 3, globe: i === 3, v: i === 3 ? 0.95 : 0.75 }); } },
  // one joust: the winner at the gallop from the left with his lance level, the loser's horse thrown back on its haunches
  joust(K, y, s, o = {}) { const w = K.w; horse(K, w * 0.33, y, s, 1, 1, 0.85); rider(K, w * 0.33 - 0.1, y, s, 1, { globe: true, lance: true }); horse(K, w * 0.74, y + 0.08, s * 0.94, -1, 1, 0.7); rider(K, w * 0.74 + 0.25, y - 0.05, s * 0.92, -1, { v: 0.72 }); if (o.fallen) fallen(K, w * 0.36, y - 0.06, s * 0.8); if (o.standard) { K.limb(w * 0.08, y + 0.2, w * 0.08, y + s * 2.5, 0.035, 0.03, 0.5, 0.65); K.rect(w * 0.08 - 0.32, y + s * 2.25, w * 0.08 + 0.32, y + s * 2.36, 0.6); } },
  joust9(K) { DRAW.joust(K, 0.1, 1.02, { fallen: true }); },
  hormizd2(K) { DRAW.joust(K, 0.15, 1.36, { standard: true }); },
  shapur1(K) { const w = K.w, h = K.h;
    // the king rides left (the report, Fig. 80; photos): Valerian stands before the horse's head, his wrist in the king's
    // hand; Philip kneels in front with arms out, cloak flying; the priest's bust at the right above the inscription
    horse(K, w * 0.59, 0.22, 1.75, -1, 0, 0.88); rider(K, w * 0.59 + 0.15, 0.22, 1.75, -1, { globe: true, hold: true });
    K.limb(w * 0.59 - 0.5, 0.22 + 2.95, w * 0.33, 0.22 + 2.9, 0.09, 0.08, 0.75, 0.95);    // the king's arm out to Valerian's wrist
    for (let i = 0; i < 5; i++) K.limb(w * 0.59 + 0.4 + i * 0.12, 0.22 + 3.6 - i * 0.12, w * 0.59 + 1.4 + i * 0.1, 0.22 + 3.0 - i * 0.25, 0.06, 0.03, 0.55, 0.75);  // the streaming ribbons
    roman(K, w * 0.27, 0.22, 3.7, 1, false, 0.95);
    roman(K, w * 0.15, 0.22, 2.95, 1, true, 1.0);
    priestBust(K, w * 0.86, h * 0.5, 1.9, 0.75);
    for (let i = 0; i < 9; i++) K.rect(w * 0.76, h * 0.43 - i * 0.22, w * 0.97, h * 0.43 - i * 0.22 + 0.05, 0.12, 0.01);   // the inscription lines
  },
  bahram2b(K) { const h = K.h / 2; K.rect(0, h - 0.16, K.w, h + 0.06, 0.8, 0.02); DRAW.joust(K, h + 0.16, 1.08); DRAW.joust(K, 0.14, 1.06, { fallen: true }); },
  narseh(K) { const w = K.w; standing(K, w * 0.36, 0.08, 2.62, { crown: true, globe: true, reach: true, v: 0.95 }); standing(K, w * 0.66, 0.08, 2.75, { crown: true, v: 0.9 }); standing(K, w * 0.52, 0.08, 1.45, { v: 0.8 }); standing(K, w * 0.17, 0.08, 2.4, { v: 0.62 }); standing(K, w * 0.06, 0.08, 2.35, { v: 0.4 }); },
  blank(K) { },
};

export const meta = {
  id: 'naqsh-e-rostam/reliefs', name: { fa: 'نگاره‌های ساسانی', en: 'Sasanian reliefs' }, kind: 'relief', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 11, d: 0.7, h: 5.4 }, sources: ['NOTES.md#reliefs'], budget: { tris: 60000 },
};
export function reliefs(dressed, patch) {
  const t0 = performance.now(), grp = new Group(), PPM = 40;
  const C = { stone: hex(0xe0c4a0), warm: hex(0xd9b48b), grey: hex(0xc4b29b), streak: hex(0x7a6350), foot: hex(0x9d8268) };
  for (const P of PANELS) {
    const NH = P.niche ? P.niche[2] : 0, HT = P.h + NH, K = kit(P.w, HT, PPM, 5000 + (P.s | 0)); K.h = P.h;
    K.fill(0); DRAW[P.id](K);
    const hgt = K.read(1.6, P.id === 'blank' ? 0.02 : 0.06, Math.abs(P.s | 0) + 3);
    const W = K.W, H = K.H, cav = cavity(hgt, W, H, 0.3 * PPM), det = cavity(hgt, W, H, 3);
    const nmap = pxTex(normalPx(det, W, H, PPM * 0.5 * 0.5 * 2.5, false), W, H, false, false);
    const depth = P.id === 'shapur1' ? 0.62 : 0.5;
    const at = (arr, u, v) => { const x = Math.min(W - 1.001, Math.max(0, u * PPM)), y = Math.min(H - 1.001, Math.max(0, (HT - v) * PPM)); const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, i = yi * W + xi; return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) + (arr[i + W] * (1 - fx) + arr[i + W + 1] * fx) * fy; };
    // the panel's grid, with a lip round it rising to the rock's face (the frame cut into the cliff)
    const nn = (a, d) => { const n = Math.round(a / d); return Array.from({ length: n + 1 }, (_, i) => a * i / n); }, us = nn(P.w, 0.085), vs = nn(HT, 0.085);
    const nu = us.length, nv = vs.length, N = nu * nv, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2), col = new Float32Array(N * 3);
    const nS = noise2(Math.abs(P.s | 0) * 13 + 7, 64);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * nu + i, u = us[i], v = vs[j];
      const inside = true, z = at(hgt, u, v) * depth;
      pos[k * 3] = u - P.w / 2; pos[k * 3 + 1] = v; pos[k * 3 + 2] = z;
      uv[k * 2] = u / P.w; uv[k * 2 + 1] = v / P.h; uv1[k * 2] = u / 3; uv1[k * 2 + 1] = v / 3;
      let c = mix3(C.stone, C.warm, sm(0.4, 0.7, fbm(nS, u * 0.3, v * 0.3, 3)) * 0.6);
      c = mix3(c, C.grey, sm(0.5, 0.72, fbm(nS, u * 0.5 + 4, v * 0.4, 3)) * 0.6);
      c = mix3(c, C.streak, sm(0.58, 0.78, fbm(nS, u * 1.1, v * 0.05, 3)) * 0.6);
      c = mix3(c, C.foot, sm(0.8, 0, v) * 0.45);
      const ao = inside ? Math.min(1, Math.max(0.35, 1 + at(cav, u, v) * 3.2)) : 1;
      col[k * 3] = c[0] * ao; col[k * 3 + 1] = c[1] * ao; col[k * 3 + 2] = c[2] * ao;
    }
    const idx = [];
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { if (P.niche && panelDist(P, (us[i] + us[i + 1] - P.w) / 2, (vs[j] + vs[j + 1]) / 2) > 0.05) continue; const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; idx.push(a, b, d, a, d, c); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('uv1', new Float32BufferAttribute(uv1, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
    g.setIndex(new Uint32BufferAttribute(new Uint32Array(idx), 1)); g.computeVertexNormals();
    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, normalMap: nmap });
    mat.map = dressed.map.clone(); mat.map.channel = 1; mat.map.needsUpdate = true;
    mat.color.setRGB(1.48, 1.43, 1.32);
    const m = new Mesh(g, patch(mat, 'relief'));
    m.position.set(P.x, P.y, P.z); m.rotation.y = P.rot; m.castShadow = m.receiveShadow = true;
    grp.add(m);
  }
  return { group: grp, ms: Math.round(performance.now() - t0) };
}
export const build = (ctx = {}) => { const d = dressedDetail(256); return reliefs(d, (m) => m).group; };

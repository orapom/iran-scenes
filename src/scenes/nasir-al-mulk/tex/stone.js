// Brick, column stone and floor tiles (drawn, refs r01, r03, r05, r06, r08, r13).
import { rng } from "../../../noise.js";
import { canvas, tex, wrap, flower } from "./sheet.js";

// ---- pale buff-rose brick (the walls, the window recesses): 22 x 5.5 cm bricks in thin pale joints. 2.2 m per repeat.
export function brickTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(3), bw = S / 10, bh = S / 40;
  g.fillStyle = '#d5c6aa'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 40; j++) for (let i = -1; i < 10; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh, v = 0.94 + R() * 0.08 - (R() < 0.05 ? 0.12 : 0), p = R() * 7;   // even buff, a darker one now and then (r24, r25)
    g.fillStyle = `rgb(${Math.round(236 * v)},${Math.round((216 - p) * v)},${Math.round((178 - p * 1.3) * v)})`;
    g.fillRect(x + 2, y + 2, bw - 4, bh - 3);
  }
  return tex(c);
}

// ---- the columns' stone (refs r01, r02, r03, r06, r15): a pale limestone, cream-grey with a breath of rose, coarse-grained: close to,
// a salt-and-pepper of pale and brown grains, small pits, and the fine slanting furrows the chisel left
export function stoneTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(5);
  g.fillStyle = '#d0c8bb'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 80; k++) { const x = R() * S, y = R() * S, r = 40 + R() * 150, t = ['178,168,154', '232,224,210', '206,188,174'][k % 3]; wrap(S, x, y, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${t},0.2)`); q.addColorStop(1, `rgba(${t},0)`); g.fillStyle = q; g.fillRect(X - r, Y - r, 2 * r, 2 * r); }); }
  for (let k = 0; k < 60000; k++) { const p = R(); g.fillStyle = p < 0.5 ? `rgba(246,240,228,${0.08 + R() * 0.2})` : p < 0.85 ? `rgba(140,126,110,${0.07 + R() * 0.18})` : `rgba(92,82,74,${0.08 + R() * 0.18})`; g.fillRect(R() * S, R() * S, 1 + R() * 2.2, 1 + R() * 2.2); }
  g.lineWidth = 1.2; for (let k = 0; k < 2600; k++) { const x = R() * S, y = R() * S, l = 8 + R() * 22; g.strokeStyle = `rgba(${R() < 0.5 ? '250,240,222' : '110,92,74'},${0.06 + R() * 0.12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y + l); g.stroke(); }
  for (let k = 0; k < 150; k++) { const x = R() * S, y = R() * S, r = 1.2 + R() * 3; g.fillStyle = 'rgba(96,84,74,0.35)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, R() * 3, 0, 6.3); g.fill(); g.fillStyle = 'rgba(250,244,232,0.28)'; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.7, r * 0.8, r * 0.35, 0.4, 0, 6.3); g.fill(); }
  for (let k = 0; k < 12; k++) {
    g.strokeStyle = `rgba(${k % 3 ? '140,122,104' : '170,126,96'},${0.08 + R() * 0.12})`; g.lineWidth = 1 + R() * 2.4; g.beginPath();
    let x = R() * S, y = R() * S, a = 0.7 + R() * 0.8; g.moveTo(x, y); for (let i = 0; i < 24; i++) { a += (R() - 0.5) * 0.45; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); } g.stroke();
  }
  return tex(c);
}

// ---- floor (refs r05, r13): glazed tiles 30 cm, turquoise-blue to teal, slightly uneven, pale grout. 1.2 m per repeat.
export function floorTexture(S = 512) {
  const [c, g] = canvas(S, S), R = rng(9), n = 4, s = S / n;
  g.fillStyle = '#b9c2bc'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 0.85 + R() * 0.25, h = R() * 14;
    g.fillStyle = `rgb(${Math.round((48 + h) * v)},${Math.round(118 * v)},${Math.round((134 - h) * v)})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.08)');
    g.fillStyle = gr; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
  }
  for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${R() * 0.06})`; g.fillRect(R() * S, R() * S, 2, 2); }
  return tex(c);
}

// ---- the courtyard's paving (refs r23, r28, r38): large pale cream slabs, ~1 x 0.6 m, laid in courses, close in tone, each
// with its own faint bedding lines, tight sandy joints, here and there a chipped corner. 4.2 m per repeat.
export function pavingTexture(S = 2048) {
  const [c, g] = canvas(S, S), R = rng(13), rows = 7, rh = S / rows, k0 = S / 2048;
  g.fillStyle = '#b7aa92'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < rows; j++) {
    const n = 4, cut = Array.from({ length: n }, (_, i) => (i + (R() - 0.5) * 0.5 + (j % 2) / 2) / n * S), slab = cut.map((x, i) => [x, (i + 1 < n ? cut[i + 1] : cut[0] + S) - x]);
    for (const [x, w] of slab) {
      const v = 0.955 + R() * 0.07, t = R() * 8, seed = R() * 1e9; for (const ox of [0, -S, S]) {
        const X = x + ox; if (X > S || X + w < 0) continue; const Q = rng(seed | 0); g.save(); g.beginPath(); g.rect(X + 2.5 * k0, j * rh + 2.5 * k0, w - 5 * k0, rh - 5 * k0); g.clip();
        g.fillStyle = `rgb(${232 * v | 0},${(222 - t * 0.6) * v | 0},${(200 - t) * v | 0})`; g.fillRect(X, j * rh, w, rh);
        for (let q = 0; q < 16; q++) { const y = j * rh + Q() * rh; g.strokeStyle = Q() < 0.5 ? 'rgba(255,250,235,0.16)' : 'rgba(150,132,104,0.12)'; g.lineWidth = (1 + Q() * 5) * k0; g.beginPath(); g.moveTo(X, y); g.bezierCurveTo(X + w * 0.3, y + (Q() - 0.5) * 30 * k0, X + w * 0.7, y + (Q() - 0.5) * 30 * k0, X + w, y + (Q() - 0.5) * 16 * k0); g.stroke(); }
        if (Q() < 0.25) { g.fillStyle = '#b7aa92'; g.beginPath(); g.moveTo(X, j * rh); g.lineTo(X + (14 + Q() * 26) * k0, j * rh); g.lineTo(X, j * rh + (10 + Q() * 20) * k0); g.fill(); }
        g.restore();
      }
    }
  }
  for (let k = 0; k < 42000; k++) { const v = R() < 0.6 ? 246 : 150; g.fillStyle = `rgba(${v},${v - 8},${v - 24},${0.05 + R() * 0.12})`; g.fillRect(R() * S, R() * S, 1 + R() * 3 * k0, 1 + R() * 3 * k0); }
  return tex(c);
}

// ---- roofs (kahgel, straw-mud plaster over the vaults): warm grey-buff, blotched. 4 m per repeat.
export function roofTexture(S = 512) {
  const [c, g] = canvas(S, S), R = rng(17);
  g.fillStyle = '#b9a88e'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 9000; k++) { const v = 140 + R() * 70; g.fillStyle = `rgba(${v},${v - 12},${v - 30},0.25)`; g.fillRect(R() * S, R() * S, 1 + R() * 4, 1 + R() * 4); }
  for (let k = 0; k < 30; k++) { wrap(S, R() * S, R() * S, (x, y) => { g.fillStyle = `rgba(${R() < 0.5 ? '90,80,70' : '220,210,190'},0.04)`; g.beginPath(); g.ellipse(x, y, 30 + R() * 60, 20 + R() * 40, R() * 3, 0, 6.3); g.fill(); }); }
  return tex(c);
}

// ---- old wooden doors (refs r17, r30, r32): walnut-brown boards in raised panels with iron studs. 1 x 2 m per repeat.
export function woodTexture(S = 512) {
  const [c, g] = canvas(S, S), R = rng(23);
  g.fillStyle = '#5a3a24'; g.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 4) { g.fillStyle = `rgba(${R() < 0.5 ? '30,18,10' : '120,80,50'},${0.1 + R() * 0.15})`; g.fillRect(x, 0, 2, S); }
  g.strokeStyle = 'rgba(25,14,8,0.8)'; g.lineWidth = 6;
  for (const [x, y, w, h] of [[40, 40, 432, 120], [40, 200, 200, 260], [272, 200, 200, 260]]) { g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(160,110,70,0.35)'; g.lineWidth = 3; g.strokeRect(x + 8, y + 8, w - 16, h - 16); g.strokeStyle = 'rgba(25,14,8,0.8)'; g.lineWidth = 6; }
  g.fillStyle = '#2a2420'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(30 + (k % 8) * 64, 25 + Math.floor(k / 8) * 120, 5, 0, 6.3); g.fill(); }
  return tex(c);
}

// ---- the alleys round the mosque: small grey-buff concrete blocks laid in courses, a darker one here and there, dust in the
// joints (no close photo of the ground was found: a plain, usual surface of the old quarter, assumed). 2.4 m per repeat.
export function alleyTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(71), n = 24, h = S / n, w = h * 2; g.fillStyle = '#8f8674'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = -1; i < n / 2; i++) { const v = (0.86 + R() * 0.2) * (R() < 0.06 ? 0.82 : 1), t = R() * 10; g.fillStyle = `rgb(${176 * v | 0},${(168 - t * 0.4) * v | 0},${(152 - t) * v | 0})`; g.fillRect(i * w + (j % 2) * h + 1.6, j * h + 1.6, w - 3.2, h - 3.2); }
  for (let k = 0; k < 40; k++) wrap(S, R() * S, R() * S, (x, y) => { g.fillStyle = `rgba(${R() < 0.6 ? '70,62,52' : '214,202,178'},0.05)`; g.beginPath(); g.ellipse(x, y, 20 + R() * 90, 20 + R() * 60, R() * 3, 0, 6.3); g.fill(); });
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '60,54,46' : '230,220,200'},${R() * 0.12})`; g.fillRect(R() * S, R() * S, 1 + R() * 2, 1 + R() * 2); }
  return tex(c);
}

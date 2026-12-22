// Brick, column stone and floor tiles (drawn, refs r01, r03, r05, r06, r08, r13).
import { rng } from "../../../tex.js";
import { canvas, tex, wrap, flower } from "./canvas.js";

// ---- pale buff-rose brick (the walls, the window recesses): 22 x 5.5 cm bricks in thin pale joints. 2.2 m per repeat.
export function brickTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(3), bw = S / 10, bh = S / 40;
  g.fillStyle = '#d5c6aa'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 40; j++) for (let i = -1; i < 10; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh, v = 0.92 + R() * 0.12, p = R() * 10;
    g.fillStyle = `rgb(${Math.round(232 * v)},${Math.round((206 - p) * v)},${Math.round((168 - p) * v)})`;
    g.fillRect(x + 2, y + 2, bw - 4, bh - 3);
  }
  return tex(c);
}

// ---- the columns' stone (refs r01, r03, r06, r08): a pale, fine-grained cream-grey limestone, speckled
export function stoneTexture(S = 512) {
  const [c, g] = canvas(S, S), R = rng(5);
  g.fillStyle = '#dedad1'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 14000; k++) { const v = 200 + R() * 45; g.fillStyle = `rgba(${v},${v - 3 - R() * 5},${v - 10},0.35)`; g.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 2.5); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(120,105,95,${0.08 + R() * 0.12})`; g.fillRect(R() * S, R() * S, 1, 1); }
  for (let k = 0; k < 6; k++) {
    g.strokeStyle = `rgba(185,165,155,${0.08 + R() * 0.1})`; g.lineWidth = 1 + R() * 1.5; g.beginPath();
    let x = R() * S, y = 0; g.moveTo(x, y); while (y < S) { x += (R() - 0.5) * 30; y += 20; g.lineTo(x, y); } g.stroke();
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

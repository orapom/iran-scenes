// The middle-aisle domes' floral medallion and the arabesque cartouches of the transverse arches (drawn, refs r13, r16).
import { rng } from "../../../tex.js";
import { canvas, tex, wrap, flower } from "./canvas.js";

// ---- a middle-aisle dome seen from below (refs r13, r16): a radial medallion of rose-pink floral tiles. A yellow and
// cobalt rosette in the crown, rings of pink flowers and blue scrolls in 16-fold symmetry, a band of white-strapped
// cartouches, an outer ring of stepped banna'i rays. Laid from above over the dome (the texture spans 3.2 m).
export function medallionTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(41), C = S / 2;
  g.fillStyle = '#efe5d0'; g.fillRect(0, 0, S, S);
  const P = (r, a) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
  // outer ring: rays of glazed brick (turquoise, cobalt, black) on buff
  for (let r = 380; r < 740; r += 14) for (let k = 0; k < 96; k++) {
    const a = k / 96 * Math.PI * 2 + (Math.floor(r / 14) % 2) * Math.PI / 96, [x, y] = P(r, a), m = (k + Math.floor(r / 14)) % 6;
    g.fillStyle = m === 0 ? '#1d2f7a' : m === 3 ? '#2f9db3' : `rgb(${215 + R() * 15},${192 + R() * 12},${150 + R() * 10})`;
    g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-6, -6, 12, 12); g.restore();
  }
  // band of cartouches: 16 pointed panels, cream with pink flowers, white-and-cobalt straps
  g.fillStyle = '#2d5fb0'; g.beginPath(); g.arc(C, C, 380, 0, 6.3); g.fill();
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(C, C, 370, 0, 6.3); g.fill();
  g.fillStyle = '#e8d8b8'; g.beginPath(); g.arc(C, C, 360, 0, 6.3); g.fill();
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2;
    g.save(); g.translate(C, C); g.rotate(a);
    g.fillStyle = k % 2 ? '#f6eedc' : '#cfe7ea'; g.strokeStyle = '#1d3f8a'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(260, 0); g.quadraticCurveTo(300, -62, 352, -44); g.lineTo(352, 44); g.quadraticCurveTo(300, 62, 260, 0); g.fill(); g.stroke();
    flower(g, 315, 0, 30, 7, k % 2 ? '#d65a7c' : '#e98aa4', '#f0c419'); flower(g, 336, -30, 12, 5, '#c8436a', '#2d5fb0'); flower(g, 336, 30, 12, 5, '#c8436a', '#2d5fb0');
    g.restore();
  }
  // field: pink flowers and blue scrolls, 16-fold
  g.fillStyle = '#f3e9d6'; g.beginPath(); g.arc(C, C, 256, 0, 6.3); g.fill();
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2;
    g.save(); g.translate(C, C); g.rotate(a);
    g.strokeStyle = '#2d5fb0'; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 0); g.bezierCurveTo(140, 40, 190, -40, 250, 10); g.stroke();
    g.strokeStyle = '#d4a72c'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 0); g.bezierCurveTo(140, -40, 190, 40, 250, -10); g.stroke();
    for (const [r, o, s] of [[120, 18, 16], [165, -14, 22], [215, 20, 18], [235, -22, 14]]) flower(g, r, o, s, 6, ['#d65a7c', '#c8436a', '#e98aa4', '#b8457a'][(k + s) % 4], '#f0c419', k);
    g.fillStyle = '#4f8a4a'; for (const r of [140, 190]) { g.beginPath(); g.ellipse(r, 0, 14, 5, 0.6, 0, 6.3); g.fill(); }
    g.restore();
  }
  // crown rosette: 24 petals cobalt and yellow, a turquoise ring, a white star
  for (const [r, n, c1, c2] of [[92, 24, '#1d3f8a', '#f0c419'], [70, 16, '#f0c419', '#d65a7c'], [46, 12, '#d65a7c', '#f6eed8'], [24, 8, '#2f9db3', '#f6eed8']]) {
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2; g.fillStyle = k % 2 ? c2 : c1;
      g.beginPath(); g.moveTo(...P(r * 0.35, a - Math.PI / n)); g.quadraticCurveTo(...P(r * 1.05, a - Math.PI / n * 0.3), ...P(r, a)); g.quadraticCurveTo(...P(r * 1.05, a + Math.PI / n * 0.3), ...P(r * 0.35, a + Math.PI / n)); g.fill();
    }
  }
  g.fillStyle = '#f6eed8'; g.beginPath(); g.arc(C, C, 9, 0, 6.3); g.fill();
  for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,40,30'},${0.03 + R() * 0.05})`; g.fillRect(R() * S, R() * S, 2 + R() * 3, 2); }
  return tex(c, true, false);
}

// ---- the arabesque cartouches on the middle aisle's transverse arches (ref r13): cream panels framed in cobalt, pink
// and yellow flowers on scrolling blue and gold stems. 1.2 m per repeat.
export function floralTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(11);
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 4; k++) {   // scrolling stems: two interlaced sine vines per band
    const y0 = (k + 0.5) * S / 4;
    for (const [cl, ph] of [['#2d5fb0', 0], ['#c9962a', Math.PI]]) {
      g.strokeStyle = cl; g.lineWidth = 6; g.beginPath();
      for (let x = -10; x <= S + 10; x += 8) g.lineTo(x, y0 + Math.sin(x / S * Math.PI * 6 + ph) * S / 12);
      g.stroke();
      for (let i = 0; i < 6; i++) { const x = (i + 0.25 + (ph ? 0.5 : 0)) * S / 6, y = y0 + Math.sin(x / S * Math.PI * 6 + ph) * S / 12; g.beginPath(); g.arc(x + 26, y, 24, ph ? 0 : Math.PI, ph ? Math.PI : 2 * Math.PI); g.stroke(); }
    }
  }
  for (let k = 0; k < 70; k++) { const x = R() * S, y = R() * S, r = 16 + R() * 22; wrap(S, x, y, (x, y) => flower(g, x, y, r, 5 + Math.floor(R() * 4), ['#d9607e', '#c94a6c', '#e88aa0', '#b8457a', '#f0c419'][k % 5], R() < 0.5 ? '#f0c419' : '#7b2d52', R() * 6)); }
  for (let k = 0; k < 160; k++) { g.fillStyle = ['#3c8d5a', '#2f6db5', '#6aa84f'][k % 3]; g.beginPath(); g.ellipse(R() * S, R() * S, 9, 3.5, R() * 6.3, 0, 6.3); g.fill(); }
  // cartouche frames: a cobalt and white strap every 0.6 m
  for (const p of [0, S / 2]) { g.fillStyle = '#1d3f8a'; g.fillRect(p, 0, 14, S); g.fillRect(0, p, S, 14); g.fillStyle = '#f4f0e6'; g.fillRect(p + 14, 0, 5, S); g.fillRect(0, p + 14, S, 5); }
  g.strokeStyle = 'rgba(90,70,60,0.25)'; g.lineWidth = 2;
  for (let i = 0; i <= 6; i++) { const p = i * S / 6; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke(); }
  return tex(c);
}

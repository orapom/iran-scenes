// The printed banners inside the Fatimiyya tent, on the net behind the plot of the symbolic graves (dh-tent-2 at 5184 px): three sheets of 1.9 x 1.75 m side by side, each for one of the Imams buried in al-Baqi: a black head
// with a table on either side of a framed picture, a band of grey-blue scrolls, below on white the blessing on him. The words were read one by one (letters/net/texts.mjs); the pictures are ours, simpler: night over a red plain,
// a domed building at dusk, light in a pointed opening; no figures. The hidden fourth sheet is not guessed. Painted when its letters have come, so the scene's start does not wait.
import { CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { draw } from '../../lib/script/ink.js';
import { later } from '../../lib/ready.js';
import { quads } from './kit.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/net-banners', name: { fa: 'پرده‌های چاپی درون خیمهٔ فاطمیه', en: 'Printed banners inside the Fatimiyya tent' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.7, d: 0, h: 1.75 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-fatimiyya-tent'], budget: { tris: 48, textures: 1 },
};
const PANEL = ['s', 'b', 'h'], PW = 1.9, PH = 1.75, CELL = 1024;
function paint(g, T, k) {
  const w = CELL * k, h = w * PH / PW, R = rng(9);
  PANEL.forEach((id, n) => {
    g.save(); g.translate(n * w, 0); g.scale(w / 1000, w / 1000); const H = 1000 * PH / PW, say = (t, x, y, tw, th, ink) => T.LINES[t] && draw(g, T, t, x - tw / 2, y - th / 2, tw, th, { ink, give: 1.12 });
    g.fillStyle = '#e6e5e1'; g.fillRect(0, 0, 1000, H); const q = g.createLinearGradient(0, 0, 0, 470); q.addColorStop(0, '#241c22'); q.addColorStop(1, '#16171c'); g.fillStyle = q; g.fillRect(0, 0, 1000, 470);
    // the scroll band and its hanging points
    g.fillStyle = '#4a626c'; g.fillRect(0, 440, 1000, 62); g.strokeStyle = '#b9c8cc'; g.lineWidth = 3; for (const y of [442, 500]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
    for (let i = 0; i < 20; i++) { const x = 25 + i * 50, s = i % 2 ? 1 : -1; g.beginPath(); g.arc(x, 471, 17, 0, 4.4 * 1, s < 0); g.stroke(); g.beginPath(); g.arc(x + 25, 471 + s * 6, 8, 0, 7); g.stroke(); }
    g.fillStyle = '#4a626c'; for (const [x, r] of [[500, 62], [0, 105], [1000, 105]]) for (let i = 0; i < 60; i++) { const a = R() * Math.PI, d = Math.sqrt(R()) * r; g.globalAlpha = 0.85; g.beginPath(); g.arc(x + Math.cos(a) * d * (1 - Math.sin(a) * 0.3), 500 + Math.sin(a) * d * 1.1, 7 + R() * 5, 0, 7); g.fill(); } g.globalAlpha = 1;
    // head plate and the framed picture
    g.fillStyle = '#c9cbc9'; g.beginPath(); for (const [x, y] of [[330, 62], [352, 34], [648, 34], [670, 62], [648, 90], [352, 90]]) g.lineTo(x, y); g.fill(); g.strokeStyle = '#c9cbc9'; g.lineWidth = 2; g.beginPath(); g.moveTo(290, 62); g.lineTo(710, 62); g.stroke(); say(id + 't', 500, 62, 276, 40, '#1b1b1e'); say(id + 'u', 500, 106, 190, 22, '#c9cbc9');
    g.fillStyle = '#a9b0b0'; g.fillRect(318, 124, 364, 392); g.fillStyle = '#23262a'; g.fillRect(324, 130, 352, 380); g.fillStyle = '#c4c9c8'; for (let i = 0; i < 24; i++) for (const y of [133, 501]) g.fillRect(328 + i * 14.6, y, 7, 6); for (let i = 0; i < 26; i++) for (const x of [327, 667]) g.fillRect(x, 134 + i * 14.4, 6, 7);
    g.save(); g.beginPath(); g.rect(340, 146, 320, 348); g.clip(); const G = (y0, y1, S) => { const p = g.createLinearGradient(0, y0, 0, y1); S.forEach(([a, c]) => p.addColorStop(a, c)); g.fillStyle = p; g.fillRect(340, 146, 320, 348); };
    if (n === 0) { G(146, 494, [[0, '#141d58'], [0.45, '#2b3b8f'], [0.62, '#7a2a30'], [0.72, '#d06a1c'], [0.86, '#a02a18'], [1, '#1c2a66']]); g.fillStyle = 'rgba(210,225,255,0.8)'; for (let i = 0; i < 60; i++) g.fillRect(340 + R() * 320, 146 + R() * 170, 1.6, 1.6); g.strokeStyle = 'rgba(120,150,230,0.5)'; for (const r of [52, 62, 74]) { g.beginPath(); g.arc(500, 292, r, 0, 7); g.stroke(); } g.fillStyle = '#1a0c10'; for (let i = 0; i < 9; i++) { const x = 380 + i * 28, y = 400 + (i % 3) * 12; g.beginPath(); g.moveTo(x - 20, y + 8); g.quadraticCurveTo(x, y - 14, x + 20, y + 8); g.fill(); } }
    if (n === 1) { G(146, 494, [[0, '#1a1114'], [0.35, '#4a1c18'], [0.6, '#3a2418'], [1, '#17130f']]); g.fillStyle = '#6b5a34'; g.beginPath(); g.moveTo(425, 350); g.bezierCurveTo(425, 280, 480, 280, 500, 256); g.bezierCurveTo(520, 280, 575, 280, 575, 350); g.fill(); g.fillRect(405, 350, 190, 100); g.fillStyle = '#54462a'; for (const x of [372, 398, 588, 614]) { g.fillRect(x, 300, 16, 160); g.beginPath(); g.moveTo(x - 2, 300); g.lineTo(x + 8, 276); g.lineTo(x + 18, 300); g.fill(); } g.fillStyle = '#c9983c'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(418 + i * 20.5, 392, 5.5, Math.PI, 0); g.fillRect(412.5 + i * 20.5, 392, 11, 16); g.fill(); } g.fillStyle = '#120d0a'; g.beginPath(); g.arc(500, 432, 22, Math.PI, 0); g.fillRect(478, 432, 44, 30); g.fill(); }
    if (n === 2) { G(146, 494, [[0, '#0c1016'], [1, '#10151c']]); const p = g.createLinearGradient(0, 180, 0, 480); p.addColorStop(0, '#5fb4e6'); p.addColorStop(0.3, '#cfe6f2'); p.addColorStop(0.45, '#3a6ea4'); p.addColorStop(0.62, '#c9c2ac'); p.addColorStop(1, '#8f8a78'); g.fillStyle = p; g.beginPath(); g.moveTo(500, 172); g.quadraticCurveTo(590, 280, 560, 400); g.lineTo(530, 430); g.lineTo(530, 484); g.lineTo(470, 484); g.lineTo(470, 430); g.lineTo(440, 400); g.quadraticCurveTo(410, 280, 500, 172); g.fill(); g.fillStyle = '#2a2a2c'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(462 + i * 13, 398 + (i % 3) * 9, 9, 3.4, -0.2, 0, 7); g.fill(); } }
    g.restore();
    // the tables: a pale tab over a dark bar, six on each side
    for (const [s, x] of [['l', 160], ['r', 840]]) for (let i = 0; i < 6; i++) { const y = 26 + i * 69; g.fillStyle = '#33424a'; g.fillRect(x - 142, y + 24, 284, 34); g.strokeStyle = '#5a6a72'; g.lineWidth = 1.5; g.strokeRect(x - 142, y + 24, 284, 34); g.fillStyle = '#bfc3c1'; g.beginPath(); g.moveTo(x - 72, y + 24); g.lineTo(x - 62, y); g.lineTo(x + 62, y); g.lineTo(x + 72, y + 24); g.fill(); say('l' + s + i, x, y + 12, 104, 22, '#1d1d20'); say(id + s + i, x, y + 41, 262, 26, '#d8dad6'); }
    // the blessing
    g.fillStyle = '#17181b'; g.fillRect(330, 588, 340, 36); g.strokeStyle = '#5a7c88'; g.lineWidth = 2; g.beginPath(); g.moveTo(255, 606); g.lineTo(330, 606); g.moveTo(670, 606); g.lineTo(745, 606); g.stroke(); say(id + 'p', 500, 606, 318, 30, '#e8e7e2'); for (let i = 0; i < 3; i++) say(id + 'd' + i, 500, 668 + i * 58, 950, 46, '#26262a');
    // the translation under it, too small to read on the picture: a grey tone, no letters
    g.fillStyle = 'rgba(90,92,96,0.16)'; for (let i = 0; i < 2; i++) g.fillRect(60, 842 + i * 26, 880, 9); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(0, 0, 5, H); g.restore();
  });
}
// at(a, r): a place on the ring; from the angle a0 on, a sheet follows the net's inside
export function netBanners(ctx, at, r, a0, k = 1) {
  const c = document.createElement('canvas'); c.width = CELL * 3 * k; c.height = Math.round(CELL * PH / PW * k); const g = c.getContext('2d'); g.fillStyle = '#1d1a1f'; g.fillRect(0, 0, c.width, c.height / 2); g.fillStyle = '#e6e5e1'; g.fillRect(0, c.height / 2, c.width, c.height / 2);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const m = new MeshStandardMaterial({ map: t, roughness: 0.62 }); m.name = 'tent-net-banners';
  later(import('./letters/net/lines.js').then((T) => { paint(g, T, k); t.needsUpdate = true; }), 'the tent\'s banners');
  const L = [], n = 24, da = PW * 3 / r; for (let i = 0; i < n; i++) { const p = (q, y) => { const a = a0 + da * q / n, [x, z] = at(a, r - 0.02 + 0.014 * Math.sin(q * 1.9)); return [x, y + 0.02 * Math.sin(q * 0.26), z]; }, a = a0 + da * (i + 0.5) / n; L.push([p(i, 0.9), p(i + 1, 0.9), p(i + 1, 0.9 + PH), p(i, 0.9 + PH), [-Math.cos(a), 0, -Math.sin(a)], [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]]]); }
  return [m, quads(L)];
}
export function build(ctx) { const [m, g] = netBanners(ctx, (a, q) => [Math.cos(a) * q, Math.sin(a) * q], 8.1, 2.84); return new Mesh(g, m); }

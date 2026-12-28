// The tall picture wall against the clock tower's west edge, on the brick house's roof: a printed cloth between a border of small blue tiles, a ridged blue sheet over it, held from behind by steel tubes. There on
// dated pictures from March 2017 to January 2026 (c2017-3, os1355, os1986), not yet in May 2013. Its heading is read on os1986: the first line is drawn over that photo, the second set in the hand of the
// greeting on the roof (letters/greeting.js). The cloth carries two standing portraits of leaders of the state: people are not portrayed in these scenes, a plain field stands in their place. NOTES.md P29-41.
import { BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { Bag, box, quads } from './kit.js';
import { CLOCK } from './plan.js';
import { ANNEX } from './west-annex.js';
import { shared } from './context.js';
import { draw } from '../../lib/script/ink.js';
import * as GREETING from './letters/greeting.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/picture-wall', name: { fa: 'دیوارنگارهٔ کنار برج ساعت', en: 'The picture wall beside the clock tower' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.75, d: 1.6, h: 8.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#beside-the-clock-tower-and-in-the-tomb-pass-29', 'os1986, os1355, c2017-3, os0124 (SOURCES.md)'], budget: { tris: 1500, textures: 1 },
};
const W = 3.75, Y0 = 6.42, Y1 = 15.2, PX = 170;
// «آستان مقدس حضرت», traced over os1986 laid flat (1380 units to about 3 m): alef with its madda, sin-te-alef, nun; mim-qaf-dal, sin; he-zad-re, te; then the dots
const LINE1 = ['M1252 104C1290 78 1330 84 1398 86L1392 101C1340 107 1300 104 1252 104Z', 'M1302 150C1312 148 1316 160 1308 190C1302 220 1290 245 1274 258C1272 225 1284 180 1302 150Z',
  'M1225 190C1190 212 1150 218 1122 232C1105 255 1085 264 1070 258C1050 248 1052 215 1068 180C1080 150 1095 125 1106 118C1104 150 1085 190 1082 215C1100 222 1130 212 1160 202C1190 194 1210 186 1225 190Z',
  'M1048 170C1046 240 1000 300 920 312C870 314 845 290 850 255C855 235 862 230 868 232C866 262 885 280 925 278C980 272 1030 225 1036 170Z',
  'M882 182C880 172 862 170 848 180L812 205C800 200 795 188 780 190C765 194 765 208 775 214C750 228 735 215 722 196C712 190 704 200 690 215C668 235 645 238 622 244C640 250 670 246 695 236C705 250 730 250 760 240C800 226 815 218 830 206L862 196C874 196 882 190 882 182ZM786 203C780 201 778 208 785 212C796 214 800 208 786 203Z',
  'M660 146C640 152 620 160 602 155C592 162 600 175 596 188C580 235 535 285 480 287C430 286 415 255 428 222C434 200 442 190 446 188C436 225 450 250 490 248C535 244 570 215 582 170C588 150 600 142 612 148C630 150 648 144 660 146Z',
  'M505 95C480 92 455 84 432 88C425 92 432 102 445 102C462 104 472 108 468 116C455 128 430 134 410 138C412 120 408 108 392 108C372 112 360 128 352 142C310 144 280 150 255 172C215 215 175 245 125 262C170 258 215 232 250 198C280 168 330 166 380 162C430 156 470 138 482 116C490 106 500 102 505 95ZM398 122C390 120 376 130 372 140C382 142 398 138 398 122Z',
  'M215 160C190 185 130 192 80 192C30 192 0 188 -30 172C-28 200 0 212 70 212C130 210 180 200 215 160Z'];
const DOTS = [[1096, 82], [1130, 78], [955, 212], [776, 59], [820, 51], [355, 42], [76, 113], [112, 107]];
export function wallSheet(kind) {
  const w = Math.round(W * PX), h = Math.round((Y1 - Y0) * PX), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = (v) => v * PX; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#eceee6'; g.fillRect(0, 0, w, h);
  // the border: tiles of 15 cm, a white eight-petalled flower with pale leaves on blue
  const t = m(0.15), tile = (x, y, k) => { g.fillStyle = k % 2 ? '#3f6fb4' : '#4a7dc0'; g.fillRect(x, y, t, t); g.fillStyle = '#9fd0e6'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; g.beginPath(); g.ellipse(x + t / 2 + Math.cos(a) * t * 0.36, y + t / 2 + Math.sin(a) * t * 0.36, t * 0.17, t * 0.08, a, 0, 7); g.fill(); } g.fillStyle = '#f2f4f2'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.ellipse(x + t / 2 + Math.cos(a) * t * 0.19, y + t / 2 + Math.sin(a) * t * 0.19, t * 0.13, t * 0.07, a, 0, 7); g.fill(); } g.strokeStyle = 'rgba(20,40,80,0.35)'; g.lineWidth = 1; g.strokeRect(x, y, t, t); };
  for (let y = 0, k = 0; y < h; y += t, k++) { tile(0, y, k); tile(w - t, y, k + 1); } for (let x = t, k = 0; x < w - t; x += t, k++) tile(x, h - t, k);
  // the field in place of the portraits: sky-blue wash under a broad blue ribbon, as on the cloth
  g.save(); g.beginPath(); g.rect(m(0.22), 0, w - m(0.44), h - m(0.24)); g.clip(); const y1 = m(2.75), G = g.createLinearGradient(0, y1, 0, h); G.addColorStop(0, '#dfe9e9'); G.addColorStop(0.3, '#b9d9ea'); G.addColorStop(1, '#8fc2e2'); g.fillStyle = G; g.fillRect(0, y1, w, h);
  g.fillStyle = '#2f86ab'; g.beginPath(); g.moveTo(0, m(2.35)); g.bezierCurveTo(w * 0.25, m(2.1), w * 0.4, m(3.1), w * 0.55, m(3.0)); g.bezierCurveTo(w * 0.75, m(2.75), w * 0.85, m(2.9), w, m(3.0)); g.lineTo(w, m(3.2)); g.bezierCurveTo(w * 0.8, m(3.1), w * 0.7, m(3.05), w * 0.5, m(3.4)); g.bezierCurveTo(w * 0.35, m(3.55), w * 0.2, m(3.0), 0, m(3.2)); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(0, m(3.3)); g.bezierCurveTo(w * 0.3, m(3.2), w * 0.4, m(3.8), w, m(3.35)); g.lineTo(w, m(3.6)); g.bezierCurveTo(w * 0.5, m(4.1), w * 0.3, m(3.5), 0, m(3.75)); g.fill(); g.restore();
  // the thin grey line with its pointed middle and stepped shoulders over the heading
  if (kind !== 'back') { g.strokeStyle = '#8d9399'; g.lineWidth = m(0.03); g.beginPath(); for (const s of [-1, 1]) { const X = (v) => w / 2 + s * m(v); g.moveTo(X(0), m(0.24)); g.bezierCurveTo(X(0.12), m(0.4), X(0.5), m(0.36), X(0.85), m(0.42)); g.quadraticCurveTo(X(1.12), m(0.5), X(1.14), m(0.72)); g.lineTo(X(1.4), m(0.72)); g.lineTo(X(1.4), m(0.86)); } g.stroke();
    const ink = '#7d868c', k = m(2.85) / 1430; g.save(); g.translate(m(0.45) + 30 * k, m(0.8)); g.scale(k, k); g.fillStyle = ink; for (const d of LINE1) g.fill(new Path2D(d), 'evenodd'); for (const [x, y] of DOTS) { g.beginPath(); g.moveTo(x - 20, y + 3); g.lineTo(x + 2, y - 19); g.lineTo(x + 20, y - 3); g.lineTo(x - 2, y + 19); g.fill(); } g.restore();
    // «سید علاءالدین حسین»: forms 11 to 25 of the greeting, without its two doubling signs, which the cloth does not show
    const L = GREETING.LINES.greeting, T = { FORMS: GREETING.FORMS, LINES: { name: { ...L, g: L.g.filter((_, i) => { const f = L.g[i - i % 3]; return f >= 11 && f <= 25 && f !== 12 && f !== 19; }) } } }, s = m(2.8) / 780; draw(g, T, 'name', m(0.48) - 440 * s, m(1.52), L.w * s, L.h * s, { ink, edge: null, signs: null }); }
  // rain marks and creases of a cloth that has hung for years
  let a = 91; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h; g.fillStyle = `rgba(${r() < 0.6 ? '120,125,120' : '255,255,255'},${0.02 + r() * 0.05})`; g.fillRect(x, y, 1 + r() * 5, 60 + r() * 400); }
  return c;
}
export function build(ctx) {
  const { M } = shared(ctx), G = new Group(), B = new Bag('picture-wall'), x1 = CLOCK.x0 - 0.04, x0 = x1 - W, z = ANNEX.z1 - 0.1, H = Y1 - Y0; G.name = 'picture-wall';
  const tex = (k) => { const t = new CanvasTexture(wallSheet(k)); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return new MeshStandardMaterial({ map: t, roughness: 0.78 }); };
  for (const [k, q, X0, X1, n] of [['front', z, x0, x1, 1], ['back', z - 0.07, x1, x0, -1]]) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([X0, Y0, q, X1, Y0, q, X1, Y1, q, X0, Y1, q], 3)); g.setAttribute('normal', new Float32BufferAttribute([0, 0, n, 0, 0, n, 0, 0, n, 0, 0, n], 3)); g.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Mesh(g, tex(k)); s.name = `cloth-${k}`; s.castShadow = s.receiveShadow = true; G.add(s); }
  for (const x of [x0, x1 - 0.05]) B.add(M.steel, box(x, x + 0.05, Y0, Y1, z - 0.065, z - 0.005)); for (const y of [Y0, Y1 - 0.05]) B.add(M.steel, box(x0, x1, y, y + 0.05, z - 0.065, z - 0.005));
  // the ridged sheet on top, falling a little toward the square
  { const L = [], n = 52, zz = [z - 0.55, z + 0.3], y = [Y1 + 0.34, Y1 + 0.16]; for (let i = 0; i < n; i++) { const a = x0 - 0.08 + i / n * (W + 0.12), b = x0 - 0.08 + (i + 1) / n * (W + 0.12), u = i % 2 ? 0.035 : 0, v = i % 2 ? 0 : 0.035, N = [i % 2 ? 0.45 : -0.45, 0.87, 0.2], uv = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [a, y[1] + u, zz[1]], C = [b, y[1] + v, zz[1]], D = [b, y[0] + v, zz[0]], E = [a, y[0] + u, zz[0]]; L.push([A, C, D, E, N, uv], [E, D, C, A, N.map((q) => -q), uv]); } B.add(M.sheetBlue, quads(L)); B.add(M.dark, box(x0 - 0.04, x1, Y1 + 0.02, Y1 + 0.13, z - 0.4, z + 0.05)); }
  // tubes behind it: uprights, cross tubes, slanting stays to the roof (os0124)
  const tube = (m, x, ya, yb, za, zb, r = 0.024) => { const l = Math.hypot(yb - ya, zb - za); m.add(M.steel, new CylinderGeometry(r, r, l, 6).rotateX(Math.atan2(zb - za, yb - ya)).translate(x, (ya + yb) / 2, (za + zb) / 2)); };
  for (const x of [x0 + 0.04, (x0 + x1) / 2, x1 - 0.12]) { tube(B, x, Y0, Y1, z - 0.12, z - 0.12); tube(B, x, Y0, Y0 + 5.6, z - 1.7, z - 0.14); tube(B, x, Y0, Y0 + 2.8, z - 0.95, z - 0.14, 0.018); } for (let i = 1; i < 5; i++) B.add(M.steel, box(x0, x1, Y0 + H * i / 5 - 0.02, Y0 + H * i / 5 + 0.02, z - 0.13, z - 0.1));
  G.add(B.group()); return G;
}

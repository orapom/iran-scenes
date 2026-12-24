// The eight-sided brick lantern on the seminary's roof, over the vault behind the walled-up bays of the long front (os2282): round brick ribs at the corners, two lobed niches in every side with lozenges of small glazed
// squares, black and white or turquoise mosaic in the corners over them, a flat cap plastered with a pale cement rim. Its height over the parapet and its breadth are worked out from the photo's own camera (B, C); how far
// behind the wall it stands is not certain within some three metres (D).
import { CylinderGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { Bag, face } from './kit.js';
import { sheet } from './long-wall-sheets.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-lantern', name: { fa: 'کلاه‌فرنگی هشت‌گوش بام مدرسه', en: "The eight-sided lantern on the seminary's roof" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 4.9, d: 4.9, h: 3.7 },
  sources: ['photo os2282 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-seminarys-long-front'], budget: { tris: 900, textures: 2 },
};
export const LANTERN = { x: -39.4, z: 10.6, r: 2.25, y0: 5.55, y1: 9.1 };
const F = { w: 1.72, h: 3.3 };
const side = (k) => () => sheet(F.w, F.h, 300, '#cdb98f', (g) => {
  const R = rng(81 + k), b = 0.0625, C = [0.43, 1.29]; for (let j = 0; j < F.h / b; j++) for (let i = -1; i < 9; i++) { const v = 0.86 + R() * 0.2, x = i * 0.215 + (j & 1) * 0.107; g.fillStyle = `rgb(${200 * v | 0},${172 * v | 0},${126 * v | 0})`; g.fillRect(x + 0.005, j * b + 0.006, 0.205, b - 0.012); }
  const lobe = (c, e) => { const L = [[c - 0.31 - e, 0.2], [c - 0.31 - e, 1.95]]; for (const [cx, cy, r, a, z] of [[c - 0.2, 2.0, 0.12, Math.PI, 1.9], [c, 2.24, 0.16, 2.75, 0.4], [c + 0.2, 2.0, 0.12, 1.2, 0]]) for (let i = 0; i <= 10; i++) { const t = a + (z - a) * i / 10; L.push([cx + Math.cos(t) * (r + e), cy + Math.sin(t) * (r + e)]); } L.push([c + 0.31 + e, 1.95], [c + 0.31 + e, 0.2]); return L; }, path = (L) => { g.beginPath(); L.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  C.forEach((c, q) => { const s = (q + k) % 2; g.save(); g.beginPath(); g.rect(c - 0.39, 1.7, 0.78, 1.0); lobe(c, 0.075).reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip('evenodd'); g.fillStyle = s ? '#4a9296' : '#d9d2be'; g.fillRect(c - 0.4, 1.95, 0.8, 0.75); const u = 0.028; for (let j = 0; j < 27; j++) for (let i = 0; i < 28; i++) if ((i + j) % 2 && (Math.abs(((i + j) % 8) - 4) > 0)) { g.fillStyle = s ? ((i - j + 80) % 6 < 2 ? '#e2dcc8' : '#2f7078') : ((i - j + 80) % 6 === 2 ? '#4a9296' : '#2a2224'); g.fillRect(c - 0.39 + i * u, 1.96 + j * u, u * 0.86, u * 0.86); } g.restore();
    g.strokeStyle = s ? '#231c20' : '#3f8a90'; g.lineWidth = 0.022; path([[c - 0.39, 1.95], [c - 0.39, 2.69], [c + 0.39, 2.69], [c + 0.39, 1.95]]); g.beginPath(); g.moveTo(c - 0.39, 1.9); g.lineTo(c - 0.39, 2.69); g.lineTo(c + 0.39, 2.69); g.lineTo(c + 0.39, 1.9); g.stroke(); path(lobe(c, 0.07)); g.strokeStyle = '#a98a5a'; g.lineWidth = 0.07; g.stroke(); path(lobe(c, 0.02)); g.strokeStyle = 'rgba(50,34,18,0.7)'; g.lineWidth = 0.03; g.stroke();
    const sq = (i, j, col) => { g.fillStyle = col; g.fillRect(c + (i - 0.5) * b + 0.006, 1.25 + j * b + 0.007, b - 0.012, b - 0.014); }; for (let j = -14; j <= 14; j++) for (let i = -4; i <= 4; i++) { const d = Math.abs(i) + Math.abs(j) * 0.62; if (Math.abs(d - 5.4) < 0.42 && Math.abs(i) < 5) sq(i, j, '#3f8a90'); else if (!s && d < 3.4 && (i + j) % 2 === 0) sq(i, j, j === 0 && i === 0 ? '#3f8a90' : '#2a2224'); else if (s && (Math.abs(d - 2.4) < 0.4)) sq(i, j, '#3f8a90'); else if (s && j % 5 === 0 && i % 4 === 0) sq(i, j, '#2a2224'); } }); });
export const LANTERN_SHEETS = { smLanternA: [side(0)], smLanternB: [side(1)] };
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('seminary-lantern'), L = LANTERN, a = Math.PI / 4, ap = L.r * Math.cos(a / 2), w = 2 * L.r * Math.sin(a / 2); for (let i = 0; i < 8; i++) { B.add(M[i % 2 ? 'smLanternB' : 'smLanternA'], face([[-w / 2, 0], [w / 2, 0], [w / 2, F.h], [-w / 2, F.h]], [], { u0: -w / 2, su: w, sv: F.h }).translate(0, L.y0, ap).rotateY(i * a)); for (const e of [-0.09, 0.09]) B.add(M.paleBrick, new CylinderGeometry(0.1, 0.1, F.h, 8).translate(e, L.y0 + F.h / 2, L.r - 0.03).rotateY((i + 0.5) * a)); }
  B.add(M.render, new CylinderGeometry(L.r + 0.34, L.r + 0.22, 0.14, 8, 1, false, a / 2).toNonIndexed().translate(0, L.y0 + F.h + 0.07, 0)); B.add(M.towerBase, new CylinderGeometry(L.r + 0.2, L.r + 0.34, 0.12, 8, 1, false, a / 2).toNonIndexed().translate(0, L.y0 + F.h + 0.2, 0)); const G = new Group(); G.name = 'seminary-lantern'; const g = B.group(); g.position.set(L.x, 0, L.z); G.add(g); return G;
}

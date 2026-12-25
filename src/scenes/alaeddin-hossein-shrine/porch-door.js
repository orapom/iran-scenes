// The small wooden door in the back of the porch's inner bays (mh-04, bl09): two dark brown leaves, over them a fixed pointed fan, all pierced with round flowers through which the green garden behind
// is seen: five and three in the fan, on each leaf a pair at the head and a cross of five lower down. It stands shut on the photos; a visitor walks through it to the stair (the walking grid does not count it).
import { Group, Mesh } from 'three';
import { arch, face } from './kit.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porch-door', name: { fa: 'در چوبی غرفهٔ پیش‌ایوان', en: "The porch bay's wooden door" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.16, d: 0.06, h: 2.65 },
  sources: ['reference photos mh-04, bl09 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#pass-26'], budget: { tris: 80, textures: 1 },
};
const H = 2.66, SP = 2.02;   // the sheet's height in metres; the transom between leaves and fan
export function porchDoorSheet(w, k = 1) {
  const s = 420 * k, [c, g] = canvas(Math.round(w * s), Math.round(H * s)), R = rng(26), box = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect(x0, y0, x1 - x0, y1 - y0); }; g.setTransform(s, 0, 0, -s, 0, c.height);
  box(0, 0, w, H, '#3d2016'); for (let i = 0; i < 900; i++) { const y = R() * H; g.fillStyle = `rgba(${R() < 0.6 ? '20,9,5' : '150,92,58'},${0.05 + R() * 0.12})`; g.fillRect(R() * w, y, 0.002 + R() * 0.003, 0.1 + R() * 0.5); }
  const sunk = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, 'rgba(16,7,4,0.7)'); box(x0 + 0.012, y0 + 0.006, x1 - 0.006, y1 - 0.014, '#4a281b'); box(x0 + 0.03, y0 + 0.03, x1 - 0.03, y1 - 0.03, '#3a1e14'); g.strokeStyle = 'rgba(190,128,86,0.35)'; g.lineWidth = 0.004; g.strokeRect(x0 + 0.03, y0 + 0.03, x1 - x0 - 0.06, y1 - y0 - 0.06); };
  // a pierced flower: six round lobes of light on a dark edge
  const hole = (x, y, r) => { const ring = (q, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.moveTo(x, y); g.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * q, 0, 7); } g.fill(); }; ring(0.6, '#140805'); g.save(); g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.moveTo(x + Math.cos(a) * r * 0.5 + r * 0.42, y + Math.sin(a) * r * 0.5); g.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.42, 0, 7); } g.clip(); const q = g.createLinearGradient(0, y + r, 0, y - r); q.addColorStop(0, '#dcecc0'); q.addColorStop(0.5, '#8fbf52'); q.addColorStop(1, '#3f6e2a'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  const m = w / 2;
  for (const e of [-1, 1]) { const a = e < 0 ? 0.05 : m + 0.03, b = e < 0 ? m - 0.03 : w - 0.05, x = (a + b) / 2; sunk(a, 1.3, b, SP - 0.08); sunk(a, 0.62, b, 1.24); sunk(a, 0.1, b, 0.56); hole(x - 0.11, 1.8, 0.042); hole(x + 0.11, 1.8, 0.042); for (const [p, q] of [[0, 0], [0.11, 0], [-0.11, 0], [0, 0.12], [0, -0.12]]) hole(x + p, 1.5 + q, 0.036); hole(x, 0.93, 0.036); }
  box(m - 0.006, 0, m + 0.006, SP, '#120704'); box(m + 0.012, 0, m + 0.02, SP, 'rgba(190,128,86,0.4)'); box(0, SP - 0.05, w, SP + 0.05, '#4b2a1c'); box(0, SP - 0.058, w, SP - 0.05, '#140805'); box(0, SP + 0.042, w, SP + 0.05, 'rgba(200,140,96,0.5)');
  for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) hole(m + x * w / 1.05, SP + 0.17, 0.05); for (const x of [-0.18, 0, 0.18]) hole(m + x * w / 1.05, SP + 0.33, 0.047);
  g.fillStyle = '#b8a070'; g.beginPath(); g.arc(m + 0.07, 1.02, 0.014, 0, 7); g.fill(); return tex(c, false);
}
// o: the opening (x its middle, w, y0, spring, apex), z: the plane of the door; both faces
export function porchDoors(ctx, xs, o, z) {
  const { M } = shared(ctx), G = new Group(); G.name = 'porch-doors';
  for (const x of xs) for (const back of [false, true]) { const g = face(arch({ ...o, x: 0, y0: o.y0 ?? 0.02 }, 14), [], { u0: -o.w / 2, su: o.w, v0: 0, sv: H }); if (back) g.rotateY(Math.PI); const q = new Mesh(g.translate(x, 0, z - (back ? 0.05 : 0)), M.porchDoor); q.userData.noCollide = true; q.name = 'porch-door'; G.add(q); }
  return G;
}
export function build(ctx) { return porchDoors(ctx, [0], { w: 1.1, y0: 0.02, spring: 2.05, apex: 2.65 }, 0); }

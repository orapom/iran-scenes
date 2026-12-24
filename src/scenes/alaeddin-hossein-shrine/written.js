// Written sheets that are painted when their letters have come (letters/frames/lines.js), so that the scene's start waits for none of them: the permission to enter, framed beside the great iwan's door (os0571, read
// line by line, in the printed naskh of the original), the line over the side iwan's door, the Arabic lines of the signs. Until then each shows its bare ground.
import { CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { draw } from '../../lib/script/ink.js';
import { later } from '../../lib/ready.js';
import { box, face } from './kit.js';
import { rect } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/written', name: { fa: 'قاب اذن دخول', en: 'The framed permission to enter' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.0, d: 0.05, h: 1.73 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo dh-permission-frame (SOURCES.md)'], budget: { tris: 60, textures: 1 },
};
// paint a canvas again once the letters are there: words(g, say), say(id, x, y, w, h, colour): the text's middle and room
export function withWords(canvas, texture, words, lines = () => import('./letters/frames/lines.js')) {
  later(lines().then((T) => { const g = canvas.getContext('2d'); g.save(); words(g, (id, x, y, w, h, ink, give = 1.5) => draw(g, T, id, x - w / 2, y - h / 2, w, h, { ink, give })); g.restore(); texture.needsUpdate = true; }), 'framed texts');
}
export const PERMISSION = [1.0, 1.73];
function permissionSheet(k) {
  const W = Math.round(1000 * k), c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * PERMISSION[1]); const g = c.getContext('2d'), s = W / 1000; g.save(); g.scale(s, s); const h = 1730;
  g.fillStyle = '#5a4128'; g.fillRect(0, 0, 1000, h); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(30,16,6,0.25)' : 'rgba(150,108,66,0.2)'; g.fillRect(0, i * 19.3, 1000, 5); } g.fillStyle = '#b08d58'; g.fillRect(52, 52, 896, h - 104); g.fillStyle = '#2f1f10'; g.fillRect(60, 60, 880, h - 120);
  g.fillStyle = '#3c7f60'; g.fillRect(66, 66, 868, h - 132);     // the printed border: green with gold scrolls
  g.lineWidth = 3; const curl = (x, y, a) => { g.strokeStyle = '#d9c07a'; g.beginPath(); for (let q = 0; q <= 16; q++) { const A = a + q / 16 * 4.6, r = 15 * (1 - q / 22); g.lineTo(x + Math.cos(A) * r, y + Math.sin(A) * r); } g.stroke(); g.fillStyle = '#f0e6c4'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); };
  for (let i = 0; i < 25; i++) for (const y of [88, h - 88]) curl(90 + i * 34, y, i % 2 ? 0 : 3.1); for (let i = 1; i < 46; i++) for (const x of [88, 912]) curl(x, 88 + i * 34.5, i % 2 ? 1.5 : 4.7);
  g.fillStyle = '#eef0ec'; g.beginPath(); g.moveTo(170, 112); g.lineTo(830, 112); g.quadraticCurveTo(836, 164, 888, 170); g.lineTo(888, h - 170); g.quadraticCurveTo(836, h - 164, 830, h - 112); g.lineTo(170, h - 112); g.quadraticCurveTo(164, h - 164, 112, h - 170); g.lineTo(112, 170); g.quadraticCurveTo(164, 164, 170, 112); g.fill(); g.strokeStyle = '#c9ab5c'; g.lineWidth = 4; g.stroke();
  // the sun between the two words of the heading (its small round text is not read: rays and rings)
  g.strokeStyle = '#c0922e'; g.lineWidth = 4; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(500 + Math.cos(a) * 38, 196 + Math.sin(a) * 38); g.lineTo(500 + Math.cos(a + 0.13) * 58, 196 + Math.sin(a + 0.13) * 58); g.lineTo(500 + Math.cos(a + 0.26) * 38, 196 + Math.sin(a + 0.26) * 38); g.stroke(); } for (const r of [18, 36]) { g.beginPath(); g.arc(500, 196, r, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(58,140,96,0.75)'; g.lineWidth = 2; for (let i = 0; i < 13; i++) for (const d of [38, 52]) { const y = 330 + i * 98 + d, q = i < 10 ? 0 : [40, 150, 250][i - 10]; g.beginPath(); g.moveTo(135 + q, y); g.lineTo(865 - q, y); g.stroke(); }
  g.fillStyle = 'rgba(70,74,80,0.28)'; for (let i = 0; i < 12; i++) g.fillRect(170 + (i * 37) % 60 + (i > 9 ? 150 : 0), 330 + i * 98 + 43, 560 + (i * 53) % 90 - (i > 9 ? 300 : 0), 4);   // the tiny translation between the rules
  g.restore(); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  withWords(c, t, (g, say) => { g.scale(s, s); say('ih1', 690, 196, 230, 74, '#22242a'); say('ih2', 310, 196, 230, 74, '#22242a'); for (let i = 1; i <= 13; i++) { const w = i < 11 ? 730 : i === 11 ? 640 : i === 12 ? 420 : 260; say('i' + i, 500, 324 + (i - 1) * 98, w, i === 10 ? 62 : 54, i === 10 ? '#16181c' : '#2c2f36', 1.6); } });
  return t;
}
// the frame hung on a wall that looks to +z, its middle at x, y: [material, geometry] twice
export function permission(ctx, x, y, z, k = 1) {
  const [w, h] = PERMISSION, t = permissionSheet(k), m = new MeshStandardMaterial({ map: t, roughness: 0.28, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2 });   // the light of the open porch, which the shade of the scene takes too much of
  m.name = 'permission-frame';
  return [[m, face(rect(-w / 2, w / 2, -h / 2, h / 2), [], { u0: -w / 2, su: w, v0: -h / 2, sv: h }).translate(x, y, z + 0.052)], ['dark', box(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z, z + 0.05)]];
}
export function build(ctx) { const [[m, g]] = permission(ctx, 0, 0, 0); return new Mesh(g, m); }

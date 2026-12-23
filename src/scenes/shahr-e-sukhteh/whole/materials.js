// Wood, reed and pottery of the city: two small pictures made here, no photo. `stuff`: an atlas of four tiles (wood grain, stone, turned clay,
// coiled straw) under the colours of the things; `reed`: woven reed mats, laid in metres.
import { CanvasTexture, DoubleSide, MeshBasicMaterial, MeshLambertMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { bounced } from '../land/light.js';
import { fired } from './fire-light.js';
export const meta = { id: 'shahr-e-sukhteh/reed-mat', name: { fa: 'حصیر، چوب و سفال', en: 'Reed mat, wood and clay' }, kind: 'material', place: 'shahr-e-sukhteh', made: 'code', sources: ['places/shahr-e-sukhteh/NOTES.md#from-the-excavation-reports-read-23-dec-2026'] };
const canvas = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
function atlas() {
  const S = 256, [c, g] = canvas(S * 4, S), r = rng(404); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, S * 4, S);
  for (let i = 0; i < 260; i++) { const x = r() * S, w = 0.6 + r() * 2.4; g.strokeStyle = `rgba(${r() < 0.7 ? '40,28,16' : '255,250,240'},${0.08 + r() * 0.25})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= S; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 2.5, y); g.stroke(); } for (let i = 0; i < 9; i++) { const x = r() * S, y = r() * S; g.fillStyle = 'rgba(50,34,18,0.5)'; g.beginPath(); g.ellipse(x, y, 4, 8, 0, 0, 6.3); g.fill(); }
  for (let i = 0; i < 2600; i++) { const v = r() < 0.5 ? 30 : 250; g.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.2})`; g.fillRect(S + r() * S, r() * S, 1 + r() * 4, 1 + r() * 4); }
  // clay shaped by hand on a slow wheel: grit, short uneven wipe marks, soft clouds from the fire
  g.save(); g.beginPath(); g.rect(S * 2, 0, S, S); g.clip();
  for (let i = 0; i < 9; i++) { const x = S * 2 + r() * S, y = r() * S, q = S * (0.12 + r() * 0.2), d = r() < 0.6, G = g.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, d ? 'rgba(96,66,44,0.13)' : 'rgba(255,244,222,0.16)'); G.addColorStop(1, 'rgba(128,100,70,0)'); g.fillStyle = G; g.fillRect(S * 2, 0, S, S); }
  for (let i = 0; i < 240; i++) { const x = S * 2 + r() * S, y = r() * S, l = S * (0.05 + r() * 0.3); g.strokeStyle = `rgba(${r() < 0.5 ? '84,58,38' : '255,246,228'},${0.03 + r() * 0.07})`; g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 7, x + l, y + (r() - 0.5) * 6); g.stroke(); }
  for (let i = 0; i < 2400; i++) { const v = r() < 0.65 ? '70,48,32' : '255,248,232'; g.fillStyle = `rgba(${v},${0.06 + r() * 0.2})`; const q = 0.5 + r() * r() * 2; g.fillRect(S * 2 + r() * S, r() * S, q, q); } g.restore();
  for (let y = 0; y < S; y += 14) for (let x = 0; x < S; x += 9) { g.fillStyle = `rgba(60,40,16,${0.18 + r() * 0.12})`; g.fillRect(S * 3 + x, y + 11, 9, 3); g.strokeStyle = `rgba(60,40,16,${0.2 + r() * 0.2})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(S * 3 + x, y + 11); g.lineTo(S * 3 + x + 6, y); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function weave() {   // twill of split reed, 1.25 m square
  const S = 512, [c, g] = canvas(S, S), r = rng(808), n = 32, q = S / n; g.fillStyle = '#4e3d26'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i + j) % 4 < 2, l = 0.78 + r() * 0.3, C = `rgb(${204 * l | 0},${190 * l | 0},${158 * l | 0})`; g.fillStyle = C; if (a) g.fillRect(i * q - 1, j * q + 1.2, q + 2, q - 2.4); else g.fillRect(i * q + 1.2, j * q - 1, q - 2.4, q + 2); g.fillStyle = 'rgba(70,50,24,0.28)'; if (a) { g.fillRect(i * q, j * q + q * 0.5, q, 1.2); } else g.fillRect(i * q + q * 0.5, j * q, 1.2, q); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function makeMaterials(mud) { return { mud, stuff: fired(bounced(new MeshLambertMaterial({ map: atlas(), vertexColors: true }))), reed: fired(bounced(new MeshLambertMaterial({ map: weave(), vertexColors: true, side: DoubleSide }))), shade: new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) }; }
export function build() { return makeMaterials(null).reed; }

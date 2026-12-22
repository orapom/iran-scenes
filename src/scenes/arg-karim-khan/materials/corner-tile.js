// The little glazed corners under the door-bay beams: white, yellow, black and blue star mosaic (r0142, r0479).
import { MeshStandardMaterial } from 'three';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/corner-tile', name: { fa: 'کاشی لچکی درگاه', en: 'Door-bay corner tile' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', sources: ['inventory #25: r0142, r0479'],
};
export function cornerTile() {
  const S = 128, g = canvas(S, S); g.fillStyle = '#dfe3dc'; g.fillRect(0, 0, S, S);
  const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * .7 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); };
  for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) { const x = i * 32, y = j * 32; star(x, y, 14, '#23252b'); star(x, y, 9, '#d9a92f'); star(x, y, 4, '#23252b'); star(x + 16, y + 16, 8, i % 2 ? '#2f6f9a' : '#d9a92f'); }
  g.strokeStyle = '#4f9ab0'; g.lineWidth = 10; g.strokeRect(0, 0, S, S);
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .35 }), { wash: .14 });
}
export function build() { return cornerTile(); }

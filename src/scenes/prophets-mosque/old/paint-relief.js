// Two height drawings in one sheet that press the gilding: red channel, scrolls with leaves and blossoms (cast bands, frets, spandrels: p2-raw01, p2-raw08);
// green channel, the net of ten- and five-pointed stars of the minbar's panels (p2-raw02, p2-raw07), dark where it is open. Seamless both ways.
import { MeshStandardMaterial } from 'three';
import { haftRangUnit } from '../../../lib/shrine/haft-rang.js';
import { sheet, texture } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-relief', name: { fa: 'برجستهٔ زراندود', en: 'Relief of the gilding' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0.6, d: 0, h: 0.6 },
  sources: ['places/prophets-mosque/NOTES.md#minbar'], budget: { tris: 2, textures: '1024x1024' },
};
const S = 1024;
export function* reliefSheet() {
  const g = sheet(S, S, '#000'), a = haftRangUnit(S, 0.6, { seed: 17, pal: { ground: '#101010', isl: '#f0f0f0', islIn: '#b0b0b0', islIn2: '#8a8a8a', stem: '#a8a8a8', rim: '#e0e0e0', petal: '#b8b8b8', petal2: '#cfcfcf', heart: '#f8f8f8', leaf: '#c8c8c8', leaf2: '#ececec', line: '#383838' } });
  yield;
  // stars: strips along the edges of touching ten-gons, by the polygons-in-contact way: from the middle of each edge two strips leave at 54 degrees
  const b = sheet(S, S, '#0a0a0a'); b.lineCap = 'round'; b.lineJoin = 'round'; const n = 3, c = S / n;
  const net = (col, w) => { b.strokeStyle = col; b.lineWidth = w; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const x = (i + 0.5) * c, y = (j + 0.5) * c; b.beginPath(); for (let q = 0; q <= 16; q++) { const t = q * Math.PI / 8, r = c * (q % 2 ? 0.27 : 0.5); b.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } b.stroke(); b.beginPath(); for (let q = 0; q <= 8; q++) { const t = q * Math.PI / 4 + Math.PI / 8; b.lineTo(x + Math.cos(t) * c * 0.27, y + Math.sin(t) * c * 0.27); } b.stroke(); b.beginPath(); for (let q = 0; q <= 8; q++) { const t = q * Math.PI / 4, r = c * (q % 2 ? 0.115 : 0.2); b.lineTo(x + c / 2 + Math.cos(t) * r, y + c / 2 + Math.sin(t) * r); } b.stroke(); for (let q = 0; q < 8; q++) { const t = q * Math.PI / 4 + Math.PI / 8; b.beginPath(); b.moveTo(x + Math.cos(t) * c * 0.27, y + Math.sin(t) * c * 0.27); b.lineTo(x + Math.cos(t) * c * 0.52, y + Math.sin(t) * c * 0.52); b.stroke(); } } };
  net('#6c6c6c', 40); net('#bcbcbc', 30); net('#ffffff', 14); yield;
  const o = sheet(S, S, '#000'); o.filter = 'blur(2px)'; o.drawImage(a, 0, 0, S, S); o.filter = 'none'; const A = o.getImageData(0, 0, S, S), B = b.getImageData(0, 0, S, S); for (let i = 0; i < A.data.length; i += 4) { A.data[i + 1] = B.data[i]; A.data[i + 2] = 0; A.data[i + 3] = 255; } g.putImageData(A, 0, 0);
  return texture(g, { u: true, v: true, srgb: false });
}
// alone
export function build() { const it = reliefSheet(); let r; do r = it.next(); while (!r.done); return new MeshStandardMaterial({ map: r.value }); }

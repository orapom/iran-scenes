// The fountain in the middle of the tent city, dry today: a round basin 29 m across, its pale blue-washed floor in twelve panels rising a little to the middle, the feed pipes along their joints, stubs of nozzles, the cluster in the middle; a low
// rim, a gutter outside it. Size, panels and ring of trees: the satellite; that it was a fountain: the aerial photograph of 1971 and the published plan. Heights: A.
import { CanvasTexture, CylinderGeometry, Group, Mesh, MeshStandardMaterial, RingGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { hoop, pipe, pipeMaterial } from './tent-frame.js';
export const BASIN = 14.7;
function floorTex() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(77), o = S / 2, n = 12;
  for (let i = 0; i < n; i++) { const v = 188 + r() * 26; g.fillStyle = `rgb(${v * 0.93 | 0},${v * 0.985 | 0},${v * 1.03 | 0})`; g.beginPath(); g.moveTo(o, o); g.arc(o, o, o, i / n * 6.2832, (i + 1) / n * 6.2832 + 0.01); g.fill(); }
  for (let i = 0; i < 900; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * o, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d, q = 5 + r() * 44, k = g.createRadialGradient(x, y, 0, x, y, q), b = r() < 0.55 ? '122,104,78' : '226,228,224'; k.addColorStop(0, `rgba(${b},${0.04 + r() * 0.16})`); k.addColorStop(1, `rgba(${b},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = o * (0.2 + 0.8 * r()); let x = o + Math.cos(a) * d, y = o + Math.sin(a) * d; g.strokeStyle = `rgba(70,66,58,${0.15 + r() * 0.3})`; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += (r() - 0.5) * 24, y += (r() - 0.5) * 24); g.stroke(); }
  g.strokeStyle = 'rgba(62,58,52,.85)'; g.lineWidth = 3; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * o, o + Math.sin(a) * o); g.stroke(); }
  const k = g.createRadialGradient(o, o, o * 0.8, o, o, o); k.addColorStop(0, 'rgba(110,92,66,0)'); k.addColorStop(1, 'rgba(110,92,66,.6)'); g.fillStyle = k; g.fillRect(0, 0, S, S); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function tentFountain() {
  const g = new Group(), R = BASIN, put = (q, m, n) => { const x = new Mesh(q, m); x.name = 'west-fountain-' + n; x.castShadow = x.receiveShadow = true; g.add(x); return x; }, stone = new MeshStandardMaterial({ color: 0xb9b0a0, roughness: 0.92 });
  { const q = new RingGeometry(0.01, R, 72, 6).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.24 - 0.42 * Math.hypot(p.getX(i), p.getZ(i)) / R); q.computeVertexNormals(); put(q, new MeshStandardMaterial({ map: floorTex(), roughness: 0.85 }), 'floor'); }
  const tube = (a, b, y0, y1) => [new CylinderGeometry(a, a, y1 - y0, 72, 1, true).translate(0, (y0 + y1) / 2, 0), new CylinderGeometry(b, b, y1 - y0, 72, 1, true).scale(-1, 1, 1).translate(0, (y0 + y1) / 2, 0), new RingGeometry(b, a, 72, 1).rotateX(-Math.PI / 2).translate(0, y1, 0)];
  stone.side = 2; put(mergeGeometries(tube(R + 0.45, R, -0.9, 0.52)), stone, 'rim'); put(new RingGeometry(R + 0.45, R + 1.25, 72, 1).rotateX(-Math.PI / 2).translate(0, 0.06, 0), new MeshStandardMaterial({ color: 0x4f473b, roughness: 1 }), 'gutter');
  const L = [hoop(5.2, 0.24, 0.05, 48), hoop(10.4, 0.08, 0.05, 64)]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, P = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; L.push(pipe(P(0.9, 0.32), P(R - 0.1, -0.08), 0.055)); for (let k = 0; k < 3; k++) { const b = a + (k + 0.5) / 36 * 6.2832; for (const [r, y] of [[5.2, 0.2], [10.4, 0.02]]) L.push(pipe([Math.cos(b) * r, y, Math.sin(b) * r], [Math.cos(b) * r, y + 0.3, Math.sin(b) * r], 0.03)); } } for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i ? 0.55 : 0; L.push(pipe([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, i ? 0.75 : 1.15, Math.sin(a) * r], i ? 0.05 : 0.08, 7)); }
  L.push(new CylinderGeometry(0.95, 1.05, 0.4, 20).translate(0, 0.25, 0)); put(mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q))), pipeMaterial(0x8d8a80, 0.75, 'fount'), 'pipes'); return g;
}
export const meta = {
  id: 'persepolis-site/tent-fountain', name: { fa: 'آب‌نمای خشک میان شهر چادری', en: 'The dry fountain in the middle of the tent city' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 32, d: 32, h: 1.7 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 5000 },
};
export function build() { return tentFountain(); }

// The red flag over the dome of Imam Husayn, 385 x 300 cm, with «يا حسين» in white on both faces. The words: p02 shows the first and the last letters,
// p04 the first three, and ho110 the whole on the black flag of Muharram, in the same angular hand (NOTES.md, flag). Drawn stroke by stroke after ho110.
import { BackSide, CanvasTexture, FrontSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/flag', name: { fa: 'پرچم سرخ گنبد', en: 'The red flag of the dome' },
  kind: 'inscription', place: 'bayn-al-haramayn', made: 'code', size: { w: 3.85, d: 0.9, h: 3 }, sources: ['NOTES.md#flag', 'refs p02, p04, ho110, ho62'], budget: { tris: 1600, textures: 1 },
};
function draw() {
  const c = document.createElement('canvas'); c.width = 770; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#b5121e'; x.fillRect(0, 0, 770, 600);
  for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? 'rgba(90,0,8,0.08)' : 'rgba(255,90,80,0.05)'; x.fillRect((i * 97) % 770, 0, 26, 600); } x.strokeStyle = 'rgba(90,4,10,0.6)'; x.lineWidth = 6; x.strokeRect(6, 6, 758, 588);
  x.translate(0, -20); x.strokeStyle = x.fillStyle = '#f6efe6'; x.lineWidth = 27; x.lineJoin = 'miter'; x.lineCap = 'butt'; const Y = 330, line = (...p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); }, dot = (a, b, r = 21) => { x.beginPath(); x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.fill(); };
  line([716, 262], [708, Y], [640, Y], [650, 176]); dot(698, 388); dot(650, 388);                        // ya, joined to the alif
  line([508, 232], [566, 232], [590, Y], [232, Y]);                                                       // ha, and the line all the letters stand on
  for (const a of [472, 428, 384]) line([a + 5, 262], [a, Y]); line([334, 246], [328, Y]); dot(352, 388); dot(304, 388);      // sin, ya
  x.beginPath(); x.moveTo(246, Y - 14); x.lineTo(248, 380); x.quadraticCurveTo(238, 440, 174, 436); x.quadraticCurveTo(100, 428, 102, 318); x.stroke(); dot(174, 330, 27);      // nun
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// the cloth: held along x = 0, blown towards +x, sinking and folding towards its free end
export function cloth(sag = 1) {
  const g = new PlaneGeometry(3.85, 3, 32, 12), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = (q.getX(i) + 1.925) / 3.85; q.setZ(i, (Math.sin(k * 8 + q.getY(i) * 0.9) * 0.3 + Math.sin(k * 17 - q.getY(i)) * 0.07) * Math.sqrt(k)); q.setX(i, q.getX(i) - k * k * 0.5); q.setY(i, q.getY(i) - sag * k * k * 1.1 + Math.sin(k * 5) * 0.08); }
  g.computeVertexNormals(); return g.translate(1.98, 0, 0);
}
export function husaynFlag() {
  const g = new Group(), map = draw(), mk = (side) => new MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ff9a70', emissiveIntensity: 0, roughness: 0.8, side }), A = mk(FrontSide), B = mk(BackSide), front = cloth(), back = front.clone(), u = back.attributes.uv = back.attributes.uv.clone();
  for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i));      // the other face reads from right to left as well
  onNight('husayn-flag', (k) => { A.emissiveIntensity = B.emissiveIntensity = 0.95 * k; }); const a = new Mesh(front, A), b = new Mesh(back, B); a.castShadow = true; g.add(a, b); return g;
}
export function build() { return husaynFlag(); }

// The gates seen from the court: a taller pointed arch in tile with a twisted cable and a string of green lamps, a number plate beside it (ho97, ho126,
// ho148). Three open into the passages to the plaza; the seven others stand closed for now: a vestibule's mouth, steps up, wooden doors.
import { BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { nicheGeometry } from '../../../lib/shrine/arch.js';
import { box } from '../front-geo.js';
import { sheet } from '../front-tiles.js';
import { archP, fit, join, level, plate, rectP, ribbon, sweep } from './geo.js';
import { make } from './mats.js';
import { arcades, H } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-portals', name: { fa: 'دروازه‌ها از درون صحن', en: 'Gates from inside the court' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 90, d: 99, h: 11.6 }, sources: ['refs ho97, ho100, ho126, ho148', 'NOTES.md#gates'], budget: { tris: 14000, textures: 10 } };

const top = (m) => Math.min(7.5, 6.1 + m * 0.15);
// plate with the gate's number and its name in English, as the real ones carry (NOTES.md, gates); drawn dark green, lit letters
const SEEN = [1, 2, 4, 5, 6, 8, 10], NAME = { 1: 'AL-Qibla Gate', 5: 'AL-karamah Gate', 2: 'Al-Rajaa Gate', 8: 'AL-Sultaniyah Gate', 10: 'AL-Zainabiyah Gate' };      // numbers read on ho96, ho164, ho129, ho120, ho148, ho153, ho97; 3, 7 and 9 were not seen: no plate
function numberPlate(no) {
  const c = sheet(256, 320, (x) => { x.fillStyle = '#0d5a48'; x.beginPath(); x.moveTo(128, 6); x.lineTo(236, 60); x.lineTo(250, 90); x.lineTo(250, 270); x.lineTo(214, 314); x.lineTo(42, 314); x.lineTo(6, 270); x.lineTo(6, 90); x.lineTo(20, 60); x.closePath(); x.fill(); x.strokeStyle = '#eef5ee'; x.lineWidth = 7; x.stroke(); x.textAlign = 'center'; x.fillStyle = '#ffe9a0'; x.font = 'bold 92px Georgia, serif'; x.fillText(`-${no}-`, 128, 165); x.fillStyle = '#f2f6f0'; if (NAME[no]) { let s = 30; x.font = `bold ${s}px Arial, sans-serif`; s *= Math.min(1, 220 / x.measureText(NAME[no]).width); x.font = `bold ${s}px Arial, sans-serif`; x.fillText(NAME[no], 128, 240); } });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false });
}
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), solids = []; g.name = 'inside-portals';
  for (const q of arcades().gates) {
    const { w, m } = q, a = top(m), s = a - Math.min(2.6, m * 0.42), mouth = archP(0, m, 0, s, a, 14), add = (geo, mat) => { if (!parts.has(mat)) parts.set(mat, []); parts.get(mat).push(geo.rotateY(q.ry).translate(q.u, 0, q.v)); };
    add(plate(rectP(-w / 2, w / 2, 2.4, 10.9), [archP(0, m, 2.41, s, a, 14)], 0.02), M.portal); for (const k of [-1, 1]) add(box((w - m) / 2, 2.4, 0.1, k * (w + m) / 4, 1.2, 0), M.onyx);
    add(plate(rectP(-w / 2, w / 2, 10.9, H.band[1]), [], 0.02), M.vineBlue); add(plate(rectP(-w / 2, w / 2, 7.95, 8.6), [], 0.05), M.vineGold);
    for (const k of [-1, 1]) add(box(0.09, 8.5, 0.09, k * (w / 2 - 0.05), 6.65, 0.05), M.gold); add(box(w, 0.09, 0.09, 0, 7.92, 0.07), M.gold); add(box(w, 0.09, 0.09, 0, 8.63, 0.07), M.gold);
    add(ribbon(mouth, 0.16, 0.02, 0.06), M.gold); add(ribbon(mouth, 0.12, 0.2, 0.07), M.green); add(sweep(mouth, 0.06, -1.2), M.floral);
    // two blind arches over the ledge
    for (const x of w > 7 ? [-w / 4, w / 4] : [0]) { const p = archP(x, w > 7 ? w * 0.36 : 2.6, 8.8, 9.5, 10.6); add(plate(p, [], 0.04), M.net); add(ribbon(p, 0.09, 0.03, 0.07), M.string); }
    if (SEEN.includes(q.no)) add(plate(rectP(m / 2 + 0.16, m / 2 + 1.0, 4.9, 5.95), [], 0.12), 'plate' + q.no);
    if (!q.open) {      // closed: the mouth of a vestibule, steps, doors (assumed; behind them nothing is built yet)
      const d = 3.4, n = nicheGeometry({ w: m, y0: 0, spring: s, apex: a, d, back: false, pow: 1.9, n: 12 }); add(n.translate(0, 0, -0.02), M.floral); add(plate(archP(0, m, 0, s, a, 14), [], -d), M.portal);
      add(level(-m / 2, m / 2, -1.6, 0, 0.004), M.pale); for (let i = 0; i < 6; i++) add(box(m, 0.17 * (i + 1), 0.3, 0, 0.085 * (i + 1), -1.45 - 0.3 * i), M.pale); add(box(m, 1.02, 0.4, 0, 0.51, -d + 0.1), M.pale);
      const dw = Math.min(m * 0.72, 3.6); add(fit(plate(rectP(-dw / 2, dw / 2, 1.02, 4.3), [], -d + 0.06), -dw / 2, 1.02, dw, 3.28), M.wood); add(ribbon([[-dw / 2, 1.02], [-dw / 2, 4.3], [dw / 2, 4.3], [dw / 2, 1.02]], 0.16, 0, -d + 0.1), M.gold); add(plate(rectP(-m / 2, m / 2, 4.55, 5.2), [], -d + 0.05), M.vineBlue);
      for (const k of [-1, 1]) { add(box(0.12, 2.2, d, k * (m / 2 - 0.05), 1.1, -d / 2), M.onyx); add(new CylinderGeometry(0.16, 0.05, 0.34, 10).translate(k * (m / 2 - 0.35), 3.4, -d * 0.55), M.lamp); }
      const b = new BoxGeometry(m, 2.6, 0.4).translate(0, 1.3, -d + 0.1).rotateY(q.ry).translate(q.u, 0, q.v), c = new BoxGeometry(m, 2.6, 0.2).translate(0, 1.3, -0.2).rotateY(q.ry).translate(q.u, 0, q.v); solids.push(b, c);
    }
    for (const k of [-1, 1]) solids.push(new BoxGeometry((w - m) / 2, 2.6, 1.3).translate(k * (w + m) / 4, 1.3, -0.6).rotateY(q.ry).translate(q.u, 0, q.v)); yield;
  }
  for (const [mat, list] of parts) { if (typeof mat === 'string') { const no = +mat.slice(5), p = list[0]; const uv = p.attributes.uv, q = arcades().gates.find((o) => o.no === no); fit(p, q.m / 2 + 0.16, 4.9, 0.84, 1.05); uv.needsUpdate = true; const m = new Mesh(p, numberPlate(no)); m.name = 'plate-' + no; g.add(m); } else { const m = new Mesh(join(list), mat); g.add(m); } }
  g.traverse((o) => { o.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(solids), M.pale)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }

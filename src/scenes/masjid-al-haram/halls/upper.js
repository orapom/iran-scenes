// Inside the third expansion's upper block, over the first floor: the same hall once more (interior.js sets its columns,
// arches, lamps and carpets), here its own floor, ceiling, wall linings, the latticed windows, the doors to the terrace and the
// balustrades round the wells, over which the hall looks down to the floors below and up into the domes and skylights.
import { Group, InstancedMesh, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { NORTH_IN, SKYLIGHTS, FAN, STAIRS_UP, inside, inset } from './outlines.js';
import { skyRect } from './field.js';
import { SLOTS_IN, DOORS_UP, DOOR, Y2, CEIL, DECK, wall } from './upper-plan.js';
import { archPanel } from '../ottoman.js';
import { along } from './shell.js';
import { flightRect } from './interior.js';
import { flat, box, merge, mesh, setAt } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-upper', name: { fa: 'درون بخش بالایی توسعهٔ سوم', en: "Inside the third expansion's upper block" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 420, d: 210, h: 12.6 }, sources: ['places/masjid-al-haram/notes/halls.md#upper-block'], budget: { tris: 60000 },
};
// the windows' lattice: eight-pointed stars, dark against the sky (halls-06)
function lattice() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#dfe9f2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#1d1a16'; g.lineWidth = 11;
  for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { const r = x === 64 ? 42 : 30, q = r * 0.7071; g.strokeRect(x - q, y - q, 2 * q, 2 * q); g.beginPath(); g.moveTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.lineTo(x, y - r); g.closePath(); g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / 0.8, 1 / 0.8); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build({ I, wells }) {
  const G = new Group(); G.name = 'halls-upper';
  const add = (g, m, n) => { const o = mesh(g, m, n); o.receiveShadow = false; G.add(o); return o; }, P = inset(NORTH_IN, 0.4), fl = STAIRS_UP.map((f) => flightRect(f));
  add(flat(P, [...wells, ...fl], Y2 + 0.012), I.floor, 'floor-2');
  add(flat(P, wells, CEIL, true), I.ceilFan(FAN), 'ceiling-2');
  // the lining: a thin skin inside the wall, open at the doors; a frieze where the ceiling meets it
  add(merge([...wall(Y2, Y2 + DOOR.h, 0.08, true, 0, NORTH_IN, 0.5), ...wall(Y2 + DOOR.h, CEIL, 0.08, false, 0, NORTH_IN, 0.5)]), I.lining, 'lining-2');
  add(merge(along(inset(NORTH_IN, 0.78), CEIL - 0.7, 0.7, 0.5)), I.plaster, 'cornice-2');
  // the wells: a balustrade at this floor, the slab's edge below it, a fascia under the deck
  add(merge(wells.flatMap((w) => along(w, Y2, 1.05, 0.26))), I.balustrade, 'balustrades-2');
  add(merge(wells.flatMap((w) => [...along(w, 22.4, 1.02, 0.2), ...along(w, CEIL - 0.9, DECK + 0.2 - CEIL + 0.9, 0.24)])), I.plaster, 'well-edges');
  // the skylights' shafts and their glass between white beams
  const S = SKYLIGHTS.map((k) => skyRect(k)), sky = new MeshBasicMaterial({ color: 0xffffff });
  add(merge(S.flatMap((w) => { const [A, , , D] = w, B = w[1], out = along(w, DECK + 0.1, 3.7, 0.16), l = Math.hypot(D[0] - A[0], D[1] - A[1]), lw = Math.hypot(B[0] - A[0], B[1] - A[1]), ry = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), n = Math.round(l / 3);
    for (let k = 1; k < n; k++) { const t = k / n, g = box(lw, 0.55, 0.3, 0, DECK + 3.35, 0); g.rotateY(ry); g.translate((A[0] + B[0]) / 2 + (D[0] - A[0]) * t, 0, (A[1] + B[1]) / 2 + (D[1] - A[1]) * t); out.push(g); } return out; })), I.plaster, 'skylight-shafts');
  add(merge(S.map((w) => flat(w, [], DECK + 3.5, true))), sky, 'skylight-panes');
  // windows: a lattice in a pointed frame, on the inner face of the wall
  const W = SLOTS_IN.filter((s) => !s[3]), s = new Shape(); s.moveTo(-1.15, 0); s.lineTo(1.15, 0); s.lineTo(1.15, 4.6); s.quadraticCurveTo(1.15, 6.1, 0, 6.6); s.quadraticCurveTo(-1.15, 6.1, -1.15, 4.6); s.lineTo(-1.15, 0);
  const glass = new MeshBasicMaterial({ map: lattice() }), a = new InstancedMesh(new ShapeGeometry(s, 6), glass, W.length), b = new InstancedMesh(archPanel(3.4, 7.8, 4.6, 6.6, 0.55, 0.24), I.plaster, W.length);
  W.forEach(([x, z, r], i) => { const n = [Math.sin(r), Math.cos(r)], k = inside(NORTH_IN, x + n[0] * 0.6, z + n[1] * 0.6) ? 1 : -1, t = k > 0 ? r : r + Math.PI; setAt(a, i, x + n[0] * k * 0.6, 25.4, z + n[1] * k * 0.6, t); setAt(b, i, x + n[0] * k * 0.64, 25.4, z + n[1] * k * 0.64, t); });
  a.name = 'windows-2'; b.name = 'window-frames-2'; G.add(a, b);
  // the doors' leaves, folded back against the jambs inside
  const L = merge([-1, 1].map((q) => box(0.09, DOOR.h - 0.2, 1.35, q * (DOOR.w / 2 - 0.06), DOOR.h / 2, 1.2))), d = new InstancedMesh(L, I.brass, DOORS_UP.length);
  DOORS_UP.forEach(([x, z, r], i) => { const k = inside(NORTH_IN, x + Math.sin(r), z + Math.cos(r)) ? 0 : Math.PI; setAt(d, i, x, Y2, z, r + k); }); d.name = 'doors-2'; G.add(d);
  for (const o of [a, b, d]) o.frustumCulled = false;
  G.userData.night = (lamp) => { glass.color.setRGB(1 - 0.95 * lamp, 1 - 0.94 * lamp, 1 - 0.91 * lamp); sky.color.setRGB(0.72 - 0.7 * lamp, 0.84 - 0.81 * lamp, 0.95 - 0.89 * lamp); };
  return G;
}

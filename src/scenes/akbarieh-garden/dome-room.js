// The room under the roof lantern (kolah-farangi): a white square room with pointed niches in its walls, muqarnas in
// its corners carrying a net-vaulted gypsum dome, open at the crown through a carved octagon into a lantern with eight
// small amber-glazed windows (gardesh-02, nomination fig. 2-292); glazed fan doors face each other on the axis
// (tripyar-05, ifilm-09), museum cases stand in the middle.
import { CylinderGeometry, Group, Matrix4, MeshStandardMaterial } from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { DOME, FLOOR, houseGroup, K, LANTERN_Z } from './plan.js';
import { roomLight, roomMaterials, tiled } from './kit.js';
import { netDome, outline, ring } from './muqarnas.js';
import { fanDoor } from './doors.js';
import { reveal, wallE, wallN, wallS, wallW } from './stairs.js';

export const meta = {
  id: 'akbarieh-garden/dome-room', name: { fa: 'اتاق کلاه‌فرنگی', en: 'Room under the lantern dome' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 5.6, d: 5.6, h: 7.4 },
  sources: ['places/akbarieh-garden/NOTES.md#the-ceremonial-building-inside', 'refs/gardesh-02.jpg', 'refs/tripyar-05.jpg'],
  budget: { tris: 90000 },
};

export function build(ctx) {
  const group = houseGroup(new Group()); group.name = 'Room under the lantern';
  const F = FLOOR, h = DOME.x, zc = LANTERN_Z, sp = F + DOME.spring, oc = F + DOME.oculus;
  const room = roomLight({ lamp: [0, F + 5.0, zc], win: [0, F + 6.4, zc], dir: [0, -1, 0], glow: 0.36, day: 2.6 });
  const R = roomMaterials(ctx, room), b = new Masonry(group, K);
  tiled(R.floor, 0.3);
  b.box(R.floor, 0, F - 0.06, zc, h * 2, 0.12, h * 2, 0xe6e2da);
  // walls: a glazed door on the axis, deep niches either side; three niches on the closed sides, a chest in the middle one
  const local = [[wallS(DOME.z0), 0, true, 1], [wallN(DOME.z1), 0, true, 0], [wallW(-h), -zc, false, 0], [wallE(h), zc, false, 0]];
  for (const [T, off, door, open] of local) {
    const W = T.clone().multiply(new Matrix4().makeTranslation(off, 0, 0)); b.transform = W;
    const mid = door ? arch(0, F, 1.62, F + 2.36, 0.72) : arch(0, F, 0.98, F + 1.95, 0.72, true);
    const sides = [-1, 1].map((s) => arch(s * 1.62, F + 0.02, door ? 0.92 : 1.22, F + 1.72, 0.85, true));
    b.face(R.plaster, rectangle(0, F, h * 2, 3.1), [mid, ...sides], 0);
    for (const n of sides) { reveal(b, R.plaster, n, 0.3, 0xdcd5c8); b.face(R.plaster, n, [], -0.3, 0xe6dfd3); const c = (n[0][0] + n[1][0]) / 2, w = n[1][0] - n[0][0]; for (const f of [-1, 0, 1]) b.add(tubeBetween(new CylinderGeometry(0.012, 0.012, 1, 5), [c + f * w * 0.17, F, -0.29], [c + f * w * 0.17, F + 1.9 + (f ? 0 : 0.3), -0.29]), R.fine); }
    // a raised moulding round every opening
    for (const n of [mid, ...sides]) { const p = n.slice(2); for (let i = 0; i < p.length - 1; i++) b.add(tubeBetween(new CylinderGeometry(0.018, 0.018, 1, 5), [...p[i], 0.008], [...p[i + 1], 0.008]), R.fine); }
    if (door) {
      reveal(b, R.plaster, mid, 0.16, 0xe6dfd3);
      if (!open) { b.transform = W.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.12)); fanDoor(b, R, { y: F, w: 1.62, spring: F + 2.36, rise: 0.72, pane: R.pane }); }
    } else {
      reveal(b, R.plaster, mid, 0.42, 0xd6cfc2); b.face(R.plaster, mid, [], -0.42, 0xdcd5c8);
      // the tall black chest with gilt stars
      const chest = (y, w, t, d = 0.4) => b.box(R.dark, 0, F + y + t / 2, -0.2, w, t, d);
      chest(0, 0.72, 0.1); chest(0.1, 0.62, 0.9); chest(1.0, 0.72, 0.09); chest(1.09, 0.56, 0.95); chest(2.04, 0.7, 0.12);
      for (const [y, k] of [[0.35, 1], [0.62, 1], [1.3, 0.8], [1.52, 1], [1.76, 0.8]]) for (let i = 0; i < 5; i++) { b.transform = W.clone().multiply(new Matrix4().makeRotationZ(i * Math.PI * 0.4).setPosition(0, F + y, 0.004)); b.box(R.gold, 0, 0.022 * k, 0, 0.016 * k, 0.045 * k, 0.006); }
    }
  }
  b.transform = new Matrix4();
  // the muqarnas: from the square over the niches to the round foot of the dome
  const O = [[0, 2.4], [0.3, 2.42], [0.62, 2.34], [0.86, 2.18], [1, 2.02], [1, 1.86]].map(([t, r]) => outline(h, r, t));
  const Y = [sp, sp + 0.42, sp + 0.8, sp + 1.1, sp + 1.34, sp + 1.52].map((y) => y + 0.28);
  const at = (g) => g.translate(0, 0, zc);
  for (let i = 0; i < 5; i++) b.add(at(ring({ cells: 24, y0: Y[i], y1: Y[i + 1], lo: O[i], hi: O[i + 1], shift: i % 2 ? 0 : 0.5 })), R.fine);
  b.add(at(netDome({ r0: 1.86, r1: 1.18, y0: Y[5], y1: oc, ribs: 24, tiers: 5, sides: 8 })), R.fine);
  // the carved octagon and the lantern over it
  const oct = (i) => (i + 0.5) * Math.PI / 4, side = 2 * 1.18 * Math.sin(Math.PI / 8), ap = 1.18 * Math.cos(Math.PI / 8);
  const amber = new MeshStandardMaterial({ name: 'Amber lantern glass', color: 0x8a5a22, emissive: 0xffb35a, emissiveIntensity: 1, vertexColors: true });
  const top = F + 6.96;
  for (let i = 0; i < 8; i++) {
    const a = oct(i) + Math.PI / 8;
    b.transform = new Matrix4().makeRotationY(a).setPosition(-Math.sin(a) * ap, 0, zc - Math.cos(a) * ap);
    for (const [y, t, d] of [[oc - 0.03, 0.05, 0.09], [oc + 0.05, 0.1, 0.05], [oc + 0.34, 0.06, 0.1]]) b.box(R.fine, 0, y, -d / 2 + 0.03, side + 0.03, t, d);
    for (let k = 0; k < 5; k++) b.add(new CylinderGeometry(0.075, 0.03, 0.18, 6, 1, false, 0, Math.PI).rotateY(-Math.PI / 2).translate((k - 2) * side / 5, oc + 0.2, 0.0), R.fine, true, 0xe8e2d6);
    const win = rectangle(0, oc + 0.98, 0.5, 0.6);
    b.face(R.plaster, rectangle(0, oc + 0.1, side, top - oc - 0.1), [win], 0);
    reveal(b, R.plaster, win, 0.1, 0xffe2b8, false);
    b.face(amber, win, [], -0.1);
    b.box(R.wood, 0, oc + 1.28, -0.08, 0.03, 0.6, 0.03); b.box(R.wood, 0, oc + 1.28, -0.08, 0.5, 0.03, 0.03);
    for (const s of [-1, 1]) b.box(R.wood, s * 0.24, oc + 1.28, -0.08, 0.035, 0.6, 0.04);
    for (const y of [0.99, 1.57]) b.box(R.wood, 0, oc + y, -0.08, 0.5, 0.035, 0.04);
  }
  b.transform = new Matrix4();
  b.add(at(netDome({ r0: 1.14, r1: 0.05, y0: top - 0.02, y1: top + 0.5, ribs: 12, tiers: 4, relief: 0.03 })), R.fine);
  b.box(R.gold, 0, F + 5.85, zc, 0.012, 3.3, 0.012); b.add(new CylinderGeometry(0.03, 0.045, 0.09, 8).translate(0, F + 4.2, zc), R.candle);
  // the museum cases (tripyar-05): four wooden desks under glass, back to back
  for (const [x, z, w, d] of [[0, 0.62, 0.95, 0.55], [0, -0.62, 0.95, 0.55], [0.78, 0, 0.5, 0.95], [-0.78, 0, 0.5, 0.95]]) {
    b.box(R.wood, x, F + 0.42, zc + z, w, 0.84, d, 0xffe2c4); b.box(R.fine, x, F + 0.85, zc + z, w - 0.06, 0.02, d - 0.06);
    b.box(R.glass, x, F + 0.98, zc + z, w, 0.24, d);
    for (const p of [-1, 1]) for (const q of [-1, 1]) b.box(R.wood, x + p * (w / 2 - 0.012), F + 0.98, zc + z + q * (d / 2 - 0.012), 0.024, 0.26, 0.024, 0xffe2c4);
    for (let i = 0; i < 4; i++) b.add(new CylinderGeometry(0.03, 0.04, 0.05 + 0.02 * (i % 3), 10).translate(x + (i - 1.5) * w * 0.2, F + 0.89, zc + z + (i % 2 ? 0.06 : -0.06) * d), i % 2 ? R.gold : R.brick);
  }
  b.finish(false);
  group.userData.applyColors = (col, night) => { room.set(night); amber.emissiveIntensity = 1.15 * (1 - night) + 0.04; R.candle.emissiveIntensity = 1 + night; };
  return group;
}

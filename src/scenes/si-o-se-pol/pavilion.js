// The pavilion in the middle of the upstream side, over the 18th span from the south: two small brick rooms standing out over the
// river on corbelled half vaults and stone feet, and between them a high portal, its top 0.9 m over the parapet, with a
// vaulted platform open to the river and to the deck (r52, r03, survey elevation 1c, thesis figs 59-60).
import { Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, PlaneGeometry, DoubleSide } from 'three';
import { FLOOR, TOP, BODY, PIER_LEDGE, BACK_D, PAVILION_SPAN, ARCH_RISE, archH, archPts, layout, wall, rect, Fabric } from './kit.js';
import { shared } from './context.js';
export const meta = {
  id: 'si-o-se-pol/pavilion', name: { fa: 'شاه‌نشین میان پل', en: 'The pavilion at mid-bridge' }, kind: 'building-part', place: 'si-o-se-pol', made: 'code',
  size: { w: 11.9, d: 4.6, h: 10.5 }, sources: ['places/si-o-se-pol/NOTES.md#the-pavilion'], budget: { tris: 12000 },
};
export const OUT = 1.65, PORTAL = 0.7, HIGH = TOP + 0.87, ROOM = 1.42;   // how far the rooms and the portal stand out; the portal's top; half a room
export function pavilionGeometry(L = layout()) {
  const F = new Fabric(), a = L.piers[PAVILION_SPAN].c, b = L.piers[PAVILION_SPAN - 1].c, mid = (a + b) / 2, s = L.spans[PAVILION_SPAN];
  const lit = (k) => (q) => k * Math.exp(-0.9 * Math.max(0, q[1] - FLOOR));
  for (const c of [a, b]) {
    const x0 = c - ROOM, x1 = c + ROOM, inner = c === a ? x1 : x0;
    // below: the stone foot, the brick shaft with its tall blind arch and slot, and the half vaults that carry the room out
    F.box(c - 1.62, c + 1.62, -1.3, 0.14, 0, 1.62, { mat: 0 }); F.box(c - 1.5, c + 1.5, 0.14, PIER_LEDGE, 0, 1.5, { mat: 0 }); F.box(c - 1.55, c + 1.55, PIER_LEDGE - 0.07, PIER_LEDGE, 0, 1.55, { mat: 0 });
    const sh = 1.22, sx = 1.2, y1 = 2.75;
    F.add(wall(c - sx, c + sx, PIER_LEDGE, y1, [archPts(c - 0.62, c + 0.62, PIER_LEDGE + 0.12, y1 - 0.75, 8)], sh, 0.14));
    F.box(c - sx, c + sx, PIER_LEDGE, y1, 0, sh - 0.14);
    F.box(c - 0.13, c + 0.13, PIER_LEDGE + 0.45, 2.2, sh - 0.2, sh - 0.13, { mat: 0, ao: 0.1 });
    F.box(c - sx - 0.06, c + sx + 0.06, y1, y1 + 0.08, 0, sh + 0.06);
    // the corbel: a quarter barrel on each side and in front, from the shaft out to the room's edge
    const N = 8, yb = BODY - 0.1, k = (t) => [Math.sin(t * Math.PI / 2), 1 - Math.cos(t * Math.PI / 2)];
    for (let i = 0; i < N; i++) { const [u0, v0] = k(i / N), [u1, v1] = k((i + 1) / N), Y0 = y1 + 0.08 + (yb - y1 - 0.08) * u0, Y1 = y1 + 0.08 + (yb - y1 - 0.08) * u1;
      const e0 = (ROOM - sx) * v0, e1 = (ROOM - sx) * v1, f0 = (OUT - sh) * v0, f1 = (OUT - sh) * v1, o = { ao: 0.8, glow: 0.05 };
      F.quad([c - sx - e0, Y0, sh + f0], [c + sx + e0, Y0, sh + f0], [c + sx + e1, Y1, sh + f1], [c - sx - e1, Y1, sh + f1], [-sx, Y0], [sx, Y0], [sx, Y1], [-sx, Y1], o);
      for (const g of [-1, 1]) F.quad([c + g * (sx + e0), Y0, 0], [c + g * (sx + e0), Y0, sh + f0], [c + g * (sx + e1), Y1, sh + f1], [c + g * (sx + e1), Y1, 0], [0, Y0], [sh, Y0], [sh, Y1], [0, Y1], o); }
    F.box(x0, x1, yb, FLOOR, 0, OUT, {}, '');
    // the room: a square panel with a tall blind arch and a slot window toward the river, plain sides
    const P = 0.14, slot = [archPts(c - 0.15, c + 0.15, FLOOR + 0.55, FLOOR + 1.75, 5)];
    F.add(wall(x0, x1, FLOOR, TOP, [rect(x0 + 0.2, x1 - 0.2, FLOOR + 0.25, TOP - 0.42)], OUT, 0.1));
    F.add(wall(x0, x1, FLOOR, TOP, [archPts(c - 1.0, c + 1.0, FLOOR + 0.25, TOP - 0.62 - ARCH_RISE * 2, 10)], OUT - 0.1, P));
    F.add(wall(x0, x1, FLOOR, TOP, slot, OUT - 0.1 - P, 0.3), { ao: 0.85 });
    const back = -BACK_D, door = [archPts(-0.05 - 0.5, -0.05 + 0.5, FLOOR + 0.02, FLOOR + 1.72, 6)];
    // (the side toward the platform has the room's lattice door)
    for (const g of [-1, 1]) { const x = c + g * ROOM, isIn = x === inner; if (!isIn) { F.box(x - (g > 0 ? 0.3 : 0), x + (g > 0 ? 0 : 0.3), FLOOR, TOP, back, OUT - 0.1); continue; }
      const W2 = wall(-(OUT - 0.1), -back, FLOOR, TOP, door.map((d) => d.map(([u, v]) => [u + 0.9, v])), 0, 0.3); W2.rotateY(Math.PI / 2); W2.translate(g > 0 ? x : x + 0.3, 0, 0); F.add(W2, { glow: lit(0.5) }); }
    F.box(x0 + 0.02, x1 - 0.02, FLOOR, TOP - 0.02, back, back + 0.3, { glow: lit(0.4) });          // toward the deck: solid (plan)
    F.box(x0 - 0.02, x1 + 0.02, TOP - 0.16, TOP, back - 0.06, OUT + 0.05);
    F.box(x0 + 0.3, x1 - 0.3, FLOOR + 3.0, FLOOR + 3.05, back + 0.3, OUT - 0.5, { ao: 0.5 });      // its ceiling
  }
  // the portal between the rooms: a tall screen, its arch 3.95 m wide (survey), over the span's own arch brought forward
  const x0 = a + ROOM, x1 = b - ROOM, w = 3.95, ap = HIGH - 0.42, sp = ap - ARCH_RISE * w * 1.12;
  const pts = (hw, y, rise, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const d = -Math.cos(Math.PI * i / n) * hw; return [mid + d, y + archH(d, 2 * hw, rise)]; });
  const big = [[mid - w / 2, FLOOR + 0.02], ...pts(w / 2, sp, ap - sp), [mid + w / 2, FLOOR + 0.02]];
  F.add(wall(x0, x1, FLOOR, HIGH, [rect(x0 + 0.32, x1 - 0.32, FLOOR + 0.02, HIGH - 0.22)], PORTAL, 0.12));
  F.add(wall(x0, x1, FLOOR, HIGH, [big], PORTAL - 0.12, 0.6));
  F.box(x0 - 0.05, x1 + 0.05, HIGH, HIGH + 0.1, PORTAL - 0.72, PORTAL + 0.05);
  F.add(wall(x0, x1, -1.5, FLOOR, [archPts(s.xa, s.xb, -1.2, s.spring, 16)], PORTAL, PORTAL));
  F.box(x0 - 0.01, x1 + 0.01, BODY - 0.2, BODY + 0.1, PORTAL, PORTAL + 0.08);
  // the platform's vault, from the screen back to the deck, courses following it; plain ends over the deck arch
  const vp = pts(w / 2 + 0.1, sp, ap - sp + 0.08); let run = 0;
  for (let i = 0; i < vp.length - 1; i++) { const [xa, ya] = vp[i], [xb, yb] = vp[i + 1], r = Math.hypot(xb - xa, yb - ya), z0 = PORTAL - 0.72, z1 = -BACK_D + 0.4, o = { glow: 0.7, ao: 0.6 };
    F.quad([xa, ya, z0], [xa, ya, z1], [xb, yb, z1], [xb, yb, z0], [z0, run], [z1, run], [z1, run + r], [z0, run + r], o); run += r; }
  for (const g of [-1, 1]) { const x = mid + g * (w / 2 + 0.1); F.quad([x, FLOOR, PORTAL - 0.72], [x, FLOOR, -BACK_D + 0.4], [x, sp, -BACK_D + 0.4], [x, sp, PORTAL - 0.72], [0, FLOOR], [3, FLOOR], [3, sp], [0, sp], { glow: lit(1.4), ao: 0.6 }); }
  F.add(wall(x0, x1, FLOOR, HIGH, [big], -BACK_D + 0.4, 0.4), { glow: 0.12 });
  F.box(x0, x1, HIGH - 0.02, HIGH, -BACK_D, PORTAL - 0.1);
  for (const x of [x0, x1]) F.quad([x, TOP - 0.2, PORTAL], [x, TOP - 0.2, -BACK_D], [x, HIGH, -BACK_D], [x, HIGH, PORTAL], [0, TOP], [3.4, TOP], [3.4, HIGH], [0, HIGH]);
  F.box(x0, x1, FLOOR - 0.12, FLOOR + 0.004, -BACK_D, PORTAL - 0.05, { mat: 0, glow: lit(0.3) });
  return { geometry: F.geometry(), a, b, mid };
}
function lattice() { // the wooden lattice of the rooms' doors (thesis fig 60)
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#1a120c'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#8a5a34'; g.lineWidth = 5; g.strokeRect(2, 2, 60, 124); g.lineWidth = 3.4;
  for (let x = 12; x < 64; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 12; y < 128; y += 11) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
export function build(ctx) {
  const S = shared(ctx), P = pavilionGeometry(S.L), g = new Group(), m = new Mesh(P.geometry, S.fabric); m.castShadow = m.receiveShadow = true; g.add(m);
  const mat = new MeshStandardMaterial({ map: lattice(), roughness: 0.8, side: DoubleSide });
  for (const [x] of [[P.a + ROOM - 0.15], [P.b - ROOM + 0.15]]) { const d = new Mesh(new PlaneGeometry(1.05, 2.1), mat); d.rotation.y = Math.PI / 2; d.position.set(x, FLOOR + 1.05, -0.85); g.add(d); }
  return g;
}

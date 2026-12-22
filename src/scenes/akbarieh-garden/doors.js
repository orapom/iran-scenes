// The mansion's joinery: tall arched doors with a fan light of crossing bars over two glazed leaves (tripyar-05,
// gardesh-02, ifilm-09), and the small dark panelled doors of the side walls (persiantrips-05).
import { CylinderGeometry, Group, Matrix4 } from 'three';
import { Masonry, tubeBetween, arch } from './geometry.js';
import { kit, roomLight, roomMaterials } from './kit.js';

export const meta = {
  id: 'akbarieh-garden/fan-door', name: { fa: 'در ارسی‌مانند با کتیبهٔ خورشیدی', en: 'Glazed door with a fan light' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 1.5, d: 0.75, h: 3.1 },
  sources: ['places/akbarieh-garden/NOTES.md#the-ceremonial-building-inside', 'refs/tripyar-05.jpg', 'refs/gardesh-02.jpg'],
  budget: { tris: 4000 },
};

// In the plane of b's present transform: sill at y, facing +z. `open`: 0 shut .. 1 leaves turned back into the room
// (+z). `pane`: the material of the glass (clear, or lit daylight).
export function fanDoor(b, R, { x = 0, y, w, spring, rise, z = 0, open = 0, pane = R.glass, leaves = true, pointed = false }) {
  const t = 0.07, d = 0.09, half = w / 2, base = b.transform.clone();
  const head = arch(x, spring, w - t, spring, rise - t / 2, pointed, 20).slice(2);
  for (const s of [-1, 1]) b.box(R.wood, x + s * (half - t / 2), (y + spring) / 2, z, t, spring - y, d);
  b.box(R.wood, x, spring, z, w, t, d + 0.02);
  for (let i = 0; i < head.length - 1; i++) b.add(tubeBetween(new CylinderGeometry(t / 2, t / 2, 1, 6), [...head[i], z], [...head[i + 1], z]), R.wood);
  // the fan: radial bars, a mid arc and small crossing arcs between them
  const at = (a, k) => { const p = head[Math.max(0, Math.min(head.length - 1, Math.round(a * (head.length - 1))))]; return [x + (p[0] - x) * k, spring + (p[1] - spring) * k, z]; };
  const rod = (p, q, r = 0.016) => b.add(tubeBetween(new CylinderGeometry(r, r, 1, 5), p, q), R.wood);
  for (let i = 1; i < 6; i++) rod(at(i / 6, 0.28), at(i / 6, 1));
  for (let i = 0; i < 12; i++) { rod(at(i / 12, 0.62), at((i + 1) / 12, 0.62)); if (i < 12) rod(at(i / 12, 0.28), at((i + 1) / 12, 0.28)); }
  for (let i = 0; i < 6; i++) { rod(at(i / 6, 0.62), at((i + 0.5) / 6, 0.99), 0.011); rod(at((i + 0.5) / 6, 0.99), at((i + 1) / 6, 0.62), 0.011); }
  b.face(pane, [[x - half + t, spring], [x + half - t, spring], ...head.map((p) => [x + (p[0] - x) * 0.97, spring + (p[1] - spring) * 0.97])], [], z - 0.004);
  if (!leaves) return;
  const lw = half - t, lh = spring - y - t / 2;
  for (const s of [-1, 1]) {
    b.transform = base.clone().multiply(new Matrix4().makeTranslation(x + s * lw, 0, z)).multiply(new Matrix4().makeRotationY(s * open * 1.5));
    const c = -s * lw / 2, st = 0.075;
    for (const e of [-1, 1]) b.box(R.wood, c + e * (lw - st) / 2, y + lh / 2, 0, st, lh, 0.045);
    const rows = [0, 0.27, 0.53, 0.76, 1];
    for (const q of rows) b.box(R.wood, c, y + Math.min(lh - 0.04, Math.max(0.05, q * lh)), 0, lw, 0.075, 0.045);
    b.box(R.wood, c, y + lh * 0.135, 0, lw - 0.1, lh * 0.25, 0.022, 0xd8c8bc);
    b.face(pane, [[c - lw / 2 + 0.05, y + lh * 0.29], [c + lw / 2 - 0.05, y + lh * 0.29], [c + lw / 2 - 0.05, y + lh - 0.06], [c - lw / 2 + 0.05, y + lh - 0.06]], [], 0);
  }
  b.transform = base;
}

// A dark two-leaved panelled door in its frame.
export function panelDoor(b, R, { x = 0, y, w, h, z = 0, open = 0 }) {
  const t = 0.07, base = b.transform.clone();
  for (const s of [-1, 1]) b.box(R.wood, x + s * (w - t) / 2, y + h / 2, z, t, h, 0.12, 0x9a8478);
  b.box(R.wood, x, y + h - t / 2, z, w, t, 0.12, 0x9a8478);
  const lw = (w - 2 * t) / 2, lh = h - t;
  for (const s of [-1, 1]) {
    b.transform = base.clone().multiply(new Matrix4().makeTranslation(x + s * lw, 0, z)).multiply(new Matrix4().makeRotationY(s * open * 1.45));
    b.box(R.wood, -s * lw / 2, y + lh / 2, 0, lw, lh, 0.035, 0x7d675b);
    for (const f of [-1, 1]) for (const [a, k] of [[0.12, 0.2], [0.5, 0.42], [0.86, 0.16]]) b.box(R.wood, -s * lw / 2, y + lh * a + 0.02, f * 0.022, lw * 0.62, lh * k * 0.8, 0.02, 0xa48a7c);
  }
  b.transform = base;
}

export function build(ctx) {
  const g = new Group(), b = new Masonry(g);
  const R = roomMaterials(ctx, roomLight({ lamp: [0, 3, 2], win: [0, 1.5, 3], glow: 0.4 }));
  void kit;
  fanDoor(b, R, { y: 0, w: 1.5, spring: 2.15, rise: 0.85, open: 0.5 });
  b.finish(false);
  return g;
}

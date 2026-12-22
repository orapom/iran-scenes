// The courts of the castle about 1200: terraces of cobbles and beaten earth stepping down the crest, the flights of
// stone steps between them, low kerbs on the drops, and the two inner gateways (into the upper castle, and out to its
// west end). That the castle had an upper and a lower part with a yard between, and stairs, is known; where exactly each
// flight ran, and the levels, are invented to fit the scene's rock.
import { Mesh } from 'three';
import { Mason } from './masonry.js';
import { alone, KIND } from './chamber.js';
import { COURTS, STAIRS, UPGATE, WESTGATE, F } from './plan.js';

export const meta = {
  id: 'alamut-castle/courts', name: { fa: 'حیاط‌ها و پله‌های قلعه', en: 'Courts and stairs' }, kind: 'building-part', place: 'alamut-castle', made: 'code',
  size: { w: 191, d: 31, h: 26 }, sources: ['places/alamut-castle/NOTES.md#plan'], budget: { tris: 12000 },
};
const EARTH = [0.7, 0.6, 0.48], STEP = [1.0, 0.89, 0.78];

export function buildCourts({ P, K, H }) {
  const C = new Mason(), { top } = P, R = K.R;
  const flat = (x0, x1, z0, z1, y, c, br = 0) => C.quad(...[[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map(([x, z]) => [[x, y, z], [0, 1, 0], [x, z], c, br, [0, 5]]));
  const side = (a, b, y0, y1, n, c) => C.quad(...[[a, y0], [b, y0], [b, y1], [a, y1]].map(([p, y]) => [[p[0], y, p[1]], n, [p[0] + p[1], y], c, 0, [y1 - y, 5]]));
  const slab = (x0, x1, z0, z1, y, c, foot = 14) => {
    let lo = 1e9; for (let i = 0; i <= 5; i++) for (let j = 0; j <= 3; j++) lo = Math.min(lo, top.y(x0 + (x1 - x0) * i / 5, z0 + (z1 - z0) * j / 3)); lo = Math.max(lo - 1, y - foot);
    const nx = Math.max(1, Math.round((x1 - x0) / 5)), nz = Math.max(1, Math.round((z1 - z0) / 5));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) flat(x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz, y, c);
    side([x0, z1], [x1, z1], lo, y, [0, 0, 1], STEP); side([x1, z0], [x0, z0], lo, y, [0, 0, -1], STEP); side([x1, z1], [x1, z0], lo, y, [1, 0, 0], STEP); side([x0, z0], [x0, z1], lo, y, [-1, 0, 0], STEP);
  };
  for (const [x0, x1, z0, z1, y] of COURTS) slab(x0, x1, z0, z1, y, EARTH);
  for (const [xa, xb, z0, z1, ya, yb] of STAIRS) {
    const n = Math.round((yb - ya) / 0.2), d = (xb - xa) / n;
    for (let i = 0; i < n; i++) { const a = xa + d * i, b = xa + d * (i + 1) + Math.sign(d) * 0.02, k = R(0.86, 1.06); slab(Math.min(a, b), Math.max(a, b), z0, z1, ya + (yb - ya) * (i + 1) / n - 0.005 * (i % 2), STEP.map((v) => v * k), 5 + i * 0.2); }
  }
  // kerbs on the drops, left open at the stairs: [x0, x1, z0, z1, y]
  for (const [x0, x1, z0, z1, y] of [
    [4, 4.45, -680.4, -671, F.c1], [-12, -11.55, -671.4, -668, F.c2], [-12, -11.55, -665, -657, F.c2], [-34.45, -34, -683, -670.4, F.c4],
    [-79.45, -79, -687, -683, F.u2], [-79.45, -79, -680, -677.4, F.u2], [-92.4, -92, -683.8, -678.6, F.u3], [-134.8, -134.35, -687.4, -676.8, F.u3],
  ]) K.box(K.M, (x0 + x1) / 2, (z0 + z1) / 2, y - 0.1, y + 0.75, [1, 0], [0, 1], (x1 - x0) / 2, (z1 - z0) / 2, STEP, 0);
  // the inner gateways: a short thick block of wall with a pointed passage through it, white plaster inside, a leaf of
  // the door standing open against the wall
  for (const [b, w, h] of [[UPGATE, 2, 3.4], [WESTGATE, 1.5, 2.8]]) {
    const u = (b.z0 + b.z1) / 2, o = { u, w, h, y: 0, side: 'e' };
    H.shell({ ...b, th: 0.9 }, { open: [o, { ...o, side: 'w' }], tone: [1.1, 0.97, 0.86], leg: 9, wear: 0.4 });
    const rm = { lamps: [[b.x0 + 1.2, b.y + h - 0.7, u + w / 2 - 0.25, 1.2]], open: [{ c: [b.x1, b.y + h / 2, u], n: [-1, 0, 0], A: w * h, s: 1 }, { c: [b.x0, b.y + h / 2, u], n: [1, 0, 0], A: w * h, s: 1 }], amb: 0.24 };
    H.reveal(rm, 'z', b.x0, b.x1, { u, w, h, y: b.y }, [0.72, 0.67, 0.58], KIND.plaster); H.walk(b.x0 - 0.1, b.x1 + 0.1, u - w / 2, u + w / 2, b.y);
    H.box(rm, b.x1 - 1.25, b.x1 - 0.25, b.y + 0.03, b.y + h * 0.66, u - w / 2, u - w / 2 + 0.09, [0.2, 0.12, 0.07], KIND.wood);
  }
  const mesh = new Mesh(C.build(), P.masonMat); mesh.name = 'courts'; P.scene.add(mesh);
  return mesh;
}
export function build(ctx) { return alone(ctx, 178, (o) => buildCourts(o)); }

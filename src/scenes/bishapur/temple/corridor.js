// The passages round the court, under the ground outside its walls (u-map-54, sections A-A to D-D): on the NW, NE and SW 1.73-1.79 m wide under a round vault about 5 m over their floor, paved
// between two gutters; on the SE a narrow one, 0.83 m, inside the wall's foot. The NW one opens into the other two; from their W ends lead to the N and the W the water tunnel
// with its dark room and the small basin room, cut rough in the ground (their shape is the plan's, their height assumed). A photograph of 1936 shows the first cleared (s36-fig2-corridor).
// Lit only from the doors. The same in both states, the stone fresher when complete.
import { Vector3 } from 'three';
import { CORRS as C, DOOR, STAIR, OUT, plan, corrLight } from './plan.js';
import { frame, mix, tone, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-corridor', name: { fa: 'دالان‌های زیرزمینی گرد معبد آناهیتا', en: 'Temple of Anahita: the passages under the ground round it' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 41, d: 28.5, h: 5 },
  sources: ['u-map-54', 'u-map-56', 'u-map-57', 's36-fig2-corridor', 'f266', 'b081', 'places/bishapur/NOTES.md#what-the-official-drawings-say'],
  budget: { tris: 60000 },
};

const JUNC = [C.nw.a, C.nw.b], LINK = [[9.79, 10.5], [-10.5, -9.72]];   // where the NW passage meets the two others; the low doors from the narrow one, along x
// openings in a passage's side: [from, to, height over the zero], on the court's side (in) or the far one (out)
const HOLES = {
  nw: { in: [[-DOOR.w / 2, DOOR.w / 2, DOOR.y + DOOR.h]], out: [] },
  ne: { in: [[-DOOR.w / 2, DOOR.w / 2, DOOR.y + DOOR.h], [...JUNC, 4.05]], out: [] }, sw: { in: [[-DOOR.w / 2, DOOR.w / 2, DOOR.y + DOOR.h], [...JUNC, 4.05]], out: [] },
  se: { in: [[-DOOR.w / 2, DOOR.w / 2, DOOR.y + DOOR.h], [...LINK[0], 2.3], [...LINK[1], 2.3]], out: [[-STAIR.w / 2, STAIR.w / 2, DOOR.y + DOOR.h]] },
};
// the rough rooms: [x0, z0, x1, z1, floor, height], open to each other where they touch (doors: rooms of their own)
export const ROUGH = [
  [9.25, -17.5, 11.6, -15.1, -0.2, 2.9], [9.3, -15.12, 11.0, -13.18, -0.05, 2.7], [11.58, -17.1, 16.3, -15.0, -0.25, 2.6], [16.28, -16.6, 21.8, -15.5, -0.3, 2.35], [7.33, -16.8, 9.27, -15.85, -0.2, 2.35], [4.6, -17.5, 7.35, -14.35, -0.25, 2.5],
  [-10.95, -15.7, -9.42, -13.35, -0.05, 2.6], [-10.8, -13.37, -9.6, -12.93, 0, 2.3], [-13.52, -15.75, -10.93, -15.05, -0.1, 2.3], [-16.0, -15.85, -13.5, -14.25, -0.2, 2.45], [-19.2, -15.8, -15.98, -14.9, -0.2, 2.3],
];

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete, dark = (p) => corrLight(p), DK = [0.02, 0.018, 0.016];
  const col = (u, y0, k, rr) => mix(tone(rr, fresh), [0.8, 0.76, 0.68], 0.25), topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  for (const [id, c] of Object.entries(C)) {
    const X = c.along === 'x', R = (c.b - c.a) / 2, mid = (c.a + c.b) / 2, inA = Math.abs(c.a) < Math.abs(c.b), V3 = (u, y, w) => (X ? new Vector3(u, y, w) : new Vector3(w, y, u));
    // ---- its two walls, coursed up to the springing
    for (const [w, s, holes] of [[c.a, 1, inA ? HOLES[id].in : HOLES[id].out], [c.b, -1, inA ? HOLES[id].out : HOLES[id].in]]) {
      const F = X ? frame([0, 0, w], [1, 0, 0], [0, 1, 0], [0, 0, s]) : frame([w, 0, 0], [0, 0, 1], [0, 1, 0], [s, 0, 0]);
      const hole = (u, y0) => holes.some(([a, b, h]) => u > a - 0.01 && u < b + 0.01 && y0 < h - 0.1);
      B.layFace(F, { rnd: r, ends: () => [c.lo, c.hi], top: () => c.spring + 0.32, maxY: c.spring + 0.33, hole, colour: col, shade: dark, depth: 0.22, sides: false, rough: 0.12, even: true, len: [0.8, 0.5], fresh });
      // dark behind the joints, and over the openings the head
      const sorted = [...holes].sort((a, b) => a[0] - b[0]); let u0 = c.lo; const face = F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz', back = (a, b, y0, y1, n, q) => { if (b - a < 0.02) return; const p = V3(a, y0, w - s * n), t = V3(b, y1, w - s * n); B.box(Math.min(p.x, t.x), y0, Math.min(p.z, t.z), Math.max(p.x, t.x) + (X ? 0 : 0.001), y1, Math.max(p.z, t.z) + (X ? 0.001 : 0), q, face); };
      for (const [a, b, h] of sorted) { back(u0, a, -0.1, c.spring + 0.4, 0.2, DK); const q = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3).map((v) => v * dark(V3((a + b) / 2, h, w)) * 0.8); back(a - 0.02, b + 0.02, h, c.spring + 0.33, 0.01, q); u0 = b; } back(u0, c.hi, -0.1, c.spring + 0.4, 0.2, DK);
    }
    // ---- the floor: slabs across the passage, between two gutters along the walls (1936 p. 119)
    const gut = id === 'se' ? 0.004 : 0.2;
    for (let t = c.lo; t < c.hi - 0.05;) {
      const L = Math.min(c.hi - t, 0.6 + r() * 0.5), g = 0.006 + r() * 0.01, k = dark(V3(t + L / 2, 0.3, mid)), q = mix(tone(r, fresh), [0.82, 0.78, 0.7], 0.4).map((v) => v * k), y = c.floor + (r() - 0.5) * 0.01;
      if (X) G.block(topF, t + g, t + L - g, c.a + gut, c.b - gut, 0.15, y, q, { rnd: r, rough: 0.05, chip: 0.2 }); else G.block(topF, c.a + gut, c.b - gut, t + g, t + L - g, 0.15, y, q, { rnd: r, rough: 0.05, chip: 0.2 });
      t += L;
    }
    { const y = c.floor - 0.09; if (X) G.box(c.lo - 0.25, y - 0.1, c.a - 0.25, c.hi + 0.25, y, c.b + 0.25, DK, 'py'); else G.box(c.a - 0.25, y - 0.1, c.lo - 0.25, c.b + 0.25, y, c.hi + 0.25, DK, 'py'); }
    // ---- the vault: rings of voussoirs, five stones to the half round, standing in a little from the walls (section A-A); its two ends
    const NA = 10, rr = R - 0.03, Pt = (a, t) => V3(t, c.spring + Math.sin(a) * rr, mid + Math.cos(a) * rr), N = (a) => (X ? new Vector3(0, -Math.sin(a), -Math.cos(a)) : new Vector3(-Math.cos(a), -Math.sin(a), 0));
    for (let t = c.lo; t < c.hi - 0.01;) {
      const L = Math.min(c.hi - t, 0.45 + r() * 0.25), tones = [0, 1, 2, 3, 4].map(() => mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3)), ta = t, tb = t + L;
      if (id === 'se' && ta < STAIR.w / 2 + 0.05 && tb > -STAIR.w / 2 - 0.05) { t += L; continue; }   // (the stair's passage crosses it, higher than its vault)
      for (let k = 0; k < NA; k++) {
        const a0 = (k / NA) * Math.PI, a1 = ((k + 1) / NA) * Math.PI, tc = tones[k >> 1], jt = k % 2 ? 1 : 0.84, cc = (a, s) => { const l = dark(Pt(a, s)) * 0.85 * jt; return tc.map((v) => v * l); };
        B.quad(Pt(a0, ta), Pt(a1, ta), Pt(a1, tb), Pt(a0, tb), cc(a0, ta), cc(a1, ta), cc(a1, tb), cc(a0, tb), N((a0 + a1) / 2), N(a0), N(a1), N(a1), N(a0));
      }
      t += L;
    }
    for (const e of [-1, 1]) {   // the end walls: a door in the two that go on into the rough rooms and to the narrow passage
      const t = e > 0 ? c.hi : c.lo, n = V3(-e, 0, 0), q = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3).map((v) => v * dark(V3(t, 1, mid)) * 0.8), door = id === 'ne' || id === 'sw' ? (e < 0 ? [id === 'ne' ? 9.32 : -10.78, id === 'ne' ? 10.98 : -9.62, 2.3] : [...LINK[id === 'ne' ? 0 : 1], 2.3]) : null;
      if (id === 'nw') { for (let k = 0; k < NA; k++) B.tri(V3(t, c.spring, mid), Pt((k / NA) * Math.PI, t), Pt(((k + 1) / NA) * Math.PI, t), q, q, q, n); continue; }
      for (let k = 0; k < NA; k++) B.tri(V3(t, c.spring, mid), Pt((k / NA) * Math.PI, t), Pt(((k + 1) / NA) * Math.PI, t), q, q, q, n);
      const rect = (a, b, y0, y1) => b - a > 0.01 && B.quad(V3(t, y0, a), V3(t, y0, b), V3(t, y1, b), V3(t, y1, a), q, q, q, q, n), y0 = c.floor - 0.1;
      if (!door) rect(c.a, c.b, y0, c.spring); else { rect(c.a, door[0], y0, c.spring); rect(door[1], c.b, y0, c.spring); rect(door[0], door[1], door[2], c.spring); }
    }
  }
  { // over that crossing the passage's own flat head, and the two ends of the vault broken off for it
    const h = DOOR.y + DOOR.h, q = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3).map((v) => v * 0.09), { a, b, spring } = C.se, w = STAIR.w / 2 + 0.75; B.box(-w, h, a - 0.05, w, h + 0.2, b + 0.05, q, 'ny');
    for (const s of [-1, 1]) for (const z of [a, b]) B.quad(new Vector3(s * 0.8, spring, z), new Vector3(s * w, spring, z), new Vector3(s * w, h, z), new Vector3(s * 0.8, h, z), q, q, q, q, new Vector3(0, 0, z === a ? 1 : -1));
    for (const s of [-1, 1]) B.quad(new Vector3(s * w, spring + 0.1, a), new Vector3(s * w, spring + 0.1, b), new Vector3(s * w, h, b), new Vector3(s * w, h, a), q, q, q, q, new Vector3(-s, 0, 0));
  }
  // the low doors between the narrow passage and the two long ones
  for (const [x0, x1] of LINK) { const z0 = C.ne.hi, z1 = C.se.a, q = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3).map((v) => v * 0.03); B.box(x0 - 0.2, 0, z0 - 0.01, x0, 2.3, z1 + 0.01, q, 'px'); B.box(x1, 0, z0 - 0.01, x1 + 0.2, 2.3, z1 + 0.01, q, 'nx'); B.box(x0, 2.3, z0 - 0.01, x1, 2.5, z1 + 0.01, q, 'ny'); G.box(x0, 0, z0 - 0.02, x1, 0.18, z1 + 0.02, q, 'py'); }
  // the rough rooms: walls and ceilings of cut earth and rubble, lumpy
  const inR = (x, z, me) => ROUGH.some((q, i) => i !== me && x > q[0] - 0.001 && x < q[2] + 0.001 && z > q[1] - 0.001 && z < q[3] + 0.001) || (z > -13.2 && x > C.ne.a && x < C.ne.b) || (z > -12.95 && x < C.sw.b && x > C.sw.a);
  const hAt = (x, z, me) => Math.max(0, ...ROUGH.map((q, i) => (i !== me && x > q[0] - 0.001 && x < q[2] + 0.001 && z > q[1] - 0.001 && z < q[3] + 0.001 ? q[4] + q[5] : 0)), z > -13.2 && Math.abs(x) > OUT ? 2.3 : 0);
  ROUGH.forEach(([x0, z0, x1, z1, y0, H], me) => {
    const c = () => mix([0.5, 0.45, 0.37], tone(r), r() * 0.4).map((v) => v * (0.018 + r() * 0.012)), st = 0.5, y1 = y0 + H, gc = () => c().map((v) => v * 1.2);
    const nx = Math.ceil((x1 - x0) / st), nz = Math.ceil((z1 - z0) / st), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + i * dx, b = z0 + j * dz; G.quad(new Vector3(a, y0, b), new Vector3(a + dx, y0, b), new Vector3(a + dx, y0, b + dz), new Vector3(a, y0, b + dz), gc(), gc(), gc(), gc(), new Vector3(0, 1, 0)); B.quad(new Vector3(a, y1, b), new Vector3(a + dx, y1, b), new Vector3(a + dx, y1, b + dz), new Vector3(a, y1, b + dz), c(), c(), c(), c(), new Vector3(0, -1, 0)); }
    const side = (n, horiz, w, a0, a1, m) => { const d = (a1 - a0) / m; for (let i = 0; i < m; i++) { const a = a0 + i * d, am = a + d / 2, px = horiz ? am : w, pz = horiz ? w : am, open = inR(px + n[0] * -0.03, pz + n[1] * -0.03, me), lo = open ? Math.min(y1, hAt(px + n[0] * -0.03, pz + n[1] * -0.03, me)) : y0 - 0.3; if (lo > y1 - 0.02) continue; const V = (u, y) => (horiz ? new Vector3(u, y, w) : new Vector3(w, y, u)); B.quad(V(a, lo), V(a + d, lo), V(a + d, y1), V(a, y1), c(), c(), c(), c(), new Vector3(n[0], 0, n[1])); } };
    side([0, 1], true, z0, x0, x1, Math.ceil((x1 - x0) / 0.15)); side([0, -1], true, z1, x0, x1, Math.ceil((x1 - x0) / 0.15)); side([1, 0], false, x0, z0, z1, Math.ceil((z1 - z0) / 0.15)); side([-1, 0], false, x1, z0, z1, Math.ceil((z1 - z0) / 0.15));
  });
}

export const build = standalone(lay, plan, 5521);
export { lay };

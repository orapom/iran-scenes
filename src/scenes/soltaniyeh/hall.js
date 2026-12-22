// The great hall under the dome, 25.6 m across: eight tall arched bays (iwans) in the walls' thickness, each in two
// storeys, a vaulted recess below and an open tribune behind a timber balustrade above; piers faced with star
// strapwork in turquoise and plaster; over them a plain plaster band (its painted writing is not modelled: no confirmed
// text), three tiers of small muqarnas cells turning the octagon into a circle, a ring, and the inside of the dome with
// eight windows at its foot. The north bay holds the way in, the south one a pierced screen and the way to the chapel.
import { Group, Mesh, LatheGeometry, Vector2, Matrix4 } from 'three';
import { AH, IW, ID, ABACK, ACORE, HT, T8, C8, DOOR, archPts, archRise, wall, slab, plate, faceM, at, box, deck, merge, worldUV, fromPos, domeAt, ring, rect } from './plan.js';
import { shared } from './shared.js';
import { BRICK_M } from './tex.js';
import { bars } from './scaffold.js';
import { Vector3 } from 'three';
import { rng } from '../../tex.js';

export const meta = {
  id: 'soltaniyeh/hall', name: { fa: 'تالار زیر گنبد', en: 'The hall under the dome' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 34.8, d: 39, h: 46.6 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 72000 },
};
export const PW = 1.7;               // half the way through to the chapel
const H1 = 20.5, H2 = 23.8, H3 = 28.0, H4 = 29.6, SPR = 14.9, SL = 4.6, RD = 12.75, UP = ACORE - 0.35;

// a barrel of the pointed profile between two depths (out from the middle) on a face
function barrel(M, prof, z0, z1) { const pos = []; for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; pos.push(a.x, a.y, z0, b.x, b.y, z0, b.x, b.y, z1, a.x, a.y, z0, b.x, b.y, z1, a.x, a.y, z1); } return fromPos(pos).applyMatrix4(M); }

export function build(ctx) {
  const S = shared(ctx), brick = [], pl = [], star = [], latt = [], wood = [], lintel = [], I = new Matrix4();
  const sw = 2 * AH * T8, low = archPts(0, SL, IW, 0.32, 14), high = archPts(0, SPR, IW, 0.32, 14);
  void I;
  for (let k = 0; k < 8; k++) {
    // F0: x along the wall, z out from the middle (away from the hall), seen from inside
    const F0 = faceM(k, 0), M = (z) => F0.clone().multiply(new Matrix4().makeTranslation(0, 0, z));
    // the bay's front: one tall opening; the wall is 0.5 m thick here, its reveals the bay's own sides
    brick.push(slab(sw, 0, H1, 0.0001, [archPts(0, SPR, IW, 0.32, 14, 0.001)]).applyMatrix4(M(AH)));
    for (const s of [-1, 1]) {
      brick.push(box(0.04, HT, ID, at(F0, s * (IW + 0.02), HT / 2, AH + ID / 2)), box(0.04, SPR - HT, UP - AH, at(F0, s * (IW + 0.02), (HT + SPR) / 2, (AH + UP) / 2)));
      star.push(box(0.95, 14.2, 0.05, at(F0, s * (IW + 0.82), 4.1 + 7.1, AH - 0.03)));
      for (const q of [-1, 1]) brick.push(box(0.12, 14.3, 0.12, at(F0, s * (IW + 0.82) + q * 0.53, 4.1 + 7.1, AH - 0.05)));
      brick.push(box(1.5, 0.12, 0.14, at(F0, s * (IW + 0.82), 4.0, AH - 0.05)), box(1.5, 0.12, 0.14, at(F0, s * (IW + 0.82), 18.4, AH - 0.05)));
    }
    // the engaged shaft in the corner
    { const t = (k + 0.5) * Math.PI / 4, R = AH / C8 - 0.05, m = new Matrix4().makeRotationY(t).multiply(new Matrix4().makeTranslation(0, 0, R)); brick.push(box(0.42, H1, 0.42, at(m, 0, H1 / 2, 0).multiply(new Matrix4().makeRotationY(Math.PI / 4)))); }
    // the frame round the arch, moulded in two steps
    for (const [o, w, d] of [[0.1, 0.16, 0.12], [0.36, 0.08, 0.08]]) { const a = archPts(0, SPR, IW + o, 0.32, 14, 0.02), b = archPts(0, SPR, IW + o + w, 0.32, 14, 0.02); pl.push(plate([...b, ...a.slice().reverse()].map((v) => new Vector2(v.x, v.y)), null, d).applyMatrix4(M(AH - d))); }
    // ---- the lower recess: back wall, vault, and the wall over its arch up to the tribune's floor
    const door = k === 0 ? [rect(-DOOR.w, 0.001, DOOR.w, DOOR.h)] : k === 4 ? [archPts(0, 3.0, PW, 0.3, 10, 0.001)] : [];
    brick.push(wall(-IW, IW, 0, HT, 0.02, door).applyMatrix4(M(ABACK)));
    pl.push(barrel(F0, low, AH + 0.35, ABACK));
    brick.push(wall(-IW, IW, 0, HT, 0.02, [archPts(0, SL, IW - 0.001, 0.32, 14, 0.001)]).applyMatrix4(M(AH + 0.36)));
    { const a = archPts(0, SL, IW - 0.02, 0.32, 14), b = archPts(0, SL, IW - 0.24, 0.32, 14); pl.push(plate([...a, ...b.slice().reverse()].map((v) => new Vector2(v.x, v.y)), null, 0.1).applyMatrix4(M(AH + 0.28))); }
    pl.push(box(2 * IW, 0.3, 0.5, at(F0, 0, HT - 0.16, AH + 0.2)));
    // on the back wall: a blind arch or a small lit window between two niches
    if (k !== 0 && k !== 4) for (const [x, h, w] of [[0, 3.6, 1.1], [-2.5, 2.4, 0.5], [2.5, 2.4, 0.5]]) { const a = archPts(x, h, w, 0.3, 8, 1.0), b = archPts(x, h, w + 0.14, 0.3, 8, 0.86); pl.push(plate([...b, ...a.slice().reverse()].map((v) => new Vector2(v.x, v.y)), null, 0.09).applyMatrix4(M(ABACK - 0.1))); if (!x) latt.push(plate(archPts(x, h, w, 0.3, 8, 1.0), null, 0.01).applyMatrix4(M(ABACK - 0.06))); }
    // the pierced screen over the way to the chapel
    if (k === 4) { latt.push(plate(archPts(0, 5.2, 2.5, 0.3, 12, 5.4 - 1.0), [], 0.01).applyMatrix4(M(ABACK - 0.35))); for (const y of [4.45, 6.0]) wood.push(box(5.0, 0.16, 0.1, at(F0, 0, y, ABACK - 0.35))); for (const x of [-2.5, -1.75, 1.75, 2.5]) wood.push(box(0.16, x * x > 4 ? 5.4 : 4.5, 0.1, at(F0, x, x * x > 4 ? 2.7 : 2.25, ABACK - 0.35))); for (const s of [-1, 1]) latt.push(wall(s < 0 ? -2.5 : 1.75, s < 0 ? -1.75 : 2.5, 0.1, 4.4, 0.01).applyMatrix4(M(ABACK - 0.35))); }
    // ---- the tribune: floor, vault, back wall with an arched opening into the room behind, the balustrade
    lintel.push(box(2 * IW, 0.24, UP - AH, at(F0, 0, HT - 0.1, (AH + UP) / 2)), box(2 * IW, 0.24, ABACK - UP, at(F0, 0, HT - 0.1, (UP + ABACK) / 2)));
    pl.push(barrel(F0, high, AH, UP));
    pl.push(wall(-IW, IW, HT, SPR + archRise(IW), 0.02, [archPts(0, 13.3, 2.1, 0.3, 12, HT + 0.02)]).applyMatrix4(M(UP)));
    pl.push(barrel(F0, archPts(0, 13.3, 2.1, 0.3, 12, HT + 0.02), UP, ABACK), wall(-2.1, 2.1, HT, 16.6, 0.02).applyMatrix4(M(ABACK)));
    latt.push(plate(archPts(0, 12.6, 0.75, 0.3, 8, 11.2), null, 0.01).applyMatrix4(M(ABACK - 0.05)));
    { const a = archPts(0, 13.3, 2.1, 0.3, 12), b = archPts(0, 13.3, 2.36, 0.3, 12); pl.push(plate([...b, ...a.slice().reverse()].map((v) => new Vector2(v.x, v.y)), null, 0.08).applyMatrix4(M(UP - 0.08))); }
    latt.push(wall(-IW, IW, HT + 0.42, HT + 1.25, 0.01).applyMatrix4(M(AH + 0.12)));
    pl.push(box(2 * IW, 0.4, 0.3, at(F0, 0, HT + 0.22, AH + 0.16)));
    for (const y of [0.45, 1.28]) wood.push(box(2 * IW, 0.09, 0.12, at(F0, 0, HT + y, AH + 0.12)));
    for (let i = 0; i <= 5; i++) wood.push(box(0.09, 0.85, 0.11, at(F0, -IW + 0.05 + i * (2 * IW - 0.1) / 5, HT + 0.86, AH + 0.12)));
    // bosses in the spandrels
    for (const s of [-1, 1]) pl.push(plate(Array.from({ length: 16 }, (_, i) => new Vector2(s * 3.1 + Math.cos(i / 16 * 6.2832) * 0.34 * (i % 2 ? 0.86 : 1), 19.4 + Math.sin(i / 16 * 6.2832) * 0.34 * (i % 2 ? 0.86 : 1))), null, 0.08).applyMatrix4(M(AH - 0.08)));
  }
  // ---- the plain band between two mouldings, the muqarnas, the ring
  const O = (r, a) => { const t = a - Math.floor(a / (Math.PI / 4) + 0.5) * Math.PI / 4; return r / Math.cos(t); };   // the octagon's radius at an angle
  const loft = (fn, na, rows) => { const pos = []; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < na; i++) { const a0 = i / na * Math.PI * 2, a1 = (i + 1) / na * Math.PI * 2, P = (a, j2) => { const [r, y] = fn(a, rows[j2]); return [Math.sin(a) * r, y, Math.cos(a) * r]; }; const A = P(a0, j), B = P(a1, j), C = P(a1, j + 1), D = P(a0, j + 1); pos.push(...A, ...C, ...B, ...A, ...D, ...C); } return fromPos(pos); };
  pl.push(loft((a, y) => [O(AH, a), y], 64, [H1, H2]));
  for (const y of [H1, H2]) pl.push(loft((a, u) => [O(AH, a) - 0.16 * Math.sin(u * Math.PI), y - 0.16 + 0.32 * u], 64, [0, 0.25, 0.5, 0.75, 1]));
  { const TI = 4, NA = 48;
    for (let t = 0; t < TI; t++) {
      const y0 = H2 + (H3 - H2) * t / TI, y1 = H2 + (H3 - H2) * (t + 1) / TI, off = t % 2 ? 0.5 : 0;
      const rad = (a, f) => { const m = (t + f) / TI, base = O(AH, a) * (1 - m) + (RD - 0.05) * m; return base; };
      pl.push(loft((a, v) => { const u = Math.abs(((a / (Math.PI * 2) * NA + off) % 1) - 0.5) * 2, arch = 1 - 0.8 * Math.pow(u, 2.2), hollow = v < arch ? Math.sqrt(Math.max(0, 1 - (v / arch) ** 2)) * 0.34 * (1 - u * 0.6) : 0; return [rad(a, v) - 0.3 * v + hollow, y0 + (y1 - y0) * v]; }, NA * 8, [0, 0.2, 0.4, 0.6, 0.75, 0.88, 1]));
      pl.push(loft((a, v) => [rad(a, 1) - 0.3 + 0.32 * v, y1], NA * 2, [0, 1]));
    } }
  pl.push(loft((a, y) => [RD, y], 96, [H3, H4]));
  for (const y of [H3 + 0.1, H4 - 0.1]) pl.push(loft((a, u) => [RD - 0.12 * Math.sin(u * Math.PI), y - 0.1 + 0.2 * u], 96, [0, 0.33, 0.66, 1]));
  // the dome's inside
  { const p = [new Vector2(RD, H4)]; for (let i = 0; i <= 44; i++) { const [x, y] = domeAt(i / 44, RD, 31.2, 15.2); p.push(new Vector2(Math.max(0.001, x), y)); } pl.push(new LatheGeometry(p, 96)); }
  for (let k = 0; k < 8; k++) { const M = faceM(k, RD - 0.2); latt.push(box(1.5, 2.5, 0.02, at(M, 0, 30.6, 0))); for (const s of [-1, 1]) wood.push(box(0.12, 2.7, 0.2, at(M, s * 0.8, 30.6, 0))); wood.push(box(1.7, 0.12, 0.2, at(M, 0, 31.9, 0)), box(1.7, 0.12, 0.2, at(M, 0, 29.3, 0))); }
  // glazing: bright by day behind the lattices
  const glow = []; for (let k = 0; k < 8; k++) { const F0 = faceM(k, 0); glow.push(box(1.5, 2.5, 0.01, at(F0, 0, 30.6, RD - 0.14)), plate(archPts(0, 12.6, 0.75, 0.3, 8, 11.2), null, 0.01).applyMatrix4(at(F0, 0, 0, ABACK - 0.03))); }

  const G = new Group(); G.name = meta.id;
  const add = (l, mat, uv) => { const g = merge(l); if (uv) worldUV(g, uv); const m = new Mesh(g, mat); G.add(m); return m; };
  add(brick, S.mat.hall, 1 / BRICK_M); add([...pl, ...lintel], S.mat.hallPlaster); add(star, S.mat.star, 1); add(latt, S.mat.lattice, 1 / 0.42); add(wood, S.mat.hallWood);
  const gm = S.mat.glow; add(glow, gm);
  // ---- the floor: the octagon, the bays, the way in
  const fl = [deck(Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [Math.sin(t) * AH / C8, Math.cos(t) * AH / C8]; }), 0.05)];
  for (let k = 0; k < 8; k++) fl.push(deck([[-IW, AH - 0.01], [IW, AH - 0.01], [IW, ABACK], [-IW, ABACK]], 0.05).applyMatrix4(faceM(k, 0)));
  fl.push(deck([[-DOOR.w - 0.05, ABACK - 0.01], [DOOR.w + 0.05, ABACK - 0.01], [DOOR.w + 0.05, 21.6], [-DOOR.w - 0.05, 21.6]], 0.05));
  const floor = new Mesh(worldUV(merge(fl), 1 / S.PAVE_M), S.mat.hallFloor); G.add(floor);
  const tr = []; for (let k = 0; k < 8; k++) tr.push(deck([[-IW, AH + 0.02], [IW, AH + 0.02], [IW, ABACK - 0.02], [-IW, ABACK - 0.02]], HT + 0.03).applyMatrix4(faceM(k, 0)));
  const trib = new Mesh(worldUV(merge(tr), 1 / S.PAVE_M), S.mat.hallFloor); G.add(trib);
  // ---- the steel scaffold that has filled the hall for decades: standards 2.6 m apart with ledgers and braces, planks
  { const r = rng(515), L = [], V = (x, y, z) => new Vector3(x, y, z), add2 = (a, b, w = 0.05) => L.push([a, b, w]), st = 2.6, top = 27, N = 4, posts = [];
    const has = (i, j) => { const q = Math.hypot(i * st, j * st); return q < 11.4 && !(Math.abs(i) < 1 && Math.abs(j) > 1) && q > 2; };
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) if (has(i, j)) {
      const x = i * st, z = j * st; posts.push([x, z]); add2(V(x, 0.05, z), V(x, top, z), 0.06);
      for (let y = 2.4; y < top; y += 2.2) {
        if (has(i + 1, j)) { add2(V(x, y, z), V(x + st, y, z), 0.045); if (r() < 0.3) add2(V(x, y, z), V(x + st, y + 2.2, z), 0.04); }
        if (has(i, j + 1)) { add2(V(x, y, z), V(x, y, z + st), 0.045); if (r() < 0.3) add2(V(x, y + 2.2, z), V(x, y, z + st), 0.04); }
        if (y > 9 && r() < 0.16 && has(i + 1, j)) L.push([V(x, y + 0.06, z + 0.4), V(x + st, y + 0.06, z + 0.4), 0.8, 0.05]);
      }
    }
    G.add(bars(L, S.mat.steel)); G.userData.posts = posts; }
  void ring;
  G.userData.floor = floor; G.userData.tribune = trib;
  return G;
}

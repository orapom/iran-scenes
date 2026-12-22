// The service corridor west of the north alcove and the lift lobby at its end, the way the museum leads its visitors upstairs: cream walls over a white panelled dado, a
// floor of rose and pale marble laid in diamonds between bands, brass wall lights and a crystal lamp, the glass door into the office; beyond the end door a plain white
// lobby with a floor of marble slabs, a mahogany console under the high window, the lift, and the foot of a marble stair behind a chain (white-palace-189, 248, 277, 291-293).
// Placed by two video frames (4-6 px rms, NOTES.md). The stair is shown as far as it was filmed: its upper flight was never seen from below, so it ends at a wall. The museum's signs, ropes and extinguisher are left out.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv, mk } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { COR as R, LOB as L, DOORS, GLASSDOOR as GD, OFFICE } from './plan.js';
import { sides, shift, wall, dado, casing, leaves, ceiling, free } from './room-shell.js';
import { bench, meshes, meshSteps, put, shade } from './props/kit.js';
import { smallChandelier, candle } from './props/chandelier.js';
import { smooth } from './props/kit.js';
import { LOBBY_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-service-corridor', name: { fa: 'راهروی خدمات و سرسرای آسانسور کاخ سفید', en: 'White Palace: service corridor and lift lobby' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 14.6, d: 2.1, h: 4.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (189, 248, 277, 291, 292, 293)'], budget: { tris: 40000 },
};
const ZM = (R.z0 + R.z1) / 2, SY = 2.0, SCN = [-9.35, -13.4], LP = [-12.9, 2.95, ZM], LL = [-18.2, L.ceil - 0.06, (L.z0 + L.z1) / 2], WZ = -15.6;
let E1 = null, E2 = null;
export const env = () => E1 ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf6e8cc, ambK: 0.36, dayAmb: 0.05, wall: 0xcdb98c, lamps: [...SCN.map((x) => [x, SY + 0.2, R.z0 + 0.32, 1.5]), [LP[0], LP[1] + 0.05, LP[2], 1.6], [DOORS.corridor.a + 0.4, 2.4, ZM, 1.6]], days: [[L.x1 + 0.2, 1.8, ZM, 3.2]] });
const envL = () => E2 ||= roomEnv({ box: [L.x0, 0, L.z0, L.x1, L.ceil, L.z1], amb: 0xe4ecf2, ambK: 0.34, dayAmb: 0.10, wall: 0xc4ccd0, lamps: [[LL[0], LL[1] - 0.25, LL[2], 3.4]], days: [[L.x0 + 0.5, 2.9, WZ, 6]] });
export const halos = () => [...SCN.map((x) => [x, SY + 0.2, R.z0 + 0.24, 1.3]), [LP[0], LP[1] + 0.1, LP[2], 1.0], [LL[0], LL[1] - 0.05, LL[2], 0.9]];
const CREAM = 0xd6c9ad, WH = { col: 0xddd7c6, line: null, deep: 0xcbc3ac, fill: 0xd6cdb6 }, WLL = 0xd8d4ca;
// a brass wall light of five candles in two tiers (white-palace-111, 248)
function bracket5(B) { const G = B.gilt; G.paint(0x8a6a34).lathe(0, 0.02, [[0, -0.16], [0.03, -0.1], [0.045, 0], [0.03, 0.09], [0, 0.17]], 12); G.tube([[0, 0, 0], [0, 0, 0.12]], 0.013, 7); G.lathe(0, 0.13, [[0, -0.12], [0.02, -0.08], [0.012, -0.02], [0.024, 0.03], [0.012, 0.1], [0, 0.14]], 10); for (const [t, r, y] of [[-1.25, 0.25, 0], [-0.42, 0.29, 0], [0.42, 0.29, 0], [1.25, 0.25, 0], [0, 0.13, 0.15]]) { const x = Math.sin(t), z = Math.cos(t); G.tube(...smooth([[0, y - 0.04, 0.13], [x * r * 0.45, y - 0.13, 0.13 + z * r * 0.3], [x * r * 0.9, y - 0.09, 0.13 + z * r * 0.6], [x * r, y, 0.13 + z * r * 0.66]], [0.009, 0.009, 0.008, 0.009], 4), 7); candle(B, x * r, y, 0.13 + z * r * 0.66, 0.12); } }
// the mahogany console under the lobby's window: a panelled back with a black grille, a sloping top over a panelled front
function console_(B) { const W = B.wood, F = (u, v, d) => [u, v, d], a = 0.97, h = 1.84; shade(B, 1.0, 0.7, 0.9, 0.024); W.paint(0x33160d); W.box(-a, 0, 0, a, 0.8, 0.52); W.box(-a - 0.02, 0.8, 0, a + 0.02, 0.86, 0.6); W.box(-a, 0.86, 0, a, h, 0.2); W.box(-a - 0.03, h, 0, a + 0.03, h + 0.05, 0.25); W.paint(0x3c1a10); for (let i = 0; i < 4; i++) { const u = -a + 0.02 + i * 0.4825; W.slab(F, u + 0.02, u + 0.46, 0.08, 0.74, 0.52, 0.535); } for (const [u0, u1, v0, v1] of [[-a + 0.03, -0.4, 1.42, 1.78], [0.4, a - 0.03, 1.42, 1.78], [-a + 0.03, -0.27, 0.92, 1.36], [-0.24, 0.24, 0.92, 1.36], [0.27, a - 0.03, 0.92, 1.36]]) { W.slab(F, u0, u1, v0, v1, 0.2, 0.215); W.slab(F, u0 + 0.05, u1 - 0.05, v0 + 0.05, v1 - 0.05, 0.215, 0.225); } B.leather.paint(0x101214).slab(F, -0.37, 0.37, 1.42, 1.78, 0.2, 0.22); B.paint.paint(0x9a9c9a); for (const [u0, u1, v0, v1] of [[-0.37, 0.37, 1.77, 1.78], [-0.37, 0.37, 1.42, 1.43], [-0.37, -0.36, 1.42, 1.78], [0.36, 0.37, 1.42, 1.78]]) B.paint.slab(F, u0, u1, v0, v1, 0.22, 0.228); }
export function* steps() {
  yield* paints();
  const M = surfaces(env()), N = surfaces(envL()), g = new Group(); g.name = 'service-corridor';
  { // ---- the corridor
    const s = new Room(), l = new Room(), f = new Room(), o = new Room(), B = bench(), W = sides(R), I = DOORS.corridor, E = DOORS.lobby, h = (sd, D) => ({ u0: sd.U(D.c) - D.w / 2, u1: sd.U(D.c) + D.w / 2, h: D.h });
    const H = { N: [h(W.N, GD)], S: [], E: [h(W.E, I)], W: [h(W.W, E)] }; for (const k of ['N', 'S', 'E', 'W']) { yield; yield; wall(s, CREAM, W[k], 0, R.ceil, H[k]); yield; dado(s, l, W[k], H[k], 0.92, WH, 0.95); s.paint(WH.col); for (const [p, q] of free(W[k], H[k], 0.13)) { yield; yield; s.slab(W[k].at, p, q, 0.90, 0.945, 0, 0.065); yield; s.slab(W[k].at, p, q, 0.80, 0.83, 0, 0.034); } }
    // the low rose-brown marble skirting, and the piers that stand forward half way along (248, 291)
    for (const [z, k] of [[R.z0, 1], [R.z1, -1]]) { yield; const at = k > 0 ? W.N.at : W.S.at, U = k > 0 ? W.N.U : W.S.U, x0 = -12.9, x1 = -12.35, a = Math.min(U(x0), U(x1)), b = Math.max(U(x0), U(x1)); yield; if (k < 0) { s.paint(CREAM).slab(at, a, b, 0, R.ceil, 0, 0.13); s.paint(WH.col).slab(at, a - 0.02, b + 0.02, 0.85, 0.92, 0.1, 0.18); } f.paint(0x7a4a34); for (const [p, q] of k > 0 ? [[U(R.x0), U(GD.c) - GD.w / 2 - 0.15], [U(GD.c) + GD.w / 2 + 0.15, U(R.x1)]] : [[-W.S.h, W.S.h]]) { yield; f.slab(at, Math.min(p, q), Math.max(p, q), 0, 0.13, 0.03, 0.05); } yield; if (k < 0) f.slab(at, a - 0.02, b + 0.02, 0, 0.13, 0.13, 0.15); }
    yield; casing(s, l, shift(W.E.at, W.E.U(I.c)), I.w, I.h, { T: I.a - I.b, st: { ...WH, deep: 0xb4bcae } });
    yield; casing(s, l, shift(W.W.at, W.W.U(E.c)), E.w, E.h, { T: E.a - E.b, st: WH, cw: 0.1 }); yield; leaves(s, l, W.W, W.W.U(E.c), E.w, E.h, { ang: 1.45, back: 0.02, st: WH });
    // the glass door: a steel rail, two frameless leaves, ring handles
    const ga = shift(W.N.at, W.N.U(GD.c)), a = GD.w / 2; yield; casing(s, l, ga, GD.w, GD.h, { T: R.z0 - OFFICE.z1, st: WH, cw: 0.09 }); for (const k of [-1, 1]) { yield; B.glass.paint(0xffffff).pane(ga, Math.min(k * 0.004, k * a), Math.max(k * 0.004, k * a), 0.01, GD.h - 0.05, -0.05); } yield; B.gilt.paint(0xb4b8ba).slab(ga, -a, a, GD.h - 0.06, GD.h, -0.08, -0.02); for (const k of [-1, 1]) for (const v of [0.05, GD.h - 0.1]) { yield; B.gilt.slab(ga, k * a - (k > 0 ? 0.12 : 0), k * a + (k > 0 ? 0 : 0.12), v, v + 0.05, -0.065, -0.035); } for (const k of [-1, 1]) { yield; B.gilt.tube(Array.from({ length: 17 }, (_, i) => { const t = i * 0.3927; return ga(k * 0.1 + Math.cos(t) * 0.075, 1.02 + Math.sin(t) * 0.14, -0.005); }), 0.011, 7); }
    yield; ceiling(s, o, R, 0, 0xddd2b8); yield; f.paint(0xffffff).quad([R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, 0, R.z0], [R.x0, 0, R.z0], [[R.x0, R.z1 - ZM], [R.x1, R.z1 - ZM], [R.x1, R.z0 - ZM], [R.x0, R.z0 - ZM]]); yield; f.quad([I.b, 0.002, I.c + I.w / 2], [I.a, 0.002, I.c + I.w / 2], [I.a, 0.002, I.c - I.w / 2], [I.b, 0.002, I.c - I.w / 2], [[I.b, 0.68], [I.a, 0.68], [I.a, 0.6], [I.b, 0.6]]);
    for (const x of SCN) { yield; put(B, x, SY, R.z0, 0, bracket5); } yield; put(B, ...LP, 0, (Q) => smallChandelier(Q, R.ceil - LP[1], 8, 0.2));
    // pale squares set on the corner between rose ones, a pale band and a rose fillet along the walls
    yield; M.diamond = mk(env(), `float e = 0.825 - abs(p.y), fil = step(0.17, e) * step(e, 0.27), inn = step(0.27, e); vec2 d = vec2(p.x + p.y, p.x - p.y) / 0.335, i = floor(d), r = abs(fract(d) - 0.5); float w = fwidth(d.x) + fwidth(d.y), od = mod(i.x + i.y, 2.0), jn = inn * smoothstep(0.49 - w, 0.5, max(r.x, r.y)) * min(1.0, 0.03 / w);
  vec2 bi = inn > 0.5 ? i : vec2(floor(p.x / 0.62), sign(p.y) * 3.0); float id = h11(bi), v = texture2D(uN, p * 0.35 + id * 5.0).g, vv = texture2D(uN, p * 1.3 + id * 9.0).b, vk = 1.0 - smoothstep(0.0, 0.06, abs(v - 0.5)); float rose = max(fil, inn * od);
  vec3 pale = mix(vec3(0.50, 0.52, 0.41), vec3(0.70, 0.68, 0.56), smoothstep(0.35, 0.65, v)) * (0.9 + 0.2 * vv), red = mix(vec3(0.24, 0.12, 0.085), vec3(0.38, 0.215, 0.155), smoothstep(0.35, 0.65, vv)); red = mix(red, vec3(0.50, 0.38, 0.30), vk * 0.3); c *= mix(pale, red, rose) * 0.58 * (0.86 + 0.24 * id) * (1.0 - 0.4 * jn); ks = 2.4; gl = 150.0; mir = 1.0;`, { spec: true });
    yield; g.add(s.mesh(M.paint, 'corridor-walls')); yield; g.add(l.mesh(M.gilt, 'corridor-lines')); yield; g.add(f.mesh(M.diamond, 'corridor-floor')); g.add(...(yield* meshSteps(B, M, 'corridor'))); }
  { // ---- the lobby
    const s = new Room(), f = new Room(), o = new Room(), B = bench(), W = sides(L), E = DOORS.lobby, [s0, s1] = L.stair, uE = W.E.U(E.c), F = (u, v, d) => W.N.at(u, v, d), u0 = W.N.U(s0), u1 = W.N.U(s1), w0 = W.W.U(WZ);
    yield; wall(s, WLL, W.E, 0, L.ceil, [{ u0: uE - E.w / 2, u1: uE + E.w / 2, h: E.h }]); yield; wall(s, WLL, W.S, 0, L.ceil); yield; wall(s, WLL, W.N, 0, L.ceil, [{ u0, u1, h: L.ceil }]); yield; wall(s, WLL, W.W, 0, L.ceil);
    s.paint(0xc6c2b4); for (const k of ['S', 'N']) { yield; s.slab(W[k].at, -W[k].h, k === 'N' ? u0 : W[k].h, L.ceil - 0.06, L.ceil, 0, 0.05); } yield; casing(s, new Room(), shift(W.E.at, uE), E.w, E.h, { T: 0, st: WH, cw: 0.1 });
    // the window over the console: two white casements, the daylight behind the folding grille
    const at = shift(W.W.at, w0); B.glow.wash = 2.4; yield; B.glow.paint(0xffffff).pane(at, -0.68, 0.68, 1.6, 3.55, 0.02); s.paint(0xd6d4ca); for (const [a, b, c, d] of [[-0.82, -0.66, 0.85, 3.7], [0.66, 0.82, 0.85, 3.7], [-0.07, 0.07, 0.85, 3.6], [-0.82, 0.82, 3.53, 3.72], [-0.66, 0.66, 2.62, 2.7]]) { yield; s.slab(at, a, b, c, d, 0, 0.07); } B.leather.paint(0x54565a); for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { yield; const u = -0.62 + i * 0.155; yield; if (Math.abs(u) > 0.62) continue; yield; B.leather.tube([at(u - k * 0.07, 2.72, 0.035), at(u + k * 0.07, 3.12, 0.035), at(u - k * 0.07, 3.52, 0.035)], 0.003, 4); }
    // the lift: a grey steel door with a slit of glass in a white frame
    const la = shift(W.N.at, W.N.U(-19.6)); s.paint(0xe0e2de); for (const k of [-1, 1]) { yield; s.slab(la, Math.min(k * 0.45, k * 0.56), Math.max(k * 0.45, k * 0.56), 0, 2.32, 0, 0.09); } yield; s.slab(la, -0.56, 0.56, 2.2, 2.32, 0, 0.09); yield; s.paint(0xb9bfbe).slab(la, -0.45, 0.45, 0.01, 2.2, 0, 0.02); B.lampshade.wash = 0.5; yield; B.lampshade.paint(0xc79a5c).slab(la, 0.1, 0.2, 1.0, 1.9, 0.02, 0.026); yield; B.gilt.paint(0x9a9c9c).slab(la, -0.4, -0.37, 0.95, 1.2, 0.02, 0.06); yield; B.gilt.slab(la, -0.54, -0.49, 1.1, 1.3, 0.09, 0.1);
    // the foot of the marble stair going up behind the north wall, a chain before it
    const T = 0.29, Rr = 0.172, D = (k) => k * T, n = 7; for (let k = 0; k < n; k++) { yield; yield; f.paint(0xf2f2ee).quad(F(u0, k * Rr, -D(k)), F(u1, k * Rr, -D(k)), F(u1, (k + 1) * Rr, -D(k)), F(u0, (k + 1) * Rr, -D(k)), [[u0, k], [u1, k], [u1, k + 0.17], [u0, k + 0.17]]); yield; f.paint(0xffffff).slab(F, u0, u1, (k + 1) * Rr - 0.03, (k + 1) * Rr, -D(k + 1), -D(k) + 0.03); }
    s.paint(WLL); const b = -D(n), y = L.ceil; yield; s.quad(F(u0, 0, 0), F(u0, 0, b), F(u0, y, b), F(u0, y, 0)); yield; s.quad(F(u1, 0, b), F(u1, 0, 0), F(u1, y, 0), F(u1, y, b)); yield; s.pane((u, v, d) => F(u, v, d + b), u0, u1, 0, y, 0); yield; s.quad(F(u0, y, 0), F(u0, y, b), F(u1, y, b), F(u1, y, 0)); B.shade.wash = 0.7;
    const ch = B.gilt; ch.paint(0x9c9e9e); for (let i = 0; i < 26; i++) { yield; const p = (t) => F(u0 + 0.03 + (u1 - u0 - 0.06) * t, 0.86 - 0.22 * Math.sin(t * 3.1416), 0.03); yield; ch.tube([p(i / 26 + 0.004), p((i + 1) / 26 - 0.004)], i % 2 ? 0.006 : 0.009, 5); }
    yield; s.paint(0xc9cdce).quad([L.x0, L.ceil, L.z0], [L.x1, L.ceil, L.z0], [L.x1, L.ceil, L.z1], [L.x0, L.ceil, L.z1]); yield; f.paint(0xffffff).quad([L.x0, 0, L.z1], [L.x1, 0, L.z1], [L.x1, 0, L.z0], [L.x0, 0, L.z0], [[L.x0, L.z1], [L.x1, L.z1], [L.x1, L.z0], [L.x0, L.z0]]); yield; f.quad([E.b, 0.002, E.c + E.w / 2], [E.a, 0.002, E.c + E.w / 2], [E.a, 0.002, E.c - E.w / 2], [E.b, 0.002, E.c - E.w / 2]);
    B.lampshade.wash = 1; B.lampshade.paint(0xf4f8ff); yield; put(B, LL[0], L.ceil, LL[2], 0, (Q) => Q.lampshade.lathe(0, 0, [[0, -0.09], [0.1, -0.075], [0.16, -0.035], [0.17, 0]], 20));
    for (const [, x, z, t] of LOBBY_PIECES) { yield; put(B, x + 0.02, 0, z, t, console_); }
    yield; N.slabs = mk(envL(), `vec2 b = blocks(p, vec2(0.62, 0.40), 0.005, 0.2), q = p + b.x * 11.0; float v = texture2D(uN, q * vec2(0.20, 0.33)).g, w1 = texture2D(uN, q * 0.8 + v).b, vk = 1.0 - smoothstep(0.0, 0.05, abs(v - 0.5)); vec3 y = mix(vec3(0.44, 0.47, 0.45), vec3(0.68, 0.69, 0.65), smoothstep(0.32, 0.66, v * 0.5 + w1 * 0.5)); y = mix(y, vec3(0.42, 0.26, 0.20), smoothstep(0.80, 0.93, b.x) * 0.6 * smoothstep(0.4, 0.6, w1) + vk * 0.12); c *= y * (0.86 + 0.2 * b.x) * (1.0 - 0.45 * b.y); ks = 0.9; gl = 110.0; mir = 0.6;`, { spec: true });
    yield; g.add(s.mesh(N.paint, 'lobby-walls')); yield; g.add(f.mesh(N.slabs, 'lobby-floor')); g.add(...(yield* meshSteps(B, N, 'lobby'))); }
  return g;
}
export const room = () => whole(steps());
export function build() { return room(); }

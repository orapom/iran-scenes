// The Temple of Anahita: a square court 14 m a side sunk ~6 m into the ground, walled in dry-laid ashlar of pale
// limestone (courses ~0.45-0.55 m, blocks 0.6-1.9 m, fine joints, no mortar: b042, f104, f272). The walls are 3.2 m
// thick (the corridors run inside them, seen only through the doors); their tops stand at a level shoulder ~7.2 m over
// the court floor, broken in places, and the SW wall rises in the middle in a stepped gable, eight courses over the
// shoulder (f272, f340, b078 inside; b009, b044, f188, f203, f244 outside; no photo shows a second gable). Its court
// face is whole; outside, its SE half has lost its facing down to the rubble core, the worn bull capital on top (b009).
// A door centred in each side of the court, framed by monolithic jambs under a lintel and a moulded cornice (sculta);
// a low bench round the wall foot and a raised band of paving round the court's field (f104, b088). Outside, the
// walls stand ~3.8 m over a walk round them (f244's visitor) in a pit whose sides rise to the field (site.js); an open
// stair trench along the SE wall goes down to a door into the corridors (f038, f111). Turned with the palace grid.
// Frame: the court floor's centre is the origin; x towards the NE wall, z towards the SE wall.
// The temple is ~530 m from the camera and below the shadow map's reach, so the sun's shadow in the court is baked
// into the vertex colours (sunShade).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, Matrix4, Vector3, MeshStandardMaterial, Color } from 'three';
import { ANAHITA, GRID, TPIT, groundY } from './site.js';
import { loadTempleSculta, scultaGeometry } from './sculta/load.js';

await loadTempleSculta();

const IN = 7, WT = 3.2, OUT = IN + WT, TER = TPIT.walk;
const DOOR = { w: 1.14, h: 2.5, y: 0.3, fw: 1.27, jw: 0.95, band: 2.47, top: 3.52 };   // opening, sill on the bench line, frame half width, cornice top over the sill
const BENCH = { d: 0.45, h: 0.3 }, BAND = 5.35;
// the sun (and by night the moon) in the temple's frame: SUN_DIR of the scene turned back by the grid angle
const LS = new Vector3(0.65, 0.301, 0.697).normalize();

function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const vn = (x, k) => { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

// ---- the courses: one set for the whole temple, so the gables' steps fall on the course lines
const R0 = mulberry(4471);
const COURSES = []; for (let y = 0; y < 13; ) { const h = 0.47 + (R0() - 0.5) * 0.1; COURSES.push([y, h]); y += h; }
let kSH = 0; for (let k = 0; k < COURSES.length; k++) if (Math.abs(COURSES[k][0] - 7.2) < Math.abs(COURSES[kSH][0] - 7.2)) kSH = k;
const SH = COURSES[kSH][0];
// the gable: six courses over the shoulder, each ~0.6 m in, the top ~4.4 m wide (b044, f203: ~6 steps outside;
// f272, b078, b066: a broad top with two stumps, 3-5 courses showing over the side walls from inside)
const GSTEPS = 5, GSTEP = 0.6, GW0 = 2.2 + (GSTEPS - 1) * GSTEP;
const gableTop = (u) => { let y = SH; for (let j = 0; j < GSTEPS; j++) if (Math.abs(u) <= GW0 - j * GSTEP) y = COURSES[kSH + j][0] + COURSES[kSH + j][1]; return y; };
const GTOP = gableTop(0);
// the shoulder, broken in places: slow dips of up to ~1.4 m, a course or two missing here and there (b024, f340)
const brokenTop = (u, k) => { const d = Math.max(0, vn(u * 0.22 + 3, k) - 0.58) * 4.2 + (vn(u * 1.3, k + 7) > 0.8 ? 0.5 : 0); return SH - d; };
// the SW gable's broken SE half: the facing gone down to the shoulder, the rubble core sloping from the top
// (b009: the mass stands ~1 m over the gable's top step just beside it, the capital's block lifted on its neck, then
// falls steeply to the shoulder)
const RPEAK = 1.05;
const rubbleTop = (u) => { const t = Math.min(1, Math.max(0, (u - 1.4) / 1.9)), rise = Math.max(0, 1 - Math.abs(u - RPEAK) / 1.0);
  return SH - 0.2 + (GTOP - SH + 0.2) * (1 - Math.pow(t, 1.3)) + 0.55 * rise * rise * (3 - 2 * rise) + (vn(u * 2.1, 9) - 0.5) * 0.4; };
// NW of the gable the outer face is broken down in the gable's own steps, a course per ~0.6 m, to three courses over
// the walk, and stays low to the W corner (b044, f203, f188, b009); the NW face's outer end rises back from there
const LOWK = COURSES.findIndex(([y0]) => y0 > TPIT.walk + 1.3);
const stepDown = (d) => COURSES[Math.max(LOWK, kSH - 1 - Math.floor(d / GSTEP))][0] + COURSES[Math.max(LOWK, kSH - 1 - Math.floor(d / GSTEP))][1];
// each wall's top along its own length (u runs along z for the NE/SW walls, along x for the NW/SE walls)
// (one gable, on the SW wall: no photo shows a second; its court face is whole (f272, b078), its outer face broken)
const WALLS = {
  ne: (u) => brokenTop(u, 1),
  swIn: (u) => (Math.abs(u) <= GW0 ? gableTop(u) : brokenTop(u, 2)),
  sw: (u) => (u > 0.3 && u < GW0 ? SH : Math.abs(u) <= GW0 ? gableTop(u) : u < -GW0 ? Math.min(brokenTop(u, 2), stepDown(-GW0 - u)) : brokenTop(u, 2)),
  se: (u) => brokenTop(u, 3),
  nw: (u) => brokenTop(u, 4),
  nwOut: (u) => Math.min(brokenTop(u, 4), u < -IN + 1 ? stepDown(Math.max(0, 3.6 - (u + IN + WT))) : 99),
};

// the top of the wall's core at a point: side 0-3 (ne sw se nw), u along it, across from the court's centre
const topAt = (side, u, across) => {
  if (side === 1 && u > 0.3 && u < GW0 + 0.3) return Math.max(SH, rubbleTop(u)) - 0.04;
  if (side === 1) return (across > IN + WT * 0.45 ? Math.min(WALLS.swIn(u), WALLS.sw(u)) : WALLS.swIn(u)) - 0.2;
  if (side === 3) return (across > IN + WT * 0.45 ? Math.min(WALLS.nw(u), WALLS.nwOut(u)) : WALLS.nw(u)) - 0.2;
  return WALLS[['ne', 'sw', 'se', 'nw'][side]](u) - 0.2;
};

// ---- the shade of the court's walls on its floor and on the opposite walls (points in the temple's frame)
function wallTopAt(x, z) {
  if (x >= IN - 0.01) return WALLS.ne(z); if (x <= -IN + 0.01) return WALLS.swIn(z);
  if (z >= IN - 0.01) return WALLS.se(x); return WALLS.nw(x);
}
function sunShade(p) {
  if (Math.abs(p.x) > IN + 0.05 || Math.abs(p.z) > IN + 0.05) return 1;
  // where the ray to the sun leaves the court's square
  const tx = LS.x > 0 ? (IN - p.x) / LS.x : (-IN - p.x) / LS.x, tz = LS.z > 0 ? (IN - p.z) / LS.z : (-IN - p.z) / LS.z;
  const t = Math.max(0, Math.min(tx, tz)); const x = p.x + LS.x * t, z = p.z + LS.z * t, y = p.y + LS.y * t;
  if (t < 0.02) return 1;
  return y < wallTopAt(x, z) - 0.05 ? 0.6 : 1;
}

// ---- geometry: non-indexed triangles with a colour and a normal per vertex (flat, or given: the pillowed faces)
const pos = [], col = [], nrm = [];
const T = new Vector3(), A = new Vector3(), Bv = new Vector3(), Cv = new Vector3();
function tri(a, b, c, ca, cb, cc, nExp, na, nb, nc) {
  A.subVectors(b, a); Bv.subVectors(c, a); Cv.crossVectors(A, Bv);
  if (Cv.dot(nExp) < 0) { let t = b; b = c; c = t; const s = cb; cb = cc; cc = s; t = nb; nb = nc; nc = t; Cv.negate(); }
  Cv.normalize();
  for (const [p, q, n] of [[a, ca, na], [b, cb, nb], [c, cc, nc]]) { pos.push(p.x, p.y, p.z); col.push(q[0], q[1], q[2]); const m = n || Cv; nrm.push(m.x, m.y, m.z); }
}
const quad = (a, b, c, d, ca, cb, cc, cd, n, na, nb, nc, nd) => { tri(a, b, c, ca, cb, cc, n, na, nb, nc); tri(a, c, d, ca, cc, cd, n, na, nc, nd); };

// a frame: O origin, U along, V up the face, N out of it
const frame = (O, U, V, N) => ({ O: new Vector3(...O), U: new Vector3(...U), V: new Vector3(...V), N: new Vector3(...N) });
const at = (F, u, v, n) => new Vector3().copy(F.O).addScaledVector(F.U, u).addScaledVector(F.V, v).addScaledVector(F.N, n);
const dirOf = (F, a, b, c) => new Vector3().addScaledVector(F.U, a).addScaledVector(F.V, b).addScaledVector(F.N, c);

// a dressed block, worn: its face a low pillow (a grid of 3-4 x 3 points bulging by o.rough's 1-4 cm, with small
// dents), the arrises rounded back by a chamfer ring shaded smooth into the face, chips at the corners; the back at -d.
// Colour c, darker at the rim and on its sides; o.shade(p) bakes the court's shadow, o.vgrad(p) streaks and patina
function block(F, u0, u1, v0, v1, d, pr, c, o = {}) {
  const r = o.rnd, rough = o.rough ?? 0.3, ch = (o.ch ?? 0.022) * (1 + rough * 0.9);
  const cs = [0, 1, 2, 3].map(() => ch * (0.6 + r() * 0.9) + (r() < (o.chip ?? 0.08) ? 0.025 + r() * 0.06 : 0));
  const cd = Math.min(Math.max(...cs) * 0.8 + 0.008 + rough * 0.012, d * 0.5), w = [0, 1, 2, 3].map(() => (r() - 0.5) * 0.006);
  const Lu = u1 - u0, Lv = v1 - v0, nu = Lu > 1.05 ? 4 : 3, nv = 3;
  const Bg = Math.min(0.002 + rough * 0.05 + r() * 0.012 * rough, Math.min(Lu, Lv) * 0.1);
  const sh = (p, k) => { const s = o.shade ? o.shade(p) : 1, t = (o.vgrad ? o.vgrad(p) : 1) * k * s; return s < 1 ? [c[0] * t * 1.04, c[1] * t, c[2] * t * 0.94] : [c[0] * t, c[1] * t, c[2] * t]; };
  // the face's corners (chamfered in by cs) and the rear ring (the full block outline, cd back)
  const fu = [u0 + cs[0], u1 - cs[1], u1 - cs[2], u0 + cs[3]], fv = [v0 + cs[0], v0 + cs[1], v1 - cs[2], v1 - cs[3]];
  const dent = r() < 0.25 ? [0.25 + r() * 0.5, 0.25 + r() * 0.5, 0.012 + r() * 0.025] : null;   // a worn hollow
  const G = [], GN = [], GC = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const s = i / (nu - 1), t = j / (nv - 1), edge = i === 0 || j === 0 || i === nu - 1 || j === nv - 1;
    const u = (fu[0] * (1 - s) + fu[1] * s) * (1 - t) + (fu[3] * (1 - s) + fu[2] * s) * t;
    const v = (fv[0] * (1 - s) + fv[1] * s) * (1 - t) + (fv[3] * (1 - s) + fv[2] * s) * t;
    const S = 2 * s - 1, Tt = 2 * t - 1, ps = 1 - S * S, pt = 1 - Tt * Tt;
    let n = pr + Bg * ps * pt + (edge ? w[(i > 0) + 2 * (j > 0)] : (r() - 0.5) * Bg * 0.5);
    if (dent && !edge) n -= dent[2] * Math.max(0, 1 - Math.hypot(s - dent[0], t - dent[1]) * 2.2);
    const du = -Bg * 4 * S * pt / Lu, dv = -Bg * 4 * Tt * ps / Lv;   // slope of the pillow
    G.push(at(F, u, v, n)); GN.push(dirOf(F, -du * 1.6, -dv * 1.6, 1).normalize());
    GC.push(1 + (r() - 0.5) * 0.07 - (edge ? 0.04 : 0));
  }
  const gi = (i, j) => j * nu + i;
  const fc = G.map((p, k) => sh(p, GC[k]));
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
    const a = gi(i, j), b = gi(i + 1, j), e = gi(i + 1, j + 1), f = gi(i, j + 1);
    quad(G[a], G[b], G[e], G[f], fc[a], fc[b], fc[e], fc[f], F.N, GN[a], GN[b], GN[e], GN[f]);
  }
  const Rn = pr - cd, RC = [at(F, u0, v0, Rn), at(F, u1, v0, Rn), at(F, u1, v1, Rn), at(F, u0, v1, Rn)];
  // the chamfer ring, edge by edge: [face edge indices], rear corners, outward side
  const edges = [
    [[...Array(nu).keys()].map((i) => gi(i, 0)), 0, 1, dirOf(F, 0, -1, 0)],
    [[...Array(nv).keys()].map((j) => gi(nu - 1, j)), 1, 2, dirOf(F, 1, 0, 0)],
    [[...Array(nu).keys()].map((i) => gi(nu - 1 - i, nv - 1)), 2, 3, dirOf(F, 0, 1, 0)],
    [[...Array(nv).keys()].map((j) => gi(0, nv - 1 - j)), 3, 0, dirOf(F, -1, 0, 0)],
  ];
  for (const [ids, ra, rb, sd] of edges) {
    const m = ids.length - 1, rn = sd.clone().addScaledVector(F.N, 0.25).normalize();
    const rp = ids.map((_, k) => new Vector3().lerpVectors(RC[ra], RC[rb], k / m));
    const rc = rp.map((p) => sh(p, 0.86));
    for (let k = 0; k < m; k++) quad(G[ids[k]], G[ids[k + 1]], rp[k + 1], rp[k], fc[ids[k]], fc[ids[k + 1]], rc[k + 1], rc[k], dirOf(F, 0, 0, 1).add(sd), GN[ids[k]], GN[ids[k + 1]], rn, rn);
  }
  if (o.sides !== false) {
    const Bn = pr - d, BC = [at(F, u0, v0, Bn), at(F, u1, v0, Bn), at(F, u1, v1, Bn), at(F, u0, v1, Bn)];
    const rc = RC.map((p) => sh(p, 0.8)), bc = BC.map((p) => sh(p, 0.55));
    for (const [a, b, sd] of [[0, 1, dirOf(F, 0, -1, 0)], [1, 2, dirOf(F, 1, 0, 0)], [2, 3, dirOf(F, 0, 1, 0)], [3, 0, dirOf(F, -1, 0, 0)]])
      quad(RC[a], RC[b], BC[b], BC[a], rc[a], rc[b], bc[b], bc[a], sd);
  }
}

// a plain box (cores, recesses): only the faces named in 'faces' (px nx py ny pz nz)
function box(x0, y0, z0, x1, y1, z1, c, faces = 'pxnxpypznz') {
  const P = (x, y, z) => new Vector3(x, y, z), cc = [c, c, c, c];
  if (faces.includes('px')) quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), ...cc, P(1, 0, 0));
  if (faces.includes('nx')) quad(P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), ...cc, P(-1, 0, 0));
  if (faces.includes('py')) quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 1, 0));
  if (faces.includes('pz')) quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 0, 1));
  if (faces.includes('nz')) quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), ...cc, P(0, 0, -1));
}

// ---- the stone's tones (b009, f104, f272): cream, pale grey, warm ochre, a few fresh white and grey weathered
function tone(r) {
  const q = r(); let c;
  if (q < 0.42) c = [0.93, 0.9, 0.83]; else if (q < 0.72) c = [0.88, 0.87, 0.84]; else if (q < 0.78) c = [0.93, 0.85, 0.72];
  else if (q < 0.86) c = [0.97, 0.95, 0.9]; else if (q < 0.95) c = [0.76, 0.75, 0.72]; else c = [0.66, 0.64, 0.6];
  const b = 0.9 + r() * 0.14; return [c[0] * b, c[1] * b, c[2] * b];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GREY = [0.66, 0.65, 0.62];

// ---- a face of coursed ashlar: course by course, the runs of u where the wall stands (top(u) over the course,
// low(u) under it, hole(u, y0, y1) not true), filled with blocks of random length; ends(k) gives the face's span per
// course (alternating at the outer corners, so the blocks bond round them)
function layFace(F, o) {
  const r = o.rnd, d = o.depth ?? 0.55;
  for (let k = 0; k < COURSES.length; k++) {
    const [y0, h] = COURSES[k], y1 = y0 + h;
    if (y0 > 12.5) break;
    const [uA, uB] = o.ends(k); let run = null; const runs = [];
    for (let u = uA; u <= uB + 1e-6; u += 0.05) {
      const ok = o.top(u) >= y1 - 0.02 && (o.low ? o.low(u) <= y0 + 0.02 : true) && !(o.hole && o.hole(u, y0, y1));
      if (ok && !run) run = [u, u]; else if (ok) run[1] = u; else if (run) { runs.push(run); run = null; }
    }
    if (run) runs.push(run);
    for (const [a0, b0] of runs) {
      const a = Math.max(uA, a0 - 0.025), b = Math.min(uB, b0 + 0.025);
      if (b - a < 0.12) continue;
      let u = a + 0; let first = true;
      while (u < b - 0.05) {
        // higher up, the blocks rougher, shorter and more worn (f272, b042: the upper courses small rough blocks)
        const hi = Math.min(1, Math.max(0, (y0 - (o.base ?? 0) - 2.2) / 4.5)), rough = 0.2 + hi * 0.55 + r() * 0.3;
        let L = r() < 0.16 - hi * 0.08 ? 1.35 + r() * 0.55 : (0.6 + r() * 0.75) * (1 - hi * 0.3);
        if (first) { L *= 0.35 + r() * 0.65; first = false; }
        if (b - u < L + 0.3) L = b - u;
        // joints: mostly tight, wider here and there (1-5 cm), the open joints showing the dark core
        const jl = 0.006 + r() * 0.012 + (r() < 0.2 + hi * 0.25 ? r() * 0.025 : 0), jv = 0.005 + r() * 0.006 + (r() < 0.15 + hi * 0.2 ? r() * 0.016 : 0);
        let c0 = o.colour(u, y0, k, r), pr = (r() - 0.5) * 0.035;
        // a block whose face has spalled off: set back 8-18 cm, rough and darker (f272, b088)
        const lost = o.lost && y0 > (o.base ?? 0) + 1.5 && r() < o.lost * (0.4 + hi);
        if (lost) { pr = -0.05 - r() * 0.1; c0 = mix(c0, [0.66, 0.64, 0.6], 0.2); }
        const bo = { rnd: r, shade: o.shade, chip: lost ? 0.8 : (o.chip ?? 0.08) + hi * 0.15, sides: o.sides, rough: lost ? 0.9 : rough, vgrad: o.vgrad };
        // higher up the blocks sit out of line (set a little low or high, proud or back) and some courses are made of
        // two lower rows of small blocks, so the course lines break (f272, f340, b042)
        const va = y0 + jv + r() * 0.03 * hi, vb = y1 - jv - r() * 0.05 * hi; pr += (r() - 0.5) * 0.045 * hi;
        if (!lost && hi > 0.25 && h > 0.36 && L > 0.5 && r() < 0.04 + hi * 0.14) {
          const ym = y0 + h * (0.4 + r() * 0.2), L2 = L * (0.3 + r() * 0.4);
          block(F, u + jl, u + L - jl, va, ym - jv * 0.7, d, pr, c0, bo);
          const p2 = pr + (r() - 0.5) * 0.03;
          block(F, u + jl, u + L2 - jl, ym + jv * 0.7, vb, d, p2, o.colour(u, y0, k, r), bo);
          block(F, u + L2 + jl, u + L - jl, ym + jv * 0.7, vb - r() * 0.03, d, p2 + (r() - 0.5) * 0.03, o.colour(u, y0, k, r), bo);
        } else block(F, u + jl, u + L - jl, va, vb, d, pr, c0, bo);
        u += L;
      }
    }
  }
}

// streaks and patina (per vertex): dark water streaks running down from the wall tops in bands, the top courses
// greyer, a damp dirty band at the foot (b088, b042, b078, b009). p in the temple's frame; u along the face.
function streaks(top, base = 0) {
  return (p) => {
    const u = p.x * 1.0 + p.z * 1.13, ft = top(Math.abs(p.x) > Math.abs(p.z) ? p.z : p.x) - p.y;
    const band = Math.max(0, vn(u * 1.9, 21) - 0.55) * 2.2 * Math.max(0, vn(u * 0.31, 22) * 1.4 - 0.3);
    const fall = Math.exp(-Math.max(0, ft) / (1.4 + vn(u * 3.1, 23) * 2.2));
    const foot = Math.max(0, 1 - (p.y - base) / 0.9);
    return 1 - Math.min(0.42, band * fall * 0.55) - foot * 0.1 - Math.max(0, 1 - ft / 1.2) * 0.06;
  };
}

function colourFor(kind, r) {
  return (u, y0, k, rr) => {
    let c = tone(rr);
    const fromTop = (kind.top ? kind.top(u) : SH) - y0;
    if (fromTop < 2.0) c = mix(c, GREY, (0.15 + 0.25 * rr()) * (1 - fromTop / 2.4));   // the exposed top courses greyer
    if (kind.outer && y0 < TER + 0.6) c = mix(c, [0.62, 0.56, 0.47], 0.3);   // the dirt band at the walk
    if (!kind.outer && y0 < 0.6) c = mix(c, [0.7, 0.64, 0.54], 0.25);        // and at the court's floor
    if (rr() < 0.04) c = mix(c, [0.42, 0.42, 0.38], 0.5);                     // lichen-dark blocks
    return c;
  };
}

export function temple(mat) {
  const G = new Group(); G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  pos.length = 0; col.length = 0; nrm.length = 0;
  const r = mulberry(9123);
  // the door's frame: the jambs and lintel ±0.95 m, the cornice ±1.25 m over the band 2.47-3.52 m over the sill
  const bandBot = DOOR.y + DOOR.band, bandTop = DOOR.y + DOOR.top;
  const doorHole = (u, y0, y1) => y0 < bandTop - 0.02 && (Math.abs(u) < DOOR.jw || (Math.abs(u) < DOOR.fw && y1 > bandBot + 0.02));
  // ---- inner faces: NE (x = 7), SW (x = -7), SE (z = 7), NW (z = -7), each facing into the court
  const inner = [
    [frame([IN, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), WALLS.ne], [frame([-IN, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), WALLS.swIn],
    [frame([0, 0, IN], [1, 0, 0], [0, 1, 0], [0, 0, -1]), WALLS.se], [frame([0, 0, -IN], [1, 0, 0], [0, 1, 0], [0, 0, 1]), WALLS.nw],
  ];
  for (const [F, top] of inner) {
    layFace(F, { rnd: r, ends: () => [-IN, IN], top, hole: doorHole, colour: colourFor({ top }, r), shade: sunShade, depth: 0.55, lost: 0.035, vgrad: streaks(top) });
    // the dark core seen through the open joints
    for (const [ua, ub, ya] of [[-IN, -DOOR.w / 2 - 0.02, 0], [DOOR.w / 2 + 0.02, IN, 0], [-DOOR.w / 2 - 0.02, DOOR.w / 2 + 0.02, DOOR.y + DOOR.h + 0.02]]) {
      const a = at(F, ua, ya, -0.24), b = at(F, ub, SH - 0.3, -0.24), lo = a.clone().min(b), hi = a.clone().max(b);
      box(lo.x, lo.y, lo.z, Math.max(hi.x, lo.x + 0.001), hi.y, Math.max(hi.z, lo.z + 0.001), [0.16, 0.15, 0.13], F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz');
    }
    // over the cornice, the rest of its course in one long block
    const k = COURSES.findIndex(([y0, h]) => y0 < DOOR.y + DOOR.top && y0 + h > DOOR.y + DOOR.top);
    const [y0, h] = COURSES[k];
    block(F, -DOOR.fw + 0.01, DOOR.fw - 0.01, DOOR.y + DOOR.top + 0.01, y0 + h - 0.006, 0.55, -0.01, tone(r), { rnd: r, shade: sunShade });
    // beside the jambs, under the cornice, the part of the course the cornice's band cut away
    { const kb = COURSES.findIndex(([y0, h]) => y0 < bandBot && y0 + h > bandBot + 0.02);
      if (kb >= 0) for (const sg of [-1, 1]) { const a = sg * DOOR.jw, b = sg * DOOR.fw; block(F, Math.min(a, b) + 0.006, Math.max(a, b) - 0.006, COURSES[kb][0] + 0.005, bandBot - 0.005, 0.55, 0, tone(r), { rnd: r, shade: sunShade }); } }
    // under the frame's foot (the bench line), a sill course
    block(F, -DOOR.jw, DOOR.jw, 0.004, DOOR.y - 0.004, 0.55, 0.0, mix(tone(r), [0.7, 0.64, 0.54], 0.25), { rnd: r, shade: sunShade });
    // the passage behind the opening: its stone reveal lit at the front and darkening inward (b088, b042), a dark end
    { const w2 = DOOR.w / 2, ya = DOOR.y, yb = DOOR.y + DOOR.h, D = 1.6, NS = 5, st = mix(tone(r), [0.86, 0.82, 0.74], 0.4);
      const lit = (k) => { const t = Math.exp(-k * 3.6) * 0.5 + 0.02; return [st[0] * t, st[1] * t * 0.98, st[2] * t * 0.95]; };
      for (let i = 0; i < NS; i++) {
        const n0 = -0.03 - (D * i) / NS, n1 = -0.03 - (D * (i + 1)) / NS, c0 = lit(i / NS), c1 = lit((i + 1) / NS);
        quad(at(F, -w2, ya, n0), at(F, -w2, yb, n0), at(F, -w2, yb, n1), at(F, -w2, ya, n1), c0, c0, c1, c1, F.U);            // left reveal
        quad(at(F, w2, ya, n0), at(F, w2, yb, n0), at(F, w2, yb, n1), at(F, w2, ya, n1), c0, c0, c1, c1, F.U.clone().negate());  // right reveal
        const cf = (c) => c.map((v) => v * 0.8);
        quad(at(F, -w2, yb, n0), at(F, w2, yb, n0), at(F, w2, yb, n1), at(F, -w2, yb, n1), cf(c0), cf(c0), cf(c1), cf(c1), F.V.clone().negate());   // the lintel's soffit
        quad(at(F, -w2, ya, n0), at(F, w2, ya, n0), at(F, w2, ya, n1), at(F, -w2, ya, n1), c0, c0, c1, c1, F.V);            // the threshold, worn
      }
      // the far end: the corridor's dark wall, a faint lit floor where it turns
      const ce = [0.03, 0.028, 0.026];
      quad(at(F, -w2, ya, -D - 0.03), at(F, w2, ya, -D - 0.03), at(F, w2, yb, -D - 0.03), at(F, -w2, yb, -D - 0.03), [0.07, 0.065, 0.058], [0.07, 0.065, 0.058], ce, ce, F.N);
      // the joints of the reveal: two course lines and a block end in each side
      for (const yy of [ya + 0.92, ya + 1.83]) for (const sg of [-1, 1]) box(...(() => { const a = at(F, sg * w2 * 0.995, yy, -0.05), b = at(F, sg * w2 * 0.995, yy + 0.012, -0.7); const lo = a.clone().min(b), hi = a.clone().max(b); return [lo.x - 0.003, lo.y, lo.z - 0.003, hi.x + 0.003, hi.y, hi.z + 0.003]; })(), [0.1, 0.09, 0.08], 'pxnxpznz');
    }
  }
  // ---- outer faces: the corners bond, the NE/SW faces running through on even courses, the others on odd ones
  const OD = 0.6, lowOut = (u) => TER - 0.45;
  const outer = [
    [frame([OUT, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), WALLS.ne, 0], [frame([-OUT, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), WALLS.sw, 0],
    [frame([0, 0, OUT], [1, 0, 0], [0, 1, 0], [0, 0, 1]), WALLS.se, 1], [frame([0, 0, -OUT], [1, 0, 0], [0, 1, 0], [0, 0, -1]), WALLS.nwOut, 1],
  ];
  const STAIR = { x0: 2.0, x1: 9.0, z0: OUT, z1: OUT + 1.4, door: [2.45, 3.6], dh: 2.25 };
  for (const [F, top, par] of outer) {
    const isSE = par === 1 && F.N.z > 0;
    layFace(F, {
      rnd: r, depth: OD, top, colour: colourFor({ top, outer: true }, r), base: TER, lost: 0.03, vgrad: streaks(top, TER),
      ends: (k) => (k % 2 === par ? [-OUT, OUT] : [-OUT + OD, OUT - OD]),
      low: isSE ? (u) => (u > STAIR.x0 - 0.1 && u < STAIR.x1 + 0.1 ? 0 : lowOut(u)) : lowOut,
      hole: isSE ? (u, y0) => u > STAIR.door[0] && u < STAIR.door[1] && y0 < STAIR.dh - 0.02 : null,
    });
  }
  // ---- the cores between the faces: their tops a little under the faces' and rough (b066); the SW gable's broken
  // half shows its rubble core, sloping from the top down to the shoulder (b009, b044, f203)
  const coreC = [0.5, 0.47, 0.41], seg = 0.4;
  const coreTint = () => mix(coreC, [0.62, 0.58, 0.5], r() * 0.6);   // rubble and earth under the lost facing, darker (b066, b024)
  for (let u = -OUT; u < OUT - 1e-6; u += seg) {
    const um = u + seg / 2;
    for (const [key, sgn] of [['ne', 1], ['sw', -1]]) {
      let t = WALLS[key](um) - 0.18 - r() * 0.12;
      let xa = sgn > 0 ? IN + 0.3 : -OUT + 0.35; const xb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      if (key === 'sw' && um > 0.3 && um < GW0 + 0.3) {   // the rubble mass over the shoulder, standing out to the old face
        const rt = Math.max(SH, rubbleTop(um));
        box(-OUT - 0.05 + r() * 0.2, SH - 0.25, u, xb, rt, u + seg, mix([0.36, 0.35, 0.32], [0.52, 0.5, 0.45], r()), 'pxnxpypznz');
      }
      else if (key === 'sw') {   // inner half at the court face's top, outer half down with the broken outer face
        t = WALLS.swIn(um) - 0.18 - r() * 0.12; const to = Math.min(t, WALLS.sw(um) - 0.18 - r() * 0.12), xm = -IN - WT * 0.45;
        if (to < t - 0.1) { box(xa, TER - 0.5, u, xm, to, u + seg, coreTint(), 'pxnxpypznz'); xa = xm; }
      }
      box(xa, TER - 0.5, u, xb, t, u + seg, coreTint(), 'pxnxpypznz');
    }
    if (um > -IN && um < IN) for (const [key, sgn] of [['se', 1], ['nw', -1]]) {
      const t = WALLS[key](um) - 0.18 - r() * 0.12;
      let za = sgn > 0 ? IN + 0.3 : -OUT + 0.35; const zb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      if (key === 'nw') { const to = Math.min(t, WALLS.nwOut(um) - 0.18 - r() * 0.12), zm = -IN - WT * 0.45;
        if (to < t - 0.1) { box(u, TER - 0.5, za, u + seg, to, zm, coreTint(), 'pxnxpypznz'); za = zm; } }
      box(u, TER - 0.5, za, u + seg, t, zb, coreTint(), 'pxnxpypznz');
    }
  }
  // a rough stone of the rubble core: turned and tipped its own way, lumpy, grey and lichened (b009, b044, f203)
  const RV = new Vector3();
  const stone = (x, y, z, N0, s1, s2, s3, c) => {
    const N = N0.clone().add(RV.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9)).normalize();
    const U = new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(N).normalize(), V = new Vector3().crossVectors(N, U);
    block({ O: new Vector3(x, y, z), U, V, N }, -s1 / 2, s1 / 2, -s2 / 2, s2 / 2, s3, s3 * 0.45, c, { rnd: r, chip: 0.8, ch: 0.045, rough: 1.0 });
  };
  const UP = new Vector3(0, 1, 0);
  const topF = (x, z) => frame([x, 0, z], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  // the wall tops: the facing slabs mostly gone; rough rubble and earth, a few broken blocks tipped on it (b066, b024, b009)
  const posOn = (side, along, across) => [side === 0 ? across : side === 1 ? -across : along, side < 2 ? along : side === 2 ? across : -across];
  for (let i = 0; i < 340; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.4 : IN + 0.2), across = IN + 0.35 + r() * (WT - 0.7);
    if (side === 1 && along > 0.3 && along < GW0 + 0.3) continue;   // the rubble mass has its own
    const [x, z] = posOn(side, along, across), t = topAt(side, along, across);
    const c = mix(tone(r), r() < 0.45 ? [0.46, 0.45, 0.41] : [0.6, 0.57, 0.5], 0.45 + r() * 0.45);
    const k = r() < 0.12 ? 1.8 : 1;   // now and then a bigger broken block
    stone(x, t - 0.03, z, UP, (0.2 + r() * 0.36) * k, (0.16 + r() * 0.28) * k, (0.1 + r() * 0.14) * k, c);   // bedded in the earth, low
  }
  // the rubble core's stones: on its sloping top and its two broken faces, coarser and darker than the facing (b044, f244)
  for (let i = 0; i < 640; i++) {
    const u = 0.3 + r() * (GW0 + 0.1), t = Math.max(SH, rubbleTop(u));
    const onTop = r() < 0.4;
    const x = onTop ? -OUT + 0.1 + r() * (WT - 0.6) : -OUT + 0.06 - r() * 0.12, y = onTop ? t - 0.04 : SH - 0.3 + r() * Math.max(0.1, t - SH + 0.2);
    const c = mix(tone(r), r() < 0.6 ? [0.4, 0.39, 0.35] : [0.56, 0.53, 0.47], 0.7 + r() * 0.28);
    stone(x, y, u, onTop ? UP : new Vector3(-1, 0, 0), 0.18 + r() * 0.42, 0.13 + r() * 0.3, 0.14 + r() * 0.26, c);
  }
  // the block on the rubble's top: a squarish stone ~1.3 x 0.9 m, 0.75 m high, lifted on a narrow neck of mortared
  // rubble, tipped a little (b009, b044, f203, f188); the gable's top on the court side keeps two worn stumps (f272, b078)
  const tipF = (x, y, z, a, tx, tz) => { const F = frame([x, y, z], [Math.cos(a), tx, Math.sin(a)], [-Math.sin(a), tz, Math.cos(a)], [0, 1, 0]);
    F.U.normalize(); F.V.normalize(); F.N.crossVectors(F.V, F.U).normalize(); if (F.N.y < 0) F.N.negate(); F.V.crossVectors(F.N, F.U).normalize(); return F; };
  { const xc = -IN - WT * 0.55, rt = rubbleTop(RPEAK) - 0.08;
    for (let i = 0; i < 14; i++) stone(xc + (r() - 0.5) * 0.5, rt - 0.2 + i * 0.03, RPEAK + (r() - 0.5) * 0.35, UP, 0.3 + r() * 0.2, 0.25 + r() * 0.15, 0.2, mix(tone(r), [0.44, 0.43, 0.39], 0.7));
    const ny = rt + 0.22;
    block(tipF(xc, 0, RPEAK, Math.PI / 2 + 0.08, 0.05, -0.04), -0.66, 0.66, -0.46, 0.46, 0.78, ny + 0.78, mix(tone(r), [0.86, 0.84, 0.78], 0.3), { rnd: r, chip: 0.5, rough: 0.9, ch: 0.05 });
    block(tipF(-IN - 0.75, 0, 0.55, Math.PI / 2 - 0.1, 0.03, 0.02), -0.3, 0.3, -0.3, 0.3, 0.7, GTOP + 0.62, mix(tone(r), GREY, 0.35), { rnd: r, chip: 0.7, rough: 1.0, ch: 0.06 });
  }
  // ---- the court's floor: a low bench round the wall foot, a raised band of slabs, the field of paving (f104, b088)
  const flC = (rr) => { let c = mix(tone(rr), [0.87, 0.85, 0.8], 0.45); if (rr() < 0.1) c = mix(c, [0.62, 0.59, 0.52], 0.3 + rr() * 0.2); return c; };   // a few stained slabs (b066, f104)
  const benchF = [
    frame([IN - BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), frame([-IN + BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]),
    frame([0, 0, IN - BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, -1]), frame([0, 0, -IN + BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, 1]),
  ];
  for (const [i, F] of benchF.entries()) {
    const e = i < 2 ? IN : IN - BENCH.d;
    for (let u = -e; u < e - 0.05; ) { const L = Math.min(e - u, 0.7 + r() * 0.8); block(F, u + 0.006, u + L - 0.006, 0, BENCH.h, BENCH.d, 0, flC(r), { rnd: r, shade: sunShade, chip: 0.25, rough: 0.12 }); u += L; }
  }
  const lay = (x0, x1, z0, z1, top, rowW) => {   // rows along x of slabs along z
    for (let x = x0; x < x1 - 0.05; ) {
      const W = Math.min(x1 - x, rowW[0] + r() * rowW[1]);
      for (let z = z0 + (r() - 0.5) * 0; z < z1 - 0.05; ) {
        const L = Math.min(z1 - z, 0.8 + r() * 0.8);
        const g1 = 0.005 + r() * 0.012, g2 = 0.005 + r() * 0.012;
        block(topF(0, 0), x + g1, x + W - g1, z + g2, z + L - g2, 0.15, top + (r() - 0.5) * 0.014, flC(r), { rnd: r, shade: sunShade, chip: 0.2, sides: true, rough: 0.04 });
        z += L;
      }
      x += W;
    }
  };
  const E = IN - BENCH.d;
  lay(-E, E, -E, -BAND, 0.07, [0.6, 0.5]); lay(-E, E, BAND, E, 0.07, [0.6, 0.5]);
  lay(-E, -BAND, -BAND, BAND, 0.07, [0.6, 0.5]); lay(BAND, E, -BAND, BAND, 0.07, [0.6, 0.5]);
  lay(-BAND + 0.06, BAND - 0.06, -BAND + 0.06, BAND - 0.06, 0.0, [0.7, 0.35]);   // a dark gap round the field (b078)
  box(-IN, -0.2, -IN, IN, -0.07, IN, [0.17, 0.16, 0.14], 'py');   // under the paving: the joints and the gap read dark
  // ---- the stair trench along the SE wall: 14 steps down from the walk to a landing and the door (f038, f111)
  const NST = 14, rise = TER / NST, run = 0.3, sx0 = STAIR.x1 - NST * run;
  for (let i = 0; i < NST; i++) {
    const x = sx0 + i * run, F = frame([x, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), half = (STAIR.z0 + STAIR.z1) / 2;
    for (const [a, b] of [[STAIR.z0 + 0.01, half], [half, STAIR.z1 - 0.01]]) block(F, a + 0.005, b - 0.005, 0, (i + 1) * rise, STAIR.x1 - x, 0, mix(tone(r), [0.8, 0.76, 0.68], 0.3), { rnd: r, chip: 0.4 });
  }
  lay(STAIR.x0, sx0, STAIR.z0, STAIR.z1, 0.0, [0.6, 0.4]);
  // its retaining wall and end wall, coursed like the temple's own
  layFace(frame([0, 0, STAIR.z1], [1, 0, 0], [0, 1, 0], [0, 0, -1]), { rnd: r, depth: 1.1, ends: () => [STAIR.x0, STAIR.x1], top: () => TER + 0.05, colour: colourFor({ top: () => TER }, r) });
  layFace(frame([STAIR.x0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), { rnd: r, depth: 1.1, ends: () => [STAIR.z0, STAIR.z1 + 1.1], top: () => TER + 0.05, colour: colourFor({ top: () => TER }, r) });
  { // the door at the landing: a lintel and the dark corridor behind
    const F = outer[2][0], [a, b] = STAIR.door;
    block(F, a - 0.35, b + 0.35, STAIR.dh, STAIR.dh + 0.55, 0.6, 0.02, tone(r), { rnd: r });
    box(a, 0, OUT - 1.6, b, STAIR.dh, OUT - 1.5, [0.08, 0.075, 0.07], 'pz');
    box(a, 0, OUT - 1.6, a + 0.01, STAIR.dh, OUT, [0.12, 0.11, 0.1], 'px'); box(b - 0.01, 0, OUT - 1.6, b, STAIR.dh, OUT, [0.12, 0.11, 0.1], 'nx');
    box(a, STAIR.dh - 0.01, OUT - 1.6, b, STAIR.dh, OUT, [0.1, 0.09, 0.08], 'ny');
  }
  // ---- outside: a pale trodden path along the walls' foot beyond a strip of weeds in the angle, and blocks fallen
  // from the walls lying on the walk (b009, f244)
  const cg = Math.cos(GRID), sg = Math.sin(GRID);
  const gyL = (lx, lz) => groundY(ANAHITA.x + lx * cg + lz * sg, ANAHITA.z - lx * sg + lz * cg) - ANAHITA.floor;
  const UPV = new Vector3(0, 1, 0);
  for (let side = 0; side < 4; side++) {
    const lift = 0.03 + side * 0.004, P = (u, w) => { const x = side === 0 ? w : side === 1 ? -w : u, z = side < 2 ? u : side === 2 ? w : -w; return new Vector3(x, gyL(x, z) + lift, z); };
    const pc = (u, e) => { const k = 0.92 + vn(u * 1.7, 40 + side) * 0.16; const c = [0.8 * k, 0.76 * k, 0.66 * k]; return e ? mix(c, [0.5, 0.5, 0.36], 0.55) : c; };
    for (let u = -OUT - 1.2; u < OUT + 1.2 - 1e-6; u += 0.5) {
      if (side === 2 && u > 1.4 && u < 9.6) continue;   // the stair trench
      const w0 = (u2) => OUT + 0.35 + vn(u2 * 0.9, 50 + side) * 0.35, w1 = (u2) => w0(u2) + 1.0 + vn(u2 * 0.6, 60 + side) * 1.1;
      const wm = (u2) => (w0(u2) + w1(u2)) / 2, u2 = u + 0.5;
      quad(P(u, w0(u)), P(u2, w0(u2)), P(u2, wm(u2)), P(u, wm(u)), pc(u, 1), pc(u2, 1), pc(u2, 0), pc(u, 0), UPV);
      quad(P(u, wm(u)), P(u2, wm(u2)), P(u2, w1(u2)), P(u, w1(u)), pc(u, 0), pc(u2, 0), pc(u2, 1), pc(u, 1), UPV);
    }
  }
  for (let i = 0; i < 16; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (OUT + 1), off = OUT + 0.7 + r() * 3.2;
    if (side === 2 && along > 1.2 && along < 9.8) continue;
    const x = side === 0 ? off : side === 1 ? -off : along, z = side < 2 ? along : side === 2 ? off : -off;
    const a = r() * Math.PI, tl = (r() - 0.5) * 0.25, L = 0.6 + r() * 0.8, W = 0.4 + r() * 0.25, H = 0.35 + r() * 0.2;
    const F = frame([x, gyL(x, z) - 0.08, z], [Math.cos(a), tl, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], [0, 1, 0]);
    F.U.normalize(); F.N.crossVectors(F.U, F.V).normalize(); if (F.N.y < 0) F.N.negate();
    block(F, -L / 2, L / 2, -W / 2, W / 2, H, H, mix(tone(r), GREY, 0.35), { rnd: r, chip: 0.6, rough: 0.9 });
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
  const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m);

  // ---- the carved stone (sculta): the four door frames, the bull capital on the SW gable, the NE gable's stumps
  const M = new Matrix4(), place = (geo, F, u, v, n, rotY = 0) => {
    const B = new Matrix4().makeBasis(F.U, F.V, F.N); const p = at(F, u, v, n);
    B.setPosition(p); if (rotY) B.multiply(new Matrix4().makeRotationY(rotY));
    const gg = geo.clone().applyMatrix4(B); const mm = new Mesh(gg, mat); mm.castShadow = mm.receiveShadow = true; G.add(mm); return mm;
  };
  const doorG = scultaGeometry('door', { aoMin: 0.4, tint: [1.0, 0.97, 0.91] });
  for (const [F] of inner) place(doorG, F, 0, DOOR.y, 0);
  const bullG = scultaGeometry('bull', { aoMin: 0.3, aoPow: 1.4, tint: [0.78, 0.75, 0.7] });
  // the worn bull fragment as the second stump on the gable's top, court side (f272, b078, b066)
  place(bullG.clone().scale(0.8, 0.8, 0.8), frame([-IN - WT * 0.3, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), -0.95, GTOP - 0.05, 0, 0.2);
  M.identity();

  G.add(plants(r));
  return G;
}

// ---- plants: grass and weeds on the wall tops and the gable steps, caper bushes hanging from the court's walls'
// upper joints (f272, b078, f340), tufts along the outer walls' foot on the walk (b009)
function plants(r) {
  const P = [], C = [];
  const tuft = (x, y, z, s, c, hang = 0) => {
    const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, l = s * (0.5 + r() * 0.7), w = s * 0.18, dx = Math.cos(a), dz = Math.sin(a);
      const tip = [x + dx * l * 0.6, y + l * (hang ? -0.4 : 0.9), z + dz * l * 0.6];
      const b1 = [x - dz * w, y, z + dx * w], b2 = [x + dz * w, y, z - dx * w];
      P.push(...b1, ...b2, ...tip, ...b2, ...b1, ...tip);
      const k = 0.75 + r() * 0.4, cc = [c[0] * k, c[1] * k, c[2] * k], cb = [cc[0] * 0.55, cc[1] * 0.55, cc[2] * 0.55];
      C.push(...cb, ...cb, ...cc, ...cb, ...cb, ...cc);
    }
  };
  const green = [0.3, 0.42, 0.16], dry = [0.62, 0.56, 0.34];
  for (let i = 0; i < 240; i++) {   // the tops
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.3 : IN), across = IN + 0.3 + r() * (WT - 0.6);
    const x = side === 0 ? across : side === 1 ? -across : along, z = side < 2 ? along : side === 2 ? across : -across;
    const u = side < 2 ? z : x, t = topAt(side, u, across) + 0.04;
    tuft(x, t, z, 0.16 + r() * 0.22, r() < 0.6 ? green : dry);
  }
  // caper bushes rooted in the court walls' upper joints: dense clumps of small round leaves 0.5-1.1 m across,
  // trailing down the face (f272, b042, f340, b078)
  const leaf = (x, y, z, sz, c, nx, nz) => {
    const a = r() * Math.PI * 2, b = (r() - 0.3) * 1.2, ux = Math.cos(a) * sz, uy = Math.sin(b) * sz, uz = Math.sin(a) * sz;
    const vx = -nz * sz * 0.7 * Math.sin(a + 1), vy = sz * 0.7 * Math.cos(a), vz = nx * sz * 0.7 * Math.sin(a + 1);
    const p0 = [x - ux, y - uy, z - uz], p1 = [x + vx, y + vy, z + vz], p2 = [x + ux, y + uy, z + uz], p3 = [x - vx, y - vy, z - vz];
    P.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    const k = 0.7 + r() * 0.5, cc = [c[0] * k, c[1] * k, c[2] * k], cb = [cc[0] * 0.7, cc[1] * 0.7, cc[2] * 0.7];
    C.push(...cb, ...cc, ...cc, ...cb, ...cc, ...cb);
  };
  for (let i = 0; i < 20; i++) {
    const side = Math.floor(r() * 4), u = (r() * 2 - 1) * (IN - 0.7), y = 3.0 + r() * (SH - 3.6);
    if (Math.abs(u) < 1.6 && y < DOOR.y + DOOR.top + 0.5) continue;   // not over the doors' frames
    const nx = side === 0 ? -1 : side === 1 ? 1 : 0, nz = side === 2 ? -1 : side === 3 ? 1 : 0;
    const x0 = side === 0 ? IN : side === 1 ? -IN : u, z0 = side < 2 ? u : side === 2 ? IN : -IN;
    const R = 0.25 + r() * 0.32, drop = 0.3 + r() * 0.6, n = Math.round(90 + R * 220);
    const base = r() < 0.5 ? [0.15, 0.26, 0.08] : [0.2, 0.31, 0.11];
    for (let j = 0; j < n; j++) {
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * R, out = (0.05 + r() * 0.75) * R * (1 - rr / R * 0.5);
      const along = Math.cos(a) * rr * 1.3, up = Math.sin(a) * rr * 0.8 - Math.pow(r(), 1.5) * drop;   // trailing down
      const x = x0 + nx * out + (nz !== 0 ? along : 0), z = z0 + nz * out + (nx !== 0 ? along : 0);
      leaf(x, y + up, z, 0.035 + r() * 0.03, r() < 0.12 ? [0.38, 0.44, 0.25] : base, nx, nz);
    }
  }
  for (let i = 0; i < 220; i++) {   // the walk at the outer walls' foot
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * OUT, off = OUT + 0.05 + Math.pow(r(), 2) * 1.6;
    const x = side === 0 ? off : side === 1 ? -off : along, z = side < 2 ? along : side === 2 ? off : -off;
    if (side === 2 && along > 1.6 && along < 9.4) continue;   // the stair trench
    tuft(x, TER - 0.02, z, 0.2 + r() * 0.3, r() < 0.7 ? green : dry);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: 2, color: new Color(1, 1, 1) }));
  return m;
}

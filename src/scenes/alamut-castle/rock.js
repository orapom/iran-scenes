// The crag of Alamut seen from Gazor Khan: one long slab of mauve-grey conglomerate and sandstone standing on its
// edge above the orchards, tilted down to the right. Its blunt west end is a near-vertical cliff that overhangs a
// little at the top; its crest is high and knobbed over the first third, dips in a notch a little before the middle,
// and then runs down to the east end, where the slab sinks into the hillside.
// The south face, the one we see, is built of a few long, continuous beds that dip ~38° down to the right. Each bed
// stands out as a rib: its lower (down-left) edge is a broken, overhanging lip with a deep shadowed cleft under it, its
// back slopes away up to the next bed. The ribs wander, thin out and swell along their length, are broken into a few
// long blocks with small steps, and their upper ends make the jagged knobs on the crest. A couple of deep joints run
// down from the crest. Fine cracks and pits are left to the texture.
// The surface is a grid over (s, t): s runs along the slab from its west end (negative s wraps round the blunt end),
// t from the foot (hidden in the slope) up the face and over the crest.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3, MathUtils } from 'three';
import { rng } from '../../tex.js';

const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// the shape (metres). The face looks toward +z (toward the village and the camera).
export const ROCK = { x0: -178, L: 350, z0: -640, H: 128, lean: 0.3 };
// the crest's height over the foot along the slab (u = s / L), measured on the frontal photos (c11, c23, c09):
// knobbed top-left corner, highest at a third, a notch at 0.45, then the long fall to the east end
const CREST = [[0, 0.78], [0.03, 0.9], [0.07, 0.95], [0.15, 0.99], [0.26, 1.0], [0.33, 0.94], [0.4, 0.86], [0.45, 0.77],
  [0.5, 0.84], [0.6, 0.74], [0.7, 0.63], [0.8, 0.47], [0.9, 0.31], [0.96, 0.15], [1.0, 0.03]];
export function crestRel(u) {
  u = MathUtils.clamp(u, 0, 1);
  for (let i = 1; i < CREST.length; i++) if (u <= CREST[i][0]) { const [a, ya] = CREST[i - 1], [b, yb] = CREST[i], k = (u - a) / (b - a); return ya + (yb - ya) * (k * k * (3 - 2 * k)); }
  return CREST[CREST.length - 1][1];
}
// the foot of the face along the slab (world y): the slope under it climbs to the east
export const footY = (s) => 58 + s * 0.05 + 10 * smooth(200, 350, s);
// the slab bends a little: its east part stands further back
const axisZ = (s) => ROCK.z0 - 0.0002 * (s - 120) * (s - 120) + 18 - Math.max(0, s - 220) * 0.25;

// The relief of the face: d (metres, out of the face) at a point s along it and f up it, plus for the colour how
// deep in a cleft the point is (0..1), whether it is on a bed's lip or riser, and the joints.
export function makeRelief(noise2, fbm) {
  const n1 = noise2(7101, 64), n2 = noise2(7102, 128), n3 = noise2(7103, 32), n4 = noise2(7104, 64);
  const B = MathUtils.degToRad(38), sb = Math.sin(B), cb = Math.cos(B);
  // the beds: irregular thicknesses across the bedding (metres), each with its own relief and cleft
  const r = rng(7105), beds = [];
  for (let p = -80; p < 420;) {
    const w = 11 + Math.pow(r(), 1.2) * 21;
    beds.push({ p0: p, w, amp: 2 + r() * 3.6, cleft: r() < 0.3 ? 0.6 + r() : 2 + r() * 3, seed: r() * 100, blk: 22 + r() * 40 });
    p += w;
  }
  const findBed = (p) => { let lo = 0, hi = beds.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (beds[m].p0 <= p) lo = m; else hi = m - 1; } return beds[lo]; };
  const joints = [[0.08, 0.1, 5, 55], [0.27, 0.22, 9, 95], [0.45, 0.18, 8, 80], [0.74, 0.12, 4, 45]];   // [u at crest, lean, depth, reach]
  const hash = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const out = { d: 0, cleft: 0, lip: 0, joint: 0, back: 0 };
  return function relief(s, f, coarse = false) {
    const along = s * cb - f * sb;
    // across the bedding, wandering slowly along it (the beds stay long and parallel), jagged at small scale
    let p = s * sb + f * cb + (fbm(n1, along * 0.0045 + 3, (s * sb + f * cb) * 0.006, 3) - 0.5) * 30;
    if (!coarse) p += (fbm(n2, s * 0.09, f * 0.09, 2) - 0.5) * 1.6;
    let bd = findBed(p);
    // each bed broken into a few long blocks: at the breaks its lip steps in or out a little
    const bk = along / bd.blk + bd.seed, bi = Math.floor(bk), bf = bk - bi;
    const stepNow = (hash(bi + bd.seed) - 0.5) * 4.5, stepPrev = (hash(bi - 1 + bd.seed) - 0.5) * 4.5;
    p += stepPrev + (stepNow - stepPrev) * smooth(0, 0.06, bf);
    bd = findBed(p);
    const k = (p - bd.p0) / bd.w;
    // how strongly this bed stands out here: fading and swelling along its length
    const along2 = along * 0.012 + bd.seed;
    const pres = 0.25 + 1.0 * smooth(0.3, 0.65, fbm(n3, along2, bd.seed * 1.7, 2));
    const amp = bd.amp * pres * smooth(-40, 10, s);
    // the profile across one bed: a sharp, slightly overhanging lip at its lower edge (k = 0), a rounded nose,
    // then the back sloping away to the next bed's cleft
    let v, lip = 0;
    if (k < 0.1) { const q = k / 0.1; v = -1 + 2 * (1 - Math.pow(1 - q, 3)); lip = 1 - q; }
    else { const q = (k - 0.1) / 0.9; v = 1 - 2 * Math.pow(q, 1.35); }
    let d = v * amp;
    // the cleft under the lip: narrow and deep, deeper where the bed stands out most
    const cw = 0.9 / bd.w, cl = Math.exp(-Math.pow(k / cw, 2)) + Math.exp(-Math.pow((1 - k) / (cw * 0.7), 2));
    d -= cl * bd.cleft * (0.4 + 0.6 * pres);
    // the joints from the crest: deep clefts reaching down the face, leaning a little
    let jt = 0;
    const u = s / ROCK.L, top = crestRel(u) * ROCK.H;
    for (const [ju, lean, depth, reach] of joints) {
      const sj = ju * ROCK.L - (top - f) * lean + (fbm(n2, f * 0.03, ju * 50, 3) - 0.5) * 10;
      const dx = (s - sj) / (1.2 + 0.015 * (top - f));
      const g = Math.exp(-dx * dx) * smooth(top - reach - 10, top - reach + 25, f) * (0.6 + 0.4 * fbm(n3, f * 0.05, ju * 9, 2));
      jt = Math.max(jt, g); d -= g * depth;
    }
    // big soft swells of the whole face, and the knobbly weathering on top of the beds
    d += (fbm(n4, s * 0.012 + 11, f * 0.012 + 5, 3) - 0.5) * 12;
    if (!coarse) {
      d += (fbm(n2, s * 0.06 + 7, f * 0.06, 3) - 0.5) * 1.8 * (0.4 + 0.6 * (1 - lip));
      // thin layers inside each bed: small broken steps every few metres, and knobs and hollows on the bed's back
      const sp = p / 3.3 + fbm(n3, along * 0.03, p * 0.05, 2) * 2, sf = sp - Math.floor(sp);
      d += (sf < 0.15 ? sf / 0.15 : 1 - (sf - 0.15) / 0.85) * 0.9 * smooth(0.45, 0.6, fbm(n4, along * 0.02 + 40, p * 0.04, 2));
      d += (Math.pow(1 - Math.abs(n1(s * 0.16 + 50, f * 0.16) * 2 - 1), 3) - 0.3) * 0.7;
    }
    out.d = d; out.cleft = MathUtils.clamp(cl * (0.4 + 0.6 * pres), 0, 1); out.lip = lip * pres; out.joint = jt; out.back = k;
    return out;
  };
}

// Builds the slab. key: direction to the sun (for the baked self-shadow). Returns the geometry (with aSh: how much
// sun each vertex gets, 0..1), and crest(s) → the world point on the crest at s.
export function* rockGeometry({ noise2, fbm, key, palette }) {
  const relief = makeRelief(noise2, fbm);
  const E = 46, NS = 470, NT = 205, sMin = -E, sMax = ROCK.L + 6;
  const cn = noise2(7201, 64), cn2 = noise2(7202, 128), cn3 = noise2(7203, 32);
  const ridged = (x, y) => 1 - Math.abs(cn3(x, y) * 2 - 1);
  // the crest's own jaggedness: knobs and teeth a few metres high
  const crestJag = (s) => (Math.pow(ridged(s * 0.045, 1.5), 2) - 0.35) * 7 + (cn(s * 0.18, 4) - 0.5) * 3;
  const T_TOP = 0.86;
  function base(s, t, o) {
    const sc = Math.max(0, Math.min(ROCK.L, s));
    const u = sc / ROCK.L, top = crestRel(u) * ROCK.H + crestJag(sc) * smooth(-10, 20, s), foot = footY(sc) - 16;
    let y, back = 0;
    if (t <= T_TOP) { const k = t / T_TOP; y = foot + (footY(sc) + top - foot) * k; }
    else { const w = (t - T_TOP) / (1 - T_TOP); y = footY(sc) + top + Math.sin(w * Math.PI * 0.5) * 2.5 - w * w * 16; back = Math.pow(w, 1.2) * 30; }
    const f = y - footY(sc);
    let x = ROCK.x0 + sc, z = axisZ(sc) - (y - footY(sc)) * ROCK.lean - back;
    // the west end wraps round: a blunt cliff, overhanging at the top, with the beds' ends sticking out as noses
    if (s < 0) {
      const a = (-s / E) * Math.PI * 0.5, hk = MathUtils.clamp(f / ROCK.H, 0, 1.1);
      const noses = (fbm(cn, f * 0.07, 7, 3) - 0.5) * 16 + Math.pow(ridged(f * 0.05, 9.5), 3) * 8;
      x = ROCK.x0 - Math.sin(a) * (10 + 8 * hk + noses) - Math.pow(hk, 2.2) * 34;
      z = z + (1 - Math.cos(a)) * -58 + Math.sin(a) * 6;
    } else if (s < 30) { const hk = MathUtils.clamp(f / ROCK.H, 0, 1.1); x -= Math.pow(hk, 2.2) * 34 * (1 - s / 30); }
    o.set(x, y, z); return f;
  }
  const P = new Float32Array(NS * NT * 3), F = new Float32Array(NS * NT), S = new Float32Array(NS * NT);
  const v = new Vector3();
  for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) {
    const s = sMin + (sMax - sMin) * i / (NS - 1), t = j / (NT - 1), k = j * NS + i;
    F[k] = base(s, t, v); S[k] = s; P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
  }
  // base normals by differences, then push out by the relief
  const N0 = new Float32Array(NS * NT * 3), a = new Vector3(), b = new Vector3(), n = new Vector3();
  const at = (i, j) => { i = Math.max(0, Math.min(NS - 1, i)); j = Math.max(0, Math.min(NT - 1, j)); const k = (j * NS + i) * 3; return [P[k], P[k + 1], P[k + 2]]; };
  for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) {
    const p1 = at(i + 1, j), p0 = at(i - 1, j), q1 = at(i, j + 1), q0 = at(i, j - 1);
    a.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); b.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]);
    n.crossVectors(a, b).normalize(); const k = (j * NS + i) * 3; N0[k] = n.x; N0[k + 1] = n.y; N0[k + 2] = n.z;
  }
  yield; const D = new Float32Array(NS * NT), G = new Float32Array(NS * NT), J = new Float32Array(NS * NT), Lp = new Float32Array(NS * NT), Bk = new Float32Array(NS * NT);
  for (let k = 0; k < NS * NT; k++) {
    const t = Math.floor(k / NS) / (NT - 1), fade = smooth(0.0, 0.1, t) * (1 - 0.5 * smooth(0.93, 1, t));   // the foot is buried
    const r = relief(S[k], F[k]);
    D[k] = r.d * fade; G[k] = r.cleft * fade; J[k] = r.joint; Lp[k] = r.lip; Bk[k] = r.back;
    P[k * 3] += N0[k * 3] * D[k]; P[k * 3 + 1] += N0[k * 3 + 1] * D[k]; P[k * 3 + 2] += N0[k * 3 + 2] * D[k];
  }
  yield;
  // the self-shadow: march from each point toward the sun over the face, in face coordinates (along s, up f, out d)
  const sh = new Float32Array(NS * NT);
  { const Xf = new Vector3(1, 0, 0), Yf = new Vector3(0, 1, -ROCK.lean).normalize(), Nf = new Vector3().crossVectors(Xf, Yf).normalize();
    const ls = key.dot(Xf), lf = key.dot(Yf), ln = key.dot(Nf), lp = Math.hypot(ls, lf);
    const rise = ln / lp, ds = ls / lp, df = lf / lp;
    const march = (k) => {
      const j = Math.floor(k / NS); if (j < 6) return 0.6;
      const s0 = S[k], f0 = F[k], d0 = D[k]; let lit = 1;
      for (let st = 1.2; st < 50; st *= 1.4) {
        const s1 = s0 + ds * st, f1 = f0 + df * st;
        const top = crestRel(Math.max(0, Math.min(ROCK.L, s1)) / ROCK.L) * ROCK.H;
        if (f1 > top + 2 || s1 < -10) break;
        const over = relief(s1, f1, true).d - (d0 + rise * st);
        if (over > 0) { lit = Math.min(lit, Math.max(0, 1 - over / 1.0)); if (lit <= 0) break; }
      }
      return lit;
    };
    for (let j = 0; j < NT; j += 2) { for (let i = 0; i < NS; i += 2) sh[j * NS + i] = march(j * NS + i); if (j % 70 === 68) yield; }
    for (let j = 0; j < NT; j += 2) for (let i = 1; i < NS; i += 2) { const k = j * NS + i; sh[k] = i + 1 < NS ? (sh[k - 1] + sh[k + 1]) / 2 : sh[k - 1]; }
    for (let j = 1; j < NT; j += 2) for (let i = 0; i < NS; i++) { const k = j * NS + i; sh[k] = j + 1 < NT ? (sh[k - NS] + sh[k + NS]) / 2 : sh[k - NS]; }
  }
  // the colour: mauve-pink-grey with brown patches, pale on the beds' backs and lips, dark in the clefts and joints,
  // varnish stains run down from the lips, pale lichen in blotches, a little grass and soil on the ledges up top
  yield; const C = new Float32Array(NS * NT * 3);
  const { mauve, pink, brown, pale, lichen, stain, grass } = palette;
  const c = { r: 0, g: 0, b: 0 }, mix = (y, k) => { k = MathUtils.clamp(k, 0, 1); c.r += (y.r - c.r) * k; c.g += (y.g - c.g) * k; c.b += (y.b - c.b) * k; };
  for (let k = 0; k < NS * NT; k++) {
    const s = S[k], f = F[k], t = Math.floor(k / NS) / (NT - 1);
    c.r = mauve.r; c.g = mauve.g; c.b = mauve.b;
    mix(pink, smooth(0.4, 0.65, fbm(cn, s * 0.006 + 2, f * 0.01, 3)) * 0.7);
    mix(brown, smooth(0.5, 0.75, fbm(cn2, s * 0.012 + 9, f * 0.016, 3)) * 0.6);
    // bed backs facing up catch more weathering: paler, and the lips paler still
    mix(pale, (0.15 + 0.35 * smooth(0.45, 0.7, fbm(cn2, s * 0.04, f * 0.04, 2))) * (1 - G[k]) * (0.5 + 0.5 * (1 - Bk[k])) + Lp[k] * 0.25);
    // lichen: pale grey-green blotches on the upper faces
    mix(lichen, smooth(0.62, 0.74, fbm(cn3, s * 0.08 + 3, f * 0.08, 3)) * (1 - G[k]) * 0.55);
    // stains: dark streaks run down the face, starting under the lips
    const streak = smooth(0.56, 0.72, fbm(cn2, s * 0.25 + 5, f * 0.015 + 3, 3)) * smooth(0.2, 0.5, t);
    mix(stain, streak * 0.4 + G[k] * 0.15);
    const ao = 1 - 0.2 * G[k] - 0.45 * J[k];
    c.r *= ao; c.g *= ao; c.b *= ao;
    const g = smooth(0.88, 0.97, t) * smooth(0.45, 0.6, fbm(cn, s * 0.05 + 30, f * 0.05, 2));
    mix(grass, g * 0.6);
    C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b;
  }
  yield; const UV = new Float32Array(NS * NT * 2);
  for (let k = 0; k < NS * NT; k++) { UV[k * 2] = (P[k * 3] + P[k * 3 + 2] * 0.3) / 14; UV[k * 2 + 1] = P[k * 3 + 1] / 14; }
  const idx = new Uint32Array((NS - 1) * (NT - 1) * 6); let q = 0;
  for (let j = 0; j < NT - 1; j++) for (let i = 0; i < NS - 1; i++) { const a0 = j * NS + i, b0 = a0 + 1, c0 = a0 + NS, d0 = c0 + 1; idx[q++] = a0; idx[q++] = b0; idx[q++] = c0; idx[q++] = b0; idx[q++] = d0; idx[q++] = c0; }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(P, 3)); geo.setAttribute('color', new Float32BufferAttribute(C, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(UV, 2)); geo.setAttribute('aSh', new Float32BufferAttribute(sh, 1));
  geo.setIndex(new Uint32BufferAttribute(idx, 1)); geo.computeVertexNormals();
  // the crest line: for each s, the highest point of the slab there (for the ruins and the path up top)
  const crest = (s) => {
    const i = Math.round((s - sMin) / (sMax - sMin) * (NS - 1)); let best = -1e9, bk = 0;
    for (let j = 0; j < NT; j++) { const k = j * NS + Math.max(0, Math.min(NS - 1, i)); if (P[k * 3 + 1] > best) { best = P[k * 3 + 1]; bk = k; } }
    return new Vector3(P[bk * 3], P[bk * 3 + 1], P[bk * 3 + 2]);
  };
  return { geometry: geo, crest };
}

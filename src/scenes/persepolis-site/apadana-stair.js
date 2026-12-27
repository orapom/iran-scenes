// The Apadana's two stairways (part 3, step 2): the east one with today's shelter roof over it, and the north one.
// Built in a stair frame (x out from the platform's face, z along the front, y the site's y), then turned and placed
// in the terrace frame (east: as is at u = +edge; north: turned 90° so x points north, at v = -edge).
//
// Plan (PLAN.md "Part 3"; A: four flights of 31 steps each, front 81.7 m in three equal parts; C: tread 0.40 m,
// flights 6.3 m wide, parapets 0.7 m):
//   the inner band (x 0-7) against the towers' faces: the two inner flights climb from the ends of the front toward
//   the middle over 12 m to the long landing before the portico; its outer parapet (x 6.3-7) is the wings' facade;
//   the outer band (x 7-14) in the middle third: the two outer flights climb from the ends of the middle third toward
//   the middle to the central projection of the landing (3.2 m wide); the outer parapet's face (x 14) is the
//   central facade.
// Every face that could be seen is built: treads and risers with worn nosings, the landings' slabs, the parapets'
// faces, tops and ends with their four-stepped merlons (each with a recess on both faces; many lost, some broken),
// the carved faces (apadana-relief.js) on the facades and on the parapets' faces over the flights: near, carved
// geometry; far, flat faces taking the same carving in the shader.
import { apadanaText } from './apadana-texts.js';
import { Group, Mesh, LOD, InstancedMesh, CylinderGeometry, BoxGeometry, Object3D, Vector2, Vector3, Quaternion, BufferGeometry, Matrix4, Float32BufferAttribute, DataTexture, RedFormat, UnsignedByteType, LinearFilter } from 'three';
import { terraceGroup, topH } from './frame.js';
import { GB } from './geo.js';
import { stoneMaterial, litMaterial, lampU } from './stone.js';
import { APA, at, floorY, rnd } from './apadana-plan.js';
import { apaMaterial, apaComplete } from './apadana-stone.js';
import { freshMats } from './complete-parapet.js';
import { reliefAtlas, ReliefBuilder, REG, TIP, ATLAS_M, ATLAS_MX, ATLAS_PX, ATLAS_PXX, DEPTH } from './apadana-relief.js';
import { solidsOf as solids } from './apadana-figures.js';
import { sculptMesh, sculptDetail } from './apadana-sculpt.js';
import { whole } from './slices.js';

// pass 5: the sculpted figures' fine carving (curls' spirals, lids, flutes, pleats, finger bands; finer than the
// mesh) as a detail map per kind of figure, made in the workers with its mesh, one slot each in one R8 texture
// shared by both stairways (60 slots of 384 x 672: people at 1.5 mm a texel, beasts at 2.6 mm); made when a figure
// of that kind first comes near, kept
const DW = 3840, DH = 4032, SW = 384, SH = 672, SLOT = new Map(), UPL = [];
let DET = null;
const detTex = () => {
  if (!DET) { DET = new DataTexture(new Uint8Array(DW * DH).fill(128), DW, DH, RedFormat, UnsignedByteType); DET.minFilter = DET.magFilter = LinearFilter; DET.generateMipmaps = false; DET.needsUpdate = true; }
  return DET;
};
const detailOf = (f, sol) => {
  let e = SLOT.get(f.key);
  if (!e) {
    const i = SLOT.size; if (i >= 60) return Promise.resolve(null);
    const st = f.kind === 'p' ? 0.0015 : 0.0026, x = (i % 10) * SW, y = Math.floor(i / 10) * SH;
    e = { x, y, st }; SLOT.set(f.key, e);
    e.p = sculptDetail(sol, st, SW, SH, null, f.s > 1 ? 0.003 : 0.0036).then((r) => { UPL.push({ x, y, d: r.d }); e.ms = r.ms; return e; });
  }
  return e.p;
};
// pass 5c: the heads' own detail map (the head part of a figure's mesh, HEAD_BOX at 0.65 mm a texel: the curls'
// spirals, the lids' creases, the nostril, the lips, the strands under the band), 60 slots of 340 x 508 in one R8
// texture (under 4096 a side for phones)
const HDW = 3400, HDH = 3048, HSW = 340, HSH = 508, HST = 0.00065, HSLOT = new Map(), HUPL = [];
let HDET = null;
const hdetTex = () => {
  if (!HDET) { HDET = new DataTexture(new Uint8Array(HDW * HDH).fill(128), HDW, HDH, RedFormat, UnsignedByteType); HDET.minFilter = HDET.magFilter = LinearFilter; HDET.generateMipmaps = false; HDET.needsUpdate = true; }
  return HDET;
};
const headDetailOf = (f, sol) => {
  if (!sol.head) return Promise.resolve(null);
  let e = HSLOT.get(f.key);
  if (!e) {
    const i = HSLOT.size; if (i >= 60) return Promise.resolve(null);
    const x = (i % 10) * HSW, y = Math.floor(i / 10) * HSH;
    e = { x, y, st: HST, box: sol.head }; HSLOT.set(f.key, e);
    e.p = sculptDetail(sol, HST, HSW, HSH, sol.head, 0.0022).then((r) => { HUPL.push({ x, y, d: r.d }); e.ms = r.ms; return e; });
  }
  return e.p;
};
const flushDet = (renderer) => {
  if (!renderer) return;
  if (UPL.length) {
    const T = detTex(); renderer.initTexture(T);
    while (UPL.length) { const q = UPL.shift(), src = new DataTexture(q.d, SW, SH, RedFormat, UnsignedByteType); src.needsUpdate = true; renderer.copyTextureToTexture(src, T, null, new Vector2(q.x, q.y)); src.dispose(); }
  }
  if (HUPL.length) {
    const T = hdetTex(); renderer.initTexture(T);
    while (HUPL.length) { const q = HUPL.shift(), src = new DataTexture(q.d, HSW, HSH, RedFormat, UnsignedByteType); src.needsUpdate = true; renderer.copyTextureToTexture(src, T, null, new Vector2(q.x, q.y)); src.dispose(); }
  }
};

const HF = APA.front / 2, HC = APA.centre / 2, RUN = APA.run, T = APA.tread;
const XI0 = 0, XI1 = APA.flightW, XP1 = APA.band, XO0 = APA.band, XO1 = APA.band + APA.flightW, XF = 2 * APA.band;   // 0, 6.3, 7, 7, 13.3, 14
const AL = HF - RUN;            // where the inner flights reach the landing (28.85)
const AP = HC - RUN;            // where the outer flights reach the projection (1.58)

// side: 'east' | 'north'; era: 'today' | 'complete' (as built: the same stair with the stone fresh and polished, every
// merlon whole, no losses on the reliefs (their own atlas, apadana-relief.js), no shelter; PLAN.md "Complete Apadana")
export const apadanaStair = whole(function* apadanaStair(side, era = 'today') {
  const C = era === 'complete';
  const site = terraceGroup(`apadana-${side}-stair`);
  const east = side === 'east';
  const local = new Group(); local.name = `apadana-${side}-stair-local`;
  // place: the stair frame's origin on the platform's face, on the stair's axis
  if (east) { const [tx, tz] = at(APA.edge, 0); local.position.set(tx, 0, tz); }
  else { const [tx, tz] = at(0, -APA.edge); local.position.set(tx, 0, tz); local.rotation.y = Math.PI / 2; }
  site.add(local);
  // levels: the courtyard at the front's foot, the floor at the top
  const y0 = east ? topH(APA.cx + APA.edge + 14, APA.cz) : topH(APA.cx, APA.cz - APA.edge - 14);
  const yt = east ? floorY(APA.edge) : floorY(0);
  const R = (yt - y0) / APA.steps;
  const worn = C ? 0 : east ? 0.08 : 0.75;   // the north stairway: weathered for centuries, the east one buried until the 1930s
  const r = rnd(east ? 5.1 : 6.3);

  // the step tops along z (|z|): inner flight (from the end of the front) and outer flight (from the middle third's end)
  const nosI = (az) => az >= HF ? y0 : az <= AL ? yt : y0 + R * Math.min(APA.steps, 1 + Math.floor((HF - az) / T));
  const nosO = (az) => az >= HC ? y0 : az <= AP ? yt : y0 + R * Math.min(APA.steps, 1 + Math.floor((HC - az) / T));
  // the smooth line under a parapet (its bed follows the nosings)
  const lineI = (az) => az >= HF ? y0 : az <= AL ? yt : y0 + (yt - y0) * (HF - az) / RUN;
  const lineO = (az) => az >= HC ? y0 : az <= AP ? yt : y0 + (yt - y0) * (HC - az) / RUN;

  const fresh = C ? freshMats() : null, fw = (m) => apaComplete(m, { light: false });
  const mStep = C ? fw(fresh.step) : stoneMaterial('step', { seed: east ? 5.3 : 6.1 }), mTop = C ? fw(fresh.top) : stoneMaterial('top', { seed: east ? 3.3 : 3.9 });
  const mWall = C ? fw(fresh.wall) : stoneMaterial('wall', { seed: east ? 2.2 : 2.9, footY: y0, courseH: 0.85, repair: east ? 0.03 : 0.08 });
  const mCarved = apaMaterial('carved', { seed: east ? 1.3 : 1.9, worn, footY: y0, fresh: C, stair: true, slabs: yt + 9 });
  const atlas = yield* reliefAtlas.steps(era);
  yield;
  const rOpts = { seed: east ? 1.3 : 1.9, worn, footY: y0, atlas: atlas.tex, texel: [1 / ATLAS_PXX, 1 / ATLAS_PX], atlasM: ATLAS_M, atlasMx: ATLAS_MX, depth: DEPTH, fresh: C, paint: atlas.paint };
  const mRelief = apaMaterial('relief', { ...rOpts, hole: true }), mFine = apaMaterial('relief', rOpts), mSculpt = apaMaterial('relief', { ...rOpts, sculpt: true });
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };

  // ------------------------------------------------------------------ the flights and landings
  const gs = new GB([['aStep', 2]]), gl = new GB(), gw = new GB();
  const bottom = y0 - 0.4;
  // one flight: across x0..x1, from |z| = zFoot down to zTop, mirrored by s; risers face toward the foot
  const flight = (x0, x1, zFoot, s) => {
    for (let k = 1; k <= APA.steps - 1; k++) {
      const za = zFoot - k * T, zb = zFoot - (k - 1) * T, y = y0 + k * R, yPrev = y0 + (k - 1) * R, nose = 0.035;
      const Z = (az) => s * az;
      const st = (a) => ({ aStep: [k + (s > 0 ? 0 : 100), a] });
      // tread (from the nosing back), rounded nosing, riser
      const q = (p0, p1, p2, p3, e0, e1, e2, e3) => { if (s > 0) gs.quad(p0, p1, p2, p3, null, e0, e1, e2, e3); else gs.quad(p0, p3, p2, p1, null, e0, e3, e2, e1); };
      q([x0, y, Z(za)], [x0, y, Z(zb - nose)], [x1, y, Z(zb - nose)], [x1, y, Z(za)], st(0), st(0), st(x1 - x0), st(x1 - x0));
      q([x0, y, Z(zb - nose)], [x0, y - nose, Z(zb)], [x1, y - nose, Z(zb)], [x1, y, Z(zb - nose)], st(0), st(0), st(x1 - x0), st(x1 - x0));
      q([x0, y - nose, Z(zb)], [x0, yPrev, Z(zb)], [x1, yPrev, Z(zb)], [x1, y - nose, Z(zb)], st(0), st(0), st(x1 - x0), st(x1 - x0));
    }
    // the last riser, from the 30th tread up to the landing's edge
    { const zb = zFoot - (APA.steps - 1) * T, yP = y0 + (APA.steps - 1) * R, Z = (az) => s * az, st = { aStep: [APA.steps + (s > 0 ? 0 : 100), 0] }, st1 = { aStep: [APA.steps + (s > 0 ? 0 : 100), x1 - x0] };
      if (s > 0) gs.quad([x0, yt, Z(zb)], [x0, yP, Z(zb)], [x1, yP, Z(zb)], [x1, yt, Z(zb)], null, st, st, st1, st1);
      else gs.quad([x0, yt, Z(zb)], [x1, yt, Z(zb)], [x1, yP, Z(zb)], [x0, yP, Z(zb)], null, st, st1, st1, st); }
  };
  for (const s of [1, -1]) {
    flight(XI0, XI1, HF, s);
    flight(XO0, XO1, HC, s);
    // the solid under each flight's foot step (its riser to the ground)
    const q = (p0, p1, p2, p3) => { if (s > 0) gw.quad(p0, p3, p2, p1); else gw.quad(p0, p1, p2, p3); };
    q([XI0, bottom, s * HF], [XI0, y0, s * HF], [XI1, y0, s * HF], [XI1, bottom, s * HF]);
    q([XO0, bottom, s * HC], [XO0, y0, s * HC], [XO1, y0, s * HC], [XO1, bottom, s * HC]);
  }
  // the long landing (inner band) and the central projection, in slabs (stone 'top')
  gl.quad([XI0, yt, -AL], [XI0, yt, AL], [XI1, yt, AL], [XI1, yt, -AL]);
  gl.quad([XI1, yt, -AP], [XI1, yt, AP], [XO1, yt, AP], [XO1, yt, -AP]);
  yield;
  local.add(shadowy(new Mesh(gs.build(), mStep)), shadowy(new Mesh(gl.build(), mTop)), shadowy(new Mesh(gw.build(), mWall)));

  // ------------------------------------------------------------------ the parapets: masonry bodies (faces, tops, ends)
  // a parapet between x0 and x1 along z from za to zb (both > 0 on the s side), its top at line(az) + h, its foot at
  // the ground (the facades) or at the flight; faces: which to build
  const gp = new GB();
  const par = (x0, x1, za, zb, topF, s, faces = 'oite') => {
    const n = Math.max(1, Math.ceil((zb - za) / 1.0));
    for (let i = 0; i < n; i++) {
      const a0 = za + (zb - za) * i / n, a1 = za + (zb - za) * (i + 1) / n, t0 = topF(a0), t1 = topF(a1);
      const Z0 = s * a0, Z1 = s * a1;
      const q = (p0, p1, p2, p3) => { if (s > 0) gp.quad(p0, p3, p2, p1); else gp.quad(p0, p1, p2, p3); };
      if (faces.includes('o')) q([x1, bottom, Z1], [x1, t1, Z1], [x1, t0, Z0], [x1, bottom, Z0]);          // outer (+x)
      if (faces.includes('i')) q([x0, bottom, Z0], [x0, t0, Z0], [x0, t1, Z1], [x0, bottom, Z1]);          // inner (-x)
      if (faces.includes('t')) q([x0, t0, Z0], [x1, t0, Z0], [x1, t1, Z1], [x0, t1, Z1]);                  // top
    }
    if (faces.includes('e')) { const Z = s * zb, t = topF(zb); const q = (p0, p1, p2, p3) => { if (s > 0) gp.quad(p0, p3, p2, p1); else gp.quad(p0, p1, p2, p3); }; q([x0, bottom, Z], [x0, t, Z], [x1, t, Z], [x1, bottom, Z]); }
  };
  const PH = 1.0;   // the parapets' height over the nosings
  for (const s of [1, -1]) {
    par(XI1, XP1, HC, HF, (a) => lineI(a) + PH, s);          // the wings' parapet = the wings' facade
    par(XI1, XP1, AP, HC, () => yt + PH, s, 'oit');           // on the landing's edge beside the outer flights
    par(XO1, XF, 0, HC, (a) => lineO(a) + PH, s);             // the outer parapet = the central facade
    // the end of the wing's parapet toward the middle third (seen over the outer flight's foot)
  }
  local.add(shadowy(new Mesh(gp.build(), apaMaterial('carved', { seed: east ? 1.3 : 1.9, worn, footY: y0, slabs: yt + PH, fresh: C }))));

  // ------------------------------------------------------------------ the merlons on every parapet
  {
    const gm = new GB([['aK', 1]]);
    const M = (x, y, z, keep) => {
      if (!keep.ok) return;
      // four steps; in the lower two a tall narrow niche within a niche on both faces (lv-general-default)
      const w = 0.76, h = 0.92, d = 0.6, hs = [0.4, 0.2, 0.2, 0.2], nw = 0.13, n2 = 0.065;
      for (let k = 0, yy = y; k < keep.tiers; k++) {
        const ww = w * (1 - k * 0.21) / 2, y1 = yy + h * hs[k], g = (a, b, c, e, f, q) => gm.box(a, b, c, e, z + f, z + q);
        if (k < 2) {
          const foot = k ? 0 : 0.09, cap = k ? (y1 - yy) * 0.6 : y1 - yy, X = (t) => [x - d / 2 + t, x + d / 2 - t];
          if (foot) g(...X(0), yy, yy + foot, -nw, nw);
          g(...X(0), yy, y1, -ww, -nw); g(...X(0), yy, y1, nw, ww); if (k) g(...X(0), yy + cap, y1, -nw, nw);
          g(...X(0.035), yy + foot, yy + cap, -nw, -n2); g(...X(0.035), yy + foot, yy + cap, n2, nw); if (k) g(...X(0.035), yy + cap - 0.045, yy + cap, -n2, n2);
          g(...X(0.075), yy + foot, yy + cap, -n2, n2);
        } else g(x - d / 2, x + d / 2, yy, y1, -ww, ww);
        yy = y1;
      }
    };
    const lostP = east ? 0.12 : 0.9;   // the north: nearly all lost (cm-08, cm-12: its parapet's top runs flat)
    const keepOf = () => { const q = r(); return C ? { ok: true, tiers: 4 } : { ok: q > lostP, tiers: q > lostP + (1 - lostP) * 0.25 ? 4 : 1 + Math.floor(r() * 3) }; };
    const row = (xc, za, zb, line, s) => { for (let a = za + 0.45; a < zb - 0.3; a += 0.84) M(xc, line(a) + PH - 0.02, s * a, keepOf()); };
    for (const s of [1, -1]) {
      row((XI1 + XP1) / 2, AP, HF, (a) => (a < HC ? yt : lineI(a)), s);
      row((XO1 + XF) / 2, 0, HC, lineO, s);
    }
    local.add(shadowy(new Mesh(gm.build(), mCarved)));
  }

  // ------------------------------------------------------------------ the carved faces
  // three levels (pass 3): far (beyond 70 m) flat faces, the carving drawn by the shader alone; mid, a 5 cm grid
  // displaced by the blurred heights; near (within 5 m of a face) a window 5 m long of 1.2 cm grid carved from the
  // crisp heights (an 8 mm box over them: the cut steep, no saw on the 1.2 cm grid), built when the camera comes close and moved with it, the mid mesh cut away under it
  const near = new ReliefBuilder(atlas), far = new ReliefBuilder(atlas), specs = [];
  // a panel on a face at x = X looking along nx (±1), from z = za to zb on side s (|z|), bottom/top as functions of |z|
  // the top of the wall a face belongs to, where the rain's stains start (apadana-stone.js)
  const crownAt = (X, az) => (X > XP1 + 1 || X === XO1 ? lineO(az) : az < HC ? yt : lineI(az)) + PH;
  const panel = (X, nx, s, za, zb, bot, top, reg, o = {}) => {
    const N = [nx, 0, 0], Tv = [0, 0, -nx];   // T = Y x N
    // the panel's left end as seen from the front: the end toward -T
    const zl = -nx > 0 ? Math.min(s * za, s * zb) : Math.max(s * za, s * zb);
    const len = zb - za, dir = Tv[2];         // walking along T moves z by dir per metre
    const azAt = (a) => Math.abs(zl + dir * a);
    // flip: the figures (drawn facing +T) face the middle and up the flights (|z| falling) unless told otherwise
    const flip = o.flip ?? dir !== -s;
    const spec = { O: [X + nx * 0.004, 0, zl], T: Tv, N, len, bottom: (a) => bot(azAt(a)), top: (a) => top(azAt(a)), reg, uOff: o.uOff ?? 0, scale: o.scale ?? 1, flip, worn: worn, crown: (a) => crownAt(X, azAt(a)) };
    near.panel({ ...spec, step: o.step ?? 0.05, blur: 0.012 }); far.panel({ ...spec, step: 0 });
    specs.push({ X, nx, zl, dir, spec, step: o.step ?? 0.05 });
  };
  // the registers (pass 3, cm-01's board): the delegations' wing bottom to top delegC, delegB, delegA (the numbering
  // runs from the top register down, column by column from the middle), each row laid from the middle end so the
  // order holds (uOff puts the row's +x end at the panel's middle end); the other wing: two of nobles, the king's
  // horses and chariots on top
  const RH = 1.0, BH = 0.1, AT = AL - 1.5, WL = AT - HC;
  const deleg = (s) => (east ? s > 0 : s < 0);
  yield;
  for (const s of [1, -1]) {
    const rows = deleg(s) ? ['delegC', 'delegB', 'delegA'] : ['dign', 'dign', 'royal'];
    yield;
    for (let k = 0; k < 3; k++) {
      yield; const yb = y0 + 0.05 + k * (RH + BH);
      panel(XP1, 1, s, HC, AT, () => yb, () => yb + RH, REG[rows[k]], { uOff: deleg(s) || rows[k] === 'royal' ? ATLAS_MX - 0.06 - WL : r() * 16 });
      panel(XP1, 1, s, HC, AT, () => yb + RH, () => yb + RH + BH, REG.rosette, { scale: 0.25 / BH, flip: false });
    }
    // near the end of each wing the field of a text (apadana-texts.js), as high as the three rows, a band of rosettes up its two sides
    panel(XP1, 1, s, AT, AL, () => y0 + 0.05, () => y0 + 0.05 + 3 * (RH + BH), REG.plain, { scale: 0.28, step: 0.4 });
    yield;
    { const t = apadanaText(side, s, C, { X: XP1 + 0.006, a: AT, b: AL, y0: y0 + 0.05, h: 3 * (RH + BH) }); if (t) local.add(t); }
    // the corners under the flights (cm-02, lv-general-default): the lion on the bull filling the high end, trees shrinking with the slope to
    // the low tip, the band of rosettes along the slope over them, and over that, on the parapet, a row of broader trees
    const corner = (X, line, a0, a1) => {
      const H1 = line(a0) - y0, full = (yt - y0), k = Math.min(1, H1 / full), ll = 4.6 * k, am = a0 + ll, sc = 0.75 / k, top = (a) => line(a) - 0.03, BD = 0.18;
      panel(X, 1, s, a0, am, () => y0 + 0.04, top, REG.lion, { uOff: REG.lion[2] - ll * sc, scale: sc, step: 0.035 });
      panel(X, 1, s, am, a1, () => y0 + 0.04, top, REG.corner, { scale: 0.75, uOff: TIP, step: 0.05 });
      panel(X, 1, s, a0, a1, top, (a) => top(a) + BD, REG.rosette, { scale: 0.25 / BD, flip: false, step: 0.06 });
      panel(X, 1, s, a0, a1, (a) => top(a) + BD, (a) => line(a) + PH, REG.parapet, { scale: 0.7 / (PH - BD + 0.03), step: 0.06 });
    };
    yield;
    corner(XP1, lineI, AL, HF);
    yield;
    corner(XF, lineO, 3.15, HC);
    panel(XF, 1, s, AP, 3.15, lineO, (a) => lineO(a) + PH, REG.parapet, { scale: 0.8, step: 0.06 });
    // the parapets' inner faces over the flights and the landing: guards climbing
    yield;
    panel(XI1, -1, s, AP, HF, (a) => (a < AL ? yt : lineI(a)), (a) => (a < AL ? yt : lineI(a)) + PH, REG.guards, { uOff: r() * 16, step: 0.07 });
    yield;
    panel(XO1, -1, s, 0.002, HC, lineO, (a) => lineO(a) + PH, REG.guards, { uOff: r() * 16, step: 0.07 });
    panel(XP1, 1, s, AP, HC, () => yt, () => yt + PH, REG.guards, { uOff: r() * 16, step: 0.07 });
  }
  // the central panel spans the axis: built once
  {
    const N = [1, 0, 0], Tv = [0, 0, -1], len = 6.3;
    const spec = { O: [XF + 0.004, 0, len / 2], T: Tv, N, len, bottom: () => y0 + 0.08, top: () => y0 + 2.08, reg: REG.centre, uOff: 0.85, scale: 1, flip: false, worn, crown: (a) => crownAt(XF, Math.abs(len / 2 - a)) };
    yield; near.panel({ ...spec, step: 0.04, blur: 0.012 }); yield; far.panel({ ...spec, step: 0 });
    specs.push({ X: XF, nx: 1, zl: len / 2, dir: -1, spec, step: 0.04 });
    // over it, up to the merlons: the winged ring between two sphinxes and palms (lv-central_frieze01)
    const l2 = 2 * AP, s2 = { ...spec, O: [XF + 0.004, 0, AP], len: l2, bottom: () => yt + PH - 1.3 * l2 / 4 - 0.05, top: () => yt + PH - 0.05, reg: REG.over, uOff: 0, scale: 4 / l2, crown: () => yt + PH };
    yield; near.panel({ ...s2, step: 0.04, blur: 0.012 }); yield; far.panel({ ...s2, step: 0 }); specs.push({ X: XF, nx: 1, zl: AP, dir: -1, spec: s2, step: 0.04 });
  }
  yield;
  const lod = new LOD(); lod.name = `apadana-${side}-reliefs`;
  const nearG = near.build(); yield; const mn = new Mesh(nearG, mRelief), mf = new Mesh(far.build(), mRelief); yield;
  mn.receiveShadow = mf.receiveShadow = true; mn.name = `apadana-${side}-reliefs-mid`;
  lod.addLevel(mn, 0); lod.addLevel(mf, 70);
  // the LOD's distance is taken from its position: put it at the stair's middle (the meshes keep their own frame)
  lod.position.set(10, yt, 0); mn.position.set(-10, -yt, 0); mf.position.set(-10, -yt, 0);
  local.add(lod);
  // the mid level made again once the sculpted figures are stamped into the atlas (a second or two after start)
  atlas.ready.then(() => setTimeout(async () => {   // the two stairs a moment apart, one panel per task, so no frame stalls
    const b = new ReliefBuilder(atlas);
    for (const sp of specs) { b.panel({ ...sp.spec, step: sp.step, blur: 0.012 }); await new Promise((r) => setTimeout(r, 0)); }
    mn.geometry.dispose(); mn.geometry = b.build(); win = null;
  }, east ? 30 : 300));
  // the near window: within 5 m of a carved face, a 5 m stretch of every panel on that face carved at 1.2 cm from the
  // atlas, and in it (pass 4) every figure whose whole width lies inside as its sculpted mesh (apadana-sculpt.js,
  // built in the workers when first wanted, kept for reuse), faded in by a dither; once a figure's mesh is in, the
  // window's carving is made again with that figure taken out (its ground only), so the mesh stands in its place
  const fine = new Mesh(new BufferGeometry(), mFine); fine.name = `apadana-${side}-reliefs-near`; fine.visible = false; fine.receiveShadow = true; fine.frustumCulled = false;
  local.add(fine);
  const figs = new Group(); figs.name = `apadana-${side}-reliefs-figures`; local.add(figs);
  const HW = 2.5, PRE = 4.2, SR = 2.2, cam = new Vector3(), hu = mRelief.userData.u, su = mSculpt.userData.u;
  let win = null, dirty = false, lastBuild = 0;
  const GEO = new Map();         // figure index -> { geo, pending, used }
  const SHOWN = new Map();       // placement key -> mesh
  const present = new Set();     // figure ids (index + 1) whose meshes are fully in
  const wantPre = new Set();
  const FIGS = atlas.figs, solidsOf = (f) => f.made || (f.made = solids(f));
  const geoOf = (fi) => {
    let e = GEO.get(fi);
    if (!e) {
      const f = FIGS[fi]; e = { geo: null, pending: true, used: performance.now() }; GEO.set(fi, e);
      su.aDet.value = detTex(); su.aDetH.value = hdetTex();
      Promise.all([sculptMesh(solidsOf(f), f.flakes || [], f.s > 1 ? 0.003 : 0.0036, () => !wantPre.has(fi)), detailOf(f, solidsOf(f))]).then(([g, det]) => {
        e.pending = false;
        if (!g) { GEO.delete(fi); return; }
        { // the detail map's place of every vertex: (u, v, metres a texel), 0 without one
          const p = g.attributes.position.array, n = p.length / 3, du = new Float32Array(n * 3), [bx0, by0] = solidsOf(f).box;
          const hv0 = g.userData.hv0 ?? n;
          if (det) for (let i = 0; i < hv0; i++) { du[i * 3] = (det.x + (p[i * 3] - bx0) / det.st) / DW; du[i * 3 + 1] = (det.y + (p[i * 3 + 1] - by0) / det.st) / DH; du[i * 3 + 2] = det.st; }
          g.setAttribute('aDu', new Float32BufferAttribute(du, 3));
          // the head part: its own map (aDu.z < 0 tells the shader), when it lands (made after the meshes)
          if (hv0 < n) headDetailOf(f, solidsOf(f)).then((hdet) => {
            if (!hdet || e.geo !== g) return;
            const [hx0, hy0] = hdet.box, A = g.attributes.aDu, du = A.array;   // (the attribute holds its own copy)
            for (let i = hv0; i < n; i++) { du[i * 3] = (hdet.x + (p[i * 3] - hx0) / hdet.st) / HDW; du[i * 3 + 1] = (hdet.y + (p[i * 3 + 1] - hy0) / hdet.st) / HDH; du[i * 3 + 2] = -hdet.st; }
            A.needsUpdate = true;
          });
        }
        // the atlas place of every vertex (for the shader's stone, staining and the carving's shadows), its height
        const p = g.attributes.position.array, n = p.length / 3, uv = new Float32Array(n * 2), hh = new Float32Array(n), tt = new Float32Array(n * 3), sc = new Float32Array(n).fill(1), kk = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const au = (((f.x + f.dir * f.s * p[i * 3]) % ATLAS_MX) + ATLAS_MX) % ATLAS_MX, av = f.foot - f.s * p[i * 3 + 1];
          uv[i * 2] = au / ATLAS_MX; uv[i * 2 + 1] = 1 - av / ATLAS_M; hh[i] = p[i * 3 + 2] / DEPTH; tt[i * 3] = f.dir;
        }
        g.setAttribute('aUv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aH', new Float32BufferAttribute(hh, 1));
        g.setAttribute('aT', new Float32BufferAttribute(tt, 3)); g.setAttribute('aSc', new Float32BufferAttribute(sc, 1)); g.setAttribute('aK', new Float32BufferAttribute(kk, 1));
        e.geo = g; site.userData.sculpted = (site.userData.sculpted || 0) + 1;
        if (win) win.need = true;
      });
    }
    e.used = performance.now();
    return e;
  };
  // the placements of the figures on one panel over its stretch a0..a1: [{ fi, key, m (Matrix4, figure -> stair frame) }]
  const up = (a, sp) => sp.spec.bottom(a);
  const placements = (sp, si, a0, a1, margin) => {
    const S = sp.spec, [ru0, rv0, rw, rh] = S.reg, out = [];
    for (let fi = 0; fi < FIGS.length; fi++) {
      const f = FIGS[fi]; if (f.kind === 'o' || f.v0 < rv0 - 1e-6 || f.v1 > rv0 + rh + 1e-6) continue;
      const bx = f.kind === 'p' ? [-0.2, 0.36] : [-0.36, 0.62];
      const uA = f.x + f.dir * f.s * bx[0] - ru0, uB = f.x + f.dir * f.s * bx[1] - ru0, u0 = Math.min(uA, uB), u1 = Math.max(uA, uB);
      if (u0 < 0 || u1 > rw) continue;
      for (let k = -3; k <= 3; k++) {
        const ua0 = (u0 - S.uOff + k * rw) / S.scale, ua1 = (u1 - S.uOff + k * rw) / S.scale;
        const A0 = S.flip ? S.len - ua1 : ua0, A1 = S.flip ? S.len - ua0 : ua1;
        if (A0 < Math.max(0, a0) + margin || A1 > Math.min(S.len, a1) - margin) continue;
        const uaO = (f.x - ru0 - S.uOff + k * rw) / S.scale, aO = S.flip ? S.len - uaO : uaO;
        const ax = f.dir * f.s / S.scale * (S.flip ? -1 : 1), sl = (up(Math.min(S.len, aO + 0.05), sp) - up(Math.max(0, aO - 0.05), sp)) / 0.1;
        const hgt = (rv0 + rh - f.foot) / S.scale, zs = 1 - S.worn * 0.5, Tt = S.T, Nn = S.N;
        const ox = S.O[0] + Tt[0] * aO, oz = S.O[2] + Tt[2] * aO, oy = up(aO, sp) + hgt;
        const m = new Matrix4().set(
          Tt[0] * ax, 0, Nn[0] * zs, ox,
          sl * ax, f.s / S.scale, 0, oy,
          Tt[2] * ax, 0, Nn[2] * zs, oz,
          0, 0, 0, 1);
        out.push({ fi, key: `${fi}:${si}:${k}`, m });
      }
    }
    return out;
  };
  const DBG = { clears: 0, upd: 0 }; site.userData.dbg2 = DBG;   // counters for the test scripts (window.__apa[side].userData.dbg2)
  let job = null;   // the fine mesh being built in slices: { it (generator), move (the window's new place or null) }
  const clearWin = () => { DBG.clears++; job = null; if (win) { fine.visible = false; hu.hL.value = 0; win = null; } for (const m of SHOWN.values()) figs.remove(m); SHOWN.clear(); present.clear(); figs.visible = false; };
  // the window's fine carving at 1.2 cm, in 0.3 m strips (a generator: yields between strips, so the build runs in slices
  // of a few ms over frames instead of one 30-60 ms stall); each panel's rows fixed for the whole window (no T-joints)
  function* fineGen(best, zc) {
    const pr = new Set(present), fb = new ReliefBuilder(atlas);
    const samp = pr.size ? (u, v, b) => atlas.sampleG(u, v, b, pr) : null, hide = pr.size ? (u, v) => atlas.nearG(u, v, pr) : null;
    for (const sp of specs) {
      if (sp.X !== best.X || sp.nx !== best.nx) continue;
      const ta = (zc - HW - sp.zl) / sp.dir, tb = (zc + HW - sp.zl) / sp.dir;
      const a0 = Math.max(0, Math.min(ta, tb)), a1 = Math.min(sp.spec.len, Math.max(ta, tb));
      if (a1 <= a0) continue;
      const S = sp.spec, ny = Math.max(1, ...Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * i / 8; return Math.ceil((S.top(a) - S.bottom(a)) / 0.012); }));
      const n = Math.max(1, Math.ceil((a1 - a0) / 0.3));
      for (let k = 0; k < n; k++) { fb.panel({ ...S, step: 0.012, a0: a0 + (a1 - a0) * k / n, a1: a0 + (a1 - a0) * (k + 1) / n, blur: 0.009, samp, hide, ny }); yield; }
    }
    return fb;
  }
  const startFine = (best, zc, move) => { job = { it: fineGen(best, zc), move, t: 0 }; };
  const stepFine = () => {
    if (!job) return;
    const t0 = performance.now();
    for (;;) {
      const r = job.it.next();
      if (r.done) {
        fine.geometry.dispose(); fine.geometry = r.value.build(); fine.visible = true;
        if (job.move) { const { c, t, n } = job.move; hu.hC.value.copy(c); hu.hT.value.copy(t); hu.hN.value.copy(n); hu.hL.value = HW - 0.005; }
        job.t += performance.now() - t0; DBG.bf = Math.max(DBG.bf || 0, job.t); DBG.nbf = (DBG.nbf || 0) + 1;
        job = null; lastBuild = performance.now(); break;
      }
      if (performance.now() - t0 > 4) { job.t += performance.now() - t0; DBG.slice = Math.max(DBG.slice || 0, performance.now() - t0); break; }
    }
  };
  const sculptOn = () => atlas.stamped;
  const updateWin = (camera, renderer) => {
    flushDet(renderer);
    DBG.upd++; DBG.kids = figs.children.length; DBG.fades = figs.children.map((m) => +m.userData.fade.toFixed(2)).slice(0, 4).join(',');
    local.updateWorldMatrix(true, false);
    cam.setFromMatrixPosition(camera.matrixWorld); local.worldToLocal(cam);
    let best = null, bd = 5;
    for (const sp of specs) {
      if ((cam.x - sp.X) * sp.nx < -0.05) continue;
      const a = Math.min(sp.spec.len, Math.max(0, (cam.z - sp.zl) / sp.dir));
      const yb = sp.spec.bottom(a), ytop = sp.spec.top(a), dy = Math.max(0, yb - cam.y, cam.y - ytop);
      const z = sp.zl + sp.dir * a, d = Math.hypot(cam.x - sp.X, dy, cam.z - z);
      if (d < bd) { bd = d; best = sp; }
    }
    if (!best) { clearWin(); return; }
    const zc = Math.round(cam.z / 0.5) * 0.5, now = performance.now();
    const moved = !win || win.X !== best.X || win.nx !== best.nx || Math.abs(win.zc - zc) >= 1.01;
    const cell = `${Math.round(cam.x * 2)},${Math.round(cam.y * 2)},${Math.round(cam.z * 2)}`;
    if (moved || win.need || win.cell !== cell) {
      if (moved) win = { X: best.X, nx: best.nx, zc }; win.need = false; win.cell = cell;
      const wz = win.zc;
      // which figures: inside the window (shown) and a little beyond (meshes made ahead)
      const want = new Map(); wantPre.clear();
      if (sculptOn()) specs.forEach((sp, si) => {
        if (sp.X !== best.X || sp.nx !== best.nx) return;
        const rng = (h) => { const ta = (wz - h - sp.zl) / sp.dir, tb = (wz + h - sp.zl) / sp.dir; return [Math.min(ta, tb), Math.max(ta, tb)]; };
        const [p0, p1] = rng(PRE); for (const q of placements(sp, si, p0, p1, 0)) wantPre.add(q.fi);
        // shown: the figures within SR of the camera (the rest of the window keeps its carving)
        const [a0, a1] = rng(HW); for (const q of placements(sp, si, a0, a1, 0.02)) { const e = q.m.elements, f = FIGS[q.fi]; if (Math.hypot(e[12] - cam.x, e[13] + 0.45 * f.s - cam.y, e[14] - cam.z) < SR) want.set(q.key, q); }
      });
      for (const fi of wantPre) geoOf(fi);
      site.userData.dbg = { want: want.size, pre: wantPre.size, geo: GEO.size, on: sculptOn(), ready: [...GEO.values()].filter((e) => e.geo).length, shown: SHOWN.size };
      for (const [key, m] of SHOWN) if (!want.has(key)) { figs.remove(m); SHOWN.delete(key); }
      const ids = new Set();
      for (const [key, q] of want) {
        const e = GEO.get(q.fi);
        if (!SHOWN.has(key) && e && e.geo) {
          const m = new Mesh(e.geo, mSculpt); m.matrixAutoUpdate = false; m.matrix.copy(q.m); m.receiveShadow = true; m.renderOrder = -1;   // drawn before the carving behind it, so the depth test spares its shading
          m.userData.fi = q.fi; m.userData.t0 = now; m.userData.fade = 0;
          m.userData.top = crownAt(best.X, Math.abs(q.m.elements[14])); m.onBeforeRender = () => { su.uFade.value = m.userData.fade; su.uTop.value = m.userData.top; mSculpt.uniformsNeedUpdate = true; };
          figs.add(m); SHOWN.set(key, m);
        }
      }
      for (const m of SHOWN.values()) if (m.userData.fade >= 1) ids.add(m.userData.fi + 1);
      for (const id of [...present]) if (!ids.has(id)) { present.delete(id); dirty = true; }
      figs.visible = true;
      if (moved) {
        const c = new Vector3(best.X, yt, wz), t = new Vector3(0, 0, 1), n = new Vector3(best.nx, 0, 0);
        local.localToWorld(c); t.transformDirection(local.matrixWorld); n.transformDirection(local.matrixWorld);
        startFine(best, wz, { c, t, n }); dirty = false;
      }
    }
    // the fade: 0.5 s from the dither to whole; then the window's carving under it is taken out
    for (const m of SHOWN.values()) if (m.userData.fade < 1) { m.userData.fade = Math.min(1, (now - m.userData.t0) / 500); if (m.userData.fade >= 1) { present.add(m.userData.fi + 1); dirty = true; } }
    if (dirty && win && !job && now - lastBuild > 250) { startFine(best, win.zc, null); dirty = false; }
    stepFine();
    // the meshes no longer near: freed, keeping the most recent
    if (GEO.size > 180) { const old = [...GEO.entries()].filter(([fi, e]) => e.geo && !wantPre.has(fi)).sort((a, b) => a[1].used - b[1].used); for (const [fi, e] of old.slice(0, GEO.size - 140)) { e.geo.dispose(); GEO.delete(fi); } }
  };
  mn.onBeforeRender = (renderer, scene, camera) => updateWin(camera, renderer);
  mf.onBeforeRender = () => clearWin();

  // ------------------------------------------------------------------ the shelter roof over the east stairway (today)
  // the shelter a sibling of the stone, not a child, so explore mode can walk the steps under it (ground = the stone)
  if (east && !C) { const roof = new Group(); roof.position.copy(local.position); roof.rotation.copy(local.rotation); roof.add(shelter(yt)); site.add(roof); }

  site.userData = { y0, yt, R, local, reliefs: lod, reliefsNear: fine, reliefFigures: figs, atlas };
  site.userData.present = present;
  if (typeof location !== 'undefined' && /[?&]debug=1/.test(location.search)) (window.__apa || (window.__apa = {}))[side] = site;   // for the test scripts
  return site;
});

// a steel space frame on round posts, ≈ 88 x 16.7 m (satellite), its underside ~6.6 m over the landing (photos);
// light grey tubes in a 2.4 m square grid, the bottom grid offset by half, diagonals between; a pale corrugated sheet
// on top; posts along both long sides
function shelter(yt) {
  const g = new Group(); g.name = 'apadana-shelter';
  const steel = litMaterial({ color: 0xd8dadc, roughness: 0.5, metalness: 0.08 });
  const sheet = litMaterial({ color: 0xdcdcd8, roughness: 0.7, metalness: 0.05, emissive: 0x000000 });
  const x0 = -1.6, x1 = 15.1, z0 = -44, z1 = 44, M = 2.4, yb = yt + 6.6, ytp = yb + 1.5;
  const nx = Math.round((x1 - x0) / M), nz = Math.round((z1 - z0) / M);
  const mx = (x1 - x0) / nx, mz = (z1 - z0) / nz;
  const members = [];
  const add = (a, b, r = 0.045) => members.push([a, b, r]);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const p = [x0 + i * mx, ytp, z0 + j * mz];
    if (i < nx) add(p, [p[0] + mx, ytp, p[2]]);
    if (j < nz) add(p, [p[0], ytp, p[2] + mz]);
    if (i < nx && j < nz) {
      const c = [p[0] + mx / 2, yb, p[2] + mz / 2];
      add(p, c, 0.035); add([p[0] + mx, ytp, p[2]], c, 0.035); add([p[0], ytp, p[2] + mz], c, 0.035); add([p[0] + mx, ytp, p[2] + mz], c, 0.035);
      if (i < nx - 1) add(c, [c[0] + mx, yb, c[2]]);
      if (j < nz - 1) add(c, [c[0], yb, c[2] + mz]);
    }
  }
  // posts: along both sides every ~11 m, from the ground (or the landing) to the bottom grid, with a head of struts
  for (let z = z0 + mz / 2; z < z1; z += mz * 5) {
    for (const [x, yf] of [[x0 + mx / 2, yt], [x1 - mx / 2, 0]]) {
      add([x, yf - 0.3, z], [x, yb, z], 0.16);
      for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) add([x, yb - 1.4, z], [x + dx * mx / 2, yb, z + dz * mz / 2], 0.06);
    }
  }
  const geo = new CylinderGeometry(1, 1, 1, 6, 1, true);
  const im = new InstancedMesh(geo, steel, members.length);
  const o = new Object3D(), up = new Vector3(0, 1, 0), d = new Vector3(), q = new Quaternion();
  members.forEach(([a, b, rr], i) => {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); d.normalize();
    q.setFromUnitVectors(up, d); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.copy(q); o.scale.set(rr, L, rr); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  // the sheet: a shallow box over the top grid, a little overhang
  const sb = new Mesh(new BoxGeometry(x1 - x0 + 0.6, 0.12, z1 - z0 + 0.6), sheet);
  // its underside, white in photos, lit by the sunlit courtyard below: a little bounce by day, none at night
  sb.onBeforeRender = () => { sheet.emissive.setRGB(0.33, 0.32, 0.30).multiplyScalar((1 - lampU.lampK.value) * lampU.sunB.value); };
  sb.position.set((x0 + x1) / 2, ytp + 0.12, (z0 + z1) / 2); sb.castShadow = true; sb.receiveShadow = true; g.add(sb);
  g.userData.members = members.length;
  return g;
}

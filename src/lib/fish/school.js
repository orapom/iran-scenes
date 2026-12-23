// makeFish: fish (and dolphins, turtles, jellyfish) of one or more species living one way (school, single, reef,
// bottom, jump, pod, drift), simulated on the CPU at 20 Hz and drawn instanced (two meshes per species: near and far
// detail). Each animal steers toward a desired velocity (boids, wander, hover, graze, surface, leap) relative to the
// water, which may flow (`current`); the shader does the swimming. Where they touch or break the surface they leave
// rings, foam and spray; over a floor in clear water they cast soft shadows. See README.md for the options.
import { Group, InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, Vector3, Color } from 'three';
import { SPECIES } from './species.js';
import { fishGeometry } from './geometry.js';
import { fishMaterial, WATER } from './material.js';
import { skinTexture, rngOf } from './paint.js';
import { makeSurface } from './surface.js';

const TAU = Math.PI * 2, G = 9.81;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

const GEO = new Map();
function baseGeometry(name, lod) {
  const key = `${name}:${lod}`;
  if (!GEO.has(key)) GEO.set(key, fishGeometry(SPECIES[name], lod));
  const src = GEO.get(key), g = src.clone();   // attributes are shared by reference after clone? no: clone copies arrays; fine at this size
  g.userData = src.userData;
  return g;
}

// water: a level (number) or { y, color, ext | clarity (m of visibility) }
export const WATERS = {
  gulf: { color: '#1a6f78', ext: [0.32, 0.075, 0.06] },        // clear turquoise over sand and reef
  'gulf-open': { color: '#155a6e', ext: [0.36, 0.1, 0.085] },
  caspian: { color: '#2f5a55', ext: [0.5, 0.2, 0.22] },         // greener, less clear
  river: { color: '#4b5a3a', ext: [0.9, 0.65, 0.75] },          // green-brown, a metre or two of sight
  wetland: { color: '#4d5634', ext: [1.3, 0.95, 1.1] },
};
function waterOf(w) {
  if (w == null) return null;
  if (typeof w === 'number') w = { y: w };
  const base = typeof w.type === 'string' ? WATERS[w.type] : null;
  const ext = w.ext || (w.clarity ? [3.2 / w.clarity, 0.9 / w.clarity, 0.75 / w.clarity] : base?.ext || WATERS.gulf.ext);
  return { y: w.y ?? 0, color: new Color(w.color || base?.color || WATERS.gulf.color), ext };
}

// a horizontal area { x: [x0, x1], z: [z0, z1] } or { center: [x, z], r }
function areaOf(a) {
  a = a || { center: [0, 0], r: 15 };
  const A = { round: !!a.center };
  if (a.center) { A.cx = a.center[0]; A.cz = a.center[a.center.length === 3 ? 2 : 1]; A.r = a.r ?? 15; A.x0 = A.cx - A.r; A.x1 = A.cx + A.r; A.z0 = A.cz - A.r; A.z1 = A.cz + A.r; }
  else { A.x0 = a.x[0]; A.x1 = a.x[1]; A.z0 = a.z[0]; A.z1 = a.z[1]; A.cx = (A.x0 + A.x1) / 2; A.cz = (A.z0 + A.z1) / 2; A.r = Math.min(A.x1 - A.x0, A.z1 - A.z0) / 2; }
  // how far outside (negative inside) and the way back in
  A.out = (x, z, m, v) => {
    if (A.round) { const dx = x - A.cx, dz = z - A.cz, d = Math.hypot(dx, dz) || 1e-6; v.set(-dx / d, 0, -dz / d); return d - (A.r - m); }
    const ox = x < A.x0 + m ? A.x0 + m - x : x > A.x1 - m ? A.x1 - m - x : 0, oz = z < A.z0 + m ? A.z0 + m - z : z > A.z1 - m ? A.z1 - m - z : 0;
    const d = Math.hypot(ox, oz); if (d > 0) v.set(ox / d, 0, oz / d); return d > 0 ? d : -1;
  };
  A.rand = (rnd, m = 0) => {
    if (A.round) { const r = Math.sqrt(rnd()) * Math.max(0, A.r - m), t = rnd() * TAU; return [A.cx + Math.cos(t) * r, A.cz + Math.sin(t) * r]; }
    return [A.x0 + m + rnd() * Math.max(0, A.x1 - A.x0 - 2 * m), A.z0 + m + rnd() * Math.max(0, A.z1 - A.z0 - 2 * m)];
  };
  return A;
}

export function makeFish(o = {}) {
  const seed = o.seed ?? 1, rnd = rngOf(seed), R = (a, b) => a + rnd() * (b - a);
  const mix = typeof o.species === 'string' ? [[o.species, 1]] : Array.isArray(o.species) ? o.species.map((s) => [s, 1]) : Object.entries(o.species || { sardine: 1 });
  for (const [n] of mix) if (!SPECIES[n]) throw new Error(`fish: no species "${n}"`);
  const wsum = mix.reduce((s, [, w]) => s + w, 0);
  const pick = () => { let r = rnd() * wsum; for (const [n, w] of mix) { if ((r -= w) <= 0) return n; } return mix[mix.length - 1][0]; };
  const S0 = SPECIES[mix[0][0]];
  const mode = o.mode || S0.life.mode;
  const still = !!o.still;
  const water = waterOf(o.water ?? 0);
  const wy = water.y;
  const floorFn = typeof o.floor === 'function' ? o.floor : typeof o.floor === 'number' ? () => o.floor : () => wy - 60;
  const hasFloor = o.floor != null;
  const area = areaOf(o.area);
  const dep = o.depth == null ? S0.life.depth : typeof o.depth === 'number' ? [o.depth, o.depth] : o.depth;
  const current = new Vector3(o.current?.[0] || 0, 0, o.current?.[1] || 0);
  const count = o.count ?? 20;
  const sizeMul = o.size ?? 1;
  const rate = o.rate ?? 1;   // scales how often they rise, leap and breathe
  const lodNear = o.lod?.near ?? 35, lodClose = o.lod?.close ?? 9, simNear = o.lod?.sim ?? 40, lodFixed = o.lod?.fixed, cull = o.lod?.cull ?? 900;
  const group = new Group(); group.name = 'fish';

  // shared water uniforms: the last makeFish with water wins (one water per scene)
  WATER.uWaterOn.value = o.water === false ? 0 : 1; WATER.uWaterY.value = wy; WATER.uWaterCol.value.copy(water.color); WATER.uExt.value.set(...water.ext);
  const baseWaterCol = water.color.clone();
  const extAvg = (water.ext[0] + water.ext[1] + water.ext[2]) / 3;   // shadows fade in murky water (light and view both cross it)

  // ---- animals and their kinds
  const kinds = new Map(), fish = [];
  for (let i = 0; i < count; i++) {
    const name = pick(), S = SPECIES[name];
    if (!kinds.has(name)) kinds.set(name, { name, S, cap: 0 });
    kinds.get(name).cap++;
    const sc = sizeMul * R(0.85, 1.12) * (o.sizes?.[name] ?? 1);
    fish.push({ i, name, S, sw: S.swim, life: S.life, sc, L: S.L * sc,
      p: new Vector3(), v: new Vector3(), f: new Vector3(0, 0, 1), des: new Vector3(), target: new Vector3(),
      state: 'swim', plan: 'cruise', timer: R(0, 4), ph: R(0, TAU), amp: 0, bend: 0, fph: R(0, TAU), famp: 0, sbend: 0, head: 0,
      yaw: 0, yawRate: 0, roll: 0, rollT: 0, pitchX: 0, cruise: R(0.8, 1.2), grp: null, k: 0, lastRing: -9, hz: 1, touch: false, seed: rnd() * 100 });
  }
  for (const k of kinds.values()) {
    const tex = skinTexture(k.name, k.S);
    k.lods = ['close', 'near', 'far'].map((lod) => {
      const g = baseGeometry(k.name, lod);
      const a1 = new InstancedBufferAttribute(new Float32Array(k.cap * 4), 4), a2 = new InstancedBufferAttribute(new Float32Array(k.cap * 4), 4);
      a1.setUsage(DynamicDrawUsage); a2.setUsage(DynamicDrawUsage);
      g.setAttribute('aSwim', a1); g.setAttribute('aSwim2', a2);
      return { g, a1, a2, tris: g.userData.tris };
    });
    k.mat = fishMaterial(k.S, tex, k.lods[0].g.userData);
    for (const l of k.lods) {
      l.mesh = new InstancedMesh(l.g, k.mat, k.cap); l.mesh.frustumCulled = false; l.mesh.instanceMatrix.setUsage(DynamicDrawUsage); l.mesh.name = `fish:${k.name}`;
      if (k.S.kind === 'jelly') l.mesh.renderOrder = 2;
      group.add(l.mesh);
    }
    k.hb = k.lods[0].g.userData.hb;
  }
  for (const b of fish) b.hb = kinds.get(b.name).hb * b.sc;

  // surface effects (rings, foam, spray) and floor shadows
  const shadowsOn = o.shadows ?? hasFloor;
  // the surface (rings, foam, spray, floor shadows): this group's own, or one shared by several (o.surface: what
  // makeSurface returns, sized for all their shadows) - fewer draw calls
  const surf = o.water === false ? null : o.surface || makeSurface({ y: wy, shadows: shadowsOn ? count : 0, rings: o.rings ?? 96 });
  const own = surf && !o.surface ? surf : null;
  if (own) for (const m of own.group) group.add(m);
  const shadowing = shadowsOn && !!surf?.shadowMesh;
  const sun = (o.sun ? new Vector3().copy(o.sun) : new Vector3(0.35, 1, 0.25)).normalize();
  // under water the light is bent steeper (Snell, n = 1.33): the shadow's offset per metre of height
  const sinA = Math.hypot(sun.x, sun.z), sinW = sinA / 1.33, tanW = sinW / Math.sqrt(1 - sinW * sinW);
  const shOff = sinA > 1e-4 ? new Vector3(-sun.x / sinA * tanW, 0, -sun.z / sinA * tanW) : new Vector3();
  let sparkle = o.sparkle ? 1 : 0, nightNow = 0;

  // ---- depth band for a point
  const yTop = (b) => wy - Math.max(dep[0], b.hb * 1.3);
  const yBot = (b, x, z) => Math.max(wy - dep[1], (x === b.p.x && z === b.p.z && b.floorY != null ? b.floorY : floorFn(x, z)) + b.hb + 0.15 * b.L + 0.05);

  // ---- groups: schools and pods share a wandering target
  const groups = [];
  const startP = (b, gx, gz, spread) => {
    const [x, z] = gx == null ? area.rand(rnd, 1) : [gx + R(-spread, spread), gz + R(-spread, spread)];
    b.p.set(x, 0, z); b.p.y = R(yBot(b, x, z), yTop(b)); if (b.p.y > yTop(b)) b.p.y = (yTop(b) + yBot(b, x, z)) / 2;
    const a = R(0, TAU); b.f.set(Math.sin(a), 0, Math.cos(a)); b.yaw = a;
    b.v.copy(b.f).multiplyScalar(b.sw.speed[1] * 0.5);
  };
  const newTarget = (T, b, m = 2) => { const [x, z] = area.rand(rnd, m); T.set(x, 0, z); T.y = R(yBot(b, x, z), yTop(b)); if (T.y > yTop(b)) T.y = (yTop(b) + yBot(b, x, z)) / 2; return T; };

  if (mode === 'school' || mode === 'jump') {
    const size = o.schoolSize ?? (count > 220 ? Math.ceil(count / Math.ceil(count / 180)) : count);
    for (let i = 0; i < fish.length; i += size) {
      const gb = fish.slice(i, i + size), G = { fish: gb, T: new Vector3(), timer: R(4, 12), c: new Vector3(), vel: new Vector3() };
      newTarget(G.T, gb[0], 3);
      const [cx, cz] = area.rand(rnd, 3), spread = Math.cbrt(gb.length) * (gb[0].life.school || 1.2) * gb[0].L * 1.5;
      gb.forEach((b, k) => { b.grp = G; b.k = k; startP(b, cx, cz, spread); b.plan = 'school'; });
      groups.push(G);
    }
  } else if (mode === 'pod') {
    const ps = o.podSize || [3, 7];
    let i = 0;
    while (i < fish.length) {
      const n = Math.min(fish.length - i, Math.round(R(ps[0], ps[1]))), gb = fish.slice(i, i + n); i += n;
      const G = { fish: gb, T: new Vector3(), timer: R(5, 15), breathe: R(2, 8), c: new Vector3() };
      newTarget(G.T, gb[0], 5);
      const [cx, cz] = area.rand(rnd, 5);
      gb.forEach((b, k) => { b.grp = G; b.k = k; startP(b, cx, cz, 4); b.plan = 'pod'; });
      groups.push(G);
    }
  } else {
    let lead = null;
    for (const b of fish) {
      if (mode === 'reef' && b.life.pairs && lead && rnd() < 0.8) { startP(b, lead.p.x, lead.p.z, 0.5); b.p.y = lead.p.y; b.mate = lead; lead = null; }
      else { startP(b); lead = b; }
      if (mode === 'reef' || mode === 'bottom') b.p.y = Math.min(yTop(b), yBot(b, b.p.x, b.p.z) + R(0.1, 1.2));
      b.home = b.p.clone(); newTarget(b.target, b); b.plan = b.life.lurk ? 'hover' : 'cruise';
      b.breath = b.life.breathe ? R(5, b.life.breathe[1]) : 1e9;
    }
  }

  // ---- neighbours (schools): a hash grid per step
  // numeric keys, arrays reused between steps (no garbage)
  const grid = new Map(), pool = [];
  let cell = 1, used = 0;
  const key = (ix, iy, iz) => ((ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791)) | 0;
  function buildGrid() {
    for (const a of grid.values()) { a.length = 0; pool.push(a); }
    grid.clear();
    if (mode !== 'school' && mode !== 'jump') return;
    cell = Math.max(0.2, S0.L * (S0.life.school || 1.5) * 3.2);
    for (const b of fish) {
      if (b.state !== 'swim') continue;
      b.gx = Math.floor(b.p.x / cell); b.gy = Math.floor(b.p.y / cell); b.gz = Math.floor(b.p.z / cell);
      const k = key(b.gx, b.gy, b.gz);
      let a = grid.get(k); if (!a) grid.set(k, a = pool.pop() || []); a.push(b);
    }
  }
  const sep = new Vector3(), ali = new Vector3(), coh = new Vector3(), tmp = new Vector3(), tmp2 = new Vector3(), inw = new Vector3();
  function boids(b, out) {
    const sp = b.life.school || 1.2, rs = b.L * sp, rn = cell;
    sep.set(0, 0, 0); ali.set(0, 0, 0); coh.set(0, 0, 0);
    let n = 0;
    const cx = b.gx, cy = b.gy, cz = b.gz, rn2 = rn * rn, px = b.p.x, py = b.p.y, pz = b.p.z;
    outer: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const a = grid.get(key(cx + dx, cy + dy, cz + dz)); if (!a) continue;
      for (let i = 0; i < a.length; i++) {
        const c = a[i];
        if (c === b || c.grp !== b.grp) continue;
        const ex = px - c.p.x, ey = py - c.p.y, ez = pz - c.p.z, d2 = ex * ex + ey * ey + ez * ez;
        if (d2 > rn2 || d2 < 1e-10) continue;
        if (d2 < rs * rs) { const d = Math.sqrt(d2), w = (rs - d) / (d * rs); sep.x += ex * w; sep.y += ey * w; sep.z += ez * w; }
        ali.add(c.v); coh.add(c.p); n++;
        if (n >= 7) break outer;
      }
    }
    out.set(0, 0, 0);
    const cr = b.sw.speed[1] * b.cruise;
    if (n) {
      coh.multiplyScalar(1 / n).sub(b.p);
      ali.multiplyScalar(1 / n);
      const loose = b.life.loose ? 0.5 : 1;
      out.addScaledVector(sep, cr * 2.2).addScaledVector(ali, 0.9 * loose).addScaledVector(coh, 0.6 * loose / Math.max(0.3, b.L));
    }
    return n;
  }

  // ---- events: leaps, rises, breathing
  function ringAt(b, size, life = 3, strength = 0.55) { if (surf) surf.ring(b.p.x, b.p.z, size, life, strength); }
  function launch(b, high = 1) {
    // a leap: the fish must be near the surface, it goes up and out at a steep angle
    b.plan = 'launch'; b.timer = 1.2;
    b.leapV = Math.sqrt(2 * G * Math.min(b.S.kind === 'dolphin' ? 3 : 1.2, R(0.25, 0.8) * high * (b.S.kind === 'dolphin' ? 1.6 : Math.min(1.5, Math.max(0.6, b.L / 0.35)))));   // mullet 0.2-1 m, dolphins up to 3 m
  }
  function enterAir(b) {
    b.state = 'air'; b.p.y = wy + 0.001;
    const hs = Math.max(0.6, Math.hypot(b.v.x, b.v.z));
    tmp.set(b.f.x, 0, b.f.z).normalize();
    b.v.set(tmp.x * hs * 0.8, b.leapV, tmp.z * hs * 0.8);
    b.rollT = (b.S.kind === 'dolphin' ? R(-0.3, 0.3) : (rnd() < 0.5 ? -1 : 1) * R(0.4, 1.5));
    if (surf) { surf.splash(b.p.x, b.p.z, { n: Math.round(8 + 30 * b.L), speed: 1.5 + b.L, size: 0.012 + b.L * 0.012, dir: b.v }); surf.ring(b.p.x, b.p.z, 0.4 + b.L * 1.5, 3, 0.5); }
  }
  function enterWater(b) {
    b.state = 'swim'; b.p.y = wy - 0.01;
    const big = b.L * Math.abs(b.v.y);
    if (surf) {
      surf.splash(b.p.x, b.p.z, { n: Math.round(14 + 40 * big), speed: 1.2 + big * 1.5, size: 0.014 + b.L * 0.015, spread: 0.8 });
      surf.ring(b.p.x, b.p.z, 0.6 + big * 1.2, 3.5, 0.7); surf.foam(b.p.x, b.p.z, 0.2 + big * 0.4, 2 + big, 0.8);
    }
    b.v.multiplyScalar(0.45); b.rollT = 0;
    b.plan = b.grp ? (mode === 'pod' ? 'pod' : 'school') : 'cruise';
    if (mode === 'jump' && rnd() < 0.35) { b.plan = 'again'; b.timer = R(0.2, 0.7); }   // mullet often jump twice or three times running
  }

  // ---- one fish's wish
  const flee = new Vector3();
  function desire(b, h, clock) {
    const cr = b.sw.speed[1] * b.cruise, D = b.des;
    switch (b.plan) {
      case 'school': {
        // neighbours every other step, half the school each time (the steering is kept in between)
        if (!b.bo) { b.bo = new Vector3(); b.bn = 0; }
        if (b.gx != null && ((b.i + nStep) & 1) === 0) { b.bn = boids(b, b.bo); }
        const n = b.bn; D.copy(b.bo);
        const G = b.grp; tmp.subVectors(G.T, b.p);
        const d = tmp.length(); if (d > 1e-4) D.addScaledVector(tmp, (n ? 0.35 : 1.2) * cr / Math.max(1, d) * Math.min(1, d));
        D.addScaledVector(b.f, cr * 0.6);
        break;
      }
      case 'pod': {
        const G = b.grp; tmp.subVectors(G.T, b.p); tmp.y = 0;
        const d = tmp.length(); D.set(0, 0, 0); if (d > 1e-3) D.addScaledVector(tmp, cr / d);
        for (const c of G.fish) if (c !== b) { tmp.subVectors(b.p, c.p); const e = tmp.length(); if (e < b.L * 1.6 && e > 1e-3) D.addScaledVector(tmp, cr * (b.L * 1.6 - e) / (e * b.L)); else if (e > b.L * 6) D.addScaledVector(tmp, -cr * 0.08 / e); }
        D.y = (b.cruiseY ?? (b.cruiseY = R(yBot(b, b.p.x, b.p.z), yTop(b)))) - b.p.y;
        break;
      }
      case 'surf': {   // a dolphin's roll at the surface: up, out (blow), over and down again
        b.timer += h; const T = b.surfT, t = b.timer / T, d0 = b.surfD;
        const y = wy - d0 + (d0 - b.hb * 0.55) * Math.sin(Math.PI * Math.min(1, t));   // the back, blowhole and fin break the surface, not the whole animal
        D.copy(b.f).setY(0).normalize().multiplyScalar(b.sw.speed[1] * 0.9); D.y = (y - b.p.y) * 4;
        if (!b.blown && b.p.y + b.hb > wy) { b.blown = true; if (surf) { surf.splash(b.p.x + b.f.x * b.L * 0.2, b.p.z + b.f.z * b.L * 0.2, { n: 40, speed: 2.2, size: 0.09, life: 1.6, mist: true }); surf.ring(b.p.x, b.p.z, 1.6, 4, 0.5); surf.foam(b.p.x, b.p.z, 0.5, 2, 0.4); } }
        if (b.blown && !b.under && t > 0.75) { b.under = true; if (surf) surf.ring(b.p.x - b.f.x * b.L * 0.3, b.p.z - b.f.z * b.L * 0.3, 1.4, 4, 0.45); }
        if (t >= 1) { b.plan = 'pod'; b.cruiseY = null; }
        return;
      }
      case 'hover': {
        b.timer -= h;
        tmp.subVectors(b.home, b.p); D.copy(tmp).multiplyScalar(0.25);
        if (b.timer < 0) { if (rnd() < 0.5) { b.plan = 'cruise'; newTarget(b.target, b); b.target.lerp(b.home, 0.6); } b.timer = R(4, 14); b.hoverYaw = R(-1, 1); }
        b.yawWish = (b.yawWish || 0) + (b.hoverYaw || 0) * h * 0.15;
        D.x += Math.sin(b.yawWish) * 0.02; D.z += Math.cos(b.yawWish) * 0.02;
        break;
      }
      case 'graze': {   // nose to the floor: pick, back off, pick again
        b.timer -= h; tmp.subVectors(b.target, b.p); D.copy(tmp).multiplyScalar(0.8);
        if (D.length() > cr * 0.4) D.setLength(cr * 0.4);
        b.pitchX = b.p.distanceTo(b.target) < b.L * 0.8 ? -0.6 : -0.2;
        if (b.timer < 0) { b.plan = 'cruise'; b.pitchX = 0; newTarget(b.target, b); }
        break;
      }
      case 'rise': {   // up to take something off the surface, then back down
        // swim on, slowly, climbing at a slant (fish tilt up to take something, they do not stand on their tails)
        tmp.copy(b.f).setY(0); if (tmp.lengthSq() < 1e-6) tmp.set(0, 0, 1); tmp.normalize();
        D.copy(tmp).multiplyScalar(cr * 0.6); D.y = Math.min(cr * 0.45, (wy - b.hb * 0.4 - b.p.y) * 1.5 + 0.05);
        if ((b.timer -= h) < -6) { b.plan = 'cruise'; newTarget(b.target, b); }
        if (b.p.y + b.hb * 0.9 > wy) { ringAt(b, 0.5 + b.L * 1.5, 3.5, 0.6); b.plan = 'cruise'; newTarget(b.target, b); }
        break;
      }
      case 'launch': {
        b.timer -= h; tmp.copy(b.f).setY(0).normalize();
        D.set(tmp.x * b.sw.speed[2] * 0.5, b.sw.speed[2], tmp.z * b.sw.speed[2] * 0.5);
        if (b.p.y > wy - b.hb * 0.2) enterAir(b);
        else if (b.timer < 0) b.plan = b.grp ? (mode === 'pod' ? 'pod' : 'school') : 'cruise';
        return;
      }
      case 'again': { b.timer -= h; D.copy(b.f).multiplyScalar(cr * 1.5); D.y = (wy - b.hb * 2 - b.p.y) * 2; if (b.timer < 0) launch(b, 0.7); return; }
      case 'breathe': {   // a turtle at the surface: head up for a few breaths
        b.timer -= h; D.set(0, (wy - b.hb * 0.9 - b.p.y) * 1.5, 0).addScaledVector(b.f, 0.05);
        b.headUp = b.p.y > wy - b.hb * 1.6 ? 0.35 : 0;
        if (b.headUp && !b.rang) { b.rang = true; ringAt(b, 1.2, 4, 0.6); if (surf) surf.splash(b.p.x + b.f.x * b.L * 0.6, b.p.z + b.f.z * b.L * 0.6, { n: 10, speed: 0.6, size: 0.02 }); }
        if (b.timer < 0) { b.plan = 'cruise'; b.headUp = 0; b.rang = false; newTarget(b.target, b); b.target.y = yBot(b, b.target.x, b.target.z) + 1; }
        return;
      }
      default: {   // cruise / wander to a target, then a new one (or a pause, a graze, a rise)
        tmp.subVectors(b.target, b.p);
        const d = tmp.length();
        if (mode === 'reef' || mode === 'bottom') b.target.y = Math.min(yTop(b), Math.max(b.target.y, yBot(b, b.target.x, b.target.z)));
        if (b.mate) { tmp.subVectors(b.mate.p, b.p); tmp.addScaledVector(b.mate.f, -b.L * 0.6); const e = tmp.length(); D.copy(tmp).setLength(Math.min(cr * 1.3, e * 1.5)); break; }
        const sp = mode === 'drift' ? b.sw.speed[1] : cr * (b.slow ?? 1);
        D.copy(tmp).setLength(Math.min(sp, d * 0.8 + 0.02));
        if (d < Math.max(0.3, b.L)) {
          const r = rnd();
          if (mode === 'reef' && b.life.graze && r < 0.45) { b.plan = 'graze'; b.timer = R(2, 6); b.target.y = floorFn(b.p.x + b.f.x * b.L, b.p.z + b.f.z * b.L) + b.hb * 1.2; b.target.x = b.p.x + b.f.x * b.L; b.target.z = b.p.z + b.f.z * b.L; }
          else if ((b.life.lurk || mode === 'reef') && r < 0.6) { b.plan = 'hover'; b.timer = R(3, 12); b.home.copy(b.p); }
          else { newTarget(b.target, b); if (mode === 'reef' || mode === 'bottom') { b.target.lerp(b.home, 0.5); b.target.y = yBot(b, b.target.x, b.target.z) + R(0.05, 1.5); } b.slow = R(0.5, 1.2); }
        }
        if (mode === 'drift') { D.y = 0; D.x += Math.sin(clock * 0.1 + b.seed) * 0.02; D.z += Math.cos(clock * 0.13 + b.seed) * 0.02; }
      }
    }
    // threats: schools flee and tighten
    if (o.threats && (b.plan === 'school')) {
      for (const t of o.threats) for (const c of t.fish || t) {
        if (!c.p) continue; tmp.subVectors(b.p, c.p); const d = tmp.length(), rr = 4 + c.L * 2;
        if (d < rr && d > 1e-3) { D.addScaledVector(tmp, b.sw.speed[2] * (rr - d) / (rr * d)); b.panic = 1; }
      }
    }
  }

  // ---- stepping
  let clock = 0, nStep = 0;
  function step(h) {
    clock += h; nStep++;
    buildGrid();
    // group targets wander; pods breathe together
    for (const G of groups) {
      G.timer -= h;
      if (G.timer < 0) { newTarget(G.T, G.fish[0], 2); G.timer = mode === 'pod' ? R(15, 35) : R(5, 16); }
      if (mode === 'pod') {
        G.breathe -= h;
        if (G.breathe < 0) {
          const [a, b] = G.fish[0].life.breathe || [20, 40]; G.breathe = R(a, b) * 0.5 / rate;
          G.fish.forEach((d, k) => { if (d.state === 'swim' && d.plan === 'pod') { d.plan = 'surf'; d.timer = -k * R(0.3, 0.9) - R(0, 0.4); d.surfT = R(2.2, 3.2); d.surfD = Math.max(0.7, wy - d.p.y); d.blown = d.under = false; } });
        }
      }
    }
    for (const b of fish) {
      // far from the camera: steer only every third step (they glide on, swimming, in between)
      if (b.far && b.state === 'swim' && b.plan !== 'surf' && b.plan !== 'launch' && ((b.i + nStep) % 3) !== 0) {
        b.p.addScaledVector(b.v, h).addScaledVector(current, h); b.ph += TAU * b.hz * h; b.fph += TAU * 1.5 * h;
        if (b.p.y < b.floorY + b.hb * 0.8) b.p.y = b.floorY + b.hb * 0.8;
        continue;
      }
      b.floorY = floorFn(b.p.x, b.p.z);   // once per step: floors can be costly
      if (b.state === 'air') {   // ballistic
        b.v.y -= G * h; b.p.addScaledVector(b.v, h);
        b.roll += (b.rollT - b.roll) * Math.min(1, h * 3);
        tmp.copy(b.v).normalize(); b.f.lerp(tmp, Math.min(1, h * 8)).normalize();
        b.ph += TAU * 9 * h; b.amp = b.sw.amp * 1.4;
        if (b.p.y < wy && b.v.y < 0) enterWater(b);
        continue;
      }
      if (b.plan === 'surf' && b.timer < 0) { b.timer += h; desireDefault(b); }
      else desire(b, h, clock);
      // random events
      const L = b.life;
      if (b.plan === 'cruise' || b.plan === 'school') {
        if (L.rise && rnd() < L.rise * rate * h && b.p.y > wy - 2.5) { b.plan = 'rise'; b.timer = 0; }
        if (mode === 'jump' && L.jump && rnd() < L.jump * rate * h && b.p.y > wy - 1.8) launch(b);
        if (b.life.breathe && b.sw.style === 'turtle') { b.breath -= h; if (b.breath < 0) { b.plan = 'breathe'; b.timer = R(3, 6); b.breath = R(...b.life.breathe); } }
      }
      if (b.plan === 'pod' && b.life.leap && rnd() < b.life.leap * rate * h && b.p.y > wy - 2.5) launch(b, 1.6);
      if (b.panic) { b.des.multiplyScalar(1.6); b.panic = Math.max(0, b.panic - h); }
      // stay in the area, the depth band and off the floor (not while launching or rolling at the surface)
      const D = b.des;
      const outD = area.out(b.p.x, b.p.z, Math.max(1, b.L * 2), inw);
      // jellies cannot swim against a current: one carried out comes back in upstream (another one, as far as anyone sees)
      if (b.S.kind === 'jelly' && outD > 2) { b.p.x = 2 * area.cx - b.p.x; b.p.z = 2 * area.cz - b.p.z; const o2 = area.out(b.p.x, b.p.z, 1, tmp2); if (o2 > 0) b.p.addScaledVector(tmp2, o2); }
      if (outD > 0) D.addScaledVector(inw, Math.min(3, outD) * b.sw.speed[1] * 1.5);
      if (b.plan !== 'launch' && b.plan !== 'surf' && b.plan !== 'rise' && b.plan !== 'breathe' && b.plan !== 'again') {
        const top = yTop(b), bot = yBot(b, b.p.x, b.p.z);
        if (b.p.y > top) D.y -= (b.p.y - top) * 2 + 0.05; else if (b.p.y < bot) D.y += (bot - b.p.y) * 2 + 0.05;
      }
      const fl = b.floorY + b.hb * 0.8;
      if (b.p.y < fl) { b.p.y = fl; if (D.y < 0) D.y = 0; }
      // fish do not swim straight up or down (except to leap or roll)
      if (b.plan !== 'launch' && b.plan !== 'surf' && b.plan !== 'again' && b.plan !== 'rise') { const hz = Math.hypot(D.x, D.z), lim = Math.max(0.05, hz * (b.sw.style === 'jelly' ? 3 : 0.7)); D.y = clamp(D.y, -lim, lim); }
      const vmax = b.sw.speed[2]; if (D.length() > vmax) D.setLength(vmax);
      // steer
      const ag = b.sw.agility * (b.plan === 'launch' ? 3 : 1);
      b.v.lerp(D, Math.min(1, h * ag));
      if (b.sw.style === 'jelly') {   // a pulse pushes the bell up a little; it sinks slowly between pulses
        const push = Math.max(0, Math.sin(b.ph + 1.2)) * 0.05; b.v.y += (push - 0.012) * h * 3;
      }
      b.p.addScaledVector(b.v, h).addScaledVector(current, h);
      // heading
      const sp = b.v.length();
      if (sp > 0.03 && b.sw.style !== 'jelly') {
        tmp.copy(b.v).multiplyScalar(1 / sp); b.f.lerp(tmp, Math.min(1, h * (2 + b.sw.agility))).normalize();
        // pitch: steep only to leap or to roll at the surface
        const pm = b.plan === 'launch' ? 0.95 : b.plan === 'surf' ? 0.42 : 0.5;
        if (Math.abs(b.f.y) > pm) { const hl = Math.hypot(b.f.x, b.f.z) || 1e-6, k = Math.sqrt(1 - pm * pm) / hl; b.f.x *= k; b.f.z *= k; b.f.y = Math.sign(b.f.y) * pm; if (hl < 1e-5) b.f.set(Math.sin(b.yaw) * Math.sqrt(1 - pm * pm), b.f.y, Math.cos(b.yaw) * Math.sqrt(1 - pm * pm)); }
      }
      else if (b.sw.style === 'jelly') { b.f.set(Math.sin(b.seed + clock * 0.05), 0, Math.cos(b.seed + clock * 0.05)); }
      const yaw = Math.atan2(b.f.x, b.f.z), dy = wrap(yaw - b.yaw) / Math.max(h, 1e-4); b.yaw = yaw;
      b.yawRate += (dy - b.yawRate) * Math.min(1, h * 5);
      b.roll += (b.rollT - b.roll) * Math.min(1, h * 2);
      // swimming numbers for the shader
      const style = b.sw.style, slow = sp / Math.max(0.05, b.sw.speed[1]);
      if (style === 'lateral' || style === 'dorso') {
        const bl = sp / b.L;
        b.hz = clamp(0.4 + bl / (style === 'dorso' ? 0.9 : 0.65), 0.4, 14) * (b.sw.labriform ? (slow < 0.8 ? 0.4 : 1) : 1);
        const want = b.sw.amp * clamp(0.25 + 0.75 * slow, 0.15, 1.6);
        b.amp += (want - b.amp) * Math.min(1, h * 3);
        b.bend += (clamp(-b.yawRate * 0.06, -0.35, 0.35) * (style === 'dorso' ? 0 : 1) - b.bend) * Math.min(1, h * 6);
        b.sbend += (clamp(-b.yawRate * 0.06, -0.3, 0.3) * (style === 'dorso' ? 1 : 0) - b.sbend) * Math.min(1, h * 6);
        b.ph += TAU * b.hz * h;
        const fhz = b.sw.labriform ? 2.2 + slow : 1.5;
        b.fph += TAU * fhz * h;
        b.famp = b.sw.pect * (b.sw.labriform ? 1 : clamp(1.2 - slow, 0.2, 1));
      } else if (style === 'turtle') {
        b.hz = 0.35 + slow * 0.25; b.ph += TAU * b.hz * h;
        b.amp += ((slow > 0.3 ? 0.55 : 0.2) - b.amp) * Math.min(1, h);
        b.bend += (clamp(-b.yawRate * 0.15, -0.3, 0.3) - b.bend) * Math.min(1, h * 3);
        b.fph += TAU * 0.3 * h; b.famp += ((b.headUp || 0) - b.famp) * Math.min(1, h * 2);
      } else {   // jelly
        b.hz = b.sw.freq * (0.85 + 0.3 * Math.sin(b.seed)); b.ph += TAU * b.hz * h; b.amp = b.sw.amp; b.fph += TAU * 0.15 * h;
      }
      // a touch of the surface from below: a ring
      const topY = b.p.y + b.hb;
      const touching = topY > wy && b.state === 'swim';
      if (touching && !b.touch && clock - b.lastRing > 1.2 && b.plan !== 'surf' && b.plan !== 'breathe' && b.plan !== 'rise') { b.lastRing = clock; ringAt(b, 0.3 + b.L, 2.5, 0.35); }
      b.touch = touching;
    }
  }
  function desireDefault(b) { b.des.copy(b.f).multiplyScalar(b.sw.speed[1]); b.des.y = 0; }

  // ---- drawing
  const camPos = new Vector3();
  let nDraw = 0, nTris = 0, nShadow = 0;
  function draw(camera, ex = 0) {
    if (camera) (camera.isCamera ? camera.getWorldPosition(camPos) : camPos.copy(camera));
    for (const k of kinds.values()) for (const l of k.lods) l.n = 0;
    nShadow = 0; if (shadowing) surf.beginShadows(group);
    for (const b of fish) {
      const d = camPos.distanceTo(b.p);
      b.far = d > simNear * b.L;
      if (d > cull * b.L) continue;
      const k = kinds.get(b.name), l = k.lods[lodFixed ? (lodFixed === 'far' ? 2 : lodFixed === 'mid' ? 1 : 0) : d < lodClose * b.L ? 0 : d < lodNear * b.L + 0.5 ? 1 : 2];
      // basis: forward (heading with pitch), right and up turned by the roll; the body turns about its centre
      let fx = b.f.x, fy = b.f.y, fz = b.f.z;
      if (b.pitchX) { const hl = Math.hypot(fx, fz) || 1, c = Math.cos(b.pitchX), s = Math.sin(b.pitchX); fx = fx / hl * c; fz = fz / hl * c; fy = s; }
      if (b.S.kind === 'jelly') { const hl = Math.hypot(fx, fz) || 1; fx /= hl; fz /= hl; fy = 0; }
      const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
      const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;
      const cb = Math.cos(b.roll), sb = Math.sin(b.roll), s = b.sc;
      let Rx = (rx * cb + ux * sb) * s, Ry = (uy * sb) * s, Rz = (rz * cb + uz * sb) * s;
      let Ux = (ux * cb - rx * sb) * s, Uy = (uy * cb) * s, Uz = (uz * cb - rz * sb) * s;
      let Fx = fx * s, Fy = fy * s, Fz = fz * s;
      if (b.S.kind === 'jelly') {   // the bell's axis is up, tilted a little the way it drifts
        const t = 0.15 * Math.sin(b.seed + b.ph * 0.05);
        Ux = fx * t * s; Uy = s; Uz = fz * t * s; Fx = fx * s; Fy = -t * s; Fz = fz * s; Rx = fz * s; Ry = 0; Rz = -fx * s;
      }
      let px = b.p.x, py = b.p.y, pz = b.p.z;
      if (ex) { px += (b.v.x + (b.state === 'air' ? 0 : current.x)) * ex; py += b.v.y * ex; pz += (b.v.z + (b.state === 'air' ? 0 : current.z)) * ex; }
      const i = l.n++, M = l.mesh.instanceMatrix.array, mo = i * 16;
      M[mo] = Rx; M[mo + 1] = Ry; M[mo + 2] = Rz; M[mo + 3] = 0;
      M[mo + 4] = Ux; M[mo + 5] = Uy; M[mo + 6] = Uz; M[mo + 7] = 0;
      M[mo + 8] = Fx; M[mo + 9] = Fy; M[mo + 10] = Fz; M[mo + 11] = 0;
      M[mo + 12] = px; M[mo + 13] = py; M[mo + 14] = pz; M[mo + 15] = 1;
      const A = l.a1.array, B = l.a2.array, j = i * 4;
      A[j] = b.ph + TAU * b.hz * ex; A[j + 1] = b.amp; A[j + 2] = b.bend; A[j + 3] = b.fph;
      B[j] = b.famp; B[j + 1] = b.sbend; B[j + 2] = 0; B[j + 3] = 0;
      // the shadow on the floor
      if (shadowing && b.state === 'swim' && b.p.y < wy) {
        const fy0 = b.floorY ?? floorFn(b.p.x, b.p.z), hgt = b.p.y - fy0;
        if (hgt < 25 && hgt > 0) {
          const sx = px + shOff.x * hgt, sz = pz + shOff.z * hgt, gy = fy0;   // the floor under the fish stands in for the floor under the shadow
          const op = 0.5 * Math.exp(-hgt * 0.12) * Math.exp(-(wy - fy0) * extAvg * 1.6), blur = clamp(0.15 + hgt * 0.08 / Math.max(0.2, b.L), 0.15, 0.95);
          const grow = 1 + Math.min(0.6, hgt * 0.02 / Math.max(0.3, b.L));
          const len = b.S.kind === 'jelly' ? b.L * 1.1 : b.L * grow, wid = b.S.kind === 'jelly' ? b.L * 1.1 : (b.S.kind === 'turtle' ? b.L * 0.85 : b.L * Math.max(0.12, b.S.body?.wr ? b.S.body.wr * (b.S.body.hd || 0.2) : 0.2) * 1.6) * grow;
          surf.addShadow(sx, gy + 0.02, sz, b.yaw, len, wid, op, blur); nShadow++;
        }
      }
    }
    nDraw = 0; nTris = 0;
    for (const k of kinds.values()) for (const l of k.lods) {
      l.mesh.count = l.n; l.mesh.visible = l.n > 0;
      if (l.n) {   // upload only the instances in use
        for (const [a, w] of [[l.mesh.instanceMatrix, 16], [l.a1, 4], [l.a2, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * w); a.needsUpdate = true; }
        nDraw++; nTris += l.n * l.tris;
      }
    }
    if (surf) { surf.endShadows(); if (own) nDraw += 2 + (nShadow ? 1 : 0); }
  }

  const STEP = 1 / (o.hz ?? 20); let acc = 0, time = 0;   // 20 Hz: the drawing extrapolates to each frame
  if (!still) for (let i = 0; i < 40; i++) step(STEP);
  draw(o.camera);

  return {
    group, fish, surface: surf, water,
    update(t, dt, camera) {
      if (!still && dt > 0) { acc += Math.min(dt, 0.1); while (acc >= STEP) { step(STEP); acc -= STEP; } }
      time += still ? 0 : Math.min(dt, 0.1);
      if (surf) {
        surf.time(clock + (still ? 0 : acc));
        if (camera?.isCamera) surf.setScale((typeof window !== 'undefined' ? window.innerHeight * Math.min(2, window.devicePixelRatio || 1) : 800) / (2 * Math.tan((camera.fov * Math.PI) / 360)));
      }
      draw(camera, still ? 0 : acc);
    },
    // colours: the water's scattered light follows the day; rings mirror the sky; shadows only by day; sea sparkle at night
    applyColors(col, night) {
      nightNow = night;
      WATER.uWaterCol.value.copy(baseWaterCol).multiplyScalar(1 - 0.93 * night);
      if (surf) {
        const U = surf.U;
        U.uHi.value.copy(col.sky3 || col.sky2 || new Color('#cfe0e8')).lerp(new Color('#ffffff'), 0.25 * (1 - night)).multiplyScalar(1 - 0.8 * night);
        U.uLo.value.copy(baseWaterCol).multiplyScalar(0.35 * (1 - 0.85 * night));
        U.uSpark.value.setRGB(0.05, 0.35, 0.45).multiplyScalar(sparkle * night);
        if (surf.shadowMesh) surf.shadowMesh.material.uniforms.uOn.value = 1 - night;
      }
      for (const k of kinds.values()) k.mat.userData.u.uGlow.value = k.S.kind === 'jelly' ? 0.12 * night * sparkle : 0;
    },
    setSparkle(v) { sparkle = v ? 1 : 0; },
    setThreats(list) { o.threats = list; },
    // something else in the scene breaks the surface (a boat, a stone): rings and spray there
    disturb(x, z, size = 1) { if (surf) { surf.ring(x, z, size, 3.5, 0.7); surf.splash(x, z, { n: Math.round(20 * size), speed: 1.5 * size }); } },
    stats() { return { fish: fish.length, draws: nDraw, tris: nTris, shadows: nShadow }; },
    dispose() {
      for (const k of kinds.values()) { for (const l of k.lods) { l.g.dispose(); l.mesh.dispose(); } k.mat.dispose(); }
      own?.dispose(); if (surf && surf.shOwner === group) surf.shOwner = null; group.removeFromParent();
    },
  };
}

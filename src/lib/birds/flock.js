// makeBirds: birds of one or more species in one way of life (flock, single, soar, perch, ground, swim), simulated on
// the CPU (cheap: a few hundred birds) and drawn instanced, two meshes per species colour form (near and far detail).
// Every bird runs the same small state machine: rest (on a perch, the ground or the water) → takeoff → fly (by a plan:
// boids, formation, single, soar, circle, approach) → land → rest. See README.md for the options.
import { Group, InstancedMesh, InstancedBufferAttribute, BufferGeometry, BufferAttribute, DynamicDrawUsage, Vector3, Matrix4, Quaternion, Color,
  PlaneGeometry, MeshBasicMaterial, CanvasTexture } from 'three';
import { SPECIES } from './species.js';
import { birdGeometry } from './geometry.js';
import { birdMaterial } from './material.js';
import { realGeometry, realSteps } from './real/build.js';
import { realMaterial } from './real/material.js';
import { moodOf, posture, soften } from './real/mood.js';

const TAU = Math.PI * 2, Y = new Vector3(0, 1, 0), Zax = new Vector3(0, 0, 1);
export function rngOf(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- shared geometry (arrays built once per species form)
const GEO = new Map();
// A species with colour forms (morphs) is one mesh: the forms' vertex colours (top and underside) sit in a float texture,
// one row each, that the vertex shader reads by gl_VertexID and the instance's form.
function baseGeometry(name, lod) {
  const key = `${name}:${lod}`;
  if (!GEO.has(key)) {
    const S = SPECIES[name];
    if (S.plan) GEO.set(key, realGeometry(name, S, lod));   // a measured bird (real/)
    else if (!S.morphs) GEO.set(key, birdGeometry(S, S.paint, lod));
    else {
      const gs = Object.values(S.morphs).map((m) => birdGeometry(S, m.paint, lod)), g0 = gs[0], nv = g0.attributes.position.count;
      const data = new Float32Array(nv * gs.length * 2 * 4);
      gs.forEach((g, m) => {
        for (const [k, row] of [['color', m * 2], ['aCol2', m * 2 + 1]]) {
          const a = g.attributes[k].array;
          for (let i = 0; i < nv; i++) { const o = (row * nv + i) * 4; data[o] = a[i * 3]; data[o + 1] = a[i * 3 + 1]; data[o + 2] = a[i * 3 + 2]; data[o + 3] = 1; }
        }
      });
      g0.userData.morphData = { data, w: nv, h: gs.length * 2 };
      GEO.set(key, g0);
    }
  }
  const src = GEO.get(key), g = new BufferGeometry();
  for (const k of Object.keys(src.attributes)) { const a = src.attributes[k]; g.setAttribute(k, new BufferAttribute(a.array, a.itemSize)); }
  g.setIndex(new BufferAttribute(src.index.array, 1));
  g.boundingSphere = src.boundingSphere.clone(); g.userData = src.userData;
  return g;
}

// the shapes of these species made ahead in steps, for a scene that is built in steps (one bird drawn after nature takes 150 ms at the desk, most of a second on a phone):
//   yield* birdShapes('rockPigeon', 'mallard');   before makeBirds() asks for them
export function* birdShapes(...names) { for (const n of names) if (SPECIES[n].plan) for (const lod of ['close', 'near', 'far']) if (!GEO.has(`${n}:${lod}`)) { GEO.set(`${n}:${lod}`, yield* realSteps(n, SPECIES[n], lod)); yield; } }

// ---------------------------------------------------------------- areas
// { x: [x0, x1], y: [y0, y1], z: [z0, z1] } or { center: [x, y, z] | [x, z], r, y: [y0, y1] }
function areaOf(a, def) {
  a = a || def || { x: [-40, 40], y: [15, 30], z: [-80, -30] };
  const A = { min: new Vector3(), max: new Vector3(), c: new Vector3(), r: 0, round: false };
  if (a.center) {
    const c = a.center, cy = c.length === 3 ? c[1] : 0, cz = c.length === 3 ? c[2] : c[1], y = a.y || [cy, cy];
    A.round = true; A.r = a.r ?? 20;
    A.min.set(c[0] - A.r, y[0], cz - A.r); A.max.set(c[0] + A.r, y[1], cz + A.r);
  } else {
    const y = a.y || [0, 0];
    A.min.set(a.x[0], y[0], a.z[0]); A.max.set(a.x[1], y[1], a.z[1]);
    A.r = Math.min(A.max.x - A.min.x, A.max.z - A.min.z) / 2;
  }
  A.c.addVectors(A.min, A.max).multiplyScalar(0.5);
  A.inside = (p, m = 0) => (A.round ? Math.hypot(p.x - A.c.x, p.z - A.c.z) < A.r - m : p.x > A.min.x + m && p.x < A.max.x - m && p.z > A.min.z + m && p.z < A.max.z - m);
  A.rand = (out, rnd, m = 0) => {
    if (A.round) { const r = Math.sqrt(rnd()) * Math.max(0, A.r - m), t = rnd() * TAU; out.set(A.c.x + Math.cos(t) * r, 0, A.c.z + Math.sin(t) * r); }
    else out.set(A.min.x + m + rnd() * Math.max(0, A.max.x - A.min.x - 2 * m), 0, A.min.z + m + rnd() * Math.max(0, A.max.z - A.min.z - 2 * m));
    out.y = A.min.y + rnd() * (A.max.y - A.min.y);
    return out;
  };
  return A;
}

// perches: [x, y, z] | {x, y, z, dir} | Vector3 | { a: [x, y, z], b: [x, y, z], dir } (a ledge: birds spread along it)
function slotsOf(perches, spacing) {
  const out = [];
  for (const p of perches || []) {
    if (p.a && p.b) {
      const A = new Vector3(...p.a), B = new Vector3(...p.b), n = Math.max(1, Math.floor(A.distanceTo(B) / spacing));
      for (let i = 0; i < n; i++) out.push({ p: A.clone().lerp(B, (i + 0.5) / n), dir: p.dir ?? null, bird: null });
    } else if (Array.isArray(p)) out.push({ p: new Vector3(...p), dir: null, bird: null });
    else out.push({ p: new Vector3(p.x, p.y, p.z), dir: p.dir ?? null, bird: null });
  }
  return out;
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}

// ---------------------------------------------------------------- makeBirds
export function makeBirds(o = {}) {
  const seed = o.seed ?? 1, rnd = rngOf(seed), R = (a, b) => a + rnd() * (b - a);
  let mode = o.mode || 'flock';
  if (mode === 'wade') mode = 'ground';
  const groundY = o.ground || (() => 0);
  const lodNear = o.lod?.near ?? 32, lodClose = o.lod?.close ?? 9, lodFixed = o.lod?.fixed, cull = o.lod?.cull ?? 3000;
  const still = !!o.still;
  const group = new Group(); group.name = 'birds';

  // species mix: 'name' | ['a', 'b'] | { a: 0.7, b: 0.3 }
  const mix = typeof o.species === 'string' ? [[o.species, 1]] : Array.isArray(o.species) ? o.species.map((s) => [s, 1]) : Object.entries(o.species || { rockPigeon: 1 });
  for (const [n] of mix) if (!SPECIES[n]) throw new Error(`birds: no species "${n}"`);
  const wsum = mix.reduce((s, [, w]) => s + w, 0);
  const pick = (list, sum) => { let r = rnd() * sum; for (const [n, w] of list) { if ((r -= w) <= 0) return n; } return list[list.length - 1][0]; };
  const S0 = SPECIES[mix[0][0]];

  const sky = areaOf(o.area && mode !== 'ground' && mode !== 'swim' && mode !== 'perch' ? o.area : o.sky, null);
  const land = (mode === 'ground' || mode === 'swim') ? areaOf(o.area, { center: [0, 0], r: 10 }) : null;
  const water = o.water ?? (mode === 'swim' ? (o.area?.y?.[0] ?? 0) : null);
  const slots = mode === 'perch' ? slotsOf(o.perches, Math.max(0.12, S0.size.L * 0.75)) : [];
  const count = o.count ?? (mode === 'perch' ? slots.length : 20);
  const home = new Vector3();   // what perched and ground birds circle around when they fly
  if (land) home.copy(land.c).setY(groundY(land.c.x, land.c.z));
  else if (slots.length) { for (const s of slots) home.add(s.p); home.multiplyScalar(1 / slots.length); }
  else home.copy(sky.c);

  // ---- birds and their kinds (species × colour form)
  const kinds = new Map(), birds = [];
  for (let i = 0; i < count; i++) {
    const name = pick(mix, wsum), S = SPECIES[name];
    const morph = S.morphs ? pick(Object.entries(S.morphs).map(([k, v]) => [k, v.weight]), Object.values(S.morphs).reduce((s, v) => s + v.weight, 0)) : null;
    const key = name, morphIdx = morph ? Object.keys(S.morphs).indexOf(morph) : 0;
    if (!kinds.has(key)) kinds.set(key, { name, S, cap: 0 });
    kinds.get(key).cap++;
    birds.push({ i, name, S, key, morphIdx, F: S.flight, G: S.ground,
      p: new Vector3(), v: new Vector3(), dir: new Vector3(0, 0, 1), dirT: 0, des: new Vector3(), target: new Vector3(),
      state: 'fly', plan: 'wander', sub: '', act: 'idle', actT: R(0, 2), timer: 0, slot: null, surface: 'air', out: false,
      ph: R(0, TAU), amp: 0, fold: 0, rest: 0, legs: 0, dih: 0.1, neck: 0, neckT: 0, gait: R(0, TAU), pitch: 0, pitchT: 0,
      yaw: 0, yawRate: 0, bank: 0, flapOn: true, flapT: R(0, 1), hop: 0, hopY: 0, want: 'cruise', foldT: 0, dihT: 0,
      speed: R(S.flight.speed[0], S.flight.speed[1]), scale: R(0.94, 1.06), alt: 0, cdir: 1, r: 0, th: R(0, TAU), climb: 0, grp: null, k: 0, seed: rnd() * 100, mood: S.plan ? moodOf() : null });
  }
  const maxHb = {};
  for (const k of kinds.values()) {
    const lods = ['close', 'near', 'far'].map((lod) => {
      const g = baseGeometry(k.name, lod);
      const anim = new InstancedBufferAttribute(new Float32Array(k.cap * 4), 4), pose = new InstancedBufferAttribute(new Float32Array(k.cap * 4), 4);
      anim.setUsage(DynamicDrawUsage); pose.setUsage(DynamicDrawUsage);
      g.setAttribute('aAnim', anim); g.setAttribute('aPose', pose);
      let mood = null, step = null; if (k.S.plan) for (const n of ['aMood', 'aStep']) { const a = new InstancedBufferAttribute(new Float32Array(k.cap * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); if (n === 'aMood') mood = a; else step = a; }
      return { g, anim, pose, mood, step, lod, tris: g.userData.tris };
    });
    k.info = lods[0].g.userData; maxHb[k.name] = k.info.hb;
    k.mats = lods.map((l) => (l.mat = k.S.plan ? realMaterial(k.S, l.g.userData, l.lod) : birdMaterial(k.S, k.info, l.g.userData.morphData)));   // (each mesh has its own vertices, so its own table of colour forms)
    for (const l of lods) { l.mesh = new InstancedMesh(l.g, l.mat, k.cap); l.mesh.frustumCulled = false; l.mesh.instanceMatrix.setUsage(DynamicDrawUsage); l.mesh.name = `birds:${k.name}`; group.add(l.mesh); }
    k.lods = lods;
  }
  for (const b of birds) { b.hb = kinds.get(b.key).info.hb; b.span = b.S.size.span; b.L = b.S.size.L; }

  // ground shadows: soft blobs under birds on the ground
  let shadows = null;
  if ((mode === 'ground' && water == null) || o.shadow) {
    shadows = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }), count);
    shadows.frustumCulled = false; shadows.renderOrder = 1; group.add(shadows);
  }

  // ---- placing birds by mode
  const surfaceY = (x, z, b) => (b.surface === 'water' ? water - b.hb + b.S.body.h * 0.25 + (b.S.plan?.float || 0) : b.surface === 'perch' ? b.slot.p.y : groundY(x, z));
  const singlePlan = (n) => ({ tern: 'hoverDive', commonSwift: 'hawk', barnSwallow: 'hawk', bat: 'flutter', barnOwl: 'quarter' })[n] || 'wander';
  const formation = mode === 'flock' && o.formation ? o.formation : null;
  const path = o.path || (formation ? 'cross' : 'loop');
  const flockCircle = o.circle ?? (mode === 'flock' && !formation && S0 === SPECIES.rockPigeon);
  const cdir = o.circleDir ?? (rnd() < 0.5 ? 1 : -1);
  const groups = [];
  function setRest(b, surface, P, dir) {
    b.state = 'rest'; b.surface = surface; b.p.copy(P); b.v.set(0, 0, 0);
    if (dir != null) b.dir.set(Math.sin(dir), 0, Math.cos(dir)); b.dirT = Math.atan2(b.dir.x, b.dir.z);
    b.fold = 1; b.rest = 1; b.legs = surface === 'water' ? 0 : 1; b.amp = 0; b.dih = 0; b.act = 'idle'; b.actT = R(0.5, 3);
  }
  const tmp = new Vector3(), tmp2 = new Vector3();
  if (mode === 'flock' && !formation) {
    for (const b of birds) {
      sky.rand(b.p, rnd, 2); b.alt = b.p.y; const a = R(0, TAU); b.v.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(b.speed); b.plan = 'boids'; b.cdir = cdir;
      b.r = sky.r * R(0.55, 0.85);
      if (path === 'cross') { b.state = 'hidden'; b.out = true; }
    }
    if (path === 'cross') groups.push({ birds, t: R(1, 6), live: false });
  } else if (formation) {
    const gs = o.groupSize || [5, 13];
    let i = 0;
    while (i < birds.length) {
      const n = Math.min(birds.length - i, Math.round(R(gs[0], gs[1]))), gb = birds.slice(i, i + n); i += n;
      const kind = formation === true ? (rnd() < 0.5 ? 'v' : 'line') : formation;
      const G = { birds: gb, kind, t: R(0.5, 4) + groups.length * R(3, 9), live: false, leader: gb[0] };
      gb.forEach((b, k) => { b.grp = G; b.k = k; b.plan = 'form'; b.state = 'hidden'; b.out = true; });
      groups.push(G);
    }
    if (path === 'loop') for (const G of groups) spawnGroup(G, true);
  } else if (mode === 'single') {
    for (const b of birds) { sky.rand(b.p, rnd, 2); b.alt = b.p.y; const a = R(0, TAU); b.v.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(b.speed); b.plan = singlePlan(b.name); b.sub = 'patrol'; b.timer = R(1, 5); sky.rand(b.target, rnd, 4); }
  } else if (mode === 'soar') {
    const nT = Math.max(1, Math.round(birds.length / (o.perThermal || 6)));
    const thermals = Array.from({ length: nT }, () => { const c = sky.rand(new Vector3(), rnd, sky.r * 0.3); return { c, life: R(40, 90), dir: rnd() < 0.5 ? 1 : -1 }; });
    birds.forEach((b, k) => {
      const T = thermals[k % nT]; b.therm = T; b.plan = 'soar'; b.cdir = T.dir;
      b.r = (b.span * 16 + 8) * R(0.75, 1.25); b.th = R(0, TAU); b.climb = R(0.4, 1.1);
      b.alt = R(sky.min.y, sky.max.y); b.p.set(T.c.x + Math.cos(b.th) * b.r, b.alt, T.c.z + Math.sin(b.th) * b.r);
      b.v.set(-Math.sin(b.th) * b.cdir, 0, Math.cos(b.th) * b.cdir).multiplyScalar(b.speed);
    });
    groups.thermals = thermals;
  } else if (mode === 'perch') {
    const free = slots.slice().sort(() => rnd() - 0.5);
    for (const b of birds) {
      const s = free.pop();
      if (s) { s.bird = b; b.slot = s; setRest(b, 'perch', s.p, s.dir ?? R(0, TAU)); }
      else { b.plan = 'circle'; b.timer = R(3, 15); b.p.copy(home).add(tmp.set(R(-15, 15), R(4, 12), R(-15, 15))); b.v.set(R(-1, 1), 0, R(-1, 1)).setLength(b.speed); b.r = R(10, 25); b.alt = home.y + R(4, 12); b.cdir = cdir; }
    }
  } else if (mode === 'ground' || mode === 'swim') {
    for (const b of birds) {
      land.rand(tmp, rnd, 0.3);
      const surf = mode === 'swim' || (water != null && b.S.swims && b.G?.style === 'swim') ? 'water' : 'ground';
      b.surface = surf; tmp.y = surfaceY(tmp.x, tmp.z, b);
      setRest(b, surf, tmp, R(0, TAU));
    }
  }

  for (const b of birds) { if (b.v.lengthSq() > 0.01) b.dir.set(b.v.x, 0, b.v.z).normalize(); b.yaw = Math.atan2(b.dir.x, b.dir.z); }

  function spawnGroup(G, inside) {
    const dirSign = rnd() < 0.5 ? 1 : -1;
    const L = G.leader, y = R(sky.min.y + 1, sky.max.y - 1), z = R(sky.min.z + 3, sky.max.z - 3);
    const head = tmp2.set(dirSign, 0, R(-0.15, 0.15)).normalize();
    const start = inside ? sky.rand(new Vector3(), rnd, 4).setY(y) : new Vector3(dirSign > 0 ? sky.min.x - 10 : sky.max.x + 10, y, z);
    const sp = G.kind === 'murmur' ? 2 : L.span * R(1.1, 1.5);
    G.birds.forEach((b, k) => {
      b.state = 'fly'; b.out = false; b.speed = L.speed * R(0.98, 1.02);
      const off = slotOffset(G.kind, k, sp);
      b.p.copy(start).addScaledVector(head, off.z).add(tmp.set(-head.z * off.x, off.y, head.x * off.x));
      b.v.copy(head).multiplyScalar(b.speed); b.alt = y; b.dir.copy(head); b.fold = 0; b.rest = 0; b.legs = 0;
    });
    G.head = head.clone(); G.live = true; G.alt = y; G.sp = sp;
  }
  function slotOffset(kind, k, sp) {   // x: to the leader's side, z: behind (negative), y
    if (k === 0) return { x: 0, y: 0, z: 0 };
    if (kind === 'line') return { x: Math.sin(k * 0.7) * sp * 0.15, y: Math.sin(k * 0.5) * 0.15, z: -k * sp * 0.95 };
    if (kind === 'echelon') return { x: k * sp * 0.55, y: 0, z: -k * sp * 0.8 };
    const side = k % 2 ? 1 : -1, rank = Math.ceil(k / 2);
    return { x: side * rank * sp * 0.62, y: rank * 0.05, z: -rank * sp * 0.75 };
  }

  // ---- neighbours (a hash grid of flying birds)
  const grid = new Map(), cell = Math.max(4, ...mix.map(([n]) => Math.max(2.5, SPECIES[n].size.span * 6) * 2));
  const gkey = (x, y, z) => ((Math.floor(x / cell) * 73856093) ^ (Math.floor(y / cell) * 19349663) ^ (Math.floor(z / cell) * 83492791));
  function buildGrid() {
    grid.clear();
    for (const b of birds) if (b.state === 'fly' && (b.plan === 'boids' || b.plan === 'circle')) { const k = gkey(b.p.x, b.p.y, b.p.z); let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(b); }
  }
  const coh = new Vector3(), ali = new Vector3(), sep = new Vector3(), tan = new Vector3();
  function boids(b, center, radius, alt, circle) {
    coh.set(0, 0, 0); ali.set(0, 0, 0); sep.set(0, 0, 0); let n = 0;
    const rad = Math.max(2.5, b.span * 6), r2 = rad * rad, sepD = Math.max(0.6, b.span * 1.6);
    // the 2 × 2 × 2 cells nearest the bird cover its radius (cells are twice the radius); at most 8 neighbours count,
    // as real flocking birds follow about seven
    const fx = b.p.x / cell, fy = b.p.y / cell, fz = b.p.z / cell;
    const cx = Math.floor(fx - 0.5), cy = Math.floor(fy - 0.5), cz = Math.floor(fz - 0.5);
    for (let i = 0; i <= 1 && n < 8; i++) for (let j = 0; j <= 1 && n < 8; j++) for (let k = 0; k <= 1 && n < 8; k++) {
      const a = grid.get(((cx + i) * 73856093) ^ ((cy + j) * 19349663) ^ ((cz + k) * 83492791)); if (!a) continue;
      for (const o2 of a) {
        if (n >= 8) break;
        if (o2 === b || o2.name !== b.name) continue;
        tmp.subVectors(o2.p, b.p); const d2 = tmp.lengthSq(); if (d2 > r2) continue;
        coh.add(o2.p); ali.add(o2.v); n++;
        if (d2 < sepD * sepD) sep.addScaledVector(tmp, -(sepD - Math.sqrt(d2)) / Math.max(0.05, Math.sqrt(d2)));
      }
    }
    const d = b.des.copy(b.v);
    if (n) { coh.multiplyScalar(1 / n).sub(b.p); d.addScaledVector(coh, 0.35); ali.multiplyScalar(1 / n).sub(b.v); d.addScaledVector(ali, 0.45); }
    d.addScaledVector(sep, 2.2);
    if (circle && center) {
      tmp.subVectors(b.p, center); tmp.y = 0; const dist = Math.max(0.1, tmp.length());
      tan.set(-tmp.z, 0, tmp.x).multiplyScalar(b.cdir / dist);
      d.addScaledVector(tan, b.speed * 0.5).addScaledVector(tmp, ((radius - dist) / dist) * 0.5);
    }
    // stay in the box (soft walls)
    const m = 4;
    if (!circle) {
      if (b.p.x < sky.min.x + m) d.x += (sky.min.x + m - b.p.x) * 0.8; if (b.p.x > sky.max.x - m) d.x -= (b.p.x - sky.max.x + m) * 0.8;
      if (b.p.z < sky.min.z + m) d.z += (sky.min.z + m - b.p.z) * 0.8; if (b.p.z > sky.max.z - m) d.z -= (b.p.z - sky.max.z + m) * 0.8;
    }
    d.y += clamp((alt - b.p.y) * 0.4, -3, 3);
    // a slow wander so the flock never settles into one loop
    d.x += Math.sin(clock * 0.31 + b.seed) * 0.8; d.z += Math.cos(clock * 0.27 + b.seed * 1.3) * 0.8;
    return d;
  }

  // ---- wingbeat control by flight style
  function wings(b, h, want) {
    const F = b.F;
    if ((b.flapT -= h) <= 0) {
      switch (F.style) {
        case 'bound': b.flapOn = !b.flapOn; b.flapT = b.flapOn ? R(0.2, 0.45) : R(0.12, 0.3); break;
        case 'flapGlide': b.flapOn = !b.flapOn; b.flapT = b.flapOn ? R(0.6, 2.2) : R(0.6, 3); break;
        case 'soar': b.flapOn = !b.flapOn && rnd() < 0.12; b.flapT = b.flapOn ? R(2, 4) / F.hz : R(4, 14); break;
        default: b.flapOn = true; b.flapT = 1;
      }
    }
    let on = b.flapOn;
    if (want === 'climb' || want === 'brake' || want === 'hover' || want === 'burst') on = true;
    if (want === 'glide' && F.style !== 'flutter') on = false;
    let amp = on ? F.amp : 0, hz = F.hz, fold = 0, dih = on ? 0.1 : F.dihedral;
    if (want === 'burst') { amp = Math.min(1.25, amp * 1.3); hz *= 1.2; }
    if (want === 'brake' || want === 'hover') { amp = Math.min(1.25, F.amp * 1.25); hz *= 1.1; dih = 0.25; }
    if (want === 'dive') { amp = 0; fold = 0.6; dih = 0.2; }
    if (!on && F.style === 'bound') fold = 0.9;
    if (F.style === 'flutter') amp *= 0.8 + 0.3 * Math.sin(clock * 7 + b.seed);
    b.foldT = fold; b.dihT = dih;
    b.amp += (amp - b.amp) * Math.min(1, h * 8);
    b.fold += (fold - b.fold) * Math.min(1, h * 12);
    b.dih += (dih - b.dih) * Math.min(1, h * 4);
    b.ph += TAU * hz * h; b.hzNow = hz;
  }

  function steer(b, h, des, maxSp, minSp) {
    const ag = b.F.agility;
    b.v.lerp(des, Math.min(1, ag * h));
    const s = b.v.length();
    if (s > maxSp) b.v.multiplyScalar(maxSp / s); else if (s < minSp && s > 1e-4) b.v.multiplyScalar(minSp / s);
    b.p.addScaledVector(b.v, h);
  }

  // ---- taking off and landing
  function takeoff(b, plan) {
    if (b.slot) { b.slot.bird = null; b.slot = null; }
    b.state = 'takeoff'; b.toT = R(0.45, 0.7); b.plan = plan; b.surface = 'air'; b.pitchT = 0;
    const up = b.S.legs.tibia > 0.15 ? 1.2 : 2.6;
    b.v.copy(b.dir).multiplyScalar(R(1.2, 2.2)).add(tmp.set(0, up, 0)); b.amp = b.F.amp * 0.6;
    b.flapOn = true; b.flapT = R(0.5, 1.2);
  }
  function chooseLanding(b) {
    if (mode === 'perch') {
      const free = slots.filter((s) => !s.bird); if (!free.length) return false;
      const s = free[Math.floor(rnd() * free.length)]; s.bird = b; b.slot = s; b.target.copy(s.p); b.landSurface = 'perch'; return true;
    }
    if (land) {
      land.rand(b.target, rnd, 0.5); b.landSurface = water != null && b.S.swims && (mode === 'swim' || b.G?.style === 'swim') ? 'water' : 'ground';
      const tmpB = { surface: b.landSurface, hb: b.hb, S: b.S, slot: null }; b.target.y = surfaceY(b.target.x, b.target.z, tmpB); return true;
    }
    return false;
  }

  // ---- life on the ground, the water and perches
  function chooseAct(b) {
    const st = b.surface === 'water' ? 'swim' : b.surface === 'perch' ? 'perch' : (b.G?.style || 'stand');
    const r = rnd();
    let act = 'idle', T = R(1, 3);
    switch (st) {
      case 'pigeon': case 'walk': act = r < 0.45 ? 'walk' : r < 0.8 ? 'peck' : 'idle'; T = act === 'walk' ? R(1, 4) : R(0.8, 3); break;
      case 'hop': act = r < 0.5 ? 'hop' : r < 0.8 ? 'peck' : 'idle'; T = R(0.6, 2.2); break;
      case 'wade':
        if ((b.G.feed || 0) > 0.5) { act = r < 0.6 ? 'feed' : r < 0.75 ? 'walk' : 'idle'; T = act === 'feed' ? R(3, 10) : R(2, 5); }
        else if (b.G.freeze) { act = r < 0.5 ? 'freeze' : r < 0.75 ? 'walk' : r < 0.85 ? 'stab' : 'idle'; T = act === 'freeze' ? R(4, 15) : act === 'stab' ? 0.7 : R(2, 5); }
        else { act = r < 0.45 ? 'walk' : r < 0.7 ? 'stab' : 'idle'; T = act === 'stab' ? 0.6 : R(1, 4); }
        break;
      case 'swim': act = r < 0.5 ? 'swim' : r < 0.75 ? 'idle' : b.S.dives ? 'dive' : b.name === 'mallard' ? 'dabble' : 'idle'; T = act === 'dive' ? R(10, 22) : act === 'dabble' ? R(2, 5) : R(2, 6); break;
      case 'perch': act = r < 0.6 ? 'idle' : r < 0.9 ? 'preen' : b.name === 'cormorant' ? 'spread' : b.name === 'whiteStork' ? 'clatter' : 'idle'; T = act === 'spread' ? R(8, 25) : R(1.5, 5); break;
      default: act = r < 0.65 ? 'idle' : r < 0.8 ? 'walk' : r < 0.95 ? 'preen' : (b.name === 'whiteStork' ? 'clatter' : 'idle'); T = R(1.5, 5);
    }
    if (nightNow && b.surface === 'perch') { act = 'sleep'; T = 10; }
    if (act === 'dive') { b.out = true; }
    else if (b.act === 'dive') {   // surface again a little way off
      b.p.x += R(-6, 6); b.p.z += R(-6, 6); if (land && !land.inside(b.p, 0.5)) { land.rand(b.p, rnd, 1); } b.p.y = surfaceY(b.p.x, b.p.z, b); b.out = false;
    }
    b.act = act; b.actT = T;
    if (act === 'walk' || act === 'swim' || act === 'feed' || act === 'hop' || act === 'idle') b.dirT = Math.atan2(b.dir.x, b.dir.z) + R(-1.2, 1.2);
  }
  function restStep(b, h) {
    if ((b.actT -= h) <= 0) chooseAct(b);
    const G = b.G || { speed: 0.3, stride: 0.5, peck: 0.5 };
    let spd = 0, neckT = 0, legsT = b.surface === 'water' ? 0 : 1;
    b.foldT = 1; b.dihT = 0; b.pitchT = 0;
    switch (b.act) {
      case 'walk': spd = G.speed * (b.G?.style === 'wade' ? 0.6 : 1); neckT = 0.08; break;
      case 'feed': spd = G.speed * 0.4; neckT = G.peck * (0.92 + 0.08 * Math.sin(clock * 3 + b.seed)); b.dirT += Math.sin(clock * 0.8 + b.seed) * h * 0.6; break;
      case 'peck': neckT = G.peck * Math.max(0, Math.sin(clock * 7 + b.seed)) ** 0.5; break;
      case 'stab': { const f = 1 - b.actT / 0.7; neckT = G.peck * Math.sin(Math.PI * clamp(f * 1.3, 0, 1)); break; }
      case 'freeze': neckT = 0.25; break;
      case 'hop': b.hop -= h; if (b.hop <= 0) { b.hop = R(0.25, 0.7); b.hopT = 0.13; b.dirT += R(-0.8, 0.8); } break;
      case 'swim': spd = G.speed; break;
      case 'dabble': b.pitchT = -1.35; spd = 0; break;
      case 'preen': neckT = 0.6 * Math.sin(clock * 1.7 + b.seed) - 0.2; break;
      case 'spread': b.foldT = 0.12; b.dihT = 0.28; break;
      case 'clatter': neckT = -1.7 + 0.12 * Math.sin(clock * 30); break;
      case 'sleep': neckT = -0.35; break;
      default: neckT = 0.2 * Math.sin(clock * 0.6 + b.seed);
    }
    // turning toward the wanted heading, and back into the area at its edge
    if (land && spd > 0 && !land.inside(b.p, 0.6)) b.dirT = Math.atan2(land.c.x - b.p.x, land.c.z - b.p.z);
    let yaw = Math.atan2(b.dir.x, b.dir.z); yaw += wrap(b.dirT - yaw) * Math.min(1, h * 2.5); b.dir.set(Math.sin(yaw), 0, Math.cos(yaw));
    if (spd > 0 && b.surface !== 'perch') {
      b.p.addScaledVector(b.dir, spd * h); b.p.y = surfaceY(b.p.x, b.p.z, b);
      const stepL = Math.max(0.01, (b.S.legs.tibia + b.S.legs.tarsus) * 0.55 * (b.surface === 'water' ? 2 : 1), G.stepLen || 0);
      b.gait += Math.PI * (spd / stepL) * h;
    }
    if (b.act === 'hop' && b.hopT > 0) {   // a two-footed hop: up and forward
      const f = 1 - b.hopT / 0.13; b.hopT -= h; const d = b.L * 0.45 * h / 0.13;
      b.p.addScaledVector(b.dir, d); if (land && !land.inside(b.p, 0.3)) b.dirT = Math.atan2(land.c.x - b.p.x, land.c.z - b.p.z);
      b.hopY = Math.sin(Math.PI * clamp(f, 0, 1)) * b.L * 0.25; b.p.y = surfaceY(b.p.x, b.p.z, b);
    } else b.hopY = 0;
    b.neckT = neckT; b.neck += (neckT - b.neck) * Math.min(1, h * (b.act === 'stab' ? 18 : 6));
    b.fold += (b.foldT - b.fold) * Math.min(1, h * 5); b.dih += (b.dihT - b.dih) * Math.min(1, h * 3);
    b.rest += (1 - b.rest) * Math.min(1, h * 6); b.legs += (legsT - b.legs) * Math.min(1, h * 6);
    b.amp += (0 - b.amp) * Math.min(1, h * 8);
    b.pitch += (b.pitchT - b.pitch) * Math.min(1, h * 3);
    b.bank *= 1 - Math.min(1, h * 5);
    if (b.mood) posture(b, h, clock, rnd, spd, G);
  }

  // ---- flight plans
  function flyStep(b, h) {
    const F = b.F; let want = 'cruise', maxSp = F.speed[1] * 1.25, minSp = F.speed[0] * 0.55;
    let des = b.des;
    switch (b.plan) {
      case 'boids': {
        if (path === 'cross') { des = boids(b, null, 0, b.alt, false); des.x += b.migr * b.speed * 0.6; }
        else des = boids(b, sky.c, b.r, b.alt + Math.sin(clock * 0.2 + b.seed) * 2, flockCircle);
        if (flockGlide > 0 && b.F.style !== 'bound') want = 'glide';
        if (path === 'cross' && (b.p.x > sky.max.x + 12 || b.p.x < sky.min.x - 12)) { b.state = 'hidden'; b.out = true; }
        break;
      }
      case 'form': {
        const G = b.grp, L = G.leader;
        if (b === L) {
          G.alt += Math.sin(clock * 0.13 + b.seed) * 0.15 * h;
          const turn = Math.sin(clock * 0.07 + b.seed) * 0.08 * h;
          G.head.applyAxisAngle(Y, turn);
          if (path === 'loop') { tmp.subVectors(sky.c, b.p); tmp.y = 0; if (!sky.inside(b.p, 10)) G.head.lerp(tmp.normalize(), Math.min(1, h * 0.4)).normalize(); }
          des.copy(G.head).multiplyScalar(b.speed); des.y = clamp((G.alt - b.p.y) * 0.3, -1, 1);
        } else {
          const off = slotOffset(G.kind, b.k, G.sp), hd = G.head;
          tmp.copy(L.p).addScaledVector(hd, off.z).add(tmp2.set(-hd.z * off.x, off.y, hd.x * off.x));
          tmp.x += Math.sin(clock * 0.5 + b.seed) * 0.25; tmp.y += Math.sin(clock * 0.4 + b.seed * 2) * 0.2;
          des.copy(L.v).addScaledVector(tmp.sub(b.p), 0.9);
        }
        maxSp = F.speed[1] * 1.4;
        break;
      }
      case 'soar': {
        const T = b.therm, sp = b.speed * 0.85;
        if (b.alt < sky.max.y) b.alt += b.climb * h;
        b.th += b.cdir * (sp / b.r) * h;
        tmp.set(T.c.x + Math.cos(b.th) * b.r, b.alt, T.c.z + Math.sin(b.th) * b.r);
        des.set(-Math.sin(b.th) * b.cdir, 0, Math.cos(b.th) * b.cdir).multiplyScalar(sp).addScaledVector(tmp.sub(b.p), 0.35);
        des.y = clamp(des.y, -2, 1.5);
        want = des.y > 1.2 && b.p.y < b.alt - 6 ? 'climb' : 'glide';
        minSp = F.speed[0] * 0.7;
        break;
      }
      case 'circle': {
        des = boids(b, home, b.r, b.alt, true);
        if ((b.timer -= h) <= 0) { if (chooseLanding(b)) b.plan = 'approach'; else b.timer = R(2, 6); }
        break;
      }
      case 'hopflight': case 'approach': {
        tmp.subVectors(b.target, b.p); const dist = tmp.length(), dh = Math.hypot(tmp.x, tmp.z);
        const sp = clamp(dist * 0.9, 1.2, b.speed);
        des.copy(tmp).multiplyScalar(sp / Math.max(0.01, dist));
        if (b.p.y - b.target.y > dh * 0.8 + 2) { des.x *= 0.4; des.z *= 0.4; des.y = -2.5; }   // too high: spiral down
        want = des.y < -1 ? 'glide' : 'cruise';
        minSp = 0.5;
        if (dist < Math.max(1.2, b.L * 5)) { b.state = 'land'; b.timer = 0; }
        break;
      }
      case 'hawk': {   // swifts and swallows: fast arcs, low over the ground or water for swallows
        if ((b.timer -= h) <= 0 || b.p.distanceTo(b.target) < 4) {
          sky.rand(b.target, rnd, 3); b.timer = R(0.8, 2.5);
          if (b.name === 'barnSwallow') b.target.y = sky.min.y + R(0.4, 3);
          if (o.around?.length && rnd() < 0.5) { const a = o.around[Math.floor(rnd() * o.around.length)]; b.target.set(a[0] + R(-6, 6), a[1] + R(-3, 4), a[2] + R(-6, 6)); }
        }
        des.subVectors(b.target, b.p).setLength(b.speed);
        want = des.y > 2 ? 'climb' : 'cruise';
        break;
      }
      case 'flutter': {   // bats: quick erratic turns
        if ((b.timer -= h) <= 0) { tmp.set(R(-6, 6), R(-2, 2), R(-6, 6)); b.target.copy(b.p).add(tmp); if (!sky.inside(b.target, 2) || b.target.y < sky.min.y || b.target.y > sky.max.y) sky.rand(b.target, rnd, 2); b.timer = R(0.25, 0.8); }
        des.subVectors(b.target, b.p).setLength(b.speed); want = 'cruise';
        minSp = F.speed[0] * 0.6;
        break;
      }
      case 'hoverDive': {   // terns: patrol, hover, plunge, rise
        const wy = water ?? sky.min.y;
        b.timer -= h;
        if (b.sub === 'patrol') {
          if (b.p.distanceTo(b.target) < 5 || b.timer < -8) { sky.rand(b.target, rnd, 3); b.target.y = wy + R(5, 11); }
          des.subVectors(b.target, b.p).setLength(b.speed);
          if (b.timer <= 0) { b.sub = 'hover'; b.timer = R(1, 3); }
        } else if (b.sub === 'hover') {
          des.set(0, 0, 0); want = 'hover'; minSp = 0; b.pitchT = 0.55;
          if (b.timer <= 0) { if (rnd() < 0.5) { b.sub = 'dive'; b.timer = 3; } else { b.sub = 'patrol'; b.timer = R(3, 8); } b.pitchT = 0; }
        } else if (b.sub === 'dive') {
          des.copy(b.dir).multiplyScalar(2.5).setY(-11); want = 'dive'; maxSp = 13; minSp = 0;
          if (b.p.y <= wy + 0.05) { b.p.y = wy; b.sub = 'splash'; b.timer = R(0.4, 0.8); b.v.set(0, 0, 0); }
        } else if (b.sub === 'splash') {
          des.set(0, 0, 0); minSp = 0; b.p.y = wy; want = 'burst';
          if (b.timer <= 0) { b.sub = 'rise'; b.timer = 1.5; }
        } else { des.copy(b.dir).multiplyScalar(b.speed * 0.7).setY(3.5); want = 'climb'; if (b.timer <= 0) { b.sub = 'patrol'; b.timer = R(3, 8); } }
        break;
      }
      case 'quarter': {   // owls: slow and low
        if (b.p.distanceTo(b.target) < 4 || (b.timer -= h) <= 0) { sky.rand(b.target, rnd, 3); b.target.y = sky.min.y + R(1.5, 4); b.timer = R(4, 9); }
        des.subVectors(b.target, b.p).setLength(b.speed); want = des.y > 1 ? 'climb' : 'cruise';
        break;
      }
      case 'hold': {   // test benches: flying on the spot
        des.copy(b.dir).multiplyScalar(b.speed); want = b.holdWant || 'cruise';
        break;
      }
      default: {   // wander
        if (b.p.distanceTo(b.target) < Math.max(5, b.speed * 0.8) || (b.timer -= h) <= 0) { sky.rand(b.target, rnd, 3); b.timer = R(5, 14); }
        des.subVectors(b.target, b.p).setLength(b.speed);
        want = des.y > 1.5 ? 'climb' : des.y < -1.5 ? 'glide' : 'cruise';
      }
    }
    steer(b, h, des, maxSp, minSp);
    if (b.plan === 'hold') b.p.copy(b.target);
    if (b.plan !== 'hoverDive' && b.p.y < sky.min.y - 50) b.p.y = sky.min.y;
    wings(b, h, want);
    b.rest += (0 - b.rest) * Math.min(1, h * 5); b.legs += (0 - b.legs) * Math.min(1, h * 5);
    b.neck += (0 - b.neck) * Math.min(1, h * 4);
    b.pitch += ((b.pitchT || 0) - b.pitch) * Math.min(1, h * 3);
  }

  function landStep(b, h) {
    tmp.subVectors(b.target, b.p); const dist = tmp.length();
    const f = clamp(1 - dist / Math.max(1.2, b.L * 5), 0, 1);
    const sp = Math.max(0.25, dist * 2.2);
    b.des.copy(tmp).multiplyScalar(Math.min(sp, b.speed * 0.6) / Math.max(1e-3, dist));
    b.v.lerp(b.des, Math.min(1, h * 6)); b.p.addScaledVector(b.v, h);
    wings(b, h, 'brake');
    b.legs += (1 - b.legs) * Math.min(1, h * 6); b.rest += (f - b.rest) * Math.min(1, h * 6);
    b.pitch += (0.5 * f - b.pitch) * Math.min(1, h * 6);
    if (dist < 0.03 + b.v.length() * h * 1.5) {
      const s = b.landSurface; b.surface = s; if (s !== 'perch') b.slot = null;
      setRest(b, s, b.target, b.slot?.dir ?? null);
      b.fold = 0.3; b.rest = 0.7; b.legs = s === 'water' ? 0 : 1; b.amp = b.F.amp * 0.5; b.pitch = 0.3;
    }
  }

  // ---- events: flushes on the ground, departures from perches, passes, flock glides, thermals
  let clock = 0, flockGlide = 0, glideT = R(5, 12), nightNow = false, activeDay = true;
  const restless = o.restless ?? null;
  function events(h) {
    if (mode === 'flock' && !formation && flockCircle) {   // pigeon flocks glide together now and then, wings raised
      if ((glideT -= h) <= 0) { if (flockGlide > 0) { flockGlide = 0; glideT = R(5, 14); } else { flockGlide = 1; glideT = R(1.5, 3.5); } }
    }
    for (const G of groups) {
      if (G.thermals) continue;
      if (!G.live && (G.t -= h) <= 0) {
        if (formation) spawnGroup(G, false);
        else { const dirSign = rnd() < 0.5 ? 1 : -1, y = R(sky.min.y + 1, sky.max.y - 1), z = R(sky.min.z + 4, sky.max.z - 4);
          for (const b of G.birds) { b.state = 'fly'; b.out = false; b.migr = dirSign; b.alt = y + R(-1.5, 1.5);
            b.p.set(dirSign > 0 ? sky.min.x - 8 - R(0, 14) : sky.max.x + 8 + R(0, 14), b.alt, z + R(-4, 4)); b.v.set(dirSign * b.speed, 0, R(-0.3, 0.3)); }
          G.live = true; }
      } else if (G.live) {
        if (formation) { const L = G.leader; if (path === 'cross' && (L.p.x > sky.max.x + 15 + G.birds.length * G.sp || L.p.x < sky.min.x - 15 - G.birds.length * G.sp)) { G.live = false; G.t = R(...(o.interval || [20, 60])); for (const b of G.birds) { b.state = 'hidden'; b.out = true; } } }
        else if (G.birds.every((b) => b.out)) { G.live = false; G.t = R(...(o.interval || [25, 70])); }
      }
    }
    if (groups.thermals) for (const T of groups.thermals) {
      T.c.x += (o.wind?.[0] ?? 0.4) * h; T.c.z += (o.wind?.[1] ?? 0.15) * h;
      if ((T.life -= h) <= 0 || !sky.inside(T.c, 0)) { sky.rand(T.c, rnd, sky.r * 0.3); T.life = R(40, 90); for (const b of birds) if (b.therm === T) b.alt = sky.min.y + R(0, (sky.max.y - sky.min.y) * 0.4); }
    }
    if (nightNow && !birds.some((b) => b.S.night)) return;
    if (mode === 'ground' || mode === 'swim') {
      const rate = restless ?? (S0.ground?.flush ?? 0.02);   // scares a second, for the whole group
      if (rnd() < rate * h) {   // something startles a few birds: those near one bird take off together
        const c = birds[Math.floor(rnd() * birds.length)]; if (c.state === 'rest' && !c.out) {
          const rad = R(1.5, 6) * Math.max(1, c.span * 2);
          for (const b of birds) if (b.state === 'rest' && !b.out && b.p.distanceTo(c.p) < rad) { b.delay = R(0, 0.5); b.flush = true; }
        }
      }
    }
    if (mode === 'perch') {
      for (const b of birds) if (b.state === 'rest' && rnd() < (restless ?? (b.G?.flush ?? 0.02)) * 0.25 * h) { b.delay = R(0, 0.2); b.flush = true; }
      if (rnd() < (restless ?? (S0.ground?.flush ?? 0.02)) * 0.05 * h) for (const b of birds) if (b.state === 'rest' && rnd() < 0.7) { b.delay = R(0, 0.6); b.flush = true; }
    }
  }
  function flushPlan(b) {
    const small = b.G?.style === 'hop' || b.name === 'crestedLark' || b.name === 'houseSparrow';
    if (small && land) { chooseLanding(b); return 'hopflight'; }
    b.r = (land ? land.r * 0.8 : 8) + R(4, 12) * Math.max(1, b.span); b.alt = home.y + R(5, 16) * Math.max(1, b.span); b.timer = R(8, 22); b.cdir = cdir;
    return 'circle';
  }

  // ---- step
  function step(h) {
    clock += h;
    events(h);
    buildGrid();
    for (const b of birds) {
      if (b.flush) { if ((b.delay -= h) <= 0) { b.flush = false; if (b.state === 'rest') takeoff(b, flushPlan(b)); } }
      switch (b.state) {
        case 'hidden': break;
        case 'rest': if (!b.out || b.act === 'dive') restStep(b, h); break;
        case 'takeoff':
          b.toT -= h; wings(b, h, 'burst');
          b.rest += (0 - b.rest) * Math.min(1, h * 7); b.legs += (0 - b.legs) * Math.min(1, h * 5); b.neck *= 1 - Math.min(1, h * 6);
          b.v.addScaledVector(b.dir, h * 6).addScaledVector(Y, h * 2.5); b.p.addScaledVector(b.v, h);
          if (b.v.lengthSq() > 0.09) b.dir.set(b.v.x, 0, b.v.z).normalize();
          if (b.toT <= 0) b.state = 'fly';
          break;
        case 'fly': flyStep(b, h); break;
        case 'land': landStep(b, h); break;
      }
      if (b.mood && b.state !== 'rest') soften(b, h);
      // heading, turn rate and bank
      if (b.state === 'fly' || b.state === 'takeoff' || b.state === 'land') {
        const sp = Math.hypot(b.v.x, b.v.z);
        if (sp > 0.3) {
          const yaw = Math.atan2(b.v.x, b.v.z), dy = wrap(yaw - b.yaw) / Math.max(h, 1e-4); b.yaw = yaw;
          b.yawRate += (dy - b.yawRate) * Math.min(1, h * 4);
          if (b.state !== 'land') b.dir.set(b.v.x, 0, b.v.z).multiplyScalar(1 / sp);
        }
        const bankT = clamp(-Math.atan(b.yawRate * b.v.length() / 9.81), -b.F.bank, b.F.bank);
        b.bank += (bankT - b.bank) * Math.min(1, h * 5);
      }
    }
  }

  // ---- drawing
  const m4 = new Matrix4(), q = new Quaternion(), qb = new Quaternion(), fwd = new Vector3(), right = new Vector3(), up = new Vector3(), pos = new Vector3(), sc = new Vector3(), off = new Vector3();
  const camPos = new Vector3();
  let nDraw = 0, nTris = 0;
  function draw(camera, ex = 0) {
    if (camera) (camera.isCamera ? camera.getWorldPosition(camPos) : camPos.copy(camera));
    for (const k of kinds.values()) for (const l of k.lods) l.n = 0;
    let ns = 0;
    for (const b of birds) {
      const visible = !b.out && b.state !== 'hidden' && (o.always || (activeDay ? !b.S.night : (b.S.night || (b.state === 'rest' && b.surface === 'perch'))));
      if (!visible) continue;
      const d = camPos.distanceTo(b.p);
      if (d > cull * b.span) continue;
      const k = kinds.get(b.key), l = k.lods[lodFixed ? (lodFixed === 'far' ? 2 : lodFixed === 'mid' ? 1 : 0) : d < lodClose * Math.max(0.4, b.span) ? 0 : d < lodNear * Math.max(0.5, b.span) ? 1 : 2];
      // orientation: heading with pitch (climb, flare, tip-up), then the bank about the body axis
      let hx = b.dir.x, hz = b.dir.z; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
      let pa = b.pitch;
      if (b.state === 'fly' || b.state === 'takeoff') { const s = b.v.length(); if (s > 0.3) pa += clamp(Math.asin(clamp(b.v.y / s, -1, 1)), -0.9, 0.6) * (b.plan === 'hoverDive' && b.sub === 'dive' ? 1.4 : 0.8); }
      // the basis written straight into the instance matrix: forward (heading and pitch), right and up turned by the
      // bank; the bird turns about its body centre (hb above its feet), so pitching on the ground keeps it in place
      const cp = Math.cos(pa), sp = Math.sin(pa), s = b.scale;
      const fx = hx * cp, fy = sp, fz = hz * cp;
      let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;   // Y × fwd
      const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx;                         // fwd × right
      const cb = Math.cos(b.bank), sb = Math.sin(b.bank);
      const Rx = (rx * cb + ux * sb) * s, Ry = (uy * sb) * s, Rz = (rz * cb + uz * sb) * s;
      const Ux = (ux * cb - rx * sb) * s, Uy = (uy * cb) * s, Uz = (uz * cb - rz * sb) * s;
      let px = b.p.x, py = b.p.y, pz = b.p.z;
      if (ex && b.state !== 'rest' && b.plan !== 'hold') { px += b.v.x * ex; py += b.v.y * ex; pz += b.v.z * ex; }
      const hb = b.hb;
      px += -Ux * hb; py += hb * s + b.hopY - Uy * hb; pz += -Uz * hb;
      const i = l.n++, M = l.mesh.instanceMatrix.array, mo = i * 16;
      M[mo] = Rx; M[mo + 1] = Ry; M[mo + 2] = Rz; M[mo + 3] = 0;
      M[mo + 4] = Ux; M[mo + 5] = Uy; M[mo + 6] = Uz; M[mo + 7] = 0;
      M[mo + 8] = fx * s; M[mo + 9] = fy * s; M[mo + 10] = fz * s; M[mo + 11] = 0;
      M[mo + 12] = px; M[mo + 13] = py; M[mo + 14] = pz; M[mo + 15] = 1;
      const A = l.anim.array, P = l.pose.array, j = i * 4;
      A[j] = b.ph + (ex && b.state !== 'rest' && b.plan !== 'hold' ? TAU * (b.hzNow || 0) * ex : 0); A[j + 1] = b.amp; A[j + 2] = b.fold; A[j + 3] = b.rest;
      P[j] = b.gait; P[j + 1] = b.neck; P[j + 2] = b.legs; P[j + 3] = b.dih + 8 * b.morphIdx;   // the colour form rides on the dihedral
      if (l.mood) { const D = b.mood, U = l.mood.array, V = l.step.array; U[j] = D.feed; U[j + 1] = D.sleep; U[j + 2] = D.preen; U[j + 3] = D.extra; V[j] = D.walk; V[j + 1] = D.look; V[j + 2] = D.fan; V[j + 3] = D.oneLeg; }
      if (shadows && b.surface !== 'water') {
        const gy = groundY(b.p.x, b.p.z), hgt = b.p.y - gy;
        if (hgt < 6) { const r = b.L * 0.55 * s * (1 - hgt / 6); m4.compose(tmp.set(b.p.x, gy + 0.01, b.p.z), qb.identity(), sc.set(r, 1, r * 1.3)); shadows.setMatrixAt(ns++, m4); }
      }
    }
    nDraw = 0; nTris = 0;
    for (const k of kinds.values()) for (const l of k.lods) {
      l.mesh.count = l.n; l.mesh.visible = l.n > 0;
      if (l.n) { l.mesh.instanceMatrix.needsUpdate = true; l.anim.needsUpdate = true; l.pose.needsUpdate = true; if (l.mood) l.mood.needsUpdate = l.step.needsUpdate = true; nDraw++; nTris += l.n * l.tris; }
    }
    if (shadows) { shadows.count = ns; shadows.visible = ns > 0; shadows.instanceMatrix.needsUpdate = true; if (ns) nDraw++; }
  }

  const STEP = 1 / 30; let acc = 0;
  // settle: a few seconds of life before the first frame
  if (!still) for (let i = 0; i < 30; i++) step(1 / 30);
  draw(o.camera);

  // (the recorder of the Rust side, tools/carry, asks how a flock begins)
  globalThis.__flocks?.push({ group, birds, mode, sky, land, home, cdir, slots, kinds, shadows });
  return {
    group, birds,
    update(t, dt, camera) {
      // a fixed 30 Hz step; drawing extrapolates position and wingbeat to the frame's own time, so 60 fps stays smooth
      if (!still && dt > 0) { acc += Math.min(dt, 0.1); while (acc >= STEP) { step(STEP); acc -= STEP; } }
      draw(camera, still ? 0 : acc);
    },
    applyColors(col, night) {
      nightNow = night > 0.5; activeDay = !nightNow;
      for (const k of kinds.values()) for (const m of k.mats) { m.userData.u.uGlow.value.setScalar((k.S.night ? 0.05 : 0.1) * night); if (m.userData.u.uDay) m.userData.u.uDay.value = 1 - 0.8 * night; }
    },
    stats() { return { birds: birds.filter((b) => !b.out && b.state !== 'hidden').length, draws: nDraw, tris: nTris }; },
    dispose() {
      for (const k of kinds.values()) { for (const l of k.lods) { l.g.dispose(); l.mesh.dispose(); } for (const m of k.mats) { m.userData.u.uMorphs?.value?.dispose(); m.dispose(); } }
      if (shadows) { shadows.geometry.dispose(); shadows.material.map.dispose(); shadows.material.dispose(); }
      group.removeFromParent();
    },
  };
}

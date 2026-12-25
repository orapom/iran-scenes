// Pack animals, standing and walking: makeAnimals({ list | species, count, area ... }). See README.md.
import { Group, InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, Object3D, Color, Mesh, MeshBasicMaterial, BoxGeometry, PlaneGeometry, CanvasTexture } from 'three';
import { loadMesh, animalGeometry } from './mesh.js';
import { hideMaterial, tackMaterial, depthMaterial, headPose, uLife } from './hide.js';
import { Tack } from './tack.js';
import { halter, build as saddle } from './loads/saddle.js';
import { build as panniers } from './loads/panniers.js';
import { build as sacks } from './loads/sacks.js';
import { build as blankets } from './loads/blankets.js';
import { build as bales } from './loads/bales.js';
import { build as firewood } from './loads/firewood.js';
import { build as jars } from './loads/jars.js';
import { DONKEY } from './donkey.js';
import { MULE } from './mule.js';
import { CAMEL } from './camel.js';
import { SHEEP } from './sheep.js';
import { GOAT } from './goat.js';
import { coated, settle } from './coat.js';
import { peltMaterials, uEyeAt } from './pelt.js';

export const SPECIES = { get donkey() { return DONKEY; }, get mule() { return MULE; }, get camel() { return CAMEL; }, get sheep() { return SHEEP; }, get goat() { return GOAT; } };   // the last two: wool and hair, forms and poses (coat.js)
export const LOADS = { panniers, sacks, blankets, bales, firewood, jars, saddle, none: null };
export const HEADS = { high: 0, level: 0.5, low: 1 };
const VARIED = { sacks: 4, blankets: 3 };   // loads made in more than one kind
const LV = ['', 'Mid', 'Far'], TAU = Math.PI * 2;

const rng = (seed) => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (W, r) => { const E = Object.entries(W), s = E.reduce((a, [, v]) => a + v, 0); let x = r() * s; for (const [k, v] of E) if ((x -= v) <= 0) return k; return E[0][0]; };
let blob = null; const shade = () => { if (blob) return blob; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (blob = new CanvasTexture(c)); };

// a road for walkers: points [[x, z], ...] → where one is after s metres
function road(P, loop) {
  const pts = loop ? [...P, P[0]] : P, at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = at[at.length - 1]; return { L, at(s) { s = loop ? ((s % L) + L) % L : Math.max(0, Math.min(L, s)); let i = 1; while (i < at.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } };
}

export function makeAnimals(o = {}) {
  const r = rng(o.seed ?? 1), ground = o.ground || (() => 0), still = !!o.still, close = o.lod?.close ?? 9, near = o.lod?.near ?? 28, cull = o.lod?.cull ?? 900, fixed = { close: 0, near: 1, far: 2 }[o.lod?.fixed];
  const root = new Group(); root.name = 'animals'; root.userData.noSnow = true; root.userData.noCollide = true;
  let list = o.list;
  if (!list) { const A = o.area || { center: [0, 0], r: 6 }; list = Array.from({ length: o.count ?? 5 }, () => { const a = r() * TAU, d = Math.sqrt(r()), x = A.x ? A.x[0] + r() * (A.x[1] - A.x[0]) : A.center[0] + Math.cos(a) * d * A.r, z = A.z ? A.z[0] + r() * (A.z[1] - A.z[0]) : A.center[1] + Math.sin(a) * d * A.r; return { species: typeof o.species === 'object' ? pick(o.species, r) : o.species || 'donkey', x, z, rot: r() * TAU, load: o.load }; }); }
  const r3 = rng((o.seed ?? 1) + 104729), r2 = rng((o.seed ?? 1) + 7919);   // what came later draws from its own numbers, so that a herd made before keeps its coats, sizes and loads
  const beasts = list.map((q, i) => {
    const S = SPECIES[q.species || o.species || 'donkey']; if (!S) throw new Error(`animals: no species "${q.species}"`);
    const load = S.pelt ? 'none' : q.load === false ? 'none' : q.load === true || q.load == null ? (q.load === true ? S.load : r() < 0.7 ? pick(S.usual || { [S.load]: 1 }, r3) : 'none') : q.load; if (!(load in LOADS)) throw new Error(`animals: no load "${load}"`);
    const b = { S, species: q.species || o.species || 'donkey', load, x: q.x || 0, z: q.z || 0, y: q.y, rot: q.rot ?? 0, scale: (q.scale ?? 0.95 + r() * 0.1) * (S.size || 1), coat: q.coat || pick(S.weights, r), tone: q.tone ?? 0.9 + r() * 0.2, step: r() * TAU, go: 0, life: q.life ?? r(), speed: q.speed ?? 1.05, road: null, s: 0, lead: q.follow || null, gap: q.gap ?? S.foot[1] + 0.9, fixedY: q.y != null };
    if (q.path) { b.road = road(q.path, q.loop !== false); b.s = q.at ?? 0; b.back = q.loop === false; const [x, z] = b.road.at(b.s), [x2, z2] = b.road.at(b.s + 0.4); b.x = x; b.z = z; b.rot = Math.atan2(x2 - x, z2 - z); }
    const w = r3(), warm = r3(); b.variant = VARIED[load] ? q.variant ?? i % VARIED[load] : 0; b.pack = q.loadOptions || null; b.key = `${load}/${b.variant}/${b.pack ? JSON.stringify(b.pack) : ''}`;
    b.wear = [0.86 + 0.24 * w, (0.86 + 0.24 * w) * (0.95 + 0.05 * warm), (0.86 + 0.24 * w) * (0.88 + 0.12 * warm)];   // more or less dusty and faded
    const H = q.head ?? o.head, a = r2(), c = r2(), d = r2(); if (typeof H === 'string' && !(H in HEADS)) throw new Error(`animals: no head "${H}"`);
    b.head = H != null ? (HEADS[H] ?? H) : a < 0.3 ? c * 0.12 : a < 0.72 ? 0.36 + c * 0.24 : 0.84 + c * 0.16; b.look = H != null ? 0 : (d - 0.5) * 0.5; b.held = H != null; [b.bend, b.up] = headPose(S.rig.neck, b.head);
    b.foot = S.foot; b.stride = S.rig.stride; if (S.pelt) settle(b, q, o, rng(i * 7 + (o.seed ?? 1) * 131 + 3)); if (!S.coats[b.coat]) throw new Error(`animals: no coat "${b.coat}"`); b.y ??= ground(b.x, b.z); return b;
  });
  for (const b of beasts) if (typeof b.lead === 'number') b.lead = beasts[b.lead];
  const sets = [], kinds = [...new Set(beasts.filter((b) => !b.S.pelt).map((b) => b.species))], ob = new Object3D(), col = new Color();
  const sh = o.shadow === false ? null : new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), beasts.length);
  if (sh) { sh.name = 'animals-shade'; sh.renderOrder = 1; sh.frustumCulled = false; root.add(sh); }
  const add = (geo, mat, dep, who, lv, tinted) => {
    const n = who.length, m = new InstancedMesh(geo, mat, n), g = new InstancedBufferAttribute(new Float32Array(n * 4), 4), h = new InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setUsage(DynamicDrawUsage); h.setUsage(DynamicDrawUsage); geo.setAttribute('aGait', g); geo.setAttribute('aPose', h); m.customDepthMaterial = dep; m.frustumCulled = false; m.castShadow = lv < 2; if (geo.userData.solid) { m.onBeforeShadow = () => geo.setDrawRange(0, geo.userData.solid); m.onAfterShadow = () => geo.setDrawRange(0, Infinity); } m.receiveShadow = lv < 2; m.count = 0; m.name = `animals:${who[0].species}`; m.instanceMatrix.setUsage(DynamicDrawUsage); root.add(m); sets.push({ m, g, h, who, lv, tinted, tris: (geo.index ? geo.index.count : geo.attributes.position.count) / 3 });
  };
  const ready = Promise.all(kinds.map(async (k) => {
    await loadMesh(SPECIES[k].mesh); const S = SPECIES[k], who = beasts.filter((b) => b.species === k), worn = [...new Set(who.map((b) => b.coat))], H = hideMaterial(S.rig, k), T = tackMaterial(S.rig, k), dh = depthMaterial(S.rig, k, false), dt = depthMaterial(S.rig, k, true);
    for (const b of who) b.dress = worn.indexOf(b.coat);
    for (const lv of [0, 1, 2]) {
      const body = animalGeometry(S.mesh + LV[lv], worn.map((c) => S.paint(S.coats[c]))), skin = body.attributes.position.array; add(body, H, dh, who, lv, true);
      const G = new Tack(); if (lv < 2) halter(G, S, lv, skin, { tassels: k === 'camel' }); if (G.P.length) add(G.geometry(), T, dt, who, lv, false);
      for (const key of new Set(who.map((b) => b.key))) { const W = who.filter((b) => b.key === key), { load: L, variant, pack } = W[0]; if (!LOADS[L]) continue; const Q = new Tack(); LOADS[L](Q, S.back, lv, { hide: skin, variant, ...o.loadOptions?.[L], ...pack }); add(Q.geometry(), T, dt, W, lv, false); }
    }
  }).concat([...new Set(beasts.filter((b) => b.S.pelt).map((b) => `${b.species}/${b.form.id}/${b.pose === 'lie'}`))].map(async (k) => {   // sheep, goats: one draw for each form, lying or on its feet, and level
    const who = beasts.filter((b) => b.S.pelt && `${b.species}/${b.form.id}/${b.pose === 'lie'}` === k), { S, R, form, pose, species } = who[0], worn = [...new Set(who.map((b) => b.coat))], [c, n] = [o.lod?.close ?? S.lod.close, o.lod?.near ?? S.lod.near];
    for (const b of who) b.dress = worn.indexOf(b.coat); const mat = peltMaterials(R, S, worn.map((c) => S.coats[c]), { d0: c * 0.6, d1: c, near: n, share: S.wool.share, wide: S.wool.wide, fixed: fixed === 0 });
    for (const lv of [0, 1, 2]) add(await coated(S, species, form, pose === 'lie', lv), mat.lit, mat.depth, who, lv, true);
  }))).then(() => { draw(null); return api; });

  function step(dt) {
    for (const b of beasts) {
      let v = 0;
      if (b.road && !still) { b.s += b.speed * dt; v = b.speed; if (b.back && b.s > b.road.L) b.s = 0; const [x, z] = b.road.at(b.s), [fx, fz] = b.road.at(b.s + 0.9), t = Math.atan2(fx - x, fz - z), k = Math.atan2(Math.sin(t - b.rot), Math.cos(t - b.rot)); b.x = x; b.z = z; b.rot += k * Math.min(1, dt * 3); }
      else if (b.lead && !still) { const e = b.lead, dx = e.x - b.x, dz = e.z - b.z, l = Math.hypot(dx, dz) || 1, go = Math.min(Math.max(0, l - b.gap), 3 * dt); if (go > 0) { b.x += dx / l * go; b.z += dz / l * go; v = go / dt; const t = Math.atan2(dx, dz); b.rot += Math.atan2(Math.sin(t - b.rot), Math.cos(t - b.rot)) * Math.min(1, dt * 4); } }
      const m = v > 0.05 ? 1 : 0; b.go += (m - b.go) * Math.min(1, dt * 4); if (v > 0) { b.step = (b.step + v * dt / (b.stride * b.scale) * TAU) % TAU; if (!b.fixedY) b.y = ground(b.x, b.z); }
    }
  }
  const stats = { animals: beasts.length, draws: 0, tris: 0 };
  function draw(cam) {
    for (const b of beasts) { const d = cam ? Math.hypot(b.x - cam.x, b.z - cam.z, b.y + 1 - cam.y) : 5; const L = b.S.lod; b.lv = fixed ?? (d < (o.lod?.close ?? L?.close ?? close) ? 0 : d < (o.lod?.near ?? L?.near ?? near) ? 1 : d < cull ? 2 : 3); }
    stats.draws = stats.tris = 0;
    for (const s of sets) { let n = 0; const G = s.g.array, Q = s.h.array; for (const b of s.who) { if (b.lv !== s.lv) continue; ob.position.set(b.x, b.y, b.z); ob.rotation.set(0, b.rot, 0); ob.scale.setScalar(b.scale); ob.updateMatrix(); s.m.setMatrixAt(n, ob.matrix); s.m.setColorAt(n, s.tinted ? col.setScalar(b.tone) : col.setRGB(...b.wear)); G[n * 4] = b.step; G[n * 4 + 1] = b.go; G[n * 4 + 2] = b.life; G[n * 4 + 3] = b.eat || 0; const k = b.held ? 1 - 0.5 * b.go * b.head : 1 - b.go; Q[n * 4] = b.dress; Q[n * 4 + 1] = b.bend * k; Q[n * 4 + 2] = b.up * k; Q[n * 4 + 3] = b.look; n++; } s.m.count = n; s.m.visible = n > 0; if (n) { s.m.instanceMatrix.needsUpdate = s.g.needsUpdate = s.h.needsUpdate = true; s.m.instanceColor.needsUpdate = true; stats.draws++; stats.tris += n * s.tris; } }
    if (sh) { let n = 0; for (const b of beasts) if (b.lv < 3) { ob.position.set(b.x, b.y + 0.02, b.z); ob.rotation.set(0, b.rot, 0); ob.scale.set(b.foot[0] * b.scale, 1, b.foot[1] * b.scale); ob.updateMatrix(); sh.setMatrixAt(n++, ob.matrix); } sh.count = n; sh.instanceMatrix.needsUpdate = true; }
  }
  const p = { x: 0, y: 0, z: 0 };
  const api = {
    group: root, animals: beasts, ready, stats: () => stats,
    update(t, dt, camera) { if (!still) uLife.value = t; step(Math.min(dt || 0, 0.1)); const c = camera?.position || camera; if (c) { const e = camera.isCamera ? camera.matrixWorld.elements : null; p.x = e ? e[12] : c.x; p.y = e ? e[13] : c.y; p.z = e ? e[14] : c.z; uEyeAt.value.set(p.x, p.y, p.z); } draw(c ? p : null); },
    applyColors(colours, night = 0) { if (sh) sh.material.opacity = 0.5 - 0.25 * night; },
    dispose() { for (const s of sets) { s.m.geometry.dispose(); s.m.material.dispose(); s.m.dispose(); } },
  };
  return api;
}
// a string of animals on a road, each behind the last: caravan({ species, n, path, gap, load, loop })
export function caravan({ species = 'camel', n = 5, path, gap, load, loop = true, speed = 0.95, at = 0, ...o }) {
  const S = SPECIES[species], d = gap ?? S.foot[1] + 1.1; return makeAnimals({ ...o, list: Array.from({ length: n }, (_, i) => ({ species, path, loop, speed, load, at: at + (n - 1 - i) * d })) });
}
// one kind alone, for the part viewer: with its usual load, and without
export function animalAlone(species, id) {
  const w = SPECIES[species].foot[0] * 0.9, A = makeAnimals({ seed: 4, list: [{ species, x: -w, load: true, coat: Object.keys(SPECIES[species].coats)[0], head: 'high', life: 0.1 }, { species, x: w, load: false, rot: 0.25, head: 'level', life: 0.6 }], lod: { fixed: 'close' } });
  const [fw, fd] = SPECIES[species].foot, H = SPECIES[species].rig.ear.y + 0.2, box = new Mesh(new BoxGeometry(w * 2 + fw, H, fd).translate(0, H / 2, 0), new MeshBasicMaterial({ visible: false })); box.name = 'size'; A.group.add(box);   // (the meshes come a moment later: the viewer frames this)
  A.group.name = id; A.group.userData.update = A.update; A.group.userData.applyColors = A.applyColors; A.group.userData.ready = A.ready; return A.group;
}
// a few of one kind side by side, without loads, for the part viewer and the treasury: L: [{ form, coat, pose, rot }, ...], gap: metres between them
export function fauna(species, id, L, gap) {
  const S = SPECIES[species], A = makeAnimals({ seed: 4, list: L.map((e, i) => ({ species, x: (i - (L.length - 1) / 2) * gap, head: 'high', pose: 'stand', scale: 1, tone: 1, life: 0.1 + i * 0.37, ...e })), lod: { fixed: 'close' } });
  const [fw, fd] = S.foot, H = S.rig.head.p[0] + 0.12, box = new Mesh(new BoxGeometry((L.length - 1) * gap + fw, H, fd).translate(0, H / 2, 0), new MeshBasicMaterial({ visible: false })); box.name = 'size'; A.group.add(box);
  A.group.name = id; A.group.userData.update = A.update; A.group.userData.applyColors = A.applyColors; A.group.userData.ready = A.ready; return A.group;
}

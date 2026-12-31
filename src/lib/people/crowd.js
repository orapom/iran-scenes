// Crowds: people placed over an area or at given points, each with a body, outfit, pose and colours of their own,
// drawn as instanced meshes (one per body+outfit+pose+variant and level of detail), walkers moving and swinging their
// limbs, and a soft contact shadow under everyone. See README.md for the API.
import {
  Group, BufferAttribute, InstancedMesh, InstancedBufferAttribute, BatchedMesh, DataTexture, RGBAFormat, FloatType, Matrix4, Quaternion, Vector2, Vector3, Euler, PlaneGeometry, MeshBasicMaterial, CanvasTexture, Sphere,
} from 'three';
import { rng } from '../../tex.js';
import { geometryFor, middleFor, shapeReady, shapes as CACHE, shapesComing, thinIndex } from './shapes.js';
import { strideAmp, strideRate } from './gait.js';
import { OUTFITS, CHILD_OUTFITS } from './outfits.js';
import { PALETTES, FALLBACK } from './palettes.js';
import { BODIES } from './body.js';
import { POSES, tabletAt } from './pose.js';
import { FEET, SOCKS } from './feet.js';
import { tabletGeometry, clayOf } from './tablet.js';
import { makeAvoid } from './avoid.js';
import { sunShadows } from './shadow.js';
import { peopleMaterial } from './material.js';
import { split } from './sides.js';
import { drapable, drapedAs, drapedAt, drapedMaterial, news, own as ownCopy } from './draped/index.js';
import { armsOf, packStance, stanceOf, stands, strolls } from './stance.js';

export { geometryFor };
const size = new Vector2();
const pickW = (r, w) => { const e = Object.entries(w).filter(([, v]) => v > 0); let t = e.reduce((s, [, v]) => s + v, 0) * r(); for (const [k, v] of e) if ((t -= v) <= 0) return k; return e[e.length - 1][0]; };
const pickA = (r, a) => a[Math.floor(r() * a.length) % a.length];
const pack = (hex) => { const h = String(hex).replace('#', ''); return parseInt((h.length === 3 ? h.replace(/./g, '$&$&') : h).padEnd(6, '0').slice(0, 6), 16); };
// The shader takes a quarter of the colour out of every skin (the library's own lists were picked from sunlit photos and are too orange). A list a scene chose for itself
// is to look as it was given, so its colours get that quarter beforehand.
const OWN_SKINS = new Set(Object.values(PALETTES).map((p) => p.skin)), SOFTEN = 0.26, MADE = new WeakSet();   // MADE: colours the library gave someone (a scene may hand them on to another crowd)
export function skinAsGiven(hex) {
  const n = pack(hex), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2), l = 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2];
  return '#' + c.map((v) => Math.round(255 * Math.min(1, Math.max(0, l + (v - l) / (1 - SOFTEN))) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('');
}
const CHILD_POSES = new Set(['walk', 'stand', 'sitCross', 'sitLedge', 'prayStand', 'ruku', 'sujud', 'holdParent', 'walkParent']);
const ARMS_OUT = new Set(['armsFolded', 'holdBag', 'phoneUp', 'talk', 'walkHoldBag']);
const NEEDS_PROP = new Set(['sitLedge', 'lean', 'leanWall']);   // only at points a scene gives (a ledge, a railing)

const DRAPED = typeof location !== 'undefined' && /[?&]draped=1\b/.test(location.search);   // off since 26 Dec 2026: the owner found the faces bad (grey, blotched skin, staring eyes); on again when they are mended
const OLD = { oldman: BODIES.oldman.H / BODIES.man.H, oldwoman: BODIES.oldwoman.H / BODIES.woman.H };   // (a draped figure is an adult's: smaller for the old)
const isChador = (of) => /chador/i.test(of), hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const phone = () => typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 500;

let shadowTex = null;
function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return (shadowTex = new CanvasTexture(c));
}

// area: { x: [x0, x1], z: [z0, z1] } | { center: [x, z], r } | { poly: [[x, z], ...] }
const lowPose = (p) => POSES[p]?.seated ?? /sit|sujud/.test(p);   // sits, squats, kneels or lies: a wide, low shade
function areaFns(a) {
  if (a.poly) {
    const P = a.poly, xs = P.map((p) => p[0]), zs = P.map((p) => p[1]);
    const inside = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
    return { box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], inside };
  }
  if (a.center) { const [cx, cz] = a.center, r = a.r; return { box: [cx - r, cx + r, cz - r, cz + r], inside: (x, z) => (x - cx) ** 2 + (z - cz) ** 2 <= r * r }; }
  const [x0, x1] = a.x, [z0, z1] = a.z;
  return { box: [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)], inside: (x, z) => x >= Math.min(x0, x1) && x <= Math.max(x0, x1) && z >= Math.min(z0, z1) && z <= Math.max(z0, z1) };
}

export function makePeople(opts = {}) { const it = peopleSteps(opts, true); for (;;) { const r = it.next(); if (r.done) return r.value; } }
// The same crowd made in steps, for a scene that is built in steps: const people = yield* peopleSteps({ ... }). A stop after each new figure's shape (3 to 15 ms on a computer, some 5 times that on a phone).
export function* peopleSteps(opts = {}, atOnce = false) {   // (atOnce: nobody waits between the steps)
  const o = { count: 40, seed: 1, palette: 'city', move: true, minGap: 0.75, shadow: true, variants: 2, ground: () => 0, ...opts };
  const R = rng(o.seed * 7919 + 13);
  const pal = typeof o.palette === 'string' ? PALETTES[o.palette] || PALETTES.city : { ...PALETTES.city, ...o.palette };
  const mix = o.mix || pal.mix, poseMix = o.poses || pal.poses, groups = o.groups ?? pal.groups ?? {};
  const lodNear = o.lod?.near ?? 15, lodFar = o.lod?.far ?? 40, lodClose = o.lod?.close ?? Math.min(4.5, lodNear), lodDot = o.lod?.dot ?? Math.max(60, lodFar * 1.5), lodMax = o.lod?.max ?? Infinity, closeMax = phone() ? 2 : 5, lodFixed = o.lod?.fixed || (typeof o.lod === 'string' ? o.lod : null);
  // skins: 'as given', or 'softened' as the library's own lists are; by default a scene's own list, or a skin given to one person, is taken as given
  const skinTone = o.skinTone ?? pal.skinTone, given = (own) => (skinTone ? skinTone === 'as given' : own), skins = o.skin || pal.skin, skinList = given(!OWN_SKINS.has(skins)) ? skins.map(skinAsGiven) : skins;
  // under a roof: true, how much of sun and sky gets in ({ sun, sky, at }), or where (x, y, z) => 0..1 (in the crowd's own coordinates); a point may say its own `indoors`: 0..1
  const inn = o.indoors, roofAt = typeof inn === 'function' ? inn : inn?.at, roof = !!inn || !!o.points?.some((p) => p.indoors);
  const mat = peopleMaterial(false, null, { folds: o.folds !== false, roof }), matFar = peopleMaterial(true, mat.userData.uniforms, { roof }), group = new Group(); group.name = 'people'; const setIndoors = (sun = 0, sky = 0.75) => mat.userData.uniforms.uRoof.value.set(sun, sky); setIndoors(inn?.sun, inn?.sky);
  const veiled = (o.draped ?? DRAPED) && !o.onMove, drapedMats = new Map(); mat.userData.uniforms.uPx = { value: 0.001 };
  const recs = [], life = o.stance !== false, own = !!o.onMove && o.stance !== true;   // own: a scene dresses them itself; the arms may differ, the body keeps to its place

  // ------------------------------------------------------------ who
  const outfitFor = (adultOnly) => { for (let i = 0; i < 20; i++) { const of = pickW(R, mix); if (!adultOnly || !CHILD_OUTFITS.has(of)) return of; } return 'shirt'; };
  const bodyFor = (of) => pickW(R, OUTFITS[of].bodies);
  const poseFor = (body, at) => {
    for (let i = 0; i < 20; i++) {
      const p = pickW(R, poseMix);
      if (!at && NEEDS_PROP.has(p)) continue;
      if (BODIES[body].age === 'child' && !CHILD_POSES.has(p)) continue;
      return p;
    }
    return 'stand';
  };
  const colorsFor = (of, body) => {
    const c = pal.colors?.[of] || {}, F = FALLBACK, b = BODIES[body];
    const old = b.age === 'older', grey = old || (b.age === 'adult' && R() < 0.08);
    return {
      skin: pickA(R, skinList), hair: grey ? pickA(R, pal.grey) : pickA(R, pal.hair),
      top: pickA(R, c.top?.length ? c.top : F.top), bottom: pickA(R, c.bottom?.length ? c.bottom : /chador/i.test(of) ? F.under : F.bottom), shoe: pickA(R, c.shoe?.length ? c.shoe : F.shoe),
      acc: pickA(R, c.pattern?.length ? c.pattern : c.acc?.length ? c.acc : F.acc), acc2: pickA(R, c.motif?.length ? c.motif : c.acc2?.length ? c.acc2 : F.acc2),
      beard: OUTFITS[of].bearded ? 0.86 + 0.14 * hash(recs.length * 5.1 + o.seed) : b.sex === 'm' && b.age !== 'child' ? (R() < (old ? 0.75 : 0.55) ? 0.25 + R() * 0.75 : R() * 0.2) : 0,
      hairAmt: b.sex === 'm' && b.age !== 'child' ? (old ? 0.15 + R() * 0.6 : R() < 0.2 ? 0.45 + R() * 0.4 : 1) : 1,
      print: c.print ? [0, 1].map((i) => { const L = c.print[i ? 'acc' : 'top'] || [0]; return L[Math.floor(hash(recs.length * 3.7 + i * 5 + o.seed) * L.length)]; }) : null, rough: /chador/i.test(of) && !/White/.test(of) ? 0.66 + 0.27 * hash(recs.length * 2.3 + o.seed * 1.9) : 0.86   /* crepe is dull, satin shines */, eye: R(),
    };
  };
  // without shoes, as on a carpet: 'socks', 'bare', or shares ({ socks: 0.75, bare: 0.25 }); a point may say its own `feet`
  const feetOf = (p, i) => { let f = p.feet ?? o.feet; if (f && typeof f === 'object') { const e = Object.entries(f); let t = hash(i * 4.3 + o.seed * 2.7) * e.reduce((a, [, v]) => a + v, 0); f = (e.find(([, v]) => (t -= v) <= 0) || e[0])[0]; } return f && f !== 'shoes' && FEET.has(f) ? f : ''; };
  const person = (p) => {
    const of = p.outfit || outfitFor(p.adult), body = p.body || bodyFor(of), at = p.pose || poseFor(body, p.at), pose = !p.pose && isChador(of) && ARMS_OUT.has(at) ? 'stand' : at;   // (under a chador the drapes give the arms their place)
    const b = BODIES[body], walking = /^walk/.test(pose);
    const speed = walking ? (p.speed ?? (b.age === 'older' ? 0.85 : 1.15) + R() * 0.3) : 0;
    const rec = {
      body, outfit: of, pose, variant: p.variant ?? Math.floor(R() * o.variants),
      x: p.x, y: p.y, z: p.z, rot: p.rot ?? R() * Math.PI * 2, scale: p.scale ?? (b.age === 'child' ? 0.92 + R() * 0.16 : 0.95 + R() * 0.09),
      walking, speed, phase: p.phase ?? R() * Math.PI * 2, colors: { ...colorsFor(of, body), ...(p.colors || {}), ...(p.colors?.skin && !MADE.has(p.colors) && given(true) ? { skin: skinAsGiven(p.colors.skin) } : {}) }, follow: null, lod: null, idx: -1, fixedY: p.y !== undefined, indoors: p.indoors, fixed: p.fixed ?? (!!p.load && !o.onMove),
    };
    rec.feet = feetOf(p, recs.length); rec.tablet = p.tablet;
    if (rec.feet === 'socks') { const L = SOCKS[b.sex], h = hash(recs.length * 6.1 + o.seed * 1.3); rec.colors.sock = p.colors?.sock ?? (/hador/.test(of) ? L[Math.floor(h * 4)] : L[Math.floor(h * L.length)]); }
    // chadors: eight ways of wearing one (four drapes and their mirror images), a little wider or narrower, leaning a little
    const n = hash(recs.length * 1.7 + o.seed * 3.3);
    if (isChador(of) && !/^(hold|walk)(Child|Parent)$/.test(pose)) { if (p.variant === undefined && o.variants > 1) rec.variant = rec.variant % 2 + 2 * Math.floor(n * 4); if (p.scale === undefined) { rec.wide = 0.92 + 0.13 * hash(n * 91); if (!POSES[pose]?.floor) rec.lean = [(hash(n * 57) - 0.4) * 0.05, (hash(n * 33) - 0.5) * 0.05]; } }
    // not so for whoever a scene hangs things of its own on (they would stay behind)
    rec.live = life && p.stance !== false && !p.load && !p.fixed && (stands(pose) || (rec.walking && strolls(pose)));
    if (life && p.stance !== false && !p.load && !p.fixed && pose === 'stand' && p.variant === undefined) { const u = hash(recs.length * 8.3 + o.seed * 4.1); rec.shown = veiled && !rec.feet && drapable(of, body) && !isChador(of) ? (u < 0.6 ? 'stand' : 'handsFront') : armsOf(of, body, u); }
    if (veiled && !rec.feet && !p.load && !p.fixed && p.draped !== false) rec.as = drapedAs(of, body, rec.shown || pose, hash(recs.length * 2.9 + o.seed * 5.3), hash(recs.length * 9.7 + o.seed * 1.1));
    MADE.add(rec.colors); recs.push(rec); return rec;
  };

  // ------------------------------------------------------------ where
  const grid = new Map(), cell = Math.max(0.5, o.minGap), gk = (x, z) => `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
  const free = (x, z, gap) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of grid.get(`${Math.floor(x / cell) + i},${Math.floor(z / cell) + j}`) || []) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < gap * gap) return false; return true; };
  const occupy = (x, z) => { const k = gk(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z]); };
  const clearOf = (o.keepClear ? [o.keepClear].flat() : []), clear = (x, z, more = 0) => clearOf.every((c) => (x - c.x) ** 2 + (z - c.z) ** 2 >= (c.r + more) ** 2);
  let area = null;
  const spot = (gap = o.minGap) => {
    const [x0, x1, z0, z1] = area.box;
    for (let i = 0; i < 60; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (area.inside(x, z) && clear(x, z, gap > 1 ? 0.8 : 0) && free(x, z, gap)) { occupy(x, z); return [x, z]; } }
    return null;
  };
  const heading = () => (o.flow !== undefined ? o.flow + (R() < 0.5 ? Math.PI : 0) + (R() - 0.5) * 0.6 : R() * Math.PI * 2);
  const faceAngle = (x, z, pose) => {
    if (/^(prayStand|ruku|sujud)$/.test(pose) && o.qibla !== undefined) return o.qibla + (R() - 0.5) * 0.05;
    if (o.faceTo) return Math.atan2(o.faceTo.x - x, o.faceTo.z - z) + (R() - 0.5) * 1.2;
    return R() * Math.PI * 2;
  };

  if (o.points) {
    for (const p of o.points) {
      const q = Array.isArray(p) ? { x: p[0], y: p[1], z: p[2] } : p.isVector3 ? { x: p.x, y: p.y, z: p.z } : { ...p };
      for (const c of clearOf) { const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz); if (d < c.r) { const a = d > 1e-3 ? Math.atan2(dx, dz) : (q.rot ?? 0); q.x = c.x + Math.sin(a) * c.r; q.z = c.z + Math.cos(a) * c.r; } }
      const r = person({ ...q, at: true });
      if (q.rot === undefined) r.rot = r.walking ? heading() : faceAngle(r.x, r.z, r.pose);
    }
  } else if (o.area) {
    area = areaFns(o.area);
    let n = o.count;
    const nFam = Math.round(n * (groups.family || 0) / 2.5), nPair = Math.round(n * (groups.pair || 0) / 2);
    for (let i = 0; i < nFam && n >= 2; i++) {   // a parent holding a child's hand, sometimes another adult with them
      const s = spot(1.4); if (!s) break;
      const walk = R() < (poseMix.walk || 0) / ((poseMix.walk || 0) + (poseMix.stand || 0) + 1e-6), h = walk ? heading() : R() * Math.PI * 2;
      const adultOf = ['chador', 'manteau', 'shirt', 'jacket', 'coatW', 'coat', 'coatHat', 'gown', 'gownMan', 'sasMan', 'sasWoman'].filter((k) => mix[k]);
      const parent = person({ x: s[0], z: s[1], rot: h, outfit: adultOf.length ? pickW(R, Object.fromEntries(adultOf.map((k) => [k, mix[k]]))) : 'shirt', pose: walk ? 'walkChild' : 'holdChild', scale: 1 });
      if (BODIES[parent.body].age === 'older') parent.body = BODIES[parent.body].sex === 'f' ? 'woman' : 'man';
      const kids = Object.keys(mix).filter((k) => CHILD_OUTFITS.has(k) && k !== 'girlChador');
      const child = person({ x: s[0], z: s[1], rot: h, outfit: kids.length ? pickA(R, kids) : 'boy', pose: walk ? 'walkParent' : 'holdParent', scale: 1, phase: parent.phase, speed: parent.speed });
      child.follow = { rec: parent, dx: 0.44, dz: 0 }; n -= 2;
      if (R() < 0.4 && n >= 1) { const other = person({ x: s[0], z: s[1], rot: h, adult: true, pose: walk ? 'walk' : 'stand', phase: parent.phase + Math.PI * 0.9, speed: parent.speed }); other.follow = { rec: parent, dx: -0.62, dz: -0.05 }; n--; }
      placeFollowers();
    }
    for (let i = 0; i < nPair && n >= 2; i++) {   // two people side by side, walking or talking
      const s = spot(1.2); if (!s) break;
      const walk = R() < 0.6, h = walk ? heading() : R() * Math.PI * 2;
      const a = person({ x: s[0], z: s[1], rot: h, adult: true, pose: walk ? 'walk' : (R() < 0.2 ? 'phone' : 'stand') });
      const b2 = person({ x: s[0], z: s[1], rot: walk ? h : h + Math.PI - 0.5, adult: true, pose: walk ? 'walk' : 'stand', speed: a.speed, phase: a.phase + 2.2 });
      if (walk) { b2.follow = { rec: a, dx: -0.6, dz: (R() - 0.5) * 0.2 }; a.rot += 0; } else { a.rot = h + 0.45; b2.follow = { rec: a, dx: 0, dz: 0.95, turn: Math.PI - 0.9 }; }
      n -= 2; placeFollowers();
    }
    const nKnot = Math.round(n * (groups.knot || 0) / 3.6), sits = (poseMix.sitCross || 0) / ((poseMix.sitCross || 0) + (poseMix.stand || 0) + 1e-6);
    for (let i = 0; i < nKnot && n >= 3; i++) {   // three to five standing in a loose ring and talking, or sitting together
      const s = spot(1.9); if (!s) break;
      const m = Math.min(n, 3 + Math.floor(R() * 2.4)), sit = R() < sits, rad = (sit ? 0.62 : 0.36) + 0.1 * m, a0 = R() * 6.283, who = outfitFor(true), women = OUTFITS[who].bodies.woman;
      for (let j = 0; j < m; j++) {
        const a = a0 + (j + (R() - 0.5) * 0.45) * (6.283 / (m + 0.7)), q = rad * (0.88 + R() * 0.3), x = s[0] + Math.sin(a) * q, z = s[1] + Math.cos(a) * q; if (!area.inside(x, z)) continue;
        let of = who; if (j) for (let t = 0; t < 6; t++) { of = outfitFor(true); if (!!OUTFITS[of].bodies.woman === !!women) break; }
        person({ x, z, rot: Math.atan2(s[0] - x, s[1] - z) + (R() - 0.5) * 0.7, outfit: of, pose: sit ? 'sitCross' : R() < 0.08 ? 'phone' : 'stand' }); occupy(x, z); n--;
      }
    }
    while (n > 0) {
      const s = spot(); if (!s) break;
      const r = person({ x: s[0], z: s[1] });
      r.rot = r.walking ? heading() : faceAngle(r.x, r.z, r.pose);
      n--;
    }
  }
  function placeFollowers() {
    for (const r of recs) if (r.follow) {
      const f = r.follow, p = f.rec, c = Math.cos(p.rot), s = Math.sin(p.rot);
      r.x = p.x + f.dx * c + f.dz * s; r.z = p.z - f.dx * s + f.dz * c;
      r.rot = p.rot + (f.turn || 0);
      if (!r.placed) { occupy(r.x, r.z); r.placed = true; }
    }
  }
  for (const r of recs) if (!r.fixedY) r.y = o.ground(r.x, r.z);
  // how each one stands, and whom they look at: somebody within two metres and before them, else anywhere
  if (own) for (const r of recs) r.live = false;
  recs.forEach((r, i) => { if (!r.live || r.walking) return; const h = (k) => hash(i * 3.3 + o.seed * 1.9 + k * 7.7); let best = null, d0 = 2.1;
    for (const p of recs) { const dx = p.x - r.x, dz = p.z - r.z, d = Math.hypot(dx, dz); if (p === r || p.walking || d > 2.1 || d < 0.2 || Math.abs(p.y - r.y) > 0.6) continue; const yaw = Math.atan2(Math.sin(Math.atan2(dx, dz) - r.rot), Math.cos(Math.atan2(dx, dz) - r.rot)), c = d * (0.7 + 0.6 * hash(i * 1.3 + p.x)); if (Math.abs(yaw) < 1.25 && c < d0) { d0 = c; best = { yaw, pitch: Math.max(-0.18, Math.min(0.28, Math.atan2(BODIES[r.body].H * r.scale - (lowPose(p.pose) ? 0.8 : BODIES[p.body].H * p.scale), d) * 0.8)) }; } }
    r.stance = stanceOf(r, h, best); });

  // ------------------------------------------------------------ meshes
  // Near people (few): one instanced mesh per geometry (body+outfit+pose+variant), the detailed material. Everyone
  // beyond: one BatchedMesh holding every far and tiny geometry, drawn in a single multi-draw call, each person's
  // colours and walk in a small float texture (4 texels each). A person always has a batch instance, hidden while near.
  const meshes = new Map(), cap = new Map();
  const fine = (lod) => lod === 'near' || lod === 'close' || lod === 'middle';
  const keyOf = (r, lod) => `${r.body}|${r.outfit}|${lod === 'dot' ? r.pose : r.shown || r.pose}|${fine(lod) || isChador(r.outfit) ? r.variant : 0}|${lod}${r.feet && `|${r.feet}`}`;
  const asKey = (r) => `${r.as.name}|${r.as.mirror ? 1 : 0}|${r.as.veil}`;
  for (const r of recs) for (const k of [keyOf(r, 'near'), r.as && asKey(r)]) if (k) cap.set(k, (cap.get(k) || 0) + 1);
  const ATTRS = [['iC0', 4], ['iC1', 4], ['iP0', 4], ['iP1', 4]];
  const geoOf = (key) => { const [body, outfit, pose, variant, lod, feet] = key.split('|'); return geometryFor(body, outfit, pose, lod, +variant, feet); };
  function drapedMesh(r, d) {
    const key = `${asKey(r)}|${d.lod}`; if (meshes.has(key)) return meshes.get(key);
    const geo = ownCopy(d.g), n = Math.min(cap.get(asKey(r)), d.lod === 'close' && !lodFixed ? closeMax + 1 : Infinity), dm = drapedMaterial(d.g.userData.meta, mat.userData.uniforms, { roof, hair: d.lod === 'close' && !r.as.veil, veil: r.as.veil }); drapedMats.set(key, dm);
    for (const [name, sz] of ATTRS) geo.setAttribute(name, new InstancedBufferAttribute(new Float32Array(n * sz), sz));
    const mesh = new InstancedMesh(geo, dm, n); mesh.count = 0; mesh.frustumCulled = false; mesh.name = key; mesh.onBeforeRender = (gl, _s, cam) => { gl.getDrawingBufferSize(size); mat.userData.uniforms.uPx.value = 2 / (cam.projectionMatrix.elements[5] * size.y); };
    group.add(mesh); split(mesh).onBeforeRender = mesh.onBeforeRender; const M = { mesh, list: [], meta: d.g.userData.meta }; meshes.set(key, M); return M;
  }
  // Who is out of the picture is not sent to the card: a ball round those the mesh holds, as they stand now, so that three.js can tell, for every eye (a mirror's, the sun's) by itself. 0.45 m more all round for limbs, cloth
  // and faces the shader moves. `stirs`: for shared culling (lib/cull.js), nothing counts as hidden behind somebody who sways
  const at3 = new Matrix4(), one = new Sphere();
  function bounded(M) {
    const ball = new Sphere(), { mesh } = M; M.moved = true; mesh.userData.stirs = true;
    Object.defineProperty(mesh, 'boundingSphere', { configurable: true, enumerable: true, set() {}, get() {
      if (M.moved) { M.moved = false; ball.makeEmpty(); const b = mesh.geometry.boundingSphere || (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere); for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, at3); one.copy(b); one.radius += 0.45; ball.union(one.applyMatrix4(at3)); } }
      return ball; } });
  }
  // The shadow of a near figure (where a scene lets them cast) is drawn from the thinned index over the same points: 4.5 mm off at most, on a map whose points are centimetres
  function lightShade(mesh, r, lod) {
    if (lod === 'middle' || own) return; let I = null, had = null, mine = null; const g0 = mesh.geometry;
    mesh.onBeforeShadow = () => { const g = mesh.geometry; if (g !== g0) return; I ??= thinIndex(r.body, r.outfit, r.shown || r.pose, lod, r.variant, r.feet || '')?.index ?? null; if (!I || g.userData.openOf !== g.index.count) return; mine ??= new BufferAttribute(I, 1); had = g.index; g.index = mine; };
    mesh.onAfterShadow = () => { if (had) { g0.index = had; had = null; } };
  }
  function meshOf(r, lod) {
    const key = keyOf(r, lod);
    if (meshes.has(key)) return meshes.get(key);
    const geo = geoOf(key).clone();   // instanced attributes are per mesh
    const n = Math.min(cap.get(keyOf(r, 'near')), lod === 'close' && !lodFixed ? closeMax + 1 : Infinity);
    for (const [name, sz] of ATTRS) geo.setAttribute(name, new InstancedBufferAttribute(new Float32Array(n * sz), sz));
    const mesh = new InstancedMesh(geo, mat, n);
    mesh.count = 0; mesh.name = key; const M = { mesh, list: [] }; bounded(M); lightShade(mesh, r, lod);
    group.add(mesh); split(mesh);
    meshes.set(key, M); return M;
  }
  // the batch
  const tiers = lodFixed ? (fine(lodFixed) ? [] : [lodFixed]) : ['far', 'tiny', 'dot'];
  let batch = null; const geoIds = new Map();
  const PW = 256, PH = Math.max(1, Math.ceil((recs.length * 4) / PW)), pdata = new Float32Array(PW * PH * 4);
  const ptex = new DataTexture(pdata, PW, PH, RGBAFormat, FloatType); ptex.needsUpdate = true;
  matFar.userData.pdata = { value: ptex };
  if (tiers.length && recs.length) {
    const keys = new Set(); for (const r of recs) for (const t of tiers) keys.add(keyOf(r, t));
    if (!atOnce) yield* shapesComing([...keys].map((k) => { const [body, outfit, pose, variant, lod, feet] = k.split('|'); return [body, outfit, pose, lod, +variant, feet]; }));
    let nv = 0, ni = 0; for (const k of keys) { const had = CACHE.size, g = geoOf(k); if (CACHE.size > had) yield; nv += g.attributes.position.count; ni += g.index.count; }
    batch = new BatchedMesh(recs.length, nv, ni, matFar);
    batch.sortObjects = false; batch.name = 'people-batch';
    for (const k of keys) geoIds.set(k, batch.addGeometry(geoOf(k)));
    group.add(batch);
  }
  const m4 = new Matrix4(), q4 = new Quaternion(), v3 = new Vector3(), s3 = new Vector3(), qL = new Quaternion(), eL = new Euler(), UP = new Vector3(0, 1, 0);
  function writeMatrix(r) {
    q4.setFromAxisAngle(UP, r.rot); if (r.lean) q4.multiply(qL.setFromEuler(eL.set(r.lean[0], 0, r.lean[1]))); v3.set(r.x, r.y, r.z); s3.setScalar(r.scale); if (r.wide) { s3.x *= r.wide; s3.z *= 0.5 + 0.5 * r.wide; } m4.compose(v3, q4, s3);
    if (r.bid !== undefined) batch.setMatrixAt(r.bid, m4);
    if (fine(r.lod)) { if (r.M.meta && OLD[r.body]) m4.scale(s3.setScalar(OLD[r.body])); r.M.mesh.setMatrixAt(r.idx, m4); r.M.mesh.instanceMatrix.needsUpdate = true; r.M.moved = true; }
  }
  const legLenOf = (r) => geoOf(keyOf(r, tiers[0] || lodFixed || 'near')).userData.legLen;
  const roofOf = (r) => (roof ? Math.round(15 * Math.min(1, Math.max(0, +(r.indoors ?? (roofAt ? roofAt(r.x, r.y, r.z) : !!inn))))) : 0);
  function personData(r) {
    const c = r.colors, L = r.legLen ?? (r.legLen = legLenOf(r));
    const A = r.walking ? strideAmp(r.speed || 1, L) : 0, live = r.live ? (r.walking ? A + 1 : packStance(r.stance)) : A;
    r.rate = r.walking && o.move && !o.still ? strideRate(r.speed, L, A, r.scale) : 0;
    return [pack(c.skin), pack(c.hair), pack(c.top), pack(c.bottom), pack(r.feet === 'socks' ? c.sock : c.shoe), pack(c.acc), pack(c.acc2), Math.min(0.99, c.rough) + (c.print ? (c.print[0] || 0) + 4 * (c.print[1] || 0) : 0) + 16 * (r.roof = roofOf(r)),
      r.phase, r.rate, live, L, c.beard, c.hairAmt, (BODIES[r.body].sex === 'f' ? 1 : 0) + ({ older: 2, child: 4 }[BODIES[r.body].age] || 0), c.eye];
  }
  function writeNear(r) {
    const g = r.M.mesh.geometry, d = personData(r), mt = r.M.meta;
    if (mt && r.live && !r.walking && !/walk/.test(r.as.name)) d[10] = packStance({ ...r.stance, amt: r.stance.amt * 0.3, yaw: r.stance.yaw - mt.yaw });   // (these were draped with the weight on one leg and the head turned already)
    ATTRS.forEach(([name], k) => { const at = g.attributes[name]; at.array.set(d.slice(k * 4, k * 4 + 4), r.idx * 4); at.needsUpdate = true; });
    writeMatrix(r);
  }
  if (batch) for (const r of recs) {   // every person's batch instance and data
    r.bid = batch.addInstance(geoIds.get(keyOf(r, tiers[0])));
    pdata.set(personData(r), r.bid * 16); writeMatrix(r);
  }
  function setLod(r, lod) {
    const d = fine(lod) && r.as ? drapedAt(r.as, lod) : null, dk = d ? d.lod : ''; if (d === false) r.as = null;
    if (r.lod === lod && (r.dk || '') === dk) return; r.dk = dk;
    if (fine(r.lod)) {   // out of its instanced mesh: the last one takes its place
      const M = r.M, last = M.list.pop();
      if (last !== r) { M.list[r.idx] = last; last.idx = r.idx; writeNear(last); }
      M.mesh.count = M.list.length; M.moved = true;
    }
    r.lod = lod;
    if (fine(lod)) {
      const M = d ? drapedMesh(r, d) : meshOf(r, r.as ? (lodFixed || 'near') : lod); r.M = M; r.idx = M.list.length; M.list.push(r); M.mesh.count = M.list.length; writeNear(r);
      if (batch) batch.setVisibleAt(r.bid, false);
    } else if (lod === 'none') { if (batch) batch.setVisibleAt(r.bid, false); }
    else if (batch) { batch.setGeometryIdAt(r.bid, geoIds.get(keyOf(r, lod))); batch.setVisibleAt(r.bid, true); writeMatrix(r); }
  }
  const camPos = new Vector3(); let haveCam = false, lastCam = new Vector3(1e9, 0, 0), lodClock = 0;
  if (o.camera) { camPos.copy(o.camera.isVector3 ? o.camera : o.camera.position); haveCam = true; }
  // the few nearest are drawn in full; such a figure takes some 30 ms to make, so one new one at a time
  // (on phones a worker makes them: `made` is false until one has come, and the figure stays as it is so long)
  const made1 = (r, lod) => !!r.as || CACHE.has(`${r.body}|${r.outfit}|${r.shown || r.pose}|${lod}|${r.variant}${r.feet && `|${r.feet}`}`), there = (r, lod) => !!r.as || shapeReady(r.body, r.outfit, r.shown || r.pose, lod, r.variant, r.feet || '');
  let waiting = false;
  // The level `middle` (thin.js) for whoever is near but not seen large: by the points of the screen a figure is high, not by metres, so a small or coarse screen has it from nearer and a zoomed-in one from farther (a scene that gives only a place, no camera: as at a desk). What it
  // leaves out is 4.5 mm at most (2 round the head), one point of the screen at this height. Until it has been made (beside the page) the near figure stands there.
  let MIDDLE = own ? 0 : o.lod?.middle === false ? 0 : +(o.lod?.middle ?? 380); let points = 1500, seenBy = 0, later = false;   // points: how many a metre takes at one metre from the eye
  function lens(cam) { const f = cam?.isPerspectiveCamera ? cam.projectionMatrix.elements[5] : 1.87; if (typeof innerHeight === 'undefined') return; points = f * innerHeight * Math.min(2, globalThis.devicePixelRatio || 1) / 2; }
  const middle = (r, d) => MIDDLE > 0 && !r.as && !r.fixed && 1.7 * r.scale * points / Math.max(d, 0.1) < MIDDLE * (r.lod === 'middle' ? 1.06 : 1) && (document.getElementById('ld') ? !(later = true) : true) && !!middleFor(r.body, r.outfit, r.shown || r.pose, r.variant, r.feet || '');
  function assignLod(first) {
    const close = [], coming = [], wait = !first && !document.getElementById('ld'); waiting = false;   // (behind the loading bar they are made at once, so that the opening view has them)
    for (const r of recs) {
      let lod = lodFixed;
      if (!lod) {
        if (!haveCam) lod = 'far';
        else {
          const d = Math.hypot(r.x - camPos.x, r.y + 1 - camPos.y, r.z - camPos.z), h = fine(r.lod) ? 1 : -1, h2 = r.lod === 'tiny' ? -1 : 1, h3 = r.lod === 'dot' || r.lod === 'none' ? -1 : 1;
          lod = d < lodNear + h ? 'near' : d < lodFar + h2 * 2 ? 'far' : d < lodDot + h3 * 2 ? 'tiny' : d < lodMax + h3 ? 'dot' : 'none';
          if (r.as && d < lodNear + 12) drapedAt(r.as, d < lodClose + 3 ? 'close' : 'near');   // on its way before it is needed
          if (wait) { if (d < lodNear + 4 && !there(r, 'near') && lod === 'near' && !fine(r.lod)) lod = d < lodFar ? 'far' : r.lod; if (d < lodClose + 3) coming.push([d, r]); }
          if (d < lodClose + (r.lod === 'close' ? 0.5 : 0)) close.push([d, r]);
        }
      }
      if (lod === 'near' && !lodFixed && !first && middle(r, Math.hypot(r.x - camPos.x, r.y + 1 - camPos.y, r.z - camPos.z))) lod = 'middle'; r.want = lod;
    }
    coming.sort((a, b) => a[0] - b[0]); for (const [, r] of coming.slice(0, closeMax + 1)) there(r, 'close');
    close.sort((a, b) => a[0] - b[0]); let made = first ? -1 : 0;
    for (const [, r] of close.slice(0, closeMax)) { if (wait && !there(r, 'close')) continue; if (!made1(r, 'close')) { if (made > 0) { waiting = true; if (r.lod === 'close') r.want = 'close'; continue; } made++; } r.want = 'close'; }
    for (const r of recs) if (r.want !== 'close') setLod(r, r.want);   // first those who leave, to make room
    for (const r of recs) if (r.want === 'close') setLod(r, 'close');
    lastCam.copy(camPos); heard = news.count; if (laid) layTablets();
  }
  let laid = false, heard = 0; assignLod(true);

  // contact shadows
  let shadows = null;
  if (o.shadow) {
    const sg = new PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2);
    const sm = new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
    shadows = new InstancedMesh(sg, sm, recs.length); shadows.frustumCulled = false; shadows.renderOrder = 1; shadows.name = 'people-shadows';
    group.add(shadows);
  }
  function writeShadow(r, i) {
    if (!shadows) return;
    const seated = lowPose(r.pose), w = (seated ? 0.95 : 0.62) * r.scale, d = (seated ? 1.05 : 0.5) * r.scale;
    q4.setFromAxisAngle(UP, r.rot); v3.set(r.x, r.y + (r.pose === 'sitLedge' ? -9 : 0.012), r.z);
    s3.set(w, 1, d); shadows.setMatrixAt(i, m4.compose(v3, q4, s3)); shadows.instanceMatrix.needsUpdate = true;
  }
  recs.forEach(writeShadow);
  // a clay tablet before everyone at prayer (option tablets: true, or { lift: how high it lies above the person's ground, on a runner }): Shia shrines and mosques only.
  // Under the forehead of whoever is prostrate; before one who stands or bows where the forehead will come down, a little to one side or the other
  let tablets = null; const lays = recs.map((r, i) => [r, i]).filter(([r]) => (r.tablet ?? !!o.tablets) && tabletAt(BODIES[r.body], r.pose) !== null), LIFT = o.tablets?.lift ?? 0;
  function layTablets() {
    if (!tablets) return; const g = tablets.geometry; let n = 0;
    for (const [r, i] of lays) {
      if (haveCam && !lodFixed && Math.hypot(r.x - camPos.x, r.y - camPos.y, r.z - camPos.z) > 45) continue;   // (a pixel from there)
      const down = r.pose === 'sujud', h = hash(i * 2.9 + o.seed), h2 = hash(i * 7.7 + o.seed), z = tabletAt(BODIES[r.body], r.pose) * r.scale * (r.wide ? 0.5 + 0.5 * r.wide : 1) + (down ? 0 : (h - 0.5) * 0.07), x = down ? 0 : (h2 - 0.5) * 0.06, c = Math.cos(r.rot), s = Math.sin(r.rot);
      q4.setFromAxisAngle(UP, h * 6.283); v3.set(r.x + x * c + z * s, r.y + LIFT, r.z - x * s + z * c); s3.setScalar(1); tablets.setMatrixAt(n, m4.compose(v3, q4, s3));
      g.attributes.iC1.setXYZW(n, 0, 0, pack(clayOf(h2)), 0.93 + 16 * roofOf(r)); n++;
    }
    tablets.count = n; tablets.instanceMatrix.needsUpdate = true; g.attributes.iC1.needsUpdate = true;
  }
  if (lays.length) {
    const g = tabletGeometry().clone(); for (const [name, sz] of ATTRS) g.setAttribute(name, new InstancedBufferAttribute(new Float32Array(lays.length * sz), sz));
    tablets = new InstancedMesh(g, mat, lays.length); tablets.frustumCulled = false; tablets.name = 'prayer-tablets'; group.add(tablets); layTablets(); laid = true;
  }
  // the long shadow the sun throws (option sunShadow): see shadow.js
  const cast = o.sunShadow ? sunShadows(recs, { ground: o.ground, low: lowPose, long: (r) => isChador(r.outfit) || /robe|thobe|gown/i.test(r.outfit), ...(o.sunShadow === true ? {} : o.sunShadow) }) : null;
  if (cast) group.add(cast.mesh);

  // ------------------------------------------------------------ motion
  // orbit: walkers circle a centre (tawaf): { center: [x, z], dir: 1 anticlockwise seen from above (x east, -z north), -1 clockwise }
  const orbitRot = (r) => { const O = o.orbit, dx = r.x - O.center[0], dz = r.z - O.center[1], d = O.dir ?? 1; return Math.atan2(dz * d, -dx * d) + (r.orbitDrift ?? 0); };
  if (o.orbit) for (const r of recs) if (r.walking && !r.follow) { r.orbitDrift = (R() - 0.5) * 0.12; r.rot = orbitRot(r); }
  const steer = (r, dt) => {
    if (o.orbit) { r.rot = orbitRot(r); return; }
    if (!area) return;
    const ax = r.x + Math.sin(r.rot) * 2.2, az = r.z + Math.cos(r.rot) * 2.2;
    if (!area.inside(ax, az) || !clear(ax, az)) r.rot += (r.turnDir || (r.turnDir = R() < 0.5 ? -1 : 1)) * 1.1 * dt;
    else if (r.turnDir && area.inside(r.x + Math.sin(r.rot) * 4, r.z + Math.cos(r.rot) * 4) && clear(r.x + Math.sin(r.rot) * 4, r.z + Math.cos(r.rot) * 4)) r.turnDir = 0;
  };
  const avoid = makeAvoid({ group, recs, area, ground: o.ground, clear, off: !!o.orbit || o.avoid === false }); let settled = false;
  let tNow = 0;
  function update(t, dt = 1 / 60, camera) {
    tNow = t; if (!o.still) mat.userData.uniforms.uTime.value = t;
    if (camera && !lodFixed) { camPos.copy(camera.position); lens(camera); if (!haveCam || camPos.distanceToSquared(lastCam) > 0.25 || waiting || Math.abs(points / seenBy - 1) > 0.05) { seenBy = points; haveCam = true; assignLod(); } }
    if (heard !== news.count || later && !document.getElementById('ld')) { later = false; assignLod(); }
    if (o.still) return;
    const known = avoid.on(t);
    if (known && !settled) { settled = true; const was = o.onMove && recs.map((r) => [r.x, r.y, r.z]); if (avoid.settle()) { if (area) placeFollowers(); recs.forEach((r, i) => { if (r.follow) r.y = avoid.y(r, o.ground(r.x, r.z), 9); writeMatrix(r); writeShadow(r, i); cast?.write(r, i); if (was && (was[i][0] !== r.x || was[i][1] !== r.y || was[i][2] !== r.z)) o.onMove(r, i, was[i]); }); layTablets(); } }
    if (!o.move) return;
    dt = Math.min(dt, 0.1);
    let moved = false;
    for (const r of recs) {
      if (!r.walking) continue;
      if (r.follow) continue;
      if (!known || !avoid.step(r, dt)) steer(r, dt);
      const x = r.x + Math.sin(r.rot) * r.speed * dt, z = r.z + Math.cos(r.rot) * r.speed * dt; moved = true;
      if (known && !avoid.may(r, x, z) && avoid.may(r, r.x, r.z)) continue;
      r.x = x; r.z = z; r.y = known ? avoid.y(r, o.ground(x, z), dt) : o.ground(x, z);
    }
    if (!moved) return;
    for (const r of recs) if (r.follow && r.walking) { const f = r.follow, p = f.rec, c = Math.cos(p.rot), s = Math.sin(p.rot); r.x = p.x + f.dx * c + f.dz * s; r.z = p.z - f.dx * s + f.dz * c; r.rot = p.rot + (f.turn || 0); r.y = known ? avoid.y(r, o.ground(r.x, r.z), dt) : o.ground(r.x, r.z); }
    lodClock += dt;
    if (lodClock > 0.3) { lodClock = 0; if (!lodFixed && haveCam) assignLod(); if (roofAt) for (const r of recs) if (r.walking && roofOf(r) !== r.roof) { if (batch) { pdata.set(personData(r), r.bid * 16); ptex.needsUpdate = true; } if (fine(r.lod)) writeNear(r); } }
    recs.forEach((r, i) => { if (r.walking) { writeMatrix(r); writeShadow(r, i); cast?.write(r, i); } });
  }
  function applyColors(col, night, sky) {
    if (cast && sky?.sunDir) cast.setSun(sky.sunDir, (sky.sun ?? 1) * (1 - night));
    if (shadows) shadows.material.opacity = 0.5 - 0.22 * night;
  }
  const api = {
    group, people: recs, material: mat, update, applyColors,
    // a light of their own colours by night, from lamps or lit paving round them (0 by default): setFill(r, g, b)
    setFill(r, g, b) { mat.userData.uniforms.uFill.value.setRGB(r, g, b); },
    // how much of the sun (and moon) and of the sky's light reaches those under a roof, 0..1 (option indoors)
    setIndoors,
    // where the sun stands (a direction to it, any length) and how strong its light is, 0..1: for sunShadow
    setSun(dir, strength = 1) { cast?.setSun(dir, strength); },
    // points of the screen under which somebody is drawn at the level middle (0: nobody), for the checks: tools/check-people.mjs
    setMiddle(px) { const was = MIDDLE; if (!own) MIDDLE = px; assignLod(); return was; },
    setLOD(cam) { lens(cam); camPos.copy(cam.isVector3 ? cam : cam.position); haveCam = true; assignLod(); },
    stats() { let tris = 0, draws = 0; for (const m of group.children) if (m.isInstancedMesh && m.count && m !== shadows && m !== tablets && m !== cast?.mesh) { draws++; const g = m.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * m.count; } if (batch) { draws++; for (const r of recs) if (!fine(r.lod) && r.lod !== 'none') tris += geoOf(keyOf(r, r.lod)).index.count / 3; } return { people: recs.length, draws, tris: Math.round(tris), near: recs.filter((r) => fine(r.lod)).length }; },
    dispose() { for (const m of group.children) { if (m.isInstancedMesh || m.isBatchedMesh) m.geometry.dispose(); } ptex.dispose(); mat.dispose(); matFar.dispose(); for (const m of drapedMats.values()) m.dispose(); shadows?.material.dispose(); group.removeFromParent(); },
  };
  globalThis.__crowds?.push(api);   // (only when a check script has asked for them: tools/check-crowd.mjs)
  return api;
}

// one person: makePerson({ body, outfit, pose, colors, lod: 'near' | 'far', x, y, z, rot, scale, seed, walk })
export function makePerson(p = {}) {
  const ppl = makePeople({ seed: p.seed ?? 1, palette: p.palette || 'city', indoors: p.indoors, shadow: p.shadow ?? false, lod: { fixed: p.lod || 'near' }, move: p.move ?? false, points: [{ x: 0, y: 0, z: 0, ...p }] });
  return { ...ppl, person: ppl.people[0] };
}

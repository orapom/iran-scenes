// The people of the complete city, from the shared people library: men and boys in a sleeved tunic to the knee over loose trousers, belted, most
// bareheaded with bushy hair, some in a felt cap; women in a long sleeved tunic to the ankle, some girdled below the bust, their hair
// bound (the veil belonged to noblewomen and court musicians: NOTES.md, "People and animals"). Hair, caps and belts are sasanian-dress.js. Who stands where is
// made up. By night only a few remain, by the lamps.
import { DoubleSide, Group } from 'three';
// opened in the complete state: the library is fetched along with the scene, so the people come soon after the first frame
if (typeof location !== 'undefined' && /[?&]era=complete/.test(location.search)) import('../../../lib/people.js').catch(() => {});
import { attire } from './sasanian-dress.js';
import { hideMat, shadeHue } from './animal.js';
import { rng } from './plan.js';
import { xz } from '../outline.js';
import { packTrain } from './pack-train.js';
export const meta = {
  id: 'bishapur/city-townsfolk', name: { fa: 'مردم شهر، حدود ۲۷۰ میلادی (بازسازی)', en: 'Townsfolk, about 270 AD (reconstruction)' },
  kind: 'person', place: 'bishapur', made: 'code',
  size: { w: 60, d: 45, h: 1.75 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 150000 },
};
const LEATHER = ['#4a3222', '#5a3e2a', '#38271b'], TUNIC = ['#cfc3a8', '#bda98a', '#a58c6a', '#d8ceb8', '#8c6352', '#9a7a58', '#7f7a6a', '#b39d6c', '#7c7a60', '#c2b295', '#7e8080'], TROUSER = ['#8f7a5c', '#a99676', '#7e6a50', '#8c7a63', '#b9a98a', '#6b6055'];
const GOWN = ['#cdb68e', '#94695a', '#baa57a', '#a39273', '#b7a184', '#d6ccb6', '#8a7a86', '#8e8d88'], HAIR = ['#33251b', '#3d2c1f', '#4a3524', '#2c211a'], GREY = ['#8d8882', '#a9a49d'], FELT = ['#8a6f4e', '#6a5540', '#a08c6c', '#5a4636'], BELT = ['#5a3a26', '#74463a', '#c9b48a', '#5e6066', '#8a6a34'];
export const PALETTE = { skinTone: 'softened', skin: ['#d6a786', '#cc9a78', '#c08b69', '#b07a5a', '#a87350'], hair: HAIR, grey: GREY, mix: { kameez: 1 }, poses: { stand: 1 }, colors: { kameez: { top: TUNIC, bottom: TROUSER, shoe: LEATHER }, thobe: { top: GOWN, shoe: LEATHER } } };
const turn = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const SKULL = { man: 0.118, woman: 0.112, boy: 0.105, girl: 0.105 }, STAND = {};
// one person: kind m(an), o(ld man), w(oman), b(oy), g(irl)
function one(R, kind, at, top) {
  const P = (a) => a[Math.floor(R() * a.length)], woman = kind === 'w' || kind === 'g', hair = kind === 'o' ? P(GREY) : P(HAIR), cap = kind === 'm' && R() < 0.3 || kind === 'o' && R() < 0.5 ? P(FELT) : null;
  return { p: { ...at, outfit: woman ? 'thobe' : 'kameez', body: { m: 'man', o: 'man', w: 'woman', b: 'boy', g: 'girl' }[kind], colors: { hair, acc2: hair, top: top || P(woman ? GOWN : TUNIC), beard: kind === 'm' || kind === 'o' ? 0.55 + R() * 0.45 : 0, hairAmt: 1 } }, w: { hair, cap, belt: woman && R() < 0.4 ? null : P(BELT) } };
}
// points: [u, v, looks at u, v (the streets' frame), kind, pose, colour of the tunic, stays by night]
const SQUARE = [
  [-3.6, -6.4, -2.7, -5.9, 'm', 'stand', '#94695a', 1], [-2.7, -5.8, -3.6, -6.4, 'm', 'stand', '#cfc3a8', 1], [-3.3, -5.3, -3.2, -6.2, 'o', 'stand', '#a58c6a', 1],
  [9.4, -2.9, 11, -1.2, 'w', 'stand', '#d6ccb6', 0], [12.5, -2.7, 11, -1.2, 'm', 'stand', '#b39d6c', 1], [9.2, 0.2, 11, -1.2, 'w', 'stand', '#94695a', 0], [8.7, 1.0, 9.4, 0.1, 'g', 'stand', '#cdb68e', 0],
  [-1.3, -3.0, 0.4, -4.4, 'o', 'sitCross', '#c2b295', 1], [0.5, -3.3, -1.0, -4.0, 'm', 'sitCross', '#7c7a60', 1],
  [-5.6, 5.1, -6.8, 6.4, 'm', 'stand', '#a58c6a', 0], [-4.9, 2.2, 0, 0, 'm', 'stand', '#9a7a58', 0], [-5.5, 2.7, 0, 0, 'b', 'stand', '#cfc3a8', 0],
  [19.4, -0.9, 22, -4, 'm', 'stand', '#7f7a6a', 1], [15.2, 3.4, 16.1, 4.0, 'w', 'stand', '#baa57a', 0], [16.1, 4.1, 15.2, 3.4, 'm', 'stand', '#cfc3a8', 0],
  [5.2, 10.6, 3, 0, 'o', 'sitCross', '#bda98a', 0], [-2.4, -13.3, 6, -13, 'm', 'stand', '#7e8080', 0], [7.6, -8.6, 16, -9, 'm', 'stand', '#8c6352', 0],
].map(([u, v, a, b, ...q]) => [...xz(u, v), ...xz(a, b), ...q]);
const inside = (P, x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };
// walkers: [the ground they keep to (world), how many, seed, which way (turn about y)]
// shops: [x, z, nx, nz, width] of the main streets' shops, for their keepers and customers
export async function townsfolk(ground, streets, still, shops = []) {
  const [{ makePeople, geometryFor }, { peopleMaterial }] = await Promise.all([import('../../../lib/people.js'), import('../../../lib/people/material.js')]);
  const wool = hideMat(); wool.side = DoubleSide;
  const o = { palette: PALETTE, ground, still, lod: { near: 11, far: 34 } }, crowds = [];
  // how far a pose moves the head and the waist from where they are standing
  const head = (body, outfit, pose) => { const g = geometryFor(body, outfit, pose, 'near'), p = g.attributes.position, s = g.attributes.aSlot; let x = 0, z = 0, n = 0; for (let i = 0; i < p.count; i++) if (s.getX(i) > 10.5) { x += p.getX(i); z += p.getZ(i); n++; } return [x / n, g.userData.height - SKULL[body], z / n]; };
  const add = (L, seed, night, at, poly) => {
    let d = null; const c = makePeople({ ...o, seed, points: L.map((e) => e.p), onMove: () => d?.moved() });   // (whoever the library steps out of a solid takes hair, cap, belt and load along)
    for (const e of L) { const { body, outfit, pose } = e.p; if (/^sit/.test(pose)) { const a = (STAND[body] ||= head(body, outfit, 'stand')), b = head(body, outfit, pose); e.w.headOff = e.w.waistOff = b.map((v, i) => v - a[i]); e.w.belt = null; } }
    { const f = peopleMaterial(false, c.material.userData.uniforms, { folds: true }); c.material.defines = f.defines; c.material.onBeforeCompile = f.onBeforeCompile; c.material.customProgramCacheKey = f.customProgramCacheKey; }   // the cloth's fine folds, near by
    const done = new Set(); c.group.traverse((m) => { m.userData.noCollide = true; if (m.isMesh && m.material?.isMeshStandardMaterial && !done.has(m.material)) { done.add(m.material); shadeHue(m.material); } }); if (!done.has(c.material)) shadeHue(c.material);
    d = attire(c.people, L.map((e) => e.w), wool); d.group.traverse((m) => { m.userData.noCollide = true; }); if (!poly) for (const g of [c.group, d.group]) g.traverse((m) => { if (m.isMesh && m.name !== 'people-shadows') m.castShadow = true; });   // (those who stand: the shadow map is drawn once)
    const train = L.some((e) => e.lead) ? packTrain(c.people.filter((_, i) => L[i].lead), ground) : null;
    crowds.push({ c, d, night, at, poly, train });
  };
  const R = rng(270), sq = SQUARE.map(([x, z, tx, tz, k, pose, top, night]) => ({ ...one(R, k, { x, z, y: ground(x, z), rot: turn(x, z, tx, tz), pose }, top), night }));
  add(sq.filter((p) => p.night), 5, true, null); add(sq.filter((p) => !p.night), 8, false, null);
  // a keeper sitting or standing by his goods, at many a shop somebody buying
  { const r = rng(415), L = []; for (const [x, z, nx, nz, w] of shops) { if (Math.hypot(x, z) > 175) continue; const tx = -nz, tz = nx, at = (q, s) => { const X = x + nx * q + tx * s, Z = z + nz * q + tz * s; return { x: X, z: Z, y: ground(X, Z) }; }, g = r() < 0.5 ? -1 : 1, sit = r() < 0.55, a = at(sit ? 0.95 : 0.55, g * (w / 2 + (sit ? 1.15 : 1.1))); if (r() < 0.8) L.push(one(r, r() < 0.7 ? 'm' : 'o', { ...a, rot: Math.atan2(nx, nz) - g * 0.5 * Math.sign(1), pose: sit ? 'sitCross' : 'stand' }));
      for (let k = r() < 0.6 ? 1 + Math.floor(r() * 1.6) : 0; k > 0; k--) { const b = at(1.75 + r() * 0.3, g * (w / 2 + 0.2) - g * k * 0.72); L.push(one(r, r() < 0.5 ? 'w' : 'm', { ...b, rot: Math.atan2(-nx, -nz) + (r() - 0.5) * 0.7, pose: 'stand' })); } }
    if (L.length) add(L, 77, false, [0, 0, 330]); }
  for (const [poly, count, seed, flow] of streets) {
    const r = rng(seed), xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), L = [];
    while (L.length < count) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inside(poly, x, z)) continue; const rot = flow + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.24, speed = 0.95 + r() * 0.35, pair = r() < 0.4, kind = () => { const q = r(); return q < 0.56 ? 'm' : q < 0.66 ? 'o' : 'w'; };
      for (const side of pair ? [-0.34, 0.34] : [0]) { const px = x + side * Math.cos(rot), pz = z - side * Math.sin(rot); L.push(one(r, side > 0 && r() < 0.3 ? (r() < 0.5 ? 'b' : 'g') : kind(), { x: px, z: pz, rot, pose: 'walk', speed, phase: r() * 6.28 })); } }
    // two lead a donkey; some carry: water jars on the head, sacks or brushwood on the back
    let lead = 0; for (const e of L) { const { body } = e.p; if (body === 'man' && lead < 2 && !L.some((q) => q !== e && Math.hypot(q.p.x - e.p.x, q.p.z - e.p.z) < 1)) { e.lead = 1; lead++; e.p.speed = 0.95; continue; } const q = r(); if (body === 'woman' && q < 0.4) { e.w.load = 'jarF'; e.w.loadCol = ['#8a6448', '#7d5a42', '#9a7252'][Math.floor(q * 7.4)]; } else if (body === 'man' && q < 0.3) { e.w.load = q < 0.17 ? 'sackM' : 'woodM'; e.w.loadCol = q < 0.17 ? '#a8946e' : '#7a6248'; } }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; add(L, seed, false, [cx, cz, Math.hypot(x1 - x0, z1 - z0) / 2 + 130], poly);
  }
  let night = 0;
  const api = {
    worn: () => crowds.map(({ c, d }) => [c.people, d.group]),
    groups: crowds.flatMap((c) => [c.c.group, c.d.group, ...(c.train ? [c.train] : [])]),
    update(t, dt, cam) { for (const { c, d, night: n, at, poly, train } of crowds) { const on = !!(n || night < 0.6) && (!at || Math.hypot(cam.position.x - at[0], cam.position.z - at[1]) < at[2]); if (!poly && on !== c.group.visible) api.onchange?.(); c.group.visible = d.group.visible = on; if (train) train.visible = on; if (!on) continue;
      if (poly && !still) for (const r of c.people) { const f = r.home ??= r.rot; if (!inside(poly, r.x + Math.sin(r.rot) * 1.5, r.z + Math.cos(r.rot) * 1.5)) r.rot += (r.side ??= r.phase > 3.14 ? 1 : -1) * 1.4 * Math.min(dt, 0.1); else { const e = Math.atan2(Math.sin(2 * (f - r.rot)), Math.cos(2 * (f - r.rot))) / 2; r.rot += e * Math.min(1, dt * 0.5); } }   // turns back at the street's end, else keeps to its line
      c.update(t, dt, cam); d.update(still ? performance.now() / 1000 : t, cam); if (train) { const far = Math.hypot(cam.position.x - at[0], cam.position.z - at[1]) > at[2] - 25; train.visible = !far; if (!still && !far) train.userData.follow(cam); } } },
    applyColors(col, k) { night = k; for (const { c } of crowds) { c.applyColors(col, k); c.setFill(0.02 * k, 0.016 * k, 0.013 * k); } },
  };
  return api;
}
export function build() { const g = new Group(); row().then((p) => g.add(p)); return g; }   // (the people arrive a moment later)
async function row() {
  const { makePeople } = await import('../../../lib/people.js'), R = rng(3), L = ['m', 'o', 'w', 'm', 'b', 'w'].map((k, i) => one(R, k, { x: i * 0.9 - 2.25, y: 0, z: 0, rot: 0, pose: 'stand' }));
  const c = makePeople({ palette: PALETTE, seed: 5, points: L.map((e) => e.p) }), m = hideMat(); m.side = DoubleSide; c.group.add(attire(c.people, L.map((e) => e.w), m).group); return c.group;
}

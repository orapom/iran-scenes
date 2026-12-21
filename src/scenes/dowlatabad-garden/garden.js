// The garden before the hashti, from the photos (x01, c21, c37, w47): the long pool on the axis in a flush kerb of
// pale stone with fountain heads on its middle line, wide walks of pale stone slabs either side, low clipped hedges
// and flowering shrubs along their outer edges, dusty beds of grass, vines and pomegranates under the old Eldar pines,
// a paved forecourt before the pavilion's plinth, buff stone benches, black lamp posts with hanging lanterns, a few
// visitors. World frame: x right, y up, z toward the camera (the camera stands at the pool's near end, at z = 0).
import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, TorusGeometry, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter, Vector2, BufferGeometry, Float32BufferAttribute,
  Points, PointsMaterial, AdditiveBlending, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { pavingTextures, KAH_M } from './tex.js';
import { litPatch, ZF } from './pavilion.js';

// the pool: inner half-width, near and far ends of the water, coping width, kerb top, water level, fountain spacing
export const POOL = { hw: 3.4, z0: 6, z1: -40, cope: 0.45, top: 0.1, water: -0.02, step: 8, first: 1 };
export const WALK = 8.3;   // the walks run out to |x| = WALK
const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
export const FOUNTAINS = (() => { const L = []; for (let z = POOL.first; z > POOL.z1 + 2; z -= POOL.step) L.push(z); return L; })();

// dusty garden soil with a thin cover of grass and fallen needles (the beds under the pines)
function soilTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(88);
  g.fillStyle = '#8a7558'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '110,92,66' : '160,140,108'},${0.08 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * S, r() * S, 4 + r() * 30, 3 + r() * 18, r() * 3, 0, 6.28); g.fill(); }
  // grass tufts in patches
  for (let k = 0; k < 7000; k++) {
    const x = r() * S, y = r() * S, patch = Math.sin(x * 0.02) * Math.cos(y * 0.025) + Math.sin(x * 0.05 + y * 0.03);
    if (patch < 0.1 && r() < 0.7) continue;
    const L = 0.6 + r() * 0.6; g.strokeStyle = `rgba(${Math.round(85 * L)},${Math.round(112 * L)},${Math.round(48 * L)},.85)`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); g.stroke();
  }
  // pine needles and twigs
  for (let k = 0; k < 1600; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '120,95,60' : '70,58,40'},.6)`; const x = r() * S, y = r() * S, a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(40, 40); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function garden(U, stoneTex) {
  const parts = {}, o = new Object3D();
  // ------------------------------------------------------------------ the ground
  const pv = pavingTextures();
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.6, 0.6) });
  litPatch(paveMat, U, 'pave', 0.22);
  const planar = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getZ(i); } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
  const flat = (xa, xb, za, zb, y = 0) => { const g = new PlaneGeometry(xb - xa, zb - za); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
  const cw = POOL.hw + POOL.cope;
  const walks = [
    flat(-WALK, -cw, POOL.z1, 22), flat(cw, WALK, POOL.z1, 22),
    flat(-cw, cw, POOL.z0 + POOL.cope, 22),
    flat(-16, 16, ZF + 0.2, POOL.z1),          // the forecourt
  ];
  const pave = new Mesh(mergeGeometries(walks.map(planar)), paveMat); pave.receiveShadow = true; parts.pave = pave;
  const soilMat = new MeshStandardMaterial({ map: soilTexture(), roughness: 0.97, metalness: 0, color: 0xd8d0c0 });
  litPatch(soilMat, U, 'soil', 0.12);
  const soil = new Mesh(mergeGeometries([flat(-260, -WALK, -400, 80, -0.04), flat(WALK, 260, -400, 80, -0.04), flat(-WALK, WALK, -400, ZF, -0.04)]), soilMat);
  soil.receiveShadow = true; parts.soil = soil;
  // the kerbs at the edges of the walks (low stone, a hand high)
  const kerbs = [box(-WALK - 0.12, -WALK + 0.06, -0.04, 0.12, POOL.z1, 22), box(WALK - 0.06, WALK + 0.12, -0.04, 0.12, POOL.z1, 22)];

  // ------------------------------------------------------------------ the pool's coping and fountains
  const cope = [];
  const { hw, z0, z1 } = POOL;
  cope.push(box(-cw, -hw, -0.02, POOL.top, z1 - POOL.cope, z0 + POOL.cope), box(hw, cw, -0.02, POOL.top, z1 - POOL.cope, z0 + POOL.cope));
  cope.push(box(-hw, hw, -0.02, POOL.top, z0, z0 + POOL.cope), box(-hw, hw, -0.02, POOL.top, z1 - POOL.cope, z1));
  cope.push(box(-hw - 0.02, -hw + 0.01, POOL.water - 0.5, POOL.top, z1, z0), box(hw - 0.01, hw + 0.02, POOL.water - 0.5, POOL.top, z1, z0));
  cope.push(box(-hw, hw, POOL.water - 0.5, POOL.top, z1 - 0.01, z1 + 0.01));
  // the fountain heads: a small round stone basin-post just above the water, a bronze nozzle
  // (c34, w47): a pale rounded stone head, egg-shaped, standing a hand above the water
  for (const z of FOUNTAINS) {
    cope.push(new CylinderGeometry(0.12, 0.15, 0.3, 12, 1).translate(0, POOL.water - 0.02, z).toNonIndexed());
    const hd = new SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); hd.scale(1, 1.5, 1); cope.push(hd.translate(0, POOL.water + 0.13, z).toNonIndexed());
  }
  // the shallow stone basin before the orsi, across the paved gap at the head of the pool (c34): a low kerb of
  // pale stone round a sheet of water a hand deep, its own jet in the middle
  {
    const bx = 3.6, bz0 = ZF + 2.4, bz1 = ZF + 4.6, k = 0.22, h = 0.28;
    cope.push(box(-bx, bx, -0.02, h, bz0, bz0 + k), box(-bx, bx, -0.02, h, bz1 - k, bz1), box(-bx, -bx + k, -0.02, h, bz0, bz1), box(bx - k, bx, -0.02, h, bz0, bz1));
    cope.push(box(-bx + k, bx - k, -0.02, 0.06, bz0 + k, bz1 - k));
  }
  cope.push(...kerbs);
  const copeMat = new MeshStandardMaterial({ color: 0xe3d8c4, roughness: 0.75, metalness: 0, map: stoneTex.map, normalMap: stoneTex.normalMap });
  litPatch(copeMat, U, 'cope', 0.25);
  const cg = mergeGeometries(cope);
  { const p = cg.attributes.position, n = cg.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5; uv[i * 2] = (ax ? p.getZ(i) : p.getX(i) + (ay ? 0 : p.getZ(i))) / KAH_M; uv[i * 2 + 1] = (ay ? p.getZ(i) : p.getY(i)) / KAH_M; } cg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const copeMesh = new Mesh(cg, copeMat); copeMesh.castShadow = copeMesh.receiveShadow = true; parts.cope = copeMesh;

  // the jets: a thin column of water and its falling crown (a bell of drops), translucent, flickering
  const jetG = new CylinderGeometry(0.012, 0.03, 0.5, 6, 1, true).translate(0, 0.25, 0).toNonIndexed();
  const jetMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: DoubleSide });
  const jets = new InstancedMesh(jetG, jetMat, FOUNTAINS.length);
  FOUNTAINS.forEach((z, i) => { o.position.set(0, POOL.water + 0.28, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); jets.setMatrixAt(i, o.matrix); });
  parts.jets = jets;
  // the drops: each jet throws a spray that falls back in a loose crown (points on parabolas, moved every frame)
  const ND = 70, dropPos = new Float32Array(FOUNTAINS.length * ND * 3), dr = rng(31), drops = [];
  for (let f = 0; f < FOUNTAINS.length; f++) for (let k = 0; k < ND; k++) drops.push({ z: FOUNTAINS[f], a: dr() * 6.28, v: 0.35 + dr() * 0.6, up: 2.6 + dr() * 1.0, ph: dr() });
  const dropG = new BufferGeometry(); dropG.setAttribute('position', new Float32BufferAttribute(dropPos, 3));
  const dc = document.createElement('canvas'); dc.width = dc.height = 32; const dg = dc.getContext('2d'), dgr = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
  dgr.addColorStop(0, 'rgba(255,255,255,1)'); dgr.addColorStop(0.4, 'rgba(255,255,255,.5)'); dgr.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = dgr; dg.fillRect(0, 0, 32, 32);
  const dropT = new CanvasTexture(dc);
  const dropMat = new PointsMaterial({ map: dropT, size: 0.07, sizeAttenuation: true, transparent: true, depthWrite: false, color: 0xf4f8f8, opacity: 0.85 });
  const dropPts = new Points(dropG, dropMat); dropPts.frustumCulled = false; parts.drops = dropPts;
  // foam rings where the drops fall
  const ringG = new TorusGeometry(0.45, 0.05, 4, 20); ringG.rotateX(Math.PI / 2);
  const ringMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const rings = new InstancedMesh(ringG, ringMat, FOUNTAINS.length);
  FOUNTAINS.forEach((z, i) => { o.position.set(0, POOL.water + 0.01, z); o.updateMatrix(); rings.setMatrixAt(i, o.matrix); });
  parts.rings = rings;

  // ------------------------------------------------------------------ benches: buff stone blocks with a wooden seat
  const benchSpots = [];
  for (const s of [-1, 1]) {
    for (const z of [-12.5, -27.5]) benchSpots.push([s * (WALK + 1.6), z, Math.PI / 2 * s]);
    for (const x of [10.5, 13.2]) benchSpots.push([s * x, ZF + 5.2, 0]);
  }
  const benchG = mergeGeometries([box(-0.85, -0.6, 0, 0.42, -0.22, 0.22), box(0.6, 0.85, 0, 0.42, -0.22, 0.22), box(-0.9, 0.9, 0.42, 0.5, -0.25, 0.25)]);
  const benchMat = new MeshStandardMaterial({ color: 0xcdb595, roughness: 0.85, metalness: 0, map: stoneTex.map });
  litPatch(benchMat, U, 'bench', 0.25);
  const benches = new InstancedMesh(benchG, benchMat, benchSpots.length);
  benchSpots.forEach(([x, z, a], i) => { o.position.set(x, 0, z); o.rotation.set(0, a, 0); o.updateMatrix(); benches.setMatrixAt(i, o.matrix); });
  benches.castShadow = benches.receiveShadow = true; parts.benches = benches;

  // ------------------------------------------------------------------ lamp posts: black iron, an arm, a hanging lantern
  const lampSpots = [];
  for (const s of [-1, 1]) {
    for (const z of [-9, -21, -33]) lampSpots.push([s * (WALK + 0.45), z, s]);
    lampSpots.push([s * 15.5, ZF + 3.5, s], [s * 9.5, ZF + 1.2, s]);
  }
  const LH = 3.3;
  const post = mergeGeometries([
    new CylinderGeometry(0.12, 0.15, 0.3, 8).translate(0, 0.15, 0).toNonIndexed(),
    new CylinderGeometry(0.045, 0.06, LH, 8).translate(0, LH / 2, 0).toNonIndexed(),
    new BoxGeometry(0.75, 0.05, 0.05).translate(-0.33, LH - 0.08, 0).toNonIndexed(),
    new BoxGeometry(0.03, 0.4, 0.03).translate(-0.12, LH - 0.28, 0).rotateZ(0).toNonIndexed(),
    new CylinderGeometry(0.008, 0.008, 0.2, 4).translate(-0.66, LH - 0.2, 0).toNonIndexed(),
    // the lantern: a cap, a frame (the glass is separate)
    new CylinderGeometry(0.04, 0.17, 0.14, 8).translate(-0.66, LH - 0.36, 0).toNonIndexed(),
    new CylinderGeometry(0.13, 0.11, 0.05, 8).translate(-0.66, LH - 0.82, 0).toNonIndexed(),
  ]);
  const glassG = new CylinderGeometry(0.13, 0.1, 0.38, 8).translate(-0.66, LH - 0.6, 0);
  const ironMat = new MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.55, metalness: 0.5 });
  litPatch(ironMat, U, 'iron', 0.2);
  const globeMat = new MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.2, metalness: 0, emissive: 0xffc878, emissiveIntensity: 0, transparent: true, opacity: 0.8 });
  const lamps = new InstancedMesh(post, ironMat, lampSpots.length), globes = new InstancedMesh(glassG, globeMat, lampSpots.length);
  const glowPos = [];
  lampSpots.forEach(([x, z, s], i) => {
    // the arm reaches toward the walk
    o.position.set(x, 0, z); o.rotation.set(0, s > 0 ? 0 : Math.PI, 0); o.updateMatrix(); lamps.setMatrixAt(i, o.matrix); globes.setMatrixAt(i, o.matrix);
    glowPos.push(x - 0.66 * (s > 0 ? 1 : -1), LH - 0.6, z);
  });
  lamps.castShadow = true; parts.lamps = lamps; parts.globes = globes;
  // low ground lights along the forecourt and the walks (the night photos show a line of warm dots)
  const bollards = [];
  for (const s of [-1, 1]) { for (let z = -10; z > POOL.z1; z -= 10) bollards.push([s * (WALK - 0.35), z]); for (let x = 5; x < 16; x += 3.6) bollards.push([s * x, ZF + 2.4]); }
  const bolG = mergeGeometries([new CylinderGeometry(0.09, 0.1, 0.12, 8).translate(0, 0.06, 0).toNonIndexed()]);
  const bol = new InstancedMesh(bolG, ironMat, bollards.length);
  bollards.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.set(0, 0, 0); o.updateMatrix(); bol.setMatrixAt(i, o.matrix); glowPos.push(x, 0.16, z); });
  parts.bollards = bol;
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gg = gc.getContext('2d'), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.2, 'rgba(255,220,160,.55)'); gr.addColorStop(0.5, 'rgba(255,180,100,.12)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); const gt = new CanvasTexture(gc); gt.colorSpace = SRGBColorSpace;
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(glowPos, 3));
  const glowMat = new PointsMaterial({ map: gt, size: 1.4, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xffd8a0, opacity: 0 });
  parts.glow = new Points(pg, glowMat);
  // the pools of light the lamps throw on the paving (additive discs on the ground)
  const poolG = new PlaneGeometry(1, 1); poolG.rotateX(-Math.PI / 2);
  const pc = document.createElement('canvas'); pc.width = pc.height = 64; const pgc = pc.getContext('2d'), pgr = pgc.createRadialGradient(32, 32, 0, 32, 32, 32);
  pgr.addColorStop(0, 'rgba(255,200,130,.9)'); pgr.addColorStop(0.5, 'rgba(255,170,90,.3)'); pgr.addColorStop(1, 'rgba(255,150,70,0)'); pgc.fillStyle = pgr; pgc.fillRect(0, 0, 64, 64);
  const pt = new CanvasTexture(pc); pt.colorSpace = SRGBColorSpace;
  const lightPoolMat = new MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0, color: 0xffc890 });
  const allL = [...lampSpots.map(([x, z, s]) => [x - 0.66 * (s > 0 ? 1 : -1), z, 5.5]), ...bollards.map(([x, z]) => [x, z, 2.2])];
  const lp = new InstancedMesh(poolG, lightPoolMat, allL.length);
  allL.forEach(([x, z, sz], i) => { o.position.set(x, 0.015, z); o.rotation.set(0, 0, 0); o.scale.set(sz, 1, sz); o.updateMatrix(); lp.setMatrixAt(i, o.matrix); });
  parts.lightPools = lp;

  return {
    parts,
    setNight(lamp) {
      globeMat.emissiveIntensity = 3.0 * lamp; glowMat.opacity = 0.8 * lamp; parts.glow.visible = lamp > 0.02;
      lightPoolMat.opacity = 0.5 * lamp; lp.visible = lamp > 0.02;
      jetMat.color.setRGB(1 - 0.55 * lamp, 1 - 0.62 * lamp, 1 - 0.72 * lamp); ringMat.color.copy(jetMat.color); dropMat.color.copy(jetMat.color);
    },
    update(t) {
      jetMat.opacity = 0.6 + 0.1 * Math.sin(t * 13.0) + 0.06 * Math.sin(t * 29.0);
      // each drop: thrown up at speed `up`, drifting out at `v`, on a 0.95 s cycle
      const P = dropG.attributes.position.array;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i], T = ((t * 1.4 + d.ph) % 1) * 0.75, y = POOL.water + 0.3 + d.up * T - 4.9 * T * T, r = d.v * T;
        P[i * 3] = Math.cos(d.a) * r; P[i * 3 + 1] = Math.max(POOL.water, y); P[i * 3 + 2] = d.z + Math.sin(d.a) * r;
      }
      dropG.attributes.position.needsUpdate = true;
      ringMat.opacity = 0.28 + 0.08 * Math.sin(t * 9.0);
    },
  };
}

// The plants, from the photos: the two great Eldar pines framing the view (the left one straight with a crown on both
// sides, the right one leaning in with its crown over the walk), more pines in loose rows behind the hedges along the
// walks and in the beds, dark cypresses either side of the pavilion, clipped hedges and flowering shrubs along the
// walks, pomegranates and vines in the beds, tall pines and broadleaf trees behind the pavilion. [{kind, x, y, z, h, tint}]
export function plants() {
  const r = rng(4242), R = (a, b) => a + r() * (b - a), L = [];
  const pine = () => [0.085 + R(-0.01, 0.01), 0.13 + R(-0.015, 0.015), 0.085];
  // the hedges along the outer edges of the walks
  for (const s of [-1, 1]) for (let z = 12; z > POOL.z1 + 1; z -= 0.85) {
    if (Math.abs(z + 12.5) < 1.4 || Math.abs(z + 27.5) < 1.4) continue;   // gaps for the benches
    L.push({ kind: 'bush', x: s * (WALK + 0.65) + R(-0.05, 0.05), y: -0.15, z: z + R(-0.1, 0.1), h: R(1.0, 1.2), tint: [0.1, 0.16, 0.07], wk: 0.62 });
  }
  // shrubs by the forecourt and flowering bushes at the pool's far end (roses)
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) L.push({ kind: 'bush', x: s * R(8.6, 14), y: -0.1, z: R(ZF + 6.5, POOL.z1 + 1), h: R(0.9, 1.6), tint: r() < 0.3 ? [0.22, 0.25, 0.11] : [0.15, 0.24, 0.1], flowers: r() < 0.25 ? 'pink' : false });
  // beds behind the hedges: pomegranates, vines on low trellis, shrubs
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) L.push({ kind: 'bush', x: s * R(10, 26), y: -0.1, z: R(-46, 8), h: R(1.6, 3.4), tint: [0.12 + R(0, 0.03), 0.18 + R(0, 0.03), 0.08], wk: R(0.8, 1.2), flowers: r() < 0.08 ? 'red' : false });
  // the beds near the camera: shrubs, pomegranates and vines thick enough to hide the soil
  for (const s of [-1, 1]) for (let k = 0; k < 20; k++) L.push({ kind: 'bush', x: s * R(9.2, 22), y: -0.1, z: R(-24, 10), h: R(1.2, 2.6), tint: [0.11 + R(0, 0.03), 0.17 + R(0, 0.03), 0.075], wk: R(0.9, 1.3), flowers: r() < 0.06 ? 'red' : false });
  // the two great pines that frame the view (x01, c37): the left one near, its crown over the top-left of the frame;
  // the right one taller, its bare trunk leaning in and its flat crown over the right walk
  L.push({ kind: 'eldar', x: -12.0, y: 0, z: -6, h: 24, tint: pine(), lean: [0.03, 0.0], side: 0, branches: 8, pad: 1.35, girth: 1.3 });
  L.push({ kind: 'eldar', x: 13.0, y: 0, z: -14, h: 25, tint: pine(), lean: [-0.07, 0.02], side: -1, branches: 7, pad: 1.3, girth: 1.25 });
  // no colonnade of pines along the walks (owner's review 22 Dec, x01): a few more pines stand back in the beds, well
  // out from the walks, so the chamfered faces and the sky round the tower stay open
  for (const s of [-1, 1]) {
    for (const [x, z, h] of [[19, -24, 21], [24, 2, 22], [21, -60, 23]]) L.push({ kind: 'eldar', x: s * (x + R(-1, 1)), y: 0, z: z + R(-2, 2), h: h + R(-1.5, 1.5), tint: pine(), lean: [s * R(-0.04, 0.06), R(-0.03, 0.03)], side: -s * (r() < 0.5 ? 1 : 0), branches: 6, pad: R(1.0, 1.2) });
    for (let k = 0; k < 3; k++) L.push({ kind: 'eldar', x: s * R(26, 36), y: 0, z: R(-60, 6), h: R(18, 25), tint: pine(), lean: [R(-0.06, 0.06), R(-0.05, 0.05)], branches: 6, pad: R(1, 1.2) });
    // behind the pavilion: tall pines over the wings
    for (let k = 0; k < 4; k++) L.push({ kind: 'eldar', x: s * R(14, 36), y: 0, z: R(-80, -52), h: R(20, 26), tint: pine(), lean: [R(-0.05, 0.05), R(-0.05, 0.05)], branches: 6, pad: R(1, 1.25) });
    // broad trees in the far back (mulberry, plane, elm)
    for (let k = 0; k < 6; k++) L.push({ kind: r() < 0.5 ? 'elm' : 'chenar', x: s * R(8, 40), y: 0, z: R(-95, -66), h: R(14, 20), tint: [0.2, 0.3, 0.13] });
  }
  // a band of shrubs and young cypresses before the far side walls
  for (const s of [-1, 1]) for (let k = 0; k < 12; k++) L.push({ kind: 'cypress', x: s * R(26, 62), y: -0.1, z: R(-70, 5), h: R(7, 13), tint: [0.12, 0.18, 0.1], wk: R(0.9, 1.3) });
  // the cypresses: none before the chamfered faces (c37); dark spires beyond the side wings and along the right
  // walk's outer bed (x01 right), some in pairs
  for (const [x, z, h] of [[-21.5, -47, 13], [-23.5, -44, 10.5], [-19.5, -41, 15], [-25, -50, 12], [20.5, -45, 12.5], [22.6, -42, 9.5], [18.6, -38.5, 14.5], [24.8, -48.5, 11], [-21, -33, 12], [17.6, -29, 13], [18.4, -20, 11.5], [-18.5, -18, 12]]) {
    L.push({ kind: 'cypress', x, y: 0, z, h, tint: [0.11, 0.17, 0.1], wk: R(0.85, 1.15) });
  }
  return L;
}

// The garden in front of the Takht-e Marmar: the long pool in its pale stone coping with the row of knobbly fountain
// heads down its middle, the wide walks of grey stone slabs either side, weathered terracotta pots (geraniums, shrubs,
// agaves) on the paving beside the coping, the dark green cast-iron lantern standards along the outer edges of the
// walks, a clipped hedge on the east and a low green railing on the west, and beyond them the lawns under old plane
// trees, pines and cypresses; a few visitors by the iwan. Behind the palace roofs the long pale slab of the modern
// office block with its blue-grey bands, plant rooms and masts that shows in every photo of this view.
//
// World frame: x east, y up, z south (+) / north (-); the camera stands at the pool's south end looking north.
import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, IcosahedronGeometry, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter, Vector2, BufferGeometry, Float32BufferAttribute,
  Points, PointsMaterial, AdditiveBlending, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { normalCanvas } from './paint.js';
import { litPatch } from './palace.js';

// the pool: inner width, south and north ends of the water, coping width and height, water level
export const POOL = { w: 5.6, z0: -3, z1: -63, cope: 0.5, top: 0.32, water: 0.08, step: 5.0 };
export const WALK = 11.2;            // the walks run out to |x| = WALK, then the hedges

// the pots: each side of the pool on the paving, ~0.6 m out from the coping
let _pots = null;
export function POTS() {
  if (_pots) return _pots;
  const r = rng(2024), R = (a, b) => a + r() * (b - a), L = [], cw = POOL.w / 2 + POOL.cope;
  for (const s of [-1, 1]) for (let z = POOL.z0 - 1.5 - (s > 0 ? 2.2 : 0); z > POOL.z1 + 1; z -= R(4.6, 6.2)) {
    if (r() < 0.08) continue;
    const shape = r() < 0.6 ? 0 : 1, sc = R(0.9, 1.12), pl = r();
    L.push({ x: s * (cw + R(0.5, 0.75)), z, shape, s: sc, rot: r() * 6.28, tone: R(0.78, 1.05), top: (shape ? 0.6 : 0.41) * sc, plant: pl < 0.3 ? 'agave' : pl < 0.65 ? 'flower' : 'shrub' });
  }
  return (_pots = L);
}

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };

// pale grey limestone slabs: rows across the walk, staggered, each its own shade, fine joints, a few cracks and stains
function pavingTexture(seed = 77) {
  const S = 1024, M = 6, P = S / M, r = rng(seed), R = (a, b) => a + r() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  a.fillStyle = '#5d5e5c'; a.fillRect(0, 0, S, S); d.fillStyle = 'rgb(0,200,60)'; d.fillRect(0, 0, S, S);
  const rowH = 0.6;
  for (let j = 0; j < M / rowH; j++) {
    let x = -R(0, 0.9); const y = j * rowH;
    while (x < M) {
      // cool mid-grey stone, worn and dusty (the walks read darker than the coping in every photo)
      const w = [0.6, 0.9, 1.2][Math.floor(r() * 3)], L = R(128, 156), t = R(-4, 4);
      a.fillStyle = `rgb(${L + t},${L + t * 0.5 + 1},${L + 3})`; a.fillRect(x * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      if (x + w > M) a.fillRect((x - M) * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      d.fillStyle = `rgb(0,${Math.round(R(150, 200))},${Math.round(R(150, 175))})`; d.fillRect(x * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      if (x + w > M) d.fillRect((x - M) * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      // mottling within the slab
      for (let k = 0; k < 40; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '90,88,80' : '235,232,222'},${R(0.03, 0.09)})`; a.beginPath(); a.arc((x + R(0, w)) * P, (y + R(0, rowH)) * P, R(3, 22), 0, 6.28); a.fill(); }
      if (r() < 0.12) { a.strokeStyle = 'rgba(70,66,60,.5)'; a.lineWidth = 1.2; a.beginPath(); let cx = (x + R(0, w)) * P, cy = y * P; a.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += R(-12, 12); cy += rowH * P / 6; a.lineTo(cx, cy); } a.stroke(); }
      x += w;
    }
  }
  // grime and damp patches
  for (let k = 0; k < 220; k++) { a.fillStyle = `rgba(80,76,66,${R(0.02, 0.06)})`; a.beginPath(); a.ellipse(R(0, S), R(0, S), R(10, 80), R(6, 40), R(0, 3), 0, 6.28); a.fill(); }
  const tex = (c, srgb) => { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; if (srgb) t.colorSpace = SRGBColorSpace; return t; };
  const map = tex(ca, true), rough = tex(cd, false), nrm = tex(normalCanvas(cd, 2.0), false);
  for (const t of [map, rough, nrm]) t.repeat.set(1 / M, 1 / M);
  return { map, roughnessMap: rough, normalMap: nrm };
}

// lawn and soil: a planar texture of grass blades on dark earth (only seen past the hedges, under the trees)
function lawnTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(88);
  g.fillStyle = '#3f5a2a'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 9000; k++) { const L = 0.6 + r() * 0.6; g.strokeStyle = `rgba(${Math.round(70 * L)},${Math.round(110 * L)},${Math.round(45 * L)},.8)`; g.lineWidth = 1; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function garden(U, stone) {
  const parts = {};
  // ------------------------------------------------------------------ the ground: walks, lawns
  const pv = pavingTexture();
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.6, 0.6) });
  litPatch(paveMat, U, 'pave', 0.1);
  // planar UVs in metres (the texture repeats every 6 m)
  const planar = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getZ(i); } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
  const flat = (xa, xb, za, zb, y = 0) => { const g = new PlaneGeometry(xb - xa, zb - za); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
  const hw = POOL.w / 2, cw = hw + POOL.cope;
  const walks = [
    flat(-WALK, -cw, -72, 14), flat(cw, WALK, -72, 14),           // the two walks beside the pool
    flat(-cw, cw, POOL.z0 + POOL.cope, 14),                      // across the south end (under the camera)
    flat(-cw, cw, -72, POOL.z1 - POOL.cope),                     // the terrace before the iwan
    flat(-32, 32, -73.7, -70),                                   // along the foot of the palace
  ];
  const pave = new Mesh(mergeGeometries(walks.map(planar)), paveMat); pave.receiveShadow = true; parts.pave = pave;
  const lawnMat = new MeshStandardMaterial({ map: lawnTexture(), roughness: 0.95, metalness: 0, color: 0xb8c0a8 });
  const lawn = new Mesh(mergeGeometries([flat(-200, -WALK, -400, 60, -0.02), flat(WALK, 200, -400, 60, -0.02), flat(-WALK, WALK, -400, -73.7, -0.02)]), lawnMat);
  lawn.receiveShadow = true; parts.lawn = lawn;

  // ------------------------------------------------------------------ the pool's coping, inner walls and posts
  const cope = [];
  const len = POOL.z0 - POOL.z1;
  // coping: a rounded-edged stone kerb, raised POOL.top above the walk
  cope.push(box(-cw, -hw, 0, POOL.top, POOL.z1 - POOL.cope, POOL.z0 + POOL.cope), box(hw, cw, 0, POOL.top, POOL.z1 - POOL.cope, POOL.z0 + POOL.cope));
  cope.push(box(-hw, hw, 0, POOL.top, POOL.z0, POOL.z0 + POOL.cope), box(-hw, hw, 0, POOL.top, POOL.z1 - POOL.cope, POOL.z1));
  // the inner faces down to the water (a little below it)
  cope.push(box(-hw - 0.02, -hw + 0.01, POOL.water - 0.6, POOL.top, POOL.z1, POOL.z0), box(hw - 0.01, hw + 0.02, POOL.water - 0.6, POOL.top, POOL.z1, POOL.z0));
  // fountain posts on the middle line: a short round stem rising from the water with a rough, knobbly stone head
  // (old weathered spouts, like lumps of coral rock), the jet from its top
  {
    for (let z = POOL.z0 - POOL.step / 2; z > POOL.z1 + 1; z -= POOL.step) {
      const st = new CylinderGeometry(0.08, 0.11, 0.5, 10); st.translate(0, -0.1, z); cope.push(st.toNonIndexed());
      const hd = new SphereGeometry(0.1, 12, 8), hp = hd.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const x = hp.getX(i), y = hp.getY(i), zz = hp.getZ(i), n = 0.86 + 0.1 * Math.sin(x * 31 + zz * 23 + y * 17 + z) + 0.06 * Math.sin(x * 67 - y * 53 + zz * 47 + z * 3);
        hp.setXYZ(i, x * n, y * n * (y > 0 ? 0.95 : 0.7), zz * n);
      }
      hd.computeVertexNormals(); hd.translate(0, 0.2, z); cope.push(hd.toNonIndexed());
    }
  }
  const copeMat = new MeshStandardMaterial({ color: 0xd9d8d2, roughness: 0.7, metalness: 0, map: stone.map, normalMap: stone.normalMap });
  litPatch(copeMat, U, 'cope', 0.14);
  // stone UVs: planar along the kerb
  const cg = mergeGeometries(cope); { const p = cg.attributes.position, n = cg.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > 0.5; uv[i * 2] = (ax ? p.getZ(i) : p.getX(i) + p.getZ(i) * (Math.abs(n.getY(i)) > 0.5 ? 0 : 0)) / 3.2; uv[i * 2 + 1] = (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i)) / 3.2; } cg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const copeMesh = new Mesh(cg, copeMat); copeMesh.castShadow = copeMesh.receiveShadow = true; parts.cope = copeMesh;

  // the little jets: thin translucent spouts over each bowl, flickering
  const jetG = new CylinderGeometry(0.004, 0.022, 0.42, 6, 4, true); jetG.translate(0, 0.21, 0);
  { const p = jetG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.42; p.setX(i, p.getX(i) * (1 + 1.6 * y * y)); p.setZ(i, p.getZ(i) * (1 + 1.6 * y * y)); } }
  const posts = []; for (let z = POOL.z0 - POOL.step / 2; z > POOL.z1 + 1; z -= POOL.step) posts.push(z);
  const jetMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
  const jets = new InstancedMesh(jetG, jetMat, posts.length), o = new Object3D();
  posts.forEach((z, i) => { o.position.set(0, 0.3, z); o.updateMatrix(); jets.setMatrixAt(i, o.matrix); });
  parts.jets = jets;
  // where each spray falls back: a faint ring of broken water round the post (refs3/flickr_f79)
  const ringC = document.createElement('canvas'); ringC.width = ringC.height = 64; { const g = ringC.getContext('2d'), gr2 = g.createRadialGradient(32, 32, 8, 32, 32, 31); gr2.addColorStop(0, 'rgba(255,255,255,0)'); gr2.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr2.addColorStop(0.7, 'rgba(255,255,255,.15)'); gr2.addColorStop(0.85, 'rgba(255,255,255,.35)'); gr2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr2; g.fillRect(0, 0, 64, 64); }
  const ringMat = new MeshBasicMaterial({ map: new CanvasTexture(ringC), transparent: true, opacity: 0.35, depthWrite: false });
  const rings = new InstancedMesh(new PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), ringMat, posts.length);
  posts.forEach((z, i) => { o.position.set(0, POOL.water + 0.01, z); o.updateMatrix(); rings.setMatrixAt(i, o.matrix); });
  rings.userData.noCollide = true; parts.rings = rings;

  // ------------------------------------------------------------------ pots on the paving beside the coping
  // weathered tan terracotta, two shapes (a wide bowl and a tall flared pot), salt-white bloom and dark damp at the foot,
  // each a little apart from the kerb, every ~5.5 m with some gaps, as in the photos
  const potTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), pr = rng(61);
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#c8ae94'); gr.addColorStop(0.15, '#b69a7e'); gr.addColorStop(0.8, '#a2846a'); gr.addColorStop(1, '#6e6052');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 260; k++) { g.fillStyle = pr() < 0.5 ? `rgba(235,225,210,${0.05 + pr() * 0.12})` : `rgba(70,55,45,${0.04 + pr() * 0.1})`; g.beginPath(); g.ellipse(pr() * 128, pr() * 128, 2 + pr() * 10, 1 + pr() * 5, 0, 0, 6.28); g.fill(); }
    for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(60,50,40,.12)'; g.fillRect(pr() * 128, 0, 1 + pr() * 2, 20 + pr() * 100); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; return t;
  })();
  const potA = new LatheGeometry([[0, 0], [0.17, 0], [0.2, 0.04], [0.3, 0.2], [0.36, 0.34], [0.38, 0.38], [0.38, 0.43], [0.34, 0.42], [0, 0.4]].map(([x, y]) => new Vector2(x, y)), 16);
  const potB = new LatheGeometry([[0, 0], [0.15, 0], [0.17, 0.04], [0.24, 0.45], [0.29, 0.56], [0.29, 0.62], [0.25, 0.61], [0, 0.58]].map(([x, y]) => new Vector2(x, y)), 16);
  const potMat = new MeshStandardMaterial({ map: potTex, roughness: 0.9, metalness: 0 });
  litPatch(potMat, U, 'pot', 0.12);
  const potList = POTS();
  const pots = [potA, potB].map((g, k) => {
    const L = potList.filter((p) => p.shape === k), m = new InstancedMesh(g, potMat, L.length);
    L.forEach((p, i) => { o.position.set(p.x, 0, p.z); o.rotation.set(0, p.rot, 0); o.scale.setScalar(p.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new Color().setScalar(p.tone)); });
    m.castShadow = m.receiveShadow = true; return m;
  });
  parts.potsA = pots[0]; parts.potsB = pots[1];
  // agaves in some pots: rosettes of stiff grey-green blades
  {
    const blades = [];
    for (let k = 0; k < 14; k++) {
      const b = new CylinderGeometry(0.0, 0.035, 0.5, 4); b.translate(0, 0.25, 0);
      const tilt = 0.35 + (k % 3) * 0.25; b.rotateX(tilt); b.rotateY(k * 2.4); b.scale(1, 1, 1); blades.push(b.toNonIndexed());
    }
    const ag = mergeGeometries(blades), L = potList.filter((p) => p.plant === 'agave');
    const am = new InstancedMesh(ag, new MeshStandardMaterial({ color: 0x8ea08a, roughness: 0.6, metalness: 0 }), L.length);
    L.forEach((p, i) => { o.position.set(p.x, p.top - 0.06, p.z); o.rotation.set(0, p.rot, 0); o.scale.setScalar(p.s * 1.1); o.updateMatrix(); am.setMatrixAt(i, o.matrix); });
    am.castShadow = true; parts.agave = am;
  }

  // ------------------------------------------------------------------ the lamp standards
  // dark green cast iron, as in the photos: a moulded base, a fluted shaft, and lantern heads: six-sided glass lanterns
  // under a domed crown with a spike; the tall ones carry two more on a curled cross-arm. They stand along the outer
  // edges of the walks and in pairs by the palace end of the pool.
  const lampSpots = [];   // [x, z, scale, arms]
  for (const [z, s] of [[-6, 1], [-22, 1], [-38, 1], [-54, 1]]) { lampSpots.push([-(WALK - 0.45), z + 2.5, s, 1], [WALK - 0.45, z, s, 1]); }
  lampSpots.push([-(cw + 1.0), -64.5, 0.92, 0], [cw + 1.0, -64.5, 0.92, 0], [-6.8, -70.6, 0.92, 0], [6.8, -70.6, 0.92, 0], [-(cw + 1.0), -50, 0.92, 0], [cw + 1.0, -50, 0.92, 0]);
  const LH = 3.55;   // height of the top lantern's foot
  const shaft = mergeGeometries([
    new CylinderGeometry(0.2, 0.24, 0.12, 8).translate(0, 0.06, 0).toNonIndexed(),
    new LatheGeometry([[0.19, 0], [0.19, 0.12], [0.13, 0.3], [0.15, 0.42], [0.09, 0.62], [0.065, 0.9], [0.06, 2.9], [0.085, 3.0], [0.085, 3.06], [0.05, 3.12], [0.05, 3.4], [0.1, 3.47], [0.1, LH - 0.12], [0, LH - 0.1]].map(([x, y]) => new Vector2(x, y)), 10).translate(0, 0.12, 0).toNonIndexed(),
  ]);
  // a lantern: its foot, six-sided glass body, crown and spike (the glass is separate, it glows)
  const lanternIron = (y) => mergeGeometries([
    new CylinderGeometry(0.17, 0.06, 0.16, 6).translate(0, y + 0.08, 0).toNonIndexed(),
    new CylinderGeometry(0.06, 0.27, 0.2, 6).translate(0, y + 0.66, 0).toNonIndexed(),
    new SphereGeometry(0.07, 8, 6).translate(0, y + 0.8, 0).toNonIndexed(),
    new CylinderGeometry(0.004, 0.02, 0.22, 4).translate(0, y + 0.95, 0).toNonIndexed(),
    // the six corner ribs
    ...[0, 1, 2, 3, 4, 5].map((k) => { const t = k / 6 * Math.PI * 2 + Math.PI / 6; return new BoxGeometry(0.025, 0.42, 0.025).translate(Math.cos(t) * 0.2, y + 0.37, Math.sin(t) * 0.2).toNonIndexed(); }),
  ]);
  const lanternGlass = (y) => new CylinderGeometry(0.21, 0.16, 0.4, 6).translate(0, y + 0.36, 0).toNonIndexed();
  const ARM = 0.62, ARMY = 2.85;
  const armGeo = mergeGeometries([
    new BoxGeometry(2 * ARM, 0.06, 0.06).translate(0, ARMY, 0).toNonIndexed(),
    ...[-1, 1].map((s) => new BoxGeometry(0.04, 0.35, 0.04).translate(s * ARM * 0.6, ARMY - 0.17, 0).toNonIndexed()),
    ...[-1, 1].map((s) => new BoxGeometry(0.05, 0.18, 0.05).translate(s * ARM, ARMY + 0.06, 0).toNonIndexed()),
  ]);
  const ironMat = new MeshStandardMaterial({ color: 0x1d4630, roughness: 0.5, metalness: 0.45 });
  litPatch(ironMat, U, 'iron', 0.15);
  const ironA = mergeGeometries([shaft, lanternIron(LH)]), ironB = mergeGeometries([shaft, lanternIron(LH), armGeo, lanternIron(ARMY + 0.15).translate(-ARM, 0, 0), lanternIron(ARMY + 0.15).translate(ARM, 0, 0)]);
  const glassA = lanternGlass(LH), glassB = mergeGeometries([lanternGlass(LH), lanternGlass(ARMY + 0.15).translate(-ARM, 0, 0), lanternGlass(ARMY + 0.15).translate(ARM, 0, 0)]);
  const globeMat = new MeshStandardMaterial({ color: 0xdfe3d6, roughness: 0.15, metalness: 0.1, emissive: 0xffd9a0, emissiveIntensity: 0, transparent: true, opacity: 0.85 });
  const glowPos = [];
  for (const arms of [0, 1]) {
    const L = lampSpots.filter((l) => l[3] === arms), mi = new InstancedMesh(arms ? ironB : ironA, ironMat, L.length), mg = new InstancedMesh(arms ? glassB : glassA, globeMat, L.length);
    L.forEach(([x, z, s], i) => {
      o.rotation.set(0, x < 0 ? 0.3 : -0.3, 0); o.position.set(x, 0, z); o.scale.setScalar(s); o.updateMatrix(); mi.setMatrixAt(i, o.matrix); mg.setMatrixAt(i, o.matrix);
      glowPos.push(x, (LH + 0.36) * s, z);
      if (arms) { const c = Math.cos(o.rotation.y), sn = Math.sin(o.rotation.y); for (const sx of [-1, 1]) glowPos.push(x + sx * ARM * c * s, (ARMY + 0.51) * s, z - sx * ARM * sn * s); }
    });
    mi.castShadow = true; parts['lamps' + arms] = mi; parts['globes' + arms] = mg;
  }
  // glows round the lanterns at night (sprites)
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gg = gc.getContext('2d'), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.2, 'rgba(255,225,170,.55)'); gr.addColorStop(0.5, 'rgba(255,190,120,.12)'); gr.addColorStop(1, 'rgba(255,170,90,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); const gt = new CanvasTexture(gc); gt.colorSpace = SRGBColorSpace;
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(glowPos, 3));
  const glowMat = new PointsMaterial({ map: gt, size: 1.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xffe0b0, opacity: 0 });
  parts.glow = new Points(pg, glowMat);

  // ------------------------------------------------------------------ the low green railing along the west walk
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 64); g.fillStyle = '#fff';
    g.fillRect(0, 4, 256, 4); g.fillRect(0, 50, 256, 4); g.fillRect(0, 58, 256, 6);
    for (let x = 4; x < 256; x += 16) { g.fillRect(x, 4, 3, 60); g.beginPath(); g.moveTo(x - 2, 6); g.lineTo(x + 1.5, -2); g.lineTo(x + 5, 6); g.fill(); }
    for (let x = 12; x < 256; x += 32) { g.beginPath(); g.ellipse(x, 30, 6, 12, 0, 0, 6.28); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
    const t = new CanvasTexture(c); t.wrapS = RepeatWrapping; t.repeat.set(76 / 1.6, 1);
    const fm = new MeshStandardMaterial({ color: 0x24503a, alphaMap: t, alphaTest: 0.5, side: DoubleSide, roughness: 0.5, metalness: 0.4 });
    litPatch(fm, U, 'fence', 0.15);
    const fg = new PlaneGeometry(76, 0.95); fg.rotateY(Math.PI / 2); fg.translate(-(WALK + 0.15), 0.47, -32);
    const fence = new Mesh(fg, fm); fence.castShadow = true; parts.fence = fence;
  }

  // (visitors: the shared people library, placed in ../golestan-palace.js)

  // ------------------------------------------------------------------ the office block behind
  // From the photos (refs m08, f79, f88): a long nine-storey slab of the 1970s, a pale concrete frame (end piers and a
  // deep top band) round long horizontal bands: each floor a tall blue-grey spandrel of sloping panels over a thin
  // ribbon of windows in white frames; a lighter set-back top floor, boxy plant rooms and a few masts on the roof.
  const OW = 112, OH = 29.4, OX = 6, OZ = -124;
  const off = document.createElement('canvas'); off.width = 2048; off.height = 1024; const og = off.getContext('2d'), orr = rng(5);
  const PX = 2048 / OW, PY = 1024 / OH, ox = (m) => m * PX, oy = (m) => (OH - m) * PY;
  og.fillStyle = '#c9c8c0'; og.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 900; k++) { og.fillStyle = `rgba(${orr() < 0.5 ? '120,115,105' : '240,238,230'},${0.03 + orr() * 0.05})`; og.fillRect(orr() * 2048, orr() * 1024, 2 + orr() * 30, 1 + orr() * 10); }
  const odata = document.createElement('canvas'); odata.width = 1024; odata.height = 512; const od = odata.getContext('2d');
  od.fillStyle = '#000'; od.fillRect(0, 0, 1024, 512);
  const FL = 3.3, F0 = 1.2, NF = 8, EP = 2.4;
  for (let f = 0; f < NF; f++) {
    const y0 = F0 + f * FL;   // bottom of this floor's window ribbon
    // the window ribbon: dark glass, white frames every 1.5 m, blinds drawn in some
    og.fillStyle = '#323b43'; og.fillRect(ox(EP), oy(y0 + 1.15), ox(OW - 2 * EP), 1.15 * PY);
    for (let x = EP; x < OW - EP; x += 1.5) {
      if (orr() < 0.35) { og.fillStyle = `rgba(225,222,210,${0.5 + orr() * 0.4})`; og.fillRect(ox(x), oy(y0 + 1.15), 1.5 * PX, (0.3 + orr() * 0.8) * PY); }
      og.fillStyle = '#e9e8e2'; og.fillRect(ox(x), oy(y0 + 1.15), 2.5, 1.15 * PY);
      if (orr() < 0.06) { od.fillStyle = `rgb(${150 + Math.floor(orr() * 100)},${140 + Math.floor(orr() * 90)},120)`; od.fillRect(x / OW * 1024, (OH - y0 - 1.15) / OH * 512, 1.5 / OW * 1024 * (1 + Math.floor(orr() * 3)), 1.1 / OH * 512); }
    }
    og.fillStyle = '#eeede8'; og.fillRect(ox(EP), oy(y0 + 1.2), ox(OW - 2 * EP), 4);
    // the spandrel: sloping blue-grey panels, lighter at the top where they face the sky, with vertical joints
    const sb = y0 + 1.2, st = y0 + FL;
    const gsp = og.createLinearGradient(0, oy(st), 0, oy(sb)); gsp.addColorStop(0, '#9fb2bf'); gsp.addColorStop(0.5, '#7891a3'); gsp.addColorStop(1, '#5d7484');
    og.fillStyle = gsp; og.fillRect(ox(EP), oy(st), ox(OW - 2 * EP), (st - sb) * PY);
    for (let x = EP; x < OW - EP; x += 1.5) { og.fillStyle = 'rgba(40,55,65,.35)'; og.fillRect(ox(x), oy(st), 1.5, (st - sb) * PY); }
    og.fillStyle = 'rgba(255,255,255,.35)'; og.fillRect(ox(EP), oy(st), ox(OW - 2 * EP), 3);
  }
  // the top floor: pale, with a row of small windows; the deep top band
  const yt = F0 + NF * FL;
  og.fillStyle = '#3c454c'; og.fillRect(ox(EP), oy(yt + 1.25), ox(OW - 2 * EP), 0.85 * PY);
  for (let x = EP; x < OW - EP; x += 1.5) { og.fillStyle = '#dcdbd4'; og.fillRect(ox(x), oy(yt + 1.25), 2.5, 0.85 * PY); }
  // rain streaks down the frame
  for (let k = 0; k < 160; k++) { og.fillStyle = `rgba(90,85,78,${0.04 + orr() * 0.06})`; og.fillRect(orr() * 2048, oy(OH) + orr() * 40, 2 + orr() * 3, 60 + orr() * 400); }
  const offMap = new CanvasTexture(off); offMap.colorSpace = SRGBColorSpace; offMap.anisotropy = 8; offMap.minFilter = LinearMipmapLinearFilter;
  const offGlow = new CanvasTexture(odata);
  const offMat = new MeshStandardMaterial({ map: offMap, roughness: 0.85, metalness: 0, emissiveMap: offGlow, emissive: 0xffe2b8, emissiveIntensity: 0 });
  const offG = new BoxGeometry(OW, OH, 16); offG.translate(OX, OH / 2, OZ);
  const plainM = new MeshStandardMaterial({ color: 0xc9c6bd, roughness: 0.9 });
  const office = new Mesh(offG, [plainM, plainM, plainM, plainM, offMat, plainM]);
  const roofBits = mergeGeometries([
    new BoxGeometry(OW + 0.4, 0.45, 16.4).translate(OX, OH + 0.22, OZ).toNonIndexed(),
    new BoxGeometry(11, 2.4, 8).translate(OX - 36, OH + 1.6, OZ - 3).toNonIndexed(), new BoxGeometry(5, 1.8, 5).translate(OX - 28.5, OH + 1.3, OZ - 2).toNonIndexed(),
    new BoxGeometry(7, 2.2, 7).translate(OX + 26, OH + 1.5, OZ - 3).toNonIndexed(), new BoxGeometry(3, 1.2, 3).translate(OX + 8, OH + 1.0, OZ).toNonIndexed(),
    // masts: thin lattice towers and poles
    new CylinderGeometry(0.12, 0.2, 13, 4).translate(OX - 2, OH + 7.3, OZ).toNonIndexed(), new CylinderGeometry(0.1, 0.16, 11, 4).translate(OX + 30, OH + 9, OZ - 2).toNonIndexed(),
    new CylinderGeometry(0.08, 0.12, 9, 4).translate(OX + 34, OH + 5.3, OZ).toNonIndexed(), new CylinderGeometry(0.06, 0.08, 6, 4).translate(OX - 33, OH + 7.4, OZ - 1).toNonIndexed(),
  ]);
  const offRoof = new Mesh(roofBits, new MeshStandardMaterial({ color: 0xb4b6b3, roughness: 0.9 }));
  parts.office = office; parts.officeRoof = offRoof;

  // the low Qajar wings off to the sides (east and west of the garden), mostly behind the trees
  // their fronts: buff brick and tile bands with two rows of pointed windows, one bay every 3.6 m
  const wc = document.createElement('canvas'); wc.width = 256; wc.height = 768; const wg = wc.getContext('2d'), wr = rng(9);
  // one 3.6 m bay, 11 m high: buff brick in thin courses, a tiled frieze and floor band, two storeys of pointed
  // windows in orange-brown sashes set in tiled panels (blue, yellow and pink grounds) with small rosettes
  wg.fillStyle = '#b99a70'; wg.fillRect(0, 0, 256, 768);
  for (let y = 0; y < 768; y += 5) { wg.fillStyle = `rgba(90,70,45,${0.06 + wr() * 0.08})`; wg.fillRect(0, y, 256, 1.5); }
  const panel = (x, y, w, h, bg) => {
    wg.fillStyle = bg; wg.fillRect(x, y, w, h);
    for (let k = 0; k < w * h / 60; k++) { wg.fillStyle = ['#f3eee0', '#d47f8c', '#22479a', '#dcb04a', '#3f7444', '#2f9fb0'][Math.floor(wr() * 6)]; wg.beginPath(); wg.arc(x + wr() * w, y + wr() * h, 1 + wr() * 3, 0, 6.28); wg.fill(); }
    wg.strokeStyle = '#1a2f6a'; wg.lineWidth = 4; wg.strokeRect(x + 2, y + 2, w - 4, h - 4); wg.strokeStyle = '#f3eee0'; wg.lineWidth = 1; wg.strokeRect(x + 5, y + 5, w - 10, h - 10);
  };
  panel(0, 30, 256, 50, '#e9dcbc'); panel(0, 340, 256, 40, '#2c58a8');
  const bgs = ['#2c58a8', '#dcb04a', '#e6bcae'];
  panel(36, 110, 184, 210, bgs[0]); panel(36, 400, 184, 340, bgs[1]);
  const arch = (x, y, w, h, c) => { wg.fillStyle = c; wg.beginPath(); wg.moveTo(x, y + h); wg.lineTo(x, y + w * 0.6); wg.quadraticCurveTo(x, y, x + w / 2, y - w * 0.22); wg.quadraticCurveTo(x + w, y, x + w, y + w * 0.6); wg.lineTo(x + w, y + h); wg.fill(); };
  const sashW = (x, y, w, h) => {
    arch(x - 8, y - 6, w + 16, h + 6, '#1a2f6a'); arch(x, y, w, h, '#a4481e'); arch(x + 7, y + 8, w - 14, h - 10, '#2a3034');
    wg.fillStyle = '#b8582a'; for (let yy = y + 30; yy < y + h; yy += 26) wg.fillRect(x + 7, yy, w - 14, 3); wg.fillRect(x + w / 2 - 1.5, y + 8, 3, h - 8);
  };
  sashW(88, 150, 80, 160); sashW(80, 470, 96, 260);
  const wtex = new CanvasTexture(wc); wtex.colorSpace = SRGBColorSpace; wtex.wrapS = RepeatWrapping;
  const wingMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, map: wtex });
  litPatch(wingMat, U, 'wing', 0.16);
  const wings = mergeGeometries([box(-75, -31, 0, 11, -86, -74.5), box(31, 75, 0, 11, -86, -74.5)]);
  { const p = wings.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 3.6; uv[i * 2 + 1] = p.getY(i) / 11; } wings.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const wingMesh = new Mesh(wings, wingMat); wingMesh.receiveShadow = true; parts.wings = wingMesh;

  return {
    parts,
    setNight(lamp) {
      globeMat.emissiveIntensity = 2.6 * lamp; globeMat.opacity = 0.85 + 0.15 * lamp; jetMat.color.setScalar(1 - 0.75 * lamp); ringMat.color.setScalar(1 - 0.8 * lamp); glowMat.opacity = 0.75 * lamp; parts.glow.visible = lamp > 0.02;
      offMat.emissiveIntensity = 0.35 * lamp;
    },
    update(t) {
      jets.scale.y = 1;
      jetMat.opacity = 0.18 + 0.05 * Math.sin(t * 13.0); ringMat.opacity = 0.28 + 0.08 * Math.sin(t * 7.0);
    },
    officeMat: offMat,
    lampSpots,
  };
}

// The plants: plane trees, pines and cypresses along both sides behind the hedges; box hedges along the walks;
// geraniums in the pots; roses and flowers in the beds near the palace. [{kind, x, y, z, h, tint}]
const SHAPE_TOP = { chenar: 1.02, elm: 0.94, pine: 0.97, poplar: 0.98 };   // crown top over h, from trees.js's shapes
export function plants() {
  const r = rng(4242), R = (a, b) => a + r() * (b - a), L = [];
  const hw = POOL.w / 2 + POOL.cope;
  // hedges: a row of clipped box shrubs along the outer edge of each walk
  // (east side only: the west walk has the low green railing, with shrubs and lawn behind it)
  for (let z = 6; z > -69; z -= 0.95) L.push({ kind: 'bush', x: WALK + 0.6 + R(-0.05, 0.05), y: -0.1, z: z + R(-0.1, 0.1), h: R(1.4, 1.65), tint: [0.16, 0.29, 0.12], wk: 0.75 });
  for (let z = 4; z > -69; z -= R(2, 5)) L.push({ kind: 'bush', x: -(WALK + R(1.2, 3)), y: -0.1, z, h: R(0.9, 1.8), tint: [0.18 + R(0, 0.06), 0.3 + R(0, 0.06), 0.13], wk: 1 });
  // the plants in the pots: geraniums and roses (flowers), small clipped shrubs; agaves are drawn in the garden
  for (const p of POTS()) if (p.plant !== 'agave') L.push({ kind: 'bush', x: p.x, y: p.top + 0.02, z: p.z, h: p.plant === 'flower' ? R(0.55, 0.75) : R(0.6, 0.9), tint: p.plant === 'flower' ? [0.3, 0.4, 0.17] : [0.22, 0.34, 0.15], wk: p.plant === 'flower' ? 1.1 : 0.8, flowers: p.plant === 'flower' ? (r() < 0.5 ? 'red' : 'pink') : false });
  // flower beds at the far end, before the palace
  for (const s of [-1, 1]) for (let k = 0; k < 14; k++) L.push({ kind: 'bush', x: s * R(7.5, 10.5), y: -0.05, z: R(-69, -66), h: R(0.6, 0.9), tint: r() < 0.5 ? [0.62, 0.2, 0.18] : [0.62, 0.5, 0.12] });
  // the trees: big old plane trees with tall clear trunks, umbrella pines, dark cypress and thuja spires near the
  // palace, a few elms; left and right in loose rows, set well back so the wings show between them as in the photos
  for (const s of [-1, 1]) {
    for (let z = 10 + R(0, 4); z > -66; z -= R(7, 16)) L.push({ kind: 'chenar', x: s * (z > -16 ? R(18.5, 22) : R(14.5, 21)), y: 0, z, h: z > -16 ? R(13, 16.5) : R(16, 25), tint: r() < 0.3 ? [0.25, 0.33, 0.14] : [0.2, 0.3, 0.12], wk: R(0.75, 1.0) });
    for (let z = -40; z > -68; z -= R(7, 10)) L.push({ kind: 'poplar', x: s * R(13.2, 14.2), y: 0, z, h: R(7, 10), tint: [0.1, 0.17, 0.09], wk: 2.2 });
    for (let k = 0; k < 7; k++) L.push({ kind: 'pine', x: s * R(23, 32), y: 0, z: R(-70, -10), h: R(14, 19), tint: [0.11, 0.19, 0.1] });
    for (let k = 0; k < 14; k++) L.push({ kind: r() < 0.4 ? 'elm' : r() < 0.5 ? 'pine' : 'chenar', x: s * R(36, 60), y: 0, z: R(-74, 10), h: R(15, 22), tint: [0.2, 0.3, 0.13] });
    for (let k = 0; k < 8; k++) L.push({ kind: r() < 0.5 ? 'elm' : 'chenar', x: s * R(26, 42), y: 0, z: R(-80, 0), h: R(15, 21), tint: [0.22, 0.32, 0.14] });
  }
  // the sky's sun and moon: the view looks north, so a body in the southern sky is drawn mirrored into the view, eased
  // in from the edges at about 18-34 degrees either side of the axis and up to ~24 degrees high, where the crowns of
  // both rows would hide it. Keep the crowns in those two windows under 14.5 degrees (seen from the camera), as the gaps
  // of sky over the outer trees in refs3/flickr_f79 show.
  for (const t of L) {
    if (t.kind === 'bush') continue;
    const dz = 1.2 - t.z, d = Math.hypot(t.x, dz), az = Math.atan2(Math.abs(t.x), dz) * 180 / Math.PI, azIn = Math.atan2(Math.abs(t.x) - 0.4 * t.h, dz) * 180 / Math.PI;
    if (az > 18 && azIn < 34 && dz > 0) t.h = Math.min(t.h, Math.max(7, 1.75 + d * Math.tan(14.5 * Math.PI / 180) / (SHAPE_TOP[t.kind] || 1)));
  }
  // the tall old plane behind the palace, its crown against the office block (left of the iwan in every photo)
  L.push({ kind: 'chenar', x: -9, y: 0, z: -96, h: 27, tint: [0.2, 0.28, 0.12], wk: 0.75 });
  {
  }
  return L;
}

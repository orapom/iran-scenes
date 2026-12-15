// The garden on the tomb's axis: the long pool (28 x 48 m) in its thin pale coping with a grid of carved stone fountain
// posts (short lotus-capital drums standing in the water), the wide walks of pale slabs either side, flower beds of red
// and pink with clipped box edges, a row of tall dark lamp standards with white globes, then lawns under ash, elm,
// tall Eldar pines and cypresses. Between the pool's far end and the terrace a paved plaza; on the terrace wings potted
// shrubs; clipped ball trees by the terrace corners; a few visitors on the steps and the plaza.
//
// Frame: x across (right +), y up, z toward the camera; the tomb's cube is at z = 0, the camera at the pool's near end.
import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, Vector2, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending, CanvasTexture, SRGBColorSpace,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { pavingTexture, lawnTexture, PAVE_M } from './tex.js';
import { T, Y, STAIR_Z } from './tomb.js';

export const POOL = { hw: 14, zFar: 28.6, zNear: 76.5, cope: 0.45, top: 0.22, water: 0.02, rowStep: 5.2, colStep: 5.5 };
export const WALK = 20;   // the walks run out to |x| = WALK, then the beds

// the fountain posts: a sparse quincunx, rows every 5.2 m; even rows at x = ±2.75, ±8.25, odd rows at 0, ±5.5
export function POSTS() {
  const L = [];
  let row = 0;
  for (let z = POOL.zNear - 6.2; z > POOL.zFar + 1.5; z -= POOL.rowStep, row++) {
    const xs = row % 2 ? [-5.5, 0, 5.5] : [-8.25, -2.75, 2.75, 8.25];
    for (const x of xs) L.push([x, z]);
  }
  return L;
}

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
const flat = (xa, xb, za, zb, y = 0) => { const g = new PlaneGeometry(xb - xa, zb - za); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
const planar = (g, s = 1) => { const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const side = Math.abs(n.getY(i)) < 0.5; uv[i * 2] = (side ? p.getX(i) + p.getZ(i) : p.getX(i)) * s; uv[i * 2 + 1] = (side ? p.getY(i) : p.getZ(i)) * s; } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
const clean = (g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };

// a night glow on materials near the ground (lamps along the walks light the paving a little)
function lampPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // pools of light under the lamps along the walks (every 10 m at |x| = ${WALK - 0.4}), and the glow from the floodlit tomb on the plaza
          float ax = abs(vWq.x) - ${(WALK - 0.4).toFixed(1)};
          float zz = mod(vWq.z - 2.0, 10.0) - 5.0;
          float pool = exp(-(ax * ax + zz * zz) / 14.0) * step(${POOL.zFar.toFixed(1)}, vWq.z);
          float plaza = exp(-max(vWq.z - ${T.terF.toFixed(1)}, 0.0) / 9.0) * exp(-max(abs(vWq.x) - 10.0, 0.0) / 8.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.6 * k).toFixed(3)} * (pool * 0.9 + plaza * 0.5 + 0.04);
        }`);
  };
  m.customProgramCacheKey = () => 'tf-lamp-' + key;
}

export function garden(U, marble) {
  const parts = {};
  // ------------------------------------------------------------------ paving and lawns
  const pv = pavingTexture();
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.5, 0.5) });
  lampPatch(paveMat, U, 'pave');
  const cw = POOL.hw + POOL.cope;
  const walks = [
    flat(-WALK, -cw, POOL.zFar - POOL.cope, 95), flat(cw, WALK, POOL.zFar - POOL.cope, 95),   // beside the pool
    flat(-cw, cw, POOL.zNear + POOL.cope, 95),                                                // under the camera
    flat(-26, 26, STAIR_Z, POOL.zFar - POOL.cope),                                            // the plaza before the steps
    flat(-30, -T.terW / 2, -24, STAIR_Z), flat(T.terW / 2, 30, -24, STAIR_Z),                 // round the terrace
    flat(-T.stairW / 2 - 0.8, T.stairW / 2 + 0.8, T.terF, STAIR_Z + 0.5, -0.005),
    // the terrace top (behind the wings' coping) and the ledge's top walk
    flat(-T.terW / 2, T.terW / 2, T.terB, T.terF, T.terH + 0.002),
  ];
  const pave = new Mesh(mergeGeometries(walks.map((g) => planar(g, 1 / PAVE_M))), paveMat); pave.receiveShadow = true; parts.pave = pave;
  const lawnMat = new MeshStandardMaterial({ map: lawnTexture(), roughness: 0.95, metalness: 0, color: 0xc4cab0 });
  const lawn = new Mesh(mergeGeometries([flat(-300, -WALK, -400, 120, -0.03), flat(WALK, 300, -400, 120, -0.03), flat(-WALK, WALK, -400, -24, -0.03), flat(-WALK, WALK, 95, 120, -0.03)].map((g) => planar(g, 1))), lawnMat);
  lawn.receiveShadow = true; parts.lawn = lawn;
  // the flower beds: a strip of dark earth with flowers (drawn as bushes) along the outer edge of each walk, and two
  // beds either side of the plaza
  const soilMat = new MeshStandardMaterial({ color: 0x4a3b2c, roughness: 1, metalness: 0 });
  const beds = [flat(-WALK - 2.2, -WALK, POOL.zFar, 92, 0.01), flat(WALK, WALK + 2.2, POOL.zFar, 92, 0.01), flat(-25, -16.5, STAIR_Z + 1.5, POOL.zFar - 1.5, 0.01), flat(16.5, 25, STAIR_Z + 1.5, POOL.zFar - 1.5, 0.01)];
  parts.beds = new Mesh(mergeGeometries(beds), soilMat); parts.beds.receiveShadow = true;

  // ------------------------------------------------------------------ the pool's coping and walls
  const copeMat = new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 0.6, metalness: 0, color: 0xe8e4dc });
  lampPatch(copeMat, U, 'cope', 1.3);
  const cope = [
    box(-cw, -POOL.hw, 0, POOL.top, POOL.zFar - POOL.cope, POOL.zNear + POOL.cope), box(POOL.hw, cw, 0, POOL.top, POOL.zFar - POOL.cope, POOL.zNear + POOL.cope),
    box(-POOL.hw, POOL.hw, 0, POOL.top, POOL.zNear, POOL.zNear + POOL.cope), box(-POOL.hw, POOL.hw, 0, POOL.top, POOL.zFar - POOL.cope, POOL.zFar),
    // the inner faces down below the water
    box(-POOL.hw - 0.02, -POOL.hw + 0.01, -0.6, POOL.top, POOL.zFar, POOL.zNear), box(POOL.hw - 0.01, POOL.hw + 0.02, -0.6, POOL.top, POOL.zFar, POOL.zNear),
    box(-POOL.hw, POOL.hw, -0.6, POOL.top, POOL.zFar, POOL.zFar + 0.02),
  ];
  const copeMesh = new Mesh(mergeGeometries(cope.map((g) => planar(g, 1 / 6.4))), copeMat); copeMesh.receiveShadow = true; parts.cope = copeMesh;

  // ------------------------------------------------------------------ the fountain posts
  // a drum ~0.5 m across standing ~0.4 m out of the water: a plain stem, a ring, then a capital of upturned lotus petals
  // with a flat top and the little nozzle in the middle; pale grey stone darkened and green at the waterline
  const postTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), r = rng(31);
    const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, '#4c5236'); gr.addColorStop(0.18, '#7a7b68'); gr.addColorStop(0.3, '#9f9b90'); gr.addColorStop(1, '#bcb7ac');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '80,80,70' : '240,236,226'},${0.05 + r() * 0.12})`; g.fillRect(r() * 64, r() * 128, 1 + r() * 4, 1 + r() * 6); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const pg = new LatheGeometry([[0, -0.3], [0.2, -0.3], [0.2, 0.12], [0.24, 0.15], [0.24, 0.19], [0.2, 0.21], [0.22, 0.26], [0.27, 0.34], [0.29, 0.4], [0.27, 0.42], [0.06, 0.43], [0.04, 0.47], [0, 0.47]].map(([x, y]) => new Vector2(x, y)), 24);
  {
    // the petals: scallop the capital's rim
    const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.21 && y < 0.425) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.07 * Math.abs(Math.cos(a * 6)) * Math.min(1, (y - 0.21) / 0.1) - 0.035; p.setX(i, x * k); p.setZ(i, z * k); } }
    pg.computeVertexNormals();
  }
  const postMat = new MeshStandardMaterial({ map: postTex, roughness: 0.75, metalness: 0 });
  const posts = POSTS(), po = new Object3D();
  const pm = new InstancedMesh(pg, postMat, posts.length);
  posts.forEach(([x, z], i) => { po.position.set(x, POOL.water - 0.02, z); po.rotation.set(0, i * 1.3, 0); po.scale.setScalar(0.78); po.updateMatrix(); pm.setMatrixAt(i, po.matrix); });
  pm.castShadow = true; parts.posts = pm;
  // the lamps set in the posts' tops (a warm point each at night)
  const postGlowPos = []; posts.forEach(([x, z]) => postGlowPos.push(x, 0.4, z));

  // ------------------------------------------------------------------ lamp standards along the walks
  // a tall dark grey pole on a round foot with one white opal globe on top
  const lampSpots = [];
  for (let z = 32; z < 92; z += 10) lampSpots.push([-(WALK - 0.4), z], [WALK - 0.4, z]);
  lampSpots.push([-12.5, 22.5], [12.5, 22.5], [-(T.terW / 2 + 2), 10], [T.terW / 2 + 2, 10]);
  const LH = 3.6;
  const poleG = mergeGeometries([
    clean(new CylinderGeometry(0.14, 0.17, 0.4, 10).translate(0, 0.2, 0)),
    clean(new CylinderGeometry(0.05, 0.075, LH - 0.4, 8).translate(0, 0.4 + (LH - 0.4) / 2, 0)),
    clean(new CylinderGeometry(0.1, 0.06, 0.12, 10).translate(0, LH + 0.02, 0)),
  ]);
  const ironMat = new MeshStandardMaterial({ color: 0x2b2d2e, roughness: 0.55, metalness: 0.5 });
  const globeMat = new MeshStandardMaterial({ color: 0xeef0ec, roughness: 0.25, metalness: 0, emissive: 0xfff0d8, emissiveIntensity: 0 });
  const poles = new InstancedMesh(poleG, ironMat, lampSpots.length), globes = new InstancedMesh(new SphereGeometry(0.2, 16, 12).translate(0, LH + 0.26, 0), globeMat, lampSpots.length);
  const glowPos = [];
  lampSpots.forEach(([x, z], i) => { po.position.set(x, 0, z); po.rotation.set(0, 0, 0); po.updateMatrix(); poles.setMatrixAt(i, po.matrix); globes.setMatrixAt(i, po.matrix); glowPos.push(x, LH + 0.26, z); });
  poles.castShadow = true; parts.poles = poles; parts.globes = globes;
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gg = gc.getContext('2d'), gr = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,252,240,1)'); gr.addColorStop(0.18, 'rgba(255,235,200,.55)'); gr.addColorStop(0.5, 'rgba(255,210,150,.1)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64); const gt = new CanvasTexture(gc); gt.colorSpace = SRGBColorSpace;
  const mkGlow = (pos, size, color) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); return new Points(g, new PointsMaterial({ map: gt, size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color, opacity: 0 })); };
  parts.glow = mkGlow(glowPos, 2.2, 0xfff0d8);
  parts.postGlow = mkGlow(postGlowPos, 0.9, 0xffe2b0);
  // the floodlights at the foot of the terrace and of the cube: small hot points (seen in the photos at night)
  const floodPos = [];
  for (const x of [-17, -11, 11, 17]) floodPos.push(x, 0.25, T.terF + 0.5);
  for (const x of [-8.6, 8.6]) floodPos.push(x, Y.ter + 0.25, T.ledgeF + 0.6);
  parts.floodGlow = mkGlow(floodPos, 1.3, 0xffd9a0);

  // ------------------------------------------------------------------ benches along the walks (stone seat on two blocks)
  {
    const bg = mergeGeometries([box(-0.9, 0.9, 0.38, 0.48, -0.25, 0.25), box(-0.8, -0.6, 0, 0.38, -0.2, 0.2), box(0.6, 0.8, 0, 0.38, -0.2, 0.2)]);
    const L = []; for (let z = 37; z < 90; z += 10) L.push([-(WALK - 1.1), z], [WALK - 1.1, z + 0.3]);
    const bm = new InstancedMesh(bg, copeMat, L.length);
    L.forEach(([x, z], i) => { po.position.set(x, 0, z); po.rotation.set(0, Math.PI / 2, 0); po.updateMatrix(); bm.setMatrixAt(i, po.matrix); });
    bm.castShadow = true; parts.benches = bm;
  }

  // ------------------------------------------------------------------ planters on the terrace wings (square stone boxes)
  {
    const L = [[-(T.stairW / 2 + 2.0), T.terF - 0.6], [T.stairW / 2 + 2.0, T.terF - 0.6], [-15.5, T.terF - 0.6], [15.5, T.terF - 0.6]];
    const g = box(-0.45, 0.45, 0, 0.7, -0.45, 0.45);
    const m = new InstancedMesh(planar(g, 1 / 6.4), copeMat, L.length);
    L.forEach(([x, z], i) => { po.position.set(x, Y.ter + 0.22, z); po.rotation.set(0, 0, 0); po.updateMatrix(); m.setMatrixAt(i, po.matrix); });
    m.castShadow = true; parts.planters = m;
  }

  // ------------------------------------------------------------------ visitors: on the steps, the terrace and the plaza, a few on the walks
  {
    const body = mergeGeometries([
      // legs, a coat or manteau to the knee, the chest and shoulders, two arms hanging
      clean(new CylinderGeometry(0.06, 0.055, 0.55, 6).translate(-0.09, 0.275, 0)), clean(new CylinderGeometry(0.06, 0.055, 0.55, 6).translate(0.09, 0.275, 0)),
      clean(new CylinderGeometry(0.16, 0.22, 0.62, 8).translate(0, 0.79, 0)), clean(new CylinderGeometry(0.2, 0.16, 0.38, 8).translate(0, 1.29, 0)),
      clean(new SphereGeometry(0.2, 8, 4, 0, 6.29, 0, 1.2).scale(1, 0.4, 0.7).translate(0, 1.47, 0)),
      clean(new CylinderGeometry(0.045, 0.05, 0.62, 5).rotateZ(0.08).translate(-0.24, 1.15, 0)), clean(new CylinderGeometry(0.045, 0.05, 0.62, 5).rotateZ(-0.08).translate(0.24, 1.15, 0)),
      clean(new CylinderGeometry(0.05, 0.06, 0.1, 6).translate(0, 1.52, 0)),
    ]);
    const pr = rng(808), spots = [];
    const stepY = (z) => z > STAIR_Z ? 0 : z < T.terF ? Y.ter : (STAIR_Z - z) / T.tread * T.rise;
    const groups = [[-3.5, 18.5, 2], [1.5, 17, 3], [4.5, 19.8, 1], [-1, 13, 3], [3, 12.5, 2], [-6, 24, 2], [7, 23, 2], [11, 13.5, 1]];
    for (const [gx, gz, n] of groups) for (let k = 0; k < n; k++) { const z = gz + (pr() - 0.5) * 1.2; spots.push([gx + (pr() - 0.5) * 1.6, z, stepY(z)]); }
    const cols = ['#2a2a2e', '#1f2430', '#3b3a3a', '#5a4a3a', '#6b6f75', '#2e3a4c', '#7a2e36', '#38473b', '#8a7d6a', '#1b1b1d', '#e9e6dc'];
    const pm2 = new InstancedMesh(body, new MeshStandardMaterial({ roughness: 0.9, metalness: 0 }), spots.length);
    spots.forEach(([x, z, y], i) => { po.position.set(x, y, z); po.rotation.set(0, pr() * 6.28, 0); po.scale.set(1, 0.92 + pr() * 0.16, 1); po.updateMatrix(); pm2.setMatrixAt(i, po.matrix); pm2.setColorAt(i, new Color(cols[Math.floor(pr() * cols.length)])); });
    pm2.castShadow = true; parts.people = pm2;
    const heads = ['#c89a7a', '#b5846a', '#d8b08f', '#1d1d1f', '#2b2b30', '#7d7468', '#1d1d1f', '#3a3030'];
    const hm = new InstancedMesh(new SphereGeometry(0.11, 10, 8).scale(0.9, 1.1, 1).translate(0, 1.64, 0), new MeshStandardMaterial({ roughness: 0.8, metalness: 0 }), spots.length);
    for (let i = 0; i < spots.length; i++) { pm2.getMatrixAt(i, po.matrix); hm.setMatrixAt(i, po.matrix); hm.setColorAt(i, new Color(heads[Math.floor(pr() * heads.length)])); }
    parts.heads = hm;
  }

  return {
    parts,
    setNight(lamp) {
      globeMat.emissiveIntensity = 2.2 * lamp;
      parts.glow.material.opacity = 0.85 * lamp; parts.postGlow.material.opacity = 0.7 * lamp; parts.floodGlow.material.opacity = 0.9 * lamp;
      for (const k of ['glow', 'postGlow', 'floodGlow']) parts[k].visible = lamp > 0.02;
    },
  };
}

// The plants: [{kind, x, y, z, h, tint}]
export function plants() {
  const r = rng(1934), R = (a, b) => a + r() * (b - a), L = [];
  // flower beds: low mounds of red, pink and white flowers with a clipped box edge toward the walk
  for (const s of [-1, 1]) {
    for (let z = POOL.zFar + 0.5; z < 92; z += 0.9) L.push({ kind: 'bush', x: s * (WALK + 0.25), y: -0.05, z: z + R(-0.1, 0.1), h: R(0.55, 0.7), tint: [0.16, 0.3, 0.12], wk: 0.6 });
    for (let k = 0; k < 70; k++) { const fl = r(); L.push({ kind: 'bush', x: s * R(WALK + 0.8, WALK + 2.0), y: -0.05, z: R(POOL.zFar, 92), h: R(0.4, 0.6), tint: [0.28, 0.4, 0.16], wk: 1.2, flowers: fl < 0.55 ? 'red' : 'pink' }); }
    // the plaza beds: roses and low shrubs
    for (let k = 0; k < 30; k++) L.push({ kind: 'bush', x: s * R(17, 24.5), y: -0.05, z: R(STAIR_Z + 2, POOL.zFar - 2), h: R(0.5, 0.9), tint: [0.22, 0.36, 0.14], flowers: r() < 0.5 ? 'red' : r() < 0.5 ? 'pink' : false });
    // hedges of clipped shrubs behind the beds
    for (let z = POOL.zFar; z < 95; z += R(1.6, 2.6)) L.push({ kind: 'bush', x: s * R(WALK + 2.6, WALK + 3.4), y: -0.1, z, h: R(1.1, 1.6), tint: [0.17 + R(0, 0.04), 0.3 + R(0, 0.05), 0.12], wk: 1 });
    // clipped ball trees on stems at the terrace corners and along the plaza
    L.push({ kind: 'ball', x: s * 21.5, y: 0, z: 17.5, h: 4.2, tint: [0.2, 0.34, 0.13] });
    L.push({ kind: 'ball', x: s * 16, y: 0, z: 26.5, h: 3.2, tint: [0.2, 0.34, 0.13] });
    // shrubs in the planters on the wings
    for (const px of [T.stairW / 2 + 2.0, 15.5]) L.push({ kind: 'ball', x: s * px, y: Y.ter + 0.9, z: T.terF - 0.6, h: px > 10 ? 1.4 : 2.2, tint: [0.2, 0.33, 0.13] });
    // the trees along the walks: rows of ash and elm-like broadleaves with tall pines among them; the right side is
    // mostly broadleaf, the left mixes in more pines (as in the photos)
    const pineK = s < 0 ? 0.45 : 0.2;
    for (let z = 95; z > 18; z -= R(5, 8)) {
      const kind = r() < pineK ? 'eldar' : r() < 0.6 ? 'ash' : 'elm';
      L.push({ kind, x: s * R(25, 28), y: 0, z, h: kind === 'eldar' ? R(14, 19) : R(11, 16), tint: kind === 'eldar' ? [0.08, 0.14, 0.09] : r() < 0.4 ? [0.18, 0.27, 0.11] : [0.15, 0.24, 0.1], wk: R(0.8, 1.05) });
    }
    for (let z = 100; z > 0; z -= R(5, 9)) {
      const kind = r() < pineK + 0.1 ? 'eldar' : r() < 0.15 ? 'cypress' : 'ash';
      L.push({ kind, x: s * R(31, 40), y: 0, z, h: kind === 'cypress' ? R(10, 14) : R(13, 19), tint: kind === 'ash' ? [0.17, 0.25, 0.1] : [0.08, 0.14, 0.09] });
    }
    for (let k = 0; k < 18; k++) L.push({ kind: r() < 0.4 ? 'eldar' : 'ash', x: s * R(42, 75), y: 0, z: R(-30, 100), h: R(14, 20), tint: [0.15, 0.22, 0.1] });
    // beside the terrace: a few big trees and cypresses framing the tomb
    for (let k = 0; k < 5; k++) { const kind = r() < 0.4 ? 'cypress' : r() < 0.5 ? 'eldar' : 'ash'; L.push({ kind, x: s * R(23, 30), y: 0, z: R(-14, 14), h: kind === 'cypress' ? R(9, 12) : R(12, 16), tint: kind === 'ash' ? [0.17, 0.26, 0.1] : [0.08, 0.14, 0.09] }); }
  }
  // the understory: shrubs and young trees under the rows, so no open lawn shows between the trunks at the horizon
  for (const s of [-1, 1]) for (let k = 0; k < 60; k++) L.push({ kind: r() < 0.7 ? 'bush' : 'elm', x: s * R(24, 60), y: -0.1, z: R(-40, 100), h: R(1.8, 4.5), tint: [0.13 + R(0, 0.05), 0.2 + R(0, 0.05), 0.09] });
  for (let k = 0; k < 40; k++) L.push({ kind: 'bush', x: R(-40, 40), y: -0.1, z: R(-60, -20), h: R(2, 4.5), tint: [0.13, 0.2, 0.09] });
  // behind the tomb: pines and broadleaves, their crowns about level with the columns
  for (let k = 0; k < 26; k++) { const kind = r() < 0.5 ? 'eldar' : r() < 0.2 ? 'cypress' : 'ash'; L.push({ kind, x: R(-36, 36), y: 0, z: R(-58, -24), h: kind === 'cypress' ? R(10, 13) : R(13, 19), tint: kind === 'ash' ? [0.16, 0.24, 0.1] : [0.08, 0.14, 0.09] }); }
  for (let k = 0; k < 20; k++) L.push({ kind: r() < 0.5 ? 'eldar' : 'ash', x: R(-80, 80), y: 0, z: R(-110, -60), h: R(15, 21), tint: [0.12, 0.18, 0.09] });
  return L;
}

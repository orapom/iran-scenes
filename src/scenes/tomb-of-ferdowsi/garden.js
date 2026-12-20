// The garden on the tomb's axis: the long pool (28 x 48 m) in its thin pale coping with a grid of carved stone fountain
// posts (short lotus-capital drums standing in the water), the wide walks of pale slabs either side, flower beds of red
// and pink with clipped box edges, a row of tall dark lamp standards with white globes, then lawns under ash, elm,
// tall Eldar pines and cypresses. Between the pool's far end and the terrace a paved plaza; on the terrace wings potted
// shrubs; clipped ball trees by the terrace corners; a few visitors on the steps and the plaza.
//
// Frame: x across (right +), y up, z toward the camera; the tomb's cube is at z = 0, the camera at the pool's near end.
import {
  BoxGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial,
  Object3D, Color, Vector2, Matrix4, BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, Points, PointsMaterial, AdditiveBlending, CanvasTexture, SRGBColorSpace,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { pavingTexture, lawnTexture, PAVE_M } from './tex.js';
import { T, Y, STAIR_Z } from './tomb.js';

export const POOL = { hw: 14, zFar: 33.5, zNear: 76.5, cope: 0.45, top: 0.22, water: 0.02, rowStep: 5.2, colStep: 5.5 };
// across the garden: the pool's coping, a walk to the knot beds (BED0..BED1), the wide outer walk to WALK, then lawns and trees
export const BED0 = 18.5, BED1 = 21.5, WALK = 27;

// the fountain posts: a sparse quincunx, rows every 5.2 m; even rows at x = ±2.75, ±8.25, odd rows at 0, ±5.5
export const BEDS_Z = [[POOL.zFar + 1, 47], [50, 63], [66, POOL.zNear + 0.5]];

export function POSTS() {
  const L = [];
  let row = 0;
  for (let z = POOL.zNear - 6.2; z > POOL.zFar + 1.5; z -= POOL.rowStep, row++) {
    const xs = row % 2 ? [-5.5, 0, 5.5] : [-8.25, -2.75, 2.75, 8.25];
    for (const x of xs) if (true) L.push([x, z]);   // none where the statue stands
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
          // pools of light under the lamps along the walks (every 10 m by the beds), and the glow from the floodlit tomb on the forecourt
          float ax = abs(vWq.x) - ${(BED0 - 0.35).toFixed(2)};
          float zz = mod(vWq.z - 7.0, 10.0) - 5.0;
          float pool = exp(-(ax * ax + zz * zz) / 14.0) * step(${POOL.zFar.toFixed(1)}, vWq.z);
          float plaza = exp(-max(vWq.z - ${T.terF.toFixed(1)}, 0.0) / 9.0) * exp(-max(abs(vWq.x) - 10.0, 0.0) / 8.0);
          totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.6 * k).toFixed(3)} * (pool * 0.9 + plaza * 0.5 + 0.04);
        }`);
  };
  m.customProgramCacheKey = () => 'tf-lamp-' + key;
}

export function garden(U, marble) {
  const parts = {};
  const jetTime = { value: 0 };
  // ------------------------------------------------------------------ paving and lawns
  const pv = pavingTexture();
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.5, 0.5) });
  lampPatch(paveMat, U, 'pave');
  const cw = POOL.hw + POOL.cope;
  const walks = [
    flat(-WALK, -cw, POOL.zFar - POOL.cope, 112), flat(cw, WALK, POOL.zFar - POOL.cope, 112),   // beside the pool (the beds lie on them)
    flat(-cw, cw, POOL.zNear + POOL.cope, 112),                                                // the entrance walk under the camera
    flat(-WALK, WALK, STAIR_Z, POOL.zFar - POOL.cope),                                         // the forecourt before the steps
    flat(-30, -T.terW / 2, -24, STAIR_Z), flat(T.terW / 2, 30, -24, STAIR_Z),                 // round the terrace
    flat(-T.stairW / 2 - 0.8, T.stairW / 2 + 0.8, T.terF, STAIR_Z + 0.5, -0.005),
    // the terrace top (behind the wings' coping) and the ledge's top walk
    flat(-T.terW / 2, T.terW / 2, T.terB, T.terF, T.terH + 0.002),
  ];
  // (the texture itself spans PAVE_M metres, so the UVs are in metres)
  const pave = new Mesh(mergeGeometries(walks.map((g) => planar(g, 1))), paveMat); pave.receiveShadow = true; parts.pave = pave;
  const lawnMat = new MeshStandardMaterial({ map: lawnTexture(), roughness: 0.95, metalness: 0, color: 0xc4cab0 });
  const lawn = new Mesh(mergeGeometries([flat(-300, -WALK, -400, 140, -0.03), flat(WALK, 300, -400, 140, -0.03), flat(-WALK, WALK, -400, -24, -0.03), flat(-WALK, WALK, 112, 140, -0.03)].map((g) => planar(g, 1))), lawnMat);
  lawn.receiveShadow = true; parts.lawn = lawn;
  // the flower beds: a strip of dark earth with flowers (drawn as bushes) along the outer edge of each walk, and two
  // beds either side of the plaza
  const soilMat = new MeshStandardMaterial({ color: 0x4a3b2c, roughness: 1, metalness: 0 });
  const beds = [];
  for (const s of [-1, 1]) {
    for (const [z0, z1] of BEDS_Z) beds.push(flat(s < 0 ? -BED1 : BED0, s < 0 ? -BED0 : BED1, z0, z1, 0.012));
    beds.push(flat(s < 0 ? -24.5 : 17.5, s < 0 ? -17.5 : 24.5, STAIR_Z + 2.5, POOL.zFar - 2.5, 0.012));
  }
  parts.beds = new Mesh(mergeGeometries(beds), soilMat); parts.beds.receiveShadow = true;

  // ------------------------------------------------------------------ clipped box hedges
  // the edging of the knot beds, their diagonal pattern, the forecourt beds and the low hedge along the outer walks:
  // solid clipped shapes with a rounded top, a leafy texture, darker toward the foot
  {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(515);
    g.fillStyle = '#2c4420'; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 5200; k++) { const L = 0.55 + r() * 0.75; g.fillStyle = `rgb(${Math.round(58 * L)},${Math.round(92 * L)},${Math.round(40 * L)})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1.5 + r() * 2.5, 1 + r() * 1.5, r() * 3, 0, 6.28); g.fill(); }
    for (let k = 0; k < 500; k++) { g.fillStyle = 'rgba(10,20,8,.5)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
    const ht = new CanvasTexture(c); ht.colorSpace = SRGBColorSpace; ht.wrapS = ht.wrapT = 1000; ht.anisotropy = 8;
    const segs = [];   // [x0, z0, x1, z1, height, width]
    for (const s of [-1, 1]) {
      for (const [z0, z1] of BEDS_Z) {
        const xa = s * BED0, xb = s * BED1;
        segs.push([xa + s * 0.2, z0, xa + s * 0.2, z1, 0.42, 0.32], [xb - s * 0.2, z0, xb - s * 0.2, z1, 0.42, 0.32], [xa, z0 + 0.2, xb, z0 + 0.2, 0.42, 0.32], [xa, z1 - 0.2, xb, z1 - 0.2, 0.42, 0.32]);
        for (let z = z0 + 1.2; z < z1 - 2.4; z += 3) { segs.push([xa + s * 0.4, z, xb - s * 0.4, z + 2.2, 0.3, 0.22], [xa + s * 0.4, z + 2.2, xb - s * 0.4, z, 0.3, 0.22]); }
      }
      const fa = s * 17.5, fb = s * 24.5, z0 = STAIR_Z + 2.5, z1 = POOL.zFar - 2.5;
      segs.push([fa, z0, fb, z0, 0.42, 0.32], [fa, z1, fb, z1, 0.42, 0.32], [fa, z0, fa, z1, 0.42, 0.32], [fb, z0, fb, z1, 0.42, 0.32]);
      // the low hedge along the outer walk; on the right it opens onto the paving round the statue's pond
      if (s < 0) segs.push([s * (WALK + 0.5), POOL.zFar - 2, s * (WALK + 0.5), 110, 0.75, 0.6]);
      else segs.push([s * (WALK + 0.5), 54, s * (WALK + 0.5), 110, 0.75, 0.6]);
    }
    const gs = segs.map(([x0, z0, x1, z1, h, w]) => {
      const len = Math.hypot(x1 - x0, z1 - z0), bg = new BoxGeometry(w, h, len + w, 2, 3, Math.max(1, Math.round(len / 2)));
      const p = bg.attributes.position, uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i) + h / 2; const zz = p.getZ(i);
        // round the top's edges
        const t = Math.max(0, (y - h * 0.6) / (h * 0.4)); x *= 1 - 0.28 * t * t; if (Math.abs(p.getX(i)) > w * 0.45 && y > h * 0.99) y -= 0.05;
        p.setXYZ(i, x, y, zz);
        uv[i * 2] = (zz + x) * 1.3; uv[i * 2 + 1] = y * 1.3 + x * 0.7;
        const k = 0.55 + 0.45 * Math.min(1, y / h); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
      }
      bg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); bg.setAttribute('color', new Float32BufferAttribute(col, 3)); bg.computeVertexNormals();
      bg.rotateY(Math.atan2(x1 - x0, z1 - z0)); bg.translate((x0 + x1) / 2, -0.02, (z0 + z1) / 2);
      return bg.toNonIndexed();
    });
    const hm = new Mesh(mergeGeometries(gs), new MeshStandardMaterial({ map: ht, roughness: 0.95, metalness: 0, vertexColors: true, color: 0xb8c4a8 }));
    hm.castShadow = hm.receiveShadow = true; parts.hedges = hm;
  }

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

  // ------------------------------------------------------------------ the fountain heads
  // slim stone drums ~0.35 m across standing ~0.6 m out of the water: a plain shaft, a thin collar, and a bud-like cap
  // of six rounded lobes with the nozzle in its top; pale grey stone, dark and greenish where the water laps it
  const postTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), r = rng(31);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128);
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() < 0.6 ? '90,88,80' : '255,255,250'},${0.05 + r() * 0.14})`; g.fillRect(r() * 64, r() * 128, 1 + r() * 3, 2 + r() * 9); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const pg = new LatheGeometry([[0, -0.3], [0.175, -0.3], [0.175, 0.24], [0.19, 0.26], [0.195, 0.29], [0.18, 0.31], [0.19, 0.34], [0.2, 0.38], [0.185, 0.42], [0.14, 0.455], [0.06, 0.47], [0.025, 0.49], [0, 0.49]].map(([x, y]) => new Vector2(x, y)), 30);
  {
    // the lobes of the cap, and the colour: waterline stain, weathered shaft, paler cap
    const p = pg.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x);
      if (y > 0.31 && y < 0.48) { const f = Math.min(1, (y - 0.31) / 0.05) * Math.min(1, (0.48 - y) / 0.05), k = 1 + 0.18 * f * (Math.pow(Math.abs(Math.cos(a * 3)), 0.7) - 0.5); p.setX(i, x * k); p.setZ(i, z * k); }
      const lobe = y > 0.31 ? 0.9 + 0.1 * Math.abs(Math.cos(a * 3)) : 1;
      const v = y < 0.03 ? 0.32 : y < 0.2 ? 0.42 + (y - 0.03) / 0.17 * 0.4 : y < 0.31 ? 0.8 + 0.06 * Math.sin(a * 2 + y * 9) : 0.92 * lobe;
      c[i * 3] = v * 0.98; c[i * 3 + 1] = v; c[i * 3 + 2] = v * (y < 0.2 ? 0.86 : 0.95);
    }
    pg.setAttribute('color', new Float32BufferAttribute(c, 3)); pg.computeVertexNormals();
  }
  const postMat = new MeshStandardMaterial({ map: postTex, color: 0xd6d1c6, roughness: 0.72, metalness: 0, vertexColors: true, emissive: 0xfff2dc, emissiveIntensity: 0 });
  // at night the lamp in each cap lights the stone of its lobes from inside (white, as in the photos at dusk)
  postMat.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYp = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying float vYp;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n// by night: the stone lit from the water below by the pool lights, fading upward, and only a soft warm glow where the jet leaves the head\ntotalEmissiveRadiance = diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * uLamp * (0.55 * (1.0 - smoothstep(0.0, 0.42, vYp)) + 0.14) + vec3(1.0, 0.9, 0.75) * uLamp * smoothstep(0.42, 0.5, vYp) * 0.35;');
  };
  postMat.customProgramCacheKey = () => 'tf-posts';
  const posts = POSTS(), po = new Object3D();
  const pm = new InstancedMesh(pg, postMat, posts.length);
  posts.forEach(([x, z], i) => { po.position.set(x, POOL.water - 0.02, z); po.rotation.set(0, i * 1.3, 0); po.scale.set(0.76, 0.95 + (i * 0.37 % 1) * 0.1, 0.76); po.updateMatrix(); pm.setMatrixAt(i, po.matrix); });
  pm.castShadow = true; parts.posts = pm;
  // the lamps in the caps: a small white point each at night, sitting on the cap
  const postGlowPos = []; posts.forEach(([x, z]) => postGlowPos.push(x, POOL.water + 0.48, z));
  // the small jets: a thin rising thread of water over each cap, catching the light
  {
    const jg = new CylinderGeometry(0.03, 0.012, 0.42, 6, 4, true); jg.translate(0, 0.21, 0);
    const jm = new MeshBasicMaterial({ color: 0xf4f8fa, transparent: true, opacity: 0.32, depthWrite: false });
    jm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = jetTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vJ;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float ph = float(gl_InstanceID) * 1.7;
          float hgt = 0.85 + 0.15 * sin(uTime * 3.1 + ph);
          transformed.y *= hgt; transformed.xz *= 1.0 + 0.25 * sin(uTime * 9.0 + ph + position.y * 20.0);
          vJ = position.y / 0.42;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vJ;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity * (1.0 - smoothstep(0.55, 1.0, vJ)) * (0.6 + 0.4 * smoothstep(0.0, 0.2, vJ)) );');
    };
    jm.customProgramCacheKey = () => 'tf-jets';
    const jets = new InstancedMesh(jg, jm, posts.length);
    posts.forEach(([x, z], i) => { po.position.set(x, POOL.water + 0.46, z); po.rotation.set(0, 0, 0); po.scale.setScalar(1); po.updateMatrix(); jets.setMatrixAt(i, po.matrix); });
    parts.jets = jets;
  }

  // ------------------------------------------------------------------ lamp standards along the walks
  // a tall dark grey pole on a round foot with one white opal globe on top
  const lampSpots = [];
  for (let z = 37; z < 80; z += 10) lampSpots.push([-(BED0 - 0.35), z], [BED0 - 0.35, z]);
  lampSpots.push([-16.5, STAIR_Z + 1.5], [16.5, STAIR_Z + 1.5], [-(T.terW / 2 + 2), 10], [T.terW / 2 + 2, 10]);
  po.scale.setScalar(1);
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
  parts.postGlow = mkGlow(postGlowPos, 0.45, 0xfff4e4);
  // the floodlights at the foot of the terrace and of the cube: small hot points (seen in the photos at night)
  const floodPos = [];
  for (const x of [-17, -11, 11, 17]) floodPos.push(x, 0.25, T.terF + 0.5);
  for (const x of [-8.6, 8.6]) floodPos.push(x, Y.ter + 0.25, T.ledgeF + 0.6);
  for (const sx of [-1, 1]) { for (const [z0, z1] of BEDS_Z) floodPos.push(sx * (BED0 + 1.5), 0.2, z0 + 1.6, sx * (BED0 + 1.5), 0.2, z1 - 1.6); floodPos.push(sx * 9.5, 0.2, STAIR_Z + 2.2); }
  parts.floodGlow = mkGlow(floodPos, 0.8, 0xffe4bc);

  // ------------------------------------------------------------------ benches along the walks (stone seat on two blocks)
  {
    const bg = mergeGeometries([box(-0.9, 0.9, 0.38, 0.48, -0.25, 0.25), box(-0.8, -0.6, 0, 0.38, -0.2, 0.2), box(0.6, 0.8, 0, 0.38, -0.2, 0.2)]);
    const L = []; for (let z = 42; z < 80; z += 10) L.push([-(WALK - 0.9), z], [WALK - 0.9, z + 0.3]);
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

  // ------------------------------------------------------------------ visitors
  // a few groups, as in the photos: some climbing or standing on the steps, a couple sitting on them, people on the
  // terrace, walking across the forecourt and along the walks; women in black chadors or long coats and scarves, men in
  // dark or light shirts and trousers, a few children. Four body shapes (standing, walking, seated, chador), each its
  // own instanced draw, every figure its own height, build and colours.
  {
    // every vertex carries a part code in its colour's red channel: 1 = top (shirt, coat), 0.5 = legs (trousers, skirt),
    // 0.25 = skin (hands, face), 0 = hair or scarf; the shader mixes the figure's own colours per part
    const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0, part = 1, sg = 8) => tag(clean(new CylinderGeometry(r1, r0, h, sg).translate(0, h / 2, 0).rotateX(rx).rotateZ(rz).translate(x, y, z)), part);
    const ball = (r, sx, sy, sz, x, y, z, part, th = Math.PI) => tag(clean(new SphereGeometry(r, 10, 7, 0, 6.29, 0, th).scale(sx, sy, sz).translate(x, y, z)), part);
    function tag(g, part) { const c = new Float32Array(g.attributes.position.count * 3).fill(part); g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; }
    // a body: hips, a torso narrowing to the waist and widening to sloped shoulders, the neck, a head with its hair
    // (or scarf) as a cap over the crown and the back, arms ending in hands
    const body = (o = {}) => {
      const dy = o.dy || 0, G = [];
      G.push(cyl(0.15, 0.135, 0.16, 0, 0.86 + dy, 0, 0, 0, o.coat ? 1 : 0.5));                  // hips
      G.push(cyl(0.13, 0.175, 0.36, 0, 1.0 + dy, 0, 0, 0, 1));                                   // waist to chest
      G.push(ball(0.19, 1, 0.42, 0.62, 0, 1.36 + dy, 0, 1));                                      // shoulders
      G.push(cyl(0.045, 0.042, 0.09, 0, 1.4 + dy, 0, 0, 0, o.scarf ? 0 : 0.25));                 // neck
      G.push(ball(0.1, 0.88, 1.12, 0.98, 0, 1.58 + dy, 0.0, 0.25));                              // face and head
      if (o.scarf) G.push(ball(0.115, 0.95, 1.12, 1.0, 0, 1.585 + dy, -0.018, 0, 2.0), cyl(0.09, 0.13, 0.14, 0, 1.38 + dy, -0.01, 0, 0, 0));
      else G.push(ball(0.106, 0.9, 1.1, 1.0, 0, 1.6 + dy, -0.015, 0, 1.25));                    // hair
      // a limb segment hanging from p along -y, swung forward/back by a (about x) and out by b (about z); returns its end
      const seg = (r0, r1, L, p, a, b) => {
        G.push(tag(clean(new CylinderGeometry(r0, r1, L, 8).translate(0, -L / 2, 0).rotateX(a).rotateZ(b).translate(p[0], p[1], p[2])), 1));
        return [p[0] + L * Math.cos(a) * Math.sin(b), p[1] - L * Math.cos(a) * Math.cos(b), p[2] - L * Math.sin(a)];
      };
      const arm = (sx, rx, bend) => {
        const e = seg(0.05, 0.045, 0.3, [sx * 0.19, 1.36 + dy, 0], -rx, sx * 0.09);
        const h = seg(0.043, 0.036, 0.27, e, -rx - bend, sx * 0.03);
        G.push(ball(0.04, 0.8, 1.3, 0.6, h[0], h[1] - 0.03, h[2], 0.25));
      };
      arm(-1, o.ra || 0, o.rb ?? 0.3); arm(1, o.la || 0, o.lb ?? 0.25);
      return G;
    };
    const legs = (spread = 0, dy = 0) => [cyl(0.07, 0.078, 0.86, -0.085, 0, spread, -spread * 1.6, 0, 0.5), cyl(0.07, 0.078, 0.86, 0.085, 0, -spread, spread * 1.6, 0, 0.5),
      tag(clean(new BoxGeometry(0.09, 0.06, 0.22).translate(-0.085, 0.03, spread + 0.04)), 0), tag(clean(new BoxGeometry(0.09, 0.06, 0.22).translate(0.085, 0.03, -spread + 0.04)), 0)];
    // a long coat (manteau) over trousers, flared to the knee
    const coat = (dy = 0) => [cyl(0.24, 0.16, 0.56, 0, 0.42 + dy, 0, 0, 0, 1)];
    const shapes = {
      stand: mergeGeometries([...legs(0), ...body({ ra: 0.05, la: -0.05, rb: 0.25, lb: 1.1 })]),
      walk: mergeGeometries([...legs(0.16), ...body({ ra: 0.32, la: -0.3, rb: 0.35, lb: 0.2 })]),
      woman: mergeGeometries([...legs(0.1), ...coat(), ...body({ scarf: true, coat: true, ra: 0.15, la: 0.1, rb: 1.2, lb: 0.5 })]),
      sit: mergeGeometries([cyl(0.07, 0.075, 0.44, -0.1, 0.0, 0.42, 0, 0, 0.5), cyl(0.07, 0.075, 0.44, 0.1, 0.0, 0.42, 0, 0, 0.5), cyl(0.075, 0.08, 0.42, -0.1, 0.44, 0.42, -Math.PI / 2, 0, 0.5), cyl(0.075, 0.08, 0.42, 0.1, 0.44, 0.42, -Math.PI / 2, 0, 0.5),
        ...body({ dy: -0.46, ra: 0.25, la: 0.2, rb: 0.9, lb: 1.0 })]),
      chador: mergeGeometries([tag(clean(new CylinderGeometry(0.15, 0.34, 1.42, 12, 1).translate(0, 0.71, 0)), 0), ball(0.165, 1.05, 1.2, 1.05, 0, 1.44, -0.01, 0, 1.7),
        ball(0.075, 0.95, 1.2, 0.5, 0, 1.56, 0.08, 0.25, 1.6), tag(clean(new SphereGeometry(0.2, 10, 6).scale(1.1, 0.55, 0.7).translate(0, 1.28, 0)), 0)]),
    };
    const pr = rng(808);
    const stepY = (z) => z > STAIR_Z ? 0 : z < T.terF ? Y.ter : (STAIR_Z - z) / T.tread * T.rise;
    // [kind, x, z, facing, height]  (facing 0 = toward the camera, PI = toward the tomb); fewer on the flight than before
    const P = [
      ['walk', -3.2, 18.4, Math.PI, 1.72], ['chador', -2.6, 18.9, Math.PI, 1.62], ['sit', 4.8, 18.75, 0, 1.7], ['sit', 5.5, 18.8, 0.2, 1.3],
      ['woman', 0.8, 16.1, 0.2, 1.64], ['stand', -1.0, 13.8, 0.4, 1.75], ['woman', -0.4, 13.6, 0.9, 1.6], ['stand', 3.6, 13.2, -0.6, 1.25], ['stand', 6.4, 13.4, 1.5, 1.82],
      ['walk', -7.5, 26.5, 1.3, 1.74], ['walk', -6.8, 26.9, 1.3, 1.2], ['chador', 9.5, 24.0, -0.4, 1.63], ['woman', 10.2, 24.5, -2.2, 1.66], ['walk', 13.5, 29.5, Math.PI - 0.2, 1.7],
      ['walk', -16.2, 44, 0.05, 1.7], ['woman', -15.6, 45.2, 0.05, 1.58], ['walk', 16.0, 57, Math.PI, 1.76], ['stand', -23.5, 62, 1.6, 1.68], ['sit', 26.1, 52.3, -Math.PI / 2, 1.7],
      ['walk', 15.8, 38, 0.1, 1.15], ['stand', -12.6, 31.5, 0.6, 1.8],
      // on the paving by the statue's pond (out of the classic frame)
      ['stand', 34.4, 27.2, -1.3, 1.72], ['woman', 34.9, 28.1, -1.1, 1.6], ['walk', 31.2, 26, 2.7, 1.16],
    ];
    const tops = { stand: ['#2a2a2e', '#e4e0d6', '#5a4a3a', '#6b6f75', '#2e3a4c', '#d8d0c0', '#38473b', '#8a7d6a', '#7a2e34', '#b8c4d0'], walk: ['#232328', '#f0ece2', '#3b4048', '#5c4c3c', '#2a3444', '#6e2c32', '#9aa4ae'], sit: ['#2b2b30', '#c8c0b0', '#4b5560'],
      woman: ['#1c1c20', '#3a3238', '#6a5a4a', '#2a3040', '#7c6a5c', '#4a3a48'], chador: ['#0d0d0f', '#121214', '#101012'] };
    const lows = ['#1e2026', '#2c3a52', '#3a3a3e', '#4a4038', '#20242c', '#5a5a58', '#26304a'];
    const skin = ['#c89a7a', '#b5846a', '#d8b08f', '#a87a5e'], hair = ['#1d1d1f', '#2b2b30', '#3a3030', '#1a1a1c', '#5a5048', '#8a8680'], scarves = ['#1a1a1c', '#5a2a32', '#2a3a5a', '#7a6a5a', '#3a4a3a', '#a08870'];
    for (const kind of Object.keys(shapes)) {
      const L = P.filter((q) => q[0] === kind); if (!L.length) continue;
      const g = shapes[kind], n = L.length;
      const aLow = new Float32Array(n * 3), aSkin = new Float32Array(n * 3), aHair = new Float32Array(n * 3), c = new Color();
      const mat = new MeshStandardMaterial({ roughness: 0.88, metalness: 0 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLow; attribute vec3 aSkin; attribute vec3 aHair; attribute vec3 color; varying vec3 vPartCol;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
            float pc = color.r; vec3 top = vec3(1.0);
            #ifdef USE_INSTANCING_COLOR
              top = instanceColor;
            #endif
            vPartCol = pc > 0.75 ? top : pc > 0.4 ? aLow : pc > 0.15 ? aSkin : aHair;`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPartCol;')
          .replace('#include <color_fragment>', 'diffuseColor.rgb *= vPartCol;');
      };
      mat.customProgramCacheKey = () => 'tf-people';
      const m = new InstancedMesh(g, mat, n);
      L.forEach(([, x, z, f, h], i) => {
        const k = h / 1.75, y = stepY(z) + (kind === 'sit' ? (z > STAIR_Z || z < T.terF ? 0.45 : T.rise * 1.0) : 0);
        po.position.set(x, kind === 'sit' && (z > STAIR_Z || z < T.terF) ? 0 : y, z); po.rotation.set(0, f, 0); po.scale.set(k * (0.9 + pr() * 0.2), k, k * (0.9 + pr() * 0.2)); po.updateMatrix();
        m.setMatrixAt(i, po.matrix); m.setColorAt(i, c.set(tops[kind][Math.floor(pr() * tops[kind].length)]));
        c.set(lows[Math.floor(pr() * lows.length)]).toArray(aLow, i * 3);
        c.set(skin[Math.floor(pr() * skin.length)]).toArray(aSkin, i * 3);
        c.set(kind === 'woman' ? scarves[Math.floor(pr() * scarves.length)] : kind === 'chador' ? '#0e0e10' : hair[Math.floor(pr() * hair.length)]).toArray(aHair, i * 3);
      });
      g.setAttribute('aLow', new InstancedBufferAttribute(aLow, 3)); g.setAttribute('aSkin', new InstancedBufferAttribute(aSkin, 3)); g.setAttribute('aHair', new InstancedBufferAttribute(aHair, 3));
      m.castShadow = true; parts['people_' + kind] = m;
    }
  }

  return {
    parts,
    update(t) { jetTime.value = t; },
    setNight(lamp) {
      globeMat.emissiveIntensity = 2.2 * lamp;
      parts.glow.material.opacity = 0.85 * lamp; parts.postGlow.material.opacity = 0.7 * lamp; parts.floodGlow.material.opacity = 0.9 * lamp;
      for (const k of ['glow', 'postGlow', 'floodGlow']) parts[k].visible = lamp > 0.02;
    },
  };
}

// The plants: [{kind, x, y, z, h, tint}]. The garden is open (aerials r149/r224, the view r086): broad paving, knot beds
// of low clipped box with roses inside, clipped ball trees at the bed ends and by the stair, then lawns with single and
// double rows of tall Eldar pines and broad ash and elm, cypresses here and there; denser woods only far out.
export function plants() {
  const r = rng(1934), R = (a, b) => a + r() * (b - a), L = [];
  const rose = [0.2, 0.32, 0.13];
  for (const s of [-1, 1]) {
    // knot beds beside the pool: a clipped box edge all round, a diagonal pattern of box inside, roses in the cells
    for (const [z0, z1] of BEDS_Z) {
      for (let k = 0; k < (z1 - z0) * 1.6; k++) { const fl = r(); L.push({ kind: 'bush', x: s * R(BED0 + 0.7, BED1 - 0.7), y: -0.08, z: R(z0 + 0.6, z1 - 0.6), h: R(0.38, 0.55), tint: rose, wk: 1.1, flowers: fl < 0.5 ? 'red' : fl < 0.8 ? 'pink' : false }); }
      // clipped ball trees on short stems at the ends of each bed
      for (const z of [z0 + 0.9, z1 - 0.9]) L.push({ kind: 'ball', x: s * (BED0 + 1.5), y: 0, z, h: R(2.6, 3.0), tint: [0.18, 0.31, 0.12] });
    }
    // the forecourt beds beside the stair: box edges, roses, a clipped tree at each corner
    for (let k = 0; k < 24; k++) L.push({ kind: 'bush', x: s * R(18.3, 23.8), y: -0.08, z: R(STAIR_Z + 3.3, POOL.zFar - 3.2), h: R(0.4, 0.6), tint: rose, wk: 1.1, flowers: r() < 0.6 ? 'red' : 'pink' });
    for (const x of [18.2, 23.8]) for (const z of [STAIR_Z + 3.2, POOL.zFar - 3.2]) L.push({ kind: 'ball', x: s * x, y: 0, z, h: 3.0, tint: [0.18, 0.31, 0.12] });
    // clipped trees by the foot of the stair and at the terrace corners (r086, r091)
    L.push({ kind: 'ball', x: s * 9.5, y: 0, z: STAIR_Z + 1.2, h: 3.6, tint: [0.17, 0.3, 0.12] });
    L.push({ kind: 'ball', x: s * 21.5, y: 0, z: 16.5, h: 4.2, tint: [0.18, 0.31, 0.12] });
    // shrubs in the urns on the wings
    for (const px of [T.stairW / 2 + 2.0, 15.5]) L.push({ kind: 'ball', x: s * px, y: Y.ter + 0.9, z: T.terF - 0.6, h: px > 10 ? 1.4 : 2.0, tint: [0.2, 0.33, 0.13] });
    // the first row: tall Eldar pines and broad ash, alternating, ~10 m apart, on the lawn
    let i = 0;
    for (let z = 104 + R(-2, 2); z > 12; z -= R(8.5, 11.5), i++) {
      const pine = (i + (s < 0 ? 0 : 1)) % 2 === 0 || r() < 0.2, kind = pine ? 'eldar' : r() < 0.5 ? 'ash' : 'elm';
      L.push({ kind, x: s * R(30, 32), y: 0, z, h: pine ? R(15, 20) : R(11, 15), tint: pine ? [0.08, 0.14, 0.09] : r() < 0.5 ? [0.17, 0.26, 0.1] : [0.15, 0.24, 0.1], wk: R(0.85, 1.0) });
    }
    // the second row, staggered, with cypresses among them
    for (let z = 100 + R(-4, 4); z > 0; z -= R(9, 13)) {
      const kind = r() < 0.45 ? 'eldar' : r() < 0.3 ? 'cypress' : 'ash';
      L.push({ kind, x: s * R(37, 41), y: 0, z, h: kind === 'cypress' ? R(10, 14) : R(14, 20), tint: kind === 'ash' ? [0.17, 0.25, 0.1] : [0.08, 0.14, 0.09] });
    }
    // beside the terrace: a few big trees and cypresses framing the tomb
    for (let k = 0; k < 4; k++) { const kind = r() < 0.4 ? 'cypress' : r() < 0.5 ? 'eldar' : 'ash'; L.push({ kind, x: s * R(25, 31), y: 0, z: R(-14, 10), h: kind === 'cypress' ? R(9, 12) : R(12, 16), tint: kind === 'ash' ? [0.17, 0.26, 0.1] : [0.08, 0.14, 0.09] }); }
    // the woods further out, and a few shrubs under them far from the walks
    for (let k = 0; k < 22; k++) L.push({ kind: r() < 0.45 ? 'eldar' : 'ash', x: s * R(45, 80), y: 0, z: R(-30, 110), h: R(14, 20), tint: [0.14, 0.21, 0.1] });
    for (let k = 0; k < 18; k++) L.push({ kind: 'bush', x: s * R(42, 70), y: -0.1, z: R(-40, 110), h: R(1.8, 4.0), tint: [0.13 + R(0, 0.05), 0.2 + R(0, 0.05), 0.09] });
  }
  for (let k = 0; k < 30; k++) L.push({ kind: 'bush', x: R(-40, 40), y: -0.1, z: R(-60, -20), h: R(2, 4.5), tint: [0.13, 0.2, 0.09] });
  // behind the tomb: pines and broadleaves, their crowns about level with the columns
  for (let k = 0; k < 24; k++) { const kind = r() < 0.5 ? 'eldar' : r() < 0.2 ? 'cypress' : 'ash'; L.push({ kind, x: R(-36, 36), y: 0, z: R(-58, -24), h: kind === 'cypress' ? R(10, 13) : R(13, 19), tint: kind === 'ash' ? [0.16, 0.24, 0.1] : [0.08, 0.14, 0.09] }); }
  for (let k = 0; k < 20; k++) L.push({ kind: r() < 0.5 ? 'eldar' : 'ash', x: R(-80, 80), y: 0, z: R(-110, -60), h: R(15, 21), tint: [0.12, 0.18, 0.09] });
  return L;
}

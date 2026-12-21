// Mecca round the mosque, as seen from its roofs: the clock-tower complex to the south (seven towers on a podium,
// the central one 601 m to the tip, its four 43 m clock faces; NOTES.md#city), the hotel towers on the hill to the
// west and south-west, the dense city of 5-15 storey blocks filling the valley, and the bare rocky mountains of dark
// grey-brown granite all round (r08, f01-865372, g01-650634, h01-581197). Windows are drawn in the shader from world
// position; at night some are lit, warm or cool, and the towers carry their own lights.
import { Group, Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, Object3D, MeshStandardMaterial, Color, PlaneGeometry, BufferAttribute, ConeGeometry } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { BEARING_X } from './plan.js';
import { toLocal } from './minarets.js';

export const meta = {
  id: 'masjid-al-haram/city', name: { fa: 'شهر مکه و کوه‌ها', en: 'Mecca and its mountains' }, kind: 'terrain', place: 'masjid-al-haram', made: 'code',
  size: { w: 7000, d: 7000, h: 601 }, sources: ['places/masjid-al-haram/NOTES.md#city'], budget: { tris: 80000 },
};

function windowMaterial(U, base, key, opts = {}) {
  const m = new MeshStandardMaterial({ color: base, roughness: 0.8 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vWp = worldPosition.xyz; vec3 on = objectNormal;
        #ifdef USE_INSTANCING
          on = mat3(instanceMatrix) * on;
        #endif
        vWn = normalize(mat3(modelMatrix) * on);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uLamp; varying vec3 vWp; varying vec3 vWn;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wl = 0.0; vec3 wc = vec3(1.0, 0.8, 0.55);
        if (abs(vWn.y) < 0.5) {
          vec2 q = vec2(abs(vWn.x) > abs(vWn.z) ? vWp.z : vWp.x, vWp.y);
          vec2 cell = q / vec2(${(opts.wx || 3.2).toFixed(1)}, ${(opts.wy || 3.4).toFixed(1)}); vec2 f = fract(cell), id = floor(cell);
          float win = step(0.3, f.x) * step(f.x, 0.7) * step(0.35, f.y) * step(f.y, 0.75);
          float fl = 0.0;
          #ifdef USE_INSTANCING
            fl = float(gl_InstanceID);
          #endif
          float r = h21(id + vec2(fl * 7.13, fl * 1.7));
          diffuseColor.rgb *= mix(1.0, 0.55 + 0.25 * r, win * ${(opts.dark ?? 0.9).toFixed(2)});
          wl = win * step(${(opts.lit ?? 0.55).toFixed(2)}, r) * step(1.0, vWp.y);
          wc = mix(vec3(1.0, 0.78, 0.5), vec3(0.85, 0.92, 1.0), step(0.85, h21(id * 1.3 + fl)));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uLamp * wl * wc * 0.8;`);
  };
  m.customProgramCacheKey = () => 'mah-win-' + key;
  return m;
}

export function build(M) {
  const G = new Group(); G.name = 'city';
  const r = rng(77), nH = noise2(78, 64);
  // --- the mountains: a ring of rocky ridges, near ones 120-250 m high at 0.7-1.5 km, far ones higher -------------
  const terrain = new PlaneGeometry(9000, 9000, 180, 180); terrain.rotateX(-Math.PI / 2);
  const p = terrain.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    const ridge = Math.pow(fbm(nH, x / 700 + 20, z / 700 + 20, 5), 1.6) * 2.2;
    const rise = Math.min(1, Math.max(0, (d - 420) / 900));
    const hgt = rise * (30 + ridge * 210) * (0.6 + 0.9 * Math.min(1, d / 4000)) - 0.5;
    p.setY(i, hgt);
    const t = 0.26 + 0.1 * fbm(nH, x / 90, z / 90, 3);
    col[i * 3] = t * 1.05; col[i * 3 + 1] = t * 0.93; col[i * 3 + 2] = t * 0.84;
  }
  terrain.setAttribute('color', new BufferAttribute(col, 3)); terrain.computeVertexNormals();
  const rock = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const land = new Mesh(terrain, rock); land.position.y = -0.6; land.receiveShadow = true; G.add(land);
  // --- the city: instanced blocks in the valley and up the lower slopes ------------------------------------------
  const blocks = [], o = new Object3D();
  for (let i = 0; i < 1900; i++) {
    const a = r() * Math.PI * 2, d = 290 + Math.pow(r(), 0.7) * 1500;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const ground = Math.max(0, Math.min(1, (d - 420) / 900)) * (30 + Math.pow(fbm(nH, x / 700 + 20, z / 700 + 20, 5), 1.6) * 2.2 * 210) * (0.6 + 0.9 * Math.min(1, d / 4000));
    if (ground > 70) continue;   // the steep rock stays bare
    const h = (d < 600 ? 12 + r() * 32 : 8 + r() * 26) * (ground > 60 ? 0.6 : 1);
    blocks.push([x, ground, z, 14 + r() * 22, h, 14 + r() * 22, r() * Math.PI]);
  }
  const wm = windowMaterial(M.U, 0xd9cfbd, 'blocks', { lit: 0.72, wx: 2.6, wy: 3.1, dark: 0.55 });
  const bm = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), wm, blocks.length);
  blocks.forEach(([x, y, z, w, h, d, ry], i) => { o.position.set(x, y - 2, z); o.rotation.set(0, ry, 0); o.scale.set(w, h + 2, d); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); });
  bm.receiveShadow = true; G.add(bm);
  // --- hotel towers on the hills west and south-west (bearings 215-290, 280-650 m) ---------------------------------
  const tw = [];
  for (let i = 0; i < 12; i++) {
    const b = 215 + r() * 75, d = 430 + r() * 380, [x, z] = toLocal(b, d);
    tw.push([x, z, 24 + r() * 14, 60 + r() * 80]);
  }
  const twm = windowMaterial(M.U, 0xe0d4bd, 'towers', { lit: 0.6, wx: 2.4, wy: 3.2, dark: 0.6 });
  const tm = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), twm, tw.length);
  tw.forEach(([x, z, w, h], i) => { o.position.set(x, 0, z); o.rotation.set(0, (BEARING_X - 40) * Math.PI / 180 + r() * 0.3, 0); o.scale.set(w, h, w * (0.6 + r() * 0.4)); o.updateMatrix(); tm.setMatrixAt(i, o.matrix); });
  tm.castShadow = true; G.add(tm);
  // --- the clock-tower complex, south (bearing 190 from the Kaaba, 400 m) ------------------------------------------
  const ct = new Group(); const [cx, cz] = toLocal(190, 400); ct.position.set(cx, 0, cz);
  ct.rotation.y = -Math.atan2(cz, cx) + Math.PI / 2;
  const cm = windowMaterial(M.U, 0xd6c8ae, 'clock', { lit: 0.45 });
  const box = (w, h, d, x, y, z, mat = cm) => { const m = new Mesh(new BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.castShadow = true; G.add(m); ct.add(m); return m; };
  box(240, 60, 150, 0, 0, 30);                                     // the podium
  for (const [x, z, h] of [[-95, 40, 240], [95, 40, 240], [-80, -10, 230], [80, -10, 230], [-50, 85, 250], [50, 85, 250]]) box(34, h, 30, x, 50, z);   // six towers round it
  box(60, 340, 60, 0, 50, 20);                                       // the central shaft
  box(52, 22, 52, 0, 390, 20);
  const face = new MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.6, emissive: new Color(0.9, 1.0, 0.92), emissiveIntensity: 0 });
  box(50, 60, 50, 0, 410, 20, M.stoneW);                             // the clock stage
  for (let k = 0; k < 4; k++) { const f = new Mesh(new PlaneGeometry(43, 43), face); f.position.set(0, 442, 20); f.rotation.y = k * Math.PI / 2; f.translateZ(25.3); ct.add(f); }
  box(34, 30, 34, 0, 470, 20, M.stoneW);
  const spire = new Mesh(new ConeGeometry(16, 75, 8), M.gold); spire.position.set(0, 537, 20); ct.add(spire);
  const tip = new Mesh(new CylinderGeometry(0.8, 2.5, 26, 8), M.gold); tip.position.set(0, 587, 20); ct.add(tip);
  const tipL = new Mesh(new CylinderGeometry(1.4, 1.4, 6, 8), M.lampGlow); tipL.position.set(0, 598, 20); ct.add(tipL);
  G.add(ct); G.userData.face = face;
  G.userData.mats = [wm, twm, cm];
  return G;
}

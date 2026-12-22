// Around the bridge, in the bridge's frame (x along the bridge, the river running toward -z): the rows of plane trees on the
// promenades, street lamps, and the low city behind (flat-roofed blocks in cream and buff brick, a few taller ones).
// NEAR is the edge of the south bank, where the view opens; FAR that of the north bank, at the far end of the bridge.
import {
  BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, BufferGeometry,
  Float32BufferAttribute, Points, PointsMaterial, CylinderGeometry, AdditiveBlending, CanvasTexture, SRGBColorSpace,
} from 'three';
import { rng } from '../../tex.js';

// the rows of trees on both banks: a list for trees3d.plant()
export function treeList(NEAR, FAR) {
  const r = rng(77), list = [], R = (a, b) => a + r() * (b - a);
  // trees of every age: old giants, young ones, gaps where one has gone, now and then a pair close together
  const row = (x, z0, z1, step, hk, kinds) => {
    for (let z = z0; z < z1; z += step * R(0.55, 1.5)) {
      if (r() < 0.12) continue;
      const kind = kinds[Math.floor(r() * kinds.length)], age = Math.pow(r(), 0.7), h = hk[0] * 0.6 + (hk[1] * 1.2 - hk[0] * 0.6) * age;
      const g = R(0.7, 1.05), y = R(0.85, 1.1);
      list.push({ kind, x: x + R(-2.5, 2.5), y: 1.9, z, h, tint: kind === 'pine' ? [0.1 * g, 0.14 * g, 0.08 * g] : [0.2 * g * y, 0.25 * g, 0.1 * g * (2 - y)] });
    }
  };
  const shrubs = (x, z0, z1) => { for (let z = z0; z < z1; z += R(2, 16)) { if (r() < 0.3) continue; const g = R(0.75, 1.2); list.push({ kind: 'bush', x: x + R(-2.5, 2.5), y: 1.9, z, h: R(1.0, 3.6), tint: [0.16 * g, 0.21 * g, 0.09 * g] }); } };
  shrubs(FAR - 3, -300, 250);
  for (let k = 0; k < 14; k++) list.push({ kind: 'poplar', x: FAR - R(20, 60), y: 1.9, z: R(-300, 200), h: R(16, 24), tint: [0.18, 0.24, 0.1] });
  // north bank (seen past the far end of the bridge): promenade rows of chenar, then more trees in the park
  row(FAR - 5, -420, 380, 9, [15, 22], ['chenar', 'chenar', 'chenar', 'elm']);
  row(FAR - 13, -420, 380, 10, [14, 21], ['chenar', 'chenar', 'elm']);
  row(FAR - 26, -420, 380, 13, [10, 18], ['chenar', 'elm', 'pine']);
  // south bank, downstream of the bridge (seen through the arches) and upstream behind us
  row(NEAR + 5, -520, -15, 9, [15, 22], ['chenar', 'chenar', 'elm']);
  row(NEAR + 14, -520, -15, 11, [13, 20], ['chenar', 'elm']);
  // south bank upstream, behind the opening view
  row(NEAR + 6, 24, 380, 9, [14, 21], ['chenar', 'chenar', 'elm']);
  row(NEAR + 16, 24, 380, 12, [12, 20], ['chenar', 'elm', 'pine']);
  return list.filter((t) => t.z > 5 || t.z < -19 || (t.x < FAR - 45));   // the bridge's approaches stay clear
}

// the city: flat-roofed blocks behind the trees; windows drawn by the shader, some lit at night
export function city(FAR, NEAR, U) {
  const r = rng(91), o = new Object3D(), items = [];
  const add = (x, z, w, d, h) => { const c = r(); if (Math.abs(z + 7) > 16 + d / 2) items.push({ x, z, w, d, h, c }); };   // the avenues at either end stay open
  for (let k = 0; k < 140; k++) { // north side, beyond the park
    const x = FAR - 90 - r() * 700, z = -650 + r() * 1300, tall = r() < 0.08;
    add(x, z, 12 + r() * 30, 12 + r() * 30, tall ? 18 + r() * 14 : 6 + r() * 12);
  }
  for (let k = 0; k < 70; k++) { const x = NEAR + 55 + r() * 500, z = -700 + r() * 600; add(x, z, 12 + r() * 30, 12 + r() * 30, 7 + r() * 18); }
  // the riverside landing beyond the north end: kiosks, a teahouse and low buildings showing between the trees
  for (let k = 0; k < 26; k++) { const x = FAR - 22 - r() * 50, z = -320 + r() * 480; add(x, z, 6 + r() * 14, 6 + r() * 12, 3.5 + r() * 9); }
  // taller blocks of the modern city on the north side, upstream of the bridge, standing over the trees (hotels and
  // flats of 6-12 storeys, as in the photos from the river), some in a cluster, some alone
  for (let k = 0; k < 16; k++) { const x = FAR - 140 - Math.pow(r(), 0.7) * 320, z = -40 + r() * 520; add(x, z, 14 + r() * 26, 12 + r() * 16, 17 + r() * 20); }
  const g = new BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBx; varying vec3 vBn; varying float vSeed;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vBx = position * sc; vBn = normal; vSeed = fract(instanceMatrix[3].x * 0.137 + instanceMatrix[3].z * 0.071);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vBx; varying vec3 vBn; varying float vSeed; float wlit;')
      .replace('#include <map_fragment>', `{
        vec3 an = abs(vBn); float hx = an.x > 0.5 ? vBx.z : vBx.x;
        vec2 cell = vec2(hx / 2.6, vBx.y / 3.1); vec2 f = fract(cell); vec2 id = floor(cell);
        float win = step(0.3, f.x) * step(f.x, 0.7) * step(0.32, f.y) * step(f.y, 0.76) * step(1.0, id.y) * (1.0 - step(0.5, an.y));
        // stone-clad faces: windows with their reveals, a slab band at each floor, stains running down from the roof
        float band = step(0.9, f.y) * step(1.0, id.y) * (1.0 - step(0.5, an.y));
        float stain = fract(sin(dot(vec2(floor(hx / 1.3), vSeed), vec2(41.3, 17.1))) * 9131.7);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.52, 0.55), win) * (1.0 - 0.08 * band) * (1.0 - 0.07 * stain * (1.0 - an.y));
        float h = fract(sin(dot(id + vSeed * 31.0, vec2(12.9898, 78.233))) * 43758.5453);
        wlit = win * step(0.62, h) * (0.6 + 0.4 * fract(h * 7.0));
      }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.72, 0.42) * wlit * uLamp * 1.4;');
  };
  m.customProgramCacheKey = () => 'sosp-city';
  const mesh = new InstancedMesh(g, m, items.length), col = new Color();
  const tones = [[0.86, 0.8, 0.68], [0.78, 0.66, 0.5], [0.9, 0.88, 0.82], [0.7, 0.68, 0.64], [0.82, 0.74, 0.6]];
  items.forEach((it, i) => {
    o.position.set(it.x, 1.9, it.z); o.scale.set(it.w, it.h, it.d); o.rotation.y = (r() - 0.5) * 0.3; o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix); const t = tones[Math.floor(it.c * tones.length)]; mesh.setColorAt(i, col.setRGB(...t));
  });
  return mesh;
}

// street lamps along both promenades: poles by day, warm glows by night (their reflections run across the water)
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,240,210,.85)'); gr.addColorStop(0.45, 'rgba(255,190,120,.25)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
export function lamps(FAR, NEAR) {
  const pos = [], poles = [], r = rng(13);
  for (let z = -600; z < 400; z += 24) { pos.push(FAR - 2.5, 7.4, z); poles.push([FAR - 2.5, z]); }
  for (let z = -600; z < -14; z += 24) { pos.push(NEAR + 2.5, 7.4, z); poles.push([NEAR + 2.5, z]); }
  // the city's own scattered lights (streets, shops) far off
  for (let k = 0; k < 260; k++) pos.push(FAR - 40 - r() * 650, 2.5 + r() * 9, -600 + r() * 1100);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const mat = new PointsMaterial({ map: glowTex(), size: 2.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xffc888, opacity: 0, fog: false });
  const pts = new Points(g, mat);
  const pg = new CylinderGeometry(0.07, 0.1, 7.4, 5); pg.translate(0, 1.9 + 3.7 - 1.9, 0);
  const pm = new InstancedMesh(pg, new MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.6, metalness: 0.3 }), poles.length), o = new Object3D();
  poles.forEach(([x, z], i) => { o.position.set(x, 1.9, z); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); });
  return { pts, poles: pm, posts: poles.map(([x, z]) => [x, z, 0.12]), set(night) { mat.opacity = night; pts.visible = night > 0.02; } };
}

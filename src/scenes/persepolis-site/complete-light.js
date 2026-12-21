// The complete state's light, shared by its materials (complete-parapet.js fresh stone, gate-ground.js plaster,
// ground.js ancient plain): the torches, the moon's cooler cast, and the fill a shaded face gets from the sky and
// the sunlit ground. Every choice and how sure it is: PLAN.md, "Complete west", pass 2.
//  - torches (A, low: no fitting survives; Achaemenid reliefs show no lamps on the terrace; a guarded palace gate
//    and stair would have had fire at night): bronze cressets on timber poles at the stair's bottom landing, on the
//    two middle landings, on the top landing, and every ~25 m along the inside of the west front's parapet;
//  - by night everything here is seen by the moon: colour fades toward a cool grey (the eye's night vision), so the
//    lime plaster and the stone read grey-blue, not brown;
//  - by day a face turned from the sun still takes the sky and the bright plain's bounce (in photos the shaded
//    returns of the west front read about half as bright as the lit face, never black).
import { Group, Mesh, Vector4, CylinderGeometry, ConeGeometry, MeshBasicMaterial, MeshStandardMaterial, AdditiveBlending, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, CanvasTexture } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ST, OUTLINE, topH, toSite } from './frame.js';
import { lampU } from './stone.js';

// the torches in the terrace frame: [tx, y of the ground under it, tz]
const faceX = (tz) => { let best = 60;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xa, za] = OUTLINE[j], [xb, zb] = OUTLINE[i];
    if ((za > tz) !== (zb > tz)) { const x = xa + (xb - xa) * (tz - za) / (zb - za); if (x < best) best = x; }
  }
  return best; };
export const TORCH_POS = (() => {
  const P = [];
  for (const s of [-1, 1]) {
    P.push([-6.4, ST.yBottom, s * 5.5]);            // the bottom landing, either side of the foot of the flights
    P.push([-0.6, ST.yMid, s * 35.9]);              // the middle landings, against the niche's end wall
    P.push([1.6, 0, s * 9.6]);                      // the top landing, at the heads of the upper flights
  }
  for (const tz of [-96, -74, -52, 50, 76, 102, 128, 154, 180]) { const tx = faceX(tz) + 1.9; P.push([tx, topH(tx, tz), tz]); }
  return P;
})();
export const NTORCH = TORCH_POS.length;   // 15
const POLE = 2.5;                         // the flame's foot over the ground (over the parapet's merlons on the edge)

// the uniforms: each torch's world position + power (w 0: out), the night factor (lampU.lampK), the day fill
export const torchU = { tP: { value: TORCH_POS.map(() => new Vector4(0, -999, 0, 0)) }, nightK: lampU.lampK, cFill: { value: 1 } };

export const TORCH_GLSL = `
  uniform vec4 tP[${NTORCH}]; uniform float nightK; uniform float cFill;
  vec3 torchLight(vec3 P, vec3 Nw) {
    float acc = 0.0;
    for (int i = 0; i < ${NTORCH}; i++) {
      vec4 L = tP[i]; if (L.w <= 0.0) continue;
      vec3 l = L.xyz - P; float d2 = dot(l, l) + 0.8; if (d2 > 576.0) continue;
      l *= inversesqrt(d2);
      acc += max(dot(l, Nw), 0.0) * L.w / d2 * (1.0 - smoothstep(144.0, 576.0, d2));
    }
    return vec3(1.0, 0.5, 0.2) * acc;
  }
  // night vision: colour fades toward a cool grey as the moon takes over (not under the torches' own light)
  vec3 nightCool(vec3 c, float k) { float y = dot(c, vec3(0.2126, 0.7152, 0.0722)); return mix(c, y * vec3(0.86, 0.94, 1.12), k); }`;

const MOON = 3.0;   // the moon fill's gain over the callers' values

// a glow round each fire (the eye sees a flame at night as a bright core in a warm halo): additive points, sized in
// metres, a radial falloff drawn on a small canvas; shown as the night comes (lampU.lampK)
let GLOW = null;
export function fireGlow(pts, size = 2.6, color = 0xffa24a) {
  if (!GLOW) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.1, 'rgba(255,235,190,0.95)'); g.addColorStop(0.3, 'rgba(255,175,85,0.5)'); g.addColorStop(0.6, 'rgba(255,140,50,0.14)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); GLOW = new CanvasTexture(c); }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y, p.z]), 3));
  const m = new PointsMaterial({ map: GLOW, size, sizeAttenuation: true, color, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: true });
  const o = new Points(geo, m); o.renderOrder = 4; o.frustumCulled = false;
  o.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; m.opacity = Math.min(1, k * 1.2) * (0.8 + 0.08 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 17.9)); };
  return o;
}

// into a MeshStandardMaterial's fragment shader that has vWp and vWn (world): the torches, the cool moon, the fill
export function completeLight(fs, { fill = 0.0, cool = 0.6, moon = 0.05 } = {}) {
  return fs.replace('#include <common>', `#include <common>\n${TORCH_GLSL}`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float nk = clamp(nightK / 0.95, 0.0, 1.0);
        // the sky and the sunlit plain's bounce on faces turned from the sun (by day; the hemisphere light alone leaves them near black)
        ${fill > 0 ? `reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.98, 0.93, 0.86) * ${fill.toFixed(3)} * cFill * (1.0 - nk) * (0.6 + 0.4 * (1.0 - abs(normalize(vWn).y)));` : ''}
        reflectedLight.indirectDiffuse = nightCool(reflectedLight.indirectDiffuse, nk * ${cool.toFixed(2)});
        // the moonlit sky over the open plain: a cool fill that keeps the forms readable by night (no fire near)
        // (pass 4: three times brighter: a moonlit night on pale lime plaster and fresh limestone reads clearly, grey-blue)
        reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.52, 0.62, 0.86) * ${(moon * MOON).toFixed(3)} * nk * (0.75 + 0.25 * max(normalize(vWn).y, 0.0));
        reflectedLight.directDiffuse = nightCool(reflectedLight.directDiffuse, nk * ${cool.toFixed(2)});
        if (nk > 0.01) reflectedLight.directDiffuse += material.diffuseColor * torchLight(vWp, normalize(vWn)) * nk; }`);
}

// the torches themselves: a timber pole, a bronze basket, the fire (night only), flickering; sets the uniforms
export function torches() {
  const site = new Group(); site.name = 'torches';
  const wood = new MeshStandardMaterial({ color: 0x4a3322, roughness: 0.85 }), bronze = new MeshStandardMaterial({ color: 0x6b4a26, roughness: 0.45, metalness: 0.7 });
  const poles = [], baskets = [], flames = [], W = [];
  for (const [tx, y, tz] of TORCH_POS) {
    const p = toSite(tx, y, tz);
    poles.push(new CylinderGeometry(0.06, 0.08, POLE, 6).translate(p.x, y + POLE / 2, p.z));
    baskets.push(new CylinderGeometry(0.2, 0.09, 0.32, 10, 1, true).translate(p.x, y + POLE + 0.12, p.z), new CylinderGeometry(0.21, 0.21, 0.03, 10).translate(p.x, y + POLE + 0.28, p.z));
    // pass 4: a fire to read from the plain, ~1 m of flame over a 0.4 m basket
    flames.push(new ConeGeometry(0.28, 1.05, 9, 1, true).translate(p.x, y + POLE + 0.78, p.z), new ConeGeometry(0.17, 0.75, 7, 1, true).rotateY(0.7).translate(p.x + 0.07, y + POLE + 0.9, p.z - 0.05),
      new ConeGeometry(0.12, 0.5, 6, 1, true).rotateY(1.9).translate(p.x - 0.08, y + POLE + 0.7, p.z + 0.06));
    W.push(toSite(tx, y + POLE + 0.6, tz));
  }
  const nonIdx = (g) => (g.index ? g.toNonIndexed() : g);
  const m1 = new Mesh(mergeGeometries(poles.map(nonIdx)), wood), m2 = new Mesh(mergeGeometries(baskets.map(nonIdx)), bronze);
  m1.castShadow = m2.castShadow = true; m1.receiveShadow = m2.receiveShadow = true;
  const fireM = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, fog: true, side: 2, blending: AdditiveBlending });
  const fire = new Mesh(mergeGeometries(flames), fireM); fire.renderOrder = 3; fire.frustumCulled = false;
  fire.onBeforeRender = () => {
    const k = lampU.lampK.value, t = performance.now() / 1000;
    fireM.opacity = Math.min(1, k * 1.2) * 0.9; fire.visible = true;
    W.forEach((p, i) => { const f = 1 + 0.12 * Math.sin(t * 8.3 + i * 2.1) + 0.07 * Math.sin(t * 21.7 + i * 5.3); torchU.tP.value[i].set(p.x, p.y, p.z, 2.4 * f); });
  };
  W.forEach((p, i) => torchU.tP.value[i].set(p.x, p.y, p.z, 2.4));
  site.add(m1, m2, fire, fireGlow(W.map((p) => p.clone().setY(p.y + 0.15)), 6.5));
  return site;
}
// the torches as posts for the explore walk (site frame x, z)
export const torchPosts = () => TORCH_POS.map(([tx, y, tz]) => { const p = toSite(tx, y, tz); return [p.x, p.z]; });

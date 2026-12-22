// What the pack animals of the complete city share: colours laid on the sculpted meshes (../sculta/gen-animals.mjs), tack and loads, and
// one instanced mesh per level of detail. An animal is donkey.js or camel.js: { near, far: mesh names, paint(x, y, z) -> colour, load(G) }.
import { Group, InstancedMesh, MeshStandardMaterial, Object3D, Color, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadAnimals, scultaGeometry } from '../sculta/load.js';
import { Geo } from './geo.js';
import { uLampOn } from './lamplight.js';

let SH = null; const shade = () => { if (SH) return SH; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.5, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (SH = new CanvasTexture(c)); };
// the light of the shade in the hue the walls round them have (plaster-material.js), not the sky's blue: for hide and wool, and laid
// over the shared people's own materials (townsfolk.js)
export function shadeHue(m, lift = 1) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { base?.call(m, sh, r); sh.uniforms.uNt = uLampOn; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNt;')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 lw = vec3(0.3, 0.6, 0.1), al = diffuseColor.rgb / max(0.001, dot(diffuseColor.rgb, lw)); reflectedLight.indirectDiffuse = dot(reflectedLight.indirectDiffuse, lw) * al * mix(vec3(1.3, 1.17, 0.98) * ${lift.toFixed(2)}, vec3(6.6, 7.4, 9.6), uNt); reflectedLight.directSpecular *= 0.3; reflectedLight.indirectSpecular *= 0.3; }`); };
  m.customProgramCacheKey = () => key + '-shade' + lift; return m;
}
export const uMove = { value: 0 };   // seconds, for the animals' small movements (0: still)
// move: GLSL that shifts `transformed` (metres, in the animal's own frame) by its phase aPh; hides only
export function hideMat(move = '', decl = '') {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  if (move) { m.onBeforeCompile = (sh) => { sh.uniforms.uMove = uMove; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    ${decl} uniform float uMove; float gBell(float x, float w) { return exp(-x * x / (w * w)); }
    void turnX(inout vec3 p, vec2 c, float a) { float k = cos(a), s = sin(a); vec2 d = p.yz - c; p.yz = c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); }
    void turnY(inout vec3 p, float z, float a) { float k = cos(a), s = sin(a), d = p.z - z; p = vec3(k * p.x + s * d, p.y, z - s * p.x + k * d); }`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    { float ph = 0.0;\n#ifdef USE_INSTANCING\n ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;\n#endif\n float t = uMove + ph * 3.0; ${move} }`); }; m.customProgramCacheKey = () => 'bsp-hide-' + move.length + decl.length; }
  return shadeHue(m);
}
// the meshes of animal A at one level of detail (0 near, 1 far): its painted body, then its tack and load (L: loaded 0|1)
export function animalParts(A, lv, L, mat) {
  const g = scultaGeometry(lv ? A.far : A.near, { aoMin: 0.45, aoPow: 1.1 }), p = g.attributes.position, k = g.attributes.color; for (let i = 0; i < p.count; i++) { const q = A.paint(p.getX(i), p.getY(i), p.getZ(i)); k.setXYZ(i, k.getX(i) * q[0], k.getY(i) * q[1], k.getZ(i) * q[2]); }
  const G = new Geo(); A.load(G, L, lv); const pair = [g]; if (G.P.length) { const e = G.mesh(mat).geometry; e.deleteAttribute('aH'); pair.push(lv ? e : toCreasedNormals(e, 0.75)); } return pair;
}
// at: [[x, y, z, turn about y, scale, loaded 0|1, tone]]. Returns a group: userData.near(camera) picks the level, ready: when the meshes are there
export function herd(A, at, NEAR = 24) {
  const root = new Group(), mat = hideMat(A.move), o = new Object3D(), c = new Color(); root.name = A.near; const sets = [];
  const sh = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), at.length); sh.name = A.near + '-shade';
  at.forEach(([x, y, z, r, s], i) => { o.position.set(x, y + 0.015, z); o.rotation.set(0, r, 0); o.scale.set(A.foot[0] * s, 1, A.foot[1] * s); o.updateMatrix(); sh.setMatrixAt(i, o.matrix); }); root.add(sh);
  root.userData.ready = loadAnimals().then(() => {
    for (const [lv, name] of [A.near, A.far].entries()) for (const L of [0, 1]) {
      const list = at.filter((a) => (a[5] ? 1 : 0) === L); if (!list.length) continue;
      const pair = animalParts(A, lv, L, mat);
      pair.forEach((geo, q) => { const m = new InstancedMesh(geo, mat, list.length); m.name = `${name}-${L}-${q}`; list.forEach(([x, y, z, r, s, , tone = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(q ? 1 : tone)); }); m.castShadow = lv === 0; m.computeBoundingSphere(); root.add(m); sets.push([lv, m]); });
    }
    show(false); root.userData.onready?.();
  });
  const show = (far) => { for (const [lv, m] of sets) m.visible = (lv === 1) === far; };
  root.userData.near = (cam) => { let d = 1e9; for (const a of at) d = Math.min(d, Math.hypot(a[0] - cam.position.x, a[2] - cam.position.z, (a[1] - cam.position.y) * 0.5)); show(d > NEAR); };
  return root;
}
// a rope or strap: a thin ring round the body at z (or tilted), as an ellipse of half axes a, b about (y, z)
export function strap(G, y, z, a, b, w, col, tilt = 0, n = 14) {
  const pt = (t, e, f) => { const x = a * f * Math.cos(t), v = b * f * Math.sin(t); return [x, y + v * Math.cos(tilt) - e * Math.sin(tilt), z + v * Math.sin(tilt) + e * Math.cos(tilt)]; };
  for (let i = 0; i < n; i++) { const t = i / n * 6.2832, q = (i + 1) / n * 6.2832; G.quad(pt(t, -w, 1), pt(q, -w, 1), pt(q, w, 1), pt(t, w, 1), [Math.cos((t + q) / 2), Math.sin((t + q) / 2), 0.001], col); }
}
// a cloth laid over the back: a strip of an elliptic arch from z0 to z1; prof(z) -> [y of the axis, half width, height]
export function pad(G, z0, z1, prof, drop, col, stripe, nz = 8, n = 10) {
  const pt = (z, t) => { const [y, a, h] = prof(z), g = Math.PI * (0.5 - drop) + t * Math.PI * 2 * drop; return [a * Math.cos(g), y + h * Math.sin(g), z]; };
  for (let i = 0; i < nz; i++) for (let j = 0; j < n; j++) { const a = z0 + (z1 - z0) * i / nz, b = z0 + (z1 - z0) * (i + 1) / nz, s = j / n, t = (j + 1) / n, g = Math.PI * (0.5 - drop) + (s + t) * Math.PI * drop; G.quad(pt(a, s), pt(a, t), pt(b, t), pt(b, s), [Math.cos(g), Math.sin(g), 0], i % 4 === 1 ? stripe : col); }
}

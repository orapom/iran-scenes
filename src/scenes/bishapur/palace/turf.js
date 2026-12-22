// The green ground round the palace, seen while the eye is in the palace quarter: short bright grass over the mounds,
// worn to pale earth along the trodden paths and the walls (b105, b008, c034). A second coat on the landscape's own
// fine ground (the same triangles, so nothing floats or pokes through), fading out towards its edges and gone when the
// eye is far off, so the set view keeps the landscape's colours.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { PALACE, ANAHITA } from '../site.js';

export const meta = {
  id: 'bishapur/palace-turf', name: { fa: 'علفزار پیرامون کاخ', en: 'The turf round the palace' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 220, d: 140, h: 0 },
  sources: ['b105', 'b008', 'c034', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 60000 },
};

export function turfMat(ground, box = [440, 640, -236, -106]) {
  const uK = { value: 1 }, m = new MeshStandardMaterial({ map: ground.map, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.userData.k = uK;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uK = uK;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uK;
      float th(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float tn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + vec2(1, 1)), f.x), f.y); }
      float tf(vec2 p) { return tn(p) * 0.55 + tn(p * 2.3 + 7.0) * 0.28 + tn(p * 5.1 + 3.0) * 0.17; }`)
      .replace('#include <map_fragment>', `
        vec2 w = vW.xz; float gd = length(vViewPosition), a = tf(w * 0.055), b = tf(w * 0.31 + 11.0), c = tf(w * 2.1), e = mix(0.5, tn(w * 19.0), 1.0 - smoothstep(12.0, 45.0, gd));
        vec3 t1 = texture2D(map, w * 0.23).rgb;
        vec3 grass = mix(vec3(0.165, 0.215, 0.065), vec3(0.31, 0.32, 0.125), b) * (0.45 + 0.75 * c + 0.4 * (e - 0.5)) * (0.8 + 0.5 * t1.g), soil = vec3(0.47, 0.4, 0.3) * (0.62 + 0.55 * t1.g);
        // two trodden paths and the bare patches between
        float p1 = abs((w.x - 548.0) * 0.82 + (w.y + 214.0) * 0.57 + 5.0 * (tn(w * 0.05) - 0.5)), p2 = abs((w.x - 486.0) * 0.5 - (w.y + 150.0) * 0.86 + 6.0 * (tn(w * 0.06 + 4.0) - 0.5));
        float path = max(1.0 - smoothstep(0.5, 1.5, p1), 1.0 - smoothstep(0.5, 1.5, p2)), bare = max(path * 0.9, smoothstep(0.5, 0.66, a * 0.55 + b * 0.45) * 0.9);
        diffuseColor.rgb = mix(grass, soil, clamp(bare * (0.75 + 0.5 * c), 0.0, 1.0));
        float edge = min(min(w.x - ${box[0].toFixed(1)}, ${box[1].toFixed(1)} - w.x), min(w.y - ${box[2].toFixed(1)}, ${box[3].toFixed(1)} - w.y));
        diffuseColor.a = uK * smoothstep(0.0, 26.0, edge + (a - 0.5) * 22.0);`);
  };
  m.customProgramCacheKey = () => 'bsp-turf'; return m;
}
// fine: the landscape's fine-ground meshes
export function turf(fine, ground) {
  const G = new Group(), m = turfMat(ground); G.name = 'palace-turf';
  for (const f of fine) { const t = new Mesh(f.geometry, m); t.receiveShadow = true; t.renderOrder = 1; t.userData.noCollide = true; G.add(t); }
  G.userData.near = (cam) => { const d = Math.hypot(cam.position.x - (PALACE.x + ANAHITA.x) / 2, cam.position.z - (PALACE.z + ANAHITA.z) / 2), k = Math.min(1, Math.max(0, (330 - d) / 130)); m.userData.k.value = k; G.visible = k > 0.001; };
  return G;
}
export function build(ctx = {}) { return new Mesh(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), ctx.ground ? turfMat(ctx.ground, [-40, 40, -40, 40]) : ctx.mat); }

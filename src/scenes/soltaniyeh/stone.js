// The site's stone: the pale dressed limestone of the citadel wall and the rough field stone of the rubble walls. One
// weathering shader in the scene's own metres (sun-bleached top, pits, lichen, grime at the foot, each block its tone).
import { MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry } from 'three';
import { fbm, noise2 } from '../../tex.js';
import { shared } from './shared.js';

export const meta = {
  id: 'soltaniyeh/stone', name: { fa: 'سنگ ارگ', en: 'Citadel stone' }, kind: 'material', place: 'soltaniyeh', made: 'code',
  sources: ['places/soltaniyeh/NOTES.md'],
};
export function build(ctx, { color = 0xc9a978, flatShading = false } = {}) {
  const S = shared(ctx), key = 'stone' + color + flatShading; if (S.mat[key]) return S.mat[key];
  const m = S.mat[key] = new MeshStandardMaterial({ color, roughness: 0.95, vertexColors: true, flatShading });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNoise = S.U.uNoise;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSp; varying vec3 vSn;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.0); vec3 qn = objectNormal;\n#ifdef USE_INSTANCING\n q = instanceMatrix * q; qn = mat3(instanceMatrix) * qn;\n#endif\n q = modelMatrix * q; vSp = q.xyz; vSn = normalize(mat3(modelMatrix) * qn); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vSp; varying vec3 vSn;\nfloat stoneH(vec2 q) { return texture2D(uNoise, q * 0.9).g * 0.55 + texture2D(uNoise, q * 3.1).b * 0.3 + texture2D(uNoise, q * 7.0).a * 0.15; }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 sq = abs(vSn.y) > 0.65 ? vSp.xz : vec2(abs(vSn.x) > abs(vSn.z) ? vSp.z : vSp.x, vSp.y); vec4 a = texture2D(uNoise, sq * 0.23), b = texture2D(uNoise, sq * 1.7), c = texture2D(uNoise, sq * 6.0);
        diffuseColor.rgb *= (0.86 + 0.28 * a.g) * (0.92 + 0.16 * b.r) * (0.88 + 0.24 * c.a);
        diffuseColor.rgb *= 1.0 - 0.34 * smoothstep(0.62, 0.8, c.a * 0.6 + c.g * 0.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.70, 0.66, 0.60), smoothstep(0.5, 0.68, texture2D(uNoise, vec2(sq.x * 0.9, sq.y * 0.3)).b) * 0.25 * (1.0 - smoothstep(0.5, 0.8, vSn.y)));
        diffuseColor.rgb *= mix(vec3(1.0), vec3(1.10, 1.07, 1.0), smoothstep(0.5, 0.9, vSn.y));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = 0.012, h0 = stoneH(sq), hx = stoneH(sq + vec2(e, 0.0)) - h0, hy = stoneH(sq + vec2(0.0, e)) - h0, fd = clamp(1.0 - length(vViewPosition) / 60.0, 0.0, 1.0);
          vec3 T = abs(vSn.y) > 0.65 ? vec3(1.0, 0.0, 0.0) : normalize(abs(vSn.x) > abs(vSn.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)), B = abs(vSn.y) > 0.65 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
          normal = normalize(normal - mat3(viewMatrix) * (T * hx + B * hy) * 1.3 * fd); }`);
  };
  return m;
}
// put one tone on a geometry
export function tone(g, k, warm = 0) { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = k * (1 + warm); c[i * 3 + 1] = k; c[i * 3 + 2] = k * (1 - warm); } g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; }
export const bare = (g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'color'].includes(k)) h.deleteAttribute(k); return h; };
// a rounded, lumpy field stone of about the given half sizes (smooth shaded: normals from the shared vertices)
const NR = noise2(78, 8), KEEP = new Map();
// (light ones, detail 1, come from 24 shapes made once)
export function boulder(sx, sy, sz, ph, detail = 2) {
  if (detail > 1) return lump(sx, sy, sz, ph, detail);
  const k = Math.floor(ph * 7.3) % 24; if (!KEEP.has(k)) KEEP.set(k, lump(1, 0.7, 0.9, k * 3.7, 1).toNonIndexed());
  return KEEP.get(k).clone().scale(sx, sy / 0.7, sz / 0.9);
}
function lump(sx, sy, sz, ph, detail) {
  const g0 = new IcosahedronGeometry(1, detail), p = g0.attributes.position, map = new Map(), pos = [], idx = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    if (!map.has(key)) { map.set(key, pos.length / 3); const e = 0.72 + 0.6 * fbm(NR, x * 1.1 + ph, y * 1.1 + z * 0.9 + ph * 1.7, 3) + (detail > 2 ? 0.5 * (fbm(NR, x * 3.1 + ph, y * 3.1 + z * 2.3 + ph, 3) - 0.5) : 0), q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.8); pos.push(q(x) * sx * e, q(y) * sy * e, q(z) * sz * e); }
    idx.push(map.get(key));
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

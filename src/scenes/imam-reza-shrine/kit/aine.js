// Mirror work (aine-kari) of the shrine's halls: triangles of mirror glass set in plaster, each at its own tilt, that
// break the lamps into glints which shift as one walks. The pieces grow with distance (always a few pixels wide), so a
// far wall still sparkles instead of going grey. An optional painted sheet lays gilt ribs and lapis stars over the glass
// (its alpha: 1 painted, 0 mirror).
import { CanvasTexture, DoubleSide, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { shrineShared } from '../../../lib/shrine/context.js';
import { NEAR } from './chandelier.js';
export const meta = {
  id: 'imam-reza-shrine/mirror-work', name: { fa: 'آینه‌کاری رواق‌ها', en: 'Mirror work of the halls' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#materials'],
};
// the painted layer: `W` metres square; kind 'wall' (a net of plaster lines; the lapis flowers stand only in the arches' corners, hall.js, as in photo cei1) or 'vault' (gilt star ribs)
export function sheet(kind) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const a = c.getContext('2d'), k = N / 4;
  const star = (x, y, R, q, n, col, w) => { a.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i * Math.PI / n, r = i % 2 ? R * q : R; a.lineTo((x + Math.cos(t) * r) * k, (y + Math.sin(t) * r) * k); } a.closePath(); if (w) { a.strokeStyle = col; a.lineWidth = w; a.stroke(); } else { a.fillStyle = col; a.fill(); } };
  const flower = (x, y, r, col) => { for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; a.fillStyle = col; a.beginPath(); a.ellipse((x + Math.cos(t) * r * 0.6) * k, (y + Math.sin(t) * r * 0.6) * k, r * 0.4 * k, r * 0.2 * k, t, 0, 7); a.fill(); } a.fillStyle = '#d8b25c'; a.beginPath(); a.arc(x * k, y * k, r * 0.22 * k, 0, 7); a.fill(); };
  const S = kind === 'vault' ? 2 : 1;
  for (let i = 0; i <= 4 / S; i++) for (let j = 0; j <= 4 / S; j++) { const x = i * S, y = j * S; star(x, y, S * 0.5, 0.765, 8, kind === 'vault' ? '#c9a14e' : '#b9b6a8', kind === 'vault' ? 9 : 4); star(x + S / 2, y + S / 2, S * 0.208, 0.6, 4, kind === 'vault' ? '#c9a14e' : '#b9b6a8', 3); }
  if (kind === 'vault') for (const [x, y] of [[0, 0], [4, 0], [0, 4], [4, 4], [2, 2]]) { star(x, y, 0.42, 0.72, 8, '#1d3478'); flower(x, y, 0.24, '#7fa9d8'); star(x, y, 0.42, 0.72, 8, '#d9b264', 7); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.repeat.set(1, 1); return t;
}
export function aine(S, kind) {
  const m = new MeshStandardMaterial({ color: '#eef1f4', metalness: 1, roughness: 0.34, envMap: S.env.room, envMapIntensity: 1.35, side: DoubleSide, map: sheet(kind) });
  m.onBeforeCompile = (sh) => { sh.uniforms.uNear = NEAR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 q = vec4(position, 1.0); mat3 r = mat3(modelMatrix);
      #ifdef USE_INSTANCING
      q = instanceMatrix * q; r = r * mat3(instanceMatrix);
      #endif
      vWp = (modelMatrix * q).xyz; vWn = r * normal; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn; uniform vec3 uNear[6]; vec3 fac, lean; float paint, edge, glint, sheen; float vFar() { return smoothstep(5.0, 22.0, distance(vWp, cameraPosition)); }')
      .replace('#include <map_fragment>', `
        { vec4 t = texture2D(map, vMapUv); paint = smoothstep(0.3, 0.6, t.a);
          vec3 aw = abs(normalize(vWn)); vec2 p = aw.x > aw.y && aw.x > aw.z ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy);
          float d = distance(vWp, cameraPosition), sz = 0.06 * exp2(max(0.0, ceil(log2(d / 11.0))));
          vec2 g = vec2(p.x - p.y * 0.577, p.y * 1.1547) / sz, id = floor(g), f = fract(g); float up = step(1.0, f.x + f.y); vec3 key = vec3(id, up + sz * 7.0);
          fac = fract(sin(vec3(dot(key, vec3(12.99, 78.23, 37.7)), dot(key, vec3(39.35, 11.13, 83.1)), dot(key, vec3(73.1, 27.9, 51.7)))) * 43758.55);
          vec3 b = up > 0.5 ? vec3(1.0 - f.x, 1.0 - f.y, f.x + f.y - 1.0) : vec3(f, 1.0 - f.x - f.y); edge = 1.0 - smoothstep(0.03, 0.10, min(b.x, min(b.y, b.z)));
          // regular three-sided pyramids: each triangle is cut in three from its middle and every cut leans its own way
          float bi = b.x < b.y ? (b.x < b.z ? 0.0 : 2.0) : (b.y < b.z ? 1.0 : 2.0), an = bi * 2.0944 + up * 3.1416 + (fac.x - 0.5) * 0.12; lean = vec3(cos(an), sin(an), 0.0) * (0.6 + 0.12 * fac.y); lean = aw.x > aw.y && aw.x > aw.z ? lean.zyx : (aw.y > aw.z ? lean.xzy : lean);
          fac = fract(fac + bi * vec3(0.37, 0.61, 0.23)); vec3 v = normalize(cameraPosition - vWp); vec3 Nw = normalize(vWn); if (dot(Nw, v) < 0.0) Nw = -Nw;
          // the plaster under the glass is laid in broad facets, each a little out of true: whole planes catch a lamp or fall dark (cei1, cei2)
          vec2 G2 = vec2(p.x + p.y, p.x - p.y) / 1.5, I2 = floor(G2); vec3 big = fract(sin(vec3(dot(I2, vec2(12.99, 78.23)), dot(I2, vec2(39.35, 11.13)), dot(I2, vec2(73.1, 27.9)))) * 43758.55); Nw = normalize(Nw + (big - 0.5) * 0.3); float far = smoothstep(6.0, 28.0, d); vec3 rv = reflect(-v, Nw); float hot = 0.0;
          for (int i = 0; i < 6; i++) { vec3 L = uNear[i] - vWp; float dl = length(L); L /= dl; hot += (0.75 * pow(max(dot(rv, L), 0.0), 6.0) + 0.5 * max(dot(Nw, L), 0.0) / (1.0 + 0.12 * dl * dl) * 6.0) / (1.0 + 0.012 * dl * dl); } hot = min(hot, 1.6); sheen = hot * hot;   // round the lamps the glass goes silvery (cei1)
          glint = smoothstep(0.965 - 0.2 * hot, 1.0, fract(fac.x * 11.0 + dot(v, (fac - 0.5) * 9.0))) * mix(1.0, 0.12 + 0.9 * smoothstep(0.4, 1.0, hot), far);
          diffuseColor.rgb *= vec3(0.98, 0.98, 0.93) * mix(0.07 + 0.34 * fac.z * fac.z, 0.23, far * 0.8) * (0.78 + 0.36 * big.y) * (0.5 + 1.35 * hot); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.34, 0.31), edge * 0.18); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb / max(t.a, 0.01), paint); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(roughness, 0.62, vFar()), 0.55, max(paint, edge * 0.5));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * (1.0 - max(paint * 0.8, edge * 0.5));')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 pv = mat3(viewMatrix) * (lean * mix(0.62, 0.3, vFar()) * (1.0 - paint)); normal = normalize(normal + pv - dot(pv, normal) * normal); }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += (1.0 - paint) * vec3(1.0, 0.9, 0.72) * (glint * (1.3 + 3.2 * step(0.72, fac.y)) + 0.2 * min(sheen, 0.55) * (0.3 + fac.y)) + diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * (0.05 + 0.26 * paint);`);
  };
  m.customProgramCacheKey = () => 'irs-aine'; return m;
}
export function build(ctx) { return aine(shrineShared(ctx), 'wall'); }

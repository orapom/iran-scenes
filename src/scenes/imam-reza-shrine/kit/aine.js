// Mirror work (aine-kari) of the shrine's halls: small pyramids of mirror glass in ordered rows, that break the lamps
// into glints which shift as one walks (photos cei1, cei2). An optional painted sheet lays gilt ribs and lapis stars over
// the glass (its alpha: 1 painted, 0 mirror).
import { CanvasTexture, DoubleSide, LinearMipmapLinearFilter, RepeatWrapping, ShaderMaterial, SRGBColorSpace } from 'three';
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
// Everything the glass shows is worked out here, not taken from the scene's lights: each pane mirrors a simple hall (red
// carpets below, dim walls, a paler vault) and its ten nearest chandeliers. Every pane leans its own small way, so a
// lamp's reflection breaks up into a cluster of glints round the spot where a flat mirror would show it (cei1, cei2).
export function aine(S, kind) {
  const m = new ShaderMaterial({ uniforms: { map: { value: sheet(kind) }, uNear: NEAR }, side: DoubleSide,
    vertexShader: `varying vec3 vWp, vWn; varying vec2 vU; void main() { vec4 q = vec4(position, 1.0); vec3 n = normal;
      #ifdef USE_INSTANCING
      q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
      #endif
      vU = uv; vWp = (modelMatrix * q).xyz; vWn = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uNear[${NEAR.value.length}]; varying vec3 vWp, vWn; varying vec2 vU;
      vec3 h3(vec3 k) { return fract(sin(vec3(dot(k, vec3(12.99, 78.23, 37.7)), dot(k, vec3(39.35, 11.13, 83.1)), dot(k, vec3(73.1, 27.9, 51.7)))) * 43758.55); }
      void main() {
        vec4 t = texture2D(map, vU); float paint = smoothstep(0.3, 0.6, t.a), d = distance(vWp, cameraPosition), far = smoothstep(6.0, 40.0, d);
        vec3 v = (cameraPosition - vWp) / d, N = normalize(vWn); if (dot(N, v) < 0.0) N = -N;
        vec3 aw = abs(N), T, B; vec2 p; if (aw.x > aw.y && aw.x > aw.z) { p = vWp.zy; T = vec3(0, 0, 1); B = vec3(0, 1, 0); } else if (aw.y > aw.z) { p = vWp.xz; T = vec3(1, 0, 0); B = vec3(0, 0, 1); } else { p = vWp.xy; T = vec3(1, 0, 0); B = vec3(0, 1, 0); }
        // square pyramids 7.5 cm wide set cornerwise; the panes double in size with distance, so each keeps a few pixels
        float sz = 0.075 * exp2(max(0.0, ceil(log2(d / 13.0)))); vec2 g = vec2(p.x + p.y, p.x - p.y) * 0.7071 / sz, id = floor(g), f = fract(g) - 0.5, s = abs(f.x) > abs(f.y) ? vec2(sign(f.x), 0.0) : vec2(0.0, sign(f.y));
        vec3 rnd = h3(vec3(id, s.x + 3.0 * s.y + sz * 7.0)); vec2 lean = vec2(s.x + s.y, s.x - s.y) * 0.7071 * mix(0.5, 0.2, far) + (rnd.xy - 0.5) * mix(0.3, 0.36, far);
        vec3 n = normalize(N + T * lean.x + B * lean.y), r = reflect(-v, n);
        vec3 c = mix(vec3(0.050, 0.038, 0.030), vec3(0.046, 0.052, 0.042), smoothstep(-0.5, 0.05, r.y)); c = mix(c, vec3(0.135, 0.135, 0.115), smoothstep(0.1, 0.95, r.y)); c *= 0.5 + 1.0 * rnd.z;
        float lit = 0.0; for (int i = 0; i < ${NEAR.value.length}; i++) { vec3 L = uNear[i] - vWp; float q = dot(L, L); L *= inversesqrt(q); float e = max(dot(r, L), 0.0); lit += pow(e, 220.0) * 14.0 / (1.0 + 0.005 * q) + pow(e, 12.0) * 0.22 / (1.0 + 0.010 * q) + max(dot(N, L), 0.0) * 0.16 * rnd.z / (1.0 + 0.03 * q); }
        c += vec3(1.0, 0.94, 0.78) * lit;
        float e = max(abs(f.x), abs(f.y)); c *= 1.0 - 0.6 * smoothstep(0.46, 0.49, e) * (1.0 - far);
        vec3 pt = t.rgb / max(t.a, 0.01) * vec3(0.6, 0.56, 0.48) * (0.7 + 0.6 * min(lit, 1.0)); gl_FragColor = vec4(mix(c, pt, paint), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  return m;
}
export function build(ctx) { return aine(shrineShared(ctx), 'wall'); }

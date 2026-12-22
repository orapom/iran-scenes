// The brick vaults of the side rooms of the Nasir al-Mulk Mosque (the east portico and hall, the entrance bay; r24, r25,
// p02): over each square bay a shallow sail dome on four plain brick arches, coursed buff brick with black and turquoise
// glazed bricks, above a net of star-tiled lozenges between brick ribs (the pattern of the west hall's side aisles).
import { Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from './light.js';
import { domeBrickTexture, netTexture } from './tex/vaults.js';

export const meta = {
  id: 'nasir-al-mulk/bay-vault', name: { fa: 'طاق آجری دهانه', en: 'Brick bay vault' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.5, d: 3.5, h: 2.3 }, sources: ['SOURCES.md r24 r25 p02', 'NOTES.md#east-wing'], budget: { tris: 800, textures: '2 canvases 1024 (shared)' },
};
let mat = null;
function material() {
  return mat ||= glassPatch(new MeshStandardMaterial({ map: domeBrickTexture(), roughness: 0.7 }), lightUniforms(), {
    key: 'bayvault2', out: true, sky: 0.5, uniforms: { tNet: { value: netTexture() } }, decl: 'uniform sampler2D tNet;',
    // the uv carries the place on the dome: its horizontal direction, as long as the angle down from the crown
    map: `vec2 dq = vMapUv; float lon = atan(dq.y, dq.x), ph = 1.5707963 - length(dq);
      float merc = log(tan(clamp(ph, 0.0, 1.5) * 0.5 + 0.7853982)), n = 32.0 / 6.2831853, uu = lon * n, vv = (1.12 - merc) * n * 0.86, zig = abs(fract(uu) - 0.5);
      vec3 bc;
      if (vv > zig) { vec2 cell = vec2(uu + vv, uu - vv), f = fract(cell); vec2 id = floor(cell), s4 = vec2(0.25, 0.5); float kind = mod(id.x, 2.0) + 2.0 * mod(id.y, 2.0); bc = textureGrad(tNet, vec2((f.x + kind) * 0.25, f.y * 0.5), dFdx(cell) * s4, dFdy(cell) * s4).rgb * (0.86 + 0.24 * fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5)); }
      else { float rr = (1.5707963 - ph) / 0.6236 * 0.47; bc = texture2D(map, vec2(cos(lon), sin(lon)) * min(rr, 0.7) + 0.5).rgb; if (zig - vv < 0.06) bc = vec3(0.07, 0.07, 0.09); }
      diffuseColor.rgb = diffuse * bc;` });
}
// at: [[x, z], ...] the bays' middles (world); su, sv their clear spans; spring, crown heights
export function build(ctx = {}, { at = [[0, 0]], su = 3.5, sv = 3.5, spring = 2.8, crown = 5.0 } = {}) {
  const N = 14, R = Math.hypot(su, sv) / 2 + 0.01, z0 = spring - 0.1, k = (crown - z0) / R, list = [];
  for (const [cx, cz] of at) {
    const p = [], c = [], idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const x = (i / N - 0.5) * su, z = (j / N - 0.5) * sv, h = Math.sqrt(Math.max(0, R * R - x * x - z * z)), r = Math.hypot(x, z) || 1e-4;
      p.push(cx + x, z0 + k * h, cz + z); const t = Math.PI / 2 - Math.atan2(h, r); c.push(x / r * t, z / r * t);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(c, 2)); g.setIndex(idx); g.computeVertexNormals();
    list.push(g);
  }
  const m = new Mesh(mergeGeometries(list), material()); m.name = 'bay-vaults'; m.receiveShadow = true; return m;
}

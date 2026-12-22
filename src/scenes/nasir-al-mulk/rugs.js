// The prayer hall's rugs (Nasir al-Mulk; r01, r04, r07, r08, r11, r15): one in each bay of each aisle, laid a little
// unevenly and overlapping at the edges, seven designs, each rug with its own dye, wear and slightly waved outline; red
// runners along the two rows of columns, the rugs lapping over their edges and over each other's ends (r07, r11); the blue
// floor tiles show along the walls.
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, Color } from 'three';
import { glassPatch, lightUniforms } from './light.js';
import { rugTextures, runnerTexture } from './tex.js';
import { HALL, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/rugs', name: { fa: 'فرش‌های شبستان', en: 'Prayer hall rugs' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.95, d: 2.9, h: 0.012 }, sources: ['SOURCES.md r01 r04 r07 r08 r11 r15'], budget: { tris: 4200, textures: '7 canvases 896x1344 + runner' },
};
const PILE = `#include <map_fragment>
  { // the knots: a fine grain that fades out where a pixel covers many knots; a sheen across the pile
    vec2 kq = vWp.xz * 320.0; float fw = clamp(length(fwidth(kq)) * 0.5, 0.0, 1.0), n = fract(sin(dot(floor(kq), vec2(12.9898, 78.233))) * 43758.5453);
    diffuseColor.rgb *= mix(0.86 + 0.24 * n, 1.0, fw) * uTint;
    vec2 br = vWp.xz * vec2(1.7, 2.3); float bn = sin(br.x * 1.9 + sin(br.y * 2.1) * 1.3) * sin(br.y * 1.7 + sin(br.x * 1.3) * 1.6);   // the pile lies this way and that
    diffuseColor.rgb *= 1.0 + 0.07 * bn + 0.05 * sin(vWp.x * 780.0) * (1.0 - smoothstep(0.2, 1.2, fwidth(vWp.x * 780.0)));
    // wear, each rug its own share: paths where the pile is trodden thin and pale, the dye faded unevenly
    float wr = smoothstep(0.35, 1.5, 1.0 + sin(vWp.x * 1.3 + 2.0 * sin(vWp.z * 0.9)) * 0.5 + sin(vWp.z * 2.7 + 1.7 * sin(vWp.x * 1.9)) * 0.5) * uWear; float lum = dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(1.18, 1.02, 0.88) + 0.012, 0.32 * wr);
    diffuseColor.rgb *= 0.9 + 0.16 * (1.0 - abs(normalize(cameraPosition - vWp).y)); }`;
const rnd = (k) => { const v = Math.sin(k * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

// a rug lying flat, its edges a little waved (len along x, wid along z)
function sheet(wid, len, seed) {
  const g = new PlaneGeometry(wid, len, 8, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setX(i, x + 0.018 * Math.sin(y * 2.3 + seed) * (Math.abs(x) / wid * 2)); p.setY(i, y + 0.022 * Math.sin(x * 2.9 + seed * 1.7) * (Math.abs(y) / len * 2)); }
  return g;
}
export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'rugs';
  const maps = rugTextures(), W = HALL.WALL_Y, R = HALL.ROWS;
  const mk = (map, wear, tint, key) => glassPatch(new MeshStandardMaterial({ map, roughness: 0.95 }), U, { key, out: false, uniforms: { uTint: { value: tint }, uWear: { value: wear } }, decl: 'uniform vec3 uTint; uniform float uWear;', map: PILE });
  // aisle by aisle: [middle z, width across, the designs down it]
  const aisles = [[-(W + R) / 2 + 0.03, 3.05, [1, 0, 2, 5, 0, 4, 6]], [0, 3.42, [2, 0, 3, 0, 5, 1, 4]], [(W + R) / 2 + 0.02, 3.1, [4, 6, 1, 2, 0, 3, 5]]];
  aisles.forEach(([zc, wid, order], j) => bayX.forEach((x, i) => {
    const s = j * 7 + i + 1, a = rnd(s), b = rnd(s + 40), d = rnd(s + 80), len = 4.22 + a * 0.26;
    const m = new Mesh(sheet(wid - b * 0.16, len, s), mk(maps[order[i]], 0.2 + 0.8 * rnd(s + 120), new Color(0.94 + 0.12 * a, 0.9 + 0.12 * b, 0.9 + 0.12 * d).multiplyScalar(0.94 + 0.1 * d), 'rug'));
    m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + (s % 2 ? Math.PI : 0) + (a - 0.5) * 0.035);
    m.position.set(x + (b - 0.5) * 0.12, 0.012 + 0.0035 * (s % 3) + 0.001 * j, zc + (d - 0.5) * 0.09); m.receiveShadow = true; m.name = 'rug-' + s; g.add(m);
  }));
  const runT = runnerTexture(), L = 2 * HALL.END_X - 0.5; runT.repeat.set(1, L / 1.05);
  const runM = mk(runT, 0.4, new Color(1, 1, 1), 'rug');
  for (const z of [-R, R]) { const r = new Mesh(new PlaneGeometry(1.05, L), runM); r.rotation.set(-Math.PI / 2, 0, Math.PI / 2); r.position.set(0, 0.009, z); r.receiveShadow = true; r.name = 'runner'; g.add(r); }
  g.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });
  return g;
}

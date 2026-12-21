// The prayer hall's rugs (Nasir al-Mulk): one in each bay of each aisle, nearly wall to wall (r07, r11), the tile
// showing only in thin strips; five hand-knotted designs, turned and mixed, each rug a little different in size, place,
// dye and wear (r01, r08, r11, r15); a runner along each row of columns. The pile: a fine knot grain, a sheen that
// changes with the angle of view, and a soft raised edge.
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, Color } from 'three';
import { glassPatch, lightUniforms } from './light.js';
import { rugTextures, runnerTexture } from './tex.js';
import { HALL, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/rugs', name: { fa: 'فرش‌های شبستان', en: 'Prayer hall rugs' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.5, d: 3.4, h: 0.012 }, sources: ['SOURCES.md r01 r07 r08 r11 r15'], budget: { tris: 60, textures: '5 canvases 512x768 + runner' },
};

const PILE = `#include <map_fragment>
  { // the knots: a fine grain (about 3 mm) that fades out where a pixel covers many knots; a sheen across the pile
    vec2 kq = vWp.xz * 320.0; float fw = clamp(length(fwidth(kq)) * 0.5, 0.0, 1.0);
    float n = fract(sin(dot(floor(kq), vec2(12.9898, 78.233))) * 43758.5453);
    diffuseColor.rgb *= mix(0.86 + 0.24 * n, 1.0, fw) * uTint;
    vec3 vd = normalize(cameraPosition - vWp);
    diffuseColor.rgb *= 0.9 + 0.16 * (1.0 - abs(vd.y)); }`;

export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'rugs';
  const rugs = rugTextures();
  const aisleZ = [[-HALL.WALL_Y + 0.08, -HALL.ROWS - 0.38], [-HALL.ROWS + 0.38, HALL.ROWS - 0.38], [HALL.ROWS + 0.38, HALL.WALL_Y - 0.08]];
  bayX.forEach((x, i) => aisleZ.forEach(([z0, z1], j) => {
    const n = i * 3 + j, h = (Math.sin(n * 12.9898) * 43758.5453) % 1, h2 = (Math.sin(n * 78.233) * 12345.678) % 1;
    const k = (i * 2 + j * 3 + (i * j) % 3) % rugs.length, len = HALL.PITCH - 0.1 - Math.abs(h) * 0.22, wid = z1 - z0 - Math.abs(h2) * 0.18;
    // each rug's dye and fading: redder or browner, brighter or worn
    const tint = new Color(1 + h * 0.08, 1 - Math.abs(h2) * 0.1, 1 - Math.abs(h) * 0.12).multiplyScalar(0.92 + h2 * 0.1);
    const mat = glassPatch(new MeshStandardMaterial({ map: rugs[k], roughness: 0.95 }), U, { key: 'rug' + k, out: false, uniforms: { uTint: { value: tint } }, decl: 'uniform vec3 uTint;', map: PILE });
    const r = new Mesh(new PlaneGeometry(wid, len), mat);
    r.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + (((i + j) % 2) ? Math.PI : 0) + h * 0.012);
    r.position.set(x + h2 * 0.06, 0.012, (z0 + z1) / 2 + h * 0.05); r.receiveShadow = true; g.add(r);
  }));
  const runT = runnerTexture(); runT.repeat.set(1, (2 * HALL.END_X - 0.6) / 0.8);
  const runMat = glassPatch(new MeshStandardMaterial({ map: runT, roughness: 0.95 }), U, { key: 'runner', out: false, uniforms: { uTint: { value: new Color(1, 1, 1) } }, decl: 'uniform vec3 uTint;', map: PILE });
  for (const z of [-HALL.ROWS, HALL.ROWS]) {
    const r = new Mesh(new PlaneGeometry(0.8, 2 * HALL.END_X - 0.6), runMat);
    r.rotation.set(-Math.PI / 2, 0, Math.PI / 2); r.position.set(0, 0.008, z); r.receiveShadow = true; g.add(r);
  }
  g.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });
  return g;
}

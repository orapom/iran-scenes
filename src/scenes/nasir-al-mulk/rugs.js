// The prayer hall's rugs (Nasir al-Mulk; r01, r02, r04, r07, r08, r11, r15): one in each bay of each aisle, seven designs, each rug
// with its own dye, wear and size, its edges straight, laid by hand: none quite square to the hall, some lapping over the next, some
// with a hand's breadth of turquoise tile between; along both rows a narrow runner from each column to the next, its ends short of the
// columns, so the tiles show round every foot (r02, r15). Each has its thickness, and a soft shadow at its edge and round the columns.
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshBasicMaterial, MeshStandardMaterial, Color, Matrix4, Euler, Vector3 } from 'three';
import { glassPatch, lightUniforms } from './light.js';
import { rugTextures, runnerTexture } from './tex.js';
import { HALL, bayX, colX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/rugs', name: { fa: 'فرش‌های شبستان', en: 'Prayer hall rugs' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.95, d: 2.9, h: 0.013 }, sources: ['SOURCES.md r01 r02 r04 r07 r08 r11 r15'], budget: { tris: 16000, textures: '7 canvases 1216x1824 + runner' },
};
const PILE = `#include <map_fragment>
  { // the knots: a fine grain that fades out where a pixel covers many knots; a sheen across the pile
    vec2 kq = vWp.xz * 320.0; float fw = clamp(length(fwidth(kq)) * 0.5, 0.0, 1.0), n = fract(sin(dot(floor(kq), vec2(12.9898, 78.233))) * 43758.5453);
    diffuseColor.rgb *= mix(0.74 + 0.42 * n, 1.0, fw) * uTint;
    vec2 br = vWp.xz * vec2(1.7, 2.3); float bn = sin(br.x * 1.9 + sin(br.y * 2.1) * 1.3) * sin(br.y * 1.7 + sin(br.x * 1.3) * 1.6);   // the pile lies this way and that
    diffuseColor.rgb *= 1.0 + 0.1 * bn + 0.05 * sin(vWp.x * 780.0) * (1.0 - smoothstep(0.2, 1.2, fwidth(vWp.x * 780.0)));
    // wear, each rug its own share: paths where the pile is trodden thin and pale, the dye faded unevenly
    float wr = smoothstep(0.35, 1.5, 1.0 + sin(vWp.x * 1.3 + 2.0 * sin(vWp.z * 0.9)) * 0.5 + sin(vWp.z * 2.7 + 1.7 * sin(vWp.x * 1.9)) * 0.5) * uWear; float lum = dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(1.18, 1.02, 0.88) + 0.012, 0.12 + 0.36 * wr);
    diffuseColor.rgb *= 0.9 + 0.16 * (1.0 - abs(normalize(cameraPosition - vWp).y)); }`;
const rnd = (k) => { const v = Math.sin(k * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

// a rug: wid across, len along (x, z), its top THICK over its underside, edges all but straight, sides folded down; `edge`: its outline
const THICK = 0.013;
function sheet(wid, len, seed) {
  const nx = 8, nz = 12, P = [], U = [], I = [], id = (i, j) => j * (nx + 1) + i, pt = (i, j) => { const u = i / nx - 0.5, v = j / nz - 0.5, x = u * wid, z = v * len; return [x + 0.004 * Math.sin(z * 1.6 + seed) * Math.abs(u) * 2, z + 0.005 * Math.sin(x * 1.9 + seed * 1.7) * Math.abs(v) * 2]; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const [x, z] = pt(i, j); P.push(x, THICK, z); U.push(i / nx, 1 - j / nz); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) I.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
  const edge = []; for (let i = 0; i < nx; i++) edge.push([i, 0]); for (let j = 0; j < nz; j++) edge.push([nx, j]); for (let i = nx; i > 0; i--) edge.push([i, nz]); for (let j = nz; j > 0; j--) edge.push([0, j]);
  edge.forEach(([i, j], k) => { const [i2, j2] = edge[(k + 1) % edge.length], [x, z] = pt(i, j), [x2, z2] = pt(i2, j2), b = P.length / 3; P.push(x, THICK, z, x2, THICK, z2, x * 1.0015, 0, z * 1.0015, x2 * 1.0015, 0, z2 * 1.0015); const a = [i / nx, 1 - j / nz], c = [i2 / nx, 1 - j2 / nz]; U.push(...a, ...c, ...a, ...c); I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); });
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeVertexNormals();
  g.userData.edge = edge.map(([i, j]) => pt(i, j)); return g;
}
export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'rugs';
  const maps = rugTextures(), W = HALL.WALL_Y, R = HALL.ROWS;
  const mk = (map, wear, tint, key) => glassPatch(new MeshStandardMaterial({ map, roughness: 0.95 }), U, { key, out: false, uniforms: { uTint: { value: tint }, uWear: { value: wear } }, decl: 'uniform vec3 uTint; uniform float uWear;', map: PILE });
  // the soft shadow along every edge: a strip from the edge outward, dark to nothing
  const SP = [], SC = [], strip = (pts, off, y, k) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = off[i], b = off[(i + 1) % pts.length]; SP.push(p[0], y, p[1], a[0], y, a[1], q[0], y, q[1], q[0], y, q[1], a[0], y, a[1], b[0], y, b[1]); for (const v of [k, 0, k, k, 0, 0]) SC.push(0.02, 0.012, 0.012, v); });
  const lay = (wid, len, seed, mat, x, y, z, rot, name) => {
    const geo = sheet(wid, len, seed), m = new Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = rot; m.receiveShadow = true; m.name = name; g.add(m);
    const M = new Matrix4().makeRotationFromEuler(new Euler(0, rot, 0)).setPosition(x, 0, z), v = new Vector3(), to = (p, k) => { v.set(p[0] + Math.sign(p[0]) * k * (Math.abs(p[0]) > wid * 0.47 ? 1 : 0), 0, p[1] + Math.sign(p[1]) * k * (Math.abs(p[1]) > len * 0.47 ? 1 : 0)).applyMatrix4(M); return [v.x, v.z]; };
    strip(geo.userData.edge.map((p) => to(p, 0)), geo.userData.edge.map((p) => to(p, 0.045)), y + 0.002, 0.62);
  };
  // aisle by aisle: [middle z, width across, the designs down it]
  const aisles = [[-(W + R) / 2 - 0.12, 2.94, [1, 0, 2, 5, 0, 4, 6]], [0, 3.06, [2, 0, 3, 0, 5, 1, 4]], [(W + R) / 2 + 0.14, 3.0, [4, 6, 1, 2, 0, 3, 5]]];
  aisles.forEach(([zc, wid, order], j) => bayX.forEach((x, i) => {
    const s = j * 7 + i + 1, a = rnd(s), b = rnd(s + 40), d = rnd(s + 80), len = 3.78 + a * 0.5;
    lay(wid - b * 0.2, len, s, mk(maps[order[i]], 0.15 + 0.5 * rnd(s + 120), new Color(0.94 + 0.12 * a, 0.9 + 0.12 * b, 0.9 + 0.12 * d).multiplyScalar(0.9 + 0.2 * d), 'rug'),
      x + (b - 0.5) * 0.16, 0.004 + 0.007 * (s % 3), zc + (d - 0.5) * 0.1, Math.PI / 2 + (s % 2 ? Math.PI : 0) + (a - 0.5) * 0.06, 'rug-' + s);
  }));
  const runT = runnerTexture(), runM = [0, 1, 2].map((k) => mk(runT, 0.3 + 0.3 * k, new Color([1, 0.92, 1.06][k], [1, 0.86, 1][k], [1, 0.9, 0.95][k]), 'rug')), stops = [-HALL.END_X - 0.25, ...colX, HALL.END_X + 0.25];
  for (const [zi, z] of [-R, R].entries()) for (let i = 0; i + 1 < stops.length; i++) { const s = zi * 9 + i + 60, a = rnd(s), b = rnd(s + 5); lay(0.96, Math.min(3.05, stops[i + 1] - stops[i] - 0.98) - 0.1 * a, s, runM[(i + zi) % 3], (stops[i] + stops[i + 1]) / 2 + (a - 0.5) * 0.22, 0.026, z + (b - 0.5) * 0.1, Math.PI / 2 + (b - 0.5) * 0.05, 'runner-' + s); }
  const ring = (r) => Array.from({ length: 24 }, (_, k) => [Math.cos(-k / 24 * Math.PI * 2) * r, Math.sin(-k / 24 * Math.PI * 2) * r]);
  for (const x of colX) for (const z of [-R, R]) { const at = (p) => [p[0] + x, p[1] + z]; strip(ring(0.25).map(at), ring(0.44).map(at), 0.0065, 0.75); strip(ring(0.25).map(at), ring(0.75).map(at), 0.042, 0.3); }
  const sg = new BufferGeometry(); sg.setAttribute('position', new BufferAttribute(new Float32Array(SP), 3)); sg.setAttribute('color', new BufferAttribute(new Float32Array(SC), 4));
  const sh = new Mesh(sg, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2 })); sh.name = 'rug-shadows'; g.add(sh);
  g.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });
  return g;
}

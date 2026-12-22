// The mountains round the Lut, as they really stand on the horizon: the ranges of Kerman to the west and south-west
// (Shahdad lies at their foot) and the low far heights of the other sides. Their skyline was worked out from the
// elevation data for every half degree, out to 140 km, with the earth's curve (gen/ring.py); drawn as two rings of haze-
// blue slope that move with the eye.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Group, Color, DoubleSide } from 'three';
import { ring } from './plan-data.js';
import { simplex2 } from './noise.js';

export const meta = {
  id: 'lut-kaluts/ranges', name: { fa: 'کوه‌های دور کرمان', en: 'Distant ranges of Kerman' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  generator: 'src/scenes/lut-kaluts/gen/ring.py', size: { w: 280000, d: 280000, h: 3700 }, sources: ['places/lut-kaluts/NOTES.md#the-plan'], budget: { tris: 12000 },
};

export function makeRanges() {
  const g = new Group(), n1 = simplex2(5), layers = []; g.name = 'ranges';
  [[ring[1], 10600, 1], [ring[0], 10200, 0]].forEach(([a, R, far], q) => {
    const n = a.length, pos = [], col = [], ix = [], ROWS = 5;
    for (let i = 0; i <= n; i++) { const an = i / n * Math.PI * 2, e = a[i % n] / 100; for (let j = 0; j <= ROWS; j++) {
      const v = j / ROWS, lo = -1.2, el = (lo + (e - lo) * v) * Math.PI / 180;
      pos.push(Math.sin(an) * R, Math.tan(el) * R, -Math.cos(an) * R);
      const s = 0.5 + 0.5 * n1(i * 0.35 + v * 2, v * 3 + q * 9); col.push(v, s, 1);
    } }
    for (let i = 0; i < n; i++) for (let j = 0; j < ROWS; j++) { const b = i * (ROWS + 1) + j, c = b + ROWS + 1; ix.push(b, c, b + 1, b + 1, c, c + 1); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new Float32BufferAttribute(col, 3)); geo.setIndex(ix);
    const u = { uA: { value: new Color() }, uB: { value: new Color() } }, m = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, fog: false, depthWrite: false });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.fragmentShader = 'uniform vec3 uA, uB;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix(uB, uA, smoothstep(0.1, 1.0, vColor.r) * (0.75 + 0.25 * vColor.g));'); };
    m.customProgramCacheKey = () => 'lut-range';
    const mesh = new Mesh(geo, m); mesh.renderOrder = -6 + q; mesh.frustumCulled = false; g.add(mesh); layers.push({ u, far });
  });
  const c = new Color();
  return { group: g, update(cam) { g.position.set(cam.position.x, 0, cam.position.z); }, colors(haze, sky, night) {
    for (const { u, far } of layers) { u.uB.value.copy(haze); c.setRGB(0.20, 0.24, 0.33).lerp(new Color(0.006, 0.009, 0.018), night); u.uA.value.copy(haze).lerp(sky, 0.3).lerp(c, far ? 0.32 : 0.5); }
  } };
}
export function build() { const r = makeRanges(); r.colors(new Color('#b9c6d6'), new Color('#7fa6d8'), 0); return r.group; }

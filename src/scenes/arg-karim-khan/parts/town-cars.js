// Parked cars along the mapped streets of the town: one plain saloon without marks or writing, drawn many times in muted paints.
// One draw call, no shadow map (a dark patch under each car stands for its shade). Their places are judged, not mapped.
import { BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, MeshPhongMaterial, Quaternion, Shape, Vector3 } from 'three';
import { BEND, LINES, MAPPED, STREET_CARS, hash, inSquare, inside, roadGap } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-cars', name: { fa: 'خودروهای پارک‌شده', en: 'Parked cars' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 4.4, d: 1.7, h: 1.45 },
  sources: ['OpenStreetMap street lines (sitemap-around.js)', 'pass 2 photo 020 (white, silver, grey and dark saloons along the north street)', 'ordinary saloon size; places judged'], budget: { tris: 50000 },
};
const MAX = 110, WHEEL = 1.32, TYRE = .31;
const PAINTS = [[0xe2e1dc, .4], [0xb4b7b9, .64], [0x85888b, .82], [0x4a4d52, .92], [0x2b2e36, 1]].map(([c, upTo]) => [new Color(c), upTo]);

// the car stands on y 0, its nose to +x
function saloon() {
  const P = [], N = [], C = [], K = [], e1 = new Vector3(), e2 = new Vector3();
  const tri = (a, b, c, col, paint) => { const n = e1.subVectors(b, a).cross(e2.subVectors(c, a)).normalize(); for (const p of [a, b, c]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(col.r, col.g, col.b); K.push(paint); } };
  const quad = (pts, col, paint = 0) => { const [a, b, c, d] = pts.map((p) => new Vector3(...p)); tri(a, b, c, col, paint); tri(a, c, d, col, paint); };
  const WHITE = new Color(0xffffff), GLASS = new Color(0x2c343b), BLACK = new Color(0x1c1d1f), RIM = new Color(0x8d9092), LAMP = new Color(0xd5dadd), TAIL = new Color(0x7a1f1c), PLATE = new Color(0xcfcfc9), SHADE = new Color(0x44474b), SEAM = new Color(0x55585b);
  // body: the side outline with its wheel arches, extruded across with a soft edge, drawn in a little towards the top
  const arch = (x) => [0, 1, 2, 3, 4].map((i) => [x + Math.cos(i * Math.PI / 4) * .37, .27 + Math.sin(i * Math.PI / 4) * .41]);
  const outline = [[2.14, .25], ...arch(WHEEL), ...arch(-WHEEL), [-2.12, .29], [-2.2, .48], [-2.17, .88], [-2.06, .97], [-1.4, 1], [.8, .96], [1.6, .86], [2.04, .74], [2.17, .6], [2.2, .4]];
  const s = new Shape(); outline.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const b = new ExtrudeGeometry(s, { depth: 1.56, bevelEnabled: true, bevelThickness: .07, bevelSize: .05, bevelOffset: -.05, bevelSegments: 1, steps: 1 }).translate(0, 0, -.78), q = (b.index ? b.toNonIndexed() : b).attributes.position;
  const at = (i) => { const y = q.getY(i); return new Vector3(q.getX(i), y, q.getZ(i) * (1 - Math.max(0, y - .25) * .09)); };
  for (let i = 0; i < q.count; i += 3) {
    const t = [at(i), at(i + 1), at(i + 2)], across = Math.abs(e1.subVectors(t[1], t[0]).cross(e2.subVectors(t[2], t[0])).normalize().z) > .9;
    const well = !across && t.every((v) => Math.hypot(Math.abs(v.x) - WHEEL, v.y - .27) < .47); tri(...t, well ? BLACK : WHITE, well ? 0 : 1);   // the wheel wells are dark
  }
  // door seams
  for (const z of [-1, 1]) for (const [x0, x1] of [[.84, .72], [-.24, -.24], [-.86, -1.02]]) {
    const y0 = .32, y1 = .9, w = (y) => z * (.85 * (1 - (y - .25) * .09) + .004), X = (y) => x0 + (x1 - x0) * (y - .32) / .61;
    const p = [[X(y0) - .007, y0, w(y0)], [X(y0) + .007, y0, w(y0)], [X(y1) + .007, y1, w(y1)], [X(y1) - .007, y1, w(y1)]]; quad(z > 0 ? p : p.reverse(), SEAM);
  }
  // cabin: painted pillars and roof, with the panes just in front of them
  const ring = (x0, x1, y, w) => [[x1, y, w], [x1, y, -w], [x0, y, -w], [x0, y, w]], base = ring(-1.62, .86, .95, .745), top = ring(-.98, .1, 1.41, .585), cap = ring(-.86, -.04, 1.45, .5);
  for (const [lo, hi] of [[base, top], [top, cap]]) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad([lo[i], lo[j], hi[j], hi[i]], WHITE, 1); }
  quad(cap, WHITE, 1);
  const mix = (a, c, t) => a.map((v, i) => v + (c[i] - v) * t);
  const pane = (i, u0, u1, v0, v1) => { const j = (i + 1) % 4, f = (u, v) => mix(mix(base[i], base[j], u), mix(top[i], top[j], u), v), p = [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)], n = new Vector3(...p[1]).sub(new Vector3(...p[0])).cross(new Vector3(...p[3]).sub(new Vector3(...p[0]))).normalize().multiplyScalar(.015); quad(p.map(([x, y, z]) => [x + n.x, y + n.y, z + n.z]), GLASS); };
  pane(0, .06, .94, .12, .92); pane(2, .08, .92, .16, .9);                                        // windscreen, rear window
  for (const [i, u] of [[1, [[.07, .46], [.5, .9]]], [3, [[.1, .5], [.54, .93]]]]) for (const [a, c] of u) pane(i, a, c, .14, .88);   // front and rear doors
  // front and back: lamps, a dark air intake, blank plates
  const face = (x, x2, y0, y1, z0, z1, col) => quad(x > 0 ? [[x, y0, z1], [x, y0, z0], [x2, y1, z0], [x2, y1, z1]] : [[x, y0, z0], [x, y0, z1], [x2, y1, z1], [x2, y1, z0]], col);
  for (const z of [-.76, .42]) { face(2.215, 2.13, .58, .71, z, z + .34, LAMP); face(-2.215, -2.205, .66, .84, z, z + .34, TAIL); }
  face(2.225, 2.225, .4, .52, -.5, .5, BLACK); face(2.235, 2.235, .42, .5, -.24, .24, PLATE); face(-2.22, -2.215, .5, .6, -.24, .24, PLATE);
  // wheels
  for (const x of [-WHEEL, WHEEL]) for (const z of [-1, 1]) {
    const n = 14, r = (i, R, w) => { const a = i / n * Math.PI * 2 * -z; return [x + Math.cos(a) * R, TYRE + Math.sin(a) * R, z * w]; };
    for (let i = 0; i < n; i++) { quad([r(i, TYRE, .62), r(i + 1, TYRE, .62), r(i + 1, TYRE, .815), r(i, TYRE, .815)].reverse(), BLACK); tri(...[[x, TYRE, z * .815], r(i + 1, TYRE, .815), r(i, TYRE, .815)].map((p) => new Vector3(...p)), BLACK, 0); }
    for (let i = 0; i < 10; i++) { const h = (k) => { const a = k / 10 * Math.PI * 2 * -z; return new Vector3(x + Math.cos(a) * .19, TYRE + Math.sin(a) * .19, z * .83); }; tri(new Vector3(x, TYRE, z * .83), h(i + 1), h(i), RIM, 0); }
  }
  quad([[2.02, .015, .78], [2.02, .015, -.78], [-2.02, .015, -.78], [-2.02, .015, .78]], SHADE);
  const g = new BufferGeometry();
  for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['paint', K, 1]]) g.setAttribute(k, new Float32BufferAttribute(a, n));
  return g;
}
// Along the kerbs, nose the way the traffic drives (on the right: the mapped lines of the divided streets run that way), in broken
// rows, clear of every crossing, of the square and of its own two streets. The nearest to the citadel are kept.
export function places() {
  const out = STREET_CARS.map(([x, z], i) => ({ x: x + .25 * (hash(z, 2) - .5), z, yaw: x > 68 ? Math.PI / 2 : -Math.PI / 2, line: -1 }));   // the north street, from the drone photo
  for (const l of LINES) for (const s of l.half === 5 && l.k !== 11 && l.k !== 12 ? [1, -1] : [1]) for (let i = 1, d = 0; i < l.pts.length; i++) {
    const [a, b] = l.pts[i - 1], [c, e] = l.pts[i], L = Math.hypot(c - a, e - b) || 1; d += L;
    if (d < 5.7 + 1.2 * hash(i, l.k)) continue;
    const ux = (c - a) / L, uz = (e - b) / L, o = s * (l.half - 1.12), x = (a + c) / 2 - uz * o, z = (b + e) / 2 + ux * o;
    const spots = [-2.2, 0, 2.2].flatMap((f) => [-.85, .85].map((w) => [x + ux * f - uz * w, z + uz * f + ux * w]));
    const clear = l.half === 5.5 ? 1.5 : 3, joint = [l.pts[0], l.pts.at(-1)].some(([p, q]) => Math.hypot(p - x, q - z) < (l.half === 5.5 ? 5 : 9));
    if (hash(i + 31 * s, l.k + 5) > .72 || joint || !l.draw(l.pts[i]) || !l.draw(l.pts[i - 1])) continue;
    if (spots.some(([p, q]) => inSquare(p, q, 3) || roadGap(p, q, l.k) < clear || inside(BEND.fill, p, q) || MAPPED.some((m) => inside(m.poly, p, q)) || out.some((t) => Math.hypot(t.x - p, t.z - q) < 3))) continue;
    out.push({ x, z, yaw: Math.atan2(-uz * s, ux * s), line: l.k }); d = 0;
  }
  return out.sort((p, q) => Math.hypot(p.x, p.z) - Math.hypot(q.x, q.z)).slice(0, MAX);
}
export function build(ctx, all = true) {
  const list = all ? places() : [{ x: 0, z: 0, yaw: 0 }], mat = new MeshPhongMaterial({ vertexColors: true, specular: 0x2c2c2c, shininess: 45 }), up = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1);
  mat.onBeforeCompile = (sh) => {   // the paint colours the body only, not glass, tyres or lamps
    sh.vertexShader = 'attribute float paint;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb = color.rgb * mix(vec3(1.), instanceColor.rgb, paint);\n#endif');
  };
  mat.customProgramCacheKey = () => 'arg-town-cars';
  const m = new InstancedMesh(saloon(), mat, list.length);
  list.forEach(({ x, z, yaw }, i) => {
    const h = hash(x, z), k = all ? hash(z, x) : .5;
    m.setMatrixAt(i, new Matrix4().compose(new Vector3(x, all ? .04 : 0, z), new Quaternion().setFromAxisAngle(up, yaw + (all ? (h - .5) * .03 : 0)), one)); m.setColorAt(i, PAINTS.find((p) => k <= p[1])[0]);
  });
  m.name = 'Town cars'; m.userData.posts = list.filter((c) => c.x > -80 && c.x < 78 && c.z > -92 && c.z < 108).flatMap(({ x, z, yaw }) => [-1.4, 0, 1.4].map((f) => [x + Math.cos(yaw) * f, z - Math.sin(yaw) * f, .85])); return m;
}

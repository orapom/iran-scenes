// The historic bath north of the dome: sunk in the ground, so what stands is its roof terrace paved with square brick,
// a kerb of upright bricks, shallow brick domes laid in rings of square tiles with pale joints, and a brick chimney. Its
// outline is OpenStreetMap's; the domes' number and places are read off two photos taken from the terrace.
import { Group, Mesh, LatheGeometry, Vector2, BoxGeometry, Matrix4, MeshStandardMaterial } from 'three';
import { BATH } from './osm.js';
import { osm, deck, merge, worldUV, box, fromPos, wall } from './plan.js';
import { heightAt } from './land.js';
import { shared } from './shared.js';
import { BRICK_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/bath', name: { fa: 'حمام تاریخی', en: 'The historic bath' }, kind: 'building', place: 'soltaniyeh', made: 'code',
  size: { w: 34, d: 28, h: 4.4 }, sources: ['places/soltaniyeh/NOTES.md', 'OpenStreetMap way 1394086467'], budget: { tris: 12000 },
};
export const TOP = 1.0;
export const DOMES = [[33.4, 110.2, 4.3, 2.3], [43.6, 110.4, 4.4, 2.3], [51.4, 104.4, 2.5, 1.35], [34.2, 102.2, 2.6, 1.4], [42.2, 102.0, 3.0, 1.6]].map(([e, n, r, h]) => [...osm(e, n), r, h]);
export const STAIR = osm(41.6, 96.45);

export function build(ctx) {
  const S = shared(ctx), G = new Group(), side = [], y0 = heightAt(...DOMES[0]); G.name = meta.id;
  const N = BATH.length, area = BATH.reduce((s, a, i) => { const b = BATH[(i + 1) % N]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  BATH.forEach((a, i) => { const b = BATH[(i + 1) % N], [p, q] = area > 0 ? [b, a] : [a, b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), M = new Matrix4().makeRotationY(ry).setPosition((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2); side.push(wall(-L / 2, L / 2, -0.6, TOP, 0.4).applyMatrix4(M), box(L + 0.1, 0.14, 0.5, M.clone().multiply(new Matrix4().makeTranslation(0, TOP + 0.02, -0.18)))); });
  // steps up on the south side
  const at = (y) => new Matrix4().makeRotationY(0.286).setPosition(STAIR[0], y, STAIR[1]);
  for (let i = 0; i < 5; i++) side.push(box(2.2, 0.2 * (i + 1) + 0.4, 0.36, at((0.2 * (i + 1) - 0.4) / 2).multiply(new Matrix4().makeTranslation(0, 0, -0.9 + i * 0.36))));
  // the chimney and two low vents
  { const [x, z] = osm(47.5, 99.5), M = new Matrix4().setPosition(x, 0, z); side.push(box(0.75, 2.6, 0.75, M.clone().multiply(new Matrix4().makeTranslation(0, TOP + 1.3, 0))), box(0.9, 0.12, 0.9, M.clone().multiply(new Matrix4().makeTranslation(0, TOP + 2.5, 0))), box(1.3, 0.7, 1.3, M.clone().multiply(new Matrix4().makeTranslation(0, TOP + 0.35, 0)))); }
  const br = merge(side); worldUV(br, 1 / BRICK_M); const m = new Mesh(br, S.mat.siteBrick); m.receiveShadow = true; G.add(m);
  // the terrace: the outline has notches, so it is cut into triangles by the shape
  const T = merge([poly(BATH, TOP)]); worldUV(T, 1 / S.PAVE_M); const t = new Mesh(T, S.mat.paving); t.receiveShadow = true; G.add(t);
  const dm = new MeshStandardMaterial({ roughness: 0.92 });
  dm.onBeforeCompile = (sh) => { sh.uniforms.uNoise = S.U.uNoise; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp; varying vec2 vDu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDp = position; vDu = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vDp; varying vec2 vDu;\nfloat h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float R = length(vDp.xz), rows = 14.0, v = vDu.y * rows, row = floor(v), nT = max(6.0, floor(6.2832 * mix(0.12, 1.0, (rows - row) / rows) * 10.0)), u = vDu.x * nT + h21(vec2(row, 1.0)), col = floor(u);
        vec2 f = vec2(fract(u), fract(v)); float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)), h = h21(vec2(mod(col, nT), row)); vec4 n = texture2D(uNoise, vDp.xz * 0.31), n2 = texture2D(uNoise, vDp.xz * 1.9);
        vec3 c = mix(vec3(0.30, 0.18, 0.10), vec3(0.50, 0.33, 0.19), h); c = mix(c, vec3(0.42, 0.34, 0.25), smoothstep(0.5, 0.75, h21(vec2(col, row + 9.0)))); c *= 0.75 + 0.5 * n2.g;
        c = mix(vec3(0.58, 0.53, 0.45) * (0.8 + 0.3 * n2.a), c, smoothstep(0.05, 0.085, e + 0.02 * (n2.a - 0.5))); c = mix(c, vec3(0.55, 0.50, 0.42), smoothstep(0.55, 0.72, n.g) * 0.4); diffuseColor.rgb = c;`); };
  const dg = new LatheGeometry(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return new Vector2(Math.cos(a) * 1, Math.sin(a) * 1); }), 48);
  const grp = new Group(); for (const [x, z, r, h] of DOMES) { const q = new Mesh(dg, dm); q.position.set(x, TOP, z); q.scale.set(r, h, r); q.receiveShadow = true; grp.add(q); } G.add(grp);
  G.userData.terrace = t; G.userData.sides = m; G.userData.domes = grp; void y0; void deck; void fromPos; void BoxGeometry;
  return G;
}
import { ShapeUtils } from 'three';
function poly(P, y) { const v = P.map(([x, z]) => new Vector2(x, z)), t = ShapeUtils.triangulateShape(v, []), pos = []; for (const [a, b, c] of t) { const A = v[a], B = v[b], C = v[c], cr = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x), o = cr > 0 ? [A, C, B] : [A, B, C]; for (const q of o) pos.push(q.x, y, q.y); } return fromPos(pos); }

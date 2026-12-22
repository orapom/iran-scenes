// The cut wall of the ravine (Shirvan-Darreh) on the right bank: soft volcanic breccia that rain and frost have carved
// into close-set upright flutes, like organ pipes, with a ragged rim of pinnacles under the flat turf above; and the
// stacks that have come away from it and stand on the scree at its foot, some still capped with a harder block.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, DoubleSide, CatmullRomCurve3, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2, fbm2, smooth } from './noise.js';
import { addUniforms, hazeFrag, U } from './shade.js';
import { CLIFF, CLIFF_H } from './terrain.js';
import { detailTextures } from './textures.js';

export const meta = {
  id: 'sabalan/ravine-wall', name: { fa: 'دیوارهٔ شیروان‌دره', en: 'Shirvan-Darreh ravine wall' }, kind: 'terrain', place: 'sabalan', made: 'code',
  size: { w: 110, d: 100, h: 17 }, sources: ['refs flickr_052 (fluted wall, rim, stacks at the foot)', 'refs images-sp_233 (texture of the carved rock, a person for scale)'], budget: { tris: 90000 },
};

function material(tex) {
  const m = new MeshStandardMaterial({ roughness: 0.95, side: DoubleSide, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uDetail = { value: tex.detail };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vG = normal;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; varying vec3 vP; varying vec3 vG; float bmp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 bw = abs(normalize(vG)); bw /= bw.x + bw.y + bw.z;
        #define TRI(s, o) (texture2D(uDetail, vP.zy * s + o) * bw.x + texture2D(uDetail, vP.xz * s + o) * bw.y + texture2D(uDetail, vP.xy * s + o) * bw.z)
        vec4 a = TRI(0.045, 0.1), b = TRI(0.21, 0.3), d = TRI(0.9, 0.6);
        vec4 st = texture2D(uDetail, vec2((vP.x - vP.z) * 0.12, vP.y * 0.02));                  // stains down the flutes
        float bed = texture2D(uDetail, vec2((vP.x - vP.z) * 0.004, vP.y * 0.11 + a.r * 0.1)).r;  // beds of the breccia
        vec3 c = mix(vec3(0.40, 0.285, 0.205), vec3(0.56, 0.47, 0.375), smoothstep(0.25, 0.75, a.a * 0.6 + bed * 0.4));
        c = mix(c, vec3(0.6, 0.57, 0.51), smoothstep(0.58, 0.75, bed) * 0.5);
        c *= 0.72 + 0.4 * st.g + 0.35 * (b.r - 0.5) + 0.3 * (d.r - 0.5);
        c *= 1.0 - 0.5 * smoothstep(0.55, 0.85, d.b);                                           // sockets where stones fell out
        diffuseColor.rgb = c * vColor.rgb; bmp = b.r * 0.6 + d.r * 0.25 - 0.3 * d.b;
        { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.8, 0.9, 1.15), 0.4 * uNight); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 dB = vec2(dFdx(bmp), dFdy(bmp)); vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition), R1 = cross(sY, normal), R2 = cross(normal, sX); float det = dot(sX, R1);
          normal = normalize(abs(det) * normal - sign(det) * (dB.x * R1 + dB.y * R2) * 0.13); }`);
  };
  return m;
}

function grid(nu, nv, f, close) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, k] = f(i / nu, j / nv); pos.push(x, y, z); col.push(k, k * 0.98, k * 0.95); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (close) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}

export function ravine(L, tex) {
  const group = new Group(), mat = material(tex), n = simplex2(991), n2 = simplex2(992), r = rng(4711);
  const curve = new CatmullRomCurve3(CLIFF.map(([x, z]) => new Vector3(x, 0, z))), len = curve.getLength();
  // the flutes: uneven columns side by side, each standing out by its own amount and ending at its own height
  const cols = []; let s = 0; while (s < len) { const w = 1.0 + r() * r() * 3.2; cols.push({ s, w, out: r(), top: r() }); s += w; }
  const P = new Vector3(), T = new Vector3();
  const wall = grid(620, 34, (u, v) => {
    const d = u * len; let c = cols[0]; for (const q of cols) if (d >= q.s) c = q; else break;
    const f = Math.min(1, (d - c.s) / c.w), round = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(f * 2 - 1), 2.2)), 0.6);
    curve.getPointAt(u, P); curve.getTangentAt(u, T);
    const nx = -T.z, nz = T.x, sgn = nx * -P.x + nz * -P.z > 0 ? 1 : -1;        // the wall faces the valley (us)
    const t = curve.getUtoTmapping(u), H = CLIFF_H(t), y0 = L.land(P.x + nx * sgn * 3, P.z + nz * sgn * 3) - 0.8;
    const topY = Math.max(y0 + 0.4, L.land(P.x - nx * sgn * 5.5, P.z - nz * sgn * 5.5) - 0.2 + (c.top * 1.9 - 0.7) * round * smooth(0, 5, H) - (1 - round) * 1.2 * smooth(0, 5, H));
    const sway = fbm2(n, d * 0.09, v * 1.3, 3), rough = fbm2(n2, d * 0.55, v * 5, 3);
    const out = 0.4 + (0.7 + 2.0 * c.out) * round * (1 - 0.55 * v) + 2.4 * (1 - v) * (1 - v) + sway * 1.5 + rough * 0.7 - 3.2 * smooth(0.93, 1, v);
    const k = Math.min(1, H / 6);
    return [P.x + nx * sgn * out * k, y0 + (topY - y0) * Math.min(1, v * 1.04), P.z + nz * sgn * out * k, 0.5 + 0.5 * Math.min(1, round * 1.3) * (0.8 + 0.2 * v)];
  });
  const all = [wall];
  // the stacks on the scree
  for (let k = 0; k < 17; k++) {
    const u = 0.12 + 0.7 * (k + r() * 0.8) / 17; curve.getPointAt(u, P); curve.getTangentAt(u, T);
    let nx = -T.z, nz = T.x; if (nx * -P.x + nz * -P.z < 0) { nx = -nx; nz = -nz; }
    const off = 4.5 + r() * r() * 12, x = P.x + nx * off, z = P.z + nz * off, h = (3 + 8 * r()) * (1 - off / 26), R = h * (0.2 + r() * 0.13), ph = r() * 50, lean = (r() - 0.5) * 0.22, y = Math.min(L.land(x, z), L.land(x + nx * R, z + nz * R)) - 0.6, cap = r() < 0.45;
    const fl = 4 + Math.floor(r() * 4), ell = 0.65 + r() * 0.5;
    all.push(grid(40, 26, (uu, v) => {
      const a = uu * Math.PI * 2, vv = Math.min(1, v * 1.06);
      let q = R * (1.25 - 0.85 * vv + 0.35 * Math.pow(1 - vv, 3)) * (1 + 0.17 * Math.pow(Math.abs(Math.sin(a * fl / 2 + ph)), 0.7) - 0.1);
      q *= 1 + 0.38 * fbm2(n, Math.cos(a) * 0.9 + ph, Math.sin(a) * 0.9 + vv * h * 0.3, 4);
      if (cap) q *= 1 - 0.36 * Math.exp(-Math.pow((vv - 0.74) / 0.09, 2)) + 0.4 * Math.exp(-Math.pow((vv - 0.89) / 0.07, 2));
      q *= Math.sqrt(Math.max(0, 1 - Math.pow(vv, 9))); if (v >= 1) q = 0;
      return [x + Math.cos(a) * q + lean * vv * h, y + vv * h, z - Math.sin(a) * q * ell, 0.72 + 0.28 * vv];
    }, true));
  }
  group.add(new Mesh(mergeGeometries(all), mat));
  return group;
}

export function build() { const g = ravine({ land: () => 0 }, detailTextures()); g.position.set(-105, 0, 200); U.uHazeK.value = 0; const w = new Group(); w.add(g); return w; }

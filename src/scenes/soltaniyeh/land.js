// The land round the mausoleum: the flat high plain (about 1780 m), the citadel's ground a little raised behind its north
// wall, gravel round the building, dry field elsewhere. heightAt() is the one height of the land for everything on it.
import { PlaneGeometry, Mesh, Group, MeshStandardMaterial, MathUtils } from 'three';
import { noise2, fbm } from '../../tex.js';
import { osm, OUTLINE, ROT, CH, EYE } from './plan.js';
import { PATHS, PATH_W, BATH, BUILDINGS } from './osm.js';
import { shared } from './shared.js';
import { meshInCells } from '../../lib/cells.js';

export const meta = {
  id: 'soltaniyeh/land', name: { fa: 'زمین ارگ و دشت', en: 'The citadel ground and the plain' }, kind: 'terrain', place: 'soltaniyeh', made: 'code',
  size: { w: 5000, d: 5000, h: 30 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 260000 },
};
const ss = MathUtils.smoothstep, nH = noise2(512, 64);
export const OUT = -1.5, WALL_TOP = 0.35;       // the ground outside the north wall, the wall's top
// the citadel's north wall (OpenStreetMap): its line in the scene; wallS > 0 outside it (north), metres
const W0 = osm(-72, 267), W1 = osm(137, 267), WL = Math.hypot(W1[0] - W0[0], W1[1] - W0[1]), WN = [-(W1[1] - W0[1]) / WL, (W1[0] - W0[0]) / WL];
const SGN = (EYE[0] - W0[0]) * WN[0] + (EYE[2] - W0[1]) * WN[1] > 0 ? 1 : -1;
export const WALL = { a: W0, b: W1, n: [WN[0] * SGN, WN[1] * SGN], dir: [(W1[0] - W0[0]) / WL, (W1[1] - W0[1]) / WL], L: WL };
export const wallS = (x, z) => (x - W0[0]) * WALL.n[0] + (z - W0[1]) * WALL.n[1];

export function heightAt(x, z) {
  const s = wallS(x, z), u = fbm(nH, x / 60 + 3, z / 60 + 3, 3) - 0.5, d = Math.hypot(x, z);
  if (s > -0.35) return OUT + 0.12 * u + Math.max(0, s - 200) * 0.004;
  const crest = 0.2 + 0.72 * ss(-s, 0.5, 12) * (1 - ss(-s, 26, 120)) + (0.9 * u) * ss(-s, 16, 40);
  return MathUtils.lerp(0, crest * (1 - 0.8 * ss(-s, 60, 160)), ss(d, 30, 60)) + Math.max(0, d - 420) * 0.006 * (0.7 + u);
}
// is a point clear of the buildings, the paths and the bath? (m: margin)
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = MathUtils.clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const pathDist = (x, z) => { let d = 1e9; for (const P of PATHS) for (let i = 0; i < P.length - 1; i++) d = Math.min(d, seg(x, z, P[i], P[i + 1])); return d; };
const inside = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const polyDist = (x, z, P) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, seg(x, z, P[i], P[(i + 1) % P.length])); return inside(x, z, P) ? -d : d; };
const HARD = [BATH, ...BUILDINGS];
export const siteFree = (x, z, m = 0) => pathDist(x, z) > PATH_W / 2 + m * 0.5 && HARD.every((P) => polyDist(x, z, P) > m);

export function build(ctx) {
  const S = shared(ctx), G = new Group(); G.name = meta.id;
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uNoise: S.U.uNoise });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vWp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 n1 = texture2D(uNoise, vWp.xz / 420.0), n2 = texture2D(uNoise, vWp.xz / 37.0), n3 = texture2D(uNoise, vWp.xz / 3.1), n4 = texture2D(uNoise, vWp.xz / 0.7);
        vec3 straw = vec3(0.62, 0.46, 0.23), olive = vec3(0.45, 0.39, 0.19), earth = vec3(0.56, 0.41, 0.25);
        vec3 c = mix(straw, olive, smoothstep(0.45, 0.7, n1.r * 0.4 + n2.g * 0.6)); c = mix(c, earth, smoothstep(0.5, 0.62, n2.b * 0.6 + n3.r * 0.4));
        float far = smoothstep(420.0, 620.0, length(vWp.xz)); c = mix(c, earth, step(0.55, fract(vWp.x / 9.0 + n1.b * 2.0)) * far * smoothstep(0.45, 0.6, n1.g) * 0.7);
        float gr = 1.0 - smoothstep(33.0, 37.0, length(vWp.xz) + (n2.r - 0.5) * 9.0);   // pale gravel round the building
        c = mix(c, vec3(0.50, 0.47, 0.42) * (0.7 + 0.6 * n4.a), gr);
        c = mix(c, vec3(0.50, 0.43, 0.33) * (0.8 + 0.35 * n4.a), smoothstep(-0.9, -1.2, vWp.y));
        c *= mix(vec3(1.0), vec3(0.80, 0.70, 0.52), smoothstep(200.0, 235.0, vWp.z) * (1.0 - smoothstep(16.0, 26.0, abs(vWp.x))));   // the litter under the thick grass
        c *= 0.80 + 0.3 * n3.a + 0.22 * (n4.g - 0.5); diffuseColor.rgb *= c;`);
  };
  const X0 = -150, X1 = 170, Z0 = -110, Z1 = 330;
  const sheet = () => new PlaneGeometry(X1 - X0, Z1 - Z0, 160, 220).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2), far = new PlaneGeometry(5000, 5000, 200, 200).rotateX(-Math.PI / 2), near = new Group();
  // the near ground is two sheets that meet on the wall's middle line, the citadel's and the lower one outside: what
  // falls beyond the line is drawn in to it, so the drop is clean and hidden in the wall
  for (const [g, kind] of [[sheet(), 'in'], [sheet(), 'out'], [far, 'far']]) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), z = p.getZ(i); const s = wallS(x, z), q = kind === 'in' ? Math.min(0, -0.36 - s) : kind === 'out' ? Math.max(0, -0.34 - s) : 0;
      x += WALL.n[0] * q; z += WALL.n[1] * q; p.setX(i, x); p.setZ(i, z);
      const inn = kind === 'far' && x > X0 - 20 && x < X1 + 20 && z > Z0 - 20 && z < Z1 + 20;
      p.setY(i, heightAt(x, z) - (inn ? 3 : kind === 'far' ? 0.15 : 0));
    }
    g.computeVertexNormals(); const q = new Mesh(g, m); q.receiveShadow = true; (kind === 'far' ? G : near).add(meshInCells(q, { cells: 16 }));
  }
  G.add(near);
  G.userData.near = near; void OUTLINE; void ROT; void CH;
  return G;
}

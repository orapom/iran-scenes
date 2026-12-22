// The Kaaba's walls and foot: courses of dark granite in gilt joints (seen where the kiswa is open), the Black Stone in its
// silver frame at the east corner, 1.5 m up, with the marble stand and the guard's rope beside it, the sloping white
// marble shadharwan on the south-east and south-west and north of the door, its gilt rings and the kiswa's cords.
import { Group, Mesh, MeshStandardMaterial, TorusGeometry, CylinderGeometry, SphereGeometry, CatmullRomCurve3, TubeGeometry, Vector2, Vector3, DoubleSide } from 'three';
import { KAABA } from '../plan.js';
import { BODY, DOOR, SHAD, faceW } from './dims.js';
import { asM } from './context.js';
import { gridFace, geom, box, merge, mat, instances } from './geo.js';
import { granite, GRANITE_M } from './textures.js';
import { FACES } from './kiswa.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-stone', name: { fa: 'دیوار، حجرالاسود و شاذروان', en: 'The Kaaba walls, the Black Stone and the shadharwan' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 11.1, d: 12.9, h: 12.2 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#walls'], budget: { tris: 26000 },
};

// a profile [[out, y], ...] run along z from a to b on the +x side of x = 0, with end caps
function run(profile, a, b) {
  const list = []; for (let i = 1; i < profile.length; i++) { const [o0, y0] = profile[i - 1], [o1, y1] = profile[i]; list.push(geom([o0, y0, b, o0, y0, a, o1, y1, a, o1, y1, b], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3])); }
  for (const [z, s] of [[a, -1], [b, 1]]) for (let i = 1; i < profile.length; i++) { const p = [0, 0, z], q = [...profile[i - 1], z], r = [...profile[i], z]; list.push(geom(s > 0 ? [...p, ...q, ...r] : [...p, ...r, ...q], [0, 0, 1, 0, 1, 1], [0, 1, 2])); }
  return merge(list);
}

// the frame round the Black Stone in the corner's own frame (x across, z out of the corner; the two walls are z = -|x|)
function silver() {
  const N = 72, K = 26, pos = [], uv = [], idx = [];
  for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), t = j / K, up = s > 0;
    // the outline: round at the sides, drawn to a point above and a longer one below
    const p = 1.55, B = up ? 0.42 : 0.55, Ro = 1 / Math.pow(Math.pow(Math.abs(c) / 0.345, p) + Math.pow(Math.abs(s) / B, p), 1 / p);
    const Rr = 1 / Math.hypot(c / 0.2, s / 0.245), Rh = 1 / Math.hypot(c / 0.108, s / 0.15);
    let r, z;
    if (t < 0.6) { const q = t / 0.6, e = Math.pow(q, 0.9); r = Ro + (Rr - Ro) * e; const wall = -Math.abs(r * c) + 0.006, swell = Math.sin(Math.min(1, q * 1.05) * Math.PI / 2); z = wall + (0.18 - wall) * Math.pow(swell, 1.35); if (!up) { const k = Math.sin(Math.min(1, q * 1.25) * Math.PI / 2) * (1 - q ** 4) * Math.min(1, -s * 1.6); z += Math.exp(-((r * c / 0.045) ** 2)) * 0.05 * k - 0.03 * Math.exp(-(((Math.abs(r * c) - 0.12) / 0.06) ** 2)) * k; } } else { const q = (t - 0.6) / 0.4, e = Math.sin(q * Math.PI / 2); r = Rr + (Rh - Rr) * (1 - Math.cos(q * Math.PI / 2)) ** 0.8; z = 0.18 + 0.012 * Math.sin(Math.min(1, q * 4) * Math.PI) - 0.15 * e * q; }
    pos.push(r * c, r * s, z); uv.push(i / N, t);
    if (i < N && j < K) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1); }
  }
  return geom(pos, uv, idx);
}

export function build(M) {
  M = asM(M);
  const G = new Group(); G.name = 'kaaba-stone';
  const T = granite();
  const gm = new MeshStandardMaterial({ map: T.map, normalMap: T.normalMap, normalScale: new Vector2(0.4, 0.4), roughness: 0.62, metalness: 0, envMap: M.env.day, envMapIntensity: 0.55 });
  gm.onBeforeCompile = (sh) => { sh.uniforms.uLamp = M.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = smoothstep(0.09, 0.2, diffuseColor.r - diffuseColor.b);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * 0.22;'); };
  gm.customProgramCacheKey = () => 'mah-granite'; M.envMats.push(gm); G.userData.granite = gm;
  const door = [-DOOR.z - DOOR.w / 2 - DOOR.frame, DOOR.y - 0.02, -DOOR.z + DOOR.w / 2 + DOOR.frame, DOOR.y + DOOR.h + DOOR.frame], walls = [];
  for (const f of Object.keys(FACES)) { const hw = faceW(f) / 2, g = gridFace([-hw, hw], [0, 12.4], 6, f === 'door' ? [door] : []), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / GRANITE_M + 0.13 * f.length, U.getY(i) / (GRANITE_M / 2)); g.applyMatrix4(FACES[f].m); walls.push(g); }
  const w = new Mesh(merge(walls), gm); w.castShadow = w.receiveShadow = true; G.add(w);

  // the Black Stone
  const C = new Group(); C.position.set(BODY.hx, KAABA.stoneY, BODY.hz); C.rotation.y = Math.PI / 4;
  const sm = new MeshStandardMaterial({ color: 0xe2e2e4, metalness: 1, roughness: 0.2, envMap: M.env.day, envMapIntensity: 1.05, side: DoubleSide }); M.envMats.push(sm);
  C.add(new Mesh(silver(), sm));
  const st = new SphereGeometry(1, 40, 28), P = st.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.05 * Math.sin(x * 9 + y * 5) * Math.sin(y * 11 - z * 4) + 0.02 * Math.sin(x * 31 + y * 23) + 0.015 * Math.sin(y * 47 - x * 17); P.setXYZ(i, x * k * 0.125, y * k * 0.168, z * k * 0.05); } st.computeVertexNormals();
  const stone = new Mesh(st, new MeshStandardMaterial({ color: 0x120c0a, roughness: 0.26, envMap: M.env.day, envMapIntensity: 0.7 })); stone.position.z = 0.012; C.add(stone); M.envMats.push(stone.material); G.add(C);
  // the marble stand by the corner on the door side, and the rope the guard holds
  const sx = BODY.hx + 0.22, sz = BODY.hz - 0.66;
  const stand = new Mesh(merge([box(0.42, 0.72, 0.5, sx, 0.36, sz), box(0.4, 0.5, 0.48, sx, 0.98, sz), box(0.46, 0.05, 0.54, sx, 1.255, sz)]), M.marble); stand.castShadow = stand.receiveShadow = true; G.add(stand);
  const rope = new CatmullRomCurve3([[0, 0, 0], [0.05, -0.18, -0.05], [0.09, -0.36, -0.075], [0.09, -0.44, 0], [0.09, -0.36, 0.075], [0.05, -0.18, 0.05]].map((p) => new Vector3(...p)), true);
  const rp = new Mesh(new TubeGeometry(rope, 40, 0.024, 7, true), new MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.9 })); rp.position.set(BODY.hx + 0.01, 2.42, BODY.hz - 0.24); G.add(rp);

  // the shadharwan: 7 cm marble slabs sloping up to the wall
  const prof = (x) => [[x, 0], [x, 0.05], [x - 0.03, 0.075], [0.1, SHAD.h - 0.02], [0.07, SHAD.h], [0, SHAD.h]], zN = DOOR.z - DOOR.w / 2 - DOOR.frame - 0.12;
  const S = merge([
    run(prof(SHAD.wx), -BODY.hz, zN).translate(BODY.hx, 0, 0),
    run(prof(SHAD.wz), -BODY.hx - SHAD.wx, BODY.hx).applyMatrix4(mat(0, 0, BODY.hz, -Math.PI / 2)),
    run(prof(SHAD.wx), -BODY.hz - SHAD.wz, BODY.hz).applyMatrix4(mat(-BODY.hx, 0, 0, Math.PI)),
  ]);
  const sh = new Mesh(S, M.marble); sh.receiveShadow = true; G.add(sh);
  // rings and cords, 57 in all (kept near only: kaaba.js hides them from afar)
  const rings = [], cords = [];
  const at = (f, x) => { const m = mat(x, SHAD.h - 0.052, 0.215, 0, 1, -1.05).premultiply(FACES[f].m); rings.push(m); cords.push(mat(x, SHAD.h + 0.035, 0.145, 0, 1, -0.85).premultiply(FACES[f].m)); };
  const row = (f, a, b, n) => { for (let i = 0; i < n; i++) at(f, a + (b - a) * (i + 0.5) / n); };
  row('door', -zN, BODY.hz, 15); row('south', -BODY.hx, BODY.hx, 19); row('west', -BODY.hz, BODY.hz, 23);
  const near = new Group(); near.add(instances(merge([new TorusGeometry(0.045, 0.009, 7, 18), new CylinderGeometry(0.02, 0.024, 0.02, 10).rotateX(Math.PI / 2).translate(0, -0.045, 0)]), M.gold, rings), instances(new CylinderGeometry(0.009, 0.009, 0.17, 6), rp.material, cords)); G.add(near);
  G.userData.near = near; return G;
}

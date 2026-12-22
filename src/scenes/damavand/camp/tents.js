// The climbers' tents round the third camp: domes of two sizes in every bright colour, pitched on small terraces behind
// rings of stones; at night many glow from the lamps inside. They stand on the mapped camping ground.
import { InstancedMesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Object3D, Color, Group, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { boulderGeometry } from '../props.js';
import { addUniforms, hazeFrag } from '../shade.js';

export const meta = {
  id: 'damavand/tents', name: { fa: 'چادرهای کوهنوردان', en: "Climbers' tents" }, kind: 'prop', place: 'damavand', made: 'code',
  size: { w: 2.4, d: 2.1, h: 1.25 }, sources: ['SOURCES.md hut-camp3-2018.jpg', 'SOURCES.md hut-new-2.jpg'], budget: { tris: 100000 },
};
export const GROUND = [[4302.9, -10216], [4331.2, -10228.6], [4326.3, -10239.9], [4345.2, -10248.1], [4353.1, -10254.4], [4372.2, -10278.3], [4408.1, -10248], [4387.6, -10215.6], [4399, -10183.4], [4368.3, -10156.7], [4347.1, -10188.2], [4312.6, -10195.1]];

// a dome over two crossed poles: fabric sags between them; a darker door on the +z side; vertex colour is a shade
function dome() {
  const pos = [], col = [], idx = [], N = 24, M = 8;
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const a = i / N * 6.2832, e = j / M * 1.5708, sag = 1 - 0.13 * Math.cos(e) * Math.abs(Math.sin(2 * a)) ** 2 * (0.4 + e), sq = 1 + 0.13 * Math.abs(Math.sin(2 * (a - 0.7854))) ** 3 * Math.cos(e);
    const r = Math.max(0, Math.cos(e)) ** 0.72 * sag * sq; pos.push(Math.cos(a) * r * 1.2, Math.sin(e) * 1.22 * (0.96 + 0.04 * sag), Math.sin(a) * r * 1.05);
    const door = Math.abs(a - 1.5708) < 0.5 - e * 0.25 && e < 1.0, seam = Math.abs(Math.sin(2 * (a - 0.7854))) < 0.13, k = door ? 0.5 : j === 0 ? 0.55 : seam ? 0.72 : 1; col.push(k, k, k);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const inside = (x, z) => { let c = false; for (let a = 0, b = GROUND.length - 1; a < GROUND.length; b = a++) { const [xa, za] = GROUND[a], [xb, zb] = GROUND[b]; if ((za > z) !== (zb > z) && x < xa + (xb - xa) * (z - za) / (zb - za)) c = !c; } return c; };
export function build({ height = () => 0, keep = () => true, count = 38 } = {}) {
  const g = new Group(), r = rng(1405), o = new Object3D(), c = new Color(), spots = [];
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: DoubleSide });
  m.onBeforeCompile = (sh) => { addUniforms(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = step(0.45, fract(instanceMatrix[3].x * 3.7)) * (1.0 - 0.55 * position.y);');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', '#include <common>\nvarying float vLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.85, 0.62) * vLit * uNight * 1.3;'); };
  const T = new InstancedMesh(dome(), m, count), sm = new MeshStandardMaterial({ roughness: 1 }); sm.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const S = new InstancedMesh(boulderGeometry(57, 1), sm, count * 26); S.count = 0; T.count = 0;
  const fab = ['#e08a12', '#e6b80f', '#c4301c', '#2c62b8', '#3d9a48', '#d8d5c8', '#e05a1c', '#1f8f96', '#7a8f3a'];
  for (let t = 0; t < 4000 && T.count < count; t++) {
    const x = 4300 + r() * 110, z = -10280 + r() * 125; if (!inside(x, z) || !keep(x, z) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 4.2)) continue;
    let y = height(x, z); const gx = (height(x + 1.2, z) - height(x - 1.2, z)) / 2.4, gz = (height(x, z + 1.2) - height(x, z - 1.2)) / 2.4; if (Math.hypot(gx, gz) > 0.75) continue;
    spots.push([x, z]); const down = Math.atan2(-gx, -gz), s = 0.85 + r() * 0.35;
    o.position.set(x, y - 0.05, z); o.rotation.set(0, down + (r() - 0.5) * 1.2, 0); o.scale.setScalar(s); o.updateMatrix(); T.setMatrixAt(T.count, o.matrix); T.setColorAt(T.count++, c.set(fab[Math.floor(r() * fab.length)]));
    for (let k = 0; k < 26; k++) { const a = down + 0.5 + k / 26 * 5.4 + (r() - 0.5) * 0.12, d = 1.75 * s + r() * 0.3, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, q = 0.14 + r() * 0.17; o.position.set(px, height(px, pz) + q * 0.35 + (r() < 0.4 ? q : 0), pz); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(q * 1.2, q * 0.8, q); o.updateMatrix(); S.setMatrixAt(S.count, o.matrix); S.setColorAt(S.count++, c.set('#8a7768').multiplyScalar(0.75 + r() * 0.5)); }
  }
  T.computeBoundingSphere(); S.computeBoundingSphere(); g.add(T, S); g.userData.spots = spots; return g;
}

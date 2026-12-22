// What grows wild and what is left standing: dry grass and low thorny scrub on the earth banks, along the tracks and at the
// broken edges of the plots (photos 01, 08, 14), and on the neighbouring plots their stubble or short green crop in rows.
// Each plant's place comes from a hash, so walking never changes it; only what is near and in view is drawn.
import { Group, InstancedMesh, Object3D, Color, MeshLambertMaterial, DoubleSide, Vector3 } from 'three';
import { Geo, hash, vnoise, smooth, U } from './shade.js';
import { soilHeight } from './soil.js';
import { FIELD, TRACK, NE, across, bank, onTrack, trackAt } from './plan.js';
import { areaAt } from './around.js';

export const meta = {
  id: 'saffron-fields/scrub', name: { fa: 'علف خشک و کاه‌بن', en: 'Dry scrub and stubble' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 90, d: 90, h: 0.35 }, sources: ['NOTES.md'], budget: { tris: 90000 },
};
const WHITE = [1, 1, 1], DARK = [0.5, 0.46, 0.42], R = 46, CELL = 0.42, NEAR = 7, CROP = 15, GAP = 0.19, LINE = 0.075;
// a tuft of thin blades, 1 high; wide: how far they lean out, forks: side twigs
function tuft(n, wide, thick, seed, forks) {
  const g = new Geo();
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed, 1) * 6.283, l = 0.45 + 0.55 * hash(i, seed, 2), w = wide * (0.25 + 0.9 * hash(i, seed, 3)), c = Math.cos(a), s = Math.sin(a), f = 0.12 * hash(i, seed, 4);
    const at = (v) => [c * (f + w * v ** 1.5 * l), l * v * (1 - 0.25 * w * v), s * (f + w * v ** 1.5 * l)];
    g.grid(1, 2, (u, v) => { const p = at(v), t = (u - 0.5) * thick * (1 - 0.75 * v); return { p: [p[0] - s * t, p[1], p[2] + c * t], c: DARK.map((q, k) => q + (WHITE[k] - q) * v) }; });
    if (forks) for (let k = 0; k < 2; k++) { const v0 = 0.35 + 0.3 * k, p = at(v0), b = a + (k ? 1.1 : -1.1); g.grid(1, 1, (u, v) => ({ p: [p[0] + Math.cos(b) * 0.3 * l * v, p[1] + 0.22 * l * v + (u - 0.5) * thick * (1 - v), p[2] + Math.sin(b) * 0.3 * l * v], c: WHITE })); }
  }
  return g.done();
}
export function build({ land = () => 0 } = {}) {
  const group = new Group(), o = new Object3D(), c = new Color(), dir = new Vector3(), at = new Vector3(1e9, 0, 0), was = new Vector3(); group.name = 'scrub';
  const m = new MeshLambertMaterial({ side: DoubleSide, vertexColors: true }); m.name = 'scrub';
  m.onBeforeCompile = (s) => { s.uniforms.uNight = U.uNight; s.uniforms.uSun = U.uSun; s.uniforms.uSunCol = U.uSunCol;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; uniform vec3 uSun, uSunCol;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.96, 1.05) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.8 * uNight);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += uSunCol * diffuseColor.rgb * 0.10;   // dry blades let light through'); };
  const kinds = [[tuft(16, 0.6, 0.035, 5), 900], [tuft(6, 0.6, 0.09, 6), 2600], [tuft(26, 1.0, 0.022, 7, true), 260], [tuft(9, 1.0, 0.06, 8, true), 800], [tuft(5, 0.22, 0.10, 9), 9000]].map(([g, n], i) => { const q = new InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; q.receiveShadow = i % 2 === 0; q.castShadow = i === 0 || i === 2; q.setColorAt(0, c.set('#fff')); q.name = 'scrub-' + i; group.add(q); return q; });
  const n = [0, 0, 0, 0, 0], y = (x, z) => land(x, z) + soilHeight(x, z) + 0.012;
  const put = (k, x, z, h, w, turn, r, g, b) => { const q = kinds[k]; if (n[k] >= q.instanceMatrix.count) return; o.position.set(x, y(x, z), z); o.rotation.set(0, turn, 0); o.scale.set(w, h, w); o.updateMatrix(); q.setMatrixAt(n[k], o.matrix); q.setColorAt(n[k]++, c.setRGB(r, g, b)); };
  group.userData.update = (t, dt, camera) => {
    const cam = camera ?? t; if (!cam?.isCamera) return false; cam.getWorldDirection(dir); if (at.distanceToSquared(cam.position) < 1 && dir.dot(was) > 0.99) return false; at.copy(cam.position); was.copy(dir); n.fill(0);
    const cx = at.x, cz = at.z, high = Math.max(0, at.y - land(cx, cz) - 1), hl = Math.hypot(dir.x, dir.z) || 1, down = Math.abs(dir.y) > 0.6, cosA = Math.cos(Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.15)), seen = (x, z, d) => d < 1.5 || down || ((x - cx) * dir.x + (z - cz) * dir.z) / (d * hl) > cosA;
    if (high < R) for (let j = Math.floor((cz - R) / CELL); j <= (cz + R) / CELL; j++) for (let i = Math.floor((cx - R) / CELL); i <= (cx + R) / CELL; i++) {
      const x = (i + hash(i, j, 801)) * CELL, z = (j + hash(i, j, 802)) * CELL, d = Math.hypot(x - cx, z - cz), dd = Math.hypot(d, high); if (dd > R || !seen(x, z, d)) continue;
      // how much grows here: most on banks and verges, a little on the crown of a track, hardly anything among the crop
      const xs = across(x, z), out = xs < FIELD.x[0] - 0.6 || xs > FIELD.x[1] + 0.6 || z < FIELD.z[0] - 0.6 || z > FIELD.z[1] + 0.6, b = bank(x, z), tr = trackAt(x, z), verge = tr < 4.4 ? smooth(1.3, 2.0, tr) * smooth(4.4, 2.6, tr) + 0.3 * smooth(0.4, 0.15, tr) : 0, patch = smooth(0.35, 0.75, vnoise(x * 0.4, z * 0.4, 803));
      const grow = Math.max(smooth(0.04, 0.16, b) * 0.8, verge * 1.0, out && tr > 2 ? 0.07 : 0) * (0.3 + 1.0 * patch); if (hash(i, j, 804) > grow) continue;
      const e = hash(i, j, 805), f = hash(i, j, 806), bush = e > 0.93, far = dd > NEAR, h = bush ? 0.12 + 0.14 * f : 0.06 + 0.17 * f * f, tone = 0.8 + 0.35 * hash(i, j, 807), green = !bush && e < 0.14; put((bush ? 2 : 0) + (far ? 1 : 0), x, z, h, h * (bush ? 0.9 : 0.75), e * 40, tone * (green ? 0.20 : bush ? 0.50 : 0.70), tone * (green ? 0.27 : bush ? 0.40 : 0.555), tone * (green ? 0.10 : bush ? 0.27 : 0.34));
    }
    if (high < CROP) for (let i = Math.floor((cx - CROP) / GAP); i <= (cx + CROP) / GAP; i++) for (let j = Math.floor((cz - CROP) / LINE); j <= (cz + CROP) / LINE; j++) {   // rows of the neighbours' stubble and green
      const h0 = hash(i, j, 811), z = (j + h0) * LINE, x = i * GAP + (hash(i, j, 812) - 0.5) * 0.035 - 0.15 * z, d = Math.hypot(x - cx, z - cz), dd = Math.hypot(d, high); if (dd > CROP - 4 * h0 || h0 > 1.1 - 0.75 * smooth(4, CROP, dd) || !seen(x, z, d)) continue;
      const xs = across(x, z); if (xs > FIELD.x[0] - 1 && xs < FIELD.x[1] + 1 && z > FIELD.z[0] - 1 && z < FIELD.z[1] + 1 || trackAt(x, z) < 2.4) continue;
      const a = areaAt(x, z), green = a === 'strip-n1' || a === 'green-s'; if (!green && a !== 'strip-n2' && a !== 'strip-e1' && a !== 'strip-s1') continue; if (vnoise(x * 0.5, z * 0.5, 813) < 0.27) continue;
      const f = hash(i, j, 814), wide = 1 + 0.9 * smooth(4, CROP, dd); if (green) put(4, x, z, 0.09 + 0.07 * f, 0.10 * wide, f * 40, 0.17 + 0.07 * f, 0.26 + 0.06 * f, 0.085); else put(4, x, z, 0.06 + 0.06 * f, 0.075 * wide, f * 40, 0.66 + 0.2 * f, 0.52 + 0.15 * f, 0.30 + 0.1 * f);
    }
    kinds.forEach((q, k) => { q.count = n[k]; q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; }); group.userData.stats = [...n]; return true;
  };
  return group;
}

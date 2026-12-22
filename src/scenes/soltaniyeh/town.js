// Round the site: the low outbuildings on its south-east and west sides (OpenStreetMap's outlines; one storey, heights
// from photos), the street, the small town's flat-roofed houses, and the bare hills far off.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, BoxGeometry, Color, MeshStandardMaterial, MeshBasicMaterial, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';
import { BUILDINGS, STREET } from './osm.js';
import { wall, deck, fromPos, osm } from './plan.js';
import { heightAt } from './land.js';
import { shared } from './shared.js';
import { Matrix4 } from 'three';

export const meta = {
  id: 'soltaniyeh/town', name: { fa: 'خانه‌های شهر و کوه‌های دور', en: 'The town and the far hills' }, kind: 'building', place: 'soltaniyeh', made: 'code',
  size: { w: 5200, d: 5200, h: 136 }, sources: ['places/soltaniyeh/NOTES.md', 'OpenStreetMap (ODbL)'], budget: { tris: 16000 },
};
export function build(ctx) {
  const S = shared(ctx), r = rng(321), list = [], cols = [], G = new Group(); G.name = meta.id;
  const tones = ['#b89e80', '#c2ad91', '#a88f74', '#cdbba0', '#9d8a73', '#d6cab6', '#b5a48d'];
  const push = (g0, col) => { const g = g0.index ? g0.toNonIndexed() : g0; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); list.push(g); const c = new Color(col).multiplyScalar(0.85 + r() * 0.25); for (let i = 0; i < g.attributes.position.count; i++) cols.push(c.r, c.g, c.b); };
  for (const P of BUILDINGS) {
    const area = P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), h = 3.6 + r() * 0.7, col = '#b99c74';
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], [p, q] = area > 0 ? [b, a] : [a, b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = new Matrix4().makeRotationY(Math.atan2(-(q[1] - p[1]), q[0] - p[0])).setPosition((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2), holes = []; for (let x = -L / 2 + 2; x < L / 2 - 1.6; x += 3.2) holes.push([[x - 0.5, 1], [x - 0.5, 2.4], [x + 0.5, 2.4], [x + 0.5, 1]].map(([u, v]) => ({ x: u, y: v }))); push(wall(-L / 2, L / 2, -0.4, h, 0.3, holes).applyMatrix4(M), col); push(wall(-L / 2, L / 2, 0.8, 2.6, 0.05).applyMatrix4(M.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.32))), '#3c3a38'); });
    push(deck(P, h - 0.25), '#a7977d');
  }
  const hit = (x, z) => { const a = -Math.cos(16.4 * Math.PI / 180) * x + Math.sin(16.4 * Math.PI / 180) * z, b = Math.sin(16.4 * Math.PI / 180) * x + Math.cos(16.4 * Math.PI / 180) * z; return a > -140 && a < 262 && b > -112 && b < 330; };
  const add = (x, z, w, d, h, rot, col) => { const g = new BoxGeometry(w, h + 0.8, d); g.rotateY(rot); g.translate(x, heightAt(x, z) + (h - 0.8) / 2, z); push(g, col); };
  const cluster = (e, n, c, sx, sz) => { const [cx, cz] = osm(e, n); for (let i = 0; i < c; i++) { const x = cx + (r() + r() - 1) * sx, z = cz + (r() + r() - 1) * sz; if (hit(x, z)) continue; const rot = -0.286 + (r() - 0.5) * 0.12, w = 7 + r() * 11, d = 6 + r() * 9, h = r() < 0.25 ? 6.2 + r() : 3.1 + r() * 0.9, col = tones[Math.floor(r() * 7)]; add(x, z, w, d, h, rot, col); if (r() < 0.6) add(x + w * 0.55, z + d * (r() - 0.5), 0.3, d * 1.4, 2.2, rot, tones[Math.floor(r() * 7)]); if (r() < 0.2) add(x - w * 0.2, z, w * 0.3, d * 0.35, h + 1.8, rot, '#d9d2c4'); } };
  cluster(-215, 60, 60, 90, 190); cluster(-330, -80, 60, 150, 160); cluster(40, -230, 60, 230, 110); cluster(300, -210, 30, 130, 100); cluster(-120, -330, 50, 250, 120); cluster(-420, 220, 40, 160, 160); cluster(120, -480, 40, 300, 120);
  const g = mergeGeometries(list); g.setAttribute('color', new Float32BufferAttribute(cols, 3));
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = S.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp2; varying vec3 vWn2;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp2 = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn2 = objectNormal;');
    // windows on the houses: dark by day, one here and there lit at night
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vWp2; varying vec3 vWn2; float gWin = 0.0, gOn = 0.0;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (length(vWp2.xz) > 125.0 && abs(vWn2.y) < 0.4) { vec2 t = normalize(vec2(vWn2.z, -vWn2.x)), q = vec2(dot(vWp2.xz, t), vWp2.y), cell = floor(q / vec2(3.4, 3.1)), f = fract(q / vec2(3.4, 3.1));
          gWin = step(0.36, f.x) * step(f.x, 0.64) * step(0.32, f.y) * step(f.y, 0.7); gOn = step(0.8, fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.13, 0.15), gWin * 0.85); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.66, 0.32) * gWin * gOn * uLamp * 0.8;');
  };
  const T = new Mesh(g, m); T.receiveShadow = true; G.add(T); G.userData.houses = T;
  // the street
  { const pos = []; for (let i = 0; i < STREET.length - 1; i++) { const [ax, az] = STREET[i], [bx, bz] = STREET[i + 1], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, k = Math.ceil(L / 8), Q = (t, s) => { const x = ax + dx * t - dz * s, z = az + dz * t + dx * s; return [x, heightAt(ax + dx * t, az + dz * t) + 0.35, z]; }; for (let j = 0; j < k; j++) { const a = Q(j * L / k, -5.5), b = Q((j + 1) * L / k, -5.5), c = Q((j + 1) * L / k, 5.5), d = Q(j * L / k, 5.5); pos.push(...a, ...c, ...b, ...a, ...d, ...c); } } const s = new Mesh(fromPos(pos), new MeshStandardMaterial({ color: 0x4e4d4b, roughness: 0.95 })); s.receiveShadow = true; G.add(s); }
  // the hills: one strip, coloured by the haze
  { const n = noise2(921, 64), seg = 420, R = 2600, pos = [], colA = [], idx = []; for (let i = 0; i <= seg; i++) { const t = i / seg, a = t * Math.PI * 2, big = Math.exp(-(((t - 0.44) / 0.05) ** 2)) + 0.7 * Math.exp(-(((t - 0.6) / 0.06) ** 2)) + 0.5 * Math.exp(-(((t - 0.08) / 0.07) ** 2)), f = (q) => fbm(n, q * 40, 0.5, 5), w = Math.min(1, t * 12, (1 - t) * 12), e = f(t) * w + f(0) * (1 - w), h = R * 0.012 * (0.3 + 2.4 * big + 1.1 * e) + 16; pos.push(Math.sin(a) * R, -12, Math.cos(a) * R, Math.sin(a) * R, h, Math.cos(a) * R); const s = 0.9 + 0.3 * (fbm(n, t * 60, 7.5, 3) - 0.5); colA.push(1, 1, 1, s, s, s); if (i < seg) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(pos, 3)); q.setAttribute('color', new Float32BufferAttribute(colA, 3)); q.setIndex(idx); const mm = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide }); G.add(new Mesh(q, mm)); G.userData.hills = mm; }
  return G;
}

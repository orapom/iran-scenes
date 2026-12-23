// All animals of the city drawn together: one shape per kind, pose and fineness, each animal its own colour, size and time; those on the way follow their
// path. L: [{ kind, pose, x, y, z, rot, scale?, path? }]; a path is { p: [[x, z]...], s: where along it (m), side: m, v: m/s }.
import { Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, CanvasTexture, Quaternion, Vector3 } from 'three';
import { cattle } from './cattle.js';
import { goat } from './goat.js';
import { sheep } from './sheep.js';
import { dog } from './dog.js';
import { hide } from './hide.js';
import { hash } from '../mesh.js';
import { along } from './path.js';
const MAKE = { cattle, goat, sheep, dog }, COAT = { cattle: ['#4a3b30', '#2f2722', '#6a4f3c', '#83664c', '#3a3029', '#a3896a'], goat: ['#3a332d', '#574a3e', '#2a2521', '#7f6a55', '#b9a88e'], sheep: ['#efe4cf', '#d8c6a6', '#c9b594', '#9a7f62', '#efe6d6'], dog: ['#d0b48c', '#b8946a', '#8f7355', '#e0cfae'] }, LEN = { cattle: 1.6, goat: 0.8, sheep: 0.85, dog: 0.6 };
export function herds(L, ground, phone) {
  const G = new Group(), mat = hide(), by = new Map(), m4 = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3(), U = new Vector3(0, 1, 0), c = new Color(); G.name = 'herds';
  L.forEach((a, i) => { a.i = i; a.scale ??= 0.9 + 0.18 * hash(i, 3); a.col = COAT[a.kind][Math.floor(hash(i, 8) * COAT[a.kind].length)]; a.w = [hash(i, 5) * 6.28, a.path ? a.path.v / a.scale * (a.kind === 'cattle' ? 4.2 : 6.6) : 0, a.pose === 'graze' ? 0.09 : 0.05]; const k = a.kind + '|' + a.pose; if (!by.has(k)) by.set(k, []); by.get(k).push(a); });
  const mesh = (k, fine, n) => { const [kind, pose] = k.split('|'), g = MAKE[kind](pose, fine); g.setAttribute('iW', new InstancedBufferAttribute(new Float32Array(n * 3), 3)); const m = new InstancedMesh(g, mat, n); m.setColorAt(0, c.set('#ffffff')); m.count = 0; m.frustumCulled = false; m.castShadow = fine === true; m.receiveShadow = true; m.name = `${k}|${fine ? 'near' : fine === 0 ? 'dot' : 'far'}`; G.add(m); return m; };
  const sets = [...by].map(([k, l]) => ({ l, dot: mesh(k, 0, l.length), far: null, near: null, k }));
  // soft shade under each
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sh = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(cv), color: 0x0a0704, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), L.length); sh.frustumCulled = false; sh.name = 'herds-shade'; G.add(sh);
  const put = (m, a, n) => { q.setFromAxisAngle(U, a.rot); m.setMatrixAt(n, m4.compose(v.set(a.x, a.y, a.z), q, s.setScalar(a.scale))); m.geometry.attributes.iW.setXYZ(n, ...a.w); m.setColorAt(n, c.set(a.col)); }, flat = (a) => { const l = LEN[a.kind] * a.scale; q.setFromAxisAngle(U, a.rot); sh.setMatrixAt(a.i, m4.compose(v.set(a.x, a.y + 0.015, a.z), q, s.set(l * 0.75, 1, l * 1.35))); };
  L.forEach(flat);
  const go = (a, dt) => { along(a, dt); a.y = ground(a.x, a.z); };
  const NEAR = phone ? 12 : 20; let clock = 0; const walkers = L.filter((a) => a.path); for (const a of walkers) go(a, 0.001);
  // near ones in full, those some way off simpler, the rest a few faces; none behind the eye
  function sort(p, cam) { let cast = false; const e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], fl = Math.hypot(fx, fz), steep = fl < 0.6; for (const S of sets) { const N = [0, 0, 0]; for (const a of S.l) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz, a.y - p.y); a.at = null; if (d > 330 || (!steep && d > 9 && (dx * fx + dz * fz) / fl < d * 0.25)) continue; const k = d < NEAR ? 0 : d < 62 ? 1 : 2, name = ['near', 'far', 'dot'][k], m = S[name] ||= mesh(S.k, k === 0 ? true : k === 1 ? false : 0, S.l.length); put(m, a, N[k]); a.at = [m, N[k]++]; } ['near', 'far', 'dot'].forEach((k, i) => { const m = S[k]; if (!m) return; if (!i && m.count !== N[i]) cast = true; if (!m.count && !N[i]) return; m.count = N[i]; m.visible = N[i] > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.iW.needsUpdate = true; }); } return cast; }
  return { group: G, list: L, walkers, update(dt, cam) { const p = cam.position; for (const a of walkers) { if (Math.hypot(a.x - p.x, a.z - p.z) > 260) { a.path.s += a.path.v * dt; continue; } go(a, dt); flat(a); if (a.at) { const [m, n] = a.at; q.setFromAxisAngle(U, a.rot); m.setMatrixAt(n, m4.compose(v.set(a.x, a.y, a.z), q, s.setScalar(a.scale))); m.instanceMatrix.needsUpdate = true; } } sh.instanceMatrix.needsUpdate = walkers.length > 0; clock -= dt; if (clock <= 0) { clock = 0.25; return sort(p, cam); } return false; } };
}

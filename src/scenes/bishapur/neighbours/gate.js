// The door to the palace's neighbours (madrasa, postern, block building, laid-out blocks): what must be there from the start is light (the ground
// of the madrasa, unseen boxes for explore mode); their stones are fetched and laid when the eye comes within some 260 m.
import { BufferGeometry, Color, Group, Mesh } from 'three';
import { stoneMat } from '../mats.js';
import { groundSheets } from './madrasa-floor.js';
import { proxies } from './masses.js';
import { PLACES } from './plan.js';
import { turfMat } from '../palace/turf.js';

// the bank's finer ground (bank/ground.js) has no turf of its own: round the block building it gets the same coat, with the bare gravel (b087)
const dim = new Color(), APRON = [402, 640, -374, -296];
function clip(g) { const p = g.attributes.position, I = g.index, n = I ? I.count : p.count, o = []; for (let i = 0; i < n; i += 3) { const a = I ? I.getX(i) : i, x = p.getX(a), z = p.getZ(a); if (x > APRON[0] - 9 && x < APRON[1] && z > APRON[2] - 9 && z < APRON[3] + 9) o.push(a, I ? I.getX(i + 1) : i + 1, I ? I.getX(i + 2) : i + 2); } const c = new BufferGeometry(); for (const k of ['position', 'normal', 'uv']) if (g.attributes[k]) c.setAttribute(k, g.attributes[k]); c.setIndex(o); return o.length ? c : null; }

export function neighbours({ whole, detail, turf, ground, camera }, { scene, real = scene, renderer, onshow, bank }) {
  if (whole) return { on: false, busy: false, ground: () => [], solids: () => [], update() {}, applyColors() {} };   // (270: city/complete.js builds what stood then)
  let G = null, asked = false, on = false, last = null, coat = null, skin = null, solid = null, sheets = null; const pause = () => new Promise((r) => setTimeout(r)), root = new Group(), far = (p, m) => PLACES.some(([x, z]) => Math.hypot(x - p.x, z - p.z, Math.max(0, p.y - 8)) < m);
  const earth = stoneMat(detail, '#e2d8c4', { scale: 0.8, amp: 0.5, bump: 0.3, roughness: 1, vertexColors: true, bounce: true });
  root.name = 'neighbours-land'; scene.add(root);
  // the madrasa's ground: its floor and the banks outside, those under the turf's own coat
  const land = () => { if (!sheets) { sheets = groundSheets().map((g, i) => { const m = new Mesh(g, earth); m.receiveShadow = true; m.name = 'madrasa-land-' + i; root.add(m); return m; }); const t = new Mesh(sheets[1].geometry, turf); t.receiveShadow = true; t.renderOrder = 2; t.userData.noCollide = true; root.add(t); } return sheets; };
  async function load() {
    const m = await import('./index.js'); land(); await pause(); G = await m.build({ detail }, pause); if (last) colours(...last);
    G.userData.near(camera); try { await renderer.compileAsync(G, camera, real); } catch {} scene.add(G); onshow(); }
  const colours = (night, day, dark) => { last = [night, day, dark]; if (skin) skin.userData.night.value = night; for (const m of [earth, ...(G?.userData.mats || [])]) m.userData.bounce.value.copy(day).multiplyScalar(m === earth || m === G?.userData.mats[1] ? 0.85 : 0.62).lerp(dim.copy(dark).multiplyScalar(0.5), night); };
  return {
    get on() { return on; }, get busy() { return asked && !G?.parent; }, ground: () => land(), solids: () => [solid ||= proxies(false)],
    update(cam) { const p = cam.position; if (!asked && far(p, 260)) { asked = true; load(); } on = !!G?.parent && far(p, 48); if (!coat && on && bank.model?.parent) { const m = turfMat(ground, APRON, 16, true, 'vec3(0.93, 0.83, 0.68)'); m.userData.k.value = 1; skin = m; m.userData.night.value = last?.[0] ?? 0; const L = []; for (const q of bank.ground()) q.traverse((e) => { if (e.isMesh && e.geometry) L.push(clip(e.geometry)); }); coat = L.filter(Boolean).map((g) => { const c = new Mesh(g, m); c.receiveShadow = true; c.renderOrder = 1; c.userData.noCollide = true; root.add(c); return c; }); } if (sheets) root.visible = far(p, 700); if (G?.parent) { G.visible = far(p, 420); if (G.visible) G.userData.near(cam); } },
    applyColors: colours,
  };
}

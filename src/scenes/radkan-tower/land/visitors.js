// The people. On cold clear mornings a small crowd waits on the north-west side for the sun to come through both doors: some sit on the
// ground in front, some stand to the sides (photos c12, c05). By day a few visitors walk about; at night two people with a lamp. All come
// from the shared people library.
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, AdditiveBlending, MathUtils } from 'three';
import { makePeople } from '../../../lib/people.js';
import { at, DOOR_AZ } from '../frame.js';

export const meta = {
  id: 'radkan-tower/visitors', name: { fa: 'بازدیدکنندگان', en: 'Visitors' }, kind: 'person', place: 'radkan-tower', made: 'code',
  size: { w: 60, d: 60, h: 1.8 }, sources: ['photos c12, c05, a06', 'src/lib/people/README.md'], budget: { tris: 160000 },
};
const RAD = Math.PI / 180, VIEW = at(DOOR_AZ + 180, 37);
// where: degrees right of the way to the door, metres from the camera
const spot = (deg, d) => { const a = (DOOR_AZ + deg) * RAD; return { x: VIEW[0] + Math.sin(a) * d, z: VIEW[1] - Math.cos(a) * d }; };
const toDoor = (p) => Math.atan2(-p.x, -p.z);
const DAWN = [
  // in front, on the ground: below the door in the picture
  [-9.5, 4.4, 'sitCross', 'coat', 'man'], [-5.2, 4.9, 'sitCross', 'coatW', 'woman'], [4.6, 4.6, 'sitCross', 'jacket', 'man'], [8.8, 5.0, 'sitCross', 'chador', 'woman'], [12.6, 4.3, 'sitCross', 'coat', 'man'],
  // to the left
  [-15.4, 10.4, 'phone', 'coat', 'man'], [-18.6, 8.6, 'stand', 'coatW', 'woman'], [-22.6, 9.8, 'stand', 'jacket', 'man'], [-26.4, 7.8, 'phone', 'chador', 'woman'], [-31.6, 8.4, 'stand', 'coat', 'oldman'], [-12.6, 12.6, 'stand', 'boyLong', 'boy'],
  // to the right
  [15.2, 10.8, 'phone', 'coatW', 'woman'], [18.8, 9.0, 'stand', 'coat', 'man'], [21.4, 9.4, 'stand', 'girlScarf', 'girl'], [26.0, 11.4, 'phone', 'jacket', 'man'], [30.2, 7.8, 'stand', 'chador', 'woman'],
  // two that have gone nearer
  [-21, 24, 'stand', 'coat', 'man'], [18.6, 27, 'phone', 'coatW', 'woman'],
];
const TOP = { sitCross: 0.9, stand: 1.75, phone: 1.75, walk: 1.75 };
export function build(ctx) {
  const g = new Group(); g.name = 'visitors'; const still = !!ctx.STILL, cam = ctx.camera, sets = {};
  const make = { // each crowd is made when it is first wanted
    dawn: () => makePeople({ palette: 'winter', seed: 11, still, camera: cam, lod: { near: 11, far: 32 }, points: DAWN.map(([a, d, pose, outfit, body], i) => { const p = spot(a, d); return { ...p, y: 0, rot: toDoor(p) + ((i * 37) % 11 - 5) * 0.035, pose, outfit, body, variant: i % 2, colors: { bottom: ['#232428', '#2b2a2c', '#1d1f26'][i % 3], ...(outfit === 'girlScarf' ? { top: '#5b3a40' } : {}) } }; }) }),
    dusk: () => makePeople({ palette: 'city', seed: 21, still, camera: cam, lod: { near: 9, far: 30 }, points: DAWN.filter((_, i) => i > 4 && i % 2).map(([a, d, pose, , ], i) => { const p = spot(a, d); return { ...p, y: 0, rot: toDoor(p) + 0.1 * (i % 3 - 1), pose }; }) }),
    day: () => makePeople({ palette: 'city', seed: 5, still, camera: cam, count: 7, lod: { near: 9, far: 30 }, area: { poly: [[-34, 4], [-26, -26], [2, -42], [24, -38], [30, -14], [19, -8], [6, -19], [-12, -16], [-19, -3]] }, groups: { pair: 0.5 } }),
    cold: () => makePeople({ palette: 'winter', seed: 6, still, camera: cam, count: 6, lod: { near: 9, far: 30 }, area: { poly: [[-34, 4], [-26, -26], [2, -42], [24, -38], [30, -14], [19, -8], [6, -19], [-12, -16], [-19, -3]] }, groups: { pair: 0.5 } }),
    night: () => makePeople({ palette: 'winter', seed: 9, still, camera: cam, lod: { near: 9, far: 30 }, points: [{ x: -13.6, y: 0, z: -14.6, rot: 2.3, pose: 'stand', outfit: 'coat', body: 'man' }, { x: -12.7, y: 0, z: -15.3, rot: -0.9, pose: 'stand', outfit: 'coatW', body: 'woman' }] }),
  };
  // the lamp on the ground beside the two at night, and the light it throws
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,.9)'); q.addColorStop(0.12, 'rgba(255,196,120,.42)'); q.addColorStop(0.45, 'rgba(255,176,96,.1)'); q.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128);
  const pool = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, toneMapped: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(-13.4, 0.07, -15.2); pool.visible = false; pool.renderOrder = 3; pool.userData.noCollide = true; g.add(pool);
  const lamp = new Mesh(new PlaneGeometry(0.16, 0.22), new MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false, fog: false, side: 2 })); lamp.position.set(-13.4, 0.14, -15.2); lamp.visible = false; lamp.userData.noCollide = true; g.add(lamp);
  let on = null, fill = 0, changed = null;
  function show(k) { if (k === on) return; on = k; if (k && !sets[k]) { const p = sets[k] = make[k](); p.group.traverse((o) => { o.userData.noCollide = true; if ((o.isInstancedMesh || o.isBatchedMesh) && !o.material?.transparent) o.castShadow = true; }); g.add(p.group); } for (const n in sets) sets[n].group.visible = n === k; changed?.(); }
  g.userData.onchange = (f) => { changed = f; };
  g.userData.people = () => (on && sets[on] ? sets[on].people.map((p) => ({ x: p.x, z: p.z, top: (TOP[p.pose] ?? 1.7) * (/boy|girl/.test(p.body || '') ? 0.73 : 1) })) : []);
  g.userData.applyColors = (col, night, sky) => {
    const a = sky?.sunAlt ?? (night > 0.5 ? -30 : 0.65), m = +(sky?.date || '2026-12-22').slice(5, 7), cold = m > 10 || m < 4, morning = (sky?.minutes ?? 409) < 720;
    show(a < -8 ? 'night' : a < 9 ? (morning ? (cold ? 'dawn' : 'dusk') : cold ? 'cold' : 'dusk') : cold ? 'cold' : 'day'); if (!sets[on]) return;
    fill = MathUtils.clamp((-a - 3) / 6, 0, 1); lamp.visible = pool.visible = on === 'night'; const dim = 0.16 * MathUtils.clamp((14 - a) / 12, 0, 1) * (1 - fill); if (on === 'night') sets[on].setFill(0.2 * fill, 0.155 * fill, 0.11 * fill); else sets[on].setFill(dim, dim * 0.92, dim); sets[on].applyColors(col, night);
  };
  g.userData.update = (t, dt, cam_) => { if (on && sets[on]) sets[on].update(t, dt, cam_); }; return g;
}

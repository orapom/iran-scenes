// The Shahsevan summer camp by the stream: four alachigh (the nearest open, to be entered), two ridge tents, the dry
// stone fold for the flock, the leaning fence posts along the bank, a log footbridge, water drums and churns, a hearth,
// and the people of the camp. Where things stand is in CAMP (terrain.js), so the land knows where it is trodden bare.
import { BoxGeometry, CylinderGeometry, SphereGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Color, Vector3, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, AdditiveBlending } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { makePeople } from '../../lib/people.js';
import { alachigh, tentMaterials } from './alachigh.js';
import { ridgeTent, clothMaterial } from './ridge-tent.js';
import { hazed, boulderGeometry, rockMaterial } from './props.js';
import { CAMP } from './terrain.js';

const DEG = Math.PI / 180;
const tint = (g, hex) => { const c = new Color(hex), a = []; g = g.index ? g.toNonIndexed() : g; for (let i = 0; i < g.attributes.position.count; i++) a.push(c.r, c.g, c.b); g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };

function glowTexture() {
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(255,200,130,1)'); grd.addColorStop(0.25, 'rgba(255,170,90,0.4)'); grd.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// everything of the tents that shares a material becomes one mesh (the materials read the place inside a tent from vL,
// so each keeps its own coordinates in an attribute)
function mergeStill(group) {
  const by = new Map(), gone = [];
  group.updateMatrixWorld(true);
  for (const tent of group.children.slice()) { if (!tent.isGroup) continue; gone.push(tent);
    tent.traverse((o) => { if (!o.isMesh) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.setAttribute('aL', g.attributes.position.clone()); g.applyMatrix4(o.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aL', 'color'].includes(k)) g.deleteAttribute(k);
      if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); }); }
  for (const t of gone) group.remove(t);
  for (const [m, list] of by) { const mesh = new Mesh(mergeGeometries(list), m); mesh.userData.noCollide = true; group.add(mesh); }
}

export function camp(L, tex, { still = false } = {}) {
  const group = new Group(), posts = [], mats = tentMaterials(tex), cloth = clothMaterial(tex), r = rng(1717), o = new Object3D(), c = new Color();
  const low = (x, z, R) => { let y = 1e9; for (let k = 0; k < 8; k++) y = Math.min(y, L.land(x + Math.cos(k * 0.785) * R, z + Math.sin(k * 0.785) * R)); return y; };
  const glowMat = new SpriteMaterial({ map: glowTexture(), color: 0x000000, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
  for (const t of CAMP.tents) {
    const a = alachigh(tex, mats, t); a.position.set(t.x, t.open ? L.land(t.x, t.z) + 0.02 : low(t.x, t.z, t.R) + 0.03, t.z); a.rotation.y = t.door * DEG; group.add(a);
    // the walls, as posts round the foot, the doorway left free
    for (let k = 0; k < 44; k++) { const q = k / 44 * Math.PI * 2, w = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); if (t.open && w < 0.21) continue; posts.push([t.x + Math.sin(q + t.door * DEG) * t.R * 0.93, t.z + Math.cos(q + t.door * DEG) * t.R * 0.93, 0.18]); }
    if (t.open) { const lx = (x, z) => [t.x + x * Math.cos(t.door * DEG) + z * Math.sin(t.door * DEG), t.z - x * Math.sin(t.door * DEG) + z * Math.cos(t.door * DEG)]; posts.push([...lx(0.75, -0.2), 0.2]); for (let k = -2; k <= 2; k++) { const q = Math.PI + k * 0.32; posts.push([...lx(Math.sin(q) * t.R * 0.76, Math.cos(q) * t.R * 0.76), 0.35]); }
      const sp = new Sprite(glowMat); sp.position.set(...(([x, z]) => [x, a.position.y + 0.9, z])(lx(0, t.R * 0.9))); sp.scale.setScalar(4); group.add(sp); }
  }
  mergeStill(group);
  for (const t of CAMP.ridge) {
    const a = ridgeTent(cloth, t); a.position.set(t.x, low(t.x, t.z, t.W / 2), t.z); a.rotation.y = t.rot * DEG; group.add(a);
    const s = Math.sin(t.rot * DEG), k = Math.cos(t.rot * DEG); for (let i = -t.L / 2; i <= t.L / 2; i += 0.6) for (const w of [-t.W / 2, -t.W / 4, 0, t.W / 4, t.W / 2]) posts.push([t.x + w * k + i * s, t.z - w * s + i * k, 0.35]);
  }
  // the fold: a horseshoe of loose stones two or three courses high, open toward the camp
  const f = CAMP.fold, geo = boulderGeometry(23, 1), stones = new InstancedMesh(geo, rockMaterial(tex), 640), greys = ['#8d877e', '#7c776f', '#9a9287', '#857a6e', '#6f6b66'].map((h) => new Color(h));
  let n = 0;
  for (let k = 0; k < 640; k++) {
    const a = 0.75 + r() * 4.9, q = 1 + 0.08 * Math.sin(a * 3) + (r() - 0.5) * 0.05, course = Math.floor(r() * 3.6), x = f.x + Math.cos(a + 1.35) * f.rx * q, z = f.z + Math.sin(a + 1.35) * f.rz * q, s = 0.17 + r() * 0.15;
    o.position.set(x + (r() - 0.5) * 0.35, L.land(x, z) + 0.05 + course * 0.23 * (0.8 + 0.3 * Math.sin(a * 5)), z + (r() - 0.5) * 0.35); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(s * 1.2, s * 0.85, s); o.updateMatrix(); stones.setMatrixAt(n, o.matrix); stones.setColorAt(n, c.copy(greys[k % 5]).multiplyScalar(0.8 + r() * 0.35)); n++;
    if (k % 6 === 0) posts.push([x, z, 0.4]);
  }
  stones.frustumCulled = false; group.add(stones);
  // the fence along the far bank: stakes of every length and lean, weathered grey-brown
  const wood = hazed(new MeshStandardMaterial({ roughness: 1, vertexColors: true }));
  const stake = tint(new CylinderGeometry(0.032, 0.05, 1, 6, 3).translate(0, 0.5, 0), '#ffffff'); { const p = stake.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.05 * Math.sin(p.getY(i) * 3.3)); stake.computeVertexNormals(); }
  const at = []; let acc = 0;
  for (let i = 2; i < L.river.pts.length - 2; i++) {
    const p = L.river.pts[i], q = L.river.pts[i + 1]; acc += p.distanceTo(q); if (p.y < -112 || p.x < -75) continue; if (acc < 1.5) continue; acc = -r() * 1.3;
    let nx = -(q.y - p.y), nz = q.x - p.x; const l = Math.hypot(nx, nz); nx /= l; nz /= l; if (nz > 0) { nx = -nx; nz = -nz; }   // toward the camp's side
    const d = L.river.w[i] * 0.5 + 1.5 + r() * 0.4, x = p.x + nx * d, z = p.y + nz * d; if (Math.abs(x - CAMP.bridge.x) < 2.6 && z > -56) continue; at.push([x, z]);
  }
  const fence = new InstancedMesh(stake, wood, at.length);
  at.forEach(([x, z], k) => { o.position.set(x, L.land(x, z) - 0.12, z); o.rotation.set((r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4); const w = 0.8 + r() * r() * 1.3; o.scale.set(w, 1.1 + r() * 0.55, w); o.updateMatrix(); fence.setMatrixAt(k, o.matrix); fence.setColorAt(k, c.set('#5c5046').multiplyScalar(0.6 + r() * 0.7)); posts.push([x, z, 0.06]); });
  fence.frustumCulled = false; group.add(fence);
  // the footbridge: three logs and rough planks across the stream
  const B = CAMP.bridge, i0 = L.river.pts.reduce((b, p, i) => (Math.hypot(p.x - B.x, p.y - B.z) < Math.hypot(L.river.pts[b].x - B.x, L.river.pts[b].y - B.z) ? i : b), 0), P = L.river.pts[i0], Q = L.river.pts[i0 + 2], ang = Math.atan2(Q.y - P.y, Q.x - P.x), span = L.river.w[i0] + 3.4, by = Math.max(L.land(P.x + Math.sin(ang) * span / 2, P.y - Math.cos(ang) * span / 2), L.land(P.x - Math.sin(ang) * span / 2, P.y + Math.cos(ang) * span / 2)) + 0.06, bits = [];
  for (const x of [-0.6, 0, 0.6]) bits.push(tint(new CylinderGeometry(0.09, 0.11, span, 8).rotateX(Math.PI / 2).translate(x, 0, 0), '#5a4a3a'));
  for (let z = -span / 2 + 0.15; z < span / 2; z += 0.2) bits.push(tint(new BoxGeometry(1.65 + r() * 0.2, 0.045, 0.17).rotateY((r() - 0.5) * 0.1).translate((r() - 0.5) * 0.08, 0.115 + r() * 0.012, z), r() < 0.5 ? '#76654f' : '#665744'));
  bits.push(tint(new BoxGeometry(1.6, 0.012, span - 0.1).translate(0, 0.088, 0), '#2a221a'));   // brushwood under the planks: no gap for a foot, or for the walking grid
  const bridge = new Mesh(mergeGeometries(bits), wood); bridge.position.set(P.x, by, P.y); bridge.rotation.y = -ang; group.add(bridge);
  // things about the camp: drums, white cans, a wash bowl, churn, firewood and the hearth
  const T = [], put = (g, hex, x, z, y = 0) => T.push(tint(g.translate(x, L.land(x, z) + y, z), hex));
  for (const [x, z, h] of [[-15.2, -62.4, '#2c5a9c'], [-15.9, -63.1, '#2c5a9c'], [-29.4, -69, '#7a4a30'], [2, -66.6, '#7d8f9c']]) { put(new CylinderGeometry(0.28, 0.28, 0.86, 16), h, x, z, 0.42); put(new CylinderGeometry(0.29, 0.29, 0.03, 16), h, x, z, 0.62); posts.push([x, z, 0.3]); }
  for (let k = 0; k < 7; k++) { const x = 1 + r() * 2.4, z = -66 + r() * 1.4; put(new CylinderGeometry(0.13, 0.14, 0.36, 10), k % 3 ? '#e4e4dc' : '#5b7fae', x, z, 0.17); put(new CylinderGeometry(0.05, 0.05, 0.08, 8), '#c23a2c', x, z, 0.38); }
  put(new CylinderGeometry(0.42, 0.3, 0.16, 20), '#b9bcbc', -4.4, -61, 0.08);
  for (let k = 0; k < 16; k++) put(new CylinderGeometry(0.035, 0.045, 0.7 + r() * 0.5, 5).rotateZ(1.57 + (r() - 0.5) * 0.2).rotateY((r() - 0.5) * 0.6), '#6a5642', -18.3 + (r() - 0.5) * 0.3, -66 + (k % 5) * 0.09, 0.05 + Math.floor(k / 5) * 0.08);
  for (let k = 0; k < 9; k++) put(boulderGeometry(60 + k, 2).scale(0.15 + r() * 0.05, 0.13, 0.13).deleteAttribute('uv'), '#5f5b57', -5.2 + Math.cos(k * 0.7) * 0.42, -57.6 + Math.sin(k * 0.7) * 0.42, 0.05);
  put(new CylinderGeometry(0.36, 0.42, 0.04, 14), '#2a2725', -5.2, -57.6, 0.03);
  for (const g of T) g.deleteAttribute('uv');
  group.add(new Mesh(mergeGeometries(T), hazed(new MeshStandardMaterial({ roughness: 0.75, vertexColors: true }))));
  // the people: women in long skirts and scarves at the washing and the hearth, herdsmen with the flock, old men at tea
  const t0 = CAMP.tents[0], face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z),
    // the library draws an outfit without asking whose body it is for, so each person's is named here
    dress = { woman: 'manteau', oldwoman: 'manteau', man: 'jacket', oldman: 'jacket', boy: 'boyLong' }, bright = [['#8a2436', '#e6d3a0'], ['#4b3a78', '#c8433a'], ['#2f6148', '#e8c860'], ['#a8482c', '#e9e2d2']]; let nw = 0;
  const at2 = (x, z, tx, tz, q) => { const f = /woman/.test(q.body) ? bright[nw++ % 4] : null; return { x, z, y: L.land(x, z) + (q.lift || 0), rot: face(x, z, tx, tz), outfit: dress[q.body], ...(f ? { colors: { top: f[0], acc: f[1] } } : {}), ...q }; };
  const folk = makePeople({
    palette: 'village', seed: 31, still, camera: new Vector3(0, 4, 0), lod: { near: 14, far: 45 }, ground: (x, z) => L.land(x, z),
    points: [
      at2(-6.2, -58.4, -5.2, -57.6, { pose: 'sitCross', body: 'woman' }), at2(-4.3, -58.3, -5.2, -57.6, { pose: 'sitCross', body: 'oldwoman' }), at2(-4.9, -61.6, -4.4, -61, { pose: 'stand', body: 'woman' }),
      at2(-12.6, -58.8, -7, -52, { pose: 'stand', body: 'oldman' }), at2(3.6, -66.4, 1, -66, { pose: 'stand', body: 'woman' }), at2(-20.5, -66.8, -14, -60, { pose: 'stand', body: 'man' }),
      at2(16.5, -79.5, 22, -88, { pose: 'stand', body: 'man' }), at2(29, -104, 20, -112, { pose: 'stand', body: 'boy' }), at2(-33.5, -61, -36, -62, { pose: 'sitCross', body: 'oldman' }),
      at2(t0.x - 1.35, t0.z + 0.55, t0.x, t0.z, { pose: 'sitCross', body: 'oldman', lift: 0.05 }), at2(t0.x + 1.0, t0.z + 0.95, t0.x, t0.z, { pose: 'sitCross', body: 'man', lift: 0.05 }),
    ],
  });
  group.add(folk.group);
  return {
    group, posts, deck: bridge, folk,
    colors(col, night) { mats.colors(night); glowMat.color.setRGB(0.5, 0.28, 0.12).multiplyScalar(night * 0.55); folk.applyColors(col, night); folk.setFill?.(0.16 * night, 0.1 * night, 0.05 * night); },
    update(t, dt, camera) { folk.update(t, dt, camera); const d = Math.hypot(camera.position.x - CAMP.tents[0].x, camera.position.z - CAMP.tents[0].z); glowMat.opacity = (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1)) * Math.min(1, Math.max(0, (d - 7) / 14)); }   // a bloom for the far view only,
  };
}

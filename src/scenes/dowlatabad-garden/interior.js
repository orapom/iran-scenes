// Inside the hashti pavilion, where visitors go (first pass, 22 Dec 2026): through the orsi's middle sash into the
// talar (the orsi room), 6.1 m wide and 2.5 m deep behind the window, and on through a pointed arch into the octagonal
// hall under the windcatcher: an octagon 8 m across with a tall pointed niche in each of its other seven sides, an
// octagonal stone pool with a jet in its middle, a ring of plaster vaulting (karbandi) narrowing to the mouth of the
// windcatcher's shaft, and the shaft itself rising dark overhead. Walls of pale lime plaster over a stone dado;
// floors of buff stone. By night the room is lit warm from below. Plan after the published plans of the pavilion
// (hall under the tower, talar before it toward the garden); sizes fitted to the front (pavilion.js) and the tower.
// Not yet: the side rooms, the stairs, the upper rooms behind the loggias, the back (north) talar and its orsi,
// the real karbandi pattern and the room's own fittings.
import {
  Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, Mesh, Group,
  MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, Vector2, DoubleSide, BackSide, Float32BufferAttribute,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { persianArch } from './orsi.js';

export const meta = {
  id: 'dowlatabad-garden/interior', name: { fa: 'درون تالار هشتی', en: 'Inside the hashti pavilion' },
  kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 8.7, d: 11, h: 20 },
  sources: ['refs c37, w22 (the orsi and the room behind it); plan: the hall under the windcatcher with its pool'],
  budget: { tris: 12000 },
};

// local frame: x across, y up, z toward the garden, the front face at z = 0 (the pavilion adds ZF)
export const HALL = { floor: 0.35, talar: [-3.05, 3.05, -0.56, -3.0], cz: -7, ap: 4.0, wallH: 8.0, mouth: 2.05, mouthY: 10.4, top: 21 };

function plasterTex() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(904);
  g.fillStyle = '#e6dccb'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,100,80' : '255,250,240'},${0.03 + r() * 0.04})`; g.beginPath(); g.arc(r() * S, r() * S, 1 + r() * 10, 0, 6.3); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; return t;
}
// the vault ring: a star net of plaster ribs (karbandi) drawn on its face, ribs pale over soft shade
function karbandiTex() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#ddd1bd'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#f6efe2'; g.lineWidth = 5;
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const x = i * W / n;
    g.beginPath(); g.moveTo(x, H); g.lineTo(x + W / n, 0); g.stroke();
    g.beginPath(); g.moveTo(x, H); g.lineTo(x - W / n, 0); g.stroke();
  }
  g.strokeStyle = 'rgba(120,96,70,0.35)'; g.lineWidth = 2;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n; g.beginPath(); g.moveTo(x, H * 0.5); g.lineTo(x, H); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; return t;
}

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
const arch = (w, yb, spring, rise) => persianArch(-w / 2, w / 2, yb, spring, rise, 12, 0.15);
// a wall panel (local u across, y up), with an arched hole, facing +z, then placed
function wallWithHole(L, H, hole, t = 0.3) {
  const s = new Shape(); s.moveTo(-L / 2, 0); s.lineTo(-L / 2, H); s.lineTo(L / 2, H); s.lineTo(L / 2, 0); s.closePath();
  if (hole) { const h = new Path(); hole.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); }
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -t);
  return g.toNonIndexed();
}
const place = (g, x, y, z, ry) => { g.rotateY(ry); g.translate(x, y, z); return g; };

export function build({ U, litPatch } = {}) {
  const G = new Group(), { floor: F, cz, ap, wallH, mouth, mouthY, top } = HALL;
  const plaster = new MeshStandardMaterial({ map: plasterTex(), roughness: 0.95, metalness: 0 });
  plaster.map.repeat.set(0.4, 0.4);
  const stone = new MeshStandardMaterial({ color: 0xcdb894, roughness: 0.8, metalness: 0 });
  const vault = new MeshStandardMaterial({ map: karbandiTex(), roughness: 0.95, metalness: 0, side: DoubleSide });
  vault.map.repeat.set(2, 1);
  if (litPatch) { litPatch(plaster, U, 'in-plaster', 0.9); litPatch(stone, U, 'in-stone', 0.8); litPatch(vault, U, 'in-vault', 1.2); }
  const walls = [], floors = [], dado = [];
  const side = 2 * ap * Math.tan(Math.PI / 8);   // 3.31 m

  // ---- the talar: side walls, a ceiling under the orsi's head, the back wall with the arch into the hall
  const [tx0, tx1, tz0, tz1] = HALL.talar, tw = tx1 - tx0, td = tz0 - tz1;
  walls.push(place(wallWithHole(td, 9.0, null, 0.25), tx0, F, (tz0 + tz1) / 2, Math.PI / 2));
  walls.push(place(wallWithHole(td, 9.0, null, 0.25), tx1, F, (tz0 + tz1) / 2, -Math.PI / 2));
  walls.push(box(tx0, tx1, F + 9.0, F + 9.3, tz1, tz0));
  walls.push(place(wallWithHole(tw + 0.5, 9.0, arch(side - 0.3, 0, 5.2, 1.6), 0.3), 0, F, tz1 + 0.3, 0));
  floors.push(box(tx0, tx1, F - 0.1, F, tz1 - 0.05, tz0 + 0.02));
  dado.push(box(tx0 + 0.25, tx0 + 0.3, F, F + 1.0, tz1, tz0), box(tx1 - 0.3, tx1 - 0.25, F, F + 1.0, tz1, tz0));

  // ---- the octagonal hall: seven faces each with a tall pointed niche 1 m deep; the front face opens to the talar
  for (let k = 1; k < 8; k++) {
    const a = k * Math.PI / 4, nx = Math.sin(a), nz = Math.cos(a), x = nx * ap, z = cz + nz * ap;
    const nw = side - 1.0, hole = arch(nw, 0, 5.6, 1.5);
    // the face, seen from inside: it faces the centre (-n)
    walls.push(place(wallWithHole(side + 0.02, wallH, hole, 0.3), x, F, z, a + Math.PI));
    // the niche: back, sides, a half-vault on top
    const back = box(-nw / 2, nw / 2, 0, 7.4, -1.3, -1.0), sL = box(-nw / 2 - 0.3, -nw / 2, 0, 7.2, -1.3, 0), sR = box(nw / 2, nw / 2 + 0.3, 0, 7.2, -1.3, 0);
    const hood = box(-nw / 2 - 0.3, nw / 2 + 0.3, 7.2, 7.5, -1.3, 0);
    for (const g of [back, sL, sR, hood]) walls.push(place(g, x - nx * 0.3, F, z - nz * 0.3, a + Math.PI));
    dado.push(place(box(-side / 2, side / 2, 0, 1.0, -0.05, 0.0), x - nx * 0.31, F, z - nz * 0.31, a + Math.PI));
    floors.push(place(box(-nw / 2, nw / 2, -0.1, 0.02, -1.3, 0), x - nx * 0.3, F, z - nz * 0.3, a + Math.PI));
  }
  // the hall's floor: an octagon of stone
  { const g = new CylinderGeometry(ap / Math.cos(Math.PI / 8), ap / Math.cos(Math.PI / 8), 0.1, 8); g.rotateY(Math.PI / 8); g.translate(0, F - 0.05, cz); floors.push(g.toNonIndexed()); }
  // the vault: from the top of the walls up and in to the windcatcher's mouth, an octagonal ring of karbandi
  {
    const prof = []; for (let i = 0; i <= 10; i++) { const t = i / 10; prof.push(new Vector2(ap / Math.cos(Math.PI / 8) * (1 - t) + mouth * t, F + wallH + (mouthY - F - wallH) * Math.sin(t * Math.PI / 2))); }
    const g = new LatheGeometry(prof, 8, Math.PI / 8); g.translate(0, 0, cz);
    const vm = new Mesh(g, vault); G.add(vm);
    // the shaft overhead: dark, rising to the vents (seen from inside: normals in)
    const sh = new CylinderGeometry(mouth, mouth, top - mouthY, 8, 1, true); sh.rotateY(Math.PI / 8); sh.translate(0, (top + mouthY) / 2, cz);
    const sm = new Mesh(sh, new MeshStandardMaterial({ color: 0x6e5a44, roughness: 1, side: BackSide })); G.add(sm);
  }
  // ---- the pool: an octagonal stone kerb, dark water, a little jet
  const pool = [];
  { const R = 1.7, k = new CylinderGeometry(R, R, 0.32, 8, 1, true); k.rotateY(Math.PI / 8); k.translate(0, F + 0.16, cz); pool.push(k.toNonIndexed());
    const ring = new Shape(); for (let i = 0; i <= 8; i++) { const t = Math.PI / 8 + i * Math.PI / 4; const rr = (R + 0.25) / Math.cos(Math.PI / 8); i ? ring.lineTo(Math.cos(t) * rr, Math.sin(t) * rr) : ring.moveTo(Math.cos(t) * rr, Math.sin(t) * rr); }
    const hole = new Path(); for (let i = 0; i <= 8; i++) { const t = Math.PI / 8 + i * Math.PI / 4; const rr = (R - 0.05) / Math.cos(Math.PI / 8); i ? hole.lineTo(Math.cos(t) * rr, Math.sin(t) * rr) : hole.moveTo(Math.cos(t) * rr, Math.sin(t) * rr); }
    ring.holes.push(hole); const top2 = new ShapeGeometry(ring); top2.rotateX(-Math.PI / 2); top2.translate(0, F + 0.32, cz); pool.push(top2.toNonIndexed());
    pool.push(new CylinderGeometry(0.1, 0.14, 0.45, 10).translate(0, F + 0.1, cz).toNonIndexed()); }
  const water = new Mesh(new PlaneGeometry(3.3, 3.3).rotateX(-Math.PI / 2).translate(0, F + 0.2, cz), new MeshStandardMaterial({ color: 0x2c3a34, roughness: 0.08, metalness: 0.3 }));
  water.userData.noCollide = true; G.add(water);
  const jet = new Mesh(new CylinderGeometry(0.01, 0.03, 0.7, 6, 1, true).translate(0, F + 0.55 + 0.35, cz), new MeshBasicMaterial({ color: 0xeef4f4, transparent: true, opacity: 0.55, depthWrite: false }));
  jet.userData.noCollide = true; G.add(jet);

  const strip = (gs) => mergeGeometries(gs);
  const wm = new Mesh(strip(walls.map(worldUV)), plaster); wm.receiveShadow = true; G.add(wm);
  const fm = new Mesh(strip(floors.map(worldUV)), stone); fm.receiveShadow = true; G.add(fm);
  const dm = new Mesh(strip(dado.map(worldUV)), stone); G.add(dm);
  const pm = new Mesh(strip(pool.map(worldUV)), stone); G.add(pm);
  return { group: G, floor: fm, pool: pm, walls: wm };
}

// uv from the world position (plaster and stone are not directional): x+z across, y up, or x/z on flat floors
function worldUV(g) {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const flat = Math.abs(n.getY(i)) > 0.6;
    uv[i * 2] = flat ? p.getX(i) : p.getX(i) + p.getZ(i); uv[i * 2 + 1] = flat ? p.getZ(i) : p.getY(i);
  }
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}

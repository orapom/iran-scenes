// The island: small and set far aft on the starboard side, as on the newest class: a block of four levels with walls
// leaning inwards, the navigation bridge's band of tilted windows and primary flight control looking aft over the
// angled deck, the level of flat-faced radar arrays (one square face to each quarter, no rotating aerials), the
// enclosed tapering mast with its platforms, yard and white radomes, and the tall pole. About 26 m long, 10 m wide,
// ~27 m to the top deck and ~53 m to the pole's tip above the flight deck. No hull number, name or emblem on it.
// By night some of its amber floodlights still burn; others flicker and fail.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, BoxGeometry, CylinderGeometry,
  SphereGeometry, Color, InstancedMesh, Matrix4, Sprite, SpriteMaterial, AdditiveBlending, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DECK, ISLAND } from './hull.js';
import { steelMaterial } from './hull.js';
import { glowTexture } from '../../tex.js';

// a box whose walls lean inwards: footprint x0..x1, z0..z1 at y0, inset by `ins` at y1
function frustum(x0, x1, z0, z1, y0, y1, ins = 0.6, insZ = ins) {
  const b = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], t = [[x0 + ins, z0 + insZ], [x1 - ins, z0 + insZ], [x1 - ins, z1 - insZ], [x0 + ins, z1 - insZ]];
  const pos = [];
  const quad = (a, b2, c, d) => pos.push(...a, ...b2, ...c, ...a, ...c, ...d);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad([b[i][0], y0, b[i][1]], [t[i][0], y1, t[i][1]], [t[j][0], y1, t[j][1]], [b[j][0], y0, b[j][1]]);
  }
  quad([t[0][0], y1, t[0][1]], [t[3][0], y1, t[3][1]], [t[2][0], y1, t[2][1]], [t[1][0], y1, t[1][1]]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
const box = (cx, cy, cz, sx, sy, sz) => { const g = new BoxGeometry(sx, sy, sz); g.translate(cx, cy, cz); return g; };

export function buildIsland(U, underwater) {
  const group = new Group();
  const { x0, x1, z0, z1 } = ISLAND, Y = DECK;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const steel = [], dark = [], glass = [], white = [], radar = [];
  // the block, in three steps
  steel.push(frustum(x0, x1, z0, z1, Y, Y + 14.5, 0.9, 0.7));
  steel.push(frustum(x0 + 1.2, x1 - 0.6, z0 + 0.9, z1 - 0.6, Y + 14.5, Y + 20.5, 0.7, 0.5));
  steel.push(frustum(x0 + 2.5, x1 - 2.5, z0 + 1.2, z1 - 1.0, Y + 20.5, Y + 27, 0.8, 0.6));
  // balconies and catwalks round each level
  for (const [y, ix] of [[Y + 14.4, 0.4], [Y + 20.4, 1.0], [Y + 26.9, 2.2]]) {
    steel.push(box(cx, y, z0 + ix * 0.6 - 0.2, x1 - x0 - ix * 1.2 + 1.2, 0.35, 1.6));
    steel.push(box(cx, y, z1 - ix * 0.5 + 0.3, x1 - x0 - ix * 1.2 + 1.2, 0.35, 1.6));
    steel.push(box(x1 - ix + 0.4, y, cz, 1.6, 0.35, z1 - z0 - 0.5));
    dark.push(box(cx, y + 0.6, z0 + ix * 0.6 - 0.9, x1 - x0 - ix * 1.2 + 1.2, 1.0, 0.06));   // railings, seen as a dark line
  }
  // the lower block's own catwalk decks on its inboard and aft faces (the stacked ledges every photo shows), each with
  // a shaded underside and a railing; vertical ladders and cable trunks between them
  for (const y of [Y + 4.0, Y + 7.4, Y + 10.8]) {
    const k = (y - Y) / 14.5 * 0.9;
    steel.push(box(cx - 1.5, y, z0 + k - 0.55, x1 - x0 - 5, 0.3, 1.2));
    dark.push(box(cx - 1.5, y - 0.25, z0 + k - 0.3, x1 - x0 - 5, 0.22, 0.9));
    dark.push(box(cx - 1.5, y + 0.55, z0 + k - 1.1, x1 - x0 - 5, 0.07, 0.05));
    steel.push(box(x0 + k - 0.55, y, cz, 1.2, 0.3, z1 - z0 - 2));
  }
  for (const xx of [x0 + 5.5, x0 + 13.2, x1 - 4.2]) { dark.push(box(xx, Y + 7.5, z0 + 0.25, 0.5, 13, 0.25)); }
  steel.push(box(x0 + 9.5, Y + 9, z0 + 0.15, 2.2, 6, 0.5));   // a boxed trunk up the face
  // the bridge: tilted windows round the fore end and sides; primary flight control's windows aft and to port
  // the glazing in separate tilted panes with mullions between them, not one band
  const winBand = (xa, xb, z, y0, y1, out) => {
    const n = Math.max(2, Math.round((xb - xa) / 1.55)), w = (xb - xa) / n, parts = [];
    for (let k = 0; k < n; k++) { const g = new BoxGeometry(w - 0.28, y1 - y0, 0.3); g.rotateX(out * 0.22); g.translate(xa + w * (k + 0.5), (y0 + y1) / 2, z + out * 0.05); parts.push(g); }
    return mergeGeometries(parts);
  };
  glass.push(winBand(x0 + 3, x1 - 2, z0 + 1.35, Y + 17.4, Y + 19.6, -1));
  glass.push(winBand(x0 + 6, x1 - 4, z1 - 0.9, Y + 17.4, Y + 19.6, 1));
  for (let k = 0; k < 5; k++) { const g = new BoxGeometry(0.3, 2.2, 1.25); g.rotateZ(-0.22); g.translate(x1 - 1.05, Y + 18.5, z0 + 1.8 + k * 1.55); glass.push(g); }
  for (let k = 0; k < 4; k++) { const g = new BoxGeometry(0.3, 2.0, 1.25); g.rotateZ(0.22); g.translate(x0 + 1.5, Y + 18.4, z0 + 2.4 + k * 1.55); glass.push(g); }
  // projecting galleries under the bridge windows, on brackets, with rails
  for (const [zz, s2] of [[z0 + 0.1, -1], [z1 - 0.1, 1]]) {
    steel.push(box(cx, Y + 16.9, zz + s2 * 0.9, x1 - x0 - 2, 0.25, 1.8));
    dark.push(box(cx, Y + 17.9, zz + s2 * 1.75, x1 - x0 - 2, 0.06, 0.06)); dark.push(box(cx, Y + 17.4, zz + s2 * 1.75, x1 - x0 - 2, 0.05, 0.05));
    for (let x = x0 + 2; x < x1 - 1; x += 3) { const b = new BoxGeometry(0.2, 1.4, 1.3); b.rotateX(s2 * 0.75); b.translate(x, Y + 16.2, zz + s2 * 0.5); steel.push(b); }
  }
  glass.push(winBand(x0 + 1.5, x0 + 10, z0 + 0.95, Y + 11.2, Y + 13.4, -1));   // pri-fly, low and aft on the deck side
  // the flat radar faces: one to each quarter, square, set in the top level's walls and leaning back
  const face = (x, z, ry) => {
    const g = new CylinderGeometry(2.9, 2.9, 0.35, 6); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 6); g.rotateX(-0.2); g.rotateY(ry); g.translate(x, Y + 23.8, z); radar.push(g);
    const h = new CylinderGeometry(3.25, 3.25, 0.5, 6); h.rotateX(Math.PI / 2); h.rotateZ(Math.PI / 6); h.rotateX(-0.2); h.rotateY(ry); h.translate(x, Y + 23.8, z); h.translate(-Math.sin(ry) * 0.3, 0, -Math.cos(ry) * 0.3); steel.push(h);
  };
  face(x1 - 3.9, z0 + 1.6, Math.PI * 0.25 + Math.PI); face(x1 - 3.9, z1 - 1.3, -Math.PI * 0.25 + Math.PI * 0);
  face(x0 + 3.9, z0 + 1.6, -Math.PI * 0.25 + Math.PI); face(x0 + 3.9, z1 - 1.3, Math.PI * 0.25);
  // the mast: an enclosed tapering tower, its platforms, the yard, the pole
  const mx = cx + 1.0, mz = cz + 0.3;
  steel.push(frustum(mx - 3.0, mx + 3.0, mz - 2.6, mz + 2.6, Y + 27, Y + 38, 0.9, 0.8));
  steel.push(frustum(mx - 2.1, mx + 2.1, mz - 1.8, mz + 1.8, Y + 38, Y + 45.5, 0.7, 0.6));
  steel.push(box(mx, Y + 38.1, mz, 10.5, 0.45, 9.0)); steel.push(box(mx, Y + 45.6, mz, 7.5, 0.4, 6.5)); steel.push(box(mx, Y + 33.0, mz, 8.0, 0.35, 7.0));
  for (const yy of [38.1, 45.6, 33.0]) dark.push(box(mx, Y + yy + 0.6, mz, yy === 45.6 ? 7.5 : yy === 38.1 ? 10.5 : 8.0, 0.05, 0.05));
  steel.push(box(mx + 0.5, Y + 43.2, mz, 1.2, 0.5, 15.0));   // the yard, athwartships
  for (const s of [-1, 1]) { steel.push(box(mx + 0.5, Y + 42.4, mz + s * 6.6, 0.25, 1.6, 0.25)); }
  { const p = new CylinderGeometry(0.22, 0.42, 7.5, 8); p.translate(mx, Y + 49.3, mz); steel.push(p); }
  { const p = new CylinderGeometry(0.1, 0.18, 4.0, 6); p.translate(mx, Y + 54.6, mz); dark.push(p); }
  // radomes and domes
  const dome = (x, y, z, r) => { const g = new SphereGeometry(r, 20, 12); g.translate(x, y, z); white.push(g); const s = new CylinderGeometry(r * 0.5, r * 0.6, 1.2, 10); s.translate(x, y - r * 0.8, z); steel.push(s); };
  dome(x0 + 4.0, Y + 28.6, z0 + 2.6, 1.35); dome(x1 - 4.5, Y + 28.6, z1 - 2.2, 1.35); dome(mx + 2.4, Y + 39.8, mz - 2.2, 1.1);
  dome(mx - 2.6, Y + 39.8, mz + 2.4, 1.1); dome(x0 + 2.2, Y + 22.0, z1 - 1.0, 0.9); dome(mx, Y + 46.6, mz, 0.8);
  // the top of the mast: a big radome over the platform, aerials hung from the yard
  dome(mx, Y + 47.6, mz, 1.6);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = new CylinderGeometry(0.05, 0.05, 2.2 + k * 0.6, 4); a.translate(mx + 0.5, Y + 42.4 - k * 0.3, mz + s * (2.5 + k * 1.6)); dark.push(a); }
  // window rows round the lower levels: small, dark, few (the newest islands have few)
  for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 6; k++) { const w = new BoxGeometry(1.1, 0.8, 0.2); w.translate(x0 + 4 + k * 3.4, Y + 4.5 + lv * 3.3, z0 + 0.62 + (lv * 3.3 + 4) * 0.7 / 14.5); glass.push(w); }
  // small gear: aerials, lamps, the boxes of the gallery
  for (let i = 0; i < 9; i++) { const a = new CylinderGeometry(0.06, 0.08, 3 + (i % 3), 5); a.translate(x0 + 2 + i * 2.6, Y + 27 + 1.6 + (i % 3) * 0.5, z0 + 1.5 + (i % 2) * 6); dark.push(a); }
  steel.push(box(x0 - 0.4, Y + 2.0, cz, 1.2, 4.0, 6.5));

  const steelM = underwater(steelMaterial(U, { tint: [0.86, 0.87, 0.89] }), U, { tag: 'isl' });
  const darkM = underwater(new MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.6, metalness: 0.3 }), U, { tag: 'isd' });
  const glassM = underwater(new MeshStandardMaterial({ color: 0x0b1216, roughness: 0.08, metalness: 0.6, emissive: 0x000000 }), U, { tag: 'isg' });
  const whiteM = underwater(new MeshStandardMaterial({ color: 0xd6d5cf, roughness: 0.55 }), U, { tag: 'isw' });
  const radarM = underwater(new MeshStandardMaterial({ color: 0x3c4046, roughness: 0.4, metalness: 0.25 }), U, { tag: 'isr' });
  for (const [list, m] of [[steel, steelM], [dark, darkM], [glass, glassM], [white, whiteM], [radar, radarM]]) {
    const g = mergeGeometries(list.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); group.add(new Mesh(g, m));
  }

  // the floodlights: amber lamps on the island's faces and the mast; by night some burn, some flicker, some fail
  const lamps = [];
  const lampAt = [[x0 + 0.2, Y + 13, z0 + 3], [x0 + 0.2, Y + 13, z0 + 7], [x0 + 6, Y + 14.6, z0 - 0.2], [x0 + 14, Y + 14.6, z0 - 0.2],
    [x1 - 5, Y + 14.6, z0 - 0.2], [x1 + 0.2, Y + 20, cz], [x0 + 3, Y + 4.2, z0 - 0.3], [x0 + 16, Y + 7.6, z0 - 0.3], [x0 + 9, Y + 16.6, z0 - 0.8]];
  const glow = glowTexture();
  for (const [i, p] of lampAt.entries()) {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: 0xffb35a, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
    s.position.set(...p); s.scale.setScalar(5); s.userData = { seed: i * 1.37, mode: [0, 0, 1, 0, 2, 0, 1, 2, 0][i] };   // 0 burning, 1 flickering, 2 dead
    lamps.push(s); group.add(s);
  }
  const red = new Sprite(new SpriteMaterial({ map: glow, color: 0xff3020, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  red.position.set(mx, Y + 56.8, mz); red.scale.setScalar(3.5); group.add(red);
  let night = 0;
  return {
    group,
    update(t, n) {
      night = n;
      for (const s of lamps) {
        const { seed, mode } = s.userData;
        let on = mode === 0 ? 1 : mode === 1 ? (Math.sin(t * 7.3 + seed * 9) + Math.sin(t * 13.1 + seed * 4) > 0.6 ? 1 : 0.12) * (Math.sin(t * 0.31 + seed) > -0.3 ? 1 : 0) : 0;
        s.material.opacity = on * night * 0.95; s.visible = night > 0.02 && on > 0;
      }
      red.material.opacity = night * (Math.sin(t * 2.2) > 0 ? 0.9 : 0.15); red.visible = night > 0.02;
      glassM.emissive.setRGB(0.12, 0.065, 0.025).multiplyScalar(night * (0.6 + 0.4 * Math.sin(t * 9.1) * Math.sin(t * 3.7)));
    },
    applyColors() {},
  };
}

// 400 BC: the mud-brick wall round the precinct with its towers and gates, a camp fire with its smoke and torches.
import { MeshStandardMaterial, CylinderGeometry, BoxGeometry, Mesh, Group, Sprite, SpriteMaterial, ConeGeometry, MeshBasicMaterial, AdditiveBlending } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2, fbm, cloudTexture } from '../../tex.js';
import { canvas, tex } from './tex.js';
import { at, sOfX } from './path.js';

export const meta = {
  id: 'naqsh-e-rostam/precinct', name: { fa: 'باروی خشتی محوطه', en: 'Mud-brick precinct wall' }, kind: 'building', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 192, d: 90, h: 6.5 }, sources: ['NOTES.md#precinct'], budget: { tris: 3000 },
};
// mud brick under a worn mud plaster, one tile 8 m wide and 8 m high from the ground up: courses of brick where
// the plaster has fallen, runnels washed down from the top, a damp darker band at the foot
function mudTexture() {
  const W = 512, H = 512, PPM = 64, c = canvas(W, H), g = c.getContext('2d'), n = noise2(9502, 64), m = noise2(9503, 64);
  const img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4, hy = (H - y) / PPM, u = x / W, v = y / H;
    const f = fbm(n, u * 16, v * 16, 4), pl = fbm(m, u * 6, v * 6, 4);
    const row = Math.floor(hy / 0.12), off = (row % 2) * 0.2, bu = (x / PPM + off) % 0.4;
    const bare = pl < 0.42;                                       // the plaster gone, bricks showing
    let val = 0.8 + (f - 0.5) * 0.22;
    if (bare) { val -= 0.05; if (bu < 0.015 || (hy % 0.12) < 0.012) val -= 0.12; val += (fbm(n, row * 1.7, Math.floor((x / PPM + off) / 0.4) * 2.3, 1) - 0.5) * 0.12; }
    const run = Math.pow(1 - Math.abs(2 * fbm(m, u * 40, v * 1.2, 2) - 1), 6);   // runnels
    val -= run * 0.12 * (hy < 4.6 ? 1 : 0);
    val -= Math.max(0, 1 - hy / 1.1) * 0.16;                     // damp foot
    val += Math.max(0, hy - 4.4) * 0.06 * (hy < 5.2 ? 1 : 0);     // the sun-bleached coping
    d[k] = 200 * val; d[k + 1] = 178 * val; d[k + 2] = 142 * val; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return tex(c, true, true);
}
export function precinct(groundY, patch) {
  const footZ = (x) => at(sOfX(x)).z;
  // The precinct wall on the report's line (Persepolis III, p. 58, Figs. 2, 4): the south side runs roughly parallel to
  // the cliff 60-80 m out, almost 200 m long, its two ends turning back to abut the cliff, the gates near the cliff
  // at the ends, not in the front. The towered enclosure it traces is assumed Sasanian, but it gives strong evidence
  // of an Achaemenid wall round the same precinct (Wall III): it is built here as Achaemenid mud brick with square
  // towers like the Persepolis fortification's, 4 m thick with a battered face, a wall-walk and a plain rounded parapet.
  const parts = [], H = 2.7, T = 4.0, z0 = 82, xa = -58, xb = 134;
  const front = (x) => z0 + (x - xa) * 0.035;      // the line bends a little away from the cliff toward the east
  const box = (w, h, d, x, z, a = 0, y0 = null) => { const g = new BoxGeometry(w, h, d); const yb = y0 ?? groundY(x, z) - 1.2; g.translate(0, h / 2, 0); g.rotateY(a); g.translate(x, yb, z); parts.push(g); return g; };
  // a curtain: battered (narrower at the top) as two stacked boxes, a parapet with a rounded top on its outer edge
  const curtain = (x0, z0_, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0_), a = Math.atan2(-(z1 - z0_), x1 - x0), mx = (x0 + x1) / 2, mz = (z0_ + z1) / 2, yb = Math.min(groundY(x0, z0_), groundY(x1, z1), groundY(mx, mz)) - 1.2;
    box(L, 2.4, T, mx, mz, a, yb); box(L, H - 1.2, T - 0.5, mx, mz, a, yb + 2.4);
    const ox = -Math.sin(a) * (T / 2 - 0.55), oz = -Math.cos(a) * (T / 2 - 0.55);
    box(L, 0.7, 0.6, mx + ox, mz + oz, a, yb + H + 1.2);
    const c = new CylinderGeometry(0.3, 0.3, L, 6, 1); c.rotateZ(Math.PI / 2); c.rotateY(a); c.translate(mx + ox, yb + H + 1.9, mz + oz); parts.push(c);
  };
  // the south side in curtains between square towers (7, ~31 m apart, as the traced enclosure's spacing)
  const TX = []; for (let i = 0; i < 7; i++) TX.push(xa + i * (xb - xa) / 6);
  for (let i = 0; i < 6; i++) curtain(TX[i] + 3, front(TX[i] + 3), TX[i + 1] - 3, front(TX[i + 1] - 3));
  for (const x of TX) { const z = front(x); box(7.0, H + 3.6, 8.0, x, z + 2.2); box(7.6, 0.5, 8.6, x, z + 2.2, 0, groundY(x, z + 2.2) - 1.2 + H + 3.6); }
  // the side walls back to the cliff, each with its gate between two towers near the cliff
  for (const [x, dir] of [[xa, -1], [xb, 1]]) {
    const zc = footZ(x) + 6, zg = zc + 14;
    curtain(x, front(x) - 3, x, zg + 4);
    curtain(x, zg - 4, x, zc);
    box(7, H + 3.8, 6, x, zg + 6.8); box(7, H + 3.8, 6, x, zg - 6.8);
  }
  const geo = mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g));
  const uv = geo.attributes.uv, p = geo.attributes.position, nrm = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) { const nx = Math.abs(nrm.getX(i)), x = p.getX(i), z = p.getZ(i), y = p.getY(i); uv.setXY(i, (x * Math.abs(nrm.getZ(i)) + z * nx) / 8, (y - groundY(x, z) + 0.3) / 8); }
  const mat = patch(new MeshStandardMaterial({ map: mudTexture(), roughness: 1, metalness: 0 }), 'mud');
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  // a fire and its smoke before the tower
  const smoke = [];
  const sm = new SpriteMaterial({ map: cloudTexture(77), color: 0xbab3a8, transparent: true, opacity: 0.35, depthWrite: false });
  for (let i = 0; i < 6; i++) { const s = new Sprite(sm.clone()); s.userData.k = i; smoke.push(s); }
  const grp = new Group(); grp.add(m); smoke.forEach((s) => grp.add(s));
  const fx = -6, fz = 104, fy = groundY(fx, fz); let flames;
  // the camp fire: a ring of stones and the flames; torches in brackets on the gate towers
  { const fp = [], fl = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, g = new BoxGeometry(0.3, 0.2, 0.25); g.rotateY(a); g.translate(fx + Math.cos(a) * 0.55, fy + 0.1, fz + Math.sin(a) * 0.55); fp.push(g); }
    for (let i = 0; i < 4; i++) { const g = new ConeGeometry(0.34 - i * 0.05, 1.0 + i * 0.2, 6); g.translate(fx + (i - 1.5) * 0.16, fy + 0.6 + i * 0.08, fz + (i % 2) * 0.1); fl.push(g); }
    for (const x of [TX[0] + 4.2, TX[1] - 4.2]) { const z = front(x) + 2.6; const g = new ConeGeometry(0.14, 0.45, 6); g.translate(x, groundY(x, z) + 2.6, z + 0.3); fl.push(g); const p2 = new BoxGeometry(0.1, 0.6, 0.1); p2.translate(x, groundY(x, z) + 2.2, z + 0.2); fp.push(p2); }
    const stones = new Mesh(mergeGeometries(fp.map((g) => g.toNonIndexed())), patch(new MeshStandardMaterial({ color: 0x5c534a, roughness: 1 }), 'fstone'));
    flames = new Mesh(mergeGeometries(fl.map((g) => g.toNonIndexed())), new MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false }));
    grp.add(stones, flames); }
  return {
    group: grp,
    update(t) { flames.scale.y = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17.3) * 0.05; flames.position.y = fy * (1 - flames.scale.y); smoke.forEach((s) => { const k = ((t * 0.08 + s.userData.k / 6) % 1); s.position.set(fx + k * 6, fy + 1 + k * 16, fz - k * 2); s.scale.set(2 + k * 9, 1 + k * 4, 1); s.material.opacity = 0.32 * Math.sin(k * Math.PI); }); },
  };
}
export const build = (ctx = {}) => precinct(ctx.groundY || (() => 0), ctx.patch || ((m) => m)).group;

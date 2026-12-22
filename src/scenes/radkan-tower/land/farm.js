// The farm north-west of the enclosure: two long sheds with blue-green sheet roofs, a store and a small house, a yard wall; a lamp
// or two at night (satellite view; behind the wall on photos o08, c04).
import { Mesh, Group, Sprite, SpriteMaterial, CanvasTexture } from 'three';
import { SHEDS, HOUSES, FARM_WALL } from './plan.js';
import { height } from './heights.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/farm', name: { fa: 'دامداری کنار برج', en: 'Farm beside the tower' }, kind: 'building', place: 'radkan-tower', made: 'code',
  size: { w: 150, d: 182, h: 5 }, sources: ['places/radkan-tower/SOURCES.md', 'photos o08, c04'], budget: { tris: 900 },
};
export function build() {
  const B = new Boxes(), g = new Group(); g.name = 'farm'; const lamps = [];
  const house = ({ a, b, w, h, c }, shed) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, nx = -uz, nz = ux, mx = (a[0] + b[0]) / 2 + nx * w / 2, mz = (a[1] + b[1]) / 2 + nz * w / 2, y = height(mx, mz) - 0.2, t = Math.atan2(-uz, ux), P = (s, o, q) => [mx + ux * s + nx * o, y + q, mz + uz * s + nz * o];
    B.box(mx, y, mz, l / 2, h, w / 2, t, shed ? 0xb3a893 : 0xc9b79b, !shed); const col = B.k.set(c).clone(), H = l / 2 + 0.35, W = w / 2 + 0.4, rise = shed ? 1.5 : 0.25, len = Math.hypot(W, rise);
    if (shed) for (const s of [-1, 1]) { B.quad(P(-H, s * W, h - 0.05), P(H, s * W, h - 0.05), P(H, 0, h + rise), P(-H, 0, h + rise), [nx * s * rise / len, W / len, nz * s * rise / len], col); for (const e of [-1, 1]) B.quad(P(e * l / 2, -w / 2, h), P(e * l / 2, w / 2, h), P(e * l / 2, 0, h + rise * 0.96), P(e * l / 2, 0, h + rise * 0.96), [ux * e, 0, uz * e], B.k.set(0xa99c86).clone()); }
    else B.box(mx, y + h, mz, l / 2 + 0.1, 0.3, w / 2 + 0.1, t, c);
    for (let s = -l / 2 + 2.5; s < l / 2 - 1; s += shed ? 4.5 : 2.6) for (const o of [-1, 1]) { const q = P(s, o * (w / 2 + 0.01), 0); B.box(q[0], y + (shed ? 1.7 : 1.1), q[2], 0.65, shed ? 0.7 : 1.0, 0.03, t, 0x2c2f31); }
    { const q = P(l / 2 + 0.01, 0, 0); B.box(q[0], y, q[2], 0.03, 2.3, 1.1, t, 0x51606a); lamps.push([q[0], y + h, q[2]]); }
  };
  SHEDS.forEach((s) => house(s, true)); HOUSES.forEach((s) => house(s, false));
  for (let i = 1; i < FARM_WALL.length; i++) { const [a, b] = [FARM_WALL[i - 1], FARM_WALL[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 12); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + 0.5) / n, z = a[1] + (b[1] - a[1]) * (k + 0.5) / n; B.box(x, height(x, z) - 0.3, z, l / n / 2, 2.3, 0.15, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0xa48766); } }
  const o = new Mesh(B.geometry(), landMaterial({ key: 'crescent', wrap: 0.05, color: '{ vec4 n = texture2D(uNoise, vP.xz * 0.6), f = texture2D(uNoise, vP.xz * 0.11); diffuseColor.rgb *= 0.62 + 0.4 * n.g + 0.3 * f.r; }' }, { vertexColors: true })); o.name = 'farm'; o.receiveShadow = true; o.matrixAutoUpdate = false; g.add(o);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), k = x.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, '#fff'); k.addColorStop(0.12, 'rgba(255,240,210,.8)'); k.addColorStop(0.4, 'rgba(255,220,160,.14)'); k.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = k; x.fillRect(0, 0, 64, 64);
  const m = new SpriteMaterial({ map: new CanvasTexture(c), color: 0xffd9a0, transparent: true, depthWrite: false, blending: 2, fog: false, toneMapped: false }), S = lamps.slice(0, 4).filter((_, i) => i !== 1).map((p) => { const s = new Sprite(m); s.position.set(...p); s.scale.setScalar(5); g.add(s); return s; });
  g.userData.lamps = (on) => { for (const s of S) s.visible = on > 0.02; m.opacity = on; }; return g;
}

// The star of light round the sun as a camera sees it (photo c12): it shows only as much as the sun's disc itself can be seen from
// where the visitor stands. That is worked out from the tower's shape: rays go from the eye to points of the disc, and each either passes
// clear of the tower, or through both doors, or is stopped. No clock is asked.
import { Sprite, SpriteMaterial, CanvasTexture, AdditiveBlending, Vector3, Color } from 'three';
import { T, DOOR_AZ, dir } from '../frame.js';
import { skyline } from './heights.js';
import { MUD_WALL } from './plan.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/glare', name: { fa: 'درخشش خورشید', en: 'Sun glare' }, kind: 'sky', place: 'radkan-tower', made: 'code',
  sources: ['photo c12', 'places/radkan-tower/NOTES.md#the-winter-sunrise-checked'],
};
const RAD = Math.PI / 180, A = dir(DOOR_AZ), HW = T.door.w / 2 - 0.11, HH = T.door.h - 0.06, RP = T.plinth.across / 2, RI = T.chamber.across / 2;
// the tower's outside radius at a height; negative above the tip
const outer = (y) => (y < T.plinth.h ? RP + 0.15 : y < T.eave.y ? T.columns.rCrown - 0.05 : T.eave.r * (T.apex - y) / (T.apex - T.eave.y));
export function clear(p, s) { // does the ray from p along s get past the tower?
  const h = s.x * s.x + s.z * s.z, b = p.x * s.x + p.z * s.z, R = 6.5, q = b * b - h * (p.x * p.x + p.z * p.z - R * R); if (q <= 0) return true;
  const w = Math.sqrt(q), t0 = Math.max(0, (-b - w) / h), t1 = (-b + w) / h; if (t1 <= 0) return true;
  for (let i = 0; i <= 90; i++) {
    const t = t0 + (t1 - t0) * i / 90, x = p.x + s.x * t, y = p.y + s.y * t, z = p.z + s.z * t, r = Math.hypot(x, z); if (y < 0) return false; if (r >= outer(y)) continue;
    const across = Math.abs(x * A[2] - z * A[0]); if (y > 0.02 && across < HW && y < HH) continue;      // in a doorway or straight between the two
    if (r < RI && y > 0.02 && y < T.chamber.h) continue; return false;                                     // in the chamber's air
  }
  return true;
}
const SPOTS = [[0, 0]]; for (let i = 0; i < 6; i++) SPOTS.push([Math.cos(i * 1.047) * 0.5, Math.sin(i * 1.047) * 0.5]); for (let i = 0; i < 10; i++) SPOTS.push([Math.cos(i * 0.628) * 0.92, Math.sin(i * 0.628) * 0.92]);
// how much of the disc is seen, 0..1. `size`: its half width in degrees (as drawn)
export function seen(eye, S, az, alt, size = 0.5, people = []) {
  let n = 0; const s = new Vector3(), h = Math.hypot(S.x, S.z), ux = -S.z / h, uz = S.x / h, sky = skyline(az, eye.y), e = Math.asin(S.y);
  for (const [a, b] of SPOTS) {
    const el = e + b * size * RAD; if (alt + b * size < sky) continue; const c = Math.cos(el), k = a * size * RAD; s.set(S.x / h * c + ux * k, Math.sin(el), S.z / h * c + uz * k);
    if (!clear(eye, s) || walled(eye, s) || people.some((m) => hides(m, eye, s))) continue; n++;
  }
  return n / SPOTS.length;
}
const walled = (p, s) => { for (let i = 1; i < MUD_WALL.length; i++) { const [a, b] = MUD_WALL[i - 1], dx = MUD_WALL[i][0] - a, dz = MUD_WALL[i][1] - b, d = s.x * dz - s.z * dx; if (Math.abs(d) < 1e-6) continue; const t = ((a - p.x) * dz - (b - p.z) * dx) / d, u = ((a - p.x) * s.z - (b - p.z) * s.x) / d; if (t > 0 && u >= 0 && u <= 1 && p.y + s.y * t < 1.9) return true; } return false; };
const hides = (m, p, s) => { const h = Math.hypot(s.x, s.z), dx = m.x - p.x, dz = m.z - p.z, t = (dx * s.x + dz * s.z) / (h * h); if (t <= 0.2) return false; return Math.hypot(dx - s.x * t, dz - s.z * t) < 0.19 && p.y + s.y * t < m.top; };

function star() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(5), o = S / 2; x.globalCompositeOperation = 'lighter';
  const disc = (R, st) => { const g = x.createRadialGradient(o, o, 0, o, o, R); for (const [k, s] of st) g.addColorStop(k, s); x.fillStyle = g; x.fillRect(0, 0, S, S); };
  disc(256, [[0, 'rgba(255,120,24,.50)'], [0.12, 'rgba(255,104,16,.30)'], [0.34, 'rgba(255,86,10,.09)'], [1, 'rgba(255,70,0,0)']]); disc(64, [[0, 'rgba(255,250,225,1)'], [0.36, 'rgba(255,232,150,.95)'], [0.6, 'rgba(255,176,50,.5)'], [1, 'rgba(255,130,20,0)']]);
  const ray = (a, L, w, k) => { x.save(); x.translate(o, o); x.rotate(a); const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(255,190,80,${k})`); g.addColorStop(0.3, `rgba(255,140,30,${k * 0.5})`); g.addColorStop(1, 'rgba(255,100,10,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, w); x.fill(); x.restore(); };
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI + 0.13; ray(a, 150 + r() * 92, 5.5, 0.75); } for (let i = 0; i < 26; i++) ray(r() * 6.28, 60 + r() * 90, 2.4, 0.35);
  return new CanvasTexture(c);
}
export function build() {
  const m = new SpriteMaterial({ map: star(), transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending, fog: false, toneMapped: false }), o = new Sprite(m); o.name = 'sun glare'; o.renderOrder = 20; o.frustumCulled = false; o.visible = false; o.userData.noCollide = true; o.raycast = () => {};
  const S = new Vector3(), c = new Color(); let sky = null, k = 0, share = 0;
  o.userData.applyColors = (col, night, s) => { sky = s; };
  o.userData.share = () => share;
  o.userData.update = (t, dt, cam, people) => {
    const alt = sky?.sunAlt ?? -9; if (alt < -1 || alt > 40) { o.visible = false; k = share = 0; return; }
    S.copy(sky.sunDir); share = seen(cam.position, S, sky.sunAz, alt, 0.5, people); const grey = /overcast|rain|snow|storm|fog|stratus|dust/.test(sky.weather || '') ? 0 : 1, to = Math.pow(share, 0.6) * grey * (alt < 4 ? 1 : 1 - 0.8 * Math.min(1, (alt - 4) / 16)); k = dt ? k + (to - k) * (1 - Math.exp(-dt * 14)) : to;
    o.visible = k > 0.01; o.position.copy(cam.position).addScaledVector(S, 50); const w = Math.tan(7.2 * RAD) * 100; o.scale.setScalar(w * (0.72 + 0.28 * k)); const y = Math.min(1, Math.max(0, alt / 18)); m.color.copy(c.setRGB(1, 0.84 + 0.16 * y, 0.62 + 0.38 * y)).multiplyScalar(k * 0.95);
  };
  return o;
}

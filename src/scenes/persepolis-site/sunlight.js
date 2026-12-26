// The site's daylight and moonlight through the day. The key light stands where the real sun (or moon) stands over Persepolis at the clock's hour (src/lib/sky.js), and with it goes all that lives
// off it: the site's shadow map, the palaces' own shadow pictures (sun-picture.js), the reliefs' carved shade (they read the light itself), the trees' lit side, the light thrown back by the sunlit
// ground, and what comes in by the doors and windows of the halls as built.
//  - A low sun is weak and warm, and gone while it stands behind the land: the skyline round the terrace is read off the elevation data (Kuh-e Rahmat in the east stands 9-11 degrees high, so the
//    morning sun reaches the terrace about an hour after sunrise; the plain in the west is open).
//  - The moon takes over only when the sun gives no light any more (3 to 8 degrees down), as bright as its phase and height make it: no jump.
//  - The shadows are drawn anew when the light has turned by half a degree; while the clock is dragged at most every GAP ms, and the last place is always caught up with.
import { Vector3, Color, MathUtils, WebGLRenderTarget, DepthTexture, DepthFormat, UnsignedShortType, LessEqualCompare, LinearFilter } from 'three';
import { phone } from './sheet-size.js';
import { lampU } from './stone.js';
import { toTerrace } from './frame.js';
import { demH } from './ground.js';
import { sunTurn } from './sun-picture.js';

const RAD = Math.PI / 180, smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;
export const dirOf = (bearing, alt, out = new Vector3()) => out.set(Math.sin(bearing * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD), -Math.cos(bearing * RAD) * Math.cos(alt * RAD));
// the light every material of the site was tuned under: a winter afternoon, bearing 220°, 32° up. The opening hour gives this sun back (OPENS); there every factor below is 1
export const REF = dirOf(220, 32), OPENS = { date: '2027-01-31', time: '14:30' };
export const MOON0 = dirOf(150, 48);   // without a clock (the old two-look sky): the moon high in the south-east
// the skyline: degrees above the level, every 5° of bearing, from the middle of the terrace
let LINE = null; const eye = new Vector3(110, 14, 120);   // (terrace metres; the height over the plain)
function skyline(bearing) {
  if (!LINE) { const d = new Vector3(); LINE = []; for (let b = 0; b < 360; b += 5) { toTerrace(...dirOf(b, 0).toArray(), d); let a = 0; for (let r = 250; r < 5200; r += 50) { const x = eye.x + d.x * r, z = eye.z + d.z * r; if (x < -390 || x > 4990 || Math.abs(z) > 2490) break; a = Math.max(a, Math.atan2(demH(x, z) - eye.y, r) / RAD); } LINE.push(a); } }
  const q = ((bearing % 360) + 360) % 360 / 5, i = Math.floor(q); return lerp(LINE[i % 72], LINE[(i + 1) % 72], q - i);
}
export { skyline };
// [height of the sun, strength (1 at 32°), colour]: weaker and warmer through more air. (The sky's grade warms the whole land besides)
const SUNC = [[0, 0.12, '#ffab7a'], [2, 0.34, '#ffbd90'], [5, 0.58, '#ffd0a6'], [10, 0.79, '#ffe0be'], [18, 0.93, '#ffebd0'], [32, 1, '#fff0dc'], [90, 1.06, '#fff4e6']].map(([a, k, c]) => [a, k, new Color(c)]), WARM = SUNC[5][2], MOONC = new Color(0x9fb4d8);
const sunAt = (a, out) => { let i = 1; while (i < SUNC.length - 1 && a > SUNC[i][0]) i++; const p = SUNC[i - 1], q = SUNC[i], k = MathUtils.clamp((a - p[0]) / (q[0] - p[0]), 0, 1); out.copy(p[2]).lerp(q[2], k); return lerp(p[1], q[1], k); };

const GAP = 70, TURNED = Math.cos(0.5 * RAD);
// ctx: the engine's; centre: the middle of the site's shadow map, site metres; still: no motion wanted, every picture stands for itself
export function siteLight({ lights, renderer, scene, STILL }, centre, half = 168) {
  const { key, hemi, back } = lights, FAR = 620, dir = new Vector3(), side = new Vector3(), ref = toTerrace(...REF.toArray(), new Vector3()), c = new Color(); let last = 0;
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); const sc = key.shadow.camera; sc.left = -half; sc.right = half; sc.near = 10; sc.far = 2 * FAR; sc.updateProjectionMatrix();
  if (phone && !key.shadow.map) { const m = key.shadow.map = new WebGLRenderTarget(4096, 4096), d = m.depthTexture = new DepthTexture(4096, 4096, UnsignedShortType); d.name = key.name + '.shadowMap'; d.format = DepthFormat; d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; }   // (as three.js makes it, but 16 bits deep, 2 cm of 1240 m: 32 MB for 64)
  key.shadow.bias = -0.2 / (sc.far - sc.near); key.shadow.normalBias = 0.12; key.target.position.copy(centre); scene.add(key.target);   // (the bias: 0.2 m of depth)
  // the picture holds a disc of the ground, `half` metres round, and 30 m of height over it: under a low sun a flat strip, so the finer
  const aim = (d) => { dir.copy(d); sc.top = Math.min(half, half * Math.max(0, d.y) + 30); sc.bottom = -sc.top; sc.updateProjectionMatrix(); key.position.copy(centre).addScaledVector(d, FAR); key.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; last = performance.now(); state.aimed++; };
  // how strongly each side of a hall (terrace east, west, south, north) sends day in, beside REF: the side toward the sun looks on sunlit ground and the bright half of the sky
  const face = (x, k) => 0.72 + 0.56 * k * Math.max(x, 0), sides = (k) => { const d = side, r = ref; lampU.sideW.value.set(face(d.x, k) / face(r.x, 1), face(-d.x, k) / face(-r.x, 1), face(d.z, k) / face(r.z, 1), face(-d.z, k) / face(-r.z, 1)); };
  const state = { aimed: 0, sun: 1, moon: 0, body: 'sun', dir };
  aim(REF); toTerrace(REF.x, REF.y, REF.z, side); lampU.keyT.value.copy(side); sides(1);
  // turns the light; returns how the hour stands: { n: night 0..1, sun: how much sunlight falls 0..1, lamps 0..1 }
  function apply(col, night, sky) {
    const real = sky?.realSunDir, n = night; let sun = 1 - n, moon = n, body = n > 0.5 ? 'moon' : 'sun', d = body === 'sun' ? REF : MOON0, k = 1, low = 0, dusk = 0, lamps = smooth(n, 0.5, 1);
    c.copy(WARM);
    if (real) {
      const a = sky.sunAlt, h = Math.max(skyline(sky.sunAz), -0.3); k = sunAt(a, c); sun = k * smooth(a, h - 0.3, h + 1.6);   // (the disc is half a degree wide, and the terrace is long: the light comes over the mountain bit by bit)
      const ma = sky.moonAlt; moon = smooth(-a, 3, 8) * Math.pow(sky.moonIllum, 1.5) * smooth(ma, skyline(sky.moonAz) - 0.3, skyline(sky.moonAz) + 12);
      body = a < -3 ? 'moon' : 'sun'; d = body === 'sun' ? sky.realSunDir : sky.realMoonDir; low = 1 - sun; lamps = smooth(-a, -0.5, 4.5); dusk = smooth(-a, 0, 4) * (1 - smooth(-a, 5, 11));   // (after sunset the bright sky still lights the land, and the eye opens to it)
      if (body === 'sun') moon = 0; else sun = 0;
    }
    const lit = body === 'sun' ? sun : moon, now = performance.now();
    if (lit > 0 && dir.dot(d) < TURNED && (STILL || now - last > GAP || state.body !== body)) { aim(d); state.body = body; sunTurn(false); } else sunTurn(true);
    state.sun = sun; state.moon = moon;
    if (body === 'sun') { key.color.copy(c); key.intensity = 3.1 * sun; } else { key.color.copy(MOONC); key.intensity = 0.17 * moon; }
    // the sky's own light; in the shade of a low sun, or of the mountain, the eye opens to it
    const dim = low * (1 - n), open = (1 + 0.9 * dim) * (1 + 1.1 * dusk);
    hemi.color.copy(col.sky1).lerp(c.set(0xffffff), 0.45 - 0.12 * dim); hemi.groundColor.set(0x9a8a72).lerp(c.set(0x86888f), 0.75 * dim).lerp(c.set(0x141820), n); hemi.intensity = lerp(1.05, 0.15, n) * open; back.intensity = lerp(0.35, 0.12, n);
    // what the sunlit ground throws back: with the sunlight that falls on the level, and a share of the bare sky's
    const level = Math.min(1, Math.max(0, dir.y) / REF.y * sun); lampU.sunB.value = body === 'sun' ? 0.42 + 0.58 * level : 0.42;
    toTerrace(dir.x, dir.y, dir.z, side); sides(body === 'sun' ? Math.min(1, sun) : 0); lampU.keyT.value.copy(side).multiplyScalar(body === 'sun' ? Math.min(1, sun) : 0.8 * moon);
    return { n, sun, moon, lamps };
  }
  return { apply, state, aim };
}
// the part viewer (?part=...): its own even light (src/parts.js) turned to the hour's sun or moon, never lower than 12 degrees so that a part alone is always seen
export function stageLight({ lights, renderer }) {
  const { key } = lights, d = new Vector3(), was = new Vector3();
  return (n, sky) => {
    const night = n > 0.5; if (sky?.realSunDir) { const up = night ? sky.moonAlt : sky.sunAlt; if (night && up < 0) d.copy(MOON0); else dirOf(night ? sky.moonAz : sky.sunAz, Math.max(12, up), d); } else d.copy(night ? MOON0 : REF);
    sunTurn(true); toTerrace(d.x, d.y, d.z, lampU.keyT.value).multiplyScalar(night ? 0.3 : 1);
    if (was.dot(d) > TURNED) return; was.copy(d); const far = key.position.distanceTo(key.target.position); key.position.copy(key.target.position).addScaledVector(d, far); renderer.shadowMap.needsUpdate = true;
  };
}
export const meta = {
  id: 'persepolis-site/sunlight', name: { fa: 'نور خورشید و ماه در طول روز', en: 'Sun and moon through the day' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/README.md#how-the-light-works'],
};

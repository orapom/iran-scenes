// The light that throws a scene's shadows, standing where the real sun stands at the clock's hour, and by night where the moon stands.
//   import { sunLight } from '../lib/sun-light.js';
//   const S = sunLight(ctx, sun, { north: 131.5, box: [[-48, -1, -90], [48, 34, 10]], dir: lightDir });     in build(), after the light's own colour, map size and normalBias
//   applyColors(col, night, sky) { S.follow(sky, night); sun.intensity = lerp(3, 0.3, night) * S.k; ... }   first thing; S.k: how much of the direct light there is, 0 to 1
//   north   the compass bearing of the scene's -z axis (the same number as in its sitemap.js): with it the light is right whichever way the set view looks
//   box     what is to stand in the shadow picture, two corners in the scene's metres; the picture is cut to it anew for every direction, so it holds the same place under a high and a low sun (more than two: all of them points, for a place that lies askew)
//   dir     the light the scene was composed under: it stays without a clock (?sky=0), and at night without a moon it goes on softly from there (`dark`, 0.45), so that walls keep their shape
//   nightDir  where the soft light of a night without a moon comes from (dir)
//   lift    never lower than so many degrees (2); bias: metres (0.15); skyline(bearing): degrees the land stands high there, the sun and the moon come up over it (none: level)
// Also: S.dir (where the light comes from; read it, or `onTurn(dir)`: for water, trees or shaders that keep a direction of their own), S.body ('sun' | 'moon' | 'dark'),
// S.sun and S.moon (their shares), S.dusk (0..1 between the sun's light and the night's; S.open = 1 + 1.2 dusk: times the sky's own light, for the eye opens to the last of it), S.fit([min, max]) for a box that follows the visitor, S.stale() when something that casts has changed.
//  - No jump at dusk: the sun's light is gone when it is half a degree down, the moon's comes when it is 3 to 8 degrees down; the light changes its place only while it gives nothing.
//  - The shadow picture is drawn anew when the light has turned by `step` (half a degree, two minutes of a real day); while the clock is dragged at most every `gap` ms, and the last
//    place is always caught up with. Between two of them nothing moves, so nothing shimmers.
//  - Do not give the same light to the sky as well (`sky: { light }` aims it at the drawn sun, which may have been turned into the picture).
import { MathUtils, Vector3 } from 'three';

const RAD = Math.PI / 180, smooth = MathUtils.smoothstep;
export const towards = (bearing, alt, north = 0, out = new Vector3()) => { const a = (bearing - north) * RAD, c = Math.cos(alt * RAD); return out.set(Math.sin(a) * c, Math.sin(alt * RAD), -Math.cos(a) * c); };

// how much direct light the hour gives, and whose: pure numbers, so that tools/check-sun-light.mjs can run through a year of them
export function shares({ sunAlt, sunAz, moonAlt, moonAz, moonIllum }, { skyline = () => 0, dark = 0.45 } = {}) {
  const sun = smooth(sunAlt, skyline(sunAz) - 0.5, skyline(sunAz) + 5), late = smooth(-sunAlt, 3, 8);
  if (sunAlt > -3) return { body: 'sun', k: sun, sun, moon: 0, dusk: 1 - smooth(sunAlt, -2, 2) };
  const h = skyline(moonAz), up = moonIllum > 0.06 && moonAlt > h, moon = up ? late * (0.4 + 0.6 * moonIllum) * smooth(moonAlt, h, h + 8) : 0;
  return { body: up ? 'moon' : 'dark', k: up ? moon : late * dark * (moonIllum > 0.06 ? smooth(h - moonAlt, 0, 6) : 1), sun: 0, moon, dusk: 1 - late };
}

export function sunLight({ renderer, STILL }, light, { north = 0, box, dir, nightDir, lift = 2, bias = 0.15, skyline, dark, step = 0.5, gap = 70, onTurn = null } = {}) {
  const at = new Vector3(), now = new Vector3(), set = (dir || new Vector3(0.4, 0.7, 0.6)).clone().normalize(), soft = nightDir ? nightDir.clone().normalize() : set, X = new Vector3(), Y = new Vector3(), c = new Vector3(), mid = new Vector3(), TURNED = Math.cos(step * RAD);
  let last = -Infinity, again = true, B = box;
  light.castShadow = true;
  const S = { dir: now, body: 'sun', k: 1, sun: 1, moon: 0, dusk: 0, open: 1, texel: 0, turns: 0, follow, stale: () => { again = true; }, fit(b) { B = b; again = true; } };
  function aim(d) {
    now.copy(d); const s = light.shadow.camera, P = B.length > 2 ? B : Array.from({ length: 8 }, (_, i) => [B[i & 1][0], B[(i >> 1) & 1][1], B[i >> 2][2]]), lo = [0, 1, 2].map((k) => Math.min(...P.map((q) => q[k]))), hi = [0, 1, 2].map((k) => Math.max(...P.map((q) => q[k])));
    mid.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); X.set(0, 1, 0).cross(d).normalize(); Y.crossVectors(d, X);   // (as lookAt() turns the light's camera)
    let w = 0, h = 0, z = 0; for (const q of P) { c.set(q[0], q[1], q[2]).sub(mid); w = Math.max(w, Math.abs(c.dot(X))); h = Math.max(h, Math.abs(c.dot(Y))); z = Math.max(z, Math.abs(c.dot(d))); }
    const near = 1, tall = 60;   // (what stands beyond the box toward the light may throw its shadow in: so much further back)
    s.left = -w; s.right = w; s.bottom = -h; s.top = h; s.near = near; s.far = near + tall + 2 * z; s.updateProjectionMatrix(); light.shadow.bias = -bias / (s.far - s.near);
    light.target.position.copy(mid); light.position.copy(mid).addScaledVector(d, near + tall + z); light.updateMatrixWorld(); light.target.updateMatrixWorld();
    S.texel = Math.max(2 * w / light.shadow.mapSize.x, 2 * h / light.shadow.mapSize.y); S.turns++; again = false; last = performance.now(); renderer.shadowMap.needsUpdate = true; onTurn?.(now, S);
  }
  function follow(sky, night = 0) {
    if (sky?.sunAlt === undefined || sky.sunAz === undefined) { Object.assign(S, { body: night > 0.5 ? 'dark' : 'sun', k: 1, sun: 1 - night, moon: 0, dusk: 0 }); const d = night > 0.5 ? soft : set; if (again || now.dot(d) < 0.999999) aim(d); return S; }
    const was = S.body; Object.assign(S, shares(sky, { skyline, dark })); S.open = 1 + 1.2 * S.dusk;
    if (S.body === 'dark') at.copy(soft); else { const moon = S.body === 'moon'; towards(moon ? sky.moonAz : sky.sunAz, Math.min(88, Math.max(lift, moon ? sky.moonAlt : sky.sunAlt)), north, at); }
    // (where it gives nothing its place does not matter: it is caught up with as it comes back)
    if (again || (S.k > 0 && now.dot(at) < TURNED && (STILL || S.body !== was || performance.now() - last > gap))) aim(at);
    return S;
  }
  aim(set); return S;
}

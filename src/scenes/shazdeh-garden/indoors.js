// Materials for rooms, loggias and vaults: no direct sun reaches them (there are no shadows that far), so they take the
// sky's soft light only, a little stronger on the walls that face the openings, and by night their own warm lamps.
import { MeshStandardMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng } from '../../tex.js';

export function indoor(S, opts, { day = 0.85, night = 0.75, warm = true, key = '', floors = null, relief = false } = {}) {
  // soft shade where a wall meets the floor and the ceiling; floors: [[floor's y, height], ...]
  const occ = floors ? 'float occ = 1.0;' + floors.map(([y, h]) => ` { float q = vWi.y - ${y.toFixed(2)}; if (q > -0.05 && q < ${(h + 0.1).toFixed(2)}) occ = (1.0 - 0.26 * exp(-max(q, 0.0) * 3.2)) * (1.0 - 0.22 * exp(-max(${h.toFixed(2)} - q, 0.0) * 2.4)); }`).join('') : 'float occ = 1.0;';
  const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...opts });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = S.U.uLamp; sh.uniforms.uLampCol = S.U.uLampCol;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNi; varying vec3 vWi;').replace('#include <project_vertex>', '#include <project_vertex>\nvWi = (modelMatrix * vec4(transformed, 1.0)).xyz;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNi = objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNi; varying vec3 vWi; uniform float uLamp; uniform vec3 uLampCol;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float sideK = 0.80 + 0.20 * abs(vNi.z) - 0.06 * vNi.x + 0.05 * vNi.y;
        ${occ}
        sideK *= occ;
        ${relief ? 'vec3 nr = normalize(cross(dFdx(vWi), dFdy(vWi))); if (nr.y > 0.0) nr = -nr; sideK = 0.80 - 0.42 * nr.z - 0.2 * nr.x;' : ''}
        reflectedLight.directDiffuse *= 0.0; reflectedLight.directSpecular *= 0.0; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * RECIPROCAL_PI * dot(ambientLightColor + 2.2 * vec3(1.0, 0.95, 0.86) * dot(hemisphereLights[0].skyColor, vec3(0.333)) * 0.5, vec3(0.333)) * vec3(1.03, 1.0, 0.93), 0.8) * ${day.toFixed(2)} * sideK;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${occ.replace(/occ/g, 'occN')}
        totalEmissiveRadiance += uLamp * occN * ${warm ? 'mix(uLampCol, vec3(1.0, 0.85, 0.62), 0.35)' : 'vec3(1.0, 0.9, 0.75)'} * diffuseColor.rgb * ${night.toFixed(2)} * (0.86 + 0.14 * abs(vNi.z) - 0.1 * vNi.x);`);
  };
  m.customProgramCacheKey = () => `shz-in-${key}-${day}-${night}-${warm}-${floors ? floors[0][0].toFixed(1) : 0}-${relief}`; return m;
}
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; };
// square fired-clay floor tiles, 25 cm (r58); one repeat is 1 m
export const clayTiles = () => tex(512, 512, (g, S) => { const r = rng(33), n = 4, q = S / n; g.fillStyle = '#6a4a36'; g.fillRect(0, 0, S, S); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const L = 0.88 + r() * 0.24; g.fillStyle = `rgb(${168 * L},${104 * L},${70 * L})`; g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,50,30' : '220,160,120'},.08)`; g.beginPath(); g.arc(i * q + r() * q, j * q + r() * q, 3 + r() * 16, 0, 6.28); g.fill(); } } });
// a knotted carpet: borders, a field of small flowers, a stepped medallion and corners (r57-r59), red or blue ground
export const carpet = (seed, red = true) => tex(512, 768, (g, W, H) => {
  const r = rng(seed), A = red ? '#8c1c22' : '#1c2748', B = red ? '#1c2748' : '#8c1c22', C = '#d8c096', D = '#b8622e', E = '#3f6a6a';
  const rect = (m, c) => { g.fillStyle = c; g.fillRect(m, m, W - 2 * m, H - 2 * m); };
  rect(0, C); rect(8, B); rect(20, C); rect(24, A); rect(66, C); rect(70, B); rect(82, A);
  const flower = (x, y, s, c) => { g.fillStyle = c; for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.55, 0, 6.28); g.fill(); } g.fillStyle = C; g.beginPath(); g.arc(x, y, s * 0.5, 0, 6.28); g.fill(); };
  for (let i = 0; i < 17; i++) for (const y of [45, H - 45]) flower(45 + i * (W - 90) / 16, y, 7, i % 2 ? D : E); for (let i = 1; i < 26; i++) for (const x of [45, W - 45]) flower(x, 45 + i * (H - 90) / 26, 7, i % 2 ? D : E);
  for (let y = 100; y < H - 96; y += 22) for (let x = 100; x < W - 96; x += 22) flower(x + (y % 44 ? 11 : 0), y, 3.4, [C, D, E, B][Math.floor(r() * 4)]);
  const med = (cx, cy, a, b, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 64; k++) { const t = k / 64 * 6.283, q = 1 + 0.12 * Math.cos(t * 8); g.lineTo(cx + Math.cos(t) * a * q, cy + Math.sin(t) * b * q); } g.fill(); };
  med(W / 2, H / 2, 116, 176, C); med(W / 2, H / 2, 108, 168, B); med(W / 2, H / 2, 74, 118, A); med(W / 2, H / 2, 34, 54, C); med(W / 2, H / 2, 26, 44, D);
  g.save(); g.beginPath(); g.rect(82, 82, W - 164, H - 164); g.clip(); for (const [x, y] of [[82, 82], [W - 82, 82], [82, H - 82], [W - 82, H - 82]]) { med(x, y, 92, 120, C); med(x, y, 84, 112, B); med(x, y, 46, 66, D); } g.restore();
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,210'},.06)`; g.fillRect(r() * W, r() * H, 2, 1); }
});

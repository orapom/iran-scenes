// The huts' materials: dark lava-stone masonry laid as polygons in cement, painted timber, metal sheets, plaster,
// boards, plaid bedding, blue plastic. Textures are drawn at start-up. `inside()` lights a room as rooms are lit: by the
// sky in its windows by day and its lamps by night, never by the sun through the walls.
import { MeshStandardMaterial, DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, SRGBColorSpace, NoColorSpace, Color, Vector4, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { addUniforms, hazeFrag } from '../shade.js';

export const meta = {
  id: 'damavand/camp-masonry', name: { fa: 'دیوار سنگی پناهگاه', en: 'Hut masonry' }, kind: 'material', place: 'damavand', made: 'code',
  size: { w: 3, d: 0, h: 3 }, sources: ['SOURCES.md hut-new-1.jpg', 'SOURCES.md hut-new-4.jpg'], budget: { tris: 0 },
};

const tex = (px, S, srgb) => { const t = new DataTexture(px, S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true; return t; };

// polygons of stone with cement between: nearest and second nearest of scattered points, 3 m a tile
export function masonry(S = 512) {
  const r = rng(4240), G = 11, P = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) P.push([(i + 0.15 + r() * 0.7) / G, (j + 0.15 + r() * 0.7) / G, r(), r()]);
  const col = new Uint8Array(S * S * 4), H = new Float32Array(S * S), nm = new Uint8Array(S * S * 4), nz = new Float32Array(S * S).map(() => r());
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, gi = Math.floor(u * G), gj = Math.floor(v * G); let a = 9, b = 9, c = null;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = P[((gj + j + G) % G) * G + ((gi + i + G) % G)]; let dx = Math.abs(q[0] - u), dy = Math.abs(q[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = Math.hypot(dx, dy * (0.85 + 0.4 * q[3])) * G; if (d < a) { b = a; a = d; c = q; } else if (d < b) b = d; }
    const e = Math.min(1, Math.max(0, (b - a - 0.07) / 0.16)), k = y * S + x, n = (nz[k] + nz[(k + 1) % (S * S)] + nz[(k + S) % (S * S)]) / 3;
    const t = 96 + c[2] * 38 + (n - 0.5) * 34, w = c[3] > 0.7 ? [1.06, 0.98, 0.92] : [1, 0.98, 0.97], m = 88 + (n - 0.5) * 20;
    for (let q = 0; q < 3; q++) col[k * 4 + q] = m + (t * w[q] - m) * e; col[k * 4 + 3] = 255; H[k] = e * (0.7 + 0.3 * c[2]) + n * 0.12 * e;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const at = (i, j) => H[((y + j + S) % S) * S + ((x + i + S) % S)], a = (at(-1, 0) - at(1, 0)) * 1.6, b = (at(0, -1) - at(0, 1)) * 1.6, l = Math.hypot(a, b, 1), k = (y * S + x) * 4; nm[k] = (a / l * 0.5 + 0.5) * 255; nm[k + 1] = (b / l * 0.5 + 0.5) * 255; nm[k + 2] = (1 / l * 0.5 + 0.5) * 255; nm[k + 3] = 255; }
  return { map: tex(col, S, true), normal: tex(nm, S, false) };
}
function paint(S, fn) { const px = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = fn(x / S, y / S), k = (y * S + x) * 4; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255; } return tex(px, S, true); }
const boards = () => { const r = rng(5), tone = Array.from({ length: 8 }, () => 0.8 + r() * 0.35); return paint(256, (u, v) => { const b = Math.floor(u * 8), e = (u * 8) % 1, g = 0.9 + 0.12 * Math.sin(v * 40 + 3 * Math.sin(u * 60 + b * 5)) * Math.sin(u * 190), t = tone[b] * g * (e < 0.05 ? 0.4 : 1); return [176 * t, 138 * t, 90 * t]; }); };
const sheets = () => paint(256, (u) => { const e = (u * 4) % 1, t = e < 0.08 ? 0.62 : 0.95 + 0.05 * Math.sin(e * 6); return [255 * t, 255 * t, 255 * t]; });
const plaid = () => paint(128, (u, v) => { const a = (u * 3) % 1, b = (v * 3) % 1, s = (a < 0.16 ? 1 : 0) + (a > 0.24 && a < 0.3 ? 0.6 : 0) + (b < 0.16 ? 1 : 0) + (b > 0.24 && b < 0.3 ? 0.6 : 0), k = Math.min(1, s * 0.42); return [232 - 90 * k, 224 - 104 * k, 210 - 114 * k]; });

export function campMaterials(o = {}) {
  const S = masonry(), std = (p, k = 1) => { const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...p }); for (const t of [m.map, m.normalMap]) if (t) t.repeat.set(1 / k, 1 / k); return m; };
  const own = (m) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.16, 0.15, 0.145) * (1.0 - 0.9 * uNight);'); }; return m; };   // the light the bright slopes throw back on walls in shade
  const B = boards(), T = sheets(), Q = plaid();
  const M = {
    stone: () => std({ map: S.map, normalMap: S.normal }, 3), trim: () => std({ color: '#c0622b', roughness: 0.6 }), roof: () => std({ map: T, color: '#5b625f', roughness: 0.6, metalness: 0.1 }, 2),
    concrete: () => std({ color: '#8f8a82' }), frame: () => std({ color: '#e9e4d6', roughness: 0.6 }), plaster: () => std({ color: '#d9d4c8' }), wood: () => std({ map: B }, 1.4),
    floor: () => std({ color: '#7d786f' }), blue: () => std({ color: '#3f8fd0', roughness: 0.45 }), steel: () => std({ color: '#1f5a3a', roughness: 0.5 }), bed: () => std({ map: Q }, 0.9), blanket: () => std({ color: '#c58a55', roughness: 1 }), door: () => std({ color: '#8c5a34', map: B }, 1.2),
  };
  // outside: lit by the sun, faded by the air
  const out = Object.fromEntries(Object.keys(M).map((k) => [k, own(M[k]())]));
  // inside a room: windows [x, y, z, area] facing in along `n` [x, z], lamps [x, y, z]; in the hut's own metres
  const glow = { value: 0 }, sky = { value: new Color(0.75, 0.85, 1) };
  function inside(windows, lamps) {
    const W = Array.from({ length: 6 }, (_, i) => { const w = windows[i]; return w ? new Vector4(w[0], w[1], w[2], w[3]) : new Vector4(0, -99, 0, 0); }), D = Array.from({ length: 6 }, (_, i) => { const w = windows[i]; return w ? new Vector4(w[4], 0, w[5], 0) : new Vector4(); }), A = Array.from({ length: 4 }, (_, i) => { const l = lamps[i]; return l ? new Vector4(l[0], l[1], l[2], 1) : new Vector4(0, -99, 0, 0); });
    const u = { rW: { value: W }, rD: { value: D }, rA: { value: A }, rGlow: glow, rSky: sky };
    return Object.fromEntries(Object.keys(M).map((k) => {
      const m = M[k](); m.side = DoubleSide; m.onBeforeCompile = (sh) => {
        addUniforms(sh); Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rP, rN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nrP = position; rN = normal;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rP, rN; uniform vec4 rW[6], rD[6], rA[4]; uniform float rGlow; uniform vec3 rSky;')
          .replace('#include <aomap_fragment>', `#include <aomap_fragment>
          { vec3 n = normalize(rN) * (gl_FrontFacing ? 1.0 : -1.0), L = vec3(0.055) * rSky; 
            for (int i = 0; i < 6; i++) if (rW[i].w > 0.0) { vec3 d = rW[i].xyz - rP; float q = dot(d, d) + 0.35; d /= sqrt(q); L += rSky * rW[i].w * (0.25 + max(dot(n, d), 0.0)) * max(0.0, 0.15 - dot(d, rD[i].xyz)) / q * 1.15; }
            L *= 1.0 - rGlow; L += vec3(0.004, 0.005, 0.008);
            for (int i = 0; i < 4; i++) if (rA[i].w > 0.0) { vec3 d = rA[i].xyz - rP; float q = dot(d, d) + 0.25; d /= sqrt(q); L += rGlow * vec3(1.0, 0.78, 0.5) * (0.22 + max(dot(n, d), 0.0)) / q * 1.7; }
            reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); reflectedLight.indirectDiffuse = diffuseColor.rgb * L; }`);
      };
      m.customProgramCacheKey = () => 'damavand-inside'; return [k, m];
    }));
  }
  const glass = own(new MeshStandardMaterial({ color: '#26323c', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false, side: DoubleSide, emissive: '#ffc878', emissiveIntensity: 0 }));
  return { out, inside, glass, lamp: new MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffdca0', emissiveIntensity: 0.2 }), light(night, hi, within = false) { glow.value = night; sky.value.copy(hi).lerp(new Color(1, 0.97, 0.92), 0.85).multiplyScalar(3.2); glass.emissiveIntensity = within ? 0 : night * 0.85; glass.opacity = within ? 0.22 : 0.28 + 0.25 * night; this.lamp.emissiveIntensity = 0.1 + 2 * night; } };
}

// Polished marble paving, as in the shrine courtyards: large pale slabs laid in a grid (each from a different block,
// a little warmer, greyer or whiter, its veins running its own way), fine grey joints, and strips of darker stone
// that part the paving into big squares. Polished: it mirrors the arcades by day and the lamps by night.
//
//   const tex = marblePaving(ctx.renderer, { slab: [1.2, 0.6], strip: 0.3, panel: 7.2 });
//   const m = marbleMaterial(S, tex);   // world-mapped: one sheet spans tex.metres
import { MeshStandardMaterial, Vector2, Color } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { dataTex, normalBytes, cached } from './textures.js';
import { shrineShared } from './context.js';

export const meta = {
  id: 'shared/marble-paving', name: { fa: 'سنگ‌فرش مرمر', en: 'Polished marble paving' },
  kind: 'material', place: 'shared', made: 'code',
  sources: ['src/lib/shrine/README.md', 'places/imam-ali-shrine/NOTES.md#materials'],
};

// o: panel (metres a sheet spans, square), slab [w, d] (metres), strip (width of the dark strip on the sheet's edge,
// metres), base [r, g, b] 0..1 (slab colour), dark [r, g, b] (strip colour), seed
export function marblePaving(key, o = {}) {
  const panel = o.panel ?? 7.2, slab = o.slab ?? [1.2, 0.6], strip = o.strip ?? 0.3, S = o.size ?? 1024, seed = o.seed ?? 907;
  const base = o.base ?? [0.86, 0.85, 0.82], dark = o.dark ?? [0.42, 0.42, 0.43];
  const tex = cached(key, `marble-${panel}-${slab}-${strip}-${S}-${seed}-${base}-${dark}`, () => {
    const r = rng(seed), nA = noise2(seed + 1, 16), nB = noise2(seed + 2, 64), nC = noise2(seed + 3, 256), nW = noise2(seed + 4, 32);
    const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
    const nx = Math.round((panel - strip) / slab[0]), nz = Math.round((panel - strip) / slab[1]);
    const sw = (panel - strip) / nx, sd = (panel - strip) / nz;
    const T = Array.from({ length: (nx + 1) * (nz + 1) }, () => ({ v: 0.9 + r() * 0.1, w: r() * 0.05 - 0.025, ang: r() * Math.PI, o: r() * 40 }));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const mx = x / S * panel, my = y / S * panel, u = x / S, v = y / S;
      const half = strip / 2, inStrip = mx < half || mx > panel - half || my < half || my > panel - half;
      const lx = mx - half, ly = my - half;
      const i = Math.floor(lx / sw), j = Math.floor(ly / sd), fx = lx - i * sw, fy = ly - j * sd;
      const t = T[((j + nz + 1) % (nz + 1)) * (nx + 1) + ((i + nx + 1) % (nx + 1))];
      const ca = Math.cos(t.ang), sa = Math.sin(t.ang), q = (mx * ca + my * sa) * 2.2 + t.o;
      const warp = fbm(nW, u * 10 + t.o, v * 10, 3) * 5;
      const vein = Math.pow(1 - Math.abs(Math.sin(q + warp)), 18);
      const cloud = fbm(nA, u * 14 + t.o, v * 14, 3), fine = nC(u * 256, v * 256);
      let R, G, B, jd;
      if (inStrip) {
        const L = 1 + (cloud - 0.5) * 0.14 + vein * 0.2 + (fine - 0.5) * 0.06;
        R = dark[0] * L; G = dark[1] * L; B = dark[2] * L;
        jd = Math.min(Math.abs(mx - half), Math.abs(mx - (panel - half)), Math.abs(my - half), Math.abs(my - (panel - half)));
      } else {
        const L = t.v + (cloud - 0.5) * 0.08 - vein * 0.13 + (fine - 0.5) * 0.035;
        R = base[0] * L * (1 + t.w); G = base[1] * L * (1 + t.w * 0.5); B = base[2] * L * (1 - t.w * 0.3);
        jd = Math.min(fx, sw - fx, fy, sd - fy);
      }
      const jm = Math.min(1, Math.max(0, (jd * 100 - 0.25) / 0.5));
      const jc = 0.45; R = R * jm + jc * (1 - jm); G = G * jm + jc * (1 - jm); B = B * jm + jc * 0.97 * (1 - jm);
      const wear = fbm(nB, u * 5, v * 5, 2), dirt = Math.max(0, wear - 0.6) * 0.3;
      R *= 1 - dirt; G *= 1 - dirt * 1.04; B *= 1 - dirt * 1.1;
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, R * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
      px[k + 3] = Math.min(255, (0.07 + (1 - jm) * 0.3 + wear * 0.12) * 255);
      h[y * S + x] = jm * 0.9 + (fine - 0.5) * 0.015;
    }
    return { map: dataTex(px, S, S, true), normalMap: dataTex(normalBytes(h, S, S, 1.0), S) };
  });
  return { ...tex, metres: panel };
}

// world-mapped (x, z) polished marble; roughness in the map's alpha
// `lamps`: { at: [[x, z], ...], color, k, base, reach }: by night floodlights on masts light the floor in soft pools round them
// (k: how bright under a lamp, base: everywhere, reach: metres); poolLight() gives any other floor material the same light
export function poolLight(S, L) {
  return { head: `uniform float uLampP; const vec3 PLC = vec3(${new Color(L.color ?? '#ffffff').toArray().map((v) => v.toFixed(3)).join(', ')}); vec3 poolAt(vec2 p) { float s = ${(L.base ?? 0).toFixed(3)}; ${L.at.map(([x, z]) => `{ vec2 d = p - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); s += ${(L.k ?? 0.5).toFixed(3)} / (1.0 + dot(d, d) / ${((L.reach ?? 10) ** 2 / 4).toFixed(2)}); }`).join(' ')} return PLC * s * uLampP; }`, uniform: S.U.uLamp };
}
export function marbleMaterial(S, tex, o = {}) {
  const m = new MeshStandardMaterial({ map: tex.map, normalMap: tex.normalMap, roughness: o.rough ?? 0.5, metalness: 0, envMap: S.env.day, envMapIntensity: o.env ?? 0.7 });
  m.normalScale = new Vector2(0.5, 0.5);
  m.userData.shrineEnv = true; m.userData.envDay = o.env ?? 0.7; m.userData.envNight = o.envNight ?? 1.1;
  const M = tex.metres;
  const L = o.lamps ? poolLight(S, o.lamps) : null;
  m.onBeforeCompile = (sh) => {
    if (L) sh.uniforms.uLampP = L.uniform;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMw = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw;' + (L ? '\n' + L.head : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + (L ? '\ntotalEmissiveRadiance += diffuseColor.rgb * poolAt(vMw);' : ''))
      .replace('#include <map_fragment>', `vec2 mUv = vMw / ${M.toFixed(3)} + vec2(${(o.off?.[0] ?? 0).toFixed(3)}, ${(o.off?.[1] ?? 0).toFixed(3)}); vec4 mT = texture2D(map, mUv); diffuseColor.rgb *= mT.rgb;`)
      .replace('#include <normal_fragment_maps>', '{ vec3 mapN = texture2D(normalMap, mUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale; mat3 mTbn = getTangentFrame(-vViewPosition, normal, mUv); normal = normalize(mTbn * mapN); }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (0.25 + 2.2 * mT.a);');
  };
  m.customProgramCacheKey = () => 'shrine-marble-' + M + (L ? L.head : '');
  return m;
}

export function build(ctx) {
  const S = shrineShared(ctx);
  return marbleMaterial(S, marblePaving(ctx.renderer));
}

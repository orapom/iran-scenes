// Polished marble paving, as in the shrine courtyards: large pale slabs laid in a grid (each from a different block,
// a little warmer, greyer or whiter, its veins running its own way), fine grey joints, and strips of darker stone
// that part the paving into big squares. Polished: it mirrors the arcades by day and the lamps by night.
//
//   const tex = marblePaving(ctx.renderer, { slab: [1.2, 0.6], strip: 0.3, panel: 7.2 });
//   const m = marbleMaterial(S, tex);   // world-mapped: one sheet spans tex.metres
import { MeshStandardMaterial, Vector2, Color, Mesh, Group, PlaneGeometry } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { dataTex, normalBytes, cached } from './textures.js';
import { shrineShared } from './context.js';

export const meta = {
  id: 'shared/marble-paving', name: { fa: 'سنگ‌فرش مرمر', en: 'Polished marble paving' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 12, d: 12, h: 0 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#materials'],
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

// `slabs` (pass null for the texture): slabs drawn in the shader, sharp underfoot and no two alike anywhere: { w: 1.2, d: 0.6, bond: false, strip: 0.3, panel: 7.2,
//   base: '#e6e2d8', dark: '#5c3a35', vein: 0.8, inlay: 0 }: each slab its own block of stone, its clouds and veins turned its own way, a hair out of level so that the mirror
//   image breaks at the joints; dusty joints, a few cracked corners, the polish worn where people walk; `strip` of dark stone every `panel` metres;
//   `inlay`: side in metres of small dark squares set at the slabs' corners (Sahn Fatimah in Najaf, photo e10)
// world-mapped (x, z) polished marble; roughness in the map's alpha
// `lamps`: { at: [[x, z], ...], color, k, base, reach }: by night floodlights on masts light the floor in soft pools round them
// (k: how bright under a lamp, base: everywhere, reach: metres); poolLight() gives any other floor material the same light
export function poolLight(S, L) {
  return { head: `uniform float uLampP; const vec3 PLC = vec3(${new Color(L.color ?? '#ffffff').toArray().map((v) => v.toFixed(3)).join(', ')}); vec3 poolAt(vec2 p) { float s = ${(L.base ?? 0).toFixed(3)}; ${L.at.map(([x, z]) => `{ vec2 d = p - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); s += ${(L.k ?? 0.5).toFixed(3)} / (1.0 + dot(d, d) / ${((L.reach ?? 10) ** 2 / 4).toFixed(2)}); }`).join(' ')} return PLC * s * uLampP; }`, uniform: S.U.uLamp };
}
export function marbleMaterial(S, tex, o = {}) {
  const m = new MeshStandardMaterial({ map: tex?.map || null, normalMap: tex?.normalMap || null, roughness: o.rough ?? 0.5, metalness: 0, envMap: S.env.day, envMapIntensity: o.env ?? 0.7 });
  m.normalScale = new Vector2(0.5, 0.5);
  m.userData.shrineEnv = true; m.userData.envDay = o.env ?? 0.7; m.userData.envNight = o.envNight ?? 1.1;
  if (o.slabs) return slabMarble(S, m, o);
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

function slabMarble(S, m, o) {
  const q = { w: 1.2, d: 0.6, strip: 0.3, panel: 7.2, base: '#e6e2d8', dark: '#5c3a35', vein: 0.8, inlay: 0, joint: 0.0025, ...o.slabs }, f = (v) => Number(v).toFixed(5), c3 = (c) => `vec3(${new Color(c).toArray().map((v) => v.toFixed(4)).join(', ')})`, L = o.lamps ? poolLight(S, o.lamps) : null;
  const inn = q.panel - q.strip, w = inn / Math.max(1, Math.round(inn / q.w)), d = inn / Math.max(1, Math.round(inn / q.d));
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMaN = { value: S.U.noise }; if (L) sh.uniforms.uLampP = L.uniform;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMw = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw; uniform sampler2D uMaN; float maR = 0.2; vec2 maT = vec2(0.0); vec4 maC(vec2 q) { return clamp((texture2D(uMaN, q) - 0.5) * 2.1 + 0.5, 0.0, 1.0); }' + (L ? '\n' + L.head : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + (L ? '\ntotalEmissiveRadiance += diffuseColor.rgb * poolAt(vMw);' : ''))
      .replace('#include <map_fragment>', `{ vec2 p = vMw + vec2(${f(o.off?.[0] ?? 0)}, ${f(o.off?.[1] ?? 0)}); float px = max(length(fwidth(p)) * 0.7071, 1e-5), nr = 1.0 - smoothstep(0.006, 0.05, px);
          vec2 pi = floor(p / ${f(q.panel)}), l = p - pi * ${f(q.panel)} - ${f(q.strip / 2)}; bool st = ${q.strip ? `l.x < 0.0 || l.y < 0.0 || l.x > ${f(inn)} || l.y > ${f(inn)}` : 'false'};
          float row = floor(l.y / ${f(d)}), sh0 = ${q.bond ? `0.5 * mod(row, 2.0) * ${f(w)}` : '0.0'}; vec2 id = vec2(floor((l.x + sh0) / ${f(w)}), row), sf = vec2(l.x + sh0, l.y) - id * vec2(${f(w)}, ${f(d)}), ss = vec2(${f(w)}, ${f(d)});
          if (st) { bool ax = l.x < 0.0 || l.x > ${f(inn)}; vec2 pc = floor(p / ${f(q.panel)} + 0.5), rel = p - pc * ${f(q.panel)}; float al = ax ? p.y : p.x; id = vec2(floor(al / 0.9), ax ? 77.0 : 78.0); sf = vec2(al - id.x * 0.9, (ax ? rel.x : rel.y) + ${f(q.strip / 2)}); ss = vec2(0.9, ${f(Math.max(q.strip, 0.001))}); pi = ax ? vec2(pc.x, 0.0) : vec2(0.0, pc.y); }
          vec3 h = fract(sin(vec3(dot(id + pi * 31.0, vec2(12.99, 78.23)), dot(id + pi * 17.0, vec2(39.35, 11.13)), dot(id + pi * 23.0, vec2(73.1, 27.9)))) * 43758.55);
          vec2 e2 = min(sf, ss - sf); float jd = min(e2.x, st ? 9.0 : e2.y); if (st) { float b = min(min(abs(l.x), abs(l.x - ${f(inn)})), min(abs(l.y), abs(l.y - ${f(inn)}))); jd = min(jd, b); }
          // the stone: its own turn and place in the block
          float an = h.x * 6.2832, ca = cos(an), sa = sin(an); vec2 s = mat2(ca, sa, -sa, ca) * (sf - ss * 0.5) + h.yz * 40.0;
          vec4 a = maC(s * vec2(0.34, 0.035)), b = maC(s * vec2(0.5, 0.09) + a.rg * 0.05), c = maC(s * 1.9), big = maC(p * 0.021), mid = maC(p * 0.13);
          float v1 = abs(a.r - 0.5 + (c.r - 0.5) * 0.05), v2 = abs(b.g - 0.47 + (c.r - 0.5) * 0.08), vw = 0.05 + 0.16 * b.b, vn = (0.75 * pow(smoothstep(vw + px, 0.0, v1), 1.6) * smoothstep(0.25, 0.75, a.b + (h.y - 0.5) * 0.6) + 0.35 * smoothstep(0.05 + px, 0.0, v2) * smoothstep(0.45, 0.75, b.r + (h.z - 0.5) * 0.4)) * ${f(q.vein)};
          float cloud = (b.b - 0.5) * 0.13 + (a.g - 0.5) * 0.17 + (c.b - 0.5) * 0.06 * nr; vec3 col = st ? ${c3(q.dark)} : ${c3(q.base)};
          col *= (st ? 0.8 : 0.9) + 0.13 * h.y; col *= mix(vec3(1.0), h.z < 0.25 ? vec3(0.965, 0.985, 1.0) : (h.z > 0.86 ? vec3(1.02, 0.985, 0.93) : vec3(1.0, 0.995, 0.97)), st ? 0.3 : 1.0); col *= 1.0 + cloud * (st ? 2.0 : 1.0);
          col = mix(col, st ? col * 2.2 + 0.03 : col * vec3(0.5, 0.52, 0.56), min(1.0, vn) * 0.62); col = mix(col, col * vec3(1.02, 0.93, 0.78), smoothstep(0.6, 0.75, mid.g) * 0.5);
          ${q.inlay ? `if (!st) { vec2 cd = e2; float sq = max(cd.x, cd.y) - ${f(q.inlay / 2)}; float on = smoothstep(px, -px, sq); col = mix(col, ${c3(q.dark)} * (0.75 + 0.5 * h.x) * (1.0 + cloud * 2.0), on); jd = mix(jd, abs(sq), step(sq, 0.01)); }` : ''}
          // wear, dust, joints, a cracked corner on one slab in fourteen
          float wear = smoothstep(0.35, 0.7, big.r * 0.6 + mid.r * 0.4); col *= 0.93 + 0.1 * wear;
          float jw = ${f(q.joint / 2)} * (0.7 + 0.8 * mid.b), jn = (1.0 - smoothstep(jw - px * 0.5, jw + px, jd)) * min(1.0, jw * 2.2 / px), dust = smoothstep(0.02, 0.0, jd) * 0.22 * nr * (0.4 + c.g);
          vec2 cc = vec2(h.x > 0.5 ? ss.x - sf.x : sf.x, h.y > 0.5 ? ss.y - sf.y : sf.y); float cr = step(h.z, 0.07) * step(cc.x + cc.y, 0.4) * smoothstep(0.0016 + px, 0.0, abs(cc.x * (0.8 + h.x) + cc.y - 0.17 - 0.05 * (c.r - 0.5) - 0.03 * b.b)) * min(1.0, 0.004 / px);
          col = mix(col, vec3(0.17, 0.155, 0.135) * (0.7 + mid.r), max(jn * 0.8, cr * 0.7)); col = mix(col, vec3(0.42, 0.38, 0.32), dust);
          diffuseColor.rgb *= col; maR = 0.05 + 0.24 * wear * (0.5 + c.g) + 0.12 * mid.g * mid.g + 0.5 * max(jn, dust) + 0.05 * vn;
          maT = ((h.xy - 0.5) * 0.006 + (mid.gb - 0.5) * 0.006 + (c.rb - 0.5) * 0.002 * nr); vec2 ed = step(e2, vec2(0.0035)) * sign(sf - ss * 0.5); maT += ed * 0.03 * nr; }`)
      .replace('#include <normal_fragment_maps>', '{ vec3 wn = vec3(maT.x, 0.0, maT.y); vec3 pv = mat3(viewMatrix) * wn; normal = normalize(normal + pv - dot(pv, normal) * normal); }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * 2.0 * maR, 0.03, 1.0);');
  };
  const id = 'shrine-slabs-' + JSON.stringify(q) + (o.off ?? '') + (L ? L.head : ''); m.customProgramCacheKey = () => id; return m;
}

// alone in the part viewer: 12 x 12 m of a courtyard's floor
export function build(ctx) {
  const S = shrineShared(ctx), m = marbleMaterial(S, null, { slabs: { w: 0.6, d: 0.3, bond: true, strip: 0.15, panel: 6, inlay: 0.11, base: '#c3c0b8' }, env: 0.8, envNight: 1.2 }), g = new Mesh(new PlaneGeometry(12, 12).rotateX(-Math.PI / 2), m), G = new Group(); g.position.y = 0.02; g.receiveShadow = true; G.add(g);
  G.userData.applyColors = (c, night) => { S.setNight(night); S.dress(G, night); }; return G;
}

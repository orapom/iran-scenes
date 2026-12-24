// What a shared inscription() is laid over a wall of the palaces with: a skin that shows the wall's own stone wherever nothing has happened to it, in the palace's own light.
//   today, from the same distance field as the letters: the worn face, buff grey and grainy, ochre where water stood; between the wedges of a sign, where no hand rubbed it off, islands of the old blue grey polish with
//   ragged dark rims; the cuts dark and dusty, their arrises rubbed pale; cracks with their mortar, open cracks, chipped and flaked places, each lying in the stone with a ragged edge of its own, no letter left on
//   them (where they run comes from one small map a panel, breakMap);
//   as built (worn = null) only the cuts, so that the wall keeps its paint and polish.
//   wornStone(light, { grey, ochre, dark, breaks } | null) -> a material for inscription({ material }); fresh: how light the cuts are as built, at their edges and in their depth; light(m): puts the palace's lamps, shade and shadows on a bare material (taLight, apaRowLight ...)
import { DataTexture, LinearFilter, MeshStandardMaterial, RGBAFormat } from 'three';
import { noiseTex } from '../stone.js';
const f = (v) => v.toFixed(3), REACH = 0.032;
// cracks, flakes: [[x, y, half breadth], ...] in the text's units; a crack may be .open: no mortar in it. Per texel (4 mm) the way to the nearest edge, below 0 inside: r mortared, g open, b flaked
export function breakMap(text, cracks = [], flakes = []) {
  if (!cracks.length && !flakes.length) return null;
  const nx = Math.ceil(text.w / 0.004), ny = Math.ceil(text.h / 0.004), D = [0, 1, 2].map(() => new Float32Array(nx * ny).fill(REACH)), u = 1 / text.unit;
  const run = (d, p) => { for (let k = 0; k + 1 < p.length; k++) { const [ax, ay, aw] = p[k].map((v) => v * u), [bx, by, bw] = p[k + 1].map((v) => v * u), dx = bx - ax, dy = by - ay, q = 1 / (dx * dx + dy * dy || 1), m = Math.max(aw, bw) + REACH, lim = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v / 0.004)));
    for (let j = lim(Math.min(ay, by) - m, ny); j <= lim(Math.max(ay, by) + m, ny); j++) for (let i = lim(Math.min(ax, bx) - m, nx); i <= lim(Math.max(ax, bx) + m, nx); i++) { const x = (i + 0.5) * text.w / nx - ax, y = (j + 0.5) * text.h / ny - ay, t = Math.max(0, Math.min(1, (x * dx + y * dy) * q)), v = Math.hypot(x - dx * t, y - dy * t) - (aw + (bw - aw) * t); if (v < d[j * nx + i]) d[j * nx + i] = v; } } };
  for (const p of cracks) run(D[p.open ? 1 : 0], p); for (const p of flakes) run(D[2], p);
  const o = new Uint8Array(nx * ny * 4); for (let i = 0; i < nx * ny; i++) for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.round(128 + Math.max(-1, Math.min(1, D[c][i] / REACH)) * 127);
  const t = new DataTexture(o, nx, ny, RGBAFormat); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const WORN = ({ grey = 0.55, ochre = 0.4, dark = 0.7, bright = 1, deep = 1 }, broken) => `
      { vec3 rN = normalize(vWn), rT = normalize(vec3(rN.z, 0.0, -rN.x) + 1e-5); vec2 q = vec2(dot(vWp, rT), vWp.y);
        vec4 nA = texture2D(uWn, q / 0.9), nB = texture2D(uWn, q.yx / 0.23 + 0.3), nC = texture2D(uWn, mat2(0.92, -0.39, 0.39, 0.92) * q / 0.083 + 0.6), nD = texture2D(uWn, mat2(0.8, 0.6, -0.6, 0.8) * q / 0.0233 + 0.1); diffuseColor.a = 0.0; float fine = 1.0 - smoothstep(0.0008, 0.003, inMax);
        float ed = smoothstep(0.0, 0.03, min(min(inM.x, uInF.x - inM.x), min(inM.y, uInF.y - inM.y)) + (nB.g - 0.5) * 0.04), lay = clamp(${f(grey)} * (0.8 + 0.6 * nB.b), 0.0, 1.0) * ed;
        vec3 c = mix(vec3(0.47, 0.44, 0.385), vec3(0.60, 0.555, 0.465), smoothstep(0.3, 0.7, nA.a * 0.45 + nB.r * 0.4 + nC.a * 0.15)); c = mix(c, vec3(0.385, 0.39, 0.39), 0.5 * smoothstep(0.45, 0.68, nA.g * 0.6 + nB.b * 0.4));
        c = mix(c, vec3(0.50, 0.385, 0.255), smoothstep(0.5, 0.72, nA.b * 0.5 + nB.a * 0.5) * ${f(ochre)}); c *= (0.8 + 0.4 * nC.g) * (0.86 + 0.28 * nD.b);
        wOver(diffuseColor, c, lay);
        // the old skin: where much is cut round a spot the ground between lies sheltered: islands of blue grey polish, each with a ragged dark rim along the cuts, on some signs hardly any
        float dn = inIn(inT) ? textureLod(uInB, vec3(inT.x / uInM.y, inT.y / uInM.z, 0.0), max(0.0, log2(0.0075 / uInM.w))).w : 0.0, dd = inNe > 0.0 ? inD(inP) : -1.0, out0 = 1.0 - inA;
        float some = smoothstep(0.3, 0.58, nA.r * 0.45 + nB.b * 0.55), sh0 = smoothstep(0.1, 0.3, dn + (nB.g - 0.5) * 0.22 + (nC.r - 0.5) * 0.16) * mix(0.35, 1.0, some) * min(1.0, ${f(dark)} * 1.25) * out0, rag = (nC.r - 0.5) * 0.0045 + (nD.r - 0.5) * 0.0022;
        float isl = smoothstep(-0.0016, -0.0034, dd + rag) * step(-0.5, dd), rim = smoothstep(-0.0052, -0.0022, dd + rag * 1.5) * smoothstep(0.25, 0.45, nC.a * 0.6 + nD.b * 0.4);
        wOver(diffuseColor, mix(vec3(0.42, 0.45, 0.47), vec3(0.58, 0.61, 0.62), nC.b) * (0.86 + 0.28 * nD.g), sh0 * mix(0.35, isl, inNe));
        wOver(diffuseColor, vec3(0.10, 0.10, 0.115) * (0.7 + 0.6 * nD.g), sh0 * mix(0.3, rim * 0.85, inNe));
        // in the cuts dust and dark, darkest where they are deep; their arrises rubbed pale, here and there chipped
        wOver(diffuseColor, mix(vec3(0.47, 0.435, 0.37), vec3(0.14, 0.122, 0.1), ${f(deep)} * (0.3 + 0.7 * smoothstep(0.25, 0.75, inH))) * (0.7 + 0.6 * nC.g), inA);
        #if NUM_DIR_LIGHTS > 0
          { vec3 L = directionalLights[0].direction; float turn = dot(normal, L) - dot(inNo, L); diffuseColor.rgb *= 1.0 + inNe * inA * clamp(turn * 2.4, -0.6, 1.5); }
        #endif
        { float w9 = 0.0007 + inMin * 0.6, lip = inNe * smoothstep(w9, 0.0, abs(dd + 0.0004)) * smoothstep(0.35, 0.6, nB.b * 0.4 + nC.r * 0.6); wOver(diffuseColor, vec3(0.66, 0.62, 0.54), lip * 0.4); }
        // small dark pits and white flecks
        float pf = fine * ed * ${f(Math.min(1, grey * 1.5))}; if (pf > 0.0) { float p1 = wSpot(q * 170.0, 0.10 + 0.2 * nB.a), p2 = wSpot(q * 340.0 + 7.0, 0.16 * nB.g + 0.04), p3 = wSpot(q * 260.0 + 31.0, 0.14 * nB.r); wOver(diffuseColor, vec3(0.2, 0.175, 0.15), pf * max(0.5 * p1, 0.5 * p2)); wOver(diffuseColor, vec3(0.72, 0.69, 0.62), 0.5 * pf * p3); }
        // the grain, and what is broken: one height, its slope taken from pixel to pixel
        float h = nC.g * 0.0006 + nD.g * 0.00036, kill = 0.0, cav = 1.0;
        ${broken ? `vec4 bk = (texture2D(uBk, inT / uInM.yz) * 255.0 - 128.0) / 127.0 * ${REACH}; float e1 = (nB.r - 0.5) * 0.011 + (nC.b - 0.5) * 0.008, e2 = (nC.r - 0.5) * 0.005 + (nD.r - 0.5) * 0.0012, aa = max(0.0007, inMax * 0.7);
        float dR = bk.r + e1 + e2, dG = bk.g + e2, dB = bk.b + e1 * 1.4 + e2, zone = 1.0 - smoothstep(0.0, 0.026, min(dR, dG + 0.006));
        float hole = smoothstep(aa, -aa, dR), slit = smoothstep(aa, -aa, dG), chip = smoothstep(0.0, 0.2, nC.a * 0.55 + nB.b * 0.45 - 0.72 + zone * 0.42) * zone * step(bk.r + bk.g, ${f(2 * REACH - 0.0005)}), fl = smoothstep(aa, -aa * 2.0, dB); chip = max(chip, fl * smoothstep(0.3, 0.45, nC.r * 0.5 + nB.g * 0.5));
        vec3 raw = mix(vec3(0.40, 0.345, 0.27), vec3(0.60, 0.53, 0.42), nC.g * 0.6 + nD.b * 0.4), mo = mix(vec3(0.70, 0.60, 0.46), vec3(0.90, 0.85, 0.75), smoothstep(0.35, 0.6, nB.b * 0.5 + nC.a * 0.5)) * (0.8 + 0.35 * nD.g);
        kill = max(chip * 0.9, max(hole, slit)); wOver(diffuseColor, raw, chip * 0.8); wOver(diffuseColor, mo, hole); wOver(diffuseColor, vec3(0.13, 0.105, 0.08), slit);
        h += -0.0034 * smoothstep(0.0012, -0.0035, dR) - 0.003 * smoothstep(0.001, -0.002, dG) - 0.0021 * chip + (chip * 0.0032 + hole * 0.0022) * nC.r + chip * 0.0009 * nD.r;
        cav = 1.0 - 0.6 * hole * smoothstep(-0.0065, -0.0005, dR) - 0.45 * slit - 0.3 * chip * smoothstep(0.55, 0.2, nC.r);` : ''}
        normal = normalize(mix(normal, inNo, kill)); inOc = mix(inOc, 1.0, kill) * cav; inH *= 1.0 - kill;
        float hx = dFdx(h), hy = dFdy(h), jd = inX.x * inY.y - inX.y * inY.x; vec2 gr = clamp(vec2(hx * inY.y - hy * inX.y, hy * inX.x - hx * inY.x) / (abs(jd) < 1e-14 ? 1e-14 : jd), -1.1, 1.1) * fine; normal = normalize(normal - inTx * gr.x - inTy * gr.y); diffuseColor.rgb *= diffuse * ${f(bright)}; if (diffuseColor.a < 0.004) discard; }
      #include <lights_physical_fragment>`;
// as built the wall keeps its own face, paint and polish: only the cuts are drawn, dark and matt, and from afar as much of them as a pixel holds
const CUTS = ([hi, lo]) => `
      { diffuseColor.a = clamp(inA * (inNe > 0.5 ? 1.0 : 1.1), 0.0, 1.0); if (diffuseColor.a < 0.01) discard; diffuseColor.rgb = mix(vec3(0.97, 1.0, 1.03) * ${f(hi)}, vec3(0.97, 1.0, 1.03) * ${f(lo)}, smoothstep(0.0, 0.6, inH)) * diffuse; }
      #include <lights_physical_fragment>`;
const DECL = (broken) => `uniform sampler2D uWn;${broken ? ' uniform sampler2D uBk;' : ''}
      float wHs(vec2 p) { vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
      float wSpot(vec2 p, float share) { vec2 i = floor(p); float h = wHs(i + 17.0); if (h > share) return 0.0; vec2 d = p - i - 0.35 - 0.3 * vec2(wHs(i + 41.0), wHs(i + 73.0)); float r = 0.12 + 0.22 * wHs(i + 5.0); return smoothstep(r, r * 0.4, length(d * vec2(1.0, 1.0 + wHs(i + 29.0)))); }`;
const OVER = `void wOver(inout vec4 to, vec3 c, float k) { k = clamp(k, 0.0, 1.0); float a = to.a + k - to.a * k; to.rgb = a > 0.0 ? mix(to.rgb, c, k / a) : c; to.a = a; }\n`;   // one coat over the others
// a bare material that knows its place in the world (vWp, vWn: what the palaces' lights ask for)
function bare() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;');
  };
  m.customProgramCacheKey = () => 'text-skin'; return m;
}
export function wornStone(light, worn, fresh = [0.155, 0.063]) {
  const make = () => light(bare()), first = make(), prev = first.onBeforeCompile, key = first.customProgramCacheKey, broken = !!worn?.breaks;
  const compile = function (sh, r) {
    prev.call(this, sh, r); if (!worn) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', CUTS(fresh)); return; }
    sh.uniforms.uWn = { value: noiseTex() }; if (broken) sh.uniforms.uBk = { value: worn.breaks };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DECL(broken) + OVER).replace('#include <lights_physical_fragment>', WORN(worn, broken));
  };
  return { userData: first.userData, onBeforeCompile: compile, customProgramCacheKey: () => key.call(first) + '-worn' + (worn ? [worn.grey, worn.ochre, worn.dark, worn.bright, worn.deep, broken] : fresh), clone: make };
}

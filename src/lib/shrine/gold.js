// Gilded copper, as on the domes, minarets and iwans of the shrines of Iraq and Iran: square or brick-shaped copper
// plates, fire-gilded, laid in courses, each a little different in tone and polish (some warmer and redder, some
// paler), the seams between them sunk and dusty, a row of nail heads along each plate's top edge where it is fixed to
// the one above. By day it mirrors the environment (env.js); by night the floodlights wash it warm, strongest low on
// each surface and on faces turned to the lamps.
//
//   const tex = goldPlates(ctx.renderer, { rows: 16, cols: 16 });      // one sheet = rows x cols plates (cached)
//   const m = goldMaterial(S, tex, { world: 2.4 });                    // world: metres a sheet spans, box-projected
//   const m2 = goldMaterial(S, tex, { rep: [24, 10] });                // or the geometry's uvs, repeated
import { MeshStandardMaterial, Color, Vector2, Vector3 } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { dataTex, normalBytes, cached } from './textures.js';
import { shrineShared } from './context.js';

export const meta = {
  id: 'shared/gold-plate', name: { fa: 'ورقهٔ مس طلاکاری', en: 'Gilded copper plates' },
  kind: 'material', place: 'shared', made: 'code',
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#materials', 'places/imam-reza-shrine/NOTES.md'],
};

// RGB: a tint multiplied into the gold; A: roughness. One sheet holds rows x cols plates (brick bond if `bond`).
export function goldPlates(key, o = {}) {
  const rows = o.rows ?? 16, cols = o.cols ?? 16, S = o.size ?? 512, bond = o.bond ?? true, seed = o.seed ?? 1301;
  const seam = o.seam ?? 1, vary = o.vary ?? 1, net = !!o.net, jit = o.jit ?? 0, nails = o.nails !== false;   // seam: how dark and deep the joints are; vary: tone from plate to plate; net: plates set as a net of lozenges; jit: each plate's own small tilt (0.02-0.06), so a polished wall breaks into plates that mirror different things; nails: false leaves out the nail heads
  return cached(key, `gold-${rows}-${cols}-${S}-${bond}-${seed}-${seam}-${vary}-${net}${jit ? '-j' + jit : ''}${nails ? '' : '-n'}`, () => {
    const r = rng(seed), nA = noise2(seed + 1, 16), nB = noise2(seed + 2, 128);
    const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
    const ch = S / rows, cw = S / cols;
    const P = Array.from({ length: rows * (cols + 1) }, (_, id) => ({ id, t: 0.78 + Math.pow(r(), 0.5) * 0.22, rough: 0.12 + r() * 0.14, warm: r(), tilt: r() - 0.5 }));
    const J = jit ? P.map((p, i) => { const q = rng(seed * 7 + i); return [q() - 0.5, q() - 0.5]; }) : null, own = jit ? new Uint16Array(S * S) : null;
    for (let y = 0; y < S; y++) {
      const j = Math.floor(y / ch), fy = y - j * ch, off = bond ? (j % 2) * 0.5 : 0;
      for (let x = 0; x < S; x++) {
        const gx = x / cw + off, i = Math.floor(gx), fx = (gx - i) * cw;
        let p = P[j * (cols + 1) + (((i % cols) + cols) % cols)], jd = Math.min(fy, ch - fy, fx, cw - fx);
        if (net) {   // lozenges: the lattice turned; two to a cell, so the sheet still tiles
          const a = x / cw + y / ch, b = x / cw - y / ch, ia = Math.floor(a), ib = Math.floor(b), q = ia + ib, r = ia - ib;
          p = P[((Math.floor(r / 2) % rows + rows) % rows) * (cols + 1) + ((Math.floor(q / 2) % cols + cols) % cols)]; jd = Math.min(a - ia, 1 - a + ia, b - ib, 1 - b + ib) * Math.min(cw, ch) * 0.7;
        }
        const m = Math.min(1, Math.max(0, (jd - 0.6) / 1.8));
        const u = x / S, v = y / S, broad = fbm(nA, u * 6, v * 6, 3), fine = fbm(nB, u * 48, v * 48, 2);
        // nail heads: three along the top edge of each plate
        let nail = 0;
        if (own) own[y * S + x] = p.id;
        if (!net && nails) for (const nx of [0.2, 0.5, 0.8]) { const dx = fx - nx * cw, dy = fy - Math.min(ch * 0.12, 3); const d2 = dx * dx + dy * dy; nail = Math.max(nail, Math.max(0, 1 - d2 / 2.2)); }
        const tone = (1 - (1 - p.t) * vary) * (0.97 + broad * 0.05) * (1 - 0.28 * seam * (1 - m)) * (1 - nail * 0.18 * seam);
        const k = (y * S + x) * 4;
        px[k] = Math.min(255, tone * 255);
        px[k + 1] = Math.min(255, tone * (0.93 + 0.07 * p.warm) * 255);
        px[k + 2] = Math.min(255, tone * (0.82 + 0.14 * p.warm) * 255);
        px[k + 3] = Math.min(255, (p.rough + (1 - m) * 0.22 + (fine - 0.5) * 0.07 + Math.max(0, broad - 0.62) * 0.1 + nail * 0.1) * 255);
        const cx = fx / cw - 0.5, cy = fy / ch - 0.5;
        h[y * S + x] = m * (0.75 - (cx * cx + cy * cy) * 0.5 + p.tilt * cy * 0.25) + nail * 0.5 + (fine - 0.5) * 0.03;
      }
    }
    const nb = normalBytes(h, S, S, 0.8 * Math.min(1, seam + 0.25));
    if (jit) for (let i = 0; i < S * S; i++) { const [a, b] = J[own[i]]; nb[i * 4] = Math.min(255, Math.max(0, nb[i * 4] + a * jit * 510)); nb[i * 4 + 1] = Math.min(255, Math.max(0, nb[i * 4 + 1] + b * jit * 510)); }
    return { map: dataTex(px, S, S, true), normalMap: dataTex(nb, S) };
  });
}

// The gold material. Options:
//   color (base gold), rough, env (day env intensity), envNight, world (metres a sheet spans, box-projected in world
//   space: for flat walls and boxes), rep ([u, v] repeats of the geometry's uvs), flood (night wash strength),
//   sheen (0..3: bright streaks where the polished plate mirrors the lamps by night),
//   pools (metres between the floodlights at the foot of a wall: their light then lies in pools, not evenly),
//   floodY: Vector3(base height, fade height, facing weight), floodDir (the side the lamps stand on), normal (scale),
//   spots ([count, height, reach, strength]): lamps standing in a ring at the foot of a dome or shaft: a pool of light over
//   each, fading upward (`fade`: how fast the whole wash fades with height, exponent, default 1),
//   sheets ({ w, h, tilt, pillow, tone, joint, seam, bond, net, per }): polished sheets drawn in the shader instead of a plate texture
//     (tex = null), no two alike: w x h metres each, turned by up to `tilt` and swollen by `pillow` (radians), so each mirrors
//     something else and shades across itself; `tone`: how much paler or deeper by turns; `joint`: width of the seam in metres and
//     `seam` its darkness, thinned out with distance so that a far wall shows no grid; `net`: lozenges; `per`: metres one uv unit
//     spans (for `rep` geometries); `bond`: courses in brick bond,
//   hand (0..1, default 0): sheets beaten and gilded by hand, for walls one can stand at: shallow hammer dents that make the mirror image swim, broad
//     red and pale clouds in the gilding, dull runs under the joints, fine rubbing marks, with `sheets` also nail heads near the corners,
//   facets (mirror-mosaic facet size in metres: the gilding broken into glints), key (shader cache key).
export function goldMaterial(S, tex, o = {}) {
  const m = new MeshStandardMaterial({
    color: new Color(o.color ?? 0xe7bd6c), metalness: 1, roughness: o.rough ?? 0.24,
    map: tex?.map || null, normalMap: tex?.normalMap || null, envMap: S.env.day, envMapIntensity: o.env ?? 1.2,
  });
  m.normalScale = new Vector2(o.normal ?? 0.45, o.normal ?? 0.45);
  m.userData.shrineEnv = true; m.userData.envDay = o.env ?? 1.2; m.userData.envNight = o.envNight ?? 0.85;
  const world = o.world ?? 0, rep = o.rep ?? [1, 1];
  const fy = o.floodY ?? new Vector3(0, 30, 0.6), fd = (o.floodDir ?? new Vector3(0, 0.3, 1)).clone().normalize();
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: S.U.uLamp, uFlood: S.U.uFlood, uFloodY: { value: fy }, uFloodDir: { value: fd }, uRep: { value: new Vector2(rep[0], rep[1]) } }); if (o.hand) sh.uniforms.uGoN = { value: S.U.noise };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; varying vec2 vGu;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGu = uv; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\nvWn = normalize(mat3(modelMatrix) * objectNormal);');
    const uvCode = world
      ? `vec3 aw = abs(vWn); vec2 gUv = ((aw.x > aw.y && aw.x > aw.z) ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy)) / ${world.toFixed(3)};`
      : 'vec2 gUv = vMapUv * uRep;';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uFlood, uFloodY, uFloodDir; uniform vec2 uRep; varying vec3 vWp; varying vec3 vWn; varying vec2 vGu; vec3 gFac = vec3(0.5);' + (o.hand ? ' uniform sampler2D uGoN; vec2 gHn = vec2(0.0); float gHr = 0.0;' : ''))
      .replace('#include <map_fragment>', m.map ? `${uvCode} vec4 gT = texture2D(map, gUv); diffuseColor.rgb *= gT.rgb;` : o.sheets ? sheetCode(o.sheets, world ? uvCode.replace(`/ ${world.toFixed(3)}`, '') : `vec2 gUv = vGu * vec2(${(o.sheets.per ?? 1).toFixed(3)});`) : 'vec4 gT = vec4(1.0, 1.0, 1.0, 0.2); vec2 gUv = vec2(0.0);')
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.hand ? handCode(o, world) : ''}
        ${o.facets ? `{
          vec3 aw2 = abs(normalize(vWn));
          vec2 fp = (aw2.x > aw2.y && aw2.x > aw2.z) ? vWp.zy : (aw2.y > aw2.z ? vWp.xz : vWp.xy);
          vec2 fc = fp / ${o.facets.toFixed(3)}; vec2 fid = floor(vec2(fc.x + fc.y, fc.x - fc.y));
          gFac = fract(sin(vec3(dot(fid, vec2(12.99, 78.23)), dot(fid, vec2(39.35, 11.13)), dot(fid, vec2(73.1, 27.9)))) * 43758.55);
          float fk = 1.0 - smoothstep(0.2, 0.45, length(fwidth(vWp)) / ${o.facets.toFixed(3)});
          gFac = mix(vec3(0.5), gFac, fk);
          diffuseColor.rgb *= 0.84 + 0.32 * gFac.z;
        }` : ''}`)
      .replace('#include <normal_fragment_maps>', (o.sheets ? `{ vec3 pw = gTilt; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }` : '') + (m.normalMap ? `{ vec3 mapN = texture2D(normalMap, gUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale; ${world ? 'mat3 gTbn = getTangentFrame(-vViewPosition, normal, gUv); normal = normalize(gTbn * mapN);' : 'normal = normalize(tbn * mapN);'} }` : '')
        + (o.hand ? `{ vec3 hn = normalize(vWn), ha = normalize(abs(hn.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), hn)), hb = cross(hn, ha), pv = mat3(viewMatrix) * (ha * gHn.x + hb * gHn.y); normal = normalize(normal + pv - dot(pv, normal) * normal); }` : '')
        + (o.facets ? `{ vec3 pw = (gFac - 0.5) * 0.34; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }` : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (0.5 + 1.7 * gT.a)' + (o.hand ? ' + gHr;' : ';'))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float hh = clamp((vWp.y - uFloodY.x) / max(uFloodY.y, 0.1), 0.0, 1.0);
          float face = 0.4 + 0.6 * clamp(dot(normalize(vWn), uFloodDir), 0.0, 1.0);
          // lamps low round the building: brightest near the foot of each part, and a sheen where the plate mirrors them
          vec3 vR = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
          float sheen = ${(o.sheen ?? 0).toFixed(2)} * pow(clamp(1.0 - abs(vR.y - 0.02) * 1.7, 0.0, 1.0), 3.0) * (0.55 + 0.45 * sin(atan(vR.z, vR.x) * 7.0));
          totalEmissiveRadiance += uLamp * ${(o.flood ?? 1).toFixed(3)} * 0.75 * uFlood * diffuseColor.rgb * mix(1.0, face, uFloodY.z) * mix(1.0, ${(o.upMin ?? 0.45).toFixed(2)}, pow(hh, ${(o.fade ?? 1).toFixed(2)})) * (0.6 + 0.6 * gT.r * gT.r) * (1.0 + sheen)${o.pools ? ` * (1.0 + (1.0 - hh) * (1.0 - hh) * 0.9 * (sin((vWp.x + vWp.z) * ${(6.2832 / o.pools).toFixed(3)}) - 0.15))` : ''};
          ${o.spots ? `{ float sa = pow(0.5 + 0.5 * cos(atan(vWn.z, vWn.x) * ${o.spots[0].toFixed(1)}), 9.0), sy = (vWp.y - ${o.spots[1].toFixed(2)}) / ${o.spots[2].toFixed(2)};
            totalEmissiveRadiance += uLamp * ${o.spots[3].toFixed(2)} * uFlood * diffuseColor.rgb * sa * exp(-sy * sy * (sy < 0.0 ? 6.0 : 1.0)); }` : ''}
        }`);
  };
  m.customProgramCacheKey = () => `shrine-gold-${o.sheen ?? 0}-${o.pools ?? 0}-${o.spots ?? 0}-${o.fade ?? 1}-${o.flood ?? 1}-${o.upMin ?? 0}-` + (o.key || 'g') + (world ? 'w' : 'u') + (o.facets ? 'f' : '') + (o.sheets ? JSON.stringify(o.sheets) : '') + (o.hand ? `-hand${o.hand}` : '');
  return m;
}

// the marks of the hand: gP in metres along the wall (y up)
const handCode = (o, world) => { const f = (v) => Number(v).toFixed(4), k = o.hand, q = o.sheets; return `{ vec2 gP = gUv${q ? '' : world ? ` * ${f(world)}` : ` * ${f(o.per ?? 1)}`}; float gpx = length(fwidth(gP)), gnr = 1.0 - smoothstep(0.004, 0.03, gpx);
          vec4 a = texture2D(uGoN, gP * 0.23), b = texture2D(uGoN, gP * 1.1 + 0.37), c = texture2D(uGoN, gP * 3.1), d = texture2D(uGoN, vec2(gP.x * 1.7, gP.y * 0.16)), e = texture2D(uGoN, gP * vec2(0.9, 14.0));
          gHn = ((a.rb - 0.5) * 0.05 + (b.rg - 0.5) * 0.02 + (c.gb - 0.5) * 0.018 * gnr) * ${f(k)};
          float cl = smoothstep(0.3, 0.68, a.g * 0.75 + b.r * 0.25), run = smoothstep(0.5, 0.78, d.g) * (0.5 + 0.5 * b.g);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.0, 0.94, 0.85), vec3(1.05, 1.02, 0.98), cl), ${f(0.8 * k)}) * (1.0 - ${f(0.12 * k)} * run) * (1.0 + ${f(0.12 * k)} * (c.b - 0.5) * gnr);
          gHr = ${f(k)} * (0.07 * run + 0.05 * (1.0 - cl) + 0.06 * (e.b - 0.35) * gnr);
          ${q ? `{ vec2 ss = vec2(${f(q.w ?? 0.42)}, ${f(q.h ?? q.w ?? 0.42)}), sp2 = gUv / ss; ${q.bond ? 'sp2.x += 0.5 * mod(floor(sp2.y), 2.0);' : ''} vec2 sf2 = fract(sp2) * ss, nq = min(sf2, ss - sf2) - 0.022, sg2 = sign(ss * 0.5 - sf2); float nd = length(nq), nv = smoothstep(0.0027, 0.002, nd) * gnr;
          ${q.net ? '' : 'gHn += nq * sg2 / 0.0027 * 0.5 * nv; diffuseColor.rgb *= 1.0 - 0.4 * gnr * smoothstep(0.0045, 0.0028, nd) * (1.0 - nv);'} }` : ''} }`; };

// one polished sheet after another: its own turn, swell, tone and polish, a hair-thin joint round it
const sheetCode = (q, uvCode) => { const f = (v) => v.toFixed(4); return `${uvCode} vec4 gT; vec3 gTilt; {
  vec2 sp = gUv / vec2(${f(q.w ?? 0.42)}, ${f(q.h ?? q.w ?? 0.42)}); ${q.net ? 'sp = vec2(sp.x + sp.y, sp.x - sp.y);' : ''} ${q.bond ? 'sp.x += 0.5 * mod(floor(sp.y), 2.0);' : ''}
  vec2 si = floor(sp), sf = sp - si, sw = max(fwidth(gUv / vec2(${f(q.w ?? 0.42)}, ${f(q.h ?? q.w ?? 0.42)})), vec2(1e-5)); float far = max(sw.x, sw.y), sk = 1.0 - smoothstep(0.25, 0.9, far);
  vec3 sh1 = fract(sin(vec3(dot(si, vec2(12.99, 78.23)), dot(si, vec2(39.35, 11.13)), dot(si, vec2(73.1, 27.9)))) * 43758.55);
  vec2 sd = min(sf, 1.0 - sf) * vec2(${f(q.w ?? 0.42)}, ${f(q.h ?? q.w ?? 0.42)}); float jd = min(sd.x, sd.y), jp = far * ${f(Math.min(q.w ?? 0.42, q.h ?? q.w ?? 0.42))}, jw = ${f(q.joint ?? 0.004)};
  float jo = (1.0 - smoothstep(jw * 0.5, jw * 0.5 + max(jp, 0.0015), jd)) * clamp(jw * 1.6 / max(jp, 1e-4), 0.0, 1.0);
  float tn = mix(1.0, 1.0 - ${f(q.tone ?? 0.16)} + ${f(q.tone ?? 0.16)} * sh1.z, sk);
  gT = vec4(vec3(tn) * mix(vec3(1.0), vec3(1.0, 0.96, 0.86), sh1.x * sk * ${f(Math.min(1, (q.tone ?? 0.16) * 3))}) * (1.0 - ${f(q.seam ?? 0.35)} * jo), 0.12 + 0.16 * sh1.y * sk + 0.3 * jo);
  vec3 wn = normalize(vWn), ta = normalize(abs(wn.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), wn)), tb = cross(wn, ta); vec2 sq = (sh1.xy - 0.5) * 2.0 * ${f(q.tilt ?? 0.02)} + (sf - 0.5) * 2.0 * ${f(q.pillow ?? 0.02)} * (0.5 + sh1.z);
  gTilt = (ta * sq.x + tb * sq.y) * sk; }
  diffuseColor.rgb *= gT.rgb;`; };

// the material alone (part viewer): hand-beaten sheets as on the front of a gold iwan
export function build(ctx) {
  const S = shrineShared(ctx);
  const m = goldMaterial(S, null, { world: 1, sheets: { w: 0.42, h: 0.3, bond: true, tilt: 0.035, pillow: 0.03, tone: 0.18, joint: 0.0025, seam: 0.4 }, hand: 1, color: 0xf4cc7c, rough: 0.13, env: 1.5, flood: 0.3, sheen: 1.6, key: 'demo' });
  m.userData.applyColors = (col, night) => { S.setNight(night); m.envMap = night > 0.5 ? S.env.night : S.env.day; };
  return m;
}

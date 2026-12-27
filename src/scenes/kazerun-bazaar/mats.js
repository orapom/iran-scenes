// The materials of the bazaar, all drawn here: whitewash, old stained plaster, terrazzo bricks, patterned floor tiles, roller
// shutters, corrugated sheet, wood, rubble stone, earth, asphalt, cloth, metal (the numbers of the sheets: sheets.js). Every one takes the two baked lights of
// geo.js: the share of open sky (so roofed lanes are dim) and the lamps (a term of their own, by night and in the shops).
import { MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial, MeshDepthMaterial, RGBADepthPacking, CanvasTexture, RepeatWrapping, SRGBColorSpace, DoubleSide, Color, MultiplyBlending, AdditiveBlending, Vector2 } from 'three';
import { beside } from '../../beside.js';
import { list, draw } from './sheets.js';
import { envOf } from './env.js';
import { sheet as packSheet } from './packs.js';
import { sheet as printSheet } from './fabrics.js';
import { sheet as feltSheet } from './felts.js';
import { sheet as posterSheet } from './posters.js';

export const meta = {
  id: 'kazerun-bazaar/materials', name: { fa: 'مصالح بازار', en: 'Materials of the bazaar' }, kind: 'material', place: 'kazerun-bazaar', made: 'code',
  sources: ['places/kazerun-bazaar/NOTES.md#vaulted-lanes'],
};

let SHEETS = null;   // the drawn sheets, shared by the eras: the second one to be built need not draw them again
function* textures(ctx) {   // their points come from workers while the page goes on building (DRAWN); without workers they are drawn here, a yield after each
  if (SHEETS) return SHEETS;
  const T = {}, L = list(), B = beside(ctx, () => import('./sheets.job.js'), draw), jobs = [];
  for (const [name, d] of Object.entries(L)) {
    const tex = (srgb) => { const c = document.createElement('canvas'), t = new CanvasTexture(c); c.width = c.height = d.n; if (d.px !== 1 || name === 'wear') { t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; } if (d.px !== 1) t.repeat.set(1 / d.size, 1 / d.size); if (srgb) t.colorSpace = SRGBColorSpace; return t; };
    const t = d.px === 1 ? { map: tex() } : { map: tex(true), normalMap: d.bump ? tex() : null, rough: d.rough }; T[name] = d.px === 1 ? t.map : t;
    const put = (x, px) => { x.image.getContext('2d').putImageData(new ImageData(px, d.n, d.n), 0, 0); x.needsUpdate = true; };
    jobs.push(B.get(name, (r) => { put(t.map, r.map); if (r.nm) put(t.normalMap, r.nm); })); if (!B.on) yield;
  }
  T.drawn = B.on ? Promise.all(jobs).then(() => { T.drawn = null; }) : null; return SHEETS = T;
}

const light = () => ({ uLamp: { value: 0 }, uLampCol: { value: new Color('#ffd9a0') }, uShop: { value: 0.35 }, uShopCol: { value: new Color('#ffd9a0') }, uBounce: { value: new Color(0.5, 0.48, 0.44) } });
export let LIGHT = light();   // of the set of materials made last: each era has its own (two can be alive at once), so a scene keeps what it finds here after mats()
// uBounce: daylight thrown about under the roofs, the same from all sides   // uShop: shop lights by day
export const DRAWN = new WeakMap();   // materials -> { drawn: a promise of the moment all their sheets are there, null once they are }
const cache = new WeakMap(), WEAR = { value: null };
// what time does to a surface, on top of its map. wear: r = cracks, g = broad noise, b = drips
// the sheets are small and come round every few metres: `vary` jumps to another part of one from patch to patch, so that no two walls wear alike
const VARY = `
vec4 vary(sampler2D t, vec2 p, vec2 at) { float k = texture2D(tWear, at * 0.043 + 0.31).g * 14.0, i = floor(k), f = smoothstep(0.3, 0.7, k - i); vec2 dx = dFdx(p), dy = dFdy(p);
  return mix(textureGrad(t, p + sin(vec2(3.1, 7.3) * i) * 0.5, dx, dy), textureGrad(t, p + sin(vec2(3.1, 7.3) * (i + 1.0)) * 0.5, dx, dy), f); }`;
const EXTRA = {
  wall: `{ vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.23 + 0.7, vMapUv + 40.0).rgb;
    float rep = smoothstep(0.67, 0.69, w3.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.45, 0.43) * (0.8 + 0.4 * w1.g), rep * 0.5);   // patched with cement
    diffuseColor.rgb *= 1.0 - 0.2 * w1.r * smoothstep(0.61, 0.7, w2.g);
    float foot = smoothstep(1.15, 0.05, vWy + (w1.g - 0.5) * 1.5) , damp = smoothstep(0.32, 0.0, vWy + (w1.b - 0.5) * 0.4); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.6, 0.52), foot * 0.75) * (1.0 - 0.35 * damp); }`,
  soot: `{ vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.17 + 0.7, vMapUv + 40.0).rgb, w4 = texture2D(tWear, vMapUv * vec2(1.7, 0.13)).rgb;
    // the lime gone, the mud plaster showing: in clusters, not everywhere; its upper lip throws a shadow, the lower one catches light, a thin skin of old lime round it; elsewhere patches of newer gypsum
    vec3 wf = texture2D(tWear, vMapUv * 6.7).rgb; float bare = 0.605 + 0.075 * smoothstep(0.62, 0.42, w3.g), jag = (w1.g - 0.5) * 0.2 + (wf.g - 0.5) * 0.045, d0 = w2.g + jag, d1 = vary(tWear, (vMapUv + vec2(0.0, 0.007)) * 0.31 + 0.2, vMapUv).g + jag;
    bare += 0.03 - 0.085 * smoothstep(1.1, 0.1, vWy) - 0.05 * smoothstep(2.9, 3.9, vWy);   // most is lost where damp climbs from the paving and where the roof lets the rain in
    float flake = smoothstep(bare, bare + 0.008, d0), skin = smoothstep(bare - 0.022, bare - 0.016, d0) * (1.0 - flake), lip = clamp((d0 - d1) * 90.0, -1.0, 1.0) * flake * (1.0 - smoothstep(bare + 0.008, bare + 0.03, d0)), mend = smoothstep(0.6, 0.612, w2.b + (w1.b - 0.5) * 0.1) * (1.0 - flake);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.9, 0.87, 0.82), skin); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.585, 0.55) * (0.94 + 0.1 * wf.b), mend * 0.45);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.385, 0.31) * (0.62 + 0.45 * w1.g + 0.4 * (wf.g - 0.3)), flake * 0.82) * (1.0 - 0.38 * max(lip, 0.0) + 0.22 * max(-lip, 0.0)) * (0.985 + 0.05 * (wf.b - 0.5));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.45, 0.43) * (0.8 + 0.4 * w1.g), smoothstep(0.66, 0.68, w3.g) * 0.55);
    float wash = texture2D(tWear, vMapUv * vec2(0.071, 0.05) + 0.55).g; diffuseColor.rgb *= mix(vec3(1.0), vec3(1.1, 0.93, 0.87), smoothstep(0.5, 0.6, wash + (w1.g - 0.5) * 0.07) * (1.0 - flake) * 0.85);   // an old pink wash (negah-4)
    float hand = smoothstep(0.5, 0.95, vWy) * smoothstep(1.95, 1.35, vWy + (w1.b - 0.5) * 0.5), foot = smoothstep(1.2, 0.05, vWy + (w1.g - 0.5) * 1.5), high = smoothstep(2.6, 4.4, vWy + (w3.b - 0.5) * 2.2);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.53, 0.45), min(1.0, foot * 0.8 + hand * (0.3 + 0.45 * w1.b))) * mix(vec3(1.0), vec3(0.68, 0.64, 0.6), high * 0.8);   // greasy at the height of hands, wet dirt at the foot, soot below the roof
    diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.52, 0.7, w4.g) * smoothstep(1.4, 3.6, vWy); }`,
  wall20: `{ float ho = texture2D(tWear, vMapUv * 0.037 + 0.15).g, gr = texture2D(tWear, vMapUv * 0.9).g; vec3 mud = vec3(0.47, 0.36, 0.25) * (0.8 + 0.45 * gr); diffuseColor.rgb = mix(diffuseColor.rgb, mud, 0.8 * smoothstep(0.53, 0.56, ho + (gr - 0.5) * 0.04)); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.12, 1.09, 1.02), smoothstep(0.46, 0.43, ho));
     vec3 w1 = texture2D(tWear, vMapUv * 1.53).rgb, w2 = vary(tWear, vMapUv * 0.31 + 0.2, vMapUv).rgb, w3 = vary(tWear, vMapUv * 0.23 + 0.7, vMapUv + 40.0).rgb;
    float rep = smoothstep(0.67, 0.69, w3.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.4, 0.28) * (0.8 + 0.4 * w1.g), rep * 0.6);   // patched with mud
    diffuseColor.rgb *= 1.0 - 0.2 * w1.r * smoothstep(0.61, 0.7, w2.g);
    float foot = smoothstep(1.15, 0.05, vWy + (w1.g - 0.5) * 1.5) , damp = smoothstep(0.32, 0.0, vWy + (w1.b - 0.5) * 0.4); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.6, 0.52), foot * 0.75) * (1.0 - 0.35 * damp); }`,
  stone: `{ float a = texture2D(tWear, vMapUv * 0.37 + 0.1).g, b = texture2D(tWear, vMapUv * 0.13 + 0.6).b; diffuseColor.rgb *= 0.72 + 0.62 * smoothstep(0.3, 0.7, a); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.47, 0.38) * (0.7 + 0.6 * a), 0.75 * smoothstep(0.55, 0.64, b + (a - 0.5) * 0.3)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.68, 0.61, 0.52), smoothstep(0.9, 0.0, vWy + (a - 0.5) * 1.2) * 0.7); }`,   // mortar smeared over some of it, dirt at the foot
  lime: `{ float n = texture2D(tWear, vMapUv * 0.5).g, m = texture2D(tWear, vMapUv * 0.17 + 0.4).g; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.7, 0.63, 0.53), smoothstep(1.3, 0.0, vWy + (n - 0.5) * 1.8) * 0.75) * (0.84 + 0.3 * m) * (1.0 - 0.14 * smoothstep(0.55, 0.7, n)); }`,
  foot: `{ vec3 w1 = texture2D(tWear, vMapUv * 0.9).rgb; diffuseColor.rgb *= vec3(1.09, 1.04, 0.95) * mix(vec3(1.0), vec3(0.6, 0.53, 0.44), smoothstep(1.7, 0.1, vWy + (w1.b - 0.5) * 2.0) * 0.7) * (1.0 - 0.25 * smoothstep(0.5, 0.7, w1.b)); }`,
  floor: `{ vec2 cl = floor(vMapUv * 4.0); float h = fract(sin(dot(cl, vec2(12.9898, 78.233))) * 43758.5453); vec3 w1 = texture2D(tWear, vMapUv * 0.11).rgb, w2 = texture2D(tWear, vMapUv * 0.63 + 0.3).rgb; vec3 dust = vec3(0.37, 0.33, 0.28);
    diffuseColor.rgb *= 0.84 + 0.24 * h; if (h > 0.982) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.245, 0.225) * (0.7 + 0.6 * w2.g), 0.9);   // a tile gone, filled with cement
    float edge = (1.0 - smoothstep(0.7, 0.96, vLit.x + (w2.g - 0.5) * 0.3)) * step(0.62, vLit.x);   // in the roofed lanes the light says nothing of the walls
    diffuseColor.rgb = mix(diffuseColor.rgb, dust * (0.75 + 0.5 * w2.g), clamp(0.55 * smoothstep(0.46, 0.66, w1.g) + 0.75 * edge, 0.0, 0.85));
    diffuseColor.rgb *= 1.0 - 0.14 * smoothstep(0.58, 0.74, w2.g) - 0.3 * w2.r * step(0.5, h); }`,
};
export function patch(m, hole, fine, worn, extra) {   // fine: the map's mean brightness, for grain seen close to
  if (fine) m.userData.fine = fine;
  const met = m.metalness > 0.5, dull = () => m.userData.dull || 0;   // dull: how much of its colour dust and use have taken   // spun metal shows lamps as streaks, not as a glow
  const own = LIGHT; m.onBeforeCompile = (s) => {   // own: the shader is compiled later, when another era may be under way
    Object.assign(s.uniforms, own); if (extra) s.uniforms.tWear = WEAR;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aLight; varying vec2 vLit; varying float vWy;${hole ? ' attribute vec2 aHole; varying vec2 vHole;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvLit = aLight;
#ifdef USE_INSTANCING
 vWy = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;
#else
 vWy = (modelMatrix * vec4(transformed, 1.0)).y;
#endif
${hole ? ' vHole = aHole;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vLit; uniform float uLamp, uShop; uniform vec3 uLampCol, uShopCol, uBounce; varying float vWy;${extra ? ' uniform sampler2D tWear;' + VARY : ''}${hole ? ' varying vec2 vHole;' : ''}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${hole ? 'if (dot(vHole, vHole) < 0.078) discard;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${dull() ? `diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, ${(1 - dull()).toFixed(2)});` : ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${fine ? `diffuseColor.rgb *= mix(1.0, texture2D(map, vMapUv * 5.3 + 0.37).g / ${fine.toFixed(2)}, 0.26);` : ''}${worn ? `
        float dm = ${extra ? 'vary(map, vMapUv * 0.23 + 0.13, vMapUv + 20.0)' : 'texture2D(map, vMapUv * 0.23 + 0.13)'}.a * 0.62 + texture2D(map, vMapUv.yx * 0.71 + 0.41).a * 0.3 + texture2D(map, vMapUv * 2.3).a * 0.08, lost = smoothstep(${worn}, ${worn} + 0.012, dm), rim = smoothstep(${worn} - 0.02, ${worn}, dm) - lost;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.27, 0.19) * (0.75 + 0.5 * dm), lost * 0.85) * (1.0 - 0.3 * rim);` : ''}\n${extra ? EXTRA[extra] : ''}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vLit.x; reflectedLight.indirectSpecular *= vLit.x;
        reflectedLight.indirectDiffuse += material.diffuseColor * uBounce * smoothstep(0.0, 0.5, vLit.x) * (1.0 - vLit.x);
        reflectedLight.indirectDiffuse += material.diffuseColor * (vLit.y >= 1.0 ? uShopCol * mix(0.5, 1.22, smoothstep(0.1, 2.7, vWy)) : uLampCol) * vLit.y * (uLamp + uShop * step(1.0, vLit.y)) * (0.78 + 0.34 * dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))${met ? ' * (0.4 + 0.8 * smoothstep(0.17, 0.03, abs(normal.x - 0.42)) + 0.55 * smoothstep(0.1, 0.02, abs(normal.x + 0.55)) + 0.3 * smoothstep(0.35, 0.9, normal.y))' : ''};   // the lamps hang overhead`);
  };
  m.customProgramCacheKey = () => `kz${met ? 'm' : ''}${dull()}${hole ? 'h' : ''}${fine || ''}${worn || ''}${extra || ''}`; return m;
}
export function mats(ctx) { const g = matsBySteps(ctx); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* matsBySteps(ctx) {
  if (cache.has(ctx.scene)) return cache.get(ctx.scene);
  const T = yield* textures(ctx); LIGHT = light(); WEAR.value = T.wear; const std = (t, o = {}, hole, fine, worn, extra) => patch(new MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.92, vertexColors: true, ...o }), hole, fine, worn, extra), lam = (t, o = {}, fine) => patch(new MeshLambertMaterial({ ...(t ? { map: t.map } : {}), vertexColors: true, ...o }), false, fine);
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  depth.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aHole; varying vec2 vHole;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole = aHole;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (dot(vHole, vHole) < 0.078) discard;');
  };
  const M = {
    white: std(T.white), lime: std(T.white, { roughness: 0.6 }, false, null, null, 'lime'), old: std(T.old, {}, false, 0.58, '0.872', 'wall'), crust: std(T.old, {}, false, 0.58, null, 'foot'), webWhite: std(T.white, { side: DoubleSide }, true), webOld: std(T.old, { side: DoubleSide }, true, 0.58, '0.865'),
    pave: std(T.pave, { roughness: 0.9 }, false, null, null, 'floor'),
    limed: std(T.white, {}, false, 0.9, null, 'soot'), paver: std(T.paver, { roughness: 0.6 }, false, null, null, 'floor'), poster: std({ map: posterSheet(), normalMap: null }, { roughness: 0.8 }), felt: std({ map: feltSheet(), normalMap: null }, { roughness: 1, side: DoubleSide, alphaTest: 0.5 }), print: std({ map: printSheet(), normalMap: null }, { roughness: 0.95, side: DoubleSide }),
    terrazzo: std(T.terrazzo, { roughness: 0.42 }), petal: std(T.petal, { roughness: 0.6 }), ogee: std(T.ogee, { roughness: 0.62 }), octa: std(T.octa, { roughness: 0.7 }, false, null, null, 'floor'), scallop: std(T.scallop, { roughness: 0.78 }, false, null, null, 'floor'),
    shutter: std(T.shutter, { roughness: 0.55, metalness: 0.25 }, false, null, null, 'foot'), pack: std({ map: packSheet(), normalMap: null }, { roughness: 0.8 }), sign: std(T.sign, { roughness: 0.5 }), sheet: std(T.sheet, { roughness: 0.6, metalness: 0.3, side: DoubleSide }), wood: std(T.wood, { roughness: 0.8 }), mat: std(T.mat, { side: DoubleSide, alphaTest: 0.5 }),
    stone: std(T.stone, {}, false, null, null, 'stone'), brick: std(T.brick), earth: lam(T.earth, {}, 0.33), asphalt: lam(T.asphalt), grass: lam(T.grass), house: lam(T.render, {}, 0.62), cloth: std(T.weave, { roughness: 0.95, side: DoubleSide }), metal: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.55, map: T.brush.map, normalMap: T.brush.normalMap, normalScale: new Vector2(0.5, 0.5) })), paint: patch(new MeshStandardMaterial({ map: T.used.map, vertexColors: true, roughness: 0.6 })), grain: std(T.grain, { roughness: 0.95 }),
    wet: patch(new MeshStandardMaterial({ alphaMap: T.wet, vertexColors: true, transparent: true, opacity: 0.74, depthWrite: false, roughness: 0.09, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),   // water on a floor: darkens it, shines at a low angle
    slab: new MeshBasicMaterial({ map: T.slab, transparent: true, depthWrite: false, blending: MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    shade: new MeshBasicMaterial({ map: T.spot, transparent: true, depthWrite: false, blending: MultiplyBlending, premultipliedAlpha: true, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),   // the soft dark under things that stand on the ground
    beam: new MeshBasicMaterial({ map: T.fall, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }), steam: new MeshBasicMaterial({ map: T.puff, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false }),   // light in dust and steam (beams.js)
    spill: new MeshBasicMaterial({ map: T.fall, color: '#000', transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),   // shop light on the paving at night
    leaf: lam(null, { side: DoubleSide }), spray: lam(T.spray, { side: DoubleSide, alphaTest: 0.4 }), body: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.12, shadowSide: DoubleSide })), glass: patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 1 })),   // spray: twigs of leaves; body: car paint
    glow: new MeshBasicMaterial({ color: '#6b675f' }), tube: new MeshBasicMaterial({ color: '#fff6e2' }),   // lane lamps (applyColors lights them), shop tubes
  };
  for (const k of ['cloth', 'print', 'paint', 'pack', 'sign', 'shutter']) M[k].userData.dull = 0.24;
  if (ctx.era === 'complete') {   // the 1920s: wood gone grey in the sun, not oiled orange; walls that change from house to house: fresh lime, stained plaster, mud and straw
    M.wood.userData.dull = 0.62; M.wood.color.setRGB(1.75, 1.66, 1.5); M.old = std(T.old, {}, false, 0.58, '0.85', 'wall20');
  }
  DRAWN.set(M, T); M.sill = M.stone; M.clay = M.earth; M.lawn = M.grass; M.walk = M.paver; M.eye = new MeshBasicMaterial({ color: '#e9f0f2', side: DoubleSide });   // sill: stone that is walked on; clay: an earth roof, which is not; eye: the glass in a dome
  for (const k of ['webWhite', 'webOld']) M[k].userData = { hole: true, depth };
  for (const k of ['glass', 'glow', 'tube', 'terrazzo', 'petal', 'scallop', 'octa', 'pave', 'ogee', 'paver', 'earth', 'asphalt', 'grass', 'shade', 'slab', 'wet', 'spill', 'beam', 'steam']) M[k].userData.noShadow = true;
  const env = envOf(ctx.renderer); if (env) { M.metal.envMap = envOf(ctx.renderer, true); M.metal.metalness = 0.95; M.metal.roughness = 0.27; M.glass.envMap = env; M.wet.envMap = env; M.body.envMap = env; M.body.envMapIntensity = 0.5; for (const k of ['terrazzo', 'petal', 'paver']) { M[k].envMap = env; M[k].envMapIntensity = 0.35; } }
  cache.set(ctx.scene, M); return M;
}
export function build(ctx) { return mats(ctx).old; }

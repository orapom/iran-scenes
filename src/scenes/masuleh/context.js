// What the parts of Masuleh share: the textures, the three geometry writers (walls, roofs and timber, openings) and
// their materials. The scene passes its own mist, static shadow and lamps; a part seen alone does without them.
import { Color, Mesh, MeshStandardMaterial, Group, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { plasterTextures, earthTextures, windowTextures, mistTexture, CELL } from './textures.js';
import { Geo } from './geo.js';
import { houseKit, wallShader } from './houses.js';
import { rng } from '../../tex.js';

let T = null;   // the drawn textures, once
const MAKE = { plaster: plasterTextures, win: windowTextures, earth: earthTextures, mist: mistTexture, grain };
export function* drawTextures() { if (T) return; const D = {}; for (const k in MAKE) { D[k] = MAKE[k](); yield; } T ??= D; }   // one after another, with a stop between
export const textures = () => { if (!T) for (const _ of drawTextures()); return T; };

// timber and cloth: a fine long grain, nearly white, so the part's own colour shows
function grain(S = 256) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(4711); g.fillStyle = '#e2e0dc'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { const l = 150 + r() * 105 | 0; g.fillStyle = `rgba(${l},${l - 4},${l - 10},${0.12 + r() * 0.2})`; g.fillRect(r() * S, r() * S, 30 + r() * 200, 0.6 + r() * 1.8); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(4, 4); t.anisotropy = 4; return t;
}

const PAD = 3 / 1024;   // keep atlas samples off the neighbouring cells
export const cellUV = (cell, u0, v0, u1, v1) => { const [cu, cv] = textures().win.cell(cell), W = 0.25 - 2 * PAD, H = W; return [[cu + PAD + u0 * W, cv + PAD + v0 * H], [cu + PAD + u1 * W, cv + PAD + v0 * H], [cu + PAD + u1 * W, cv + PAD + v1 * H], [cu + PAD + u0 * W, cv + PAD + v1 * H]]; };

export function writers(seed = 1301) {
  const walls = new Geo({ aW: 4 }), roofs = new Geo(), wins = new Geo({ aLit: 1, aSeed: 1 }), r = rng(seed);
  const R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
  const env = { walls, roofs, wins, cellUV, CELL, r, R, pick, lights: [], lampList: [], folk: [], smokes: [], houses: [] };
  env.kit = houseKit(env); return env;
}

export function materials({ wrap = (m) => m } = {}) {
  const { plaster, win, earth, mist } = textures();
  const wall = wrap(wallShader(new MeshStandardMaterial({ map: plaster.map, normalMap: plaster.normalMap, vertexColors: true, roughness: 0.93, metalness: 0 }), mist), 'wall'); wall.normalScale.set(0.8, 0.8);
  const roof = wrap(new MeshStandardMaterial({ map: earth.map, normalMap: earth.normalMap, vertexColors: true, roughness: 0.96, metalness: 0 }), 'roof');
  const timber = wrap(new MeshStandardMaterial({ map: textures().grain, vertexColors: true, roughness: 0.82, metalness: 0 }), 'timber');
  const U = { uNight: { value: 0 }, uTime: { value: 0 } };
  const w = new MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, map: win.map, normalMap: win.normalMap, emissiveMap: win.glassMap, emissive: new Color('#ffe6c4'), alphaTest: 0.5, roughness: 0.55, metalness: 0 });
  w.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit, aSeed; varying float vLit; varying vec3 vTone; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float fl = aSeed > 0.86 ? 0.72 + 0.28 * sin(uTime * (7.0 + aSeed * 9.0)) * sin(uTime * (2.3 + aSeed * 3.0) + aSeed * 30.0) : 1.0;
        vLit = aLit * fl * (0.6 + 0.55 * fract(aSeed * 17.31));
        float tn = fract(aSeed * 7.73); vTone = tn > 0.35 ? vec3(0.8, 0.96, 1.32) : tn > 0.15 ? vec3(1.0) : vec3(1.0, 0.72, 0.42);   // most windows cool white (flickr040)`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit; varying vec3 vTone; uniform float uNight;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit * uNight * 2.4 * vTone;');
  };
  return { wall, roof, timber, win: wrap(w, 'win'), winU: U };
}

// the meshes of one writer set, for a part seen alone
export function group(env, mats = materials()) {
  const g = new Group();
  for (const [w, m] of [[env.walls, mats.wall], [env.roofs, mats.roof], [env.wins, mats.win]]) if (w.vc) { const o = new Mesh(w.build(), m); g.add(o); }
  g.userData.applyColors = (col, night) => { mats.winU.uNight.value = night; }; g.userData.update = (t) => { mats.winU.uTime.value = t; };
  return g;
}

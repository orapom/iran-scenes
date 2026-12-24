// Parts: one thing per file, each with `meta` and a `build(ctx)` that works on its own, outside its scene.
// See src/lib/README.md for the meta fields. The part viewer (/parts/, src/pages/parts.js) lists every module that
// exports `meta` + `build` and shows any one alone, with the standalone context made here.
//
//   import { partContext, runPart, validateMeta } from '../lib/part.js';
//   const ctx = partContext({ renderer, scene, camera });     // a scene's own ctx works too
//   const { object, tris, size } = runPart(await import('../scenes/imam-reza-shrine/minaret.js'), ctx);
//
// A part's build(ctx) returns a THREE.Object3D (a Material for kind 'material'). What moves or changes at night goes
// on the object's userData, with the same names as a scene's own hooks (src/scenes/README.md):
//   object.userData.update(t, dt, camera)    every frame (wind, water, wings)
//   object.userData.applyColors(col, night)  every frame; night 0 (day) .. 1 (night)
import {
  Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Color, Box3, Vector3, Matrix4,
} from 'three';
import { rng, noise2, fbm, glowTexture } from '../tex.js';

const M4 = new Matrix4();

export const KINDS = ['building', 'building-part', 'statue', 'relief', 'inscription', 'plant', 'tree', 'prop', 'person',
  'animal', 'material', 'terrain', 'water', 'sky'];
export const MADE = ['code', 'sculta', 'blender', 'materialcraft'];

// The problems with a meta, as a list of strings (empty when it is fine). `file`, when given, is named in each.
export function validateMeta(meta, file = '') {
  const P = [], at = file ? `${file}: ` : '';
  if (!meta || typeof meta !== 'object') return [`${at}no meta object`];
  const str = (v) => typeof v === 'string' && v.trim().length > 0;
  if (!str(meta.id) || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(meta.id)) P.push(`id "${meta.id}" is not "<place>/<thing>" in lower-case-with-dashes`);
  if (!meta.name || !str(meta.name.fa) || !str(meta.name.en)) P.push('name needs { fa, en }');
  else if (/^[A-Za-z0-9]/.test(meta.name.fa.trim())) P.push('name.fa must begin with a Persian word');
  if (!KINDS.includes(meta.kind)) P.push(`kind "${meta.kind}" is not one of ${KINDS.join(', ')}`);
  if (!str(meta.place)) P.push('place missing (a place id, or "shared")');
  else if (meta.id && meta.place !== meta.id.split('/')[0]) P.push(`place "${meta.place}" differs from the id's prefix`);
  if (!MADE.includes(meta.made)) P.push(`made "${meta.made}" is not one of ${MADE.join(', ')}`);
  if (meta.made && meta.made !== 'code' && !str(meta.generator)) P.push(`made "${meta.made}" needs generator (the script that makes it)`);
  const s = meta.size;
  if (meta.kind !== 'material' && meta.kind !== 'sky') {
    if (!s || !['w', 'd', 'h'].every((k) => typeof s[k] === 'number' && s[k] >= 0)) P.push('size needs { w, d, h } in metres');
  }
  if (!Array.isArray(meta.sources) || !meta.sources.length || !meta.sources.every(str)) P.push('sources needs at least one entry');
  if (meta.budget != null && (typeof meta.budget !== 'object' || (meta.budget.tris != null && !(meta.budget.tris >= 0)))) P.push('budget.tris must be a number, 0 for a part of light or points');
  return P;
}

// Colours of a palette as the engine eases them (src/engine.js PALETTES), for parts that read ctx.col.
const DAY = { sky1: '#5f93d3', sky2: '#9fc1e6', sky3: '#dbe6ee', hill1: '#d3dcc6', hill2: '#c3cfb3', bird: '#2b2a26', moon: '#e4e6e0' };
const NIGHT = { sky1: '#05080f', sky2: '#0b1424', sky3: '#13233a', hill1: '#0a111c', hill2: '#060a12', bird: '#cfd8e6', moon: '#e6e2cf' };
export function paletteAt(night, col = {}) {
  for (const k of Object.keys(DAY)) (col[k] ||= new Color()).set(DAY[k]).lerp(new Color(NIGHT[k]), night);
  return col;
}

// A context like the one a scene's build gets (src/scenes/README.md), for building a part alone. Pass the renderer;
// scene, camera and lights are made when not given. `standalone: true` tells a part it is shown on its own.
export function partContext({ renderer, scene = new Scene(), camera = new PerspectiveCamera(45, 1.6, 0.05, 4000), night = 0, still = false, place } = {}) {
  const hemi = new HemisphereLight(0xffffff, 0x888888, 0), back = new DirectionalLight(0xffffff, 0), key = new DirectionalLight(0xffffff, 0);
  return {
    scene, camera, renderer, rng, noise2, fbm, STILL: still, era: undefined, place,
    col: paletteAt(night), lights: { hemi, back, key }, textures: { glow: glowTexture() },
    standalone: true,
  };
}

// Triangles drawn for an object (instanced meshes count each instance; lines and points count none).
export function countTris(root) {
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const g = o.geometry, idx = g.index, pos = g.attributes.position;
    let t = idx ? idx.count / 3 : pos ? pos.count / 3 : 0;
    if (g.drawRange && g.drawRange.count !== Infinity) t = Math.min(t, g.drawRange.count / 3);
    n += t * (o.isInstancedMesh ? o.count : 1);
  });
  return Math.round(n);
}

// The size of an object's box in metres: { w (x), d (z), h (y), box }. Sprites and lines are left out (glows are wide).
export function sizeOf(root) {
  const box = new Box3(), b = new Box3();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!(o.isMesh) || o.isSprite || !o.geometry) return;
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(M4).applyMatrix4(o.matrixWorld); if (isFinite(b.min.x)) box.union(b); } return; }
    b.setFromObject(o, false); if (isFinite(b.min.x)) box.union(b);
  });
  const s = box.isEmpty() ? new Vector3() : box.getSize(new Vector3());
  return { w: s.x, d: s.z, h: s.y, box };
}

// Build one part module alone: { meta, object (or material), tris, size, problems }.
export function runPart(mod, ctx) {
  const problems = validateMeta(mod.meta);
  if (typeof mod.build !== 'function') problems.push('no build(ctx) function');
  const out = mod.build(ctx);
  if (out && out.isMaterial) return { meta: mod.meta, material: out, object: null, tris: 0, size: null, problems };
  if (!out || !out.isObject3D) { problems.push('build did not return an Object3D or a Material'); return { meta: mod.meta, object: null, tris: 0, size: null, problems }; }
  return { meta: mod.meta, object: out, tris: countTris(out), size: sizeOf(out), problems };
}

// Call the userData hooks of every part under a root (what a scene does for the parts it assembles).
export function partHooks(root) {
  const up = [], ap = [];
  root.traverse((o) => { if (o.userData.update) up.push(o.userData.update); if (o.userData.applyColors) ap.push(o.userData.applyColors); });
  return {
    update(t, dt, camera) { for (const f of up) f(t, dt, camera); },
    applyColors(col, night, sky) { for (const f of ap) f(col, night, sky); },
  };
}

// Pull the literal `export const meta = { ... }` out of a module's source (for the build's index, without running the
// module). Returns the object, or null when there is none; throws when it is not a plain literal.
export function metaFromSource(src) {
  const m = /^export\s+const\s+meta\s*=\s*\{/m.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length - 1, depth = 0, q = null;
  const s0 = i;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; }
    else if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) break; }
  }
  const lit = src.slice(s0, i + 1);
  return Function(`"use strict"; return (${lit});`)();
}

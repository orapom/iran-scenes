// One shader for materials that differ only in numbers. The scene's own patches (light pools, wear, glaze, mirror glass) write
// their numbers into the shader's text, so each material was a program of its own to compile: some 200 more than there are kinds
// of surface. Here the finished text of a patch is the program's key, and those numbers that differ between materials of one kind
// go in as uniforms: which ones they are stands in lean-table.js (made by make-lean.mjs from the scene itself; a number missing
// there only means a program more, never another picture). Each material's patch runs once, its result is kept for the compiler.
import { BackSide, CustomBlending, DataTexture, DoubleSide, FrontSide, NormalBlending, SRGBColorSpace, ShaderChunk, ShaderLib } from 'three';
import { TABLE } from './lean-table.js';
import { shareOne } from './one-shader.js';

const ID = { MeshStandardMaterial: 'physical', MeshPhysicalMaterial: 'physical', MeshLambertMaterial: 'lambert', MeshBasicMaterial: 'basic' };
// a number with a point, with its sign where that is a sign and no minus; none in preprocessor lines, constants and names
const NUM = /#[^\n]*|\bconst\b[^;]*;|(?:(?<=[(,=*/?:<>]\s*)-)?(?<![\w.])(?:\d+\.\d*|\.\d+)(?:e[+-]?\d+)?(?![\w.])/g;
const skip = (s) => s[0] === '#' || s[0] === 'c';
export const bare = (src) => src.replace(NUM, (s) => (skip(s) ? s : '~'));
export const numbers = (src) => (src.match(NUM) || []).filter((s) => !skip(s));
export const hash = (s) => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31 + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const seen = new WeakSet(), keys = new Map();   // the finished text -> a short name
export const LOG = [];   // for make-lean.mjs (?lean=log)
const log = typeof location !== 'undefined' && location.search.includes('lean=log');

function lift(src, name) {
  const at = TABLE[hash(bare(src))]; if (!at) return [src, null];
  const want = new Set(at), vals = []; let i = -1;
  const out = src.replace(NUM, (s) => { if (skip(s)) return s; i++; if (!want.has(i)) return s; vals.push(parseFloat(s)); return `${name}[${vals.length - 1}]`; });
  return [`uniform float ${name}[${vals.length}];\n${out}`, vals];
}
// A material without a picture and the same with one are two programs. Where both kinds are there, the one without gets a picture of one white point (and one that does not shine by itself likewise):
// the same to the last bit, and one program for the two. Plain materials of three.js: all; those with a patch: the patches named in PLAIN (the hash of their text; one missing there only means a program more).
const BODY = new WeakMap(), evened = new WeakSet(), PLAIN = new Set(['1xpttkn1uhwksb', '3c359u4dl5gy', '14zy9zd5sjtx1', 'akjyhv15ixo1d', '6qta2r1bm59lb', '6guxf4uk55vm']); let white = null; export const EVEN = new Map();
export const point = () => { if (!white) { white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.colorSpace = SRGBColorSpace; white.name = 'white-point'; white.needsUpdate = true; } return white; };
// The same for what is dull and what shines: the dull one is given the sky's picture at strength 0, and then the shader does not look at it (a line of our own in three.js' text), so it costs nothing at the points.
const DULL = new Set(['1xpttkn1uhwksb', '1d5s72h16fn4dx', 't7zcc11q08gj9', '3c359u4dl5gy', '14zy9zd5sjtx1', 'akjyhv15ixo1d', '6qta2r1bm59lb', '1b63h404ea03k']);
{ const k = 'envmap_physical_pars_fragment', t = ShaderChunk[k], a = t.replace(/(vec3 getIBL(?:Irradiance|Radiance)\([^)]*\) \{)/g, '$1 if (envMapIntensity == 0.0) return vec3(0.0);'); if (a !== t) ShaderChunk[k] = a; else DULL.clear(); } const ENV = DULL.size > 0;
// Two lines of three.js' own text made two shaders of one: a one-sided material and the same two-sided (the normal turned round on a back), a solid one and the same see-through (`OPAQUE`: alpha set to 1; without
// it a sheet with holes goes grey on the page, 31 Dec 2026: so the shader is told by an opacity a hair over 1 and sets it). So every material asks for the shader of the two-sided, not solid one, and the renderer is given the true side and way of blending for the moment in which it sets the card for
// a drawing (`asItIs`, told to it once): backs are thrown away as before, solid things cover as before. The same picture.
const ONE = new Set(['MeshStandardMaterial', 'MeshPhysicalMaterial', 'MeshLambertMaterial', 'MeshBasicMaterial']);
export function asItIs(renderer) { const S = renderer.state, set = S.setMaterial; if (S.asItIs) return; S.asItIs = true; S.setMaterial = (m, cw) => { const a = m.userData.oneSide, b = m.userData.solid; if (a) m.side = FrontSide; if (b) m.blending = NormalBlending; set(m, cw); if (a) m.side = DoubleSide; if (b) m.blending = CustomBlending; }; }
const THINLY = new Set(['neon', 'tent-net']);   // one layer of letters or of netting: nothing of it stands behind itself
const SOLID = (() => { const k = 'opaque_fragment', t = ShaderChunk[k], a = t.replace('#ifdef OPAQUE', 'if (opacity > 1.0) diffuseColor.a = 1.0;\n#ifdef OPAQUE'); if (a === t) return false; ShaderChunk[k] = a; return true; })();
const joined = (m) => { if (!ONE.has(m.type)) return; if (m.side === FrontSide) { m.side = DoubleSide; m.shadowSide ??= BackSide; m.forceSinglePass = true; m.userData.oneSide = true; } if (SOLID && !m.transparent && m.blending === NormalBlending && !m.alphaToCoverage && m.opacity === 1) { m.blending = CustomBlending; m.opacity = 1.0005; m.userData.solid = true; } };
export function even(root, env, mine = true) {
  root.traverse((o) => { for (const m of [].concat(o.material || [])) {
    if (evened.has(m)) continue; evened.add(m);
    if (m.transparent && m.side === DoubleSide && (!m.depthWrite || THINLY.has(m.name))) m.forceSinglePass = true;   // (clear sheets, beads, glows: three.js would draw them twice, back and front, with a program for each)
    joined(m);
    if (mine && m.type === 'MeshBasicMaterial' && !m.map && !Object.hasOwn(m, 'onBeforeCompile') && m.colorWrite) m.map = point();   // (a lamp, a pane and a sheet of light alike)
    if (m.type !== 'MeshStandardMaterial') continue; const own = Object.hasOwn(m, 'onBeforeCompile');
    if (own && seen.has(m)) m.customProgramCacheKey(); const b = own ? BODY.get(m) : 'plain';
    if (log && b) { if (!EVEN.has(b)) EVEN.set(b, new Map()); const k = `${m.envMap ? 'env ' : ''}${m.map ? 'map ' : ''}${m.emissiveMap ? 'glow ' : ''}`; EVEN.get(b).set(k, [...(EVEN.get(b).get(k) || []), m.name]); }
    if (b && env && !m.envMap && DULL.has(b)) { m.envMap = env; m.envMapIntensity = 0; }
    if (!b || own && !PLAIN.has(b)) continue; m.map ||= point(); m.emissiveMap ||= point();
  } });
}
export function lean(root) {
  root.traverse((o) => { for (const m of [].concat(o.material || [])) {
    if (seen.has(m) || !ID[m.type]) continue; if (!Object.hasOwn(m, 'onBeforeCompile')) { if (m.type !== 'MeshStandardMaterial' || m.defines?.PHYSICAL !== undefined) continue; m.onBeforeCompile = () => {}; }   // (three.js' own shares the one shader too: one-shader.js)
    seen.add(m);
    const f = m.onBeforeCompile; let R = null;
    const run = (r) => { const L = ShaderLib[ID[m.type]], sh = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; f.call(m, sh, r); const one = m.type === 'MeshStandardMaterial' && shareOne(sh, L);
      if (log) LOG.push([m.name || m.type, sh.vertexShader, sh.fragmentShader]);
      const [v, a] = lift(sh.vertexShader, 'uLv'), [g, b] = lift(sh.fragmentShader, 'uLf'); if (a) sh.uniforms.uLv = { value: a }; if (b) sh.uniforms.uLf = { value: b };
      const h = hash(bare(`${sh.vertexShader}//${sh.fragmentShader}`)); BODY.set(m, h); if (one) { PLAIN.add(h); if (ENV) DULL.add(h); }
      const text = `${v}\n//\n${g}`; let key = keys.get(text); if (!key) keys.set(text, key = `shrine-${keys.size}`); return { v, g, key, uniforms: sh.uniforms }; };
    m.onBeforeCompile = function (sh, r) { R ||= run(r); Object.assign(sh.uniforms, R.uniforms); sh.vertexShader = R.v; sh.fragmentShader = R.g; };
    m.customProgramCacheKey = () => (R ||= run()).key;
  } });
}

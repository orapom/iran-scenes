// Drawn sheets, cooked at home. A scene hands its slow drawings through one call:
//   const t = sheet('front', () => frontSheet(k));                          a texture, or an object of textures ({ map, normalMap })
// Without a cooked file (every desktop, every scene nobody cooked, a phone told to save data, a phone that cannot read ASTC, a line that broke) the code draws, as ever: nothing can break.
// With one (phones; since 27 Dec 2026 without asking, ?cook=0 draws) the sheet comes at once as its small levels, up to 64 points, out of one little pack; larger levels follow by the size they have on
// the screen (cooked/levels.js), and near a wall, standing, the code's own drawing, made in a worker, takes the cooked one's place (cooked/near.js).
// Cooked by tools/cook.mjs (which see for the files), kept on the branch `cooked`, never in main. How to bring a scene over: src/cooked/README.md
import { isPhone } from './fit.js';

let on = null;   // what answers for the sheets now: { sheet(name, draw) }
export const sheet = (name, draw) => (on ? on.sheet(name, draw) : draw());
export const has = (name) => !!on?.has?.(name);   // (what is there ready made need not be drawn ahead)
export const answer = (o) => { on = o; };   // (the pack, the cooking tool, the worker)

const ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('cook') : null;
// the scenes whose code still draws just what was cooked (tools/build.mjs compares the marks): { id: name of the large file }; any other scene's phones draw for themselves
const FRESH = typeof __COOKED__ === 'undefined' ? {} : __COOKED__;
const small = () => Math.min(innerWidth, innerHeight) < 600;   // cooked at phone size only
function astc() { try { const gl = document.createElement('canvas').getContext('webgl2'), ok = !!gl?.getExtension('WEBGL_compressed_texture_astc'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; } }

const WAIT = 12000;   // ms for the little pack once the scene's scripts are there (they share the line until then); after that the code draws
let coming = null;   // { id, pack } asked for before the scene's scripts are there, so that both travel together
export function early(id, opts) {
  if (ask === 'dump') return import('./cooked/dump.js').then((m) => { answer(m.dumper()); return null; });
  if (ask === '0' || ask !== '1' && (!FRESH[id] || navigator.connection?.saveData) || !isPhone(opts) || !small()) return null; if (coming?.id === id) return coming.pack;
  coming = { id, pack: astc() ? import('./cooked/pack.js').then((m) => m.open(id, ask === '1' ? null : FRESH[id])).catch((e) => { console.warn('cooked:', e.message); return null; }) : Promise.resolve(null) }; return coming.pack;
}
// before a scene is built: the pack is here, or the code draws. Returns what to call with the finished view
export async function ready(id, opts) {
  const p = early(id, opts); if (!p) return null; const pack = await Promise.race([p, new Promise((f) => setTimeout(f, WAIT, null))]); answer(pack || (ask === 'dump' ? on : null)); return pack ? (view) => pack.follow(view) : null;
}

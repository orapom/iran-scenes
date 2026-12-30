// One scene's cooked sheets: <site>/cooked/<id>/low.bin holds the table and every sheet's levels up to 64 points; the larger levels lie in one file beside it,
// rest-<hash>.bin, fetched level by level (a byte range each) and kept by the page itself (CacheStorage), because the site's own store lasts ten minutes.
//   low.bin: deflated: [length of the table, 4 bytes][table, JSON][levels]
//   table: { rest, cuts: [where the second and the later files of the large one begin: rest-<hash>-2.bin, ...; all places are counted through], sheets: { name: { as: 'other name' } | { of: 'other name', repeat, offset }: a texture of its own over the same picture | { near, t: { map: { w, h, s: 1 when sRGB, wrap, repeat, offset, filter, an, base: the first level of the pack, low: [at, length],
//            hi: [[at, length in the rest file], ...] for levels 0 .. base - 1 } } } } }   (a sheet of one texture has the one key '')
// A level the blocks carry badly (many colours on few points) is there plain as well: `plain: { level: [at, length] }`, all levels from that one down in one piece.
import { RGBA_ASTC_4x4_Format, RGBAFormat, SRGBColorSpace, NoColorSpace, Texture } from 'three';

export const site = (f) => new URL(import.meta.url.replace(/\/assets\/.*$/, `/${f}`)).href;
export const inflate = async (b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export const bytes = (w, h) => Math.ceil(w / 4) * Math.ceil(h / 4) * 16;
export const at = (n, l) => Math.max(1, n >> l);

export async function open(id, want = null) {   // want: the large file's name as it was checked; another one there: not to be used
  const dir = site(`cooked/${id}/`);
  const r = await fetch(`${dir}low.bin`), pieces = !!r.headers.get('x-pieces'); if (!r.ok) throw new Error(`${id}: no pack (${r.status})`);   // pieces: this server has each level as a file of its own (levels.js)
  const b = await inflate(await r.arrayBuffer());
  const n = new DataView(b.buffer).getUint32(0, true), table = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), data = b.subarray(4 + n); if (want && table.rest !== want) throw new Error(`${id}: another cooking than the one checked`);
  const made = new Map(), recs = [], stat = { sheets: 0, drawn: 0 };

  // the levels of texture e from level l down, as three.js wants them (big: the ones over `base`, largest first, else the pack's own)
  const levels = (e, l, big = []) => {
    const out = big.map((d, i) => ({ data: d, width: at(e.w, l + i), height: at(e.h, l + i) })); let o = e.low[0];
    for (let q = e.base; ; q++) { const w = at(e.w, q), h = at(e.h, q), s = bytes(w, h); out.push({ data: data.subarray(o, o + s), width: w, height: h }); o += s; if (w === 1 && h === 1) return out; }
  };
  function dress(t, rec) {   // an ordinary texture that carries blocks; it can become the drawn sheet later, in place, so that no material has to know
    t.isCompressedTexture = true; t.userData.full = [rec.e.w, rec.e.h]; Object.defineProperty(t.userData, 'rec', { value: rec, enumerable: false });
    t.clone = () => { if (rec.at !== rec.e.base || rec.own || rec.plain) low(rec); const c = dress(new Texture().copy(t), rec); rec.all.push(c); return c; }; return t;
  }
  // back to the pack's own levels, sent with the next picture (a texture made from this one shares its source)
  function low(rec) { const m = levels(rec.e, rec.e.base); for (const t of rec.all) t.dispose(); for (const t of rec.all) { t.isCompressedTexture = true; t.isDataTexture = false; t.generateMipmaps = false; t.format = RGBA_ASTC_4x4_Format; t.image = { width: m[0].width, height: m[0].height }; t.mipmaps = m; t.needsUpdate = true; } rec.at = rec.e.base; rec.own = rec.plain = false; rec.bytes = levelsBytes(rec.e, rec.e.base); }
  function make(name, key, e) {
    const t = new Texture(), rec = { name, key, e, all: [t], at: e.base, want: e.base, seen: 0, bytes: levelsBytes(e, e.base), near: Infinity, own: false };
    t.generateMipmaps = false; t.flipY = false; t.format = RGBA_ASTC_4x4_Format; t.image = { width: at(e.w, e.base), height: at(e.h, e.base) }; t.mipmaps = levels(e, e.base); t.colorSpace = e.s ? SRGBColorSpace : NoColorSpace;
    [t.wrapS, t.wrapT] = e.wrap; [t.magFilter, t.minFilter] = e.filter; t.anisotropy = e.an; t.repeat.fromArray(e.repeat); t.offset.fromArray(e.offset); t.name = `${name}${key && '.'}${key}`; dress(t, rec); t.needsUpdate = true; recs.push(rec); return t;
  }
  const me = {
    id, dir, table, pieces, recs, levels, stat, has: (name) => name in table.sheets,
    sheet(name, draw) {
      const s = table.sheets[name]; if (!s) { stat.drawn++; return draw(); } if (s.as) return me.sheet(s.as, draw); if (s.of) { const t = me.sheet(s.of, draw).clone(); t.repeat.fromArray(s.repeat); t.offset.fromArray(s.offset); return t; } if (made.has(name)) return made.get(name).out; stat.sheets++;
      const T = Object.fromEntries(Object.entries(s.t).map(([k, e]) => [k, make(name, k, e)])), out = '' in T ? T[''] : T; made.set(name, { out, T }); return out;
    },
    group: (name) => Object.values(made.get(name).T).map((t) => t.userData.rec), near: (name) => table.sheets[name].near !== 0,
    // other levels behind the same textures: level l and all below it
    put(renderer, rec, l, big) { const m = levels(rec.e, l, big); show(renderer, rec, (t) => { t.isCompressedTexture = true; t.isDataTexture = false; t.generateMipmaps = false; t.format = RGBA_ASTC_4x4_Format; t.flipY = false; t.mipmaps = m; }, { width: m[0].width, height: m[0].height }); rec.at = l; rec.own = rec.plain = false; rec.bytes = levelsBytes(rec.e, l); },
    plain(renderer, rec, l, d) {
      const m = []; for (let q = l, o = 0; ; q++) { const w = at(rec.e.w, q), h = at(rec.e.h, q); m.push({ data: d.subarray(o, o += w * h * 4), width: w, height: h }); if (w === 1 && h === 1) break; }
      show(renderer, rec, (t) => { t.isCompressedTexture = false; t.isDataTexture = true; t.generateMipmaps = false; t.format = RGBAFormat; t.flipY = false; t.mipmaps = m; }, m[0]); for (const t of rec.all) t.image = { width: m[0].width, height: m[0].height };
      rec.at = l; rec.own = false; rec.plain = true; rec.bytes = plainBytes(rec.e, l);
    },
    // the code's own drawing in the cooked one's place
    draw(renderer, rec, bitmap) { show(renderer, rec, (t) => { t.isCompressedTexture = t.isDataTexture = false; t.generateMipmaps = true; t.format = RGBAFormat; t.flipY = false; t.premultiplyAlpha = false; t.mipmaps = []; }, bitmap); rec.at = 0; rec.own = true; rec.plain = false; rec.bytes = bitmap.width * bitmap.height * 16 / 3; const s = { width: bitmap.width, height: bitmap.height }; bitmap.close(); for (const t of rec.all) t.image = s; },
    async follow(view) { const { follow } = await import('./levels.js'); follow(view, me); },
  };
  // let go and sent at once, between two pictures: nothing is ever drawn without its sheet
  function show(renderer, rec, set, image) { for (const t of rec.all) t.dispose(); for (const t of rec.all) { t.image = image; set(t); t.needsUpdate = true; } for (const t of rec.all) { renderer.initTexture(t); me.sent?.(renderer.properties.get(t).__webglTexture); } for (const t of rec.all) t.mipmaps = []; }
  return me;
}
export const plainBytes = (e, l) => { let s = 0; for (; ; l++) { const w = at(e.w, l), h = at(e.h, l); s += w * h * 4; if (w === 1 && h === 1) return s; } };
export const levelsBytes = (e, l) => { let s = 0; for (; ; l++) { const w = at(e.w, l), h = at(e.h, l); s += bytes(w, h); if (w === 1 && h === 1) return s; } };

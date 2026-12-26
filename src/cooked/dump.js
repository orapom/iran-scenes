// ?cook=dump: for tools/cook.mjs. The code draws every sheet as ever; here each is noted with its name, and what it looked like when it was made.
export const mark = (t) => { const c = t.image, g = c?.getContext?.('2d', { willReadFrequently: true }), d = g ? g.getImageData(0, 0, c.width, c.height).data : c?.data; if (!d) return 0; let h = 5381; const a = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2); for (let i = 0; i < a.length; i++) h = (Math.imul(h, 33) ^ a[i]) | 0; return h; };
export function dumper() {
  const L = globalThis.__cookDump = [];
  return { has: () => true, sheet(name, draw) { const a = performance.now(), r = draw(), ms = performance.now() - a; for (const [k, t] of Object.entries(r?.isTexture ? { '': r } : r || {})) if (t?.isTexture) L.push({ name, key: k, t, ms, mark: mark(t) }); return r; } };
}
globalThis.__cookMark = mark;

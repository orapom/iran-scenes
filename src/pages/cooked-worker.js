// Draws one sheet of a scene by the scene's own code, away from the page (src/cooked/near.js). The scene module says how to reach its sheets: `sheets(ctx, name)`
// beside `build` touches whatever asks for the sheet `name`; every sheet() call only leaves its drawing here, and the one asked for is then drawn.
const SCENES = { 'alaeddin-hossein-shrine': () => import('../scenes/alaeddin-hossein-shrine.js') };
globalThis.document ??= { createElement: () => new OffscreenCanvas(1, 1), fonts: self.fonts, addEventListener() {}, dispatchEvent() {}, hidden: false };
globalThis.window ??= globalThis; globalThis.HTMLCanvasElement ??= OffscreenCanvas; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.devicePixelRatio ??= 1;
const nothing = () => { const f = () => p, p = new Proxy(f, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k in t && k !== 'length' && k !== 'name' ? t[k] : p), set: (t, k, v) => { t[k] = v; return true; }, apply: () => p, construct: () => p }); return p; };   // a card that does nothing
const card = nothing(); card.coordinateSystem = 2000;   // (WebGL's)
let S = null; const DRAW = new Map();
self.onmessage = async ({ data: { id, name, size } }) => {
  try {
    if (!S) { [globalThis.innerWidth, globalThis.innerHeight] = size; const [{ answer }, { CanvasTexture }, m] = await Promise.all([import('../cooked.js'), import('three'), SCENES[id]()]);
      answer({ sheet(n, draw) { DRAW.set(n, draw); const t = () => new CanvasTexture(new OffscreenCanvas(1, 1)); return Object.assign(t(), { map: t(), normalMap: t() }); } }); const ctx = { renderer: card }; S = (n) => m.default.sheets(ctx, n); }
    S(name); const f = DRAW.get(name); if (!f) throw new Error(`no sheet ${name}`); const r = f(), T = r.isTexture ? { '': r } : r, out = {};
    for (const [k, t] of Object.entries(T)) if (t?.isTexture) { let c = t.image; if (!(c instanceof OffscreenCanvas) && !t.flipY) c = new ImageData(new Uint8ClampedArray(c.data), c.width, c.height);   // (not over a canvas: that spoils colours whose fourth channel is low)
      else if (!(c instanceof OffscreenCanvas)) { const d = c; c = new OffscreenCanvas(d.width, d.height); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.data), d.width, d.height), 0, 0); } if (t.flipY) { const f = new OffscreenCanvas(c.width, c.height), g = f.getContext('2d'); g.globalCompositeOperation = 'copy'; g.setTransform(1, 0, 0, -1, 0, c.height); g.drawImage(c, 0, 0); c = f; }   // (turned over here: the card does not turn a bitmap over by itself)
      out[k] = await createImageBitmap(c, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
    postMessage({ out }, Object.values(out));
  } catch (e) { postMessage({ error: String(e?.stack || e) }); }
};

// What all written bands of a page share on the graphics card: one stack of small squares (distance fields, 256 texels a side), lent to the places the eye is near, and each band's far picture, as large as
// it is seen. Fixed cost however long the writing is. Two finenesses: 750 and 1500 texels a metre; a square not looked at for longest is given away first.
import { DataArrayTexture, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RedFormat, RGFormat, RGBAFormat, RGIntegerFormat, UnsignedByteType, UnsignedShortType } from 'three';
import { penThread } from './worker.js';
export const SIDE = 256, PAD = 4, IN = SIDE - 2 * PAD, FINE = 1500, TIERS = [48, 96, 192, 400];
const phone = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 900;
const STORES = new WeakMap();
export function store(renderer) {
  let S = STORES.get(renderer); if (S) return S;
  const gl = renderer.getContext(), small = phone(), most = gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS), pen = penThread(), bands = new Set(), stat = { tiles: 0, uploads: 0, farMB: 0, stackMB: 0, ms: 0, worst: 0 };
  const stacks = {}, limit = { far: small ? 12e6 : 32e6, up: small ? 6 : 16, wait: small ? 8 : 20 }; let busy = 0, tick = 0, last = 0, farBytes = 0, wants = [], arrived = [];
  function stack(half) {                                         // made when the first band of its kind comes near
    const k = half ? 'half' : 'byte'; if (stacks[k]) return stacks[k]; const n = Math.min(most, half ? (small ? 48 : 96) : small ? 160 : 384), t = new DataArrayTexture(null, SIDE, SIDE, n);
    t.format = RedFormat; t.type = half ? HalfFloatType : UnsignedByteType; t.minFilter = t.magFilter = LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.source.dataReady = false; t.needsUpdate = true; renderer.initTexture(t); stat.stackMB += n * SIDE * SIDE * (half ? 2 : 1) / 1e6;
    return (stacks[k] = { t, half, cells: Array.from({ length: n }, () => ({ band: null, use: -1 })) });
  }
  function put(K, layer, data) {                                 // one square into the stack, nothing else touched
    const st = renderer.state, h = renderer.properties.get(K.t).__webglTexture; if (!h) return false; st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D_ARRAY, h);
    const px = st.pixelStorei ? (a, b) => st.pixelStorei(a, b) : (a, b) => gl.pixelStorei(a, b); px(gl.UNPACK_FLIP_Y_WEBGL, false); px(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); px(gl.UNPACK_ALIGNMENT, 1); px(gl.UNPACK_ROW_LENGTH, 0); px(gl.UNPACK_SKIP_PIXELS, 0); px(gl.UNPACK_SKIP_ROWS, 0); px(gl.UNPACK_IMAGE_HEIGHT, 0); px(gl.UNPACK_SKIP_IMAGES, 0);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, SIDE, SIDE, 1, gl.RED, K.half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, data); stat.uploads++; return true;
  }
  const give = (K, c, i) => { if (c.band) { c.band.dir[c.at] = 0; c.band.dirTex.needsUpdate = true; stat.tiles--; } c.band = null; c.use = -1; return i; };
  function free(K) { let b = -1, u = tick - 2; for (let i = 0; i < K.cells.length; i++) { const c = K.cells[i]; if (!c.band) return i; if (c.use < u) { u = c.use; b = i; } } return b < 0 ? -1 : give(K, K.cells[b], b); }
  function land(room) {                                          // squares that came back from the worker go onto the card, a few a frame
    while (arrived.length && room > 0) {
      const { b, lev, i, j, r } = arrived.shift(); b.asked.delete(`${lev},${i},${j}`); if (b.gone || r.error) continue; const K = stack(b.half); let full = false;
      r.out.forEach((d, l) => {
        const at = b.slot(lev, i, j, l); if (b.dir[at] || full) return; if (!d) { b.dir[at] = 1; b.dirTex.needsUpdate = true; return; }
        const n = free(K); if (n < 0) { full = true; return; } if (!put(K, n, d)) return; room--; Object.assign(K.cells[n], { band: b, at, use: tick }); b.dir[at] = n + 2; b.dirTex.needsUpdate = true; stat.tiles++;
      });
      b.full = full ? tick + 40 : 0;
    }
  }
  function ask() {
    wants.sort((a, b) => b.p - a.p);
    for (const w of wants) { if (busy >= limit.wait) break; const { b, lev, i, j } = w, k = `${lev},${i},${j}`; if (b.asked.has(k) || b.gone) continue; b.asked.add(k); busy++; const c = b.cell * (lev ? 2 : 1), step = c / IN; pen({ op: 'tile', key: b.key, list: b.pens, half: b.half, x: b.x0 + i * c - PAD * step, y: j * c - PAD * step, step, n: SIDE, R: b.R }, () => (tick - b.seen > 30 ? 2 : 500)).then((r) => { busy--; arrived.push({ b, lev, i, j, r }); b.wake?.(); }); }
    wants = [];
  }
  function farPicture(b, px) {
    if (b.farAsked || b.gone) return; b.farAsked = true; px = Math.min(px, 4096 / b.w, 4096 / b.h); const nx = Math.max(4, Math.round(b.w * px)), n = b.prof ? 4 : b.far.length > 2 ? 4 * Math.ceil(b.far.length / 4) : b.far.length, bytes = nx * Math.max(4, Math.round(b.h / (b.w / nx))) * n * 4 / 3; farBytes += bytes - (b.farBytes || 0); b.farBytes = bytes;
    pen({ op: 'far', key: b.key, x: b.x0, y: 0, step: b.w / nx, nx, ny: Math.max(4, Math.round(b.h / (b.w / nx))), list: b.far, prof: b.prof }, () => (b.farTex ? 400 : b.rank?.() ?? 0)).then((r) => {
      const make = () => {
        b.farAsked = false; if (b.gone || r.error) { if (r.error) console.error(r.error); b.come?.(); return; } const h = Math.max(4, Math.round(b.h / (b.w / nx))), t = new DataArrayTexture(r.out[0], nx, h, r.depth ?? 1); t.format = r.ch === 1 ? RedFormat : r.ch === 2 ? RGFormat : RGBAFormat; t.type = UnsignedByteType; t.unpackAlignment = 1; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
        t.onUpdate = () => { t.image.data = null; t.source.dataReady = false; t.onUpdate = null; }; stat.farMB = farBytes / 1e6; b.farTex?.dispose(); b.farTex = t; b.px = px; b.setFar(t, b.w / nx); renderer.initTexture(t); b.come?.();
      };
      pending.push(make); pump(); b.wake?.();
    });
  }
  const pending = []; let timer = 0;
  const pump = () => { if (!timer) timer = setTimeout(() => { timer = 0; const t0 = performance.now(); pending.shift()?.(); stat.worst = Math.max(stat.worst, performance.now() - t0); if (pending.length) pump(); }, 12); };      // one far picture at a time, between frames
  // called by every band as it is drawn: need: the most texels a metre anything of it is seen at
  function seen(b, need) {
    const now = performance.now(); if (now - last > 3) { last = now; tick++; const t0 = now; land(limit.up); ask(); tidy(); const d = performance.now() - t0; stat.ms = d; stat.worst = Math.max(stat.worst, d); }
    b.need = need; b.seen = tick; let t = TIERS.find((p) => p >= need * 0.9) ?? TIERS[TIERS.length - 1]; if (!b.farTex) farPicture(b, farBytes > limit.far * 0.75 ? TIERS[0] : t); else if (t > b.px * 1.05 && b.px < 4090 / Math.max(b.w, b.h) && farBytes + (t / b.px) ** 2 * b.farBytes - b.farBytes < limit.far) farPicture(b, t); else if (t < b.px * 0.3) farPicture(b, t * 2);
  }
  function tidy() { if (tick % 60 || farBytes < limit.far * 0.8) return; let w = null; for (const b of bands) if (b.farTex && !b.farAsked && b.px > TIERS[0] * 1.5) { const q = (tick - b.seen > 90 ? 0.1 : 1) * b.need / b.px; if (!w || q < w[0]) w = [q, b]; } if (w && w[0] < 0.6) farPicture(w[1], Math.max(TIERS[0], w[1].px / 2)); }
  const want = (b, lev, i, j, p) => { let miss = false; const K = stacks[b.half ? 'half' : 'byte']; for (let l = 0; l < b.pens.length; l++) { const v = b.dir[b.slot(lev, i, j, l)]; if (!v) miss = true; else if (v > 1) K.cells[v - 2].use = tick; } if (miss && !(b.full > tick)) wants.push({ b, lev, i, j, p }); return !miss; };
  // b: { key, text, pens, far, prof, half, x0, w, h, R, setFar }: a stretch x0 .. x0 + w of a text, in the text's own metres; scale: metres in the scene for one of them
  function add(b, scale) {
    b.cell = IN / FINE / scale; b.nx = 2 * Math.ceil(b.w / b.cell / 2); b.ny = 2 * Math.ceil(b.h / b.cell / 2); b.dir = new Uint16Array(b.nx * b.ny * b.pens.length * 2); b.asked = new Set(); b.need = 0;
    const t = new DataTexture(b.dir, b.nx, b.ny * b.pens.length, RGIntegerFormat, UnsignedShortType); t.internalFormat = 'RG16UI'; t.minFilter = t.magFilter = NearestFilter; t.unpackAlignment = 4; t.needsUpdate = true; b.dirTex = t; b.slot = (lev, i, j, l) => ((j + l * b.ny) * b.nx + i) * 2 + lev; b.stack = stack(b.half).t; bands.add(b); return b;
  }
  function drop(b) { b.gone = true; bands.delete(b); for (const K of Object.values(stacks)) K.cells.forEach((c, i) => { if (c.band === b) give(K, c, i); }); b.farTex?.dispose(); b.dirTex?.dispose(); farBytes -= b.farBytes || 0; stat.farMB = farBytes / 1e6; }
  const texts = new Map();
  const open = (text, rank) => { let q = texts.get(text); if (!q) { const key = `t${texts.size}-${text.d.slice(0, 8)}`; texts.set(text, q = pen({ op: 'open', key, text }, rank).then((r) => { if (r.error) throw new Error(r.error); return { key, pens: r.pens }; })); } return q; };
  S = { add, drop, seen, want, open, stat, bands, get idle() { return !busy && !arrived.length && !pending.length; } }; STORES.set(renderer, S); if (typeof window !== 'undefined') window.__script = S; return S;
}

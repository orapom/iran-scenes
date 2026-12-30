// The laboratory page of tools/rust/lab.mjs (author's tool, never shipped): makes one side of /rust/, draws one spot, hands back what the spy saw or the picture.
import { spy } from './spy.js';
import { SPOTS } from '../../src/rust/spots.js';
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
const wait = (ms) => new Promise((f) => setTimeout(f, ms));
const sheets = [];   // what was sent as pictures, by number
window.lab = {
  async make(side, opts = {}) {
    const c = document.createElement('canvas'); c.width = 1280; c.height = 800; document.body.append(c);
    const gl = c.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true, preserveDrawingBuffer: true });
    this.S = opts.spy === false ? null : spy(gl); this.gl = gl; this.c = c; this.marks = []; const t0 = performance.now(), mark = (n) => this.marks.push([n, +(performance.now() - t0).toFixed(1)]);
    const m = side === 'js' ? await import('../../src/rust/twin.js') : await import("../../src/rust/side.js");
    this.side = side === 'js' ? await m.twin(c, { mark, workers: opts.workers ?? true, keep: !!opts.keep, attributes: { preserveDrawingBuffer: true } }) : await m.rust(c, { mark, workers: opts.workers ?? true, attributes: { preserveDrawingBuffer: true }, base: opts.base }); mark('made'); return this.marks;
  },
  // a few pictures first (the columns' levels), then the one looked at
  draw(spot, night = 0, w = 1280, h = 800) { const s = SPOTS[spot]; for (let i = 0; i < 5; i++) { if (this.S) { this.S.draws = this.S.on && i === 0 ? this.S.draws : i === 0 ? [] : this.S.draws; } this.side.frame(s.eye, s.dir, s.fov, w, h, night); } },
  record(spot, night = 0, first = false) {
    const S = this.S, s = SPOTS[spot]; if (!first) for (let i = 0; i < 4; i++) this.side.frame(s.eye, s.dir, s.fov, 1280, 800, night); S.draws = []; S.on = true; this.side.frame(s.eye, s.dir, s.fov, 1280, 800, night); S.on = false;
    const datas = new Map(), texts = new Map(), pics = new Map(), id = (m, k) => { if (!m.has(k)) m.set(k, m.size); return m.get(k); };
    const out = S.draws.map((d) => ({ ...d, vert: id(texts, d.vert), frag: id(texts, d.frag), index: d.index && id(datas, d.index.data), attrs: Object.fromEntries(Object.entries(d.attrs).map(([k, a]) => [k, { ...a, data: id(datas, a.data) }])),
      uniforms: Object.fromEntries(Object.entries(d.uniforms).map(([k, v]) => [k, v?.tex ? { tex: v.tex.id, w: v.tex.w, h: v.tex.h, par: v.tex.par, format: v.tex.format, levels: v.tex.levels, pic: v.tex.from ? id(pics, v.tex.from) : null } : v])) }));
    this.datas = [...datas.keys()]; this.pics = [...pics.keys()]; return { draws: out, texts: [...texts.keys()], datas: this.datas.map((d) => d.length), pics: this.pics.map((p) => [p.width || 0, p.height || 0]) };
  },
  // every mesh of the JavaScript side: names, matrices, attributes
  meshes() {
    const datas = [], out = []; this.side.scene.traverse((m) => { if (!m.isMesh || m.material.visible === false) return; m.updateMatrixWorld(); const g = m.geometry, A = {}; for (const [k, a] of Object.entries(g.attributes)) { A[k] = datas.length; datas.push(new Uint8Array(a.array.buffer, a.array.byteOffset, a.array.byteLength)); } if (g.index) { A.index = datas.length; A.wide = g.index.array.BYTES_PER_ELEMENT; datas.push(new Uint8Array(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength)); }
      out.push({ name: m.name, attrs: A, place: m.matrixWorld.toArray(), many: m.isInstancedMesh ? Array.from(m.instanceMatrix.array) : null, count: m.count ?? null, cast: m.castShadow, order: m.renderOrder, cull: m.frustumCulled }); });
    this.datas = datas; return { meshes: out, datas: datas.map((d) => d.length) };
  },
  // the text of each shader of the JavaScript side, by the name rust/src/scene.rs gives it (Prog)
  shaders() {
    const R = this.side.renderer, gl = this.gl, of = (p) => [gl.getShaderSource(p.vertexShader), gl.getShaderSource(p.fragmentShader)], out = {}, mats = new Map();
    this.side.scene.traverse((m) => { if (m.isMesh && m.material.visible !== false) mats.set(m.name || 'f' + m.material.color.getHexString(), m.material); }); const P = (n) => [...R.properties.get(mats.get(n)).programs.values()];
    for (const p of R.info.programs) if (/DEPTH_PACKING/.test(of(p)[1])) { const t = of(p); out[/#define USE_INSTANCING\n/.test(t[0]) ? 'ShadeMany' : 'Shade'] = t; }
    for (const [k, n] of Object.entries({ Stone: 'column-impost', Floor: 'floor', Plain: 'sills', Wall: 'walls', Facet: 'muqarnas-mihrab', Rug: 'rug-1', GlassIn: 'orosi-inside', GlassOut: 'orosi-outside', Timber: 'orosi-timber', Copper: 'lamp-copper', Glow: 'lamp-glass', Wood: 'fffffff', Cloth: 'f1f4a34', Vault: 'vault', Halo: 'orosi-glare', Beam: 'beams' })) { const l = P(n); if (l.length !== 1) console.log(k, l.length, 'programs'); out[k] = of(l[l.length - 1]); }
    for (const p of P('rug-shadows')) { const t = of(p); out[/#define FLIP_SIDED/.test(t[1]) || /#define FLIP_SIDED/.test(t[0]) ? 'RugShadeBack' : 'RugShade'] = t; } return out;
  },
  data(i) { return b64(this.datas[i]); },
  pic(i) { const p = this.pics[i]; if (ArrayBuffer.isView(p)) return b64(new Uint8Array(p.buffer, p.byteOffset, p.byteLength)); const c = new OffscreenCanvas(p.width, p.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(p, 0, 0); return b64(new Uint8Array(g.getImageData(0, 0, p.width, p.height).data.buffer)); },
  png() { return this.c.toDataURL('image/png'); },
  error() { return this.gl.getError(); },
  wait,
};

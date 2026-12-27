// A page that behaves as on an Android phone with a Mali card, for the measuring tools (tools/phone-weight.mjs says why each of these is there).
export const PHONE = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true };
export const FLAGS = { channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] };
// how many steps make one link cost `ms` here and now (223 shaders took 16.4 s on the owner's phone: 75 ms each)
export async function steps(chromium, ms = 75) {
  const b = await chromium.launch(FLAGS), p = await b.newPage();
  const one = (n) => p.evaluate((n) => { const g = document.createElement('canvas').getContext('webgl2'), px = new Uint8Array(4), s = Array.from({ length: n }, (_, i) => `v=fract(v.yzx*${(1 + i / 77).toFixed(4)}+sin(v*v.zxy)+u);if(v.x>.${i % 9 + 1})v=cross(v,v.zxy+${i}.0);`).join(''); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    const t = performance.now(); for (let k = 0; k < 8; k++) { const q = g.createProgram(); for (const [y, x] of [[35633, '#version 300 es\nvoid main(){gl_Position=vec4(0.0);}'], [35632, `#version 300 es\nprecision highp float;out vec4 o;uniform float u;void main(){vec3 v=gl_FragCoord.xyx*0.${Math.floor(1e6 + Math.random() * 8e6)};${s}o=vec4(v,1.0);}`]]) { const h = g.createShader(y); g.shaderSource(h, x); g.compileShader(h); g.attachShader(q, h); } g.linkProgram(q); g.validateProgram(q); }
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return (performance.now() - t) / 8; }, n);
  await one(40); let n = 100; for (let k = 0; k < 3; k++) n = Math.round(Math.min(400, Math.max(5, n * Math.min(3, ms / await one(n))))); await b.close(); return n;
}
// no way to ask whether a shader is ready, nor how long the card took (many phones have neither: a shader is waited for, and all that lies before it on the card with it)
export const noAsking = (p) => p.addInitScript(() => { const g = WebGL2RenderingContext.prototype, was = g.getExtension; g.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' || n === 'EXT_disjoint_timer_query_webgl2' ? null : was.call(this, n); }; });
// a small program of n steps linked behind each one: validateProgram makes the card's process finish it, and nothing in the page waits. When each was linked: window.__links
// `compile`: the card takes that time for the text (compileShader of a fragment shader) and not for the linking: some drivers do most of the work there
export const slowLinks = (p, n, compile = false) => p.addInitScript(([n, compile]) => {
  const g = WebGL2RenderingContext.prototype, o = {}; for (const k of ['createProgram', 'createShader', 'shaderSource', 'compileShader', 'attachShader', 'linkProgram', 'validateProgram', 'deleteProgram', 'deleteShader']) o[k] = g[k]; let salt = Math.floor(Math.random() * 8e6); const L = window.__links = [];   // (another text each run: the computer keeps shaders it has seen)
  const steps = Array.from({ length: n }, (_, i) => `v=fract(v.yzx*${(1 + i / 77).toFixed(4)}+sin(v*v.zxy)+u);if(v.x>.${i % 9 + 1})v=cross(v,v.zxy+${i}.0);`).join('');
  const work = function () { const q = o.createProgram.call(this); for (const [t, s] of [[35633, '#version 300 es\nvoid main(){gl_Position=vec4(0.0);}'], [35632, `#version 300 es\nprecision highp float;out vec4 o;uniform float u;void main(){vec3 v=gl_FragCoord.xyx*0.${1e6 + salt++};${steps}o=vec4(v,1.0);}`]]) {
    const h = o.createShader.call(this, t); o.shaderSource.call(this, h, s); o.compileShader.call(this, h); o.attachShader.call(this, q, h); o.deleteShader.call(this, h); }
    o.linkProgram.call(this, q); o.validateProgram.call(this, q); o.deleteProgram.call(this, q); };
  g.linkProgram = function (p) { L.push(performance.now()); o.linkProgram.call(this, p); if (!n) return; o.validateProgram.call(this, p); if (!compile) work.call(this); };
  if (n && compile) g.compileShader = function (h) { o.compileShader.call(this, h); if (this.getShaderParameter(h, 0x8B4F) === 0x8B30) work.call(this); };
}, [n, compile]);
